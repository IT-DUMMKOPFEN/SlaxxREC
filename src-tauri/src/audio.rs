// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Audio capture with cpal: microphone and system sound (loopback).
//  * Windows: WASAPI loopback of the default output device
//  * macOS:   Core Audio process tap of the default output (macOS 14.6+)
//  * Linux:   the ".monitor" source of the default PulseAudio/PipeWire sink
// Every track is written to its own 32-bit float WAV per recording segment.
// The recorder later aligns and mixes those files with ffmpeg.
use std::fs::File;
use std::io::BufWriter;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::time::Instant;

use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use serde::Serialize;

#[derive(Serialize, Clone)]
pub struct AudioDev {
    pub id: String,
    pub name: String,
}

static LEVEL_MIC: AtomicU32 = AtomicU32::new(0);
static LEVEL_SYS: AtomicU32 = AtomicU32::new(0);

/// Peak levels (0..1) since the last call, for the level meters.
pub fn take_levels() -> (f32, f32) {
    (
        f32::from_bits(LEVEL_MIC.swap(0, Ordering::Relaxed)),
        f32::from_bits(LEVEL_SYS.swap(0, Ordering::Relaxed)),
    )
}

fn store_peak(slot: &AtomicU32, v: f32) {
    let mut cur = slot.load(Ordering::Relaxed);
    loop {
        if f32::from_bits(cur) >= v {
            return;
        }
        match slot.compare_exchange_weak(cur, v.to_bits(), Ordering::Relaxed, Ordering::Relaxed) {
            Ok(_) => return,
            Err(x) => cur = x,
        }
    }
}

fn host() -> cpal::Host {
    #[cfg(target_os = "linux")]
    {
        if let Ok(h) = cpal::host_from_id(cpal::HostId::PulseAudio) {
            return h;
        }
    }
    cpal::default_host()
}

fn dev_id(d: &cpal::Device) -> String {
    d.id().map(|i| i.id().to_string()).unwrap_or_default()
}

fn dev_name(d: &cpal::Device) -> String {
    d.description()
        .map(|x| x.name().to_string())
        .unwrap_or_else(|_| dev_id(d))
}

/// Microphones / line inputs (monitor sources are excluded on Linux).
pub fn list_mics() -> Vec<AudioDev> {
    let h = host();
    let mut out = Vec::new();
    if let Ok(devs) = h.devices() {
        for d in devs {
            if !d.supports_input() {
                continue;
            }
            let id = dev_id(&d);
            if cfg!(target_os = "linux") && id.ends_with(".monitor") {
                continue;
            }
            if out.iter().any(|x: &AudioDev| x.id == id) {
                continue;
            }
            out.push(AudioDev { name: dev_name(&d), id });
        }
    }
    out
}

fn find_mic(h: &cpal::Host, id: &str) -> Option<cpal::Device> {
    if !id.is_empty() {
        if let Ok(devs) = h.devices() {
            for d in devs {
                if d.supports_input() && dev_id(&d) == id {
                    return Some(d);
                }
            }
        }
    }
    let d = h.default_input_device()?;
    // PulseAudio falls back to a monitor when there is no microphone
    if cfg!(target_os = "linux") && dev_id(&d).ends_with(".monitor") {
        return None;
    }
    Some(d)
}

fn find_system(h: &cpal::Host) -> Option<cpal::Device> {
    #[cfg(target_os = "linux")]
    {
        let sink = h.default_output_device().map(|d| dev_id(&d)).unwrap_or_default();
        let want = format!("{sink}.monitor");
        if let Ok(devs) = h.devices() {
            let mut first_monitor = None;
            for d in devs {
                let id = dev_id(&d);
                if id == want {
                    return Some(d);
                }
                if first_monitor.is_none() && id.ends_with(".monitor") {
                    first_monitor = Some(d);
                }
            }
            return first_monitor;
        }
        None
    }
    #[cfg(not(target_os = "linux"))]
    {
        // build_input_stream on an output device = loopback recording
        h.default_output_device()
    }
}

pub fn system_audio_supported() -> bool {
    find_system(&host()).is_some()
}

struct Writer {
    wav: hound::WavWriter<BufWriter<File>>,
    start: Instant,
    frames: u64,
    rate: u32,
    channels: u16,
    fill_gaps: bool,
}

impl Writer {
    fn pad_to(&mut self, extra: u64) {
        let expected = (self.start.elapsed().as_secs_f64() * self.rate as f64) as u64;
        let have = self.frames + extra;
        // Loopback devices deliver nothing while no sound is playing:
        // fill holes larger than 100 ms with silence to keep the timing.
        if expected > have + (self.rate as u64 / 10) {
            let missing = expected - have;
            for _ in 0..missing * self.channels as u64 {
                let _ = self.wav.write_sample(0.0f32);
            }
            self.frames += missing;
        }
    }
}

struct Track {
    writer: Mutex<Option<Writer>>,
    gain: AtomicU32,
    rate: u32,
    channels: u16,
    fill_gaps: bool,
    is_mic: bool,
    error: Mutex<Option<String>>,
}

impl Track {
    fn feed(&self, samples: &[f32]) {
        let gain = f32::from_bits(self.gain.load(Ordering::Relaxed));
        let mut peak = 0.0f32;
        for s in samples {
            let a = (s * gain).abs();
            if a > peak {
                peak = a;
            }
        }
        store_peak(if self.is_mic { &LEVEL_MIC } else { &LEVEL_SYS }, peak.min(1.0));
        if let Ok(mut g) = self.writer.lock() {
            if let Some(w) = g.as_mut() {
                let frames = (samples.len() / w.channels.max(1) as usize) as u64;
                if w.fill_gaps {
                    w.pad_to(frames);
                }
                for s in samples {
                    let _ = w.wav.write_sample((s * gain).clamp(-1.0, 1.0));
                }
                w.frames += frames;
            }
        }
    }
}

fn to_f32(data: &cpal::Data, buf: &mut Vec<f32>) {
    buf.clear();
    use cpal::SampleFormat as F;
    match data.sample_format() {
        F::F32 => {
            if let Some(s) = data.as_slice::<f32>() {
                buf.extend_from_slice(s)
            }
        }
        F::F64 => {
            if let Some(s) = data.as_slice::<f64>() {
                buf.extend(s.iter().map(|v| *v as f32))
            }
        }
        F::I16 => {
            if let Some(s) = data.as_slice::<i16>() {
                buf.extend(s.iter().map(|v| *v as f32 / 32768.0))
            }
        }
        F::I32 => {
            if let Some(s) = data.as_slice::<i32>() {
                buf.extend(s.iter().map(|v| *v as f32 / 2147483648.0))
            }
        }
        F::U16 => {
            if let Some(s) = data.as_slice::<u16>() {
                buf.extend(s.iter().map(|v| (*v as f32 - 32768.0) / 32768.0))
            }
        }
        F::I8 => {
            if let Some(s) = data.as_slice::<i8>() {
                buf.extend(s.iter().map(|v| *v as f32 / 128.0))
            }
        }
        F::U8 => {
            if let Some(s) = data.as_slice::<u8>() {
                buf.extend(s.iter().map(|v| (*v as f32 - 128.0) / 128.0))
            }
        }
        _ => {}
    }
}

fn build(dev: &cpal::Device, is_mic: bool, gain: f32) -> Result<(cpal::Stream, Arc<Track>), String> {
    let cfg = if dev.supports_input() {
        dev.default_input_config()
    } else {
        dev.default_output_config()
    }
    .map_err(|e| e.to_string())?;
    let fmt = cfg.sample_format();
    let config: cpal::StreamConfig = cfg.into();
    let track = Arc::new(Track {
        writer: Mutex::new(None),
        gain: AtomicU32::new(gain.to_bits()),
        rate: config.sample_rate,
        channels: config.channels,
        fill_gaps: !is_mic,
        is_mic,
        error: Mutex::new(None),
    });
    let t2 = track.clone();
    let t3 = track.clone();
    let mut buf: Vec<f32> = Vec::with_capacity(8192);
    let stream = dev
        .build_input_stream_raw(
            config,
            fmt,
            move |data: &cpal::Data, _: &cpal::InputCallbackInfo| {
                to_f32(data, &mut buf);
                t2.feed(&buf);
            },
            move |err| {
                if let Ok(mut e) = t3.error.lock() {
                    *e = Some(err.to_string());
                }
            },
            None,
        )
        .map_err(|e| e.to_string())?;
    stream.play().map_err(|e| e.to_string())?;
    Ok((stream, track))
}

/// Running audio streams. While no segment is open the streams only feed
/// the level meters; begin_segment() starts writing WAV files.
pub struct AudioEngine {
    mic: Option<Arc<Track>>,
    sys: Option<Arc<Track>>,
    stop_tx: Option<mpsc::Sender<()>>,
    pub warnings: Vec<String>,
}

pub struct SegmentFiles {
    pub mic: Option<PathBuf>,
    pub sys: Option<PathBuf>,
    pub started: Instant,
}

impl AudioEngine {
    pub fn start(mic: Option<(String, f32)>, sys: Option<f32>) -> AudioEngine {
        let (tx, rx) = mpsc::channel::<Result<(Option<Arc<Track>>, Option<Arc<Track>>, Vec<String>), String>>();
        let (stop_tx, stop_rx) = mpsc::channel::<()>();
        std::thread::spawn(move || {
            let h = host();
            let mut warnings = Vec::new();
            let mut streams = Vec::new();
            let mut mic_t = None;
            let mut sys_t = None;
            if let Some((id, gain)) = mic {
                match find_mic(&h, &id) {
                    Some(d) => match build(&d, true, gain) {
                        Ok((s, t)) => {
                            streams.push(s);
                            mic_t = Some(t);
                        }
                        Err(e) => warnings.push(format!("mic: {e}")),
                    },
                    None => warnings.push("mic: no device".into()),
                }
            }
            if let Some(gain) = sys {
                match find_system(&h) {
                    Some(d) => match build(&d, false, gain) {
                        Ok((s, t)) => {
                            streams.push(s);
                            sys_t = Some(t);
                        }
                        Err(e) => warnings.push(format!("system: {e}")),
                    },
                    None => warnings.push("system: no device".into()),
                }
            }
            let _ = tx.send(Ok((mic_t, sys_t, warnings)));
            let _ = stop_rx.recv();
            drop(streams);
        });
        match rx.recv_timeout(std::time::Duration::from_secs(10)) {
            Ok(Ok((mic, sys, warnings))) => AudioEngine { mic, sys, stop_tx: Some(stop_tx), warnings },
            Ok(Err(e)) => AudioEngine { mic: None, sys: None, stop_tx: Some(stop_tx), warnings: vec![e] },
            Err(_) => AudioEngine {
                mic: None,
                sys: None,
                stop_tx: Some(stop_tx),
                warnings: vec!["audio: timeout".into()],
            },
        }
    }

    pub fn set_gain(&self, mic: f32, sys: f32) {
        if let Some(t) = &self.mic {
            t.gain.store(mic.to_bits(), Ordering::Relaxed);
        }
        if let Some(t) = &self.sys {
            t.gain.store(sys.to_bits(), Ordering::Relaxed);
        }
    }

    pub fn begin_segment(&self, dir: &Path, idx: usize) -> Result<SegmentFiles, String> {
        let now = Instant::now();
        let open = |t: &Arc<Track>, name: &str| -> Result<PathBuf, String> {
            let p = dir.join(format!("{name}_{idx}.wav"));
            let spec = hound::WavSpec {
                channels: t.channels,
                sample_rate: t.rate,
                bits_per_sample: 32,
                sample_format: hound::SampleFormat::Float,
            };
            let wav = hound::WavWriter::create(&p, spec).map_err(|e| e.to_string())?;
            *t.writer.lock().unwrap() = Some(Writer {
                wav,
                start: now,
                frames: 0,
                rate: t.rate,
                channels: t.channels,
                fill_gaps: t.fill_gaps,
            });
            Ok(p)
        };
        let mic = match &self.mic {
            Some(t) => Some(open(t, "mic")?),
            None => None,
        };
        let sys = match &self.sys {
            Some(t) => Some(open(t, "sys")?),
            None => None,
        };
        Ok(SegmentFiles { mic, sys, started: now })
    }

    pub fn end_segment(&self) {
        for t in [&self.mic, &self.sys].into_iter().flatten() {
            if let Ok(mut g) = t.writer.lock() {
                if let Some(mut w) = g.take() {
                    if w.fill_gaps {
                        w.pad_to(0);
                    }
                    let _ = w.wav.finalize();
                }
            }
        }
    }

    pub fn last_error(&self) -> Option<String> {
        for t in [&self.mic, &self.sys].into_iter().flatten() {
            if let Ok(e) = t.error.lock() {
                if e.is_some() {
                    return e.clone();
                }
            }
        }
        None
    }
}

impl Drop for AudioEngine {
    fn drop(&mut self) {
        self.end_segment();
        if let Some(tx) = self.stop_tx.take() {
            let _ = tx.send(());
        }
    }
}
