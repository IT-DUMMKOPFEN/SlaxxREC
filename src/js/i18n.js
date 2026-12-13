// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
'use strict';

const STRINGS = {
  de: {
    'nav.record': 'Aufnahme', 'nav.shot': 'Screenshot', 'nav.library': 'Bibliothek',
    'nav.settings': 'Einstellungen', 'nav.help': 'Hilfe', 'nav.info': 'Info',
    'tip.lang': 'Sprache wechseln (Deutsch / English)', 'tip.theme': 'Tag- und Nachtmodus umschalten',

    'src.title': 'Was soll aufgenommen werden?',
    'src.monitor': 'Bildschirm', 'src.monitor.d': 'Kompletter Monitor',
    'src.window': 'Fenster', 'src.window.d': 'Ein bestimmtes Fenster',
    'src.region': 'Bereich', 'src.region.d': 'Selbst gezogener Ausschnitt',
    'src.webcam': 'Webcam', 'src.webcam.d': 'Nur die Kamera',
    'src.refresh': 'Aktualisieren', 'src.loading': 'Wird geladen …',
    'src.noWindows': 'Keine Fenster gefunden. Öffne das Programm, das du aufnehmen willst, und klicke auf „Aktualisieren“.',
    'src.windowHint': 'Das Fenster wird an seiner aktuellen Position aufgenommen. Lass es während der Aufnahme sichtbar und verschiebe es nicht.',
    'src.windowHintLinux': 'Das Fenster wird direkt über X11 aufgenommen.',
    'src.monitorOf': 'Monitor', 'src.primary': 'Hauptmonitor',
    'src.regionPick': 'Bereich auswählen', 'src.regionNone': 'Noch kein Bereich ausgewählt.',
    'src.regionOn': 'Monitor', 'src.regionHint': 'Ziehe mit der Maus einen Rahmen. Enter oder Doppelklick bestätigt, Esc bricht ab.',
    'src.camera': 'Kamera', 'src.noCamera': 'Keine Kamera gefunden',
    'src.camSize': 'Kamera-Auflösung', 'src.camAuto': 'Automatisch', 'src.mirror': 'Spiegeln',
    'src.preview': 'Vorschau', 'src.previewOff': 'Vorschau startet, sobald eine Kamera gewählt ist.',

    'pip.title': 'Webcam einblenden (Bild-in-Bild)', 'pip.desc': 'Dein Kamerabild erscheint in einer Ecke des Videos.',
    'pip.corner': 'Position', 'pip.shape': 'Form', 'pip.round': 'Rund', 'pip.rect': 'Eckig', 'pip.size': 'Größe',
    'pip.tl': 'oben links', 'pip.tr': 'oben rechts', 'pip.bl': 'unten links', 'pip.br': 'unten rechts',

    'audio.title': 'Ton', 'audio.system': 'Systemton', 'audio.system.d': 'Alles, was der Computer abspielt',
    'audio.mic': 'Mikrofon', 'audio.device': 'Gerät', 'audio.default': 'Standardgerät',
    'audio.volume': 'Lautstärke', 'audio.tracks': 'Tonspuren',
    'audio.mix': 'Eine gemischte Spur', 'audio.separate': 'Zwei getrennte Spuren',
    'audio.tracksTip': 'Getrennte Spuren lassen sich später im Videoschnitt (z. B. SlaxxCUT) einzeln regeln. Manche Player spielen nur die erste Spur ab.',
    'audio.noSystem': 'Systemton ist auf diesem System nicht verfügbar.',
    'audio.macSystem': 'Systemton benötigt macOS 14.6 oder neuer.',
    'audio.macMeter': 'Unter macOS wird der Systemton erst beim Aufnehmen geöffnet – die Anzeige bleibt vorher leer.',

    'q.title': 'Qualität & Kompression', 'q.level': 'Kompression',
    'q.l0': 'Beste', 'q.l1': 'Hoch', 'q.l2': 'Mittel', 'q.l3': 'Klein', 'q.l4': 'Winzig',
    'q.l0.d': 'Höchste Qualität, große Dateien – für Material, das noch geschnitten wird.',
    'q.l1.d': 'Sehr gute Qualität bei vernünftiger Dateigröße. Empfohlen.',
    'q.l2.d': 'Gute Qualität, deutlich kleinere Dateien – ideal für Tutorials.',
    'q.l3.d': 'Kleine Dateien zum Verschicken. Feine Details werden weicher.',
    'q.l4.d': 'So klein wie möglich. Sichtbare Qualitätsverluste.',
    'q.res': 'Auflösung', 'q.orig': 'Original', 'q.fps': 'Bildrate', 'q.encoder': 'Encoder',
    'q.auto': 'Automatisch', 'q.estimate': 'Geschätzt: bis ca. {mb} MB pro Minute',
    'q.estimateNote': 'Die echte Größe hängt stark vom Inhalt ab – ruhige Bilder werden viel kleiner.',

    'opt.title': 'Optionen', 'opt.cursor': 'Mauszeiger aufnehmen', 'opt.clicks': 'Mausklicks hervorheben',
    'opt.countdown': 'Countdown', 'opt.off': 'Aus', 'opt.hide': 'SlaxxREC beim Aufnehmen ausblenden',
    'opt.bar': 'Kleine Steuerleiste anzeigen',
    'opt.barTip': 'Die Steuerleiste ist in der Aufnahme unsichtbar (Windows & macOS). Unter Linux kann sie im Video auftauchen.',
    'opt.clicksLinuxTip': 'Klicks werden als farbige Kreise angezeigt.',

    'rec.start': 'Aufnahme starten', 'rec.stop': 'Stopp', 'rec.pause': 'Pause', 'rec.resume': 'Weiter',
    'rec.cancel': 'Verwerfen', 'rec.running': 'Aufnahme läuft', 'rec.paused': 'Pausiert',
    'rec.saving': 'Video wird gespeichert …', 'rec.saved': 'Video gespeichert',
    'rec.play': 'Abspielen', 'rec.show': 'Im Ordner zeigen', 'rec.hotkey': 'Tastenkürzel: {k}',
    'rec.cancelAsk': 'Aufnahme wirklich verwerfen? Das Video wird nicht gespeichert.',
    'rec.needRegion': 'Bitte zuerst einen Bereich auswählen.',
    'rec.needWindow': 'Bitte zuerst ein Fenster auswählen.',
    'rec.needCamera': 'Bitte zuerst eine Kamera auswählen.',
    'rec.error': 'Die Aufnahme konnte nicht gestartet werden.',
    'rec.failed': 'Die Aufnahme wurde unterbrochen. Das bisher Aufgenommene wird gespeichert.',
    'rec.nothing': 'Es wurde nichts aufgenommen.',
    'rec.ffmpegMissing': 'FFmpeg wurde nicht gefunden. Unter Linux: sudo apt install ffmpeg',
    'rec.warnAudio': 'Hinweis zum Ton: {w}',
    'rec.closeBlocked': 'Bitte beende zuerst die Aufnahme.',

    'shot.title': 'Screenshot von …', 'shot.monitor.d': 'Ganzer Monitor', 'shot.window.d': 'Ein Fenster (auch verdeckt)',
    'shot.region.d': 'Bereich mit der Maus wählen',
    'shot.take': 'Screenshot aufnehmen', 'shot.format': 'Format', 'shot.quality': 'JPG-Qualität',
    'shot.delay': 'Verzögerung', 'shot.clipboard': 'Zusätzlich in die Zwischenablage kopieren',
    'shot.hide': 'SlaxxREC vorher ausblenden', 'shot.last': 'Letzter Screenshot',
    'shot.saved': 'Screenshot gespeichert', 'shot.copied': 'und in die Zwischenablage kopiert',
    'shot.none': 'Noch kein Screenshot in dieser Sitzung.', 'shot.open': 'Öffnen', 'shot.show': 'Im Ordner zeigen',
    'shot.delayTip': 'Praktisch, um geöffnete Menüs oder Tooltips aufzunehmen.',

    'lib.videos': 'Videos', 'lib.shots': 'Screenshots', 'lib.openFolder': 'Ordner öffnen',
    'lib.empty': 'Hier ist noch nichts. Deine Aufnahmen erscheinen automatisch an dieser Stelle.',
    'lib.open': 'Öffnen', 'lib.show': 'Im Ordner zeigen', 'lib.delete': 'Löschen',
    'lib.deleteAsk': '„{n}“ endgültig löschen?', 'lib.deleted': 'Gelöscht',

    'set.general': 'Allgemein', 'set.lang': 'Sprache', 'set.theme': 'Design', 'set.dark': 'Nacht', 'set.light': 'Tag',
    'set.folders': 'Speicherorte', 'set.videoDir': 'Videos', 'set.shotDir': 'Screenshots',
    'set.change': 'Ändern …', 'set.open': 'Öffnen', 'set.pickFolder': 'Ordner auswählen',
    'set.hotkeys': 'Tastenkürzel (global)', 'set.hotkeysDesc': 'Funktionieren auch, wenn SlaxxREC im Hintergrund ist. Klicke in ein Feld und drücke die neue Tastenkombination. Entf löscht.',
    'set.hkRecord': 'Aufnahme starten / stoppen', 'set.hkPause': 'Pause / Weiter', 'set.hkShot': 'Screenshot (aktuelle Screenshot-Einstellung)',
    'set.press': 'Tasten drücken …', 'set.reset': 'Alle Einstellungen zurücksetzen',
    'set.resetAsk': 'Alle Einstellungen auf Standard zurücksetzen?', 'set.saved': 'Gespeichert',
    'set.waylandWarn': 'Du nutzt eine Wayland-Sitzung. SlaxxREC ist für X11 gebaut – bitte melde dich mit einer X11/Xorg-Sitzung an (bei Linux Mint Cinnamon ist das Standard).',

    'info.desc': 'Bildschirm- und Webcam-Recorder mit Screenshot-Funktion. Teil der Slaxx-Tool-Reihe.',
    'info.version': 'Version', 'info.system': 'System', 'info.ffmpeg': 'FFmpeg', 'info.encoders': 'Gefundene Encoder',
    'info.licenses': 'Lizenzen & verwendete Software', 'info.license': 'SlaxxREC ist freie Software unter der GNU General Public License v3.',
    'info.github': 'Projekt auf GitHub', 'info.family': 'Die Slaxx-Familie',
    'info.hw': '(Hardware)', 'info.sw': '(Software)',

    'common.ok': 'OK', 'common.cancel': 'Abbrechen', 'common.yes': 'Ja', 'common.no': 'Nein',
    'common.error': 'Fehler', 'common.details': 'Details',
    'sel.hint': 'Rahmen aufziehen · Enter / Doppelklick = übernehmen · Esc = abbrechen',
    'sel.confirm': 'Übernehmen', 'sel.cancel': 'Abbrechen', 'sel.full': 'Ganzer Monitor',
    'bar.stop': 'Aufnahme beenden', 'bar.pause': 'Pause / Weiter', 'bar.show': 'SlaxxREC anzeigen',
  },
  en: {
    'nav.record': 'Record', 'nav.shot': 'Screenshot', 'nav.library': 'Library',
    'nav.settings': 'Settings', 'nav.help': 'Help', 'nav.info': 'Info',
    'tip.lang': 'Switch language (Deutsch / English)', 'tip.theme': 'Toggle day and night mode',

    'src.title': 'What do you want to record?',
    'src.monitor': 'Screen', 'src.monitor.d': 'A whole monitor',
    'src.window': 'Window', 'src.window.d': 'One specific window',
    'src.region': 'Region', 'src.region.d': 'A rectangle you draw',
    'src.webcam': 'Webcam', 'src.webcam.d': 'Only the camera',
    'src.refresh': 'Refresh', 'src.loading': 'Loading …',
    'src.noWindows': 'No windows found. Open the program you want to record and click “Refresh”.',
    'src.windowHint': 'The window is recorded at its current position. Keep it visible and don’t move it while recording.',
    'src.windowHintLinux': 'The window is captured directly via X11.',
    'src.monitorOf': 'Monitor', 'src.primary': 'Main monitor',
    'src.regionPick': 'Select region', 'src.regionNone': 'No region selected yet.',
    'src.regionOn': 'Monitor', 'src.regionHint': 'Drag a frame with the mouse. Enter or double-click confirms, Esc cancels.',
    'src.camera': 'Camera', 'src.noCamera': 'No camera found',
    'src.camSize': 'Camera resolution', 'src.camAuto': 'Automatic', 'src.mirror': 'Mirror',
    'src.preview': 'Preview', 'src.previewOff': 'The preview starts as soon as a camera is selected.',

    'pip.title': 'Show webcam (picture-in-picture)', 'pip.desc': 'Your camera picture appears in a corner of the video.',
    'pip.corner': 'Position', 'pip.shape': 'Shape', 'pip.round': 'Round', 'pip.rect': 'Rectangle', 'pip.size': 'Size',
    'pip.tl': 'top left', 'pip.tr': 'top right', 'pip.bl': 'bottom left', 'pip.br': 'bottom right',

    'audio.title': 'Sound', 'audio.system': 'System sound', 'audio.system.d': 'Everything your computer plays',
    'audio.mic': 'Microphone', 'audio.device': 'Device', 'audio.default': 'Default device',
    'audio.volume': 'Volume', 'audio.tracks': 'Audio tracks',
    'audio.mix': 'One mixed track', 'audio.separate': 'Two separate tracks',
    'audio.tracksTip': 'Separate tracks can be adjusted individually in a video editor (e.g. SlaxxCUT). Some players only play the first track.',
    'audio.noSystem': 'System sound is not available on this system.',
    'audio.macSystem': 'System sound needs macOS 14.6 or newer.',
    'audio.macMeter': 'On macOS the system sound is only opened while recording – the meter stays empty before.',

    'q.title': 'Quality & compression', 'q.level': 'Compression',
    'q.l0': 'Best', 'q.l1': 'High', 'q.l2': 'Medium', 'q.l3': 'Small', 'q.l4': 'Tiny',
    'q.l0.d': 'Highest quality, big files – for footage you still want to edit.',
    'q.l1.d': 'Very good quality at a sensible file size. Recommended.',
    'q.l2.d': 'Good quality, much smaller files – ideal for tutorials.',
    'q.l3.d': 'Small files for sending. Fine details get softer.',
    'q.l4.d': 'As small as possible. Visible quality loss.',
    'q.res': 'Resolution', 'q.orig': 'Original', 'q.fps': 'Frame rate', 'q.encoder': 'Encoder',
    'q.auto': 'Automatic', 'q.estimate': 'Estimated: up to about {mb} MB per minute',
    'q.estimateNote': 'The real size depends a lot on the content – calm pictures get much smaller.',

    'opt.title': 'Options', 'opt.cursor': 'Record mouse pointer', 'opt.clicks': 'Highlight mouse clicks',
    'opt.countdown': 'Countdown', 'opt.off': 'Off', 'opt.hide': 'Hide SlaxxREC while recording',
    'opt.bar': 'Show small control bar',
    'opt.barTip': 'The control bar is invisible in the recording (Windows & macOS). On Linux it may show up in the video.',
    'opt.clicksLinuxTip': 'Clicks are shown as coloured circles.',

    'rec.start': 'Start recording', 'rec.stop': 'Stop', 'rec.pause': 'Pause', 'rec.resume': 'Resume',
    'rec.cancel': 'Discard', 'rec.running': 'Recording', 'rec.paused': 'Paused',
    'rec.saving': 'Saving video …', 'rec.saved': 'Video saved',
    'rec.play': 'Play', 'rec.show': 'Show in folder', 'rec.hotkey': 'Shortcut: {k}',
    'rec.cancelAsk': 'Really discard the recording? The video will not be saved.',
    'rec.needRegion': 'Please select a region first.',
    'rec.needWindow': 'Please select a window first.',
    'rec.needCamera': 'Please select a camera first.',
    'rec.error': 'The recording could not be started.',
    'rec.failed': 'The recording was interrupted. What was recorded so far will be saved.',
    'rec.nothing': 'Nothing was recorded.',
    'rec.ffmpegMissing': 'FFmpeg was not found. On Linux: sudo apt install ffmpeg',
    'rec.warnAudio': 'Sound notice: {w}',
    'rec.closeBlocked': 'Please stop the recording first.',

    'shot.title': 'Screenshot of …', 'shot.monitor.d': 'A whole monitor', 'shot.window.d': 'A window (even if covered)',
    'shot.region.d': 'Pick a region with the mouse',
    'shot.take': 'Take screenshot', 'shot.format': 'Format', 'shot.quality': 'JPG quality',
    'shot.delay': 'Delay', 'shot.clipboard': 'Also copy to the clipboard',
    'shot.hide': 'Hide SlaxxREC first', 'shot.last': 'Last screenshot',
    'shot.saved': 'Screenshot saved', 'shot.copied': 'and copied to the clipboard',
    'shot.none': 'No screenshot in this session yet.', 'shot.open': 'Open', 'shot.show': 'Show in folder',
    'shot.delayTip': 'Handy for capturing open menus or tooltips.',

    'lib.videos': 'Videos', 'lib.shots': 'Screenshots', 'lib.openFolder': 'Open folder',
    'lib.empty': 'Nothing here yet. Your recordings will show up here automatically.',
    'lib.open': 'Open', 'lib.show': 'Show in folder', 'lib.delete': 'Delete',
    'lib.deleteAsk': 'Delete “{n}” permanently?', 'lib.deleted': 'Deleted',

    'set.general': 'General', 'set.lang': 'Language', 'set.theme': 'Theme', 'set.dark': 'Night', 'set.light': 'Day',
    'set.folders': 'Save locations', 'set.videoDir': 'Videos', 'set.shotDir': 'Screenshots',
    'set.change': 'Change …', 'set.open': 'Open', 'set.pickFolder': 'Choose folder',
    'set.hotkeys': 'Keyboard shortcuts (global)', 'set.hotkeysDesc': 'They also work while SlaxxREC is in the background. Click a field and press the new key combination. Delete clears it.',
    'set.hkRecord': 'Start / stop recording', 'set.hkPause': 'Pause / resume', 'set.hkShot': 'Screenshot (current screenshot settings)',
    'set.press': 'Press keys …', 'set.reset': 'Reset all settings',
    'set.resetAsk': 'Reset all settings to their defaults?', 'set.saved': 'Saved',
    'set.waylandWarn': 'You are using a Wayland session. SlaxxREC is built for X11 – please log in with an X11/Xorg session (the default on Linux Mint Cinnamon).',

    'info.desc': 'Screen and webcam recorder with screenshots. Part of the Slaxx tool series.',
    'info.version': 'Version', 'info.system': 'System', 'info.ffmpeg': 'FFmpeg', 'info.encoders': 'Encoders found',
    'info.licenses': 'Licenses & software used', 'info.license': 'SlaxxREC is free software under the GNU General Public License v3.',
    'info.github': 'Project on GitHub', 'info.family': 'The Slaxx family',
    'info.hw': '(hardware)', 'info.sw': '(software)',

    'common.ok': 'OK', 'common.cancel': 'Cancel', 'common.yes': 'Yes', 'common.no': 'No',
    'common.error': 'Error', 'common.details': 'Details',
    'sel.hint': 'Drag a frame · Enter / double-click = confirm · Esc = cancel',
    'sel.confirm': 'Confirm', 'sel.cancel': 'Cancel', 'sel.full': 'Whole monitor',
    'bar.stop': 'Stop recording', 'bar.pause': 'Pause / resume', 'bar.show': 'Show SlaxxREC',
  },
};

let LANG = 'de';

function t(key, vars) {
  let s = (STRINGS[LANG] && STRINGS[LANG][key]) || STRINGS.de[key] || key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}

function setLang(l) {
  LANG = l === 'en' ? 'en' : 'de';
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-tip]').forEach(el => { el.dataset.tip = t(el.dataset.i18nTip); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
}

function detectLang() {
  const n = (navigator.language || 'de').toLowerCase();
  return n.startsWith('de') ? 'de' : 'en';
}
