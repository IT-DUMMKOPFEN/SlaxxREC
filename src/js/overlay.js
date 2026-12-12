// SlaxxREC – Done by IT-DUMMKOPFEN – GPL-3.0-or-later
// Helper windows: region selection, countdown, control bar, recording overlay.
'use strict';

const TAURI = window.__TAURI__;
const invoke = (c, a) => TAURI.core.invoke(c, a);
const listen = (ev, fn) => TAURI.event.listen(ev, e => fn(e.payload));
const $ = s => document.querySelector(s);
const [mode, arg] = (location.hash.slice(1) || 'select').split(':');

const PAUSE_SVG = '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>';

function fmtTime(sec) {
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  const p = n => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

async function lang() {
  try { const s = await invoke('get_settings'); setLang(s.lang || detectLang()); } catch (_) { setLang(detectLang()); }
}

// ------------------------------------------------------------- selection
async function initSelect() {
  document.body.classList.add('select');
  await lang();
  const img = $('#shot');
  const box = $('#box');
  const size = $('#size');
  $('#helpText').textContent = t('sel.hint');
  $('#bOk').textContent = t('sel.confirm');
  $('#bCancel').textContent = t('sel.cancel');
  $('#bFull').textContent = t('sel.full');
  $('#help').style.display = 'flex';
  try {
    const buf = await invoke('get_freeze');
    const url = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' }));
    img.src = url;
    img.style.display = 'block';
  } catch (e) { console.error(e); }

  let r = null; // css rect {x,y,w,h}
  let drag = null;
  const ratio = () => (img.naturalWidth || window.innerWidth) / window.innerWidth;
  const ratioY = () => (img.naturalHeight || window.innerHeight) / window.innerHeight;

  function draw() {
    if (!r || r.w < 2 || r.h < 2) { box.style.display = 'none'; size.style.display = 'none'; return; }
    Object.assign(box.style, { display: 'block', left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    const pw = Math.round(r.w * ratio()), ph = Math.round(r.h * ratioY());
    size.textContent = `${pw} × ${ph}`;
    size.style.display = 'block';
    const sy = r.y > 30 ? r.y - 28 : r.y + r.h + 6;
    size.style.left = r.x + 'px';
    size.style.top = sy + 'px';
  }
  function finish(ok) {
    let rect = null;
    if (ok && r && r.w >= 4 && r.h >= 4) {
      const kx = ratio(), ky = ratioY();
      rect = [Math.round(r.x * kx), Math.round(r.y * ky), Math.round(r.w * kx), Math.round(r.h * ky)];
    }
    invoke('region_done', { rect });
  }
  const inside = (x, y) => r && x > r.x && y > r.y && x < r.x + r.w && y < r.y + r.h;

  document.addEventListener('mousedown', e => {
    if (e.button !== 0 || e.target.closest('#help')) return;
    if (inside(e.clientX, e.clientY)) drag = { move: true, ox: e.clientX - r.x, oy: e.clientY - r.y };
    else { drag = { move: false, sx: e.clientX, sy: e.clientY }; r = { x: e.clientX, y: e.clientY, w: 0, h: 0 }; }
  });
  document.addEventListener('mousemove', e => {
    document.body.style.cursor = inside(e.clientX, e.clientY) ? 'move' : 'crosshair';
    if (!drag) return;
    if (drag.move) {
      r.x = Math.max(0, Math.min(window.innerWidth - r.w, e.clientX - drag.ox));
      r.y = Math.max(0, Math.min(window.innerHeight - r.h, e.clientY - drag.oy));
    } else {
      const x = Math.max(0, Math.min(window.innerWidth, e.clientX));
      const y = Math.max(0, Math.min(window.innerHeight, e.clientY));
      r = { x: Math.min(drag.sx, x), y: Math.min(drag.sy, y), w: Math.abs(x - drag.sx), h: Math.abs(y - drag.sy) };
    }
    draw();
  });
  document.addEventListener('mouseup', () => { drag = null; });
  document.addEventListener('dblclick', e => { if (!e.target.closest('#help')) finish(true); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') finish(false);
    if (e.key === 'Enter') finish(true);
  });
  $('#bOk').onclick = () => finish(true);
  $('#bCancel').onclick = () => finish(false);
  $('#bFull').onclick = () => { r = { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight }; finish(true); };
  window.focus();
}

// ------------------------------------------------------------- countdown
function initCount() {
  document.body.classList.add('count');
  const el = $('#count');
  el.style.display = 'flex';
  let n = Number(arg) || 3;
  const show = () => {
    el.textContent = n;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  };
  show();
  const iv = setInterval(() => { n -= 1; if (n <= 0) { clearInterval(iv); el.style.display = 'none'; return; } show(); }, 1000);
}

// ------------------------------------------------------------ control bar
async function initBar() {
  await lang();
  const bar = $('#bar');
  bar.style.display = 'flex';
  $('#bPause').innerHTML = PAUSE_SVG;
  $('#bPause').title = t('bar.pause');
  $('#bStop').title = t('bar.stop');
  $('#bShow').title = t('bar.show');
  $('#bPause').onclick = () => invoke('rec_pause');
  $('#bStop').onclick = () => invoke('rec_stop');
  $('#bShow').onclick = () => invoke('show_main_window');
  const poll = async () => {
    const st = await invoke('rec_status').catch(() => null);
    if (!st) return;
    $('#time').textContent = fmtTime(st.seconds);
    bar.classList.toggle('paused', st.paused);
    $('#bPause').innerHTML = st.paused ? PLAY_SVG : PAUSE_SVG;
  };
  poll();
  setInterval(poll, 400);
}

// ------------------------------------------------------ recording overlay
async function initRec() {
  let monW = 0, monH = 0;
  const frame = $('#frame');
  await listen('rec-frame', p => {
    monW = p.monW; monH = p.monH;
    if (p.rect) {
      const kx = window.innerWidth / monW, ky = window.innerHeight / monH;
      Object.assign(frame.style, {
        display: 'block', left: p.rect[0] * kx + 'px', top: p.rect[1] * ky + 'px',
        width: p.rect[2] * kx + 'px', height: p.rect[3] * ky + 'px',
      });
    }
  });
  await listen('click', p => {
    const kx = monW ? window.innerWidth / monW : 1 / (window.devicePixelRatio || 1);
    const ky = monH ? window.innerHeight / monH : 1 / (window.devicePixelRatio || 1);
    const d = document.createElement('div');
    d.className = 'ripple' + (p.right ? ' right' : '');
    d.style.left = p.x * kx + 'px';
    d.style.top = p.y * ky + 'px';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 650);
  });
}

if (mode === 'select') initSelect();
else if (mode === 'count') initCount();
else if (mode === 'bar') initBar();
else if (mode === 'rec') initRec();
