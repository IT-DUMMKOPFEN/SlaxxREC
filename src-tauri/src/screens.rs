// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Monitors and windows (via xcap): lists with thumbnails, screenshots and
// conversion of a window into a grab rectangle for the recorder.
use base64::Engine;
use image::{imageops::FilterType, DynamicImage, RgbaImage};
use serde::Serialize;
use std::io::Cursor;
use xcap::{Monitor, Window};

use crate::ffmpeg::ScreenGrab;

#[derive(Serialize, Clone)]
pub struct MonitorInfo {
    pub index: usize,
    pub name: String,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub px_width: u32,
    pub px_height: u32,
    pub scale: f32,
    pub primary: bool,
    pub thumb: String,
}

#[derive(Serialize, Clone)]
pub struct WindowInfo {
    pub id: u32,
    pub title: String,
    pub app: String,
    pub width: u32,
    pub height: u32,
    pub thumb: String,
}

pub fn jpeg_data_url(img: &RgbaImage, max_w: u32, quality: u8) -> String {
    let dynimg = DynamicImage::ImageRgba8(img.clone());
    let small = if img.width() > max_w {
        let h = (img.height() as f32 * max_w as f32 / img.width() as f32).max(1.0) as u32;
        dynimg.resize_exact(max_w, h, FilterType::Triangle)
    } else {
        dynimg
    };
    let rgb = small.to_rgb8();
    let mut buf = Cursor::new(Vec::new());
    let mut enc = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut buf, quality);
    if enc.encode_image(&rgb).is_err() {
        return String::new();
    }
    format!(
        "data:image/jpeg;base64,{}",
        base64::engine::general_purpose::STANDARD.encode(buf.into_inner())
    )
}

fn px_size(m: &Monitor) -> (u32, u32) {
    let w = m.width().unwrap_or(1920);
    let h = m.height().unwrap_or(1080);
    if cfg!(target_os = "macos") {
        let s = m.scale_factor().unwrap_or(1.0);
        ((w as f32 * s).round() as u32, (h as f32 * s).round() as u32)
    } else {
        (w, h)
    }
}

pub fn monitors(with_thumbs: bool) -> Vec<MonitorInfo> {
    let mut out = Vec::new();
    if let Ok(list) = Monitor::all() {
        for (i, m) in list.iter().enumerate() {
            let (pw, ph) = px_size(m);
            let thumb = if with_thumbs {
                m.capture_image().map(|img| jpeg_data_url(&img, 360, 70)).unwrap_or_default()
            } else {
                String::new()
            };
            out.push(MonitorInfo {
                index: i,
                name: m
                    .friendly_name()
                    .ok()
                    .filter(|s| !s.trim().is_empty())
                    .or_else(|| m.name().ok())
                    .unwrap_or_else(|| format!("Monitor {}", i + 1)),
                x: m.x().unwrap_or(0),
                y: m.y().unwrap_or(0),
                width: m.width().unwrap_or(0),
                height: m.height().unwrap_or(0),
                px_width: pw,
                px_height: ph,
                scale: m.scale_factor().unwrap_or(1.0),
                primary: m.is_primary().unwrap_or(i == 0),
                thumb,
            });
        }
    }
    out
}

pub fn monitor(index: usize) -> Result<Monitor, String> {
    let list = Monitor::all().map_err(|e| e.to_string())?;
    let n = list.len();
    list.into_iter().nth(index.min(n.saturating_sub(1))).ok_or_else(|| "no monitor".to_string())
}

fn usable(w: &Window) -> bool {
    if w.is_minimized().unwrap_or(false) {
        return false;
    }
    if w.pid().map(|p| p == std::process::id()).unwrap_or(false) {
        return false;
    }
    let title = w.title().unwrap_or_default();
    if title.trim().is_empty() {
        return false;
    }
    let (ww, wh) = (w.width().unwrap_or(0), w.height().unwrap_or(0));
    if ww < 80 || wh < 60 {
        return false;
    }
    let app = w.app_name().unwrap_or_default().to_lowercase();
    // desktop / shell layers that are not real windows
    !["dock", "window server", "windowserver", "control center", "controlcenter", "notification center"]
        .iter()
        .any(|x| app == *x)
        && !(title == "Program Manager" || title == "Desktop" || title == "Menubar")
}

pub fn windows(with_thumbs: bool) -> Vec<WindowInfo> {
    let mut out = Vec::new();
    if let Ok(list) = Window::all() {
        for w in list.iter().filter(|w| usable(w)).take(40) {
            let thumb = if with_thumbs {
                w.capture_image().map(|img| jpeg_data_url(&img, 300, 68)).unwrap_or_default()
            } else {
                String::new()
            };
            out.push(WindowInfo {
                id: w.id().unwrap_or(0),
                title: w.title().unwrap_or_default(),
                app: w.app_name().unwrap_or_default(),
                width: w.width().unwrap_or(0),
                height: w.height().unwrap_or(0),
                thumb,
            });
        }
    }
    out
}

pub fn find_window(id: u32) -> Result<Window, String> {
    Window::all()
        .map_err(|e| e.to_string())?
        .into_iter()
        .find(|w| w.id().map(|i| i == id).unwrap_or(false))
        .ok_or_else(|| "window not found".into())
}

fn monitor_index_of(m: &Monitor) -> usize {
    let id = m.id().unwrap_or(0);
    Monitor::all()
        .ok()
        .and_then(|l| l.iter().position(|x| x.id().unwrap_or(u32::MAX) == id))
        .unwrap_or(0)
}

pub fn grab_for_monitor(index: usize) -> Result<ScreenGrab, String> {
    let m = monitor(index)?;
    let (pw, ph) = px_size(&m);
    Ok(ScreenGrab {
        monitor: monitor_index_of(&m),
        mon_x: m.x().unwrap_or(0),
        mon_y: m.y().unwrap_or(0),
        mon_w: pw,
        mon_h: ph,
        rect: None,
        x11_window: None,
    })
}

/// rect in monitor pixels
pub fn grab_for_region(index: usize, x: u32, y: u32, w: u32, h: u32) -> Result<ScreenGrab, String> {
    let mut g = grab_for_monitor(index)?;
    let x = x.min(g.mon_w.saturating_sub(2));
    let y = y.min(g.mon_h.saturating_sub(2));
    let w = w.min(g.mon_w - x).max(2);
    let h = h.min(g.mon_h - y).max(2);
    g.rect = Some((x, y, w, h));
    Ok(g)
}

pub fn grab_for_window(id: u32) -> Result<ScreenGrab, String> {
    let w = find_window(id)?;
    let m = w.current_monitor().map_err(|e| e.to_string())?;
    let mut g = grab_for_monitor(monitor_index_of(&m))?;
    if cfg!(target_os = "linux") {
        g.x11_window = Some(id);
        g.rect = Some((0, 0, w.width().unwrap_or(2), w.height().unwrap_or(2)));
        return Ok(g);
    }
    let s = if cfg!(target_os = "macos") { m.scale_factor().unwrap_or(1.0) } else { 1.0 };
    let mx = m.x().unwrap_or(0) as f32;
    let my = m.y().unwrap_or(0) as f32;
    let wx = ((w.x().unwrap_or(0) as f32 - mx) * s).round() as i64;
    let wy = ((w.y().unwrap_or(0) as f32 - my) * s).round() as i64;
    let ww = (w.width().unwrap_or(2) as f32 * s).round() as i64;
    let wh = (w.height().unwrap_or(2) as f32 * s).round() as i64;
    // clip to the monitor
    let x0 = wx.max(0);
    let y0 = wy.max(0);
    let x1 = (wx + ww).min(g.mon_w as i64);
    let y1 = (wy + wh).min(g.mon_h as i64);
    if x1 - x0 < 16 || y1 - y0 < 16 {
        return Err("window is outside of the screen".into());
    }
    g.rect = Some((x0 as u32, y0 as u32, (x1 - x0) as u32, (y1 - y0) as u32));
    Ok(g)
}

pub fn capture_monitor(index: usize) -> Result<RgbaImage, String> {
    monitor(index)?.capture_image().map_err(|e| e.to_string())
}

pub fn capture_window(id: u32) -> Result<RgbaImage, String> {
    find_window(id)?.capture_image().map_err(|e| e.to_string())
}

pub fn encode(img: &RgbaImage, format: &str, quality: u8) -> Result<Vec<u8>, String> {
    let mut buf = Cursor::new(Vec::new());
    if format == "jpg" {
        let rgb = DynamicImage::ImageRgba8(img.clone()).to_rgb8();
        let mut enc = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut buf, quality.clamp(30, 100));
        enc.encode_image(&rgb).map_err(|e| e.to_string())?;
    } else {
        img.write_to(&mut buf, image::ImageFormat::Png).map_err(|e| e.to_string())?;
    }
    Ok(buf.into_inner())
}
