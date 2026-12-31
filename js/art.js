'use strict';
// ---------- Art: a small sculpting kit that shades, dithers and outlines pixel sprites ----------
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
function hsl(h, s, l) { h = ((h % 360) + 360) % 360; const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
// five-step colour ramp: shadows drift to violet, lights drift to yellow
function R(h, s, l) { return [.3, .55, .82, 1.1, 1.42].map((m, i) => { const to = i < 2 ? 262 : 55, k = [.3, .15, 0, .1, .2][i]; let d = ((to - h + 540) % 360) - 180; return hsl(h + d * k, s * [.9, 1, 1, .95, .85][i], Math.min(.95, l * m)); }); }
const SNOW = [[104, 124, 176], [142, 168, 212], [186, 208, 236], [220, 234, 250], [246, 251, 255]];
const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const hex = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16));
class Sc {
  constructor(w, h, s = 1) { this.s = s; this.w = Math.ceil(w * s) + 2; this.h = Math.ceil(h * s) + 2; this.d = new Array(this.w * this.h).fill(null); }
  put(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  shade(x, y, R, v) { this.put(x, y, R[clamp(Math.floor(v * 5 + bay(x, y) * .7), 0, 4)]); }
  blob(cx, cy, rx, ry, R, o = {}) {
    const s = this.s; cx = cx * s + 1; cy = cy * s + 1; rx *= s; ry *= s; const m = Math.max(rx, ry), ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), ed = 1 - 1.7 / Math.min(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const X = x + .5 - cx, Y = y + .5 - cy, u = (X * ca + Y * sa) / rx, v = (-X * sa + Y * ca) / ry, d = u * u + v * v; if (d > 1) continue; if (o.top && Y > 0) continue;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d); let L = .2 + .82 * Math.max(0, -.5 * nx - .62 * ny + .6 * nz) + (o.k || 0);
      if (o.tex) L += (hash(x / o.tex | 0, y / o.tex | 0, 7) - .5) * .3; if (nx + ny > .35 && Math.sqrt(d) > ed) L = 0; this.shade(x, y, R, L);
    } return this;
  }
  limb(x1, y1, r1, x2, y2, r2, R, k = 0) {
    const s = this.s; x1 = x1 * s + 1; y1 = y1 * s + 1; x2 = x2 * s + 1; y2 = y2 * s + 1; r1 = Math.max(.6, r1 * s); r2 = Math.max(.6, r2 * s); const m = Math.max(r1, r2), dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y1, y2) - m); y <= Math.max(y1, y2) + m; y++) for (let x = Math.floor(Math.min(x1, x2) - m); x <= Math.max(x1, x2) + m; x++) {
      const t = clamp(((x + .5 - x1) * dx + (y + .5 - y1) * dy) / L2, 0, 1), r = lerp(r1, r2, t), X = (x + .5 - x1 - dx * t) / r, Y = (y + .5 - y1 - dy * t) / r, d = X * X + Y * Y; if (d > 1) continue;
      let L = .2 + .82 * Math.max(0, -.5 * X - .62 * Y + .6 * Math.sqrt(1 - d)) + k; if (r > 2 && X + Y > .3 && d > .62) L = 0; this.shade(x, y, R, L);
    } return this;
  }
  poly(p, R, a = .8, b = .25, ang = .9) {
    const s = this.s; p = p.map(q => [q[0] * s + 1, q[1] * s + 1]); const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), ca = Math.cos(ang), sa = Math.sin(ang);
    const pr = p.map(q => q[0] * ca + q[1] * sa), lo = Math.min(...pr), hi = Math.max(...pr);
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let c = false; const X = x + .5, Y = y + .5; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) c = !c; } if (c) this.shade(x, y, R, lerp(a, b, (X * ca + Y * sa - lo) / (hi - lo || 1))); }
    return this;
  }
  dot(x, y, c, r = 1) { const s = this.s; x = x * s + 1; y = y * s + 1; r = Math.max(.7, r * s); for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if ((i + .5 - x) ** 2 + (j + .5 - y) ** 2 <= r * r) this.put(i, j, c); return this; }
  line(x1, y1, x2, y2, c, r = .6) { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * this.s) + 1; for (let i = 0; i <= n; i++) this.dot(lerp(x1, x2, i / n), lerp(y1, y2, i / n), c, r); return this; }
  done(out = [18, 12, 32]) {
    const c = mkCanvas(this.w, this.h), k = c.getContext('2d'), im = k.createImageData(this.w, this.h), { w, h, d } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let q = d[i]; if (!q && out && ((x && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y && d[i - w]) || (y < h - 1 && d[i + w]))) q = out; if (q) { im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; } }
    k.putImageData(im, 0, 0); return c;
  }
}
const WHT = [250, 250, 255], BLK = [16, 10, 26], BONE = R(45, .32, .72), STEEL = R(220, .14, .6), GOLD = R(44, .8, .52), WOOD = R(26, .45, .36);

// ---------- Heroes: hand-plotted 16x24 templates, recoloured per person and job ----------
const T_F = `................
.....oooooo.....
....ohhhhhho....
...ohhHHhhhho...
..ohhHHhhhhhio..
..ohhhhhhhhhio..
..ohhhhhhhhiio..
..ohhsshhsshio..
..ohsssssssSio..
..oSsesssesSSo..
..oosesssesSoo..
...osssssssSo...
....osssSSSo....
....oottttoo....
...occcttcCCo...
..occcccccCCCo..
..oscccccCCCSo..
..oSottttTToSo..
...oocccCCCoo...
....occcCCCo....
....opppPPPo....
....oppooPPo....
....obbooBBo....
....oooooooo....`;
const T_B = T_F.split('\n').map((l, i) => ({ 7: '..ohhhhhhhhiio..', 8: '..ohhhhhhhhiio..', 9: '..oohhhhhhiioo..', 10: '...ohhhhhhiio...', 11: '...oohhhhiioo...', 12: '....oohiiioo....', 13: '....oocccCoo....', 14: '...occcccCCCo...' }[i] || l)).join('\n');
const T_S = `................
.....oooooo.....
...oohhhhhhoo...
..ohhHHhhhhhio..
..ohHHhhhhhhio..
..ohhhhhhhhhiio.
..osshhhhhhhiio.
..ossssshshhiio.
..ossessshhhiio.
..oSsesssShhio..
..oosssssShiio..
...osssssSioo...
....ossSSSoo....
.....otttTo.....
....occccCCo....
....occccCCo....
....occsscCo....
....occsSCCo....
....ottttTTo....
....occccCCo....
....opppPPPo....
.....oppPPo.....
....obbbBBo.....
....ooooooo.....`;
// three-quarter views, both turned to the left; the right-hand ones are mirrored
const T_DL = `................
.....oooooo.....
....ohhhhhhoo...
...ohhHHhhhhho..
..ohhHHhhhhhhio.
..ohhhhhhhhhhio.
..ohhhhhhhhhiio.
..ohsshhsshhiio.
..osssssssShiio.
..osessessShhio.
..osessessShiio.
..oossssssSiio..
...oosssSSSoo...
....oottttoo....
...occttcCCCo...
..occcccccCCCo..
..oscccccCCCso..
..osottttTToSo..
...oooccCCCoo...
....occcCCCo....
....opppPPPo....
....oppoPPPo....
...obboobBBo....
...ooooooooo....`;
const T_UL = T_DL.split('\n').map((l, i) => ({ 7: '..ohhhhhhhhhiio.', 8: '..oshhhhhhhhiio.', 9: '..osshhhhhhhiio.', 10: '..oSshhhhhhiio..', 11: '...oShhhhhiioo..', 12: '....oohhiiioo...', 13: '....oocccCCo....', 14: '...occcccCCCo...' }[i] || l)).join('\n');
const LEGD = [['...oppppPPPo....', '...obbooPPPo....', '...obbo.obBo....', '...oooo.oooo....'], ['....opppPPPo....', '....oppooBBo....', '....obbo.oBBo...', '....oooo.oooo...']];
const LEGF = ['....opppPPPo....', '....oppooBBo....', '....obboooo.....', '....oooo........'], LEGS = ['...oppppPPPo....', '..oppo..oPPPo...', '..obbo...oBBo...', '..oooo...oooo...'], LEGS2 = ['...oPPPppppo....', '..oPPo..opppo...', '..oBBo...obbo...', '..oooo...oooo...'];
const mir = s => [...s].reverse().join('');
const HAT = { // overlays drawn 6px above the head: rows of 20 chars, offset x -2
  mage: { f: `.........oo.........
........oxxo........
.......oxxxyo.......
.......oxxyyo.......
......oxxxxyo.......
......oxxxxyyo......
.....oxxxxxyyo......
.....ozzzzzzzzo.....
...ooxxxxxxxyyyoo...
..oxxxxxxxxxxyyyyo..
...oooooooooooooo...`, y: -4 },
  helm: { f: `.........rrr........
........rrrrr.......
.......oooooooo.....
......oxxwxxxyyo....
.....oxxwwxxxxyyo...
....oxxwxxxxxxyyyo..
....oxxxxxxxxxyyyo..
....oyyyyyyyyyyyyo..
....oxxoooooooyyyo..`, y: -1 },
  cap: { f: `...............rr...
......oooooo.rrr....
.....oxxxxxxorr.....
....oxxwwxxxxro.....
...oxxwxxxxxxyyo....
...oxxxxxxxxyyyo....
..ooxxxxxxxyyyyoo...
..oyyyyyyyyyyyyyo...`, y: -1 },
  horn: { f: `...ow...........wo..
...oww.oooooo..wwo..
....owooxxxxooowo...
.....oxxwxxxxyyo....
....oxxwwxxxxxyyo...
....oxxxxzzxxxyyo...
....oxxxxzzxxyyyo...
....oyyozzzzoyyyo...`, y: 0 },
  crown: { f: `.........ow.........
.........oww........
.........oww........
.........oxxo.......
....oxxxxxxxxxxyo...
....ozzzzzzzzzzzo...`, y: 1 },
  fillet: { f: `....oxxxxxxxxxxyo...
....oxxxzzxxxxxyo...`, y: 5 },
  band: { f: `....oxxxxxxxxyyyoo..
....oxxxxxxxxyyyoxo.
................oxo.`, y: 5 }
};
// job outfits: c cloth, t trim, p legs, b boots, robe, hat, hood
const JOBLOOK = {
  Knight: { c: R(214, .55, .42), t: STEEL, p: R(215, .2, .42), b: STEEL, hat: 'helm', x: STEEL, r: R(355, .7, .5) },
  Brawler: { c: R(28, .85, .5), t: R(0, .7, .4), p: R(40, .35, .7), b: R(20, .5, .3), hat: 'band', x: R(0, .75, .48) },
  Thief: { c: R(160, .45, .32), t: R(45, .6, .5), p: R(30, .3, .36), b: R(24, .5, .26), hat: 'band', x: R(140, .5, .4) },
  Cleric: { c: R(40, .2, .86), t: R(355, .7, .5), p: R(40, .2, .86), b: R(20, .4, .4), robe: 1, hood: R(40, .2, .86), hat: 'fillet', x: R(355, .7, .5), z: GOLD },
  Magus: { c: R(232, .55, .4), t: R(44, .8, .5), p: R(232, .55, .4), b: R(20, .5, .3), robe: 1, hat: 'mage', x: R(42, .7, .55), z: R(232, .55, .4) },
  Ranger: { c: R(100, .45, .36), t: R(30, .5, .4), p: R(35, .3, .46), b: R(24, .5, .28), hat: 'cap', x: R(105, .5, .36), r: R(0, .75, .5) },
  Bard: { c: R(325, .5, .48), t: R(48, .8, .6), p: R(280, .3, .4), b: R(24, .5, .28), hat: 'cap', x: R(290, .5, .42), r: R(48, .85, .6) },
  Lancer: { c: R(262, .4, .42), t: R(190, .4, .6), p: R(262, .3, .34), b: R(262, .2, .5), hat: 'horn', x: R(262, .4, .46), z: R(44, .8, .52) },
  Summoner: { c: R(145, .5, .4), t: R(44, .8, .55), p: R(145, .5, .4), b: R(20, .5, .3), robe: 1, hat: 'crown', x: R(145, .5, .4), z: GOLD },
  Runeblade: { c: R(190, .6, .36), t: R(0, .7, .5), p: R(40, .25, .72), b: R(190, .3, .3), hat: 'crown', x: R(0, .65, .46), z: R(190, .7, .6) }
};
const FOLK = [{ c: R(8, .5, .45), t: R(40, .4, .7), p: R(30, .3, .4) }, { c: R(200, .4, .45), t: R(40, .3, .8), p: R(220, .3, .3) }, { c: R(90, .35, .4), t: R(45, .5, .6), p: R(28, .4, .35) }, { c: R(300, .3, .45), t: R(45, .3, .8), p: R(300, .3, .45), robe: 1 }, { c: R(48, .6, .55), t: R(10, .5, .4), p: R(48, .6, .55), robe: 1 }, { c: STEEL, t: R(5, .6, .45), p: R(220, .1, .35), hat: 'helm', x: STEEL, r: R(5, .6, .45) }, { c: R(44, .7, .46), t: STEEL, p: R(215, .15, .32), hat: 'helm', x: R(215, .1, .5), r: R(44, .9, .6) }, { c: R(272, .5, .36), t: R(46, .85, .6), p: R(272, .5, .36), robe: 1, hat: 'crown', x: R(272, .4, .3), z: R(46, .9, .62) }, { c: R(8, .7, .4), t: R(36, .9, .6), p: R(8, .7, .4), robe: 1, hood: R(8, .6, .3), hat: 'fillet', x: R(30, .9, .55), z: R(46, .95, .7) }];
const OUTL = [22, 14, 36], spriteCache = {};
function plot(k, rows, pal, ox, oy) { rows.forEach((l, y) => { for (let x = 0; x < l.length; x++) { const c = pal[l[x]]; if (c) { k.fillStyle = css(c); k.fillRect(ox + x, oy + y, 1, 1); } } }); }
// ---- worn equipment: each tier has its own metal, and named weapons have their own colours ----
const TIERC = [R(28, .2, .42), R(215, .08, .44), R(212, .16, .62), R(210, .22, .8), R(192, .6, .66), R(20, .85, .54), R(275, .4, .52), R(46, .85, .62)];
const UNIQC = { wardenblade: R(214, .65, .6), greyfang: R(80, .1, .7), ringerstaff: R(44, .8, .58), drownedharp: R(172, .55, .5), sunspear: R(38, .95, .58), glassbow: R(180, .4, .78), palecrown: R(205, .35, .84), wyrmknuckle: R(4, .75, .5), cinderking: R(12, .9, .5) };
const gearCol = id => UNIQC[id] || TIERC[IT[id].tier] || STEEL;
// armour and charms change letters in the 16x24 template before it is coloured
function dress(rows, pal, look, gear, side, back) {
  const a = gear.a && IT[gear.a], w = gear.w && IT[gear.w], sub = (y, re, f) => { if (rows[y]) rows[y] = rows[y].replace(re, f); }, up = q => q === 'c' || q === 'p' ? 'm' : 'M';
  if (a && a.tier > 0) {
    const m = TIERC[a.tier]; pal.m = m[3]; pal.M = m[2]; pal.n = m[4]; pal.t = m[3]; pal.T = m[2];
    if (a.ty === 'heavy') { for (const y of [14, 15, 16]) sub(y, /[cC]/g, up); sub(14, /m/, 'n'); sub(15, /m/, 'n'); pal.b = m[2]; pal.B = m[1]; if (look.hat === 'helm') { pal.x = m[3]; pal.y = m[2]; pal.w = m[4]; } }
    else if (a.ty === 'light') { sub(14, /[cC]/, 'm'); sub(14, /[cC](?=[^cC]*$)/, 'M'); [15, 16, 18].forEach((y, i) => { const r = rows[y], x = (side ? 6 : 5) + i * (back ? -1 : 1) + (back ? 4 : 0); if (/[cC]/.test(r[x])) rows[y] = r.slice(0, x) + 'm' + r.slice(x + 1); }); pal.b = m[2]; pal.B = m[1]; }
    else { sub(14, /[cC]/g, up); sub(22, /[pP]/g, up); sub(18, /[cC]/, 'm'); }
  }
  if (w && w.ty === 'fist' || gear.c === 'gaunt') { const m = w && w.ty === 'fist' ? gearCol(gear.w) : R(26, .5, .42); pal.g = m[3]; pal.G = m[2]; for (let y = 14; y < 20; y++) sub(y, /[sS]/g, q => q === 's' ? 'g' : 'G'); }
  if (gear.c === 'boots') { pal.b = [226, 70, 60]; pal.B = [160, 36, 44]; }
  if (gear.c === 'copper' || gear.c === 'leech') { pal.q = gear.c === 'leech' ? [226, 50, 90] : [240, 150, 70]; const last = /[sSgG](?=[^sSgG]*$)/; sub(17, last, 'q'); if (!/q/.test(rows[17])) sub(16, last, 'q'); }
  const neck = { heart: [255, 80, 110], star: [255, 236, 130], antivenom: [120, 240, 150], watchlan: [255, 196, 70], circlet: [200, 150, 255], veilember: [255, 120, 60] }[gear.c]; if (neck && !back) { pal.q = neck; const y = 14, x = side ? 5 : 7; rows[y] = rows[y].slice(0, x) + 'qq' + rows[y].slice(x + 2); }
  if (gear.c === 'moon') { pal.q = [250, 240, 170]; const x = side ? 9 : back ? 2 : 3; for (const y of [10, 11, 12]) if (rows[y][x] !== undefined) rows[y] = rows[y].slice(0, x) + 'q' + rows[y].slice(x + 1); }
}
function cloak(k, id, d) { // cloak and mantle: over the back, or peeking out behind when seen from the front
  const m = id === 'emberc' ? R(10, .8, .46) : R(210, .12, .84), back = d === 'up' || d === 'ul', side = d === 'left', px = (x, y, c) => { k.fillStyle = css(c); k.fillRect(x, y, 1, 1); };
  if (back) for (let y = 21; y < 31; y++) { const s = Math.min(2, (y - 20) >> 2), a = 8 - s, b = 15 + s; for (let x = a; x <= b; x++) px(x, y, x === a || x === b || y === 30 ? OUTL : m[x < 11 ? 3 : x === 12 && y > 24 ? 1 : 2]); }
  else { k.globalCompositeOperation = 'destination-over'; for (let y = 21; y < 31; y++) { const s = (y - 20) >> 2; if (side) for (let x = 14; x <= 17 + s; x++) px(x, y, x === 17 + s || y === 30 ? OUTL : m[x > 16 ? 1 : 2]); else for (let x = 5 - s + 1; x <= 18 + s - 1; x++) px(x, y, x === 6 - s || x === 17 + s || y === 30 ? OUTL : m[x < 12 ? 2 : 1]); } k.globalCompositeOperation = 'source-over'; }
  if (id === 'frostc') for (let x = side ? 9 : 7; x <= 16; x++) if (x % 3) px(x, 21 + (x & 1), m[4]);
}
function carry(k, id, d, f, skin) { // the weapon in hand, drawn for the left-facing and straight views
  const w = IT[id], m = gearCol(id), pts = [], back = d === 'up' || d === 'ul', side = d === 'left', fx = x => back ? 23 - x : x, dy = f === 1 ? -1 : 0, put = (x, y, c) => pts.push([fx(Math.round(x)), Math.round(y) + dy, c]);
  if (!w || w.ty === 'fist') return; const hx = side ? 11 : 6, hy = side ? 25 : 24, vx = side ? -.8 : -.5, vy = side ? -.6 : -.87, at = (i, c, o = 0) => put(hx + vx * i - vy * o, hy + vy * i + vx * o, c);
  if (w.ty === 'sword' || w.ty === 'dagger') { const L = w.ty === 'sword' ? 11 : 6; for (let i = 0; i <= L; i++) { at(i, i < 2 ? WOOD[2] : m[4]); if (i > 2 && i < L) put(hx + vx * i + 1, hy + vy * i, m[2]); } for (const o of [-1.6, 1.6]) at(2, GOLD[3], o); if (w.ty === 'sword') at(2, GOLD[3]); }
  else if (w.ty === 'rod') { for (let i = 0; i < 8; i++) at(i, WOOD[3]); for (const [a, b, c] of [[0, 0, 4], [1, 0, 3], [0, 1, 3], [1, 1, 2]]) put(hx + vx * 9 + a - .5, hy + vy * 9 + b - .5, m[c]); }
  else if (w.ty === 'staff' || w.ty === 'spear') { const x = side ? 5 : 4; for (let y = 6; y < 31; y++) put(x, y, WOOD[y & 1 ? 3 : 2]); if (w.ty === 'spear') { for (const [a, b, c] of [[0, 1, 4], [0, 2, 4], [-1, 3, 4], [0, 3, 3], [1, 3, 2], [-1, 4, 4], [0, 4, 3], [1, 4, 2], [0, 5, 2], [-1, 7, 1], [1, 7, 1]]) put(x + a, b, a || b < 6 ? m[c] : m[3]); } else ['.mmm.', 'm...m', 'm.i.m', 'm...m', '.mmm.'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x + i - 2, 1 + j, c === 'i' ? [255, 255, 240] : m[i + j < 4 ? 4 : 2]))); if (side) { put(6, 24, skin[3]); put(7, 24, skin[2]); } put(x, 24, skin[3]); }
  else if (w.ty === 'bow') { const x = side ? 7 : 5; for (let j = -8; j <= 8; j++) { put(x, 21 + j, [214, 206, 190]); put(x - 1 - 3 * (1 - (j / 8) ** 2), 21 + j, Math.abs(j) < 2 ? WOOD[1] : m[j < 0 ? 4 : 3]); } }
  else if (w.ty === 'harp') { const x = side ? 4 : 2; ['.mmm..', 'm.i.mm', 'm.i.im', 'm.i.im', 'm.i.m.', '.mim..', '..m...'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x + i, 18 + j, c === 'm' ? m[i < 3 ? 4 : 3] : [240, 236, 220]))); }
  const seen = new Set(pts.map(p => p[0] + ',' + p[1])); k.fillStyle = css(OUTL); for (const [x, y] of pts) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has((x + a) + ',' + (y + b))) k.fillRect(x + a, y + b, 1, 1); for (const [x, y, c] of pts) { k.fillStyle = css(c); k.fillRect(x, y, 1, 1); }
}
// pose: down/up/left/right + 0,1,2  |  kneel, cast, swing
function heroSprite(id, hair, skin, look, pose, gear) {
  const key = id + pose + (gear ? `|${gear.w}|${gear.a}|${gear.c}` : ''); if (spriteCache[key]) return spriteCache[key];
  const c = mkCanvas(24, 32), k = c.getContext('2d'), L = typeof look === 'string' ? JOBLOOK[look] : look, sk = skin || R(26, .6, .72), h = L.hood || hair;
  const pal = { o: OUTL, h: h[2], H: h[3], i: h[1], s: sk[3], S: sk[2], e: [40, 24, 60], c: L.c[3], C: L.c[2], t: L.t[3], T: L.t[2], p: L.robe ? L.c[3] : L.p[2], P: L.robe ? L.c[1] : L.p[1], b: (L.b || WOOD)[2], B: (L.b || WOOD)[1] };
  if (L.x) { pal.x = L.x[3]; pal.y = L.x[2]; pal.w = L.x[4]; } if (L.r) pal.r = L.r[3]; if (L.z) pal.z = L.z[3];
  let d = pose.replace(/\d/, ''), f = +(pose.match(/\d/) || [0])[0]; if (d === 'kneel' || d === 'swing') f = d === 'swing' ? 1 : 0;
  const side = d === 'left' || d === 'right' || d === 'kneel' || d === 'swing', back = d === 'up', diag = /^[du][lr]$/.test(d);
  let rows = (side ? T_S : back ? T_B : diag ? (d[0] === 'd' ? T_DL : T_UL) : T_F).split('\n');
  if (f && !(L.robe && !side)) { const g2 = side ? LEGS : LEGF; for (let i = 0; i < 4; i++) rows[20 + i] = diag ? LEGD[f - 1][i] : f === 2 && !side ? mir(g2[i]).replace(/B/g, 'b') : (f === 2 ? LEGS2[i] : g2[i]); }
  else if (f && L.robe) { rows[22] = f === 1 ? '....obboPPPo....' : '....oppPoBBo....'; rows[21] = '....opppPPPo....'; }
  else if (L.robe) { rows[21] = side ? '....opppPPPo....' : '...oppppPPPPo...'; rows[22] = side ? '...oppppPPPPo...' : '...oppppPPPPo...'; rows[23] = side ? '...oooooooooo...' : '...oooooooooo...'; }
  if (d === 'cast') { rows[13] = '..sooottttooos..'; rows[14] = '..ocoocttcooCo..'; rows[15] = '..occccccccCCo..'; rows[16] = '...occcccCCCo...'; rows[17] = '....ottttTTo....'; }
  if (d === 'swing') { rows[14] = '.osoccccCCo.....'; rows[15] = '.ossccccCCo.....'; rows[16] = '..oocccccCo.....'; rows[17] = '....occcCCo.....'; }
  if (gear) dress(rows, pal, L, gear, side, back || d === 'ul' || d === 'ur');
  let oy = 8; if (d === 'kneel') { rows.splice(18, 3); rows[3] && (oy = 11); }
  if (f === 1 && !side && !back) oy = 8;
  plot(k, rows, pal, 4, oy);
  if (L.hat) { const q = HAT[L.hat], r = q.f.split('\n').map(l => l.padEnd(20, '.')); plot(k, r, pal, 2 + (side ? -.0 : 0), oy + q.y - (L.hat === 'mage' ? 2 : 0)); }
  if (gear) { const v = { right: 'left', dr: 'dl', ur: 'ul' }[d] || d; if (['down', 'up', 'left', 'dl', 'ul'].includes(v)) { if (gear.c === 'emberc' || gear.c === 'frostc') cloak(k, gear.c, v); if (gear.w) carry(k, gear.w, v, f, sk); } }
  if (d === 'right' || d === 'dr' || d === 'ur') { const m = mkCanvas(24, 32), n = m.getContext('2d'); n.translate(24, 0); n.scale(-1, 1); n.drawImage(c, 0, 0); return spriteCache[key] = m; }
  return spriteCache[key] = c;
}
const HAIR = { Wren: R(18, .65, .42), Bram: R(42, .7, .55), Sorrel: R(285, .4, .48), Odo: R(200, .25, .32) }, SKIN = { Wren: R(26, .6, .72), Bram: R(24, .5, .66), Sorrel: R(24, .5, .5), Odo: R(28, .55, .7) };
const kid = c => c.id || c.n; // who somebody is, whatever the player has named them
const hero = (c, pose, bare) => heroSprite(kid(c) + c.job, HAIR[kid(c)], SKIN[kid(c)], c.job, pose, { w: bare && c.w && IT[c.w].ty !== 'fist' ? null : c.w, a: c.a, c: c.c });
const folkSprite = (i, pose) => heroSprite('folk' + i, R([20, 45, 0, 210, 30, 60][i % 6], [.5, .6, 0, .1, .4, .2][i % 6], [.3, .55, .75, .25, .4, .5][i % 6]), R(26, .5, [.72, .55, .66][i % 3]), FOLK[i % FOLK.length], pose);

// ---------- Monsters: painters on a 48-unit stage, all facing right ----------
const eye = (s, x, y, c = [255, 80, 60], r = 1.3) => { s.dot(x, y, BLK, r + .7); s.dot(x, y, c, r); s.dot(x - .4, y - .4, WHT, .5); };
const MONART = {
  slime(s, [a, b]) { s.blob(24, 36, 19, 11, a).blob(24, 28, 13, 13, a).blob(19, 22, 4, 3, a, { k: .5 }); s.dot(15, 38, a[4], 1.6).dot(33, 41, a[1], 2).dot(34, 30, a[1], 1.4); eye(s, 25, 30, b[3], 2); eye(s, 33, 30, b[3], 2); s.line(25, 36, 33, 37, BLK, .9); },
  bat(s, [a, b]) { s.poly([[22, 24], [8, 6], [2, 28], [8, 24], [11, 32], [16, 26], [20, 34]], b).poly([[26, 24], [38, 6], [46, 26], [40, 24], [38, 32], [33, 27], [28, 34]], b).line(22, 24, 8, 7, a[3], .9).line(26, 24, 38, 7, a[3], .9); s.poly([[18, 20], [18, 8], [24, 16]], a).poly([[24, 16], [31, 7], [31, 20]], a); s.blob(25, 25, 9, 10, a, { tex: 2 }); eye(s, 23, 22); eye(s, 30, 22); s.poly([[23, 28], [25, 28], [24, 32]], BONE, 1, .8).poly([[28, 28], [30, 28], [29, 32]], BONE, 1, .8); },
  wolf(s, [a, b]) { s.limb(8, 24, 3, 1, 14, 1.5, a).limb(12, 30, 4, 9, 45, 2, a, -.2).limb(30, 30, 3.5, 32, 45, 2, a, -.2); s.blob(19, 26, 14, 8, a, { tex: 2 }).blob(28, 24, 9, 9, b, { tex: 2 }); s.limb(15, 31, 4, 15, 45, 2, a).limb(27, 31, 3.5, 26, 45, 2, a); s.poly([[31, 14], [32, 3], [37, 12]], a).poly([[35, 14], [39, 4], [41, 14]], a); s.blob(36, 18, 7, 6.5, a).limb(39, 20, 4, 45, 22, 2.4, a); s.dot(47, 21, BLK, 1.2); s.line(39, 25, 46, 25, BLK, .6); s.poly([[42, 25], [44, 25], [43, 28]], BONE, 1, 1); eye(s, 38, 16, [255, 210, 70]); },
  spider(s, [a, b]) { for (const [x, y, d] of [[24, 27, 0], [26, 29, 1], [28, 30, 2]]) { s.limb(x, y, 1.6, x - 14 + d * 8, 12 + d, 1.3, a).limb(x - 14 + d * 8, 12 + d, 1.3, x - 21 + d * 9, 44, .8, a); s.limb(x + 4, y, 1.6, x + 12 + d * 2, 13 + d * 3, 1.3, a).limb(x + 12 + d * 2, 13 + d * 3, 1.3, x + 13 + d * 3, 44, .8, a); } s.blob(16, 25, 12, 11, a, { tex: 2 }).blob(13, 22, 3.5, 3, b).blob(19, 20, 3, 2.5, b).blob(17, 29, 3, 2.5, b); s.blob(32, 30, 7.5, 6.5, a); for (const [x, y] of [[33, 27], [37, 27], [35, 30], [38, 31]]) s.dot(x, y, [255, 70, 70], 1.2); s.limb(36, 34, 1.2, 38, 39, .7, BONE).limb(33, 35, 1.2, 33, 40, .7, BONE); },
  goblin(s, [a, b]) { s.limb(19, 36, 3.5, 17, 45, 2.6, a, -.15).limb(27, 36, 3.5, 29, 45, 2.6, a); s.blob(23, 31, 9, 9, b).poly([[14, 34], [32, 34], [30, 41], [16, 41]], b, .6, .2); s.poly([[17, 16], [3, 8], [13, 22]], a).poly([[31, 16], [44, 9], [35, 22]], a); s.blob(24, 17, 11, 9.5, a).limb(27, 19, 2.6, 33, 21, 1.8, a, .15); s.line(20, 24, 29, 24, BLK, .8); s.poly([[21, 24], [23, 24], [22, 21]], BONE, 1, 1); eye(s, 22, 16, [255, 220, 60], 1.7); eye(s, 30, 15, [255, 220, 60], 1.7); s.limb(31, 29, 3, 38, 31, 2.5, a).limb(37, 33, 1.5, 42, 12, 3.8, WOOD); s.dot(41, 13, STEEL[3], 1).dot(43, 18, STEEL[3], 1); s.limb(15, 29, 3, 11, 37, 2.4, a); },
  skeleton(s, [a, b]) { s.limb(20, 33, 1.4, 17, 45, 1.4, a).limb(27, 33, 1.4, 29, 45, 1.4, a).limb(17, 45, 1.3, 20, 45, 1, a).limb(29, 45, 1.3, 32, 45, 1, a); s.limb(24, 17, 1.4, 24, 33, 1.6, a); for (let i = 0; i < 4; i++) s.limb(24, 20 + i * 3, 1, 17 + i, 21 + i * 3, .8, a).limb(24, 20 + i * 3, 1, 31 - i, 21 + i * 3, .8, a); s.blob(24, 33, 5, 2.4, a); s.poly([[16, 17], [32, 17], [34, 24], [30, 21], [18, 21], [13, 25]], b); s.blob(25, 10, 7.5, 7, a).blob(27, 16, 4.5, 2.6, a); s.dot(24, 10, BLK, 2.1).dot(30, 10, BLK, 1.9).dot(24.5, 10, [255, 90, 60], .8).dot(30, 10, [255, 90, 60], .8).dot(27.5, 13, BLK, .8); s.limb(31, 20, 1.4, 37, 26, 1.2, a).limb(17, 20, 1.4, 12, 29, 1.2, a); s.poly([[36, 25], [45, 5], [47, 7], [39, 27]], STEEL, 1, .4).line(33, 23, 41, 28, GOLD[2], 1); },
  mushroom(s, [a, b]) { s.limb(24, 26, 7, 24, 41, 9, BONE).blob(17, 44, 4, 2.4, BONE).blob(31, 44, 4, 2.4, BONE); s.blob(24, 21, 21, 17, a, { top: 1 }).blob(24, 21, 21, 5, a, { k: -.15 }); s.blob(14, 13, 4, 3, b).blob(27, 9, 5, 3, b).blob(37, 16, 3.4, 2.4, b).blob(23, 18, 2.6, 1.8, b); eye(s, 23, 30, [70, 40, 90], 1.7); eye(s, 31, 30, [70, 40, 90], 1.7); s.line(24, 36, 30, 36, BLK, .9); },
  ghost(s, [a, b]) { s.poly([[14, 18], [34, 18], [37, 40], [33, 36], [30, 46], [25, 38], [20, 46], [17, 37], [10, 42]], a, .8, .15); s.blob(24, 15, 11.5, 12, a).blob(26, 16, 7, 7.5, b, { k: -.4 }); s.dot(24, 15, [160, 255, 240], 1.8).dot(30, 15, [160, 255, 240], 1.8); s.limb(32, 25, 3.4, 42, 21, 2, a).limb(42, 21, 1, 45, 17, .7, BONE).limb(42, 21, 1, 46, 21, .7, BONE); s.limb(15, 25, 3.4, 7, 28, 2, a); },
  golem(s, [a, b]) { s.blob(16, 40, 6, 6, a, { tex: 3 }).blob(31, 40, 6, 6, a, { tex: 3 }); s.blob(23, 24, 15, 13, a, { tex: 3 }); s.blob(6, 24, 5.5, 6, a, { tex: 3 }).blob(6, 35, 5.5, 6, a, { tex: 3 }).blob(40, 22, 6, 6.5, a, { tex: 3 }).blob(42, 34, 5.5, 6, a, { tex: 3 }); s.blob(26, 10, 7.5, 6.5, a, { tex: 3 }); s.dot(25, 10, b[4], 1.4).dot(31, 10, b[4], 1.4); s.blob(26, 25, 4.5, 4.5, b, { k: .3 }); s.line(14, 18, 20, 25, a[0], .6).line(20, 25, 17, 32, a[0], .6).line(33, 17, 36, 26, a[0], .6); },
  cactus(s, [a, b]) { s.limb(24, 12, 8, 24, 43, 9, a).limb(15, 26, 3.5, 7, 25, 3.5, a).limb(7, 25, 3.5, 7, 13, 3.5, a).limb(33, 30, 3.5, 41, 28, 3.5, a).limb(41, 28, 3.5, 41, 17, 3.5, a); for (let i = 0; i < 16; i++) s.dot(17 + hash(i, 1) * 15, 8 + hash(i, 2) * 34, BONE[4], .7); s.blob(24, 4, 4.5, 3, b); eye(s, 24, 18, [255, 230, 90], 1.8); eye(s, 31, 18, [255, 230, 90], 1.8); s.poly([[22, 25], [32, 24], [30, 30], [24, 30]], [BLK, BLK, BLK, BLK, BLK]); s.poly([[23, 25], [26, 25], [25, 28]], BONE, 1, 1).poly([[28, 25], [31, 25], [30, 28]], BONE, 1, 1); },
  scorpion(s, [a, b]) { for (let i = 0; i < 4; i++) s.limb(16 + i * 4, 35, 1.6, 10 + i * 5, 44, .9, a); s.blob(20, 33, 13, 7, a).blob(26, 33, 6, 6, a); s.limb(9, 31, 4, 4, 20, 3.4, a).limb(4, 20, 3.4, 9, 9, 3, a).limb(9, 9, 3, 19, 7, 2.6, a).limb(19, 7, 2.8, 25, 13, .7, b); s.limb(29, 33, 2.2, 37, 37, 2, a).blob(41, 36, 5, 4, a).limb(43, 34, 1.8, 47, 31, .8, a).limb(43, 38, 1.8, 47, 39, .8, a); s.limb(28, 29, 2.2, 34, 23, 2, a).blob(38, 22, 5, 4, a).limb(41, 20, 1.8, 45, 17, .8, a).limb(41, 24, 1.8, 46, 24, .8, a); s.dot(29, 30, [255, 230, 90], 1).dot(31, 32, [255, 230, 90], 1); },
  treant(s, [a, b]) { s.limb(20, 40, 5, 10, 46, 2, a).limb(28, 40, 5, 38, 46, 2, a).limb(24, 18, 9, 24, 42, 9, a); s.limb(16, 22, 3, 6, 16, 2, a).limb(6, 16, 2, 2, 24, 1, a).limb(32, 22, 3, 42, 18, 2, a).limb(42, 18, 2, 46, 27, 1, a).limb(42, 18, 1.5, 47, 14, .8, a); s.blob(12, 9, 9, 7, b, { tex: 2 }).blob(36, 9, 9, 7, b, { tex: 2 }).blob(24, 7, 12, 8, b, { tex: 2 }); s.poly([[19, 21], [25, 24], [20, 26]], [BLK, BLK, BLK, BLK, BLK]).poly([[28, 24], [33, 21], [32, 26]], [BLK, BLK, BLK, BLK, BLK]); s.dot(22, 24, [255, 190, 60], 1).dot(31, 24, [255, 190, 60], 1); s.poly([[20, 31], [24, 33], [31, 30], [29, 38], [23, 38]], [BLK, BLK, BLK, BLK, BLK]); for (let i = 0; i < 6; i++) s.line(18 + i * 2.4, 40, 17 + i * 2.6, 45, a[1], .5); },
  gazer(s, [a, b]) { for (let i = 0; i < 5; i++) s.limb(12 + i * 6, 32, 2.4, 8 + i * 8, 45 - (i % 2) * 3, 1, a); for (const [x, y] of [[10, 7], [20, 2], [32, 2], [41, 8]]) { s.limb(24, 18, 2, x, y + 2, 1.4, a).dot(x, y + 1, WHT, 2.4).dot(x + .6, y + 1, BLK, 1.1); } s.blob(24, 23, 16, 14, a, { tex: 2 }).blob(27, 23, 9.5, 9, BONE, { k: .25 }); s.dot(30, 23, b[2], 4.6).dot(30, 23, BLK, 2.4).dot(28.5, 21, WHT, 1.2); },
  armor(s, [a, b]) { s.poly([[14, 16], [6, 44], [22, 44], [26, 18]], b, .7, .1); s.limb(19, 34, 4, 18, 44, 3.6, a).limb(29, 34, 4, 31, 44, 3.6, a); s.blob(24, 25, 10.5, 11, a).poly([[15, 32], [34, 32], [32, 37], [17, 37]], b, .7, .3); s.blob(13, 19, 5.5, 5, a).blob(35, 19, 5.5, 5, a); s.blob(25, 9, 7.5, 8, a); s.poly([[23, 9], [33, 8], [33, 11], [23, 11]], [BLK, BLK, BLK, BLK, BLK]).dot(26, 10, [255, 70, 60], .9).dot(31, 9.6, [255, 70, 60], .9); s.limb(24, 1, 2.6, 13, 4, 1.2, b); s.limb(36, 22, 3, 40, 30, 2.8, a).poly([[38, 29], [43, 2], [47, 3], [43, 30]], STEEL, 1, .35).line(36, 29, 46, 32, GOLD[2], 1.1); s.blob(10, 31, 8, 9, b).blob(10, 31, 3, 3.4, GOLD); },
  priest(s, [a, b]) { s.poly([[17, 18], [31, 18], [38, 45], [9, 45]], a, .75, .15).poly([[23, 20], [27, 20], [28, 45], [22, 45]], b, .8, .3); s.blob(24, 13, 9.5, 11, a).blob(26, 14, 6, 7, [BLK, BLK, a[0], a[0], a[1]]); s.dot(25, 13, b[4], 1.3).dot(29.5, 13, b[4], 1.3); s.limb(32, 23, 3.6, 39, 28, 3, a).limb(40, 45, 1.2, 40, 10, 1.2, WOOD).blob(40, 7, 4.5, 4.5, b, { k: .25 }); s.limb(16, 23, 3.6, 12, 32, 3, a).dot(12, 34, BONE[3], 1.4).dot(39, 29, BONE[3], 1.5); },
  crystal(s, [a, b]) { s.poly([[24, 1], [33, 16], [29, 40], [19, 40], [15, 16]], a, 1, .1).poly([[24, 1], [27, 16], [24, 40], [15, 16]], a, 1.05, .6); s.poly([[8, 12], [13, 22], [10, 36], [4, 24]], a, 1, .2).poly([[41, 12], [45, 24], [39, 37], [36, 22]], a, .9, .1).poly([[13, 38], [19, 40], [16, 47]], a).poly([[29, 40], [36, 38], [33, 46]], a, .6, .1); s.dot(22, 20, BLK, 2.2).dot(29, 20, BLK, 2.2).dot(22, 20, b[4], 1.3).dot(29, 20, b[4], 1.3); },
  worm(s, [a, b]) { s.limb(4, 44, 6, 16, 38, 7, a); for (let i = 0; i < 6; i++) s.blob(12 + i * 4, 40 - i * 4.4, 8.5, 7.5, a, { a: -.7 }); s.blob(36, 14, 11, 10, a).blob(40, 13, 7, 7.5, [BLK, BLK, [80, 10, 30], [120, 20, 40], [150, 40, 50]]); for (let i = 0; i < 9; i++) { const q = i * .7; s.poly([[40 + Math.cos(q) * 7, 13 + Math.sin(q) * 7.4], [40 + Math.cos(q + .35) * 7, 13 + Math.sin(q + .35) * 7.4], [40 + Math.cos(q + .17) * 3.4, 13 + Math.sin(q + .17) * 3.6]], BONE, 1.2, .9); } },
  drake(s, [a, b]) { s.poly([[20, 22], [6, 1], [1, 22], [6, 19], [8, 27], [13, 23], [15, 31]], b, .8, .2).line(20, 22, 6, 2, a[3], 1.1); s.limb(10, 38, 4, 1, 45, 1, a); s.blob(20, 33, 13, 9.5, a, { tex: 2 }).blob(25, 35, 7, 7, BONE, { k: -.1 }); s.limb(14, 38, 4, 13, 45, 3, a).limb(28, 38, 3.6, 30, 45, 2.8, a); s.limb(28, 28, 6, 34, 14, 4, a); s.poly([[26, 22], [22, 4], [33, 17]], b, .9, .3).line(30, 20, 22, 5, a[3], .9); s.poly([[33, 10], [27, 2], [37, 7]], BONE).poly([[36, 9], [33, 0], [40, 7]], BONE); s.blob(37, 12, 6, 5, a).limb(39, 13, 3.6, 46, 16, 2.2, a); s.line(39, 17, 46, 18, BLK, .6); eye(s, 38, 10, [255, 220, 60]); for (let i = 0; i < 4; i++) s.poly([[12 + i * 5, 26], [14 + i * 5, 21], [17 + i * 5, 26]], b); },
  king(s, [a, b]) { s.poly([[13, 15], [35, 15], [43, 46], [4, 46]], b, .7, .05); s.poly([[18, 17], [31, 17], [34, 45], [16, 45]], a, .8, .2); for (let i = 0; i < 4; i++) s.limb(24, 20 + i * 3, 1, 19, 21 + i * 3, .8, BONE).limb(24, 20 + i * 3, 1, 30, 21 + i * 3, .8, BONE); s.blob(12, 18, 6, 4.5, a).blob(36, 18, 6, 4.5, a); s.poly([[8, 15], [11, 7], [14, 15]], GOLD).poly([[34, 15], [38, 7], [40, 15]], GOLD); s.blob(25, 11, 6.5, 6.5, BONE).blob(27, 16, 4, 2.6, BONE); s.dot(24, 11, BLK, 1.9).dot(29.5, 11, BLK, 1.8).dot(24, 11, a[4], 1).dot(29.5, 11, a[4], 1); s.poly([[17, 7], [16, -1], [20, 3], [23, -2], [26, 3], [30, -2], [32, 7]], GOLD, 1, .4).dot(24.5, 5, [230, 40, 70], 1); s.limb(38, 21, 2, 41, 28, 1.7, BONE).poly([[39, 27], [44, -3], [48, 0], [44, 29]], a, 1.1, .4).line(36, 28, 47, 31, GOLD[3], 1.2).limb(41, 30, 1.2, 40, 36, 1.2, WOOD); s.limb(10, 21, 2, 7, 31, 1.6, BONE); },
  star(s, [a, b]) { for (let i = 0; i < 9; i++) { const q = -Math.PI / 2 + i * Math.PI * 2 / 9 + .1, r = i % 2 ? 19 : 25; s.poly([[24 + Math.cos(q) * r, 24 + Math.sin(q) * r], [24 + Math.cos(q + .5) * 11, 24 + Math.sin(q + .5) * 11], [24 + Math.cos(q - .5) * 11, 24 + Math.sin(q - .5) * 11]], a, 1, .15); } s.blob(24, 24, 14.5, 14, a, { tex: 2 }).blob(25, 24, 10.5, 8.5, BONE, { k: .25 }); s.dot(27, 24, b[2], 5.6).dot(27, 24, b[4], 3.8).poly([[26, 18], [28.4, 18], [28.4, 30], [26, 30]], [BLK, BLK, BLK, BLK, BLK]).dot(24, 21, WHT, 1.3); s.poly([[14, 14], [13, 4], [19, 9], [24, 1], [29, 9], [35, 4], [34, 14]], GOLD, 1, .3).dot(24, 10, [230, 40, 70], 1.4); }
};
const monCache = {};
function monSprite(art, pal, scale) { const k = art + pal.join() + scale; if (monCache[k]) return monCache[k]; if (art[0] === '@') { const c = personArt(art.slice(1)), z = scale * 1.6, o = mkCanvas(Math.max(1, Math.round(c.width * z)), Math.max(1, Math.round(c.height * z))), q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, o.width, o.height); return monCache[k] = o; } const s = new Sc(48, 48, scale); s.dots = 0; MONART[art](s, pal.map(p => R(...p))); return monCache[k] = s.done(); }

// ---------- Scenery props ----------
const PROP = {}; const prop = (n, w, h, f, s = 1) => PROP[n] = (() => { let c; return () => c || (c = (() => { const q = new Sc(w, h, s); f(q); return q.done(); })()); })();
const leaf = (n, r, r2 = r) => { for (let v = 0; v < 3; v++) prop(n + v, 22, 26, s => { s.limb(11, 18, 2, 11, 24, 2.4, WOOD); s.blob(6 + v, 14, 6, 5.5, r, { tex: 2 }).blob(16 - v, 14, 6, 5.5, r, { tex: 2 }).blob(11, 8 + (v & 1), 7.5, 7, v === 1 ? r2 : r, { tex: 2 }); }); };
leaf('oak', R(112, .45, .34), R(96, .48, .38)); leaf('autumn', R(18, .65, .4), R(38, .7, .44));
for (let v = 0; v < 3; v++) {
  prop('pine' + v, 20, 28, s => { const r = R(168, .3, .3), w = R(205, .4, .88); s.limb(10, 22, 1.6, 10, 26, 2, WOOD); for (let i = 0; i < 3; i++) { const y = 4 + i * 6 + v % 2, q = 4.5 + i * 2.2; s.poly([[10, y - 4], [10 + q, y + 6], [10 - q, y + 6]], r, .9, .1, .3).poly([[10, y - 4], [10 + q * .45, y + 1], [9, y], [10 - q * .6, y + 3]], w, 1, .75, .3); } });
  prop('dead' + v, 20, 26, s => { const r = R(270, .1, .3); s.limb(10, 12, 2, 10, 24, 2.6, r).limb(10, 14, 1.5, 4 - v, 5, .7, r).limb(10, 12, 1.5, 15 + v, 3, .7, r).limb(6, 9, 1, 2, 9, .6, r).limb(13, 7, 1, 18, 8, .6, r); if (v) s.blob(5, 9, 3, 2, R(75, .35, .32)).blob(14, 6, 3, 2, R(75, .35, .32)); });
  prop('palm' + v, 24, 26, s => { const g1 = R(88, .5, .4); if (v === 2) { MONART.cactus; s.limb(12, 8, 3, 12, 23, 3.4, R(125, .4, .36)).limb(9, 16, 1.8, 5, 14, 1.8, R(125, .4, .36)).limb(5, 14, 1.8, 5, 9, 1.8, R(125, .4, .36)).limb(15, 14, 1.8, 19, 12, 1.8, R(125, .4, .36)).limb(19, 12, 1.6, 19, 7, 1.6, R(125, .4, .36)); return; } s.limb(12, 8, 1.4, 10 + v * 2, 24, 2, WOOD); for (const [x, y] of [[2, 10], [4, 3], [12, 1], [20, 3], [22, 10]]) s.limb(12, 7, 2.2, x, y + 1, .8, g1); });
}
const mountain = (n, r, cap) => { for (let v = 0; v < 3; v++) prop(n + v, 30, 30, s => { const px = 14 + v, py = 3 + v * 2, m = []; for (let i = 0; i <= 5; i++) m.push([lerp(px, 0, i / 5) + (i % 5 ? (hash(i, v) - .5) * 4 : 0), lerp(py, 29, i / 5)]); const rr = []; for (let i = 5; i > 0; i--) rr.push([lerp(px, 30, i / 5) + (i % 5 ? (hash(i, v + 9) - .5) * 4 : 0), lerp(py, 29, i / 5)]); s.poly([...m, ...rr], r, .95, .55, .2); s.poly([[px, py], [px + 2, 12], [px - 2, 18], [px + 3, 24], [px, 29], ...rr], r, .42, .08, .6); s.line(px - 5, 16, px - 7, 23, r[1], .5).line(px - 9, 22, px - 10, 28, r[1], .5); if (cap) s.poly([[px, py], [px + 5, py + 8], [px + 2, py + 7], [px, py + 11], [px - 2, py + 7], [px - 5, py + 10]], cap, 1.1, .62, 0); }); };
mountain('mt_vale', R(32, .22, .46), R(210, .3, .9)); mountain('mt_mire', R(250, .12, .34)); mountain('mt_dune', R(22, .5, .5)); mountain('mt_frost', R(215, .25, .52), R(205, .5, .95)); mountain('mt_ash', R(345, .18, .28), R(14, .8, .45));
const house = (s, x, y, w, h, roof, wall = R(38, .35, .72)) => { s.poly([[x, y + h * .45], [x + w, y + h * .45], [x + w, y + h], [x, y + h]], wall, .8, .4).poly([[x - 1.5, y + h * .55], [x + w * .28, y], [x + w * .78, y], [x + w + 1.5, y + h * .55]], roof, .95, .3).poly([[x + w * .4, y + h * .7], [x + w * .62, y + h * .7], [x + w * .62, y + h], [x + w * .4, y + h]], WOOD, .4, .1); s.dot(x + w * .8, y + h * .76, [255, 220, 120], .9); };
const town = (n, roof, extra) => prop(n, 34, 32, s => { extra && extra(s); house(s, 12, 3, 11, 12, roof); house(s, 2, 13, 11, 12, roof); house(s, 21, 12, 11, 12, roof); house(s, 12, 18, 10, 11, roof); });
town('t_vale', R(8, .6, .45)); town('t_mire', R(75, .4, .34), s => { s.limb(5, 26, 1, 5, 31, 1, WOOD).limb(29, 26, 1, 29, 31, 1, WOOD); }); town('t_dune', R(36, .5, .62)); town('t_frost', R(205, .35, .86)); town('t_ash', R(335, .3, .32));
prop('t_city', 42, 38, s => { const w = R(220, .12, .66), r = R(222, .5, .42); s.poly([[2, 20], [40, 20], [40, 36], [2, 36]], w, .8, .35); for (const [x, y, q] of [[2, 12, 7], [33, 12, 7], [12, 6, 6], [24, 6, 6]]) { s.poly([[x, y], [x + q, y], [x + q, 36], [x, 36]], w, .95, .3).poly([[x - 1, y + 1], [x + q / 2, y - 8], [x + q + 1, y + 1]], r, .9, .3); s.dot(x + q / 2, y + 6, BLK, .9); } s.poly([[17, 26], [25, 26], [25, 36], [17, 36]], [BLK, BLK, WOOD[0], WOOD[1], WOOD[2]]); for (let i = 0; i < 9; i++) s.poly([[3 + i * 4, 18], [5 + i * 4, 18], [5 + i * 4, 20], [3 + i * 4, 20]], w, .9, .7); s.poly([[18, -1], [18, 4], [25, 2]], R(355, .7, .5)); });
const cave = (n, r) => prop(n, 28, 24, s => { s.blob(8, 17, 8, 8, r, { tex: 3 }).blob(20, 17, 8, 8, r, { tex: 3 }).blob(14, 11, 11, 10, r, { tex: 3 }); s.blob(14, 19, 6.5, 8, [BLK, BLK, BLK, [30, 20, 44], [44, 30, 60]], { k: -.5 }); s.poly([[7, 20], [21, 20], [21, 26], [7, 26]], [BLK, BLK, BLK, BLK, BLK]); s.dot(4, 21, r[3], 1.6).dot(24, 22, r[2], 1.8); });
cave('c_vale', R(32, .2, .46)); cave('c_mire', R(100, .15, .34)); cave('c_dune', R(22, .5, .5)); cave('c_frost', R(208, .35, .66)); cave('c_ash', R(345, .15, .27));
const ruin = (n, r, m) => prop(n, 32, 28, s => { s.blob(16, 25, 15, 6, m, { tex: 2 }); for (const [x, y] of [[4, 8], [23, 4]]) s.poly([[x, y], [x + 5, y], [x + 5, 24], [x, 24]], r, .95, .25).poly([[x - 1, y - 2], [x + 6, y - 2], [x + 6, y + 1], [x - 1, y + 1]], r, 1, .5); s.poly([[3, 3], [20, 0], [20, 4], [3, 7]], r, .9, .4); s.poly([[11, 11], [21, 11], [21, 25], [11, 25]], [BLK, BLK, BLK, [30, 20, 44], [40, 30, 56]], .3, 0).poly([[9, 9], [23, 9], [23, 12], [9, 12]], r, .9, .4); s.poly([[26, 21], [31, 20], [31, 25], [27, 25]], r); s.dot(5, 15, m[2], 1.4).dot(25, 10, m[2], 1.3); });
const RST = R(225, .1, .56); ruin('r_vale', RST, R(105, .4, .36)); ruin('r_mire', R(150, .1, .42), R(80, .35, .28)); ruin('r_dune', R(36, .45, .62), R(36, .5, .6)); ruin('r_frost', R(212, .25, .7), R(205, .4, .88)); ruin('r_ash', R(340, .15, .32), R(12, .5, .3));
prop('throne', 44, 44, s => { const r = R(262, .22, .3); s.blob(22, 38, 21, 7, R(262, .2, .26), { tex: 2 }); for (const [x, y, q] of [[4, 18, 7], [33, 18, 7], [11, 9, 7], [26, 9, 7]]) s.poly([[x, y], [x + q / 2, y - 9], [x + q, y], [x + q, 38], [x, 38]], r, .95, .15); s.poly([[16, 12], [22, -1], [28, 12], [28, 38], [16, 38]], r, 1, .2).poly([[18, 26], [22, 20], [26, 26], [26, 39], [18, 39]], [BLK, BLK, BLK, BLK, BLK]); s.dot(22, 12, [255, 90, 120], 2.2).dot(22, 12, WHT, .9); });
prop('stone', 18, 26, s => { s.poly([[4, 24], [3, 6], [8, 1], [13, 4], [14, 24]], R(220, .12, .52), 1, .2); s.line(8, 7, 8, 17, [130, 240, 255], .6).line(8, 9, 11, 7, [130, 240, 255], .6).line(8, 13, 5, 11, [130, 240, 255], .6); });
prop('chest', 16, 14, s => { s.poly([[1, 5], [14, 5], [14, 13], [1, 13]], WOOD, .9, .4).poly([[1, 5], [3, 1], [12, 1], [14, 5]], WOOD, 1.1, .7).poly([[1, 5], [14, 5], [14, 6.6], [1, 6.6]], GOLD, .9, .5); s.dot(7.5, 7, GOLD[4], 1.5).dot(7.5, 7.5, BLK, .7); });
prop('chestO', 16, 14, s => { s.poly([[1, 6], [14, 6], [14, 13], [1, 13]], WOOD, .8, .35).poly([[1, 0], [14, 0], [14, 4], [1, 4]], WOOD, .5, .2).poly([[2, 4], [13, 4], [13, 7], [2, 7]], [BLK, BLK, BLK, BLK, BLK]).line(1, 4, 14, 4, GOLD[2], .6); });
prop('lever0', 14, 16, s => { s.limb(7, 11, 1.2, 2, 3, 1.2, STEEL).dot(2, 3, [230, 60, 60], 1.8).blob(7, 13, 6, 3, RST); }); prop('lever1', 14, 16, s => { s.limb(7, 11, 1.2, 12, 3, 1.2, STEEL).dot(12, 3, [90, 230, 110], 1.8).blob(7, 13, 6, 3, RST); });
prop('gate', 16, 20, s => { for (let i = 0; i < 4; i++) s.limb(2 + i * 3.8, 1, 1.1, 2 + i * 3.8, 19, 1.1, STEEL); s.limb(1, 6, .9, 14, 6, .9, STEEL).limb(1, 14, .9, 14, 14, .9, STEEL); });
prop('warp', 18, 24, s => { s.blob(9, 20, 8, 3.4, RST); s.poly([[9, 1], [14, 9], [9, 19], [4, 9]], R(190, .75, .6), 1.1, .2).poly([[9, 1], [10, 9], [9, 19], [4, 9]], R(190, .75, .7), 1.1, .6); });
prop('stairs', 16, 16, s => { for (let i = 0; i < 5; i++) { const c = RST[4 - i]; s.poly([[i, i * 3], [15 - i, i * 3], [15 - i, i * 3 + 3], [i, i * 3 + 3]], [c, c, c, RST[Math.max(0, 3 - i)], c], .9, 0, 1.5); } });
prop('board', 22, 22, s => { s.limb(4, 6, 1.2, 4, 21, 1.4, WOOD).limb(18, 6, 1.2, 18, 21, 1.4, WOOD).poly([[1, 3], [21, 3], [21, 15], [1, 15]], WOOD, 1, .5).poly([[-1, 4], [11, -1], [23, 4]], R(8, .55, .42)); const pa = R(44, .4, .84); s.poly([[3, 6], [8, 5], [9, 12], [4, 12]], pa, 1, .8).poly([[10, 7], [14, 7], [14, 13], [10, 13]], pa, 1, .8).poly([[15, 5], [19, 6], [18, 11], [15, 10]], pa, 1, .8); s.dot(6, 6, [220, 50, 50], .7).dot(12, 8, [220, 50, 50], .7).dot(17, 6, [220, 50, 50], .7); });
prop('well', 22, 24, s => { s.blob(11, 18, 10, 6, RST, { tex: 2 }).blob(11, 15, 7.5, 3.4, [[20, 30, 80], [30, 50, 120], [50, 90, 170], [80, 140, 210], WHT]); s.limb(3, 5, 1, 3, 16, 1.1, WOOD).limb(19, 5, 1, 19, 16, 1.1, WOOD).poly([[-1, 7], [11, 0], [23, 7]], R(8, .55, .42)); });
prop('torch', 10, 18, s => { s.limb(5, 9, 1.4, 5, 17, 1.2, WOOD).limb(3, 9, 1, 7, 9, 1, STEEL); });
prop('flower', 12, 10, s => { for (const [x, y, c] of [[3, 3, [250, 120, 140]], [8, 2, [250, 220, 90]], [6, 7, [240, 240, 255]]]) { s.dot(x, y, c, 1.4); s.dot(x, y, [255, 240, 150], .7); } });
prop('barrel', 14, 16, s => { s.blob(7, 9, 6, 7, WOOD).line(1, 6, 12, 6, STEEL[3], .5).line(1, 12, 12, 12, STEEL[2], .5).blob(7, 3.4, 4.4, 1.8, WOOD, { k: .3 }); });
prop('crownIcon', 14, 10, s => { s.poly([[1, 9], [0, 2], [4, 5], [7, 0], [10, 5], [13, 2], [12, 9]], GOLD, 1.1, .5).dot(6.5, 6, [230, 40, 70], 1); });
prop('smoke', 10, 10, s => { s.blob(5, 5, 4, 4, R(260, .1, .7)); });
const drawP = (n, x, y, ctx = g) => { const c = PROP[n](); ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); };

// ---------- UI glyphs ----------
const HAND = `.....oo.........
....oWWo........
....oWWwoooooo..
ooooWWWWWWWWWWo.
oRroWWWWwwwwwwo.
oRroWWWWWooooo..
oRroWWWWwo......
ooooWWWwo.......
....ooooo.......`.split('\n');
let handC; function hand(x, y, dim) { if (!handC) { handC = mkCanvas(16, 9); plot(handC.getContext('2d'), HAND, { o: BLK, W: WHT, w: [170, 176, 214], R: [220, 50, 70], r: [150, 30, 60] }, 0, 0); } if (dim) g.globalAlpha = .6; g.drawImage(handC, Math.round(x), Math.round(y - 1)); g.globalAlpha = 1; }
const ICON = {};
const ic = (n, f) => { const s = new Sc(8, 8); f(s); ICON[n] = s.done(); };
ic('sword', s => s.line(6, 1, 2, 5, STEEL[4], .7).line(1, 4, 3.4, 6.6, GOLD[2], .6).dot(1, 7, WOOD[3], .7)); ic('dagger', s => s.line(5, 2, 3, 4, STEEL[4], .7).line(2, 4, 4, 6, GOLD[2], .6).dot(1, 6.6, WOOD[3], .7)); ic('fist', s => s.blob(4, 4, 3, 3, R(18, .6, .5))); ic('staff', s => s.line(2, 7, 5, 2, WOOD[3], .6).dot(5.4, 1.6, BONE[4], 1.4)); ic('rod', s => s.line(2, 7, 5, 2, WOOD[3], .6).dot(5.4, 1.6, [240, 80, 80], 1.4)); ic('bow', s => { s.line(2, 0, 6, 3, WOOD[4], .6).line(6, 3, 2, 7, WOOD[4], .6).line(2, 0, 2, 7, WHT, .3); }); ic('spear', s => s.line(1, 7, 5, 3, WOOD[3], .6).poly([[4, 2], [8, -1], [6, 4]], STEEL, 1.2, .8)); ic('harp', s => s.line(1, 1, 2, 7, GOLD[3], .7).line(2, 7, 6, 2, GOLD[3], .7).line(1, 1, 6, 2, GOLD[2], .5).line(3, 2, 3, 5, WHT, .3)); ic('heavy', s => s.blob(4, 4, 3.6, 3.8, STEEL)); ic('light', s => s.blob(4, 4, 3.6, 3.8, R(28, .5, .42))); ic('robe', s => s.poly([[2, 0], [6, 0], [8, 8], [0, 8]], R(262, .4, .55))); ic('acc', s => { s.dot(4, 5, GOLD[3], 3).dot(4, 5, BLK, 1.6).dot(4, 1.4, [90, 220, 255], 1.4); }); ic('pot', s => s.blob(4, 5, 3, 3, R(200, .7, .5)).line(4, 0, 4, 2, WHT, .8)); ic('key', s => s.dot(2, 2, GOLD[3], 1.6).line(3, 3, 6, 7, GOLD[3], .5)); ic('quest', s => s.line(4, 0, 4, 4, GOLD[4], 1).dot(4, 7, GOLD[4], 1)); ic('star', s => s.line(4, 0, 4, 7, GOLD[4], .6).line(0, 3.5, 7, 3.5, GOLD[4], .6).dot(4, 3.5, WHT, 1)); ic('magic', s => s.dot(4, 4, [190, 130, 255], 2.6).dot(3, 3, WHT, 1));
const icon = (n, x, y) => ICON[n] && g.drawImage(ICON[n], x, y);

// ---------- Battle backdrops ----------
const bgCache = {};
function backdrop(k) {
  if (bgCache[k]) return bgCache[k];
  const w = 440, h = 156, c = mkCanvas(w, h), q = c.getContext('2d'), im = q.createImageData(w, h);
  const P = { vale: { s: ['#5a86d8', '#c8e4f0'], f: R(210, .3, .58), n: R(120, .35, .4), g: R(98, .42, .42) }, forest: { s: ['#4a7ab0', '#a8d0b0'], f: R(140, .3, .36), n: R(125, .4, .24), g: R(105, .4, .34) }, mire: { s: ['#4c4a6a', '#a0a080'], f: R(160, .15, .36), n: R(110, .2, .26), g: R(80, .3, .32) }, dune: { s: ['#4e8ad0', '#ffe2a8'], f: R(24, .45, .58), n: R(34, .55, .58), g: R(38, .55, .64) }, frost: { s: ['#3a4a90', '#c0e0f8'], f: R(214, .35, .62), n: R(210, .35, .74), g: SNOW }, ash: { s: ['#2a1028', '#d8602c'], f: R(340, .25, .26), n: R(345, .2, .2), g: R(350, .14, .32) } }[k];
  const set = (x, y, c) => { const i = (y * w + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255; }, sh = (r, v, x, y) => r[clamp(Math.floor(v * 5 + bay(x, y) * .9), 0, 4)];
  if (P) {
    const a = hex(P.s[0]), b = hex(P.s[1]), hz = 62;
    for (let x = 0; x < w; x++) {
      const m1 = hz - 12 - fbm(x / 34, 1, 5, 4) * 38 + (k === 'dune' ? 10 : 0), m2 = hz - 2 - fbm(x / 20, 3, 9, 3) * 18 - ((k === 'forest' || k === 'vale' || k === 'frost') ? Math.abs((x * 1.7 + hash(x / 9 | 0, 3) * 6) % 9 - 4.5) * (k === 'forest' ? 3 : 1.3) : 0);
      for (let y = 0; y < h; y++) {
        let col; if (y < m1) { const t = Math.floor(clamp(y / hz + bay(x, y) * .1, 0, 1) * 9) / 9; col = a.map((v, i) => lerp(v, b[i], t) | 0); const cl = fbm(x / 46, y / 12, 21, 3); if (cl > .62 && k !== 'ash') col = col.map(v => Math.min(255, v + 34)); if (k === 'ash' && cl > .6) col = [60, 24, 40]; }
        else if (y < m2) col = sh(P.f, .5 + (fbm(x / 12 + y / 9, y / 16, 3, 3) - .5) * 1.5 + (y - m1) * .004, x, y);
        else if (y < hz + 2) col = sh(P.n, .75 - (y - m2) * .035 + (hash(x >> 1, y >> 1) - .5) * .3, x, y);
        else { const d = (y - hz) / (h - hz), sc = 1 / (.12 + d), n = fbm((x - 220) * sc / 26 + 50, 9 * sc, 31, 3), t = hash(Math.floor((x - 220) * sc / 3), Math.floor(26 * sc), 4); let v = .42 + d * .18 + (n - .5) * 1.1; if (t > .93) v += .28; if (t < .05) v -= .25; col = sh(P.g, v, x, y); }
        set(x, y, col);
      }
    }
  } else {
    const r = { cave: R(262, .16, .34), ruin: R(222, .16, .4), throne: R(292, .3, .3), icecave: R(205, .4, .46), emcave: R(12, .4, .32), dunecave: R(30, .4, .42), mirecave: R(130, .2, .3) }[k] || R(262, .16, .34), br = k === 'ruin' || k === 'throne', hz = 66;
    for (let x = 0; x < w; x++) {
      const st = fbm(x / 11, 2, 8, 3) * 34; for (let y = 0; y < h; y++) {
        let v; if (y < hz) { if (br) { const cx = x % 80, row = y >> 3, bx = (x + (row & 1) * 8) % 16; v = .34 + hash((x + (row & 1) * 8) >> 4, row, 2) * .16; if (y % 8 === 7 || bx === 15) v -= .2; if (y % 8 === 0) v += .1; if (cx > 58) { const e = (cx - 58) / 22; v = .95 - Math.abs(e - .3) * 1.1; if (cx === 79 || cx === 59) v = 0; if (y > 58 || y < 8) v += .12; if ((cx - 58) % 5 === 0) v -= .15; } v *= .62 + y / 150; } else { v = .2 + fbm(x / 13, y / 20, 12, 4) * .6; if (y < st) v = .12 + (y / st) * .18 + (hash(x >> 1, 1) - .5) * .12; if (Math.abs(y - st) < 1.5) v += .22; v *= .7 + y / 170; } if (y > hz - 4) v -= .16; }
        else { const d = (y - hz) / (h - hz), sc = 1 / (.12 + d); if (br) { const u = Math.floor((x - 220) * sc / 30 + 100), z = Math.floor(14 * sc), fu = ((x - 220) * sc / 30 + 100) % 1, fz = (14 * sc) % 1; v = .46 + hash(u, z) * .2; if (fu < .05 || fz < .07) v -= .28; v *= .7 + d * .5; } else { v = .34 + d * .24 + (fbm((x - 220) * sc / 22 + 60, 10 * sc, 17, 3) - .5) * 1.1; if (hash(Math.floor((x - 220) * sc / 4), Math.floor(24 * sc), 3) > .95) v += .25; } }
        set(x, y, sh(r, v, x, y));
      }
    }
  }
  q.putImageData(im, 0, 0);
  return bgCache[k] = c;
}
