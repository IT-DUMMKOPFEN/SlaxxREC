<p align="center"><img src="design/logo-512.png" width="160" alt="SlaxxREC"></p>

<h1 align="center">SlaxxREC</h1>
<p align="center"><b>Bildschirm- und Webcam-Recorder mit Screenshots · Screen and webcam recorder with screenshots</b><br>Windows 11 · macOS (Apple Silicon) · Linux (AppImage / .deb)<br><i>Done by IT-DUMMKOPFEN</i></p>

---

## 🇩🇪 Deutsch

### Download
Die fertigen Programme findest du unter **[Releases](https://github.com/IT-DUMMKOPFEN/SlaxxREC/releases)** (oder als Build-Artefakte unter **Actions**):

| System | Datei |
|---|---|
| Windows 10/11 | `SlaxxREC-x.y.z-Windows-Setup.exe` (Installer) oder `…-Portable.zip` |
| macOS (Apple Silicon M1–M4) | `SlaxxREC-x.y.z-macOS-AppleSilicon.dmg` |
| Linux | `SlaxxREC-x.y.z-Linux-x86_64.AppImage` oder `…-Linux-amd64.deb` |

**macOS:** DMG öffnen, SlaxxREC in „Programme“ ziehen. Weil die App nicht von Apple notarisiert ist, einmalig im Terminal:
```
xattr -cr /Applications/SlaxxREC.app
```
Danach unter *Systemeinstellungen → Datenschutz & Sicherheit* **Bildschirmaufnahme**, **Kamera**, **Mikrofon** und **Audioaufnahme** erlauben.

**Linux:** am einfachsten das **.deb-Paket** installieren (installiert `ffmpeg` automatisch mit). Für das AppImage: `sudo apt install ffmpeg libfuse2`, dann `chmod +x SlaxxREC-*.AppImage` und starten. SlaxxREC braucht eine **X11-Sitzung** (Standard bei Linux Mint Cinnamon).

### Funktionen
- **Aufnahme** vom kompletten **Bildschirm** (mehrere Monitore), einem **Fenster**, einem frei gezogenen **Bereich** oder der **Webcam** – als **MP4 (H.264 + AAC)**
- **Webcam einblenden (Bild-in-Bild)**: Ecke, runde oder eckige Form, Größe, Spiegeln, Live-Vorschau
- **Ton**: Systemton und Mikrofon gleichzeitig, mit Pegelanzeige und Lautstärkeregler – als **eine gemischte** oder **zwei getrennte Tonspuren**
- **Kompression** in 5 Stufen (Beste … Winzig), Auflösung (Original bis 480p), Bildrate 15/30/60 fps, Größenschätzung pro Minute
- **Hardware-Encoder** automatisch: NVIDIA NVENC, Intel Quick Sync, AMD AMF, Apple VideoToolbox, VA-API – sonst x264
- **Pause / Weiter**, **Countdown** (3/5 s), **Mauszeiger** an/aus, **Mausklicks hervorheben**
- Kleine **Steuerleiste** (unter Windows & macOS im Video unsichtbar) und **Tray-/Menüleisten-Symbol**
- **Globale Tastenkürzel** (frei belegbar): Aufnahme, Pause, Screenshot
- **Screenshots** vom Monitor, einem Fenster oder einem Bereich – PNG/JPG, Verzögerung 3/5/10 s, automatisch in die Zwischenablage
- **Bibliothek** mit Vorschaubildern aller Videos und Screenshots
- **Tag- und Nachtmodus**, **Deutsch & Englisch**, ausführliche **Hilfe** und **Info-Seite**
- Schlank dank **Tauri** (Rust + Web-Oberfläche)

### Selbst bauen
Voraussetzungen: [Rust](https://rustup.rs), Node.js 18+, unter Linux die Tauri-Abhängigkeiten (siehe `.github/workflows/build.yml`).
```
npm install
npm run ffmpeg        # Windows/macOS: lädt ffmpeg nach src-tauri/binaries/ (Linux: sudo apt install ffmpeg)
npx tauri build
```

---

## 🇬🇧 English

### Download
Get the finished programs from **[Releases](https://github.com/IT-DUMMKOPFEN/SlaxxREC/releases)** (or as build artifacts under **Actions**):

| System | File |
|---|---|
| Windows 10/11 | `SlaxxREC-x.y.z-Windows-Setup.exe` (installer) or `…-Portable.zip` |
| macOS (Apple Silicon M1–M4) | `SlaxxREC-x.y.z-macOS-AppleSilicon.dmg` |
| Linux | `SlaxxREC-x.y.z-Linux-x86_64.AppImage` or `…-Linux-amd64.deb` |

**macOS:** open the DMG and drag SlaxxREC to “Applications”. The app is not notarized by Apple, so run once in Terminal:
```
xattr -cr /Applications/SlaxxREC.app
```
Then allow **Screen Recording**, **Camera**, **Microphone** and **Audio Recording** under *System Settings → Privacy & Security*.

**Linux:** easiest is the **.deb package** (it installs `ffmpeg` automatically). For the AppImage: `sudo apt install ffmpeg libfuse2`, then `chmod +x SlaxxREC-*.AppImage` and start it. SlaxxREC needs an **X11 session** (the default on Linux Mint Cinnamon).

### Features
- **Record** a whole **screen** (multiple monitors), a **window**, a **region** you draw or the **webcam** – as **MP4 (H.264 + AAC)**
- **Webcam picture-in-picture**: corner, round or rectangular shape, size, mirror, live preview
- **Sound**: system sound and microphone at the same time with level meters and volume sliders – as **one mixed** or **two separate audio tracks**
- **Compression** in 5 levels (Best … Tiny), resolution (original down to 480p), 15/30/60 fps, size estimate per minute
- **Hardware encoders** automatically: NVIDIA NVENC, Intel Quick Sync, AMD AMF, Apple VideoToolbox, VA-API – otherwise x264
- **Pause / resume**, **countdown** (3/5 s), **mouse pointer** on/off, **highlight mouse clicks**
- Small **control bar** (invisible in the video on Windows & macOS) and **tray / menu bar icon**
- **Global keyboard shortcuts** (customizable): record, pause, screenshot
- **Screenshots** of a monitor, a window or a region – PNG/JPG, 3/5/10 s delay, automatically copied to the clipboard
- **Library** with previews of all videos and screenshots
- **Day and night mode**, **German & English**, detailed **help** and **info page**
- Lightweight thanks to **Tauri** (Rust + web UI)

### Build it yourself
Requirements: [Rust](https://rustup.rs), Node.js 18+, on Linux the Tauri dependencies (see `.github/workflows/build.yml`).
```
npm install
npm run ffmpeg        # Windows/macOS: downloads ffmpeg into src-tauri/binaries/ (Linux: sudo apt install ffmpeg)
npx tauri build
```

---

## Lizenz / License
SlaxxREC is free software under the **GNU General Public License v3.0 or later** – see [LICENSE](LICENSE).
The FFmpeg build bundled for Windows/macOS is licensed under the GPL (it includes x264). FFmpeg is a trademark of Fabrice Bellard.

**Done by IT-DUMMKOPFEN**
