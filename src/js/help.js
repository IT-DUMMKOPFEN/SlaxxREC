// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Help pages (German / English).
'use strict';

const HELP = {
  de: [
    { id: 'start', title: 'Schnellstart', html: `
<p><b>SlaxxREC</b> nimmt deinen Bildschirm, ein einzelnes Fenster, einen frei gewählten Bereich oder deine Webcam auf – mit Ton – und speichert alles als <b>MP4</b>. Außerdem macht SlaxxREC <b>Screenshots</b>.</p>
<h3>In vier Schritten zum ersten Video</h3>
<ol>
<li>Wähle unter <b>„Was soll aufgenommen werden?“</b> die Quelle: <b>Bildschirm</b>, <b>Fenster</b>, <b>Bereich</b> oder <b>Webcam</b>.</li>
<li>Prüfe rechts den <b>Ton</b>: Systemton und/oder Mikrofon. Die Pegelanzeigen zeigen dir sofort, ob Ton ankommt.</li>
<li>Stelle bei Bedarf die <b>Kompression</b> ein. „Hoch“ ist für die meisten Aufnahmen perfekt.</li>
<li>Klicke auf den roten Knopf <b>„Aufnahme starten“</b> oder drücke <kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd> (macOS: <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>R</kbd>).</li>
</ol>
<p>Nach dem Countdown läuft die Aufnahme. Beenden kannst du sie über die kleine <b>Steuerleiste</b>, das <b>Tray-/Menüleisten-Symbol</b>, das Tastenkürzel oder im Hauptfenster. Das fertige Video landet in deinem Video-Ordner unter <code>SlaxxREC</code>.</p>
<div class="tip">Alle Einstellungen werden automatisch gespeichert – beim nächsten Start ist alles so, wie du es verlassen hast.</div>` },

    { id: 'monitor', title: 'Bildschirm aufnehmen', html: `
<p>Mit <b>Bildschirm</b> nimmst du einen kompletten Monitor auf. Hast du mehrere Monitore, siehst du für jeden ein Vorschaubild – klicke einfach den gewünschten an. Der Hauptmonitor ist vorausgewählt.</p>
<p>Hast du einen Monitor neu angeschlossen oder die Auflösung geändert, klicke auf <b>„Aktualisieren“</b>.</p>
<div class="tip">Bei sehr hohen Auflösungen (4K, Retina) kannst du unter <b>Qualität → Auflösung</b> z. B. „1080p“ wählen. Das spart viel Speicherplatz und Rechenleistung.</div>` },

    { id: 'window', title: 'Fenster aufnehmen', html: `
<p>Mit <b>Fenster</b> wählst du ein einzelnes Programmfenster aus der Liste. SlaxxREC zeigt dir zu jedem Fenster ein kleines Vorschaubild, den Titel und das Programm.</p>
<ul>
<li><b>Windows und macOS:</b> Aufgenommen wird der Bildschirmbereich, in dem das Fenster beim Start der Aufnahme liegt. Lass das Fenster deshalb sichtbar im Vordergrund und verschiebe es während der Aufnahme nicht.</li>
<li><b>Linux (X11):</b> Das Fenster wird direkt aufgenommen.</li>
</ul>
<p>Fehlt ein Fenster in der Liste? Minimierte Fenster werden nicht angezeigt – stelle es wieder her und klicke auf <b>„Aktualisieren“</b>.</p>` },

    { id: 'region', title: 'Bereich aufnehmen', html: `
<p>Mit <b>Bereich</b> nimmst du nur einen Ausschnitt des Bildschirms auf – perfekt für Tutorials, bei denen nur ein Teil wichtig ist.</p>
<ol>
<li>Wähle den Monitor und klicke auf <b>„Bereich auswählen“</b>.</li>
<li>SlaxxREC friert das Bild ein. Ziehe mit der Maus einen Rahmen auf. Die Größe in Pixeln wird angezeigt.</li>
<li>Den Rahmen kannst du verschieben, indem du hineinklickst und ziehst. Ein neuer Rahmen entsteht, wenn du außerhalb ziehst.</li>
<li><kbd>Enter</kbd>, Doppelklick oder <b>„Übernehmen“</b> bestätigt – <kbd>Esc</kbd> bricht ab. <b>„Ganzer Monitor“</b> wählt alles.</li>
</ol>
<p>Während der Aufnahme zeigt ein gestrichelter roter Rahmen <b>außerhalb</b> des Bereichs an, was aufgenommen wird (Windows/Linux). Der Rahmen selbst ist im Video nicht zu sehen.</p>` },

    { id: 'webcam', title: 'Webcam & Bild-in-Bild', html: `
<h3>Nur die Webcam aufnehmen</h3>
<p>Wähle die Quelle <b>Webcam</b> und deine Kamera. Die Live-Vorschau zeigt dir sofort das Bild. Unter <b>Kamera-Auflösung</b> kannst du HD oder Full HD erzwingen – „Automatisch“ nimmt, was die Kamera standardmäßig liefert. Lehnt die Kamera eine Auflösung ab, versucht SlaxxREC es automatisch mit „Automatisch“.</p>
<p><b>Spiegeln</b> dreht das Bild horizontal – so wirkt es wie ein Spiegel.</p>
<h3>Webcam einblenden (Bild-in-Bild)</h3>
<p>Bei Bildschirm-, Fenster- und Bereichsaufnahmen kannst du dein Kamerabild in eine Ecke des Videos einblenden – ideal für Tutorials und Let’s Plays.</p>
<ul>
<li><b>Position:</b> eine der vier Ecken.</li>
<li><b>Form:</b> rund (Kreis) oder eckig (16:9 mit abgerundeten Ecken), jeweils mit dezentem weißem Rand.</li>
<li><b>Größe:</b> 10 bis 40 % der Videobreite.</li>
</ul>
<div class="tip">Die Kamera kann immer nur von einem Programm gleichzeitig benutzt werden. Schließe also Videokonferenz-Programme, bevor du aufnimmst.</div>` },

    { id: 'audio', title: 'Ton', html: `
<p>SlaxxREC kann zwei Tonquellen gleichzeitig aufnehmen:</p>
<ul>
<li><b>Systemton</b> – alles, was dein Computer abspielt (Videos, Spiele, Musik, Benachrichtigungen).</li>
<li><b>Mikrofon</b> – deine Stimme. Wähle das Gerät aus der Liste oder nimm das Standardgerät.</li>
</ul>
<p>Die <b>Pegelanzeigen</b> bewegen sich, sobald Ton ankommt. Mit den <b>Lautstärkereglern</b> (0–200 %) passt du die Quellen aneinander an – z. B. das Mikrofon lauter und den Spielesound leiser. Die Regler wirken auch noch während der Aufnahme.</p>
<h3>Tonspuren</h3>
<table>
<tr><th>Einstellung</th><th>Ergebnis</th></tr>
<tr><td><b>Eine gemischte Spur</b> (Standard)</td><td>Systemton und Mikrofon werden zusammengemischt. Läuft in jedem Player.</td></tr>
<tr><td><b>Zwei getrennte Spuren</b></td><td>Spur 1 = Systemton, Spur 2 = Mikrofon. Im Videoschnitt (z. B. <b>SlaxxCUT</b>) einzeln regelbar. Viele Player spielen nur Spur 1 ab.</td></tr>
</table>
<h3>Systemton je nach Betriebssystem</h3>
<ul>
<li><b>Windows 11:</b> funktioniert ohne Zusatzsoftware (WASAPI-Loopback des Standard-Ausgabegeräts).</li>
<li><b>macOS:</b> benötigt <b>macOS 14.6 Sonoma oder neuer</b>. Beim ersten Mal fragt macOS nach der Erlaubnis für die Audioaufnahme.</li>
<li><b>Linux:</b> nimmt den „Monitor“ des Standard-Ausgabegeräts von PulseAudio/PipeWire auf.</li>
</ul>
<div class="tip">Wenn beim Systemton nichts ankommt, prüfe, ob das richtige Ausgabegerät als Standard eingestellt ist (z. B. Kopfhörer statt Lautsprecher).</div>` },

    { id: 'quality', title: 'Qualität & Kompression', html: `
<p>Hier bestimmst du, wie stark das MP4 komprimiert wird – also das Verhältnis zwischen Bildqualität und Dateigröße.</p>
<table>
<tr><th>Stufe</th><th>Wofür?</th></tr>
<tr><td><b>Beste</b></td><td>Höchste Qualität, große Dateien. Für Material, das noch geschnitten wird.</td></tr>
<tr><td><b>Hoch</b></td><td>Sehr gute Qualität bei vernünftiger Größe. <b>Empfohlen.</b></td></tr>
<tr><td><b>Mittel</b></td><td>Gute Qualität, deutlich kleiner – ideal für Tutorials und Anleitungen.</td></tr>
<tr><td><b>Klein</b></td><td>Kleine Dateien zum Verschicken, feine Details werden weicher.</td></tr>
<tr><td><b>Winzig</b></td><td>So klein wie möglich, sichtbare Qualitätsverluste.</td></tr>
</table>
<h3>Auflösung</h3>
<p>„Original“ behält die volle Größe. Wählst du z. B. 1080p, wird größeres Material verkleinert (kleineres bleibt, wie es ist).</p>
<h3>Bildrate</h3>
<p><b>30 fps</b> reicht für fast alles. <b>60 fps</b> lohnt sich bei Spielen und schnellen Bewegungen, braucht aber mehr Leistung. <b>15 fps</b> ist sparsam – gut für reine Präsentationen.</p>
<h3>Encoder</h3>
<p>„Automatisch“ nutzt den Grafikchip, wenn er Videos kodieren kann (<b>NVIDIA NVENC</b>, <b>Intel Quick Sync</b>, <b>AMD AMF</b>, <b>Apple VideoToolbox</b>, <b>VA-API</b>). Das entlastet den Prozessor enorm. Gibt es keinen, nimmt SlaxxREC den Software-Encoder <b>x264</b>. Unter <b>Info</b> siehst du, welche Encoder gefunden wurden.</p>
<p>Die angezeigte <b>Größenschätzung</b> ist ein Richtwert für bewegte Inhalte. Ruhige Bilder (z. B. ein Dokument) werden oft viel kleiner.</p>` },

    { id: 'options', title: 'Optionen', html: `
<ul>
<li><b>Mauszeiger aufnehmen</b> – blendet den Mauszeiger im Video ein oder aus.</li>
<li><b>Mausklicks hervorheben</b> – jeder Klick erscheint als farbiger Kreis (gelb = links, blau = rechts). Unter macOS übernimmt das System die Darstellung.</li>
<li><b>Countdown</b> – 3 oder 5 Sekunden Vorlauf, damit du dich bereit machen kannst. Der Countdown selbst ist nicht im Video.</li>
<li><b>SlaxxREC beim Aufnehmen ausblenden</b> – das Hauptfenster verschwindet während der Aufnahme. Du erreichst es jederzeit über die Steuerleiste oder das Tray-Symbol.</li>
<li><b>Kleine Steuerleiste</b> – schwebt oben am Bildschirm mit Zeit, Pause, Hauptfenster und Stopp. Du kannst sie an den Punkten ⋮⋮ verschieben. Unter Windows und macOS ist sie im Video unsichtbar; unter Linux kann sie im Video auftauchen – schiebe sie dann einfach aus dem Aufnahmebereich.</li>
</ul>` },

    { id: 'during', title: 'Während der Aufnahme', html: `
<table>
<tr><th>Aktion</th><th>So geht’s</th></tr>
<tr><td><b>Pause / Weiter</b></td><td>Steuerleiste, Hauptfenster, Tray-Menü oder <kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd>. Pausen werden im Video einfach übersprungen.</td></tr>
<tr><td><b>Stoppen &amp; speichern</b></td><td>Roter Stopp-Knopf, Tray-Menü oder <kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd>.</td></tr>
<tr><td><b>Verwerfen</b></td><td>Knopf „Verwerfen“ im Hauptfenster – die Aufnahme wird gelöscht.</td></tr>
</table>
<p>Nach dem Stoppen fügt SlaxxREC Bild und Ton zusammen. Das dauert meist nur wenige Sekunden. Danach kannst du das Video direkt <b>abspielen</b> oder <b>im Ordner zeigen</b>.</p>
<div class="tip">Solange eine Aufnahme läuft, lässt sich das Hauptfenster nicht schließen – so geht nichts verloren.</div>` },

    { id: 'shots', title: 'Screenshots', html: `
<p>Auf der Seite <b>Screenshot</b> wählst du:</p>
<ul>
<li><b>Bildschirm</b> – ein kompletter Monitor.</li>
<li><b>Fenster</b> – ein einzelnes Fenster, auch wenn es teilweise verdeckt ist.</li>
<li><b>Bereich</b> – du ziehst einen Rahmen, genau wie bei der Bereichsaufnahme.</li>
</ul>
<p>Optionen: Format <b>PNG</b> (verlustfrei, ideal für Text und Oberflächen) oder <b>JPG</b> (kleiner, gut für Fotos), <b>Verzögerung</b> von 3/5/10 Sekunden (praktisch für geöffnete Menüs), <b>Zwischenablage</b> (direkt in andere Programme einfügen) und <b>SlaxxREC vorher ausblenden</b>.</p>
<p>Mit dem Tastenkürzel <kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> machst du jederzeit einen Screenshot mit den aktuellen Einstellungen.</p>` },

    { id: 'library', title: 'Bibliothek', html: `
<p>Die <b>Bibliothek</b> zeigt alle Videos und Screenshots aus deinen SlaxxREC-Ordnern, die neuesten zuerst – mit Vorschaubild, Größe und Datum.</p>
<ul>
<li><b>Öffnen</b> spielt das Video mit deinem Standard-Player ab bzw. öffnet das Bild.</li>
<li><b>Im Ordner zeigen</b> öffnet den Dateimanager an der richtigen Stelle.</li>
<li>Der <b>Papierkorb-Knopf</b> löscht die Datei endgültig (mit Sicherheitsabfrage).</li>
</ul>` },

    { id: 'hotkeys', title: 'Tastenkürzel', html: `
<table>
<tr><th>Funktion</th><th>Windows / Linux</th><th>macOS</th></tr>
<tr><td>Aufnahme starten / stoppen</td><td><kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd></td><td><kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>R</kbd></td></tr>
<tr><td>Pause / Weiter</td><td><kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd></td><td><kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>P</kbd></td></tr>
<tr><td>Screenshot</td><td><kbd>Strg</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd></td><td><kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>S</kbd></td></tr>
</table>
<p>Die Kürzel gelten <b>global</b> – also auch, wenn SlaxxREC im Hintergrund ist. Unter <b>Einstellungen</b> kannst du sie ändern: ins Feld klicken, neue Kombination drücken. <kbd>Entf</kbd> löscht ein Kürzel.</p>
<p>Belegt ein anderes Programm dieselbe Kombination, meldet SlaxxREC das – wähle dann eine andere.</p>
<p>Im Auswahl-Fenster für Bereiche: <kbd>Enter</kbd> = übernehmen, <kbd>Esc</kbd> = abbrechen.</p>` },

    { id: 'settings', title: 'Einstellungen', html: `
<ul>
<li><b>Sprache:</b> Deutsch oder Englisch (auch über den Knopf DE/EN oben rechts).</li>
<li><b>Design:</b> Tag- oder Nachtmodus (auch über das Sonne/Mond-Symbol oben rechts).</li>
<li><b>Speicherorte:</b> Videos landen standardmäßig in <code>Videos/SlaxxREC</code>, Screenshots in <code>Bilder/SlaxxREC</code>. Mit „Ändern …“ wählst du andere Ordner.</li>
<li><b>Tastenkürzel:</b> siehe Kapitel „Tastenkürzel“.</li>
<li><b>Zurücksetzen:</b> stellt alle Einstellungen auf Standard (die Sprache bleibt).</li>
</ul>` },

    { id: 'systems', title: 'Hinweise zu Windows, macOS, Linux', html: `
<h3>Windows 11</h3>
<ul>
<li>Läuft ohne Zusatzsoftware. Der Installer (Setup.exe) richtet alles ein; die Portable-Version startet ohne Installation.</li>
<li>Bei unterschiedlicher Skalierung mehrerer Monitore (z. B. 100 % und 150 %) kann der Aufnahmebereich leicht verschoben sein. Gleiche Skalierung behebt das.</li>
</ul>
<h3>macOS (Apple Silicon)</h3>
<ul>
<li>Beim ersten Start einmalig im Terminal: <code>xattr -cr /Applications/SlaxxREC.app</code> (die App ist nicht von Apple notarisiert).</li>
<li>macOS fragt nach den Berechtigungen <b>Bildschirmaufnahme</b>, <b>Kamera</b>, <b>Mikrofon</b> und <b>Audioaufnahme</b>. Erlaube sie unter <b>Systemeinstellungen → Datenschutz &amp; Sicherheit</b>. Nach dem Erlauben der Bildschirmaufnahme SlaxxREC einmal neu starten.</li>
<li>Systemton benötigt macOS 14.6 oder neuer.</li>
</ul>
<h3>Linux</h3>
<ul>
<li>SlaxxREC ist für <b>X11/Xorg</b> gebaut (Standard bei Linux Mint Cinnamon). Unter Wayland melde dich bitte mit einer X11-Sitzung an.</li>
<li>SlaxxREC nutzt unter Linux das <code>ffmpeg</code> des Systems (mit VA-API-Unterstützung). Das .deb-Paket installiert es automatisch mit; für das AppImage ggf. <code>sudo apt install ffmpeg</code>.</li>
<li>Das AppImage braucht ggf. <code>libfuse2</code>: <code>sudo apt install libfuse2</code>.</li>
</ul>` },

    { id: 'faq', title: 'Probleme lösen', html: `
<h3>Das Video ist schwarz</h3>
<p>macOS: Die Berechtigung „Bildschirmaufnahme“ fehlt – erlauben und SlaxxREC neu starten. Linux: Prüfe, ob du eine X11-Sitzung nutzt.</p>
<h3>Kein Ton im Video</h3>
<p>Schau auf die Pegelanzeigen, bevor du aufnimmst. Bewegen sie sich nicht, ist die Quelle aus, stummgeschaltet oder das falsche Gerät gewählt. Beim Systemton muss etwas abgespielt werden, damit sich die Anzeige bewegt.</p>
<h3>Die Kamera startet nicht</h3>
<p>Ein anderes Programm benutzt sie gerade (Zoom, Teams, Browser …). Schließe es und klicke auf „Aktualisieren“. Stelle die Kamera-Auflösung auf „Automatisch“.</p>
<h3>Die Aufnahme ruckelt</h3>
<p>Wähle eine kleinere Auflösung (z. B. 1080p), 30 statt 60 fps oder einen Hardware-Encoder. Schließe rechenintensive Programme.</p>
<h3>Ein Tastenkürzel funktioniert nicht</h3>
<p>Ein anderes Programm hat die Kombination schon belegt. Wähle unter Einstellungen eine andere.</p>
<h3>Ton und Bild laufen auseinander</h3>
<p>SlaxxREC gleicht Ton und Bild automatisch ab. Tritt das bei sehr langen Aufnahmen trotzdem auf, nimm in mehreren Teilen auf (Pause nutzen) oder verwende 30 fps.</p>` },

    { id: 'tips', title: 'Tipps & Tricks', html: `
<ul>
<li>Für Tutorials: <b>Bereich</b> + <b>Mittel</b> + <b>Klicks hervorheben</b> + <b>Mikrofon</b> – kleine Dateien, gut lesbar.</li>
<li>Für Spiele: <b>Bildschirm</b> + <b>60 fps</b> + Hardware-Encoder + <b>Systemton</b>.</li>
<li>Für Video-Botschaften: Quelle <b>Webcam</b>, Full HD, <b>Spiegeln</b> aus.</li>
<li>Willst du später schneiden, nimm <b>zwei getrennte Tonspuren</b> und bearbeite das Video in <b>SlaxxCUT</b>.</li>
<li>Mit der Pause-Funktion kannst du Fehler einfach „herausschneiden“, ohne später zu schneiden.</li>
</ul>` },
  ],

  en: [
    { id: 'start', title: 'Quick start', html: `
<p><b>SlaxxREC</b> records your screen, a single window, a region you choose or your webcam – with sound – and saves everything as <b>MP4</b>. It also takes <b>screenshots</b>.</p>
<h3>Your first video in four steps</h3>
<ol>
<li>Under <b>“What do you want to record?”</b> pick the source: <b>Screen</b>, <b>Window</b>, <b>Region</b> or <b>Webcam</b>.</li>
<li>Check the <b>sound</b> on the right: system sound and/or microphone. The level meters show you right away whether sound arrives.</li>
<li>Adjust the <b>compression</b> if you like. “High” is perfect for most recordings.</li>
<li>Click the red <b>“Start recording”</b> button or press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd> (macOS: <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>R</kbd>).</li>
</ol>
<p>After the countdown the recording runs. Stop it with the small <b>control bar</b>, the <b>tray / menu bar icon</b>, the shortcut or in the main window. The finished video is saved in your videos folder under <code>SlaxxREC</code>.</p>
<div class="tip">All settings are saved automatically – next time everything is just as you left it.</div>` },

    { id: 'monitor', title: 'Recording the screen', html: `
<p><b>Screen</b> records a whole monitor. With several monitors you get a preview for each one – just click the one you want. The main monitor is preselected.</p>
<p>Connected a new monitor or changed the resolution? Click <b>“Refresh”</b>.</p>
<div class="tip">With very high resolutions (4K, Retina) choose e.g. “1080p” under <b>Quality → Resolution</b>. This saves a lot of disk space and processing power.</div>` },

    { id: 'window', title: 'Recording a window', html: `
<p><b>Window</b> lets you pick a single program window from the list, with a small preview, its title and the program name.</p>
<ul>
<li><b>Windows and macOS:</b> the screen area where the window is when the recording starts is recorded. Keep the window visible in front and don’t move it while recording.</li>
<li><b>Linux (X11):</b> the window is captured directly.</li>
</ul>
<p>A window is missing? Minimized windows are not listed – restore it and click <b>“Refresh”</b>.</p>` },

    { id: 'region', title: 'Recording a region', html: `
<p><b>Region</b> records only part of the screen – perfect for tutorials where only one area matters.</p>
<ol>
<li>Choose the monitor and click <b>“Select region”</b>.</li>
<li>SlaxxREC freezes the picture. Drag a frame with the mouse; its size in pixels is shown.</li>
<li>Move the frame by clicking inside and dragging. Dragging outside starts a new frame.</li>
<li><kbd>Enter</kbd>, a double-click or <b>“Confirm”</b> accepts – <kbd>Esc</kbd> cancels. <b>“Whole monitor”</b> selects everything.</li>
</ol>
<p>While recording, a dashed red frame <b>outside</b> the region shows what is being recorded (Windows/Linux). The frame itself is not visible in the video.</p>` },

    { id: 'webcam', title: 'Webcam & picture-in-picture', html: `
<h3>Recording only the webcam</h3>
<p>Choose the <b>Webcam</b> source and your camera. The live preview shows the picture right away. Under <b>Camera resolution</b> you can force HD or Full HD – “Automatic” uses what the camera delivers by default. If the camera rejects a resolution, SlaxxREC retries automatically with “Automatic”.</p>
<p><b>Mirror</b> flips the picture horizontally, like a mirror.</p>
<h3>Show webcam (picture-in-picture)</h3>
<p>For screen, window and region recordings you can show your camera picture in a corner of the video – ideal for tutorials and let’s plays.</p>
<ul>
<li><b>Position:</b> one of the four corners.</li>
<li><b>Shape:</b> round (circle) or rectangle (16:9 with rounded corners), both with a subtle white border.</li>
<li><b>Size:</b> 10 to 40 % of the video width.</li>
</ul>
<div class="tip">A camera can only be used by one program at a time. Close video conferencing programs before recording.</div>` },

    { id: 'audio', title: 'Sound', html: `
<p>SlaxxREC can record two sound sources at the same time:</p>
<ul>
<li><b>System sound</b> – everything your computer plays (videos, games, music, notifications).</li>
<li><b>Microphone</b> – your voice. Pick the device from the list or use the default device.</li>
</ul>
<p>The <b>level meters</b> move as soon as sound arrives. Use the <b>volume sliders</b> (0–200 %) to balance the sources – e.g. microphone louder, game sound quieter. The sliders also work during the recording.</p>
<h3>Audio tracks</h3>
<table>
<tr><th>Setting</th><th>Result</th></tr>
<tr><td><b>One mixed track</b> (default)</td><td>System sound and microphone are mixed together. Plays in every player.</td></tr>
<tr><td><b>Two separate tracks</b></td><td>Track 1 = system sound, track 2 = microphone. Adjustable individually in a video editor (e.g. <b>SlaxxCUT</b>). Many players only play track 1.</td></tr>
</table>
<h3>System sound per operating system</h3>
<ul>
<li><b>Windows 11:</b> works without extra software (WASAPI loopback of the default output device).</li>
<li><b>macOS:</b> needs <b>macOS 14.6 Sonoma or newer</b>. The first time, macOS asks for permission to record audio.</li>
<li><b>Linux:</b> records the “monitor” of the default PulseAudio/PipeWire output device.</li>
</ul>
<div class="tip">If no system sound arrives, check that the right output device is set as default (e.g. headphones instead of speakers).</div>` },

    { id: 'quality', title: 'Quality & compression', html: `
<p>This is where you decide how strongly the MP4 is compressed – the balance between picture quality and file size.</p>
<table>
<tr><th>Level</th><th>What for?</th></tr>
<tr><td><b>Best</b></td><td>Highest quality, big files. For footage you still want to edit.</td></tr>
<tr><td><b>High</b></td><td>Very good quality at a sensible size. <b>Recommended.</b></td></tr>
<tr><td><b>Medium</b></td><td>Good quality, much smaller – ideal for tutorials and guides.</td></tr>
<tr><td><b>Small</b></td><td>Small files for sending, fine details get softer.</td></tr>
<tr><td><b>Tiny</b></td><td>As small as possible, visible quality loss.</td></tr>
</table>
<h3>Resolution</h3>
<p>“Original” keeps the full size. If you choose e.g. 1080p, bigger material is scaled down (smaller material stays as it is).</p>
<h3>Frame rate</h3>
<p><b>30 fps</b> is enough for almost everything. <b>60 fps</b> pays off for games and fast motion but needs more power. <b>15 fps</b> is economical – fine for plain presentations.</p>
<h3>Encoder</h3>
<p>“Automatic” uses the graphics chip if it can encode video (<b>NVIDIA NVENC</b>, <b>Intel Quick Sync</b>, <b>AMD AMF</b>, <b>Apple VideoToolbox</b>, <b>VA-API</b>). This takes a lot of load off the processor. Without one, SlaxxREC uses the software encoder <b>x264</b>. <b>Info</b> shows which encoders were found.</p>
<p>The <b>size estimate</b> is a guide value for moving content. Calm pictures (e.g. a document) often get much smaller.</p>` },

    { id: 'options', title: 'Options', html: `
<ul>
<li><b>Record mouse pointer</b> – shows or hides the pointer in the video.</li>
<li><b>Highlight mouse clicks</b> – every click appears as a coloured circle (yellow = left, blue = right). On macOS the system draws the clicks.</li>
<li><b>Countdown</b> – 3 or 5 seconds to get ready. The countdown itself is not in the video.</li>
<li><b>Hide SlaxxREC while recording</b> – the main window disappears during the recording. You can reach it any time via the control bar or the tray icon.</li>
<li><b>Small control bar</b> – floats at the top of the screen with time, pause, main window and stop. Move it with the ⋮⋮ dots. On Windows and macOS it is invisible in the video; on Linux it may show up – then just move it out of the recorded area.</li>
</ul>` },

    { id: 'during', title: 'During the recording', html: `
<table>
<tr><th>Action</th><th>How</th></tr>
<tr><td><b>Pause / resume</b></td><td>Control bar, main window, tray menu or <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd>. Pauses are simply skipped in the video.</td></tr>
<tr><td><b>Stop &amp; save</b></td><td>Red stop button, tray menu or <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd>.</td></tr>
<tr><td><b>Discard</b></td><td>“Discard” button in the main window – the recording is deleted.</td></tr>
</table>
<p>After stopping, SlaxxREC joins picture and sound. This usually takes only a few seconds. Then you can <b>play</b> the video or <b>show it in its folder</b>.</p>
<div class="tip">While a recording runs, the main window cannot be closed – so nothing gets lost.</div>` },

    { id: 'shots', title: 'Screenshots', html: `
<p>On the <b>Screenshot</b> page you choose:</p>
<ul>
<li><b>Screen</b> – a whole monitor.</li>
<li><b>Window</b> – a single window, even if it is partly covered.</li>
<li><b>Region</b> – you drag a frame, just like for region recording.</li>
</ul>
<p>Options: format <b>PNG</b> (lossless, ideal for text and user interfaces) or <b>JPG</b> (smaller, good for photos), a <b>delay</b> of 3/5/10 seconds (handy for open menus), <b>clipboard</b> (paste straight into other programs) and <b>hide SlaxxREC first</b>.</p>
<p>The shortcut <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> takes a screenshot with the current settings at any time.</p>` },

    { id: 'library', title: 'Library', html: `
<p>The <b>library</b> shows all videos and screenshots from your SlaxxREC folders, newest first – with preview, size and date.</p>
<ul>
<li><b>Open</b> plays the video in your default player or opens the image.</li>
<li><b>Show in folder</b> opens the file manager at the right place.</li>
<li>The <b>trash button</b> deletes the file permanently (with a safety question).</li>
</ul>` },

    { id: 'hotkeys', title: 'Keyboard shortcuts', html: `
<table>
<tr><th>Function</th><th>Windows / Linux</th><th>macOS</th></tr>
<tr><td>Start / stop recording</td><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd></td><td><kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>R</kbd></td></tr>
<tr><td>Pause / resume</td><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd></td><td><kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>P</kbd></td></tr>
<tr><td>Screenshot</td><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd></td><td><kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>S</kbd></td></tr>
</table>
<p>The shortcuts are <b>global</b> – they also work while SlaxxREC is in the background. Change them under <b>Settings</b>: click the field, press the new combination. <kbd>Delete</kbd> clears a shortcut.</p>
<p>If another program already uses the same combination, SlaxxREC tells you – then pick a different one.</p>
<p>In the region selection: <kbd>Enter</kbd> = confirm, <kbd>Esc</kbd> = cancel.</p>` },

    { id: 'settings', title: 'Settings', html: `
<ul>
<li><b>Language:</b> German or English (also via the DE/EN button at the top right).</li>
<li><b>Theme:</b> day or night mode (also via the sun/moon icon at the top right).</li>
<li><b>Save locations:</b> videos go to <code>Videos/SlaxxREC</code> by default, screenshots to <code>Pictures/SlaxxREC</code>. “Change …” picks other folders.</li>
<li><b>Keyboard shortcuts:</b> see the chapter “Keyboard shortcuts”.</li>
<li><b>Reset:</b> puts all settings back to their defaults (the language stays).</li>
</ul>` },

    { id: 'systems', title: 'Notes for Windows, macOS, Linux', html: `
<h3>Windows 11</h3>
<ul>
<li>Works without extra software. The installer (Setup.exe) sets everything up; the portable version starts without installation.</li>
<li>With different scaling on several monitors (e.g. 100 % and 150 %) the recorded area may be slightly shifted. Using the same scaling fixes this.</li>
</ul>
<h3>macOS (Apple Silicon)</h3>
<ul>
<li>Before the first start, run once in Terminal: <code>xattr -cr /Applications/SlaxxREC.app</code> (the app is not notarized by Apple).</li>
<li>macOS asks for the permissions <b>Screen Recording</b>, <b>Camera</b>, <b>Microphone</b> and <b>Audio Recording</b>. Allow them under <b>System Settings → Privacy &amp; Security</b>. After allowing screen recording, restart SlaxxREC once.</li>
<li>System sound needs macOS 14.6 or newer.</li>
</ul>
<h3>Linux</h3>
<ul>
<li>SlaxxREC is built for <b>X11/Xorg</b> (the default on Linux Mint Cinnamon). On Wayland please log in with an X11 session.</li>
<li>On Linux SlaxxREC uses the system’s <code>ffmpeg</code> (with VA-API support). The .deb package installs it automatically; for the AppImage run <code>sudo apt install ffmpeg</code> if needed.</li>
<li>The AppImage may need <code>libfuse2</code>: <code>sudo apt install libfuse2</code>.</li>
</ul>` },

    { id: 'faq', title: 'Troubleshooting', html: `
<h3>The video is black</h3>
<p>macOS: the “Screen Recording” permission is missing – allow it and restart SlaxxREC. Linux: check that you are using an X11 session.</p>
<h3>No sound in the video</h3>
<p>Look at the level meters before recording. If they don’t move, the source is off, muted or the wrong device is selected. For system sound something has to play for the meter to move.</p>
<h3>The camera doesn’t start</h3>
<p>Another program is using it (Zoom, Teams, browser …). Close it and click “Refresh”. Set the camera resolution to “Automatic”.</p>
<h3>The recording stutters</h3>
<p>Choose a smaller resolution (e.g. 1080p), 30 instead of 60 fps or a hardware encoder. Close demanding programs.</p>
<h3>A shortcut doesn’t work</h3>
<p>Another program already uses the combination. Pick a different one under Settings.</p>
<h3>Sound and picture drift apart</h3>
<p>SlaxxREC aligns sound and picture automatically. If it still happens with very long recordings, record in several parts (use pause) or use 30 fps.</p>` },

    { id: 'tips', title: 'Tips & tricks', html: `
<ul>
<li>For tutorials: <b>Region</b> + <b>Medium</b> + <b>highlight clicks</b> + <b>microphone</b> – small, readable files.</li>
<li>For games: <b>Screen</b> + <b>60 fps</b> + hardware encoder + <b>system sound</b>.</li>
<li>For video messages: <b>Webcam</b> source, Full HD, <b>mirror</b> off.</li>
<li>If you want to edit later, record <b>two separate audio tracks</b> and edit the video in <b>SlaxxCUT</b>.</li>
<li>Use pause to simply “cut out” mistakes without editing later.</li>
</ul>` },
  ],
};
