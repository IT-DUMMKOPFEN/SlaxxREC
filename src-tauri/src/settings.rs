// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Settings are stored as JSON in the app config folder. Unknown or missing
// fields fall back to defaults, so older files keep working after updates.
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(default)]
pub struct Hotkeys {
    pub record: String,
    pub pause: String,
    pub screenshot: String,
}

impl Default for Hotkeys {
    fn default() -> Self {
        Hotkeys {
            record: "CommandOrControl+Shift+R".into(),
            pause: "CommandOrControl+Shift+P".into(),
            screenshot: "CommandOrControl+Shift+S".into(),
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(default)]
pub struct Settings {
    pub lang: String,  // "de" | "en"
    pub theme: String, // "dark" | "light"
    pub video_dir: String,
    pub shot_dir: String,
    // recording
    pub quality: u8,       // 0 = best … 4 = smallest
    pub resolution: String, // "orig" | "2160" | "1440" | "1080" | "720" | "480"
    pub fps: u32,          // 15 | 30 | 60
    pub encoder: String,   // "auto" | "x264" | concrete ffmpeg encoder name
    pub audio_tracks: String, // "mix" | "separate"
    pub system_audio: bool,
    pub mic: bool,
    pub mic_device: String,
    pub mic_volume: u32,   // percent
    pub system_volume: u32,
    pub cursor: bool,
    pub clicks: bool,
    pub countdown: u32,    // 0 | 3 | 5
    pub hide_window: bool,
    pub control_bar: bool,
    // webcam
    pub camera: String,
    pub camera_size: String, // "auto" | "1280x720" | "1920x1080" | "640x480"
    pub pip: bool,
    pub pip_corner: String, // "br" | "bl" | "tr" | "tl"
    pub pip_shape: String,  // "round" | "rect"
    pub pip_size: u32,      // percent of video width
    pub mirror: bool,
    // screenshots
    pub shot_format: String, // "png" | "jpg"
    pub shot_quality: u8,    // jpeg quality
    pub shot_delay: u32,     // seconds
    pub shot_clipboard: bool,
    pub shot_hide_window: bool,
    pub hotkeys: Hotkeys,
}

impl Default for Settings {
    fn default() -> Self {
        Settings {
            lang: String::new(),
            theme: "dark".into(),
            video_dir: String::new(),
            shot_dir: String::new(),
            quality: 1,
            resolution: "orig".into(),
            fps: 30,
            encoder: "auto".into(),
            audio_tracks: "mix".into(),
            system_audio: true,
            mic: true,
            mic_device: String::new(),
            mic_volume: 100,
            system_volume: 100,
            cursor: true,
            clicks: false,
            countdown: 3,
            hide_window: true,
            control_bar: true,
            camera: String::new(),
            camera_size: "auto".into(),
            pip: false,
            pip_corner: "br".into(),
            pip_shape: "round".into(),
            pip_size: 22,
            mirror: false,
            shot_format: "png".into(),
            shot_quality: 92,
            shot_delay: 0,
            shot_clipboard: true,
            shot_hide_window: true,
            hotkeys: Hotkeys::default(),
        }
    }
}

fn file(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_config_dir().ok().map(|d| d.join("settings.json"))
}

pub fn load(app: &AppHandle) -> Settings {
    let mut s: Settings = file(app)
        .and_then(|p| std::fs::read_to_string(p).ok())
        .and_then(|t| serde_json::from_str(&t).ok())
        .unwrap_or_default();
    if s.video_dir.is_empty() {
        let base = app
            .path()
            .video_dir()
            .or_else(|_| app.path().home_dir())
            .unwrap_or_else(|_| std::env::temp_dir());
        s.video_dir = base.join("SlaxxREC").to_string_lossy().to_string();
    }
    if s.shot_dir.is_empty() {
        let base = app
            .path()
            .picture_dir()
            .or_else(|_| app.path().home_dir())
            .unwrap_or_else(|_| std::env::temp_dir());
        s.shot_dir = base.join("SlaxxREC").to_string_lossy().to_string();
    }
    if s.fps == 0 {
        s.fps = 30;
    }
    s.quality = s.quality.min(4);
    s.pip_size = s.pip_size.clamp(10, 40);
    s
}

pub fn save(app: &AppHandle, s: &Settings) -> Result<(), String> {
    let p = file(app).ok_or("no config dir")?;
    if let Some(d) = p.parent() {
        std::fs::create_dir_all(d).map_err(|e| e.to_string())?;
    }
    let t = serde_json::to_string_pretty(s).map_err(|e| e.to_string())?;
    std::fs::write(p, t).map_err(|e| e.to_string())
}
