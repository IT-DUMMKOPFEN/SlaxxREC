// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// The recorder: ffmpeg grabs and encodes the picture (screen, window,
// region or webcam, optionally with a webcam picture-in-picture), cpal
// records the sound into WAV files. Pause = a new segment. On stop the
// segments get their sound (aligned + mixed) and are joined into one MP4.
use std::io::{BufRead, BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Stdio};
use std::sync::atomic::{AtomicI64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use image::{GrayImage, Luma, Rgba, RgbaImage};
use serde::{Deserialize, Serialize};

use crate::audio::{AudioEngine, SegmentFiles};
use crate::ffmpeg::{self, ScreenGrab};
use crate::settings::Settings;

#[derive(Deserialize, Clone, Debug)]
pub struct RecRequest {
    pub source: String, // "monitor" | "window" | "region" | "webcam"
    #[serde(default)]
    pub monitor: usize,
    #[serde(default)]
    pub window: u32,
    #[serde(default)]
    pub region: Option<[u32; 4]>,
}

#[derive(Serialize, Clone)]
pub struct RecStatus {
    pub active: bool,
    pub paused: bool,
    pub seconds: f64,
    pub bytes: u64,
    pub failed: Option<String>,
}

struct Running {
    child: Child,
    stdin: Option<ChildStdin>,
    video_start: Arc<Mutex<Option<Instant>>>,
    last_us: Arc<AtomicI64>,
    stderr: Arc<Mutex<String>>,
    video: PathBuf,
    audio: SegmentFiles,
}

struct Seg {
    video: PathBuf,
    audio: SegmentFiles,
    video_start: Option<Instant>,
    /// encoded video length in seconds (from ffmpeg progress)
    duration: f64,
}

pub struct Recorder {
    work: PathBuf,
    pub out: PathBuf,
    args: Vec<String>,
    audio: AudioEngine,
    segs: Vec<Seg>,
    cur: Option<Running>,
    elapsed_before: Duration,
    seg_started: Instant,
    separate_tracks: bool,
    pub warnings: Vec<String>,
    failed: Option<String>,
}

fn even(v: u32) -> u32 {
    (v / 2 * 2).max(2)
}

/// Output size after the resolution setting.
fn scaled_size(w: u32, h: u32, res: &str) -> (u32, u32) {
    let target: u32 = res.parse().unwrap_or(0);
    if target > 0 && h > target {
        (even((w as f64 * target as f64 / h as f64).round() as u32), even(target))
    } else {
        (even(w), even(h))
    }
}

fn write_masks(dir: &Path, w: u32, h: u32, round: bool) -> Result<(PathBuf, PathBuf), String> {
    let mut mask = GrayImage::new(w, h);
    let mut ring = RgbaImage::new(w, h);
    let (fw, fh) = (w as f32, h as f32);
    let border = (fw.min(fh) * 0.035).max(2.0);
    let radius = if round { fw.min(fh) / 2.0 } else { (fw.min(fh) * 0.08).max(6.0) };
    // signed distance to a rounded rectangle (negative = inside)
    let sd = |x: f32, y: f32| -> f32 {
        let cx = fw / 2.0;
        let cy = fh / 2.0;
        let qx = (x - cx).abs() - (cx - radius);
        let qy = (y - cy).abs() - (cy - radius);
        let ox = qx.max(0.0);
        let oy = qy.max(0.0);
        (ox * ox + oy * oy).sqrt() + qx.max(qy).min(0.0) - radius
    };
    for y in 0..h {
        for x in 0..w {
            let d = sd(x as f32 + 0.5, y as f32 + 0.5);
            let a = (0.5 - d).clamp(0.0, 1.0);
            mask.put_pixel(x, y, Luma([(a * 255.0) as u8]));
            // white ring just inside the edge
            let inner = (0.5 - (d + border)).clamp(0.0, 1.0);
            let ra = (a - inner).clamp(0.0, 1.0);
            ring.put_pixel(x, y, Rgba([255, 255, 255, (ra * 235.0) as u8]));
        }
    }
    let mp = dir.join("pip_mask.png");
    let rp = dir.join("pip_ring.png");
    mask.save(&mp).map_err(|e| e.to_string())?;
    ring.save(&rp).map_err(|e| e.to_string())?;
    Ok((mp, rp))
}

/// Builds the ffmpeg argument list (without the output file).
/// `fallback` drops optional camera options that a device might reject.
fn build_args(
    req: &RecRequest,
    s: &Settings,
    grab: &Option<ScreenGrab>,
    work: &Path,
    fallback: bool,
) -> Result<Vec<String>, String> {
    let enc = ffmpeg::pick_encoder(&s.encoder);
    let (enc_args, enc_filter) = ffmpeg::encoder_args(&enc, s.quality);
    let fps = s.fps.clamp(5, 60);
    let cam_size = if fallback { "auto" } else { s.camera_size.as_str() };
    let mut a: Vec<String> = vec!["-hide_banner".into(), "-loglevel".into(), "error".into(), "-y".into()];
    a.extend(ffmpeg::pre_input_args(&enc));
    let mut chain: Vec<String> = Vec::new();

    if req.source == "webcam" {
        if s.camera.is_empty() {
            return Err("no camera".into());
        }
        a.extend(ffmpeg::camera_input(&s.camera, cam_size, fps));
        let mut f = String::from("[0:v]");
        if s.mirror {
            f.push_str("hflip,");
        }
        f.push_str(&ffmpeg::scale_filter(&s.resolution));
        f.push_str(&format!(",fps={fps},{enc_filter}[vout]"));
        chain.push(f);
    } else {
        let g = grab.as_ref().ok_or("no screen")?;
        let (inp, crop) = ffmpeg::screen_input(g, fps, s.cursor, s.clicks);
        a.extend(inp);
        let (_, _, rw, rh) = g.rect.unwrap_or((0, 0, g.mon_w, g.mon_h));
        let (ow, oh) = scaled_size(rw, rh, &s.resolution);
        let mut base = String::from("[0:v]");
        if !crop.is_empty() {
            base.push_str(&crop);
            base.push(',');
        }
        base.push_str(&ffmpeg::scale_filter(&s.resolution));
        let pip = s.pip && !s.camera.is_empty();
        if pip {
            base.push_str("[base]");
            chain.push(base);
            a.extend(ffmpeg::camera_input(&s.camera, cam_size, fps));
            let round = s.pip_shape != "rect";
            let cw = even((ow as f32 * s.pip_size.clamp(10, 40) as f32 / 100.0) as u32).max(64);
            let ch = if round { cw } else { even(cw * 9 / 16) };
            let (mask, ring) = write_masks(work, cw, ch, round)?;
            for p in [&mask, &ring] {
                a.extend([
                    "-loop".into(),
                    "1".into(),
                    "-framerate".into(),
                    fps.to_string(),
                    "-i".into(),
                    p.to_string_lossy().to_string(),
                ]);
            }
            let crop_cam = if round {
                "crop='min(iw,ih)':'min(iw,ih)'".to_string()
            } else {
                "crop='min(iw,ih*16/9)':'min(ih,iw*9/16)'".to_string()
            };
            let mirror = if s.mirror { ",hflip" } else { "" };
            chain.push(format!(
                "[1:v]{crop_cam},scale={cw}:{ch}{mirror},format=yuva420p[cam0];[2:v]format=gray[m];[cam0][m]alphamerge[cam1];[3:v]format=rgba[ring];[cam1][ring]overlay=0:0[cam]"
            ));
            let margin = ((ow.min(oh) as f32) * 0.03).max(12.0) as u32;
            let (x, y) = match s.pip_corner.as_str() {
                "tl" => (format!("{margin}"), format!("{margin}")),
                "tr" => (format!("W-w-{margin}"), format!("{margin}")),
                "bl" => (format!("{margin}"), format!("H-h-{margin}")),
                _ => (format!("W-w-{margin}"), format!("H-h-{margin}")),
            };
            chain.push(format!(
                "[base][cam]overlay=x={x}:y={y}:eof_action=repeat:repeatlast=1,fps={fps},{enc_filter}[vout]"
            ));
        } else {
            base.push_str(&format!(",fps={fps},{enc_filter}[vout]"));
            chain.push(base);
        }
    }
    a.extend(["-filter_complex".into(), chain.join(";"), "-map".into(), "[vout]".into(), "-an".into()]);
    a.extend(enc_args);
    a.extend(["-g".into(), (fps * 2).to_string()]);
    a.extend([
        "-progress".into(),
        "pipe:1".into(),
        "-stats_period".into(),
        "0.25".into(),
        "-f".into(),
        "matroska".into(),
    ]);
    Ok(a)
}

type Spawned = (Child, Arc<Mutex<Option<Instant>>>, Arc<AtomicI64>, Arc<Mutex<String>>);

fn spawn(args: &[String], video: &Path) -> Result<Spawned, String> {
    let mut cmd = ffmpeg::command(ffmpeg::path());
    cmd.args(args).arg(video).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
    let mut child = cmd.spawn().map_err(|e| format!("ffmpeg: {e}"))?;
    let vs: Arc<Mutex<Option<Instant>>> = Arc::new(Mutex::new(None));
    let err: Arc<Mutex<String>> = Arc::new(Mutex::new(String::new()));
    let last: Arc<AtomicI64> = Arc::new(AtomicI64::new(0));
    if let Some(out) = child.stdout.take() {
        let vs2 = vs.clone();
        let last2 = last.clone();
        std::thread::spawn(move || {
            for line in BufReader::new(out).lines().map_while(Result::ok) {
                if let Some(v) = line.strip_prefix("out_time_us=") {
                    if let Ok(us) = v.trim().parse::<i64>() {
                        if us > 0 {
                            last2.store(us, Ordering::Relaxed);
                            let mut g = vs2.lock().unwrap();
                            if g.is_none() {
                                *g = Instant::now().checked_sub(Duration::from_micros(us as u64));
                            }
                        }
                    }
                }
            }
        });
    }
    if let Some(mut e) = child.stderr.take() {
        let err2 = err.clone();
        std::thread::spawn(move || {
            let mut buf = [0u8; 2048];
            while let Ok(n) = e.read(&mut buf) {
                if n == 0 {
                    break;
                }
                let mut g = err2.lock().unwrap();
                g.push_str(&String::from_utf8_lossy(&buf[..n]));
                if g.len() > 8000 {
                    let cut = g.len() - 6000;
                    let idx = (cut..g.len()).find(|i| g.is_char_boundary(*i)).unwrap_or(0);
                    *g = g[idx..].to_string();
                }
            }
        });
    }
    Ok((child, vs, last, err))
}

/// Waits briefly; Err(stderr) if ffmpeg died right away.
fn check_alive(child: &mut Child, err: &Arc<Mutex<String>>) -> Result<(), String> {
    let t = Instant::now();
    while t.elapsed() < Duration::from_millis(1800) {
        if let Ok(Some(_)) = child.try_wait() {
            std::thread::sleep(Duration::from_millis(150));
            let e = err.lock().unwrap().trim().to_string();
            return Err(if e.is_empty() { "ffmpeg stopped".into() } else { e });
        }
        std::thread::sleep(Duration::from_millis(60));
    }
    Ok(())
}

impl Recorder {
    pub fn start(req: RecRequest, s: &Settings, grab: Option<ScreenGrab>, out: PathBuf) -> Result<Recorder, String> {
        if !ffmpeg::available() {
            return Err("FFMPEG_MISSING".into());
        }
        let work = std::env::temp_dir().join(format!("slaxxrec-{}", std::process::id()))
            .join(chrono::Local::now().format("%H%M%S%3f").to_string());
        std::fs::create_dir_all(&work).map_err(|e| e.to_string())?;
        if let Some(d) = out.parent() {
            std::fs::create_dir_all(d).map_err(|e| e.to_string())?;
        }
        let mic = if s.mic { Some((s.mic_device.clone(), s.mic_volume as f32 / 100.0)) } else { None };
        let sys = if s.system_audio { Some(s.system_volume as f32 / 100.0) } else { None };
        let audio = AudioEngine::start(mic, sys);
        let mut warnings = audio.warnings.clone();

        let mut rec = Recorder {
            work: work.clone(),
            out,
            args: Vec::new(),
            audio,
            segs: Vec::new(),
            cur: None,
            elapsed_before: Duration::ZERO,
            seg_started: Instant::now(),
            separate_tracks: s.audio_tracks == "separate",
            warnings: Vec::new(),
            failed: None,
        };
        // try the full configuration first, then without optional camera options
        let mut last_err = String::new();
        for fallback in [false, true] {
            let uses_cam = req.source == "webcam" || (s.pip && !s.camera.is_empty());
            if fallback && (!uses_cam || s.camera_size == "auto") {
                break;
            }
            rec.args = build_args(&req, s, &grab, &work, fallback)?;
            match rec.open_segment() {
                Ok(()) => {
                    rec.warnings = std::mem::take(&mut warnings);
                    return Ok(rec);
                }
                Err(e) => last_err = e,
            }
        }
        let _ = std::fs::remove_dir_all(&work);
        Err(last_err)
    }

    fn open_segment(&mut self) -> Result<(), String> {
        let idx = self.segs.len();
        let video = self.work.join(format!("video_{idx}.mkv"));
        let audio = self.audio.begin_segment(&self.work, idx)?;
        let spawned = Instant::now();
        let (mut child, vs, last_us, err) = match spawn(&self.args, &video) {
            Ok(x) => x,
            Err(e) => {
                self.audio.end_segment();
                return Err(e);
            }
        };
        if let Err(e) = check_alive(&mut child, &err) {
            self.audio.end_segment();
            let _ = std::fs::remove_file(&video);
            return Err(e);
        }
        let stdin = child.stdin.take();
        self.seg_started = spawned;
        self.cur = Some(Running { child, stdin, video_start: vs, last_us, stderr: err, video, audio });
        Ok(())
    }

    fn close_segment(&mut self) {
        if let Some(mut r) = self.cur.take() {
            if let Some(mut si) = r.stdin.take() {
                let _ = si.write_all(b"q\n");
                let _ = si.flush();
            }
            let t = Instant::now();
            loop {
                match r.child.try_wait() {
                    Ok(Some(_)) => break,
                    Ok(None) if t.elapsed() < Duration::from_secs(12) => std::thread::sleep(Duration::from_millis(50)),
                    _ => {
                        let _ = r.child.kill();
                        let _ = r.child.wait();
                        break;
                    }
                }
            }
            self.audio.end_segment();
            self.elapsed_before += self.seg_started.elapsed();
            let vs = *r.video_start.lock().unwrap();
            let mut duration = probe_duration(&r.video).unwrap_or(0.0);
            if duration <= 0.0 {
                duration = r.last_us.load(Ordering::Relaxed) as f64 / 1_000_000.0;
            }
            if r.video.exists() && std::fs::metadata(&r.video).map(|m| m.len() > 1024).unwrap_or(false) {
                self.segs.push(Seg { video: r.video, audio: r.audio, video_start: vs, duration });
            }
        }
    }

    pub fn pause(&mut self) {
        if self.cur.is_some() {
            self.close_segment();
        }
    }

    pub fn resume(&mut self) -> Result<(), String> {
        if self.cur.is_none() {
            self.open_segment()?;
        }
        Ok(())
    }

    pub fn is_paused(&self) -> bool {
        self.cur.is_none()
    }

    pub fn set_gain(&self, mic: f32, sys: f32) {
        self.audio.set_gain(mic, sys);
    }

    pub fn status(&mut self) -> RecStatus {
        let mut seconds = self.elapsed_before.as_secs_f64();
        let mut bytes: u64 = self.segs.iter().map(|s| std::fs::metadata(&s.video).map(|m| m.len()).unwrap_or(0)).sum();
        if let Some(r) = self.cur.as_mut() {
            seconds += self.seg_started.elapsed().as_secs_f64();
            bytes += std::fs::metadata(&r.video).map(|m| m.len()).unwrap_or(0);
            if let Ok(Some(_)) = r.child.try_wait() {
                if self.failed.is_none() {
                    let e = r.stderr.lock().unwrap().trim().to_string();
                    self.failed = Some(if e.is_empty() { "ffmpeg stopped".into() } else { e });
                }
            }
        }
        if self.failed.is_none() {
            if let Some(e) = self.audio.last_error() {
                if !self.warnings.contains(&e) {
                    self.warnings.push(e);
                }
            }
        }
        RecStatus { active: true, paused: self.cur.is_none(), seconds, bytes, failed: self.failed.clone() }
    }

    /// Stops and writes the final MP4. `progress` gets 0..1.
    pub fn finish(mut self, progress: impl Fn(f32)) -> Result<PathBuf, String> {
        self.close_segment();
        let segs = std::mem::take(&mut self.segs);
        if segs.is_empty() {
            let _ = std::fs::remove_dir_all(&self.work);
            return Err("NOTHING_RECORDED".into());
        }
        let n = segs.len();
        let mut parts: Vec<PathBuf> = Vec::new();
        for (i, seg) in segs.iter().enumerate() {
            progress(i as f32 / (n as f32 + 1.0));
            let part = self.work.join(format!("part_{i}.mp4"));
            self.mux_segment(seg, &part)?;
            parts.push(part);
        }
        progress(n as f32 / (n as f32 + 1.0));
        if parts.len() == 1 {
            if std::fs::rename(&parts[0], &self.out).is_err() {
                std::fs::copy(&parts[0], &self.out).map_err(|e| e.to_string())?;
            }
        } else {
            let list = self.work.join("list.txt");
            let txt: String = parts
                .iter()
                .map(|p| format!("file '{}'\n", p.to_string_lossy().replace('\\', "/").replace('\'', "'\\''")))
                .collect();
            std::fs::write(&list, txt).map_err(|e| e.to_string())?;
            let args: Vec<String> = [
                "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i",
            ]
            .iter()
            .map(|s| s.to_string())
            .chain([list.to_string_lossy().to_string()])
            .chain(["-map", "0", "-c", "copy", "-movflags", "+faststart"].iter().map(|s| s.to_string()))
            .chain([self.out.to_string_lossy().to_string()])
            .collect();
            run_ffmpeg(&args)?;
        }
        progress(1.0);
        let _ = std::fs::remove_dir_all(&self.work);
        Ok(self.out.clone())
    }

    fn mux_segment(&self, seg: &Seg, part: &Path) -> Result<(), String> {
        let mut args: Vec<String> =
            ["-hide_banner", "-loglevel", "error", "-y", "-i"].iter().map(|s| s.to_string()).collect();
        args.push(seg.video.to_string_lossy().to_string());
        // audio inputs with their offset to the first video frame
        let mut tracks: Vec<(usize, f64, &str)> = Vec::new();
        let vstart = seg.video_start.unwrap_or(seg.audio.started);
        let offset = vstart.saturating_duration_since(seg.audio.started).as_secs_f64()
            - seg.audio.started.saturating_duration_since(vstart).as_secs_f64();
        let mut idx = 1;
        for (p, title) in [(&seg.audio.sys, "System"), (&seg.audio.mic, "Mikrofon / Microphone")] {
            if let Some(p) = p {
                if std::fs::metadata(p).map(|m| m.len() > 100).unwrap_or(false) {
                    args.push("-i".into());
                    args.push(p.to_string_lossy().to_string());
                    tracks.push((idx, offset, title));
                    idx += 1;
                }
            }
        }
        let align = |i: usize, off: f64| -> String {
            if off >= 0.0 {
                format!("[{i}:a]atrim=start={off:.3},asetpts=PTS-STARTPTS,aresample=48000")
            } else {
                let ms = (-off * 1000.0) as i64;
                format!("[{i}:a]aresample=48000,adelay=delays={ms}:all=1")
            }
        };
        // pad/cut every audio track to exactly the video length
        let dur = seg.duration;
        let pad = if dur > 0.0 {
            format!("apad=whole_dur={dur:.3},atrim=end={dur:.3}")
        } else {
            "apad".to_string()
        };
        let mut filters: Vec<String> = Vec::new();
        let mut maps: Vec<String> = vec!["-map".into(), "0:v".into()];
        let mut meta: Vec<String> = Vec::new();
        if tracks.is_empty() {
            // video only
        } else if tracks.len() == 1 || !self.separate_tracks {
            for (k, (i, off, _)) in tracks.iter().enumerate() {
                filters.push(format!("{}[t{k}]", align(*i, *off)));
            }
            if tracks.len() == 1 {
                filters.push(format!("[t0]{pad}[aout]"));
            } else {
                filters.push(format!("[t0][t1]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.97,{pad}[aout]"));
            }
            maps.extend(["-map".into(), "[aout]".into()]);
        } else {
            for (k, (i, off, title)) in tracks.iter().enumerate() {
                filters.push(format!("{},{pad}[a{k}]", align(*i, *off)));
                maps.extend(["-map".into(), format!("[a{k}]")]);
                meta.extend([format!("-metadata:s:a:{k}"), format!("title={title}")]);
            }
            meta.extend(["-disposition:a:0".into(), "default".into(), "-disposition:a:1".into(), "0".into()]);
        }
        if !filters.is_empty() {
            args.push("-filter_complex".into());
            args.push(filters.join(";"));
        }
        args.extend(maps);
        args.extend(["-c:v".into(), "copy".into()]);
        if !tracks.is_empty() {
            args.extend(
                ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"].iter().map(|s| s.to_string()),
            );
            if dur > 0.0 {
                args.extend(["-t".into(), format!("{dur:.3}")]);
            }
        }
        args.extend(meta);
        args.extend(["-movflags".into(), "+faststart".into()]);
        args.push(part.to_string_lossy().to_string());
        run_ffmpeg(&args)
    }

    pub fn cancel(mut self) {
        self.close_segment();
        let _ = std::fs::remove_dir_all(&self.work);
    }
}

pub fn run_ffmpeg(args: &[String]) -> Result<(), String> {
    let out = ffmpeg::command(ffmpeg::path())
        .args(args)
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .output()
        .map_err(|e| e.to_string())?;
    if out.status.success() {
        Ok(())
    } else {
        let e = String::from_utf8_lossy(&out.stderr).to_string();
        Err(e.chars().rev().take(1500).collect::<String>().chars().rev().collect())
    }
}

/// Length of a media file in seconds, read from ffmpeg's "Duration:" line.
fn probe_duration(p: &Path) -> Option<f64> {
    let out = ffmpeg::command(ffmpeg::path())
        .args(["-hide_banner", "-i"])
        .arg(p)
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .output()
        .ok()?;
    let txt = String::from_utf8_lossy(&out.stderr);
    let pos = txt.find("Duration: ")?;
    let t = &txt[pos + 10..];
    let t = t.split(',').next()?.trim();
    let mut parts = t.split(':');
    let h: f64 = parts.next()?.parse().ok()?;
    let m: f64 = parts.next()?.parse().ok()?;
    let sec: f64 = parts.next()?.parse().ok()?;
    let d = h * 3600.0 + m * 60.0 + sec;
    if d > 0.0 { Some(d) } else { None }
}
