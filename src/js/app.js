// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
'use strict';

const TAURI = window.__TAURI__;
const invoke = (cmd, args) => TAURI.core.invoke(cmd, args);
const listen = (ev, fn) => TAURI.event.listen(ev, e => fn(e.payload));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

// ------------------------------------------------------------------ icons
const ICONS = {
  rec: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  window: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6" cy="6.5" r=".6" fill="currentColor"/><circle cx="8.5" cy="6.5" r=".6" fill="currentColor"/>',
  region: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><rect x="8" y="8" width="8" height="8" rx="1" stroke-dasharray="2 2"/>',
  webcam: '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="3"/><path d="M8 20h8M12 17v3"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
  speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h0M10 10h0M14 10h0M18 10h0M7 14h10"/>',
  heart: '<path d="M12 20s-7-4.5-9-9a4.5 4.5 0 0 1 9-3 4.5 4.5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
};
function iconSvg(name) {
  return `<svg class="i" viewBox="0 0 24 24">${ICONS[name] || ''}</svg>`;
}
function renderIcons(root = document) {
  $$('i[data-ic]', root).forEach(el => { el.outerHTML = iconSvg(el.dataset.ic); });
}

// ------------------------------------------------------------------ state
let S = {};
let INFO = { os: 'linux', encoders: ['libx264'] };
let monitors = [];
let windows = [];
let cameras = [];
let mics = [];
const sel = {
  source: 'monitor', monitor: 0, window: 0,
  region: null, // {monitor, rect:[x,y,w,h], thumb}
  shot: 'monitor', shotMonitor: 0, shotWindow: 0,
};
let recording = false;
let saving = false;
let page = 'record';
let statusTimer = null;
let levelTimer = null;
let libKind = 'video';

// ---------------------------------------------------------------- helpers
function fmtBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(0) + ' KB';
  if (b < 1073741824) return (b / 1048576).toFixed(1) + ' MB';
  return (b / 1073741824).toFixed(2) + ' GB';
}
function fmtTime(sec) {
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  const p = n => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
function fmtDate(ms) {
  return new Date(ms).toLocaleString(LANG === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function fileName(p) { return String(p).split(/[\\/]/).pop(); }
function prettyKey(k) {
  if (!k) return '—';
  const mac = INFO.os === 'macos';
  return k.replace('CommandOrControl', mac ? '⌘' : (LANG === 'de' ? 'Strg' : 'Ctrl')).replace('Shift', mac ? '⇧' : 'Shift')
    .replace('Alt', mac ? '⌥' : 'Alt').replace(/\+/g, ' + ');
}
function errText(e) {
  if (typeof e === 'string') return e;
  return (e && e.message) || JSON.stringify(e);
}

// ------------------------------------------------------- toast & dialog
function toast(html, kind = '', ms = 4500, actions = []) {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = html;
  if (actions.length) {
    const a = document.createElement('div');
    a.className = 'acts';
    for (const [label, fn] of actions) {
      const b = document.createElement('button');
      b.className = 'btn small';
      b.textContent = label;
      b.onclick = () => { fn(); el.remove(); };
      a.appendChild(b);
    }
    el.appendChild(a);
  }
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), ms);
}
function dialog(text, buttons, extra = '') {
  return new Promise(res => {
    $('#dlgText').textContent = text;
    $('#dlgExtra').innerHTML = extra;
    const bx = $('#dlgBtns');
    bx.innerHTML = '';
    buttons.forEach(([label, val, primary]) => {
      const b = document.createElement('button');
      b.className = 'btn' + (primary ? ' primary' : '');
      b.textContent = label;
      b.onclick = () => { $('#dialog').classList.remove('on'); res(val); };
      bx.appendChild(b);
    });
    $('#dialog').classList.add('on');
  });
}
const confirmBox = text => dialog(text, [[t('common.no'), false], [t('common.yes'), true, true]]);
function showError(title, details) {
  const short = String(details || '').split('\n').filter(l => l.trim()).slice(-1)[0] || '';
  dialog(title + (short ? '\n\n' + short : ''), [[t('common.ok'), true, true]],
    details ? `<details style="margin-bottom:12px"><summary class="small muted">${t('common.details')}</summary><pre>${esc(details)}</pre></details>` : '');
}

// --------------------------------------------------------------- tooltip
(function tooltips() {
  const tip = $('#tooltip');
  let timer = null, cur = null;
  document.addEventListener('mouseover', e => {
    const el = e.target.closest('[data-tip]');
    if (el === cur) return;
    cur = el;
    clearTimeout(timer);
    tip.classList.remove('on');
    if (!el || !el.dataset.tip) return;
    timer = setTimeout(() => {
      tip.textContent = el.dataset.tip;
      const r = el.getBoundingClientRect();
      tip.style.left = '0px'; tip.style.top = '0px';
      tip.classList.add('on');
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let x = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2));
      let y = r.bottom + 8;
      if (y + th > window.innerHeight - 8) y = r.top - th - 8;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    }, 2000);
  });
  document.addEventListener('mousedown', () => { clearTimeout(timer); tip.classList.remove('on'); });
})();

// -------------------------------------------------------------- settings
let saveTimer = null;
function saveSettings() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => invoke('set_settings', { settings: S }).catch(e => toast(esc(errText(e)), 'err')), 250);
}
function setSetting(key, value) {
  S[key] = value;
  syncControls();
  saveSettings();
  onSettingChanged(key);
}
function syncControls() {
  $$('[data-set]').forEach(el => {
    const k = el.dataset.set;
    if (!(k in S)) return;
    if (el.type === 'checkbox') el.checked = !!S[k];
    else el.value = S[k];
  });
  $$('[data-seg]').forEach(seg => {
    const k = seg.dataset.seg;
    $$('button', seg).forEach(b => b.classList.toggle('on', String(S[k]) === b.dataset.v));
  });
  $$('[data-val]').forEach(el => { el.textContent = S[el.dataset.val] + (el.dataset.suffix || ''); });
  $$('#pipCorners button').forEach(b => b.classList.toggle('on', b.dataset.v === S.pip_corner));
  $('#qDesc').textContent = t('q.l' + S.quality + '.d');
  $('#jpgRow').style.display = S.shot_format === 'jpg' ? '' : 'none';
  $('#pipBody').style.opacity = S.pip ? 1 : .45;
  $('#pipBody').style.pointerEvents = S.pip ? '' : 'none';
  $('#pipPreview').classList.toggle('rect', S.pip_shape === 'rect');
  $('#micSelect').disabled = !S.mic;
  $('#pVideo').textContent = S.video_dir;
  $('#pShot').textContent = S.shot_dir;
  $$('[data-hk]').forEach(el => { if (!el.classList.contains('wait')) el.value = prettyKey(S.hotkeys[el.dataset.hk]); });
  $$('#setLang button').forEach(b => b.classList.toggle('on', b.dataset.v === LANG));
  $$('#setTheme button').forEach(b => b.classList.toggle('on', b.dataset.v === S.theme));
  $('#btnLang').textContent = LANG.toUpperCase();
  $('#btnTheme').innerHTML = iconSvg(S.theme === 'light' ? 'sun' : 'moon');
  $('#recHotkey').textContent = t('rec.hotkey', { k: prettyKey(S.hotkeys.record) });
  $('#shotHotkey').textContent = t('rec.hotkey', { k: prettyKey(S.hotkeys.screenshot) });
  updateEstimate();
  updateSummary();
}
function bindControls() {
  $$('[data-set]').forEach(el => {
    const k = el.dataset.set;
    const handler = () => {
      let v;
      if (el.type === 'checkbox') v = el.checked;
      else if (el.type === 'range') v = Number(el.value);
      else v = el.value;
      setSetting(k, v);
    };
    el.addEventListener(el.type === 'range' ? 'input' : 'change', handler);
  });
  $$('[data-seg]').forEach(seg => {
    seg.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const k = seg.dataset.seg;
      const v = typeof S[k] === 'number' ? Number(b.dataset.v) : b.dataset.v;
      setSetting(k, v);
    });
  });
  $('#pipCorners').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) setSetting('pip_corner', b.dataset.v);
  });
}
function onSettingChanged(k) {
  if (['mic', 'system_audio', 'mic_device'].includes(k)) restartLevels();
  if (['pip', 'camera', 'mirror'].includes(k)) updateCamPreview(true);
}

function applyTheme() {
  document.documentElement.dataset.theme = S.theme === 'light' ? 'light' : 'dark';
}
function applyLang(l) {
  setLang(l);
  renderHelp();
  renderInfo();
  renderSourceLists();
  syncControls();
}

// ------------------------------------------------------------------ pages
function showPage(p) {
  page = p;
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.page === p));
  $$('.page').forEach(s => s.classList.toggle('on', s.id === 'page-' + p));
  if (p === 'record') { restartLevels(); updateCamPreview(true); }
  else { stopLevels(); stopCamPreview(); }
  if (p === 'library') loadLibrary();
  if (p === 'shot') renderShotList();
  if (p === 'info') renderInfo();
}

// --------------------------------------------------------- source lists
async function loadMonitors() {
  $('#monList').innerHTML = `<div class="empty">${t('src.loading')}</div>`;
  monitors = await invoke('list_monitors', { thumbs: true }).catch(() => []);
  if (!monitors.find(m => m.index === sel.monitor)) {
    const p = monitors.find(m => m.primary) || monitors[0];
    sel.monitor = p ? p.index : 0;
    sel.shotMonitor = sel.monitor;
  }
  renderSourceLists();
}
async function loadWindows() {
  $('#winList').innerHTML = `<div class="empty">${t('src.loading')}</div>`;
  windows = await invoke('list_windows', { thumbs: true }).catch(() => []);
  renderSourceLists();
}
function monLabel(m) {
  return `${t('src.monitorOf')} ${m.index + 1}` + (m.primary ? ' · ' + t('src.primary') : '');
}
function renderSourceLists() {
  // monitors
  $('#monList').innerHTML = monitors.map(m => `
    <div class="thumb ${m.index === sel.monitor ? 'on' : ''}" data-mon="${m.index}">
      <div class="img" style="background-image:url('${m.thumb}')"></div>
      <div class="t">${esc(monLabel(m))}</div><div class="s">${esc(m.name)} · ${m.px_width} × ${m.px_height}</div>
    </div>`).join('') || `<div class="empty">—</div>`;
  $('#monCount').textContent = monitors.length ? `${monitors.length} × ${t('src.monitor')}` : '';
  // windows
  $('#winList').innerHTML = windows.length ? windows.map(w => `
    <div class="thumb ${w.id === sel.window ? 'on' : ''}" data-win="${w.id}">
      <div class="img" style="background-image:url('${w.thumb}')"></div>
      <div class="t">${esc(w.title)}</div><div class="s">${esc(w.app)} · ${w.width} × ${w.height}</div>
    </div>`).join('') : `<div class="empty">${t('src.noWindows')}</div>`;
  $('#winHint').textContent = INFO.os === 'linux' ? t('src.windowHintLinux') : t('src.windowHint');
  // region monitor select
  const rm = $('#regionMon');
  rm.innerHTML = monitors.map(m => `<option value="${m.index}">${esc(monLabel(m))} (${m.px_width} × ${m.px_height})</option>`).join('');
  rm.value = sel.region ? sel.region.monitor : sel.monitor;
  renderRegion();
  renderShotList();
  updateEstimate();
  updateSummary();
}
function renderRegion() {
  if (!sel.region) {
    $('#regionText').textContent = t('src.regionNone');
    $('#regionImg').style.backgroundImage = '';
    return;
  }
  const [x, y, w, h] = sel.region.rect;
  $('#regionText').textContent = `${w} × ${h} px  ·  ${t('src.monitorOf')} ${sel.region.monitor + 1}  (x ${x}, y ${y})`;
  $('#regionImg').style.backgroundImage = sel.region.thumb ? `url('${sel.region.thumb}')` : '';
}
function cropThumb(mon, rect) {
  return new Promise(res => {
    const m = monitors.find(x => x.index === mon);
    if (!m || !m.thumb) return res('');
    const img = new Image();
    img.onload = () => {
      const sx = img.width / m.px_width, sy = img.height / m.px_height;
      const c = document.createElement('canvas');
      const w = Math.max(1, rect[2] * sx), h = Math.max(1, rect[3] * sy);
      const scale = Math.min(1, 440 / w) || 1;
      c.width = Math.max(1, Math.round(w * Math.max(scale, 1)));
      c.height = Math.max(1, Math.round(h * Math.max(scale, 1)));
      c.getContext('2d').drawImage(img, rect[0] * sx, rect[1] * sy, w, h, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', .8));
    };
    img.onerror = () => res('');
    img.src = m.thumb;
  });
}

function selectSource(src) {
  sel.source = src;
  $$('#srcGrid .srccard').forEach(b => b.classList.toggle('on', b.dataset.src === src));
  $$('.srcpanel').forEach(p => { p.hidden = p.dataset.for !== src; });
  $('#pipCard').style.display = src === 'webcam' ? 'none' : '';
  if (src === 'window' && !windows.length) loadWindows();
  updateCamPreview(true);
  updateEstimate();
  updateSummary();
}

// ----------------------------------------------------------- cameras/mics
async function loadDevices() {
  [cameras, mics] = await Promise.all([
    invoke('list_cameras').catch(() => []),
    invoke('list_mics').catch(() => []),
  ]);
  if (!S.camera && cameras.length) { S.camera = cameras[0].id; saveSettings(); }
  if (S.camera && cameras.length && !cameras.find(c => c.id === S.camera)) { S.camera = cameras[0].id; saveSettings(); }
  renderDevices();
}
function renderDevices() {
  const opts = cameras.length
    ? cameras.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')
    : `<option value="">${t('src.noCamera')}</option>`;
  $$('.camSelect').forEach(s => { s.innerHTML = opts; s.value = S.camera || ''; });
  const m = $('#micSelect');
  m.innerHTML = `<option value="">${t('audio.default')}</option>` +
    mics.map(d => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('');
  m.value = mics.find(d => d.id === S.mic_device) ? S.mic_device : '';
}

// ------------------------------------------------------- level meters
async function restartLevels() {
  stopLevels();
  if (page !== 'record' || recording || saving) return;
  const warn = await invoke('start_level_monitor').catch(() => []);
  if (warn && warn.length) console.warn(warn);
  levelTimer = setInterval(pollLevels, 90);
}
function stopLevels() {
  if (levelTimer) clearInterval(levelTimer);
  levelTimer = null;
  if (!recording) invoke('stop_level_monitor').catch(() => {});
  setMeters(0, 0);
}
let mShow = [0, 0];
function setMeters(mic, sys) {
  mShow[0] = Math.max(mic, mShow[0] * 0.85);
  mShow[1] = Math.max(sys, mShow[1] * 0.85);
  const pct = v => Math.min(100, Math.sqrt(v) * 100) + '%';
  $('#meterMic i').style.width = S.mic ? pct(mShow[0]) : '0%';
  $('#meterSys i').style.width = S.system_audio ? pct(mShow[1]) : '0%';
}
async function pollLevels() {
  try {
    const [mic, sys] = await invoke('get_levels');
    setMeters(mic, sys);
  } catch (_) { /* ignore */ }
}

// -------------------------------------------------------- camera preview
let camTarget = null;
let camRunning = '';
function wantedCamTarget() {
  if (page !== 'record' || recording || saving || !S.camera) return null;
  if (sel.source === 'webcam') return $('#camPreview');
  if (S.pip) return $('#pipPreview');
  return null;
}
async function updateCamPreview(force) {
  const target = wantedCamTarget();
  if (!target) return stopCamPreview();
  const key = S.camera + '|' + S.mirror;
  if (force || camRunning !== key || camTarget !== target) {
    if (camTarget && camTarget !== target) camTarget.innerHTML = '';
    camTarget = target;
    camTarget.innerHTML = `<span>${t('src.loading')}</span>`;
    camRunning = key;
    await invoke('start_cam_preview', { id: S.camera }).catch(e => {
      camTarget.innerHTML = `<span>${esc(errText(e))}</span>`;
    });
  }
}
function stopCamPreview() {
  if (camRunning) invoke('stop_cam_preview').catch(() => {});
  camRunning = '';
  if (camTarget) camTarget.innerHTML = sel.source === 'webcam' && camTarget.id === 'camPreview' ? `<span>${t('src.previewOff')}</span>` : '';
  camTarget = null;
}
function onCamFrame(url) {
  if (!camTarget) return;
  let img = camTarget.querySelector('img');
  if (!img) { camTarget.innerHTML = ''; img = document.createElement('img'); camTarget.appendChild(img); }
  img.src = url;
}

// --------------------------------------------------------------- estimate
function sourceSize() {
  if (sel.source === 'monitor') {
    const m = monitors.find(x => x.index === sel.monitor);
    return m ? [m.px_width, m.px_height] : [1920, 1080];
  }
  if (sel.source === 'window') {
    const w = windows.find(x => x.id === sel.window);
    const m = monitors.find(x => x.index === sel.monitor);
    const sc = INFO.os === 'macos' && m ? m.scale : 1;
    return w ? [w.width * sc, w.height * sc] : [1280, 800];
  }
  if (sel.source === 'region') return sel.region ? [sel.region.rect[2], sel.region.rect[3]] : [1280, 720];
  const cs = S.camera_size && S.camera_size !== 'auto' ? S.camera_size.split('x').map(Number) : [1280, 720];
  return cs;
}
function outputSize() {
  let [w, h] = sourceSize();
  const r = Number(S.resolution);
  if (r && h > r) { w = w * r / h; h = r; }
  return [Math.round(w / 2) * 2, Math.round(h / 2) * 2];
}
function updateEstimate() {
  if (!('quality' in S)) return;
  const [w, h] = outputSize();
  const bpp = [0.10, 0.065, 0.042, 0.026, 0.016][S.quality] || 0.05;
  const fpsFactor = Math.pow((S.fps || 30) / 30, 0.75) * 30;
  const mbMin = bpp * w * h * fpsFactor * 60 / 8 / 1e6 + (S.mic || S.system_audio ? 1.4 : 0);
  $('#estimate').innerHTML = esc(t('q.estimate', { mb: mbMin < 10 ? mbMin.toFixed(1) : Math.round(mbMin) })).replace(/(\d+[.,]?\d*) MB/, '<b>$1 MB</b>') +
    ` <span class="muted small">(${w} × ${h}, ${S.fps} fps)</span>`;
}
function updateSummary() {
  if (!('quality' in S)) return;
  let what = t('src.' + sel.source);
  if (sel.source === 'monitor') { const m = monitors.find(x => x.index === sel.monitor); if (m) what = monLabel(m); }
  if (sel.source === 'window') { const w = windows.find(x => x.id === sel.window); what = w ? w.title : t('rec.needWindow'); }
  if (sel.source === 'region') what = sel.region ? `${t('src.region')} ${sel.region.rect[2]} × ${sel.region.rect[3]}` : t('rec.needRegion');
  if (sel.source === 'webcam') { const c = cameras.find(x => x.id === S.camera); what = c ? c.name : t('rec.needCamera'); }
  const extras = [];
  if (S.system_audio) extras.push(t('audio.system'));
  if (S.mic) extras.push(t('audio.mic'));
  if (S.pip && sel.source !== 'webcam') extras.push('PiP');
  extras.push(t('q.l' + S.quality));
  $('#recSummary').textContent = what;
  $('#recHotkey').textContent = extras.join(' · ') + '   ·   ' + t('rec.hotkey', { k: prettyKey(S.hotkeys.record) });
}

// -------------------------------------------------------------- recording
function buildRecRequest() {
  const req = { source: sel.source, monitor: sel.monitor, window: 0, region: null };
  if (sel.source === 'window') {
    if (!sel.window) throw t('rec.needWindow');
    req.window = sel.window;
  }
  if (sel.source === 'region') {
    if (!sel.region) throw t('rec.needRegion');
    req.monitor = sel.region.monitor;
    req.region = sel.region.rect;
  }
  if (sel.source === 'webcam' && !S.camera) throw t('rec.needCamera');
  return req;
}
async function startRecording() {
  if (recording || saving) return;
  let req;
  try { req = buildRecRequest(); } catch (msg) { showPage('record'); toast(esc(msg), 'err'); return; }
  stopLevels();
  stopCamPreview();
  $('#btnRec').disabled = true;
  try {
    await invoke('rec_start', { req });
  } catch (e) {
    // rec-error event shows the message
  } finally {
    $('#btnRec').disabled = false;
  }
}
function setRecUi(mode) {
  $('#recIdle').hidden = mode !== 'idle';
  $('#recLive').hidden = mode !== 'live';
  $('#recSaving').hidden = mode !== 'saving';
  $$('#srcGrid button, #pipCard input, #page-record select, #page-record .seg button, #page-record input').forEach(el => {
    el.disabled = mode !== 'idle';
  });
  if (mode === 'idle') syncControls();
}
function onRecStarted(p) {
  recording = true;
  saving = false;
  setRecUi('live');
  setPausedUi(false);
  if (p && p.warnings && p.warnings.length) toast(esc(t('rec.warnAudio', { w: p.warnings.join(' · ') })), 'err', 8000);
  clearInterval(statusTimer);
  statusTimer = setInterval(pollStatus, 400);
}
function setPausedUi(paused) {
  $('#liveState').classList.toggle('paused', paused);
  $('#recLiveText').textContent = paused ? t('rec.paused') : t('rec.running');
  $('#btnPause').innerHTML = iconSvg(paused ? 'play' : 'pause') + `<span>${t(paused ? 'rec.resume' : 'rec.pause')}</span>`;
}
let failNotified = false;
async function pollStatus() {
  const st = await invoke('rec_status').catch(() => null);
  if (!st || !st.active) return;
  $('#recTimer').textContent = fmtTime(st.seconds);
  $('#recSize').textContent = fmtBytes(st.bytes);
  if (st.failed && !failNotified) {
    failNotified = true;
    toast(esc(t('rec.failed')), 'err', 8000);
    invoke('rec_stop');
  }
}
function recEnded() {
  recording = false;
  failNotified = false;
  clearInterval(statusTimer);
  statusTimer = null;
}

// ------------------------------------------------------------ screenshots
function renderShotList() {
  const list = $('#shotList');
  if (sel.shot === 'window') {
    $('#shotHint').textContent = '';
    list.innerHTML = windows.length ? windows.map(w => `
      <div class="thumb ${w.id === sel.shotWindow ? 'on' : ''}" data-shotwin="${w.id}">
        <div class="img" style="background-image:url('${w.thumb}')"></div>
        <div class="t">${esc(w.title)}</div><div class="s">${esc(w.app)}</div></div>`).join('')
      : `<div class="empty">${t('src.noWindows')}</div>`;
  } else {
    $('#shotHint').textContent = sel.shot === 'region' ? t('src.regionHint') : '';
    list.innerHTML = monitors.map(m => `
      <div class="thumb ${m.index === sel.shotMonitor ? 'on' : ''}" data-shotmon="${m.index}">
        <div class="img" style="background-image:url('${m.thumb}')"></div>
        <div class="t">${esc(monLabel(m))}</div><div class="s">${m.px_width} × ${m.px_height}</div></div>`).join('');
  }
}
async function takeShot() {
  const req = { source: sel.shot, monitor: sel.shotMonitor, window: 0 };
  if (sel.shot === 'window') {
    if (!sel.shotWindow) { showPage('shot'); toast(esc(t('rec.needWindow')), 'err'); return; }
    req.window = sel.shotWindow;
  }
  try { await invoke('take_screenshot', { req }); }
  catch (e) { showError(t('common.error'), errText(e)); }
}
function onShotSaved(p) {
  const box = $('#shotLast');
  box.className = '';
  box.innerHTML = `<div class="shotlast"><div class="img" style="background-image:url('${p.thumb}')"></div>
    <div style="min-width:200px"><b>${esc(fileName(p.path))}</b><div class="small muted">${p.width} × ${p.height} · ${fmtBytes(p.size)}</div>
    <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
      <button class="btn small" data-open="${esc(p.path)}">${t('shot.open')}</button>
      <button class="btn small" data-reveal="${esc(p.path)}">${t('shot.show')}</button></div></div></div>`;
  toast(`<b>${t('shot.saved')}</b>${p.clipboard ? ' ' + t('shot.copied') : ''}<div class="small muted">${esc(fileName(p.path))}</div>`, 'ok', 5000,
    [[t('shot.open'), () => invoke('open_file', { path: p.path })], [t('shot.show'), () => invoke('reveal_file', { path: p.path })]]);
  if (page === 'library' && libKind === 'shot') loadLibrary();
}

// ---------------------------------------------------------------- library
async function loadLibrary() {
  $$('#libSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === libKind));
  const grid = $('#libGrid');
  const files = await invoke('list_files', { kind: libKind }).catch(() => []);
  if (!files.length) { grid.innerHTML = `<div class="empty" style="grid-column:1/-1">${t('lib.empty')}</div>`; return; }
  grid.innerHTML = files.map(f => `
    <div class="libitem" data-path="${esc(f.path)}">
      <div class="img" data-open="${esc(f.path)}">${libKind === 'video' ? `<div class="play">${iconSvg('play')}</div>` : ''}</div>
      <div class="meta"><b title="${esc(f.name)}">${esc(f.name)}</b><span>${fmtBytes(f.size)} · ${fmtDate(f.modified)}</span></div>
      <div class="acts">
        <button class="btn small" data-open="${esc(f.path)}">${t('lib.open')}</button>
        <button class="btn small" data-reveal="${esc(f.path)}">${t('lib.show')}</button>
        <button class="btn small danger" data-del="${esc(f.path)}" title="${t('lib.delete')}">${iconSvg('trash')}</button>
      </div>
    </div>`).join('');
  // thumbnails one after another (ffmpeg per video)
  for (const el of $$('.libitem', grid)) {
    if (page !== 'library') break;
    try {
      const url = await invoke('file_thumb', { path: el.dataset.path });
      el.querySelector('.img').style.backgroundImage = `url('${url}')`;
    } catch (_) { /* no thumb */ }
  }
}

// --------------------------------------------------------------- hotkeys
function accelFromEvent(e) {
  const mods = [];
  const mac = INFO.os === 'macos';
  if ((mac && e.metaKey) || (!mac && e.ctrlKey)) mods.push('CommandOrControl');
  if (mac && e.ctrlKey) mods.push('Control');
  if (!mac && e.metaKey) mods.push('Super');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  let key = '';
  const c = e.code || '';
  if (/^Key[A-Z]$/.test(c)) key = c.slice(3);
  else if (/^Digit[0-9]$/.test(c)) key = c.slice(5);
  else if (/^F([1-9]|1[0-9]|2[0-4])$/.test(c)) key = c;
  else if (/^Numpad[0-9]$/.test(c)) key = 'Num' + c.slice(6);
  else if (['Space', 'Home', 'End', 'PageUp', 'PageDown', 'Insert', 'PrintScreen', 'Pause', 'ScrollLock'].includes(c)) key = c;
  if (!key) return null;
  if (!mods.length && !/^F\d+$/.test(key) && !['PrintScreen', 'Pause', 'ScrollLock'].includes(key)) return null;
  return [...mods, key].join('+');
}
function bindHotkeyInputs() {
  $$('[data-hk]').forEach(el => {
    el.addEventListener('focus', () => { el.classList.add('wait'); el.value = t('set.press'); });
    el.addEventListener('blur', () => { el.classList.remove('wait'); syncControls(); });
    el.addEventListener('keydown', e => {
      e.preventDefault();
      if (e.key === 'Escape') { el.blur(); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        S.hotkeys[el.dataset.hk] = '';
        el.blur(); saveSettings(); syncControls(); return;
      }
      const acc = accelFromEvent(e);
      if (!acc) return;
      S.hotkeys[el.dataset.hk] = acc;
      el.blur(); saveSettings(); syncControls();
      toast(t('set.saved') + ': ' + esc(prettyKey(acc)), 'ok', 2000);
    });
  });
}

// ------------------------------------------------------------- help/info
function renderHelp() {
  const sections = (typeof HELP !== 'undefined' && (HELP[LANG] || HELP.de)) || [];
  $('#helpToc').innerHTML = sections.map((s, i) => `<button data-help="${s.id}" class="${i === 0 ? 'on' : ''}">${esc(s.title)}</button>`).join('');
  $('#helpBody').innerHTML = sections.map(s => `<section id="help-${s.id}"><h2>${esc(s.title)}</h2>${s.html}</section>`).join('');
  renderIcons($('#helpBody'));
}
function renderInfo() {
  const encs = (INFO.encoders || []).map(e => e + ' ' + (e === 'libx264' ? t('info.sw') : t('info.hw'))).join(', ');
  const osName = { macos: 'macOS (Apple Silicon)', windows: 'Windows', linux: 'Linux' }[INFO.os] || INFO.os;
  $('#infoKv').innerHTML = [
    [t('info.version'), INFO.version || ''],
    [t('info.system'), osName + (INFO.session ? ` (${INFO.session})` : '')],
    [t('info.ffmpeg'), (INFO.ffmpegVersion || '') + (INFO.ffmpegPath ? `<div class="small muted">${esc(INFO.ffmpegPath)}</div>` : '')],
    [t('info.encoders'), encs],
  ].map(([k, v]) => `<div>${esc(k)}</div><div>${k === t('info.ffmpeg') ? v : esc(v)}</div>`).join('');
  const fam = [
    ['SlaxxCUT', 'SlaxxCUT'], ['SlaxxPAINT', 'SlaxxPAINT'], ['SlaxxMAIL', 'SlaxxMAIL'],
    ['SlaxxFM', 'SlaxxFM'], ['SlaxxTV', 'SurfTV'], ['SlaxxREC', 'SlaxxREC'],
  ];
  $('#family').innerHTML = fam.map(([n, r]) => `<span class="link" data-url="https://github.com/IT-DUMMKOPFEN/${r}">${n}</span>`).join(' · ');
  const lic = [
    ['SlaxxREC', 'GPL-3.0-or-later', 'https://github.com/IT-DUMMKOPFEN/SlaxxREC'],
    ['Tauri', 'MIT / Apache-2.0', 'https://tauri.app'],
    ['FFmpeg', 'GPL (mit x264) · Linux: System-FFmpeg', 'https://ffmpeg.org/legal.html'],
    ['x264', 'GPL-2.0-or-later', 'https://www.videolan.org/developers/x264.html'],
    ['cpal', 'Apache-2.0', 'https://github.com/RustAudio/cpal'],
    ['xcap', 'Apache-2.0', 'https://github.com/nashaofu/xcap'],
    ['image', 'MIT / Apache-2.0', 'https://github.com/image-rs/image'],
    ['arboard', 'MIT / Apache-2.0', 'https://github.com/1Password/arboard'],
    ['rdev', 'MIT', 'https://github.com/Narsil/rdev'],
    ['hound', 'Apache-2.0', 'https://github.com/ruuda/hound'],
  ];
  $('#licTable').innerHTML = lic.map(([n, l, u]) => `<tr><td>${n}</td><td>${l}</td><td><span class="link" data-url="${u}">${iconSvg('external')}</span></td></tr>`).join('');
}

// ------------------------------------------------------------------ events
function bindUi() {
  $('#nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showPage(b.dataset.page); });
  $('#btnLang').onclick = () => { S.lang = LANG === 'de' ? 'en' : 'de'; saveSettings(); applyLang(S.lang); };
  $('#btnTheme').onclick = () => { S.theme = S.theme === 'light' ? 'dark' : 'light'; applyTheme(); saveSettings(); syncControls(); };
  $('#setLang').onclick = e => { const b = e.target.closest('button'); if (b) { S.lang = b.dataset.v; saveSettings(); applyLang(S.lang); } };
  $('#setTheme').onclick = e => { const b = e.target.closest('button'); if (b) { S.theme = b.dataset.v; applyTheme(); saveSettings(); syncControls(); } };

  $('#srcGrid').addEventListener('click', e => { const b = e.target.closest('.srccard'); if (b && !recording) selectSource(b.dataset.src); });
  $('#monList').addEventListener('click', e => {
    const th = e.target.closest('[data-mon]'); if (!th || recording) return;
    sel.monitor = Number(th.dataset.mon); renderSourceLists();
  });
  $('#winList').addEventListener('click', e => {
    const th = e.target.closest('[data-win]'); if (!th || recording) return;
    sel.window = Number(th.dataset.win); renderSourceLists();
  });
  $('#regionMon').onchange = e => { sel.monitor = Number(e.target.value); };
  $('#btnPickRegion').onclick = () => {
    stopCamPreview();
    invoke('select_region', { monitor: Number($('#regionMon').value), purpose: 'rec' }).catch(e => toast(esc(errText(e)), 'err'));
  };
  $$('[data-act=refresh]').forEach(b => b.onclick = () => sel.source === 'window' ? loadWindows() : loadMonitors());
  $$('[data-act=refreshCams]').forEach(b => b.onclick = loadDevices);
  $$('.camSelect').forEach(s => s.onchange = () => setSetting('camera', s.value));
  $('#micSelect').onchange = e => setSetting('mic_device', e.target.value);

  $('#btnRec').onclick = startRecording;
  $('#btnStop').onclick = () => invoke('rec_stop');
  $('#btnPause').onclick = () => invoke('rec_pause').catch(e => toast(esc(errText(e)), 'err'));
  $('#btnCancel').onclick = async () => { if (await confirmBox(t('rec.cancelAsk'))) invoke('rec_cancel'); };

  $('#shotGrid').addEventListener('click', e => {
    const b = e.target.closest('.srccard'); if (!b) return;
    sel.shot = b.dataset.src;
    $$('#shotGrid .srccard').forEach(x => x.classList.toggle('on', x === b));
    if (sel.shot === 'window' && !windows.length) loadWindows().then(renderShotList); else renderShotList();
  });
  $('#shotList').addEventListener('click', e => {
    const m = e.target.closest('[data-shotmon]'); const w = e.target.closest('[data-shotwin]');
    if (m) sel.shotMonitor = Number(m.dataset.shotmon);
    if (w) sel.shotWindow = Number(w.dataset.shotwin);
    renderShotList();
  });
  $$('[data-act=refreshShot]').forEach(b => b.onclick = () => sel.shot === 'window' ? loadWindows() : loadMonitors());
  $('#btnShot').onclick = takeShot;

  $('#libSeg').onclick = e => { const b = e.target.closest('button'); if (b) { libKind = b.dataset.v; loadLibrary(); } };
  $('#libRefresh').onclick = loadLibrary;
  $('#libFolder').onclick = () => invoke('open_folder', { path: libKind === 'shot' ? S.shot_dir : S.video_dir });

  $$('[data-pick]').forEach(b => b.onclick = async () => {
    const p = await invoke('pick_folder', { title: t('set.pickFolder') });
    if (p) setSetting(b.dataset.pick, p);
  });
  $$('[data-openp]').forEach(b => b.onclick = () => invoke('open_folder', { path: S[b.dataset.openp] }));
  $('#btnReset').onclick = async () => {
    if (!(await confirmBox(t('set.resetAsk')))) return;
    const keep = { lang: S.lang };
    S = Object.assign(await defaultSettings(), keep);
    await invoke('set_settings', { settings: S });
    S = await invoke('get_settings');
    applyTheme(); syncControls(); restartLevels();
  };

  // delegated actions
  document.addEventListener('click', async e => {
    const o = e.target.closest('[data-open]'); if (o) { invoke('open_file', { path: o.dataset.open }).catch(err => toast(esc(errText(err)), 'err')); return; }
    const r = e.target.closest('[data-reveal]'); if (r) { invoke('reveal_file', { path: r.dataset.reveal }).catch(err => toast(esc(errText(err)), 'err')); return; }
    const d = e.target.closest('[data-del]');
    if (d) {
      if (await confirmBox(t('lib.deleteAsk', { n: fileName(d.dataset.del) }))) {
        try { await invoke('delete_file', { path: d.dataset.del }); toast(t('lib.deleted'), 'ok', 2000); loadLibrary(); }
        catch (err) { toast(esc(errText(err)), 'err'); }
      }
      return;
    }
    const u = e.target.closest('[data-url]'); if (u) { invoke('open_url', { url: u.dataset.url }); return; }
    const h = e.target.closest('[data-help]');
    if (h) {
      $$('#helpToc button').forEach(b => b.classList.toggle('on', b === h));
      const sec = document.getElementById('help-' + h.dataset.help);
      if (sec) $('#page-help').scrollTo({ top: sec.offsetTop - 10, behavior: 'smooth' });
    }
  });
}

async function defaultSettings() {
  // the backend fills empty folders/fields with defaults on load
  return {
    lang: '', theme: 'dark', video_dir: '', shot_dir: '', quality: 1, resolution: 'orig', fps: 30, encoder: 'auto',
    audio_tracks: 'mix', system_audio: true, mic: true, mic_device: '', mic_volume: 100, system_volume: 100,
    cursor: true, clicks: false, countdown: 3, hide_window: true, control_bar: true, camera: S.camera || '',
    camera_size: 'auto', pip: false, pip_corner: 'br', pip_shape: 'round', pip_size: 22, mirror: false,
    shot_format: 'png', shot_quality: 92, shot_delay: 0, shot_clipboard: true, shot_hide_window: true,
    hotkeys: { record: 'CommandOrControl+Alt+R', pause: 'CommandOrControl+Alt+P', screenshot: 'CommandOrControl+Alt+S' },
  };
}

async function bindBackendEvents() {
  await listen('cam-frame', onCamFrame);
  await listen('rec-started', onRecStarted);
  await listen('rec-paused', p => setPausedUi(!!p));
  await listen('rec-saving', p => {
    recEnded(); saving = true; setRecUi('saving');
    $('#saveProg').style.width = Math.round((p || 0) * 100) + '%';
  });
  await listen('rec-saved', p => {
    saving = false; setRecUi('idle');
    toast(`<b>${t('rec.saved')}</b><div class="small muted">${esc(fileName(p.path))} · ${fmtBytes(p.size)}</div>`, 'ok', 9000,
      [[t('rec.play'), () => invoke('open_file', { path: p.path })], [t('rec.show'), () => invoke('reveal_file', { path: p.path })]]);
    if (page === 'library') loadLibrary();
    restartLevels(); updateCamPreview(true);
  });
  await listen('rec-error', e => {
    recEnded(); saving = false; setRecUi('idle');
    const msg = String(e || '');
    if (msg === 'FFMPEG_MISSING') showError(t('rec.error'), t('rec.ffmpegMissing'));
    else if (msg === 'NOTHING_RECORDED') toast(esc(t('rec.nothing')), 'err');
    else showError(t('rec.error'), msg);
    restartLevels(); updateCamPreview(true);
  });
  await listen('rec-cancelled', () => { recEnded(); saving = false; setRecUi('idle'); restartLevels(); updateCamPreview(true); });
  await listen('region-selected', async p => {
    if (p.purpose !== 'rec') return;
    sel.region = { monitor: p.monitor, rect: p.rect, thumb: '' };
    sel.monitor = p.monitor;
    sel.region.thumb = await cropThumb(p.monitor, p.rect);
    selectSource('region');
    renderSourceLists();
  });
  await listen('shot-saved', onShotSaved);
  await listen('hotkey-record', startRecording);
  await listen('hotkey-shot', takeShot);
  await listen('close-blocked', () => toast(esc(t('rec.closeBlocked')), 'err'));
  await listen('app-error', e => toast(esc(errText(e)), 'err', 7000));
}

// -------------------------------------------------------------------- init
async function init() {
  renderIcons();
  S = await invoke('get_settings');
  if (!S.lang) { S.lang = detectLang(); saveSettings(); }
  applyTheme();
  setLang(S.lang);
  bindControls();
  bindUi();
  bindHotkeyInputs();
  await bindBackendEvents();
  syncControls();
  renderHelp();
  setRecUi('idle');
  invoke('get_info').then(info => {
    INFO = info;
    const enc = $('#encSelect');
    const names = { libx264: 'x264 (Software)', h264_nvenc: 'NVIDIA NVENC', h264_qsv: 'Intel Quick Sync', h264_amf: 'AMD AMF', h264_videotoolbox: 'Apple VideoToolbox', h264_vaapi: 'VA-API' };
    enc.innerHTML = `<option value="auto">${t('q.auto')}</option>` + (info.encoders || []).map(e => `<option value="${e}">${names[e] || e}</option>`).join('');
    if (!info.encoders.includes(S.encoder) && S.encoder !== 'auto' && S.encoder !== 'x264') S.encoder = 'auto';
    enc.value = S.encoder === 'x264' ? 'libx264' : S.encoder;
    if (!info.systemAudio) {
      $('#sysHint').style.display = '';
      $('#sysHint span').textContent = info.os === 'macos' ? t('audio.macSystem') : t('audio.noSystem');
    } else if (info.os === 'macos') {
      $('#sysHint').style.display = '';
      $('#sysHint span').textContent = t('audio.macMeter');
    }
    if (info.os === 'linux' && info.session === 'wayland') $('#waylandWarn').style.display = '';
    if (!info.ffmpeg) showError(t('rec.error'), t('rec.ffmpegMissing'));
    renderInfo();
    syncControls();
  });
  await loadMonitors();
  loadDevices().then(() => { syncControls(); updateCamPreview(true); });
  restartLevels();
  const st = await invoke('rec_status').catch(() => null);
  if (st && st.active) onRecStarted({});
}

window.addEventListener('DOMContentLoaded', () => {
  init().catch(e => {
    console.error(e);
    document.body.insertAdjacentHTML('beforeend', `<div class="toast err" style="position:fixed;left:16px;bottom:16px">${esc(errText(e))}</div>`);
  });
});
