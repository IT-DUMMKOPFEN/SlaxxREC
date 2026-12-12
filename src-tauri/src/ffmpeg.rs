// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Everything that talks to the ffmpeg binary: locating it, probing
// encoders, listing webcams and building the capture command lines.
use serde::Serialize;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::sync::OnceLock;

pub const EXE: &str = if cfg!(windows) { "ffmpeg.exe" } else { "ffmpeg" };

static FFMPEG: OnceLock<PathBuf> = OnceLock::new();
static ENCODERS: OnceLock<Vec<String>> = OnceLock::new();

pub fn command(path: &PathBuf) -> Command {
    let mut c = Command::new(path);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    c.stdin(Stdio::null());
    c
}

fn run_text(path: &PathBuf, args: &[&str]) -> Option<String> {
    let out = command(path).args(args).stdout(Stdio::piped()).stderr(Stdio::piped()).output().ok()?;
    let mut s = String::from_utf8_lossy(&out.stdout).to_string();
    s.push_str(&String::from_utf8_lossy(&out.stderr));
    Some(s)
}

fn works(p: &PathBuf) -> bool {
    run_text(p, &["-hide_banner", "-version"]).map(|t| t.contains("ffmpeg version")).unwrap_or(false)
}

fn has_device(p: &PathBuf, dev: &str) -> bool {
    run_text(p, &["-hide_banner", "-devices"])
        .map(|t| t.lines().any(|l| l.split_whitespace().nth(1) == Some(dev)))
        .unwrap_or(false)
}

fn candidates() -> Vec<PathBuf> {
    let mut v = Vec::new();
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            v.push(dir.join(EXE));
            // dev builds: src-tauri/binaries/ffmpeg-<triple>
            for anc in dir.ancestors().take(5) {
                let b = anc.join("binaries");
                if let Ok(rd) = std::fs::read_dir(&b) {
                    for e in rd.flatten() {
                        let n = e.file_name().to_string_lossy().to_string();
                        if n.starts_with("ffmpeg-") {
                            v.push(e.path());
                        }
                    }
                }
            }
        }
    }
    v
}

/// Finds a working ffmpeg. On Linux a system ffmpeg is preferred when it
/// can grab X11 (it then also matches the local VAAPI drivers).
pub fn path() -> &'static PathBuf {
    FFMPEG.get_or_init(|| {
        if let Ok(p) = std::env::var("SLAXXREC_FFMPEG") {
            let pb = PathBuf::from(p);
            if works(&pb) {
                return pb;
            }
        }
        let system = PathBuf::from(EXE);
        if cfg!(target_os = "linux") && works(&system) && has_device(&system, "x11grab") {
            return system;
        }
        for c in candidates() {
            if c.exists() && works(&c) {
                return c;
            }
        }
        for p in ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"] {
            let pb = PathBuf::from(p);
            if pb.exists() && works(&pb) {
                return pb;
            }
        }
        system
    })
}

pub fn available() -> bool {
    works(path())
}

pub fn version() -> String {
    run_text(path(), &["-hide_banner", "-version"])
        .and_then(|t| t.lines().next().map(|l| l.to_string()))
        .unwrap_or_else(|| "ffmpeg not found".into())
}

// ---------------------------------------------------------------- encoders

fn hw_candidates() -> Vec<&'static str> {
    if cfg!(target_os = "macos") {
        vec!["h264_videotoolbox"]
    } else if cfg!(windows) {
        vec!["h264_nvenc", "h264_qsv", "h264_amf"]
    } else {
        vec!["h264_nvenc", "h264_vaapi", "h264_qsv"]
    }
}

fn test_encoder(enc: &str) -> bool {
    let p = path();
    let mut args: Vec<String> = vec!["-hide_banner".into(), "-loglevel".into(), "error".into()];
    if enc == "h264_vaapi" {
        args.extend(["-vaapi_device".into(), "/dev/dri/renderD128".into()]);
    }
    args.extend(
        ["-f", "lavfi", "-i", "color=c=black:s=320x240:r=30:d=0.3"]
            .iter()
            .map(|s| s.to_string()),
    );
    if enc == "h264_vaapi" {
        args.extend(["-vf".into(), "format=nv12,hwupload".into()]);
    } else {
        args.extend(["-pix_fmt".into(), "yuv420p".into()]);
    }
    args.extend(["-c:v".into(), enc.into(), "-f".into(), "null".into(), "-".into()]);
    command(p)
        .args(&args)
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|s| s.success())
        .unwrap_or(false)
}

/// Working H.264 encoders, best first; "libx264" is always last.
pub fn encoders() -> &'static Vec<String> {
    ENCODERS.get_or_init(|| {
        let mut v: Vec<String> = hw_candidates()
            .into_iter()
            .filter(|e| test_encoder(e))
            .map(|s| s.to_string())
            .collect();
        v.push("libx264".into());
        v
    })
}

pub fn pick_encoder(wanted: &str) -> String {
    let list = encoders();
    match wanted {
        "auto" | "" => list[0].clone(),
        "x264" | "libx264" => "libx264".into(),
        other if list.iter().any(|e| e == other) => other.to_string(),
        _ => list[0].clone(),
    }
}

/// Encoder options for quality level 0 (best) … 4 (smallest).
/// Returns (args, filter appended at the end of the video chain).
pub fn encoder_args(enc: &str, level: u8) -> (Vec<String>, String) {
    let l = level.min(4) as usize;
    let crf = [18, 21, 24, 28, 32][l];
    let s = |v: &[&str]| v.iter().map(|x| x.to_string()).collect::<Vec<String>>();
    match enc {
        "h264_nvenc" => (
            s(&["-c:v", "h264_nvenc", "-preset", "p4", "-rc", "vbr", "-cq", &crf.to_string(), "-b:v", "0"]),
            "format=yuv420p".into(),
        ),
        "h264_qsv" => (
            s(&["-c:v", "h264_qsv", "-preset", "veryfast", "-global_quality", &crf.to_string()]),
            "format=nv12".into(),
        ),
        "h264_amf" => (
            s(&[
                "-c:v", "h264_amf", "-quality", "speed", "-rc", "cqp", "-qp_i", &crf.to_string(), "-qp_p",
                &(crf + 2).to_string(),
            ]),
            "format=nv12".into(),
        ),
        "h264_videotoolbox" => {
            let q = [80, 68, 58, 48, 38][l];
            (
                s(&["-c:v", "h264_videotoolbox", "-q:v", &q.to_string(), "-realtime", "1", "-allow_sw", "1"]),
                "format=nv12".into(),
            )
        }
        "h264_vaapi" => (s(&["-c:v", "h264_vaapi", "-qp", &crf.to_string()]), "format=nv12,hwupload".into()),
        _ => (
            s(&["-c:v", "libx264", "-preset", "veryfast", "-crf", &crf.to_string(), "-pix_fmt", "yuv420p"]),
            "format=yuv420p".into(),
        ),
    }
}

pub fn pre_input_args(enc: &str) -> Vec<String> {
    if enc == "h264_vaapi" {
        vec!["-vaapi_device".into(), "/dev/dri/renderD128".into()]
    } else {
        vec![]
    }
}

// ----------------------------------------------------------------- webcams

#[derive(Serialize, Clone, Debug)]
pub struct Camera {
    pub id: String,
    pub name: String,
}

pub fn cameras() -> Vec<Camera> {
    #[cfg(target_os = "linux")]
    {
        let mut v = Vec::new();
        if let Ok(rd) = std::fs::read_dir("/sys/class/video4linux") {
            let mut names: Vec<String> =
                rd.flatten().map(|e| e.file_name().to_string_lossy().to_string()).collect();
            names.sort();
            for n in names {
                let base = format!("/sys/class/video4linux/{n}");
                let idx = std::fs::read_to_string(format!("{base}/index")).unwrap_or_default();
                if idx.trim() != "0" && !idx.trim().is_empty() {
                    continue; // metadata node of the same camera
                }
                let name = std::fs::read_to_string(format!("{base}/name"))
                    .map(|s| s.trim().to_string())
                    .unwrap_or_else(|_| n.clone());
                v.push(Camera { id: format!("/dev/{n}"), name });
            }
        }
        v
    }
    #[cfg(windows)]
    {
        let mut v = Vec::new();
        let t = run_text(path(), &["-hide_banner", "-list_devices", "true", "-f", "dshow", "-i", "dummy"])
            .unwrap_or_default();
        for line in t.lines() {
            if !line.contains("(video)") {
                continue;
            }
            if let (Some(a), Some(b)) = (line.find('"'), line.rfind('"')) {
                if b > a {
                    let name = line[a + 1..b].to_string();
                    if !v.iter().any(|c: &Camera| c.id == name) {
                        v.push(Camera { id: name.clone(), name });
                    }
                }
            }
        }
        v
    }
    #[cfg(target_os = "macos")]
    {
        avf_devices().0
    }
}

/// macOS: (cameras, screens as (screen number, avfoundation index)).
#[cfg(target_os = "macos")]
pub fn avf_devices() -> (Vec<Camera>, Vec<(usize, usize)>) {
    let t = run_text(path(), &["-hide_banner", "-f", "avfoundation", "-list_devices", "true", "-i", ""])
        .unwrap_or_default();
    let mut cams = Vec::new();
    let mut screens = Vec::new();
    let mut in_video = false;
    for line in t.lines() {
        if line.contains("AVFoundation video devices") {
            in_video = true;
            continue;
        }
        if line.contains("AVFoundation audio devices") {
            in_video = false;
            continue;
        }
        if !in_video {
            continue;
        }
        // "[AVFoundation indev @ 0x…] [0] FaceTime HD Camera"
        let rest = match line.find("] [") {
            Some(p) => &line[p + 3..],
            None => continue,
        };
        let close = match rest.find(']') {
            Some(c) => c,
            None => continue,
        };
        let idx: usize = match rest[..close].parse() {
            Ok(i) => i,
            Err(_) => continue,
        };
        let name = rest[close + 1..].trim().to_string();
        if let Some(n) = name.strip_prefix("Capture screen ") {
            if let Ok(sn) = n.trim().parse::<usize>() {
                screens.push((sn, idx));
            }
        } else {
            cams.push(Camera { id: idx.to_string(), name });
        }
    }
    (cams, screens)
}

/// Input arguments for a webcam. `size` is "auto" or "WxH".
pub fn camera_input(id: &str, size: &str, fps: u32) -> Vec<String> {
    let mut a: Vec<String> = Vec::new();
    // test source for automated checks (no real camera on build machines)
    if let Some(src) = id.strip_prefix("lavfi:") {
        return vec!["-f".into(), "lavfi".into(), "-i".into(), src.into()];
    }
    let sized = size != "auto" && !size.is_empty();
    #[cfg(windows)]
    {
        a.extend(["-f".into(), "dshow".into(), "-rtbufsize".into(), "256M".into()]);
        if sized {
            a.extend(["-video_size".into(), size.into()]);
        }
        let _ = fps;
        a.extend(["-i".into(), format!("video={id}")]);
    }
    #[cfg(target_os = "macos")]
    {
        a.extend(["-f".into(), "avfoundation".into(), "-framerate".into(), fps.min(30).to_string()]);
        if sized {
            a.extend(["-video_size".into(), size.into()]);
        }
        a.extend(["-i".into(), format!("{id}:none")]);
    }
    #[cfg(target_os = "linux")]
    {
        a.extend(["-f".into(), "v4l2".into(), "-thread_queue_size".into(), "64".into()]);
        if sized {
            a.extend(["-input_format".into(), "mjpeg".into(), "-video_size".into(), size.into()]);
        }
        let _ = fps;
        a.extend(["-i".into(), id.into()]);
    }
    a
}

// ------------------------------------------------------------ screen input

/// What to grab from the screen, in physical pixels.
#[derive(Clone, Debug)]
pub struct ScreenGrab {
    /// monitor index in xcap order
    pub monitor: usize,
    /// monitor origin on the virtual desktop (physical px on Win/Linux)
    pub mon_x: i32,
    pub mon_y: i32,
    /// full monitor size in pixels
    pub mon_w: u32,
    pub mon_h: u32,
    /// rectangle relative to the monitor, pixels; None = whole monitor
    pub rect: Option<(u32, u32, u32, u32)>,
    /// Linux: grab this X11 window directly
    pub x11_window: Option<u32>,
}

/// Returns (input args, crop filter or "").
pub fn screen_input(g: &ScreenGrab, fps: u32, cursor: bool, clicks: bool) -> (Vec<String>, String) {
    let mut a: Vec<String> = Vec::new();
    let (rx, ry, rw, rh) = g.rect.unwrap_or((0, 0, g.mon_w, g.mon_h));
    let even = |v: u32| (v / 2 * 2).max(2);
    #[cfg(windows)]
    {
        let _ = clicks;
        a.extend([
            "-f".into(),
            "gdigrab".into(),
            "-thread_queue_size".into(),
            "64".into(),
            "-framerate".into(),
            fps.to_string(),
            "-draw_mouse".into(),
            if cursor { "1".into() } else { "0".into() },
            "-offset_x".into(),
            (g.mon_x + rx as i32).to_string(),
            "-offset_y".into(),
            (g.mon_y + ry as i32).to_string(),
            "-video_size".into(),
            format!("{}x{}", even(rw), even(rh)),
            "-i".into(),
            "desktop".into(),
        ]);
        (a, String::new())
    }
    #[cfg(target_os = "linux")]
    {
        let _ = clicks;
        let display = std::env::var("DISPLAY").unwrap_or_else(|_| ":0".into());
        a.extend([
            "-f".into(),
            "x11grab".into(),
            "-thread_queue_size".into(),
            "64".into(),
            "-framerate".into(),
            fps.to_string(),
            "-draw_mouse".into(),
            if cursor { "1".into() } else { "0".into() },
        ]);
        if let Some(w) = g.x11_window {
            a.extend(["-window_id".into(), format!("0x{w:x}"), "-i".into(), display]);
            return (a, "crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0".into());
        }
        a.extend([
            "-video_size".into(),
            format!("{}x{}", even(rw), even(rh)),
            "-i".into(),
            format!("{}+{},{}", display, g.mon_x + rx as i32, g.mon_y + ry as i32),
        ]);
        (a, String::new())
    }
    #[cfg(target_os = "macos")]
    {
        let (_, screens) = avf_devices();
        let idx = screens
            .iter()
            .find(|(sn, _)| *sn == g.monitor)
            .or_else(|| screens.first())
            .map(|(_, i)| *i)
            .unwrap_or(1);
        a.extend([
            "-f".into(),
            "avfoundation".into(),
            "-thread_queue_size".into(),
            "64".into(),
            "-framerate".into(),
            fps.to_string(),
            "-capture_cursor".into(),
            if cursor { "1".into() } else { "0".into() },
            "-capture_mouse_clicks".into(),
            if clicks { "1".into() } else { "0".into() },
            "-pixel_format".into(),
            "nv12".into(),
            "-i".into(),
            format!("{idx}:none"),
        ]);
        let crop = match g.rect {
            Some(_) => format!("crop={}:{}:{}:{}", even(rw), even(rh), rx, ry),
            None => "crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0".into(),
        };
        (a, crop)
    }
}

/// Scale filter for the resolution setting ("orig" keeps the size).
pub fn scale_filter(res: &str) -> String {
    match res {
        "2160" | "1440" | "1080" | "720" | "480" => {
            format!("scale=-2:'min({res},ih)':flags=bicubic")
        }
        _ => "scale=trunc(iw/2)*2:trunc(ih/2)*2".into(),
    }
}
