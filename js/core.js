'use strict';
// ---------- Core: random, screen, font, input, windows, menus, timing ----------
const H = 224;                 // logical height is fixed; width stretches from 256 to 400
let W = 256, OX = 0;           // OX centres the 256px interface on wide screens
const cv = document.getElementById('c'), g = cv.getContext('2d');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function mkRng(seed) { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.i = n => Math.floor(f() * n); f.pick = l => l[f.i(l.length)]; return f; }
const rnd = mkRng(Date.now());
const hash = (x, y, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, y, s = 0) { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v); }
const fbm = (x, y, s, o = 4) => { let t = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { t += a * noise(x, y, s + i); n += a; x *= 2; y *= 2; a *= .5; } return t / n; };
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function fit() {
  const st = document.getElementById('stage'), d = window.devicePixelRatio || 1, aw = st.clientWidth * d, ah = st.clientHeight * d;
  // fill the height, then widen the view to reach the sides (up to 400, the width of the backdrops)
  const s = Math.max(1, Math.min(ah / H, aw / 256)); W = clamp(Math.round(aw / s / 2) * 2, 256, 400); OX = (W - 256) / 2;
  if (cv.width !== W) cv.width = W;
  const cw = Math.abs(W * s - aw) < 2 * s ? aw : W * s, ch = H * s; // close enough: meet the edge exactly
  cv.style.width = cw / d + 'px'; cv.style.height = ch / d + 'px'; if (window.V3) V3.size(cw / d, ch / d);
}
addEventListener('resize', fit);

// ---- 5x7 pixel font ----
const FONT = '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0005030000 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0050300000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402'.split(' ').map(s => [0, 2, 4, 6, 8].map(i => parseInt(s.substr(i, 2), 16)));
const GL = FONT.map((c, i) => { if (!i) return { x: 0, w: 3 }; let a = 0, b = 4; if (i < 16 || i > 25) { while (!c[a]) a++; while (!c[b]) b--; } return { x: a, w: b - a + 1 }; });
const atlas = {};
function getAtlas(col) {
  if (atlas[col]) return atlas[col];
  const c = mkCanvas(95 * 6, 8), k = c.getContext('2d'); k.fillStyle = col;
  FONT.forEach((f, i) => f.forEach((b, x) => { for (let y = 0; y < 8; y++) if (b >> y & 1) k.fillRect(i * 6 + x, y, 1, 1); }));
  return atlas[col] = c;
}
const tw = s => { let w = 0; s = String(s); for (let i = 0; i < s.length; i++) w += (GL[s.charCodeAt(i) - 32] || GL[0]).w + 1; return w - 1; };
function text(s, x, y, col = '#fff', al = 0, sh = '#14102e') {
  s = String(s); x = Math.round(x - (al === 1 ? tw(s) / 2 : al === 2 ? tw(s) : 0)); y = Math.round(y);
  const A = getAtlas(col), S = sh && getAtlas(sh);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i) - 32, q = GL[c] || GL[0];
    if (c > 0 && c < 95) { if (S) { g.drawImage(S, c * 6 + q.x, 0, q.w, 8, x + 1, y + 1, q.w, 8); } g.drawImage(A, c * 6 + q.x, 0, q.w, 8, x, y, q.w, 8); }
    x += q.w + 1;
  }
}
function outlined(s, x, y, col, al = 1, o = '#14102e') { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) text(s, x + a, y + b, o, al, null); text(s, x, y, col, al, null); }
function wrap(s, w) { const out = []; for (const p of s.split('\n')) { let l = ''; for (const word of p.split(' ')) { const n = l ? l + ' ' + word : word; if (tw(n) > w) { out.push(l); l = word; } else l = n; } out.push(l); } return out; }

// ---- windows ----
const C = { w: '#ffffff', dim: '#8a86b8', gold: '#ffd75e', red: '#ff7a7a', grn: '#8df08a', blu: '#8fd0ff', ylw: '#ffef9a' };
let winHue = 0; const WIN = [['#4a56c8', '#141452'], ['#3f8a6a', '#0b2f2c'], ['#a0466e', '#32102e'], ['#6d6d80', '#1c1c2a']];
function win(x, y, w, h) {
  x |= 0; y |= 0; const [a, b] = WIN[winHue].map(c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)));
  const n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1), y0 = 2 + Math.floor((h - 4) * i / n), y1 = 2 + Math.floor((h - 4) * (i + 1) / n); g.fillStyle = `rgb(${a.map((v, k) => lerp(v, b[k], t) | 0)})`; g.fillRect(x + 2, y + y0, w - 4, y1 - y0); }
  g.fillStyle = '#0c0a20'; g.fillRect(x + 2, y, w - 4, 1); g.fillRect(x + 2, y + h - 1, w - 4, 1); g.fillRect(x, y + 2, 1, h - 4); g.fillRect(x + w - 1, y + 2, 1, h - 4);
  g.fillStyle = '#fff'; g.fillRect(x + 2, y + 1, w - 4, 2); g.fillRect(x + 1, y + 2, 2, h - 4);
  g.fillStyle = '#b4b8dc'; g.fillRect(x + 2, y + h - 3, w - 4, 2); g.fillRect(x + w - 3, y + 2, 2, h - 4);
  g.fillStyle = '#5a5c8c'; g.fillRect(x + 3, y + 3, w - 6, 1); g.fillRect(x + 3, y + 3, 1, h - 6);
}
function bar(x, y, w, v, c, h = 3) { g.fillStyle = '#0c0a20'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, Math.ceil(clamp(v, 0, 1) * w), h - 1); g.fillStyle = '#0006'; g.fillRect(x, y + h - 2, Math.ceil(clamp(v, 0, 1) * w), 1); }

// ---- time ----
let now = 0, SPEED = 1; const timers = [];
const wait = ms => new Promise(r => timers.push({ t: ms, r }));
const tween = (ms, f) => new Promise(r => timers.push({ t: ms, d: ms, f, r }));
function tick(dt) { now += dt; for (let i = timers.length - 1; i >= 0; i--) { const q = timers[i]; q.t -= dt; if (q.f) q.f(clamp(1 - q.t / q.d, 0, 1)); if (q.t <= 0) { timers.splice(i, 1); q.r(); } } }
let fadeA = 0, fadeC = '#080614';
const fadeOut = (ms = 260) => tween(ms, t => fadeA = t), fadeIn = (ms = 260) => tween(ms, t => fadeA = 1 - t);

// ---- input: keyboard, gamepad, touch, mouse ----
const ACTS = ['up', 'down', 'left', 'right', 'ok', 'cancel', 'menu', 'map', 'run'];
const DEF_BIND = () => ({
  key: { up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], ok: ['KeyZ', 'Enter', 'Space'], cancel: ['KeyX', 'Backspace', 'Escape'], menu: ['KeyC', 'Tab'], map: ['KeyM'], run: ['ShiftLeft', 'ShiftRight'] },
  pad: { up: [12], down: [13], left: [14], right: [15], ok: [0], cancel: [1], menu: [3, 9], map: [2, 8], run: [5, 7] }
});
const SET = { bind: DEF_BIND(), mus: 7, sfx: 7, run: false, win: 0, rumble: true, txt: 1, view: 3 };
try { const s = JSON.parse(localStorage.getItem('barrowmark.settings') || 'null'); if (s) { Object.assign(SET, s); if (!s.v && matchMedia('(pointer:coarse)').matches) SET.run = false; } SET.v = 2; } catch (e) { }
const saveSet = () => { try { localStorage.setItem('barrowmark.settings', JSON.stringify(SET)); } catch (e) { } };
winHue = SET.win;
const held = {}, rep = {}; let device = 'key', padName = '', capture = null, typing = null; // typing: receives letters while a name is being entered
const src = { key: {}, pad: {}, touch: {} };
// free-angle walking input: unit vectors from the pad stick and touch pad, and a held pointer in screen pixels
const stick = { pad: null, touch: null, aim: null };
const UI = []; let sceneKey = null;
function press(a) { const top = UI[UI.length - 1]; if (top) top.key && top.key(a); else if (sceneKey) sceneKey(a); }
function setSrc(k, a, v) { if (!!src[k][a] === v) return; src[k][a] = v; const h = !!(src.key[a] || src.pad[a] || src.touch[a]); if (h && !held[a]) { held[a] = true; rep[a] = 320; if (typeof audioStart === 'function') audioStart(); press(a); } else if (!h) held[a] = false; }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (capture && capture.dev === 'key') { e.preventDefault(); if (!e.repeat) capture.fn(e.code); return; }
  if (typing && typing(e.key)) { e.preventDefault(); device = 'key'; return; }
  for (const a of ACTS) if (SET.bind.key[a].includes(e.code)) { e.preventDefault(); device = 'key'; if (!e.repeat) setSrc('key', a, true); }
});
addEventListener('keyup', e => { for (const a of ACTS) if (SET.bind.key[a].includes(e.code)) setSrc('key', a, false); });
addEventListener('blur', () => { for (const a of ACTS) for (const k in src) { src[k][a] = false; held[a] = false; } stick.touch = stick.aim = stick.pad = null; });
let padErr = false, capWas = null;
const hideTouch = () => { if (document.body.classList.contains('touch')) { document.body.classList.remove('touch'); fit(); } };
function pollPad() {
  if (padErr) return; let ps; try { ps = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { padErr = true; return; }
  let p = null; for (const q of ps) if (q && q.connected && (!p || q.mapping === 'standard')) p = q;
  if (!p) { if (padName) { padName = ''; stick.pad = null; for (const a of ACTS) setSrc('pad', a, false); } return; }
  padName = p.id.replace(/\(.*/, '').trim() || 'Controller';
  const b = p.buttons.map(x => x.pressed || x.value > .5);
  if (capture && capture.dev === 'pad') { const i = b.findIndex((v, i) => v && !(capWas && capWas[i])); capWas = b; if (i >= 0) { capWas = null; capture.fn(i); } return; }
  capWas = b;
  const [ax = 0, ay = 0] = p.axes, st = { left: ax < -.5, right: ax > .5, up: ay < -.5, down: ay > .5 };
  const al = Math.hypot(ax, ay); stick.pad = al > .3 ? [ax / al, ay / al] : null; if (stick.pad) device = 'pad';
  if (Math.abs(ax) > Math.abs(ay)) st.up = st.down = false; else st.left = st.right = false;
  if (p.mapping !== 'standard' && p.axes.length > 9) { const h = p.axes[9]; if (h <= 1) { const d = Math.round((h + 1) * 3.5); if ([7, 0, 1].includes(d)) st.up = true; if ([1, 2, 3].includes(d)) st.right = true; if ([3, 4, 5].includes(d)) st.down = true; if ([5, 6, 7].includes(d)) st.left = true; } }
  if (st.up || st.down || st.left || st.right || b.some(v => v)) hideTouch(); // a controller is in use: give its space back to the picture
  for (const a of ACTS) { const v = !!(st[a] || SET.bind.pad[a].some(i => b[i])); if (v) device = 'pad'; setSrc('pad', a, v); }
}
function rumble(ms = 120, s = .5) { if (!SET.rumble || device !== 'pad') return; try { for (const p of navigator.getGamepads()) if (p && p.vibrationActuator) p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s }).catch(() => { }); } catch (e) { } }
function repeatKeys(dt) { for (const a of ['up', 'down', 'left', 'right']) if (held[a] && UI.length) { rep[a] -= dt; if (rep[a] <= 0) { rep[a] = 85; press(a); } } }
const PADN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right', 'Home'];
const keyN = k => k.replace(/^Key|^Digit|^Arrow/, '').replace('ShiftLeft', 'Shift').replace('Escape', 'Esc');
const btn = a => device === 'touch' ? { ok: 'A', cancel: 'B', menu: 'Menu', map: 'Map', run: 'Run' }[a] : device === 'pad' ? PADN[SET.bind.pad[a][0]] || '#' + SET.bind.pad[a][0] : keyN(SET.bind.key[a][0]);
// touch controls
{
  const cross = document.getElementById('cross'), knob = cross.querySelector('b'), dirs = ['up', 'down', 'left', 'right'];
  const mv = e => { e.preventDefault(); device = 'touch'; const r = cross.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const l = Math.hypot(x, y), q = Math.min(1, 46 / (l || 1)); stick.touch = l > 14 ? [x / l, y / l] : null; knob.style.transform = `translate(${x * q}px,${y * q}px)`; let d = null; if (l > 14) d = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down'); for (const a of dirs) if (a !== d) setSrc('touch', a, false); if (d) setSrc('touch', d, true); };
  let on = false; const up = () => { on = false; stick.touch = null; knob.style.transform = ''; for (const a of dirs) setSrc('touch', a, false); };
  cross.addEventListener('pointerdown', e => { on = true; try { cross.setPointerCapture(e.pointerId); } catch (x) { } mv(e); }); cross.addEventListener('pointermove', e => on && mv(e)); for (const n of ['pointerup', 'pointercancel']) cross.addEventListener(n, up);
  for (const b of document.querySelectorAll('#pad button')) { const s = v => e => { e.preventDefault(); device = 'touch'; b.classList.toggle('on', v); setSrc('touch', b.dataset.a, v); }; b.addEventListener('pointerdown', s(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, s(false)); }
  const showTouch = () => { if (!padName && !document.body.classList.contains('touch')) { document.body.classList.add('touch'); fit(); } };
  if (matchMedia('(pointer:coarse)').matches) { document.body.classList.add('touch'); device = 'touch'; }
  addEventListener('touchstart', showTouch, { passive: true });
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.focus({ preventScroll: true }); if (typeof audioStart === 'function') audioStart();
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, top = UI[UI.length - 1];
    if (e.button === 2) return press('cancel');
    if (top) top.tap ? top.tap(x, y) : press('ok'); else { stick.aim = { x, y, t: performance.now(), id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } }
  });
  // on the field: a quick tap is OK, holding walks towards the pointer
  cv.addEventListener('pointermove', e => { const a = stick.aim; if (!a || a.id !== e.pointerId) return; const r = cv.getBoundingClientRect(); a.x = (e.clientX - r.left) * W / r.width; a.y = (e.clientY - r.top) * H / r.height; });
  cv.addEventListener('pointerup', e => { const a = stick.aim; if (!a || a.id !== e.pointerId) return; stick.aim = null; if (performance.now() - a.t < 180 && !UI.length) press('ok'); }); cv.addEventListener('pointercancel', () => { stick.aim = null; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
}

// ---- menus ----
const popUI = o => { const i = UI.indexOf(o); if (i >= 0) UI.splice(i, 1); };
let sfx = () => { };
class Menu {
  constructor(o) { Object.assign(this, { x: 0, y: 0, w: 80, cols: 1, lh: 12, sel: 0, items: [], pad: 7 }, o); this.top = 0; this.rows = o.rows || Math.ceil(this.items.length / this.cols); this.h = o.h || this.rows * this.lh + 10 + (this.title ? 12 : 0); UI.push(this); this.fix(); }
  fix() { this.sel = clamp(this.sel, 0, Math.max(0, this.items.length - 1)); const r = Math.floor(this.sel / this.cols); if (r < this.top) this.top = r; if (r >= this.top + this.rows) this.top = r - this.rows + 1; this.top = Math.max(0, Math.min(this.top, Math.ceil(this.items.length / this.cols) - this.rows)); this.onSel && this.items.length && this.onSel(this.sel, this.items[this.sel]); }
  pick() { popUI(this); UI.push(this); return new Promise(r => this.res = r); }
  close() { popUI(this); }
  done(v) { const r = this.res; this.res = null; r && r(v); }
  key(a) {
    if (!this.res) return; const n = this.items.length, c = this.cols, s = this.sel; let t = s;
    if (a === 'up') t = s - c < 0 ? (c === 1 ? n - 1 : s) : s - c;
    if (a === 'down') t = s + c >= n ? (c === 1 ? 0 : s) : s + c;
    if (a === 'left') { if (this.side) return this.side(-1); t = c > 1 ? Math.max(0, s - 1) : Math.max(0, s - this.rows); }
    if (a === 'right') { if (this.side) return this.side(1); t = c > 1 ? Math.min(n - 1, s + 1) : Math.min(n - 1, s + this.rows); }
    if (t !== s && n) { this.sel = t; sfx('cur'); this.fix(); }
    if (a === 'ok' && n) { if (this.items[this.sel].off) sfx('no'); else { sfx('ok'); this.done(this.sel); } }
    if (a === 'cancel' && !this.must) { sfx('back'); this.done(-1); }
    if (a === 'menu' && this.onMenu) this.onMenu(this.sel);
  }
  tap(x, y) { const y0 = this.y + 6 + (this.title ? 12 : 0), r = Math.floor((y - y0 + 2) / this.lh), c = Math.floor((x - OX - this.x) / (this.w / this.cols)); if (x - OX < this.x || x - OX > this.x + this.w || y < this.y || y > this.y + this.h) return this.key('cancel'); if (r < 0) return; const i = (r + this.top) * this.cols + c; if (r < this.rows && i < this.items.length && i >= 0) { this.sel = i; this.fix(); this.key('ok'); } }
  draw() {
    g.save(); g.translate(OX, 0); if (!this.noBox) win(this.x, this.y, this.w, this.h);
    let y0 = this.y + 6; if (this.title) { text(this.title, this.x + this.pad, y0, C.gold); y0 += 12; }
    const cw = (this.w - 6) / this.cols; const act = !!this.res && UI[UI.length - 1] === this;
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const i = (r + this.top) * this.cols + c, it = this.items[i]; if (!it) continue; const x = this.x + this.pad + 9 + c * cw, y = y0 + r * this.lh;
      const col = it.off ? C.dim : it.c || C.w; let tx = x; if (it.ic) { icon(it.ic, tx, y - 1); tx += 11; } text(it.t, tx, y, col); if (it.r != null) text(it.r, this.x + (c + 1) * cw - 3 - (this.rows * this.cols < this.items.length ? 8 : 0), y, it.rc || col, 2);
      if (it.star && i !== this.sel) text('*', x - 7, y, it.star);
      if (i === this.sel) hand(x - 17 + (act && now % 500 < 250 ? 1 : 0), y, !act);
    }
    if (this.top > 0) text('^', this.x + this.w - 11, this.y + 5, C.gold); if ((this.top + this.rows) * this.cols < this.items.length) text('v', this.x + this.w - 11, this.y + this.h - 12, C.gold);
    g.restore();
  }
}
// dialogue
function say(s, name) {
  return new Promise(res => {
    const lines = wrap(s, 222); let p = 0, n = 0; const o = {
      get page() { return lines.slice(p, p + 3); },
      upd(dt) { n += dt * [.03, .06, 9][SET.txt]; },
      key(a) { if (a !== 'ok' && a !== 'cancel') return; const len = this.page.join('').length; if (n < len) n = len; else { p += 3; n = 0; sfx('cur'); if (p >= lines.length) { popUI(o); res(); } } },
      tap() { this.key('ok'); },
      draw() { g.save(); g.translate(OX, 0); const y = 164; if (name) { win(6, y - 15, tw(name) + 16, 19); } win(4, y, 248, 54); if (name) text(name, 14, y - 9, C.gold); let k = n | 0; this.page.forEach((l, i) => { text(l.slice(0, Math.max(0, k)), 16, y + 9 + i * 13); k -= l.length; }); if (k >= 0 && now % 600 < 400) text('v', 238, y + 41, C.gold); g.restore(); }
    }; UI.push(o);
  });
}
async function ask(s, opts, name, must) { if (s) await say(s, name); const w = Math.max(...opts.map(o => tw(o.t || o))) + 34; const m = new Menu({ x: 252 - w, y: 158 - opts.length * 12, w, items: opts.map(o => o.t ? o : { t: o }), must }); const r = await m.pick(); m.close(); return r; }
// passive panel that stays under a menu
function panel(draw) { const o = { draw() { g.save(); g.translate(OX, 0); draw(); g.restore(); }, close() { popUI(o); } }; UI.push(o); return o; }
// toasts and place banners
const toasts = []; let banner = null;
const toast = (s, c = C.w) => { toasts.push({ s, c, t: 2800 }); if (toasts.length > 4) toasts.shift(); };
function showBanner(a, b, c = C.gold) { banner = { a, b, c, t: 3200, d: 3200 }; }
function drawToasts(dt) {
  toasts.forEach((q, i) => { q.t -= dt; const w = tw(q.s) + 12, x = 4 - Math.max(0, 200 - q.t) - Math.max(0, q.t - 2700), y = 20 + i * 14; g.fillStyle = '#120e2ed0'; g.fillRect(x, y, w, 12); g.fillStyle = q.c; g.fillRect(x, y, 2, 12); text(q.s, x + 6, y + 2, q.c); });
  while (toasts[0] && toasts[0].t <= 0) toasts.shift();
  if (banner) { banner.t -= dt; const e = banner.d - banner.t, a = clamp(Math.min(e, banner.t) / 400, 0, 1); g.globalAlpha = a; const w = Math.max(tw(banner.a), tw(banner.b) , 90) + 30, x = (W - w) / 2; g.fillStyle = '#120e2ec8'; g.fillRect(x, 40, w, 32); g.fillStyle = banner.c; const l = w * a; g.fillRect((W - l) / 2, 40, l, 1); g.fillRect((W - l) / 2, 71, l, 1); text(banner.a, W / 2, 46, C.w, 1); text(banner.b, W / 2, 59, banner.c, 1); g.globalAlpha = 1; if (banner.t <= 0) banner = null; }
}
