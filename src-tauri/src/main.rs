// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Screen & webcam recorder with screenshots. The Rust side owns capture,
// encoding (ffmpeg), audio (cpal), helper windows, tray and hotkeys; the
// web front end is the user interface.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod audio;
mod ffmpeg;
mod recorder;
mod screens;
mod settings;

use std::io::Read;
use std::path::PathBuf;
use std::process::{Child, Stdio};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use base64::Engine;
use image::RgbaImage;
use serde::{Deserialize, Serialize};
use serde_json::json;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{
    AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, PhysicalPosition, PhysicalSize, State,
    WebviewUrl, WebviewWindow, WebviewWindowBuilder,
};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

use recorder::{RecRequest, RecStatus, Recorder};
use settings::Settings;

#[derive(Default)]
struct Freeze {
    image: Option<RgbaImage>,
    monitor: usize,
    purpose: String,
}

#[derive(Default)]
struct AppState {
    settings: Mutex<Settings>,
    rec: Mutex<Option<Recorder>>,
    busy: Mutex<bool>, // countdown / saving in progress
    monitor_audio: Mutex<Option<audio::AudioEngine>>,
    level_lock: Mutex<()>,
    cam_preview: Mutex<Option<Child>>,
    freeze: Mutex<Freeze>,
    last_rec: Mutex<Option<RecRequest>>,
}

type St<'a> = State<'a, Arc<AppState>>;

fn tr(lang: &str, de: &str, en: &str) -> String {
    if lang == "en" { en.into() } else { de.into() }
}

// ------------------------------------------------------------ settings/info

#[tauri::command]
fn get_settings(st: St) -> Settings {
    st.settings.lock().unwrap().clone()
}

#[tauri::command]
fn set_settings(app: AppHandle, st: St, settings: Settings) -> Result<(), String> {
    let old = st.settings.lock().unwrap().clone();
    *st.settings.lock().unwrap() = settings.clone();
    if let Some(r) = st.rec.lock().unwrap().as_ref() {
        r.set_gain(settings.mic_volume as f32 / 100.0, settings.system_volume as f32 / 100.0);
    }
    if let Some(m) = st.monitor_audio.lock().unwrap().as_ref() {
        m.set_gain(settings.mic_volume as f32 / 100.0, settings.system_volume as f32 / 100.0);
    }
    if old.hotkeys.record != settings.hotkeys.record
        || old.hotkeys.pause != settings.hotkeys.pause
        || old.hotkeys.screenshot != settings.hotkeys.screenshot
    {
        register_hotkeys(&app, &settings);
    }
    if old.lang != settings.lang {
        update_tray(&app, &settings.lang, st.rec.lock().unwrap().is_some());
    }
    settings::save(&app, &settings)
}

#[tauri::command]
async fn get_info(app: AppHandle) -> serde_json::Value {
    let os = if cfg!(target_os = "macos") {
        "macos"
    } else if cfg!(windows) {
        "windows"
    } else {
        "linux"
    };
    json!({
        "version": app.package_info().version.to_string(),
        "os": os,
        "ffmpeg": ffmpeg::available(),
        "ffmpegVersion": ffmpeg::version(),
        "ffmpegPath": ffmpeg::path().to_string_lossy(),
        "encoders": ffmpeg::encoders(),
        "systemAudio": audio::system_audio_supported(),
        "session": std::env::var("XDG_SESSION_TYPE").unwrap_or_default(),
    })
}

#[tauri::command]
async fn list_monitors(thumbs: bool) -> Vec<screens::MonitorInfo> {
    screens::monitors(thumbs)
}

#[tauri::command]
async fn list_windows(thumbs: bool) -> Vec<screens::WindowInfo> {
    screens::windows(thumbs)
}

#[tauri::command]
async fn list_mics() -> Vec<audio::AudioDev> {
    audio::list_mics()
}

#[tauri::command]
async fn list_cameras() -> Vec<ffmpeg::Camera> {
    ffmpeg::cameras()
}

// ------------------------------------------------------------------- audio

#[tauri::command]
async fn start_level_monitor(st: St<'_>) -> Result<Vec<String>, String> {
    // one start at a time, so no second audio stream is ever left open
    let _guard = st.level_lock.lock().unwrap();
    if st.rec.lock().unwrap().is_some() {
        return Ok(vec![]);
    }
    let s = st.settings.lock().unwrap().clone();
    st.monitor_audio.lock().unwrap().take();
    let mic = if s.mic { Some((s.mic_device.clone(), s.mic_volume as f32 / 100.0)) } else { None };
    // macOS: the system-sound tap is only opened while recording. Keeping
    // it open just for the level meter changed the headphone volume.
    let sys = if s.system_audio && !cfg!(target_os = "macos") { Some(s.system_volume as f32 / 100.0) } else { None };
    if mic.is_none() && sys.is_none() {
        return Ok(vec![]);
    }
    let eng = audio::AudioEngine::start(mic, sys);
    let w = eng.warnings.clone();
    *st.monitor_audio.lock().unwrap() = Some(eng);
    Ok(w)
}

#[tauri::command]
fn stop_level_monitor(st: St) {
    let _guard = st.level_lock.lock().unwrap();
    st.monitor_audio.lock().unwrap().take();
}

#[tauri::command]
fn get_levels() -> (f32, f32) {
    audio::take_levels()
}

// ----------------------------------------------------------- camera preview

#[tauri::command]
fn start_cam_preview(app: AppHandle, st: St, id: String) -> Result<(), String> {
    stop_cam_preview(st.clone());
    if id.is_empty() || st.rec.lock().unwrap().is_some() {
        return Ok(());
    }
    let s = st.settings.lock().unwrap().clone();
    let mut args = vec!["-hide_banner".to_string(), "-loglevel".into(), "error".into()];
    args.extend(ffmpeg::camera_input(&id, "auto", 30));
    let vf = if s.mirror { "scale=480:-2,hflip" } else { "scale=480:-2" };
    args.extend(
        ["-vf", vf, "-r", "12", "-an", "-f", "image2pipe", "-c:v", "mjpeg", "-q:v", "6", "pipe:1"]
            .iter()
            .map(|s| s.to_string()),
    );
    let mut child = ffmpeg::command(ffmpeg::path())
        .args(&args)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| e.to_string())?;
    let mut out = child.stdout.take().ok_or("no stdout")?;
    *st.cam_preview.lock().unwrap() = Some(child);
    std::thread::spawn(move || {
        let mut buf: Vec<u8> = Vec::with_capacity(1 << 20);
        let mut chunk = [0u8; 65536];
        while let Ok(n) = out.read(&mut chunk) {
            if n == 0 {
                break;
            }
            buf.extend_from_slice(&chunk[..n]);
            // cut complete JPEG frames (FFD8 … FFD9)
            loop {
                let start = buf.windows(2).position(|w| w == [0xFF, 0xD8]);
                let Some(s0) = start else {
                    buf.clear();
                    break;
                };
                let end = buf[s0 + 2..].windows(2).position(|w| w == [0xFF, 0xD9]).map(|e| s0 + 2 + e + 2);
                let Some(e0) = end else {
                    if s0 > 0 {
                        buf.drain(..s0);
                    }
                    break;
                };
                let url = format!(
                    "data:image/jpeg;base64,{}",
                    base64::engine::general_purpose::STANDARD.encode(&buf[s0..e0])
                );
                let _ = app.emit_to("main", "cam-frame", url);
                buf.drain(..e0);
            }
            if buf.len() > 8 << 20 {
                buf.clear();
            }
        }
        let _ = app.emit_to("main", "cam-ended", ());
    });
    Ok(())
}

#[tauri::command]
fn stop_cam_preview(st: St) {
    if let Some(mut c) = st.cam_preview.lock().unwrap().take() {
        let _ = c.kill();
        let _ = c.wait();
    }
}

// ------------------------------------------------------------ helper windows

/// Puts a window on a monitor rectangle. Win/Linux: physical pixels,
/// macOS: points (xcap reports points there).
fn set_bounds(w: &WebviewWindow, x: i32, y: i32, width: u32, height: u32) {
    if cfg!(target_os = "macos") {
        let _ = w.set_position(LogicalPosition::new(x as f64, y as f64));
        let _ = w.set_size(LogicalSize::new(width as f64, height as f64));
    } else {
        let _ = w.set_position(PhysicalPosition::new(x, y));
        let _ = w.set_size(PhysicalSize::new(width, height));
    }
}

fn helper_window(app: &AppHandle, label: &str, hash: &str, w: f64, h: f64) -> Result<WebviewWindow, String> {
    if let Some(old) = app.get_webview_window(label) {
        let _ = old.destroy();
    }
    let url = WebviewUrl::App(format!("overlay.html#{hash}").into());
    WebviewWindowBuilder::new(app, label, url)
        .title("SlaxxREC")
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .resizable(true)
        .min_inner_size(40.0, 40.0)
        .focused(false)
        .visible(false)
        .inner_size(w, h)
        .build()
        .map_err(|e| e.to_string())
}

fn monitor_rect(index: usize) -> (i32, i32, u32, u32) {
    screens::monitors(false)
        .into_iter()
        .find(|m| m.index == index)
        .map(|m| (m.x, m.y, m.width, m.height))
        .unwrap_or((0, 0, 1280, 720))
}

fn main_window(app: &AppHandle) -> Option<WebviewWindow> {
    app.get_webview_window("main")
}

fn show_main(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

fn hide_main(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        let _ = w.hide();
    }
}

// ------------------------------------------------------- region selection

#[tauri::command]
async fn select_region(app: AppHandle, st: St<'_>, monitor: usize, purpose: String) -> Result<(), String> {
    hide_main(&app);
    std::thread::sleep(Duration::from_millis(350));
    let img = match screens::capture_monitor(monitor) {
        Ok(i) => i,
        Err(e) => {
            show_main(&app);
            return Err(e);
        }
    };
    {
        let mut f = st.freeze.lock().unwrap();
        f.image = Some(img);
        f.monitor = monitor;
        f.purpose = purpose.clone();
    }
    let (x, y, w, h) = monitor_rect(monitor);
    let win = helper_window(&app, "select", &format!("select:{purpose}"), w as f64, h as f64)?;
    set_bounds(&win, x, y, w, h);
    let _ = win.set_focusable(true);
    let _ = win.show();
    #[cfg(target_os = "macos")]
    {
        let _ = win.set_simple_fullscreen(true);
    }
    let _ = win.set_focus();
    Ok(())
}

#[tauri::command]
fn get_freeze(st: St) -> tauri::ipc::Response {
    let f = st.freeze.lock().unwrap();
    let bytes = f
        .image
        .as_ref()
        .and_then(|img| screens::encode(img, "jpg", 90).ok())
        .unwrap_or_default();
    tauri::ipc::Response::new(bytes)
}

#[tauri::command]
async fn region_done(app: AppHandle, st: St<'_>, rect: Option<[u32; 4]>) -> Result<(), String> {
    if let Some(w) = app.get_webview_window("select") {
        #[cfg(target_os = "macos")]
        {
            let _ = w.set_simple_fullscreen(false);
        }
        let _ = w.destroy();
    }
    let (purpose, monitor, img) = {
        let mut f = st.freeze.lock().unwrap();
        (f.purpose.clone(), f.monitor, f.image.take())
    };
    match (rect, purpose.as_str()) {
        (Some(r), "shot") if r[2] >= 4 && r[3] >= 4 => {
            if let Some(img) = img {
                let crop = image::imageops::crop_imm(
                    &img,
                    r[0].min(img.width() - 1),
                    r[1].min(img.height() - 1),
                    r[2],
                    r[3],
                )
                .to_image();
                let s = st.settings.lock().unwrap().clone();
                match save_shot(&app, &s, &crop) {
                    Ok(v) => {
                        let _ = app.emit("shot-saved", v);
                    }
                    Err(e) => {
                        let _ = app.emit("app-error", e);
                    }
                }
            }
            show_main(&app);
        }
        (Some(r), _) if r[2] >= 16 && r[3] >= 16 => {
            show_main(&app);
            let _ = app.emit_to("main", "region-selected", json!({"monitor": monitor, "rect": r, "purpose": purpose}));
        }
        _ => show_main(&app),
    }
    Ok(())
}

// --------------------------------------------------------------- recording

fn out_path(s: &Settings) -> PathBuf {
    let name = format!("SlaxxREC_{}.mp4", chrono::Local::now().format("%Y-%m-%d_%H-%M-%S"));
    PathBuf::from(&s.video_dir).join(name)
}

#[tauri::command]
async fn rec_start(app: AppHandle, st: St<'_>, req: RecRequest) -> Result<(), String> {
    {
        let mut b = st.busy.lock().unwrap();
        if *b || st.rec.lock().unwrap().is_some() {
            return Ok(());
        }
        *b = true;
    }
    let st2 = st.inner().clone();
    let result = start_inner(&app, &st2, req);
    *st2.busy.lock().unwrap() = false;
    if let Err(e) = &result {
        close_rec_windows(&app);
        show_main(&app);
        let _ = app.emit("rec-error", e.clone());
    }
    result
}

fn start_inner(app: &AppHandle, st: &Arc<AppState>, req: RecRequest) -> Result<(), String> {
    let s = st.settings.lock().unwrap().clone();
    // free the devices used for previews
    st.monitor_audio.lock().unwrap().take();
    if let Some(mut c) = st.cam_preview.lock().unwrap().take() {
        let _ = c.kill();
        let _ = c.wait();
    }
    let grab = match req.source.as_str() {
        "webcam" => None,
        "window" => Some(screens::grab_for_window(req.window)?),
        "region" => {
            let r = req.region.ok_or("no region")?;
            Some(screens::grab_for_region(req.monitor, r[0], r[1], r[2], r[3])?)
        }
        _ => Some(screens::grab_for_monitor(req.monitor)?),
    };
    let target_mon = grab.as_ref().map(|g| g.monitor).unwrap_or(req.monitor);
    let (mx, my, mw, mh) = monitor_rect(target_mon);

    if s.hide_window {
        hide_main(app);
    }
    if s.countdown > 0 {
        let size = 220u32;
        let win = helper_window(app, "count", &format!("count:{}", s.countdown), size as f64, size as f64)?;
        let _ = win.set_content_protected(true);
        let scale = if cfg!(target_os = "macos") { 1.0 } else { win.scale_factor().unwrap_or(1.0) };
        let sz = (size as f64 * scale) as u32;
        set_bounds(&win, mx + (mw as i32 - sz as i32) / 2, my + (mh as i32 - sz as i32) / 2, sz, sz);
        let _ = win.show();
        let _ = win.set_ignore_cursor_events(true);
        std::thread::sleep(Duration::from_millis(s.countdown as u64 * 1000 + 150));
        let _ = win.destroy();
        std::thread::sleep(Duration::from_millis(120));
    } else if s.hide_window {
        std::thread::sleep(Duration::from_millis(300));
    }

    let rec = Recorder::start(req.clone(), &s, grab.clone(), out_path(&s))?;
    let warnings = rec.warnings.clone();
    *st.rec.lock().unwrap() = Some(rec);
    *st.last_rec.lock().unwrap() = Some(req);

    // click ripples + region frame (Windows/Linux; macOS draws clicks itself)
    if let Some(g) = &grab {
        let want_clicks = s.clicks && !cfg!(target_os = "macos");
        let want_frame = g.rect.is_some() && g.x11_window.is_none();
        if want_clicks || want_frame {
            if let Ok(win) = helper_window(app, "recov", "rec", mw as f64, mh as f64) {
                set_bounds(&win, mx, my, mw, mh);
                let _ = win.show();
                let _ = win.set_ignore_cursor_events(true);
                let rect = g.rect.map(|r| [r.0, r.1, r.2, r.3]);
                let win2 = win.clone();
                let (pw, ph) = (g.mon_w, g.mon_h);
                std::thread::spawn(move || {
                    std::thread::sleep(Duration::from_millis(600));
                    let _ = win2.emit("rec-frame", json!({"rect": rect, "monW": pw, "monH": ph}));
                });
                if want_clicks {
                    clicks::enable(app.clone(), g.mon_x, g.mon_y, g.mon_w, g.mon_h);
                }
            }
        }
    }
    if s.control_bar {
        if let Ok(bar) = helper_window(app, "bar", "bar", 330.0, 56.0) {
            let _ = bar.set_content_protected(true);
            let scale = if cfg!(target_os = "macos") { 1.0 } else { bar.scale_factor().unwrap_or(1.0) };
            let bw = (330.0 * scale) as i32;
            let top = if cfg!(target_os = "macos") { 34 } else { (12.0 * scale) as i32 };
            set_bounds(&bar, mx + (mw as i32 - bw) / 2, my + top, bw as u32, (56.0 * scale) as u32);
            let _ = bar.show();
        }
    }
    update_tray(app, &s.lang, true);
    let _ = app.emit("rec-started", json!({"warnings": warnings}));
    Ok(())
}

fn close_rec_windows(app: &AppHandle) {
    for l in ["bar", "recov", "count"] {
        if let Some(w) = app.get_webview_window(l) {
            let _ = w.destroy();
        }
    }
    clicks::disable();
}

#[tauri::command]
async fn rec_pause(app: AppHandle, st: St<'_>) -> Result<bool, String> {
    let mut g = st.rec.lock().unwrap();
    let Some(r) = g.as_mut() else { return Ok(false) };
    let paused = if r.is_paused() {
        r.resume()?;
        false
    } else {
        r.pause();
        true
    };
    let _ = app.emit("rec-paused", paused);
    Ok(paused)
}

#[tauri::command]
fn rec_status(st: St) -> RecStatus {
    let mut g = st.rec.lock().unwrap();
    match g.as_mut() {
        Some(r) => r.status(),
        None => RecStatus { active: false, paused: false, seconds: 0.0, bytes: 0, failed: None },
    }
}

#[tauri::command]
async fn rec_stop(app: AppHandle, st: St<'_>) -> Result<(), String> {
    stop_recording(&app, st.inner().clone());
    Ok(())
}

fn stop_recording(app: &AppHandle, st: Arc<AppState>) {
    let Some(rec) = st.rec.lock().unwrap().take() else { return };
    *st.busy.lock().unwrap() = true;
    close_rec_windows(app);
    show_main(app);
    let lang = st.settings.lock().unwrap().lang.clone();
    update_tray(app, &lang, false);
    let _ = app.emit("rec-saving", 0.0);
    let app2 = app.clone();
    std::thread::spawn(move || {
        let app3 = app2.clone();
        let res = rec.finish(move |p| {
            let _ = app3.emit("rec-saving", p);
        });
        *st.busy.lock().unwrap() = false;
        match res {
            Ok(p) => {
                let size = std::fs::metadata(&p).map(|m| m.len()).unwrap_or(0);
                let _ = app2.emit("rec-saved", json!({"path": p.to_string_lossy(), "size": size}));
            }
            Err(e) => {
                let _ = app2.emit("rec-error", e);
            }
        }
    });
}

#[tauri::command]
fn rec_cancel(app: AppHandle, st: St) {
    if let Some(r) = st.rec.lock().unwrap().take() {
        r.cancel();
    }
    close_rec_windows(&app);
    show_main(&app);
    let lang = st.settings.lock().unwrap().lang.clone();
    update_tray(&app, &lang, false);
    let _ = app.emit("rec-cancelled", ());
}

// ------------------------------------------------------------- screenshots

fn save_shot(app: &AppHandle, s: &Settings, img: &RgbaImage) -> Result<serde_json::Value, String> {
    let ext = if s.shot_format == "jpg" { "jpg" } else { "png" };
    let dir = PathBuf::from(&s.shot_dir);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let mut p = dir.join(format!("SlaxxREC_{}.{ext}", chrono::Local::now().format("%Y-%m-%d_%H-%M-%S")));
    let mut n = 2;
    while p.exists() {
        p = dir.join(format!("SlaxxREC_{}_{n}.{ext}", chrono::Local::now().format("%Y-%m-%d_%H-%M-%S")));
        n += 1;
    }
    let bytes = screens::encode(img, ext, s.shot_quality)?;
    std::fs::write(&p, &bytes).map_err(|e| e.to_string())?;
    let mut clip_ok = false;
    if s.shot_clipboard {
        if let Ok(mut cb) = arboard::Clipboard::new() {
            clip_ok = cb
                .set_image(arboard::ImageData {
                    width: img.width() as usize,
                    height: img.height() as usize,
                    bytes: std::borrow::Cow::Borrowed(img.as_raw()),
                })
                .is_ok();
        }
    }
    let _ = app;
    Ok(json!({
        "path": p.to_string_lossy(),
        "width": img.width(),
        "height": img.height(),
        "size": bytes.len(),
        "clipboard": clip_ok,
        "thumb": screens::jpeg_data_url(img, 640, 80),
    }))
}

#[derive(Deserialize)]
struct ShotRequest {
    source: String, // monitor | window | region
    #[serde(default)]
    monitor: usize,
    #[serde(default)]
    window: u32,
}

#[tauri::command]
async fn take_screenshot(app: AppHandle, st: St<'_>, req: ShotRequest) -> Result<(), String> {
    let s = st.settings.lock().unwrap().clone();
    let hide = s.shot_hide_window || req.source == "region";
    if hide {
        hide_main(&app);
    }
    if s.shot_delay > 0 {
        let size = 220u32;
        let (mx, my, mw, mh) = monitor_rect(req.monitor);
        if let Ok(win) = helper_window(&app, "count", &format!("count:{}", s.shot_delay), size as f64, size as f64) {
            let _ = win.set_content_protected(true);
            let scale = if cfg!(target_os = "macos") { 1.0 } else { win.scale_factor().unwrap_or(1.0) };
            let sz = (size as f64 * scale) as u32;
            set_bounds(&win, mx + (mw as i32 - sz as i32) / 2, my + (mh as i32 - sz as i32) / 2, sz, sz);
            let _ = win.show();
            let _ = win.set_ignore_cursor_events(true);
            std::thread::sleep(Duration::from_millis(s.shot_delay as u64 * 1000 + 100));
            let _ = win.destroy();
        } else {
            std::thread::sleep(Duration::from_secs(s.shot_delay as u64));
        }
    }
    if hide {
        std::thread::sleep(Duration::from_millis(350));
    }
    if req.source == "region" {
        // continue with the selection overlay; it saves on confirm
        return select_region(app, st, req.monitor, "shot".into()).await;
    }
    let img = if req.source == "window" {
        screens::capture_window(req.window)
    } else {
        screens::capture_monitor(req.monitor)
    };
    let res = img.and_then(|i| save_shot(&app, &s, &i));
    if hide {
        show_main(&app);
    }
    match res {
        Ok(v) => {
            let _ = app.emit("shot-saved", v);
            Ok(())
        }
        Err(e) => Err(e),
    }
}

// ------------------------------------------------------------------ library

#[derive(Serialize)]
struct FileEntry {
    path: String,
    name: String,
    size: u64,
    modified: i64,
}

#[tauri::command]
async fn list_files(st: St<'_>, kind: String) -> Result<Vec<FileEntry>, String> {
    let s = st.settings.lock().unwrap().clone();
    let (dir, exts): (String, &[&str]) = if kind == "shot" {
        (s.shot_dir.clone(), &["png", "jpg", "jpeg"])
    } else {
        (s.video_dir.clone(), &["mp4"])
    };
    let mut v = Vec::new();
    if let Ok(rd) = std::fs::read_dir(&dir) {
        for e in rd.flatten() {
            let p = e.path();
            let ext = p.extension().map(|x| x.to_string_lossy().to_lowercase()).unwrap_or_default();
            if !exts.contains(&ext.as_str()) {
                continue;
            }
            let md = match e.metadata() {
                Ok(m) => m,
                Err(_) => continue,
            };
            let modified = md
                .modified()
                .ok()
                .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                .map(|d| d.as_millis() as i64)
                .unwrap_or(0);
            v.push(FileEntry {
                name: e.file_name().to_string_lossy().to_string(),
                path: p.to_string_lossy().to_string(),
                size: md.len(),
                modified,
            });
        }
    }
    v.sort_by(|a, b| b.modified.cmp(&a.modified));
    Ok(v)
}

#[tauri::command]
async fn file_thumb(app: AppHandle, path: String) -> Result<String, String> {
    let p = PathBuf::from(&path);
    let ext = p.extension().map(|x| x.to_string_lossy().to_lowercase()).unwrap_or_default();
    if ext != "mp4" {
        let img = image::open(&p).map_err(|e| e.to_string())?.to_rgba8();
        return Ok(screens::jpeg_data_url(&img, 360, 72));
    }
    let cache = app.path().app_cache_dir().map_err(|e| e.to_string())?.join("thumbs");
    std::fs::create_dir_all(&cache).map_err(|e| e.to_string())?;
    let md = std::fs::metadata(&p).map_err(|e| e.to_string())?;
    let key = format!(
        "{:x}_{}.jpg",
        md.len(),
        p.file_stem().map(|s| s.to_string_lossy().to_string()).unwrap_or_default()
    );
    let tp = cache.join(key);
    if !tp.exists() {
        for ss in ["1", "0"] {
            let args: Vec<String> = vec![
                "-hide_banner".into(),
                "-loglevel".into(),
                "error".into(),
                "-y".into(),
                "-ss".into(),
                ss.into(),
                "-i".into(),
                path.clone(),
                "-frames:v".into(),
                "1".into(),
                "-vf".into(),
                "scale=360:-2".into(),
                "-q:v".into(),
                "5".into(),
                tp.to_string_lossy().to_string(),
            ];
            if recorder::run_ffmpeg(&args).is_ok() && tp.exists() {
                break;
            }
        }
    }
    let bytes = std::fs::read(&tp).map_err(|e| e.to_string())?;
    Ok(format!("data:image/jpeg;base64,{}", base64::engine::general_purpose::STANDARD.encode(bytes)))
}

#[tauri::command]
fn open_file(path: String) -> Result<(), String> {
    tauri_plugin_opener::open_path(path, None::<&str>).map_err(|e| e.to_string())
}

#[tauri::command]
fn reveal_file(path: String) -> Result<(), String> {
    let p = PathBuf::from(&path);
    if p.is_dir() {
        std::fs::create_dir_all(&p).ok();
        return tauri_plugin_opener::open_path(path, None::<&str>).map_err(|e| e.to_string());
    }
    tauri_plugin_opener::reveal_item_in_dir(p).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_folder(path: String) -> Result<(), String> {
    std::fs::create_dir_all(&path).map_err(|e| e.to_string())?;
    tauri_plugin_opener::open_path(path, None::<&str>).map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_file(st: St, path: String) -> Result<(), String> {
    // only files inside the SlaxxREC folders may be deleted
    let s = st.settings.lock().unwrap().clone();
    let p = PathBuf::from(&path);
    let ok = p.starts_with(&s.video_dir) || p.starts_with(&s.shot_dir);
    if !ok {
        return Err("not allowed".into());
    }
    std::fs::remove_file(p).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err("bad url".into());
    }
    tauri_plugin_opener::open_url(url, None::<&str>).map_err(|e| e.to_string())
}

#[tauri::command]
async fn pick_folder(app: AppHandle, title: String) -> Option<String> {
    app.dialog()
        .file()
        .set_title(title)
        .blocking_pick_folder()
        .and_then(|p| p.into_path().ok())
        .map(|p| p.to_string_lossy().to_string())
}

#[tauri::command]
fn show_main_window(app: AppHandle) {
    show_main(&app);
}

// ------------------------------------------------------- hotkeys + tray

fn register_hotkeys(app: &AppHandle, s: &Settings) {
    let gs = app.global_shortcut();
    let _ = gs.unregister_all();
    for k in [&s.hotkeys.record, &s.hotkeys.pause, &s.hotkeys.screenshot] {
        if k.trim().is_empty() {
            continue;
        }
        if let Ok(sc) = k.parse::<Shortcut>() {
            if let Err(e) = gs.register(sc) {
                let _ = app.emit("app-error", format!("Hotkey {k}: {e}"));
            }
        }
    }
}

fn hotkey_action(app: &AppHandle, sc: &Shortcut) {
    let st = app.state::<Arc<AppState>>().inner().clone();
    let s = st.settings.lock().unwrap().clone();
    let is = |k: &str| k.parse::<Shortcut>().map(|x| x == *sc).unwrap_or(false);
    if is(&s.hotkeys.record) {
        toggle_record(app);
    } else if is(&s.hotkeys.pause) {
        let app2 = app.clone();
        tauri::async_runtime::spawn(async move {
            let st = app2.state::<Arc<AppState>>();
            let _ = rec_pause(app2.clone(), st).await;
        });
    } else if is(&s.hotkeys.screenshot) {
        let _ = app.emit_to("main", "hotkey-shot", ());
    }
}

fn toggle_record(app: &AppHandle) {
    let st = app.state::<Arc<AppState>>().inner().clone();
    if st.rec.lock().unwrap().is_some() {
        stop_recording(app, st);
    } else if !*st.busy.lock().unwrap() {
        let _ = app.emit_to("main", "hotkey-record", ());
    }
}

fn update_tray(app: &AppHandle, lang: &str, recording: bool) {
    let Some(tray) = app.tray_by_id("tray") else { return };
    if let Ok(menu) = tray_menu(app, lang, recording) {
        let _ = tray.set_menu(Some(menu));
    }
    let _ = tray.set_tooltip(Some(if recording {
        tr(lang, "SlaxxREC – Aufnahme läuft", "SlaxxREC – recording")
    } else {
        "SlaxxREC".to_string()
    }));
}

fn tray_menu(app: &AppHandle, lang: &str, recording: bool) -> tauri::Result<Menu<tauri::Wry>> {
    let rec = MenuItem::with_id(
        app,
        "rec",
        if recording { tr(lang, "Aufnahme beenden", "Stop recording") } else { tr(lang, "Aufnahme starten", "Start recording") },
        true,
        None::<&str>,
    )?;
    let pause = MenuItem::with_id(app, "pause", tr(lang, "Pause / Weiter", "Pause / Resume"), recording, None::<&str>)?;
    let shot = MenuItem::with_id(app, "shot", tr(lang, "Screenshot", "Screenshot"), true, None::<&str>)?;
    let show = MenuItem::with_id(app, "show", tr(lang, "SlaxxREC anzeigen", "Show SlaxxREC"), true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", tr(lang, "Beenden", "Quit"), true, None::<&str>)?;
    let sep = PredefinedMenuItem::separator(app)?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    Menu::with_items(app, &[&rec, &pause, &sep, &shot, &sep2, &show, &quit])
}

// ------------------------------------------------------------ click ripples

#[cfg(any(windows, target_os = "linux"))]
mod clicks {
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::Mutex;
    use tauri::{AppHandle, Emitter};

    static ACTIVE: AtomicBool = AtomicBool::new(false);
    static STARTED: AtomicBool = AtomicBool::new(false);
    static TARGET: Mutex<Option<(AppHandle, i32, i32, u32, u32)>> = Mutex::new(None);
    static POS: Mutex<(f64, f64)> = Mutex::new((0.0, 0.0));

    pub fn enable(app: AppHandle, x: i32, y: i32, w: u32, h: u32) {
        *TARGET.lock().unwrap() = Some((app, x, y, w, h));
        ACTIVE.store(true, Ordering::SeqCst);
        if STARTED.swap(true, Ordering::SeqCst) {
            return;
        }
        std::thread::spawn(|| {
            let _ = rdev::listen(|ev| match ev.event_type {
                rdev::EventType::MouseMove { x, y } => {
                    *POS.lock().unwrap() = (x, y);
                }
                rdev::EventType::ButtonPress(b) => {
                    if !ACTIVE.load(Ordering::SeqCst) {
                        return;
                    }
                    let (px, py) = *POS.lock().unwrap();
                    if let Some((app, x, y, w, h)) = TARGET.lock().unwrap().as_ref() {
                        let rx = px - *x as f64;
                        let ry = py - *y as f64;
                        if rx >= 0.0 && ry >= 0.0 && rx < *w as f64 && ry < *h as f64 {
                            let right = matches!(b, rdev::Button::Right);
                            let _ = app.emit_to(
                                "recov",
                                "click",
                                serde_json::json!({"x": rx, "y": ry, "right": right}),
                            );
                        }
                    }
                }
                _ => {}
            });
        });
    }

    pub fn disable() {
        ACTIVE.store(false, Ordering::SeqCst);
    }
}

#[cfg(target_os = "macos")]
mod clicks {
    use tauri::AppHandle;
    pub fn enable(_app: AppHandle, _x: i32, _y: i32, _w: u32, _h: u32) {}
    pub fn disable() {}
}

// -------------------------------------------------------------------- main

fn smoke_path() -> Option<String> {
    std::env::var("SLAXX_SMOKE").ok()
}

fn main() {
    let state = Arc::new(AppState::default());
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, sc, ev| {
                    if ev.state == ShortcutState::Pressed {
                        hotkey_action(app, sc);
                    }
                })
                .build(),
        )
        .manage(state.clone())
        .setup(move |app| {
            let handle = app.handle().clone();
            let s = settings::load(&handle);
            *state.settings.lock().unwrap() = s.clone();

            if let Some(p) = smoke_path() {
                let h2 = handle.clone();
                let s2 = s.clone();
                std::thread::spawn(move || {
                    std::thread::sleep(Duration::from_secs(4));
                    let ok = ffmpeg::available();
                    // optional: a real 3 s test recording with a pause in between
                    let test_rec = if std::env::var("SLAXX_TESTREC").is_ok() {
                        let mut s3 = s2.clone();
                        s3.countdown = 0;
                        s3.video_dir = std::env::temp_dir().join("slaxxrec-smoke").to_string_lossy().to_string();
                        let mut req = RecRequest { source: "monitor".into(), monitor: 0, window: 0, region: None };
                        if let Ok(cam) = std::env::var("SLAXX_TESTCAM") {
                            s3.camera = cam;
                            s3.pip = true;
                            s3.audio_tracks = "separate".into();
                            s3.pip_shape = std::env::var("SLAXX_TESTSHAPE").unwrap_or_else(|_| "round".into());
                            req.source = "region".into();
                            req.region = Some([100, 80, 801, 451]);
                        }
                        let grab = match &req.region {
                            Some(r) => screens::grab_for_region(0, r[0], r[1], r[2], r[3]),
                            None => screens::grab_for_monitor(0),
                        };
                        let res = grab.and_then(|g| {
                            let mut r = Recorder::start(req, &s3, Some(g), out_path(&s3))?;
                            std::thread::sleep(Duration::from_millis(1500));
                            r.pause();
                            std::thread::sleep(Duration::from_millis(500));
                            r.resume()?;
                            std::thread::sleep(Duration::from_millis(1500));
                            r.finish(|_| {})
                        });
                        match res {
                            Ok(p) => json!({"ok": true, "path": p.to_string_lossy(), "size": std::fs::metadata(&p).map(|m| m.len()).unwrap_or(0)}),
                            Err(e) => json!({"ok": false, "error": e}),
                        }
                    } else {
                        json!(null)
                    };
                    let r = json!({
                        "ok": ok,
                        "testRec": test_rec,
                        "ffmpeg": ffmpeg::version(),
                        "ffmpegPath": ffmpeg::path().to_string_lossy(),
                        "encoders": ffmpeg::encoders(),
                        "monitors": screens::monitors(false).len(),
                    });
                    let _ = std::fs::write(p, r.to_string());
                    h2.exit(0);
                });
                return Ok(());
            }

            // tray
            let lang = if s.lang.is_empty() { "de".to_string() } else { s.lang.clone() };
            let menu = tray_menu(&handle, &lang, false)?;
            let mut tb = TrayIconBuilder::with_id("tray")
                .tooltip("SlaxxREC")
                .menu(&menu)
                .show_menu_on_left_click(true)
                .on_menu_event(|app, ev| match ev.id().as_ref() {
                    "rec" => {
                        show_main(app);
                        toggle_record(app);
                    }
                    "pause" => {
                        let app2 = app.clone();
                        tauri::async_runtime::spawn(async move {
                            let st = app2.state::<Arc<AppState>>();
                            let _ = rec_pause(app2.clone(), st).await;
                        });
                    }
                    "shot" => {
                        show_main(app);
                        let _ = app.emit_to("main", "hotkey-shot", ());
                    }
                    "show" => show_main(app),
                    "quit" => {
                        let st = app.state::<Arc<AppState>>().inner().clone();
                        if let Some(r) = st.rec.lock().unwrap().take() {
                            let _ = r.finish(|_| {});
                        }
                        app.exit(0);
                    }
                    _ => {}
                });
            if let Some(icon) = handle.default_window_icon() {
                tb = tb.icon(icon.clone());
            }
            tb.build(&handle)?;

            register_hotkeys(&handle, &s);

            // warm up the encoder probe in the background
            std::thread::spawn(|| {
                let _ = ffmpeg::encoders();
            });
            Ok(())
        })
        .on_window_event(|win, ev| {
            if win.label() != "main" {
                return;
            }
            if let tauri::WindowEvent::CloseRequested { api, .. } = ev {
                let app = win.app_handle().clone();
                let st = app.state::<Arc<AppState>>().inner().clone();
                let recording = st.rec.lock().unwrap().is_some() || *st.busy.lock().unwrap();
                if recording {
                    api.prevent_close();
                    let _ = app.emit_to("main", "close-blocked", ());
                } else {
                    st.monitor_audio.lock().unwrap().take();
                    if let Some(mut c) = st.cam_preview.lock().unwrap().take() {
                        let _ = c.kill();
                    }
                    app.exit(0);
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_settings,
            set_settings,
            get_info,
            list_monitors,
            list_windows,
            list_mics,
            list_cameras,
            start_level_monitor,
            stop_level_monitor,
            get_levels,
            start_cam_preview,
            stop_cam_preview,
            select_region,
            get_freeze,
            region_done,
            rec_start,
            rec_pause,
            rec_status,
            rec_stop,
            rec_cancel,
            take_screenshot,
            list_files,
            file_thumb,
            open_file,
            reveal_file,
            open_folder,
            delete_file,
            open_url,
            pick_folder,
            show_main_window,
        ])
        .run(tauri::generate_context!())
        .expect("error while running SlaxxREC");
}
