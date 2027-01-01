'use strict';
// ---------- People: jointed figures drawn in code, so every job, pose and piece of equipment shares one set of parts ----------
// Canvas is 32x48 with the feet on row 46. Light comes from the upper left. Everything is drawn facing left or straight on; the right is mirrored.
const PW = 32, PH = 48, OUTL = [22, 14, 36], spriteCache = {};
// hw,hh head size  nk neck  sw torso width  tor torso height  leg leg length  lw,aw limb widths  st stride: about four heads tall
const BODY = { hw: 8, hh: 8, nk: 1, sw: 8, tor: 9, leg: 12, lw: 3, aw: 2, st: 4 };
// job outfits: c cloth, t trim, p legs, b boots, robe, hat, hood
const JOBLOOK = {
  Freelancer: { c: R(36, .38, .6), t: R(4, .6, .46), p: R(212, .25, .36), b: R(24, .5, .3) },
  Knight: { c: R(214, .55, .42), t: STEEL, p: R(215, .2, .42), b: STEEL, hat: 'helm', x: STEEL, r: R(355, .7, .5) },
  Brawler: { c: R(28, .85, .5), t: R(0, .7, .4), p: R(40, .35, .7), b: R(20, .5, .3), hat: 'band', x: R(0, .75, .48) },
  Thief: { c: R(160, .45, .32), t: R(45, .6, .5), p: R(30, .3, .36), b: R(24, .5, .26), hat: 'band', x: R(140, .5, .4) },
  Cleric: { c: R(40, .2, .86), t: R(355, .7, .5), p: R(40, .2, .86), b: R(20, .4, .4), robe: 1, hood: R(40, .2, .86), hat: 'fillet', x: R(355, .7, .5), z: GOLD },
  Magus: { c: R(232, .55, .4), t: R(44, .8, .5), p: R(232, .55, .4), b: R(20, .5, .3), robe: 1, hat: 'mage', x: R(42, .7, .55), z: R(232, .55, .4) },
  Ranger: { c: R(100, .45, .36), t: R(30, .5, .4), p: R(35, .3, .46), b: R(24, .5, .28), hat: 'cap', x: R(105, .5, .36), r: R(0, .75, .5) },
  Bard: { c: R(325, .5, .48), t: R(48, .8, .6), p: R(280, .3, .4), b: R(24, .5, .28), hat: 'cap', x: R(290, .5, .42), r: R(48, .85, .6) },
  Lancer: { c: R(262, .4, .42), t: R(190, .4, .6), p: R(262, .3, .34), b: R(262, .2, .5), hat: 'horn', x: R(262, .4, .46), z: R(44, .8, .52) },
  Summoner: { c: R(145, .5, .4), t: R(44, .8, .55), p: R(145, .5, .4), b: R(20, .5, .3), robe: 1, hat: 'crown', x: R(145, .5, .4), z: GOLD },
  Runeblade: { c: R(190, .6, .36), t: R(0, .7, .5), p: R(40, .25, .72), b: R(190, .3, .3), hat: 'crown', x: R(0, .65, .46), z: R(190, .7, .6) },
  Reaver: { c: R(350, .6, .26), t: R(0, .75, .5), p: R(345, .2, .22), b: R(345, .15, .3), hat: 'horn', x: R(345, .3, .26), z: R(0, .85, .55) },
  Paladin: { c: R(44, .25, .86), t: GOLD, p: R(215, .2, .6), b: STEEL, hat: 'helm', x: R(46, .6, .7), r: R(210, .7, .6) },
  Monk: { c: R(24, .85, .5), t: R(44, .5, .8), p: R(36, .4, .74), b: R(24, .5, .34), hat: 'fillet', x: R(355, .65, .5), z: GOLD },
  Ninja: { c: R(232, .25, .24), t: R(355, .7, .48), p: R(232, .2, .2), b: R(232, .15, .28), hood: R(232, .25, .24), hat: 'band', x: R(355, .7, .48), mask: R(232, .25, .3) },
  Trickster: { c: R(280, .5, .46), t: R(75, .7, .52), p: R(75, .5, .42), b: R(280, .4, .34), hat: 'cap', x: R(75, .65, .46), r: R(280, .7, .62) },
  'Red Mage': { c: R(356, .7, .46), t: R(44, .3, .88), p: R(356, .6, .36), b: R(20, .5, .28), robe: 1, hat: 'cap', x: R(356, .7, .42), r: R(0, 0, .94) },
  Beastmaster: { c: R(30, .4, .36), t: R(38, .4, .68), p: R(90, .25, .34), b: R(28, .5, .26), hood: R(30, .3, .46), hat: 'horn', x: R(30, .35, .42), z: R(38, .4, .7) },
  Dancer: { c: R(176, .6, .5), t: R(44, .85, .62), p: R(330, .55, .56), b: GOLD, hat: 'crown', x: R(330, .7, .6), z: R(44, .85, .6) },
  Samurai: { c: R(222, .45, .3), t: R(44, .3, .84), p: R(220, .15, .5), b: R(28, .5, .3), hat: 'kasa', x: R(42, .5, .62) },
  'Time Mage': { c: R(200, .45, .62), t: R(44, .8, .6), p: R(200, .45, .62), b: R(220, .4, .36), robe: 1, hat: 'mage', x: R(206, .5, .5), z: R(44, .85, .6) },
  Kingsblade: { c: R(262, .5, .4), t: GOLD, p: R(44, .3, .8), b: GOLD, hat: 'crown', x: R(200, .8, .62), z: GOLD },
  Starcaller: { c: R(246, .5, .26), t: R(190, .7, .72), p: R(246, .5, .26), b: R(246, .4, .3), robe: 1, hood: R(246, .5, .22), hat: 'fillet', x: R(190, .7, .7), z: R(50, .9, .8) }
};
const FOLK = [{ c: R(8, .5, .45), t: R(40, .4, .7), p: R(30, .3, .4) }, { c: R(200, .4, .45), t: R(40, .3, .8), p: R(220, .3, .3) }, { c: R(90, .35, .4), t: R(45, .5, .6), p: R(28, .4, .35) }, { c: R(300, .3, .45), t: R(45, .3, .8), p: R(300, .3, .45), robe: 1 }, { c: R(48, .6, .55), t: R(10, .5, .4), p: R(48, .6, .55), robe: 1 }, { c: STEEL, t: R(5, .6, .45), p: R(220, .1, .35), hat: 'helm', x: STEEL, r: R(5, .6, .45) }, { c: R(44, .7, .46), t: STEEL, p: R(215, .15, .32), hat: 'helm', x: R(215, .1, .5), r: R(44, .9, .6) }, { c: R(272, .5, .36), t: R(46, .85, .6), p: R(272, .5, .36), robe: 1, hat: 'crown', x: R(272, .4, .3), z: R(46, .9, .62) }, { c: R(8, .7, .4), t: R(36, .9, .6), p: R(8, .7, .4), robe: 1, hood: R(8, .6, .3), hat: 'fillet', x: R(30, .9, .55), z: R(46, .95, .7) }];
// ---- worn equipment: each tier has its own metal, and named weapons have their own colours ----
const TIERC = [R(28, .2, .42), R(215, .08, .44), R(212, .16, .62), R(210, .22, .8), R(192, .6, .66), R(20, .85, .54), R(275, .4, .52), R(46, .85, .62)];
const UNIQC = { wardenblade: R(214, .65, .6), greyfang: R(80, .1, .7), ringerstaff: R(44, .8, .58), drownedharp: R(172, .55, .5), sunspear: R(38, .95, .58), glassbow: R(180, .4, .78), palecrown: R(205, .35, .84), wyrmknuckle: R(4, .75, .5), cinderking: R(12, .9, .5) };
const gearCol = id => UNIQC[id] || TIERC[IT[id].tier] || STEEL;
const flat = c => [c, c, c, c, c], INK = flat([40, 24, 60]);
class Fig {
  constructor() { this.r = new Array(PW * PH).fill(null); this.i = new Uint8Array(PW * PH); }
  // cells: list of [x, y]. Shaded across each row; whatever it covers is darkened along the join so parts read apart.
  part(cells, ramp, o = {}) {
    const S = new Set(), lo = {}, hi = {}; for (const [x, y] of cells) if (x >= 0 && y >= 0 && x < PW && y < PH) { S.add(y * PW + x); lo[y] = Math.min(lo[y] ?? 99, x); hi[y] = Math.max(hi[y] ?? -1, x); }
    if (!o.soft) for (const q of S) for (const d of [1, -1, PW, -PW]) { const n = q + d; if (!S.has(n) && this.r[n] && n >= 0) this.i[n] = Math.max(0, Math.min(this.i[n], 1)); }
    for (const q of S) { const y = q / PW | 0, x = q % PW, w = hi[y] - lo[y], t = w ? (x - lo[y]) / w : .3; let i = w < 2 ? (t > .5 ? 2 : 3) : t < .62 ? 3 : t < .93 ? 2 : 1; i += o.k || 0; this.r[q] = ramp; this.i[q] = clamp(i, 0, 4); } return this;
  }
  rows(y, L, ramp, o) { return this.part(L.flatMap(([a, b], j) => { const c = []; for (let x = Math.round(a); x <= Math.round(b); x++) c.push([x, y + j]); return c; }), ramp, o); }
  limb(P, w, ramp, o) { const c = []; for (let s = 1; s < P.length; s++) { const [a, b] = P[s - 1], [x, y] = P[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b)))); for (let q = 0; q <= n; q++) { const X = Math.round(lerp(a, x, q / n)), Y = Math.round(lerp(b, y, q / n)), v = Math.abs(y - b) >= Math.abs(x - a); for (let i = 0; i < w; i++) c.push(v ? [X + i, Y] : [X, Y + i], v ? [X + i, Y] : [X + 1, Y + i]); } } return this.part(c, ramp, o); }
  dot(x, y, ramp, i = 3) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < PW && y < PH) { this.r[y * PW + x] = ramp; this.i[y * PW + x] = i; } return this; }
  done() { const c = mkCanvas(PW, PH), k = c.getContext('2d'), im = k.createImageData(PW, PH), f = (n, x, dx) => x + dx >= 0 && x + dx < PW && this.r[n]; for (let n = 0; n < PW * PH; n++) { const x = n % PW, q = this.r[n] ? this.r[n][this.i[n]] : f(n + 1, x, 1) || f(n - 1, x, -1) || f(n + PW, x, 0) || f(n - PW, x, 0) ? OUTL : null; if (q) im.data.set([q[0], q[1], q[2], 255], n * 4); } k.putImageData(im, 0, 0); return c; }
}
// hats sit on a head whose left edge is x, top row y, width w. v: F front, B back, S side, D and U three-quarter
function hat(f, L, v, x, y, w) {
  const X = L.x, r = x + w - 1, m = x + w / 2, Z = L.z || X, dome = (a, b, ins = 1) => f.rows(y - 1, Array.from({ length: a }, (_, i) => i === 0 ? [x + ins + 1, r - ins - 1] : i === 1 ? [x + ins - 1, r - ins + 1] : [x, r]), X, b);
  if (L.hat === 'helm') { dome(4); f.dot(x + 2, y, X, 4).dot(x + 3, y, X, 4).dot(x + 2, y + 1, X, 4); for (let j = 3; j < 6; j++) { if (v !== 'S' && v !== 'D') f.dot(x, y + j, X, 2); f.dot(r, y + j, X, 1); if (v === 'S') f.dot(r - 1, y + j, X, 2).dot(r - 2, y + j, X, 2); } if (v === 'B' || v === 'U') f.rows(y + 3, [[x, r], [x + 1, r]], X); if (L.r) f.rows(y - 3, v === 'S' || v === 'D' || v === 'U' ? [[m - 1, m + 1], [m - 2, r]] : [[m - 1, m], [m - 1, m]], L.r); }
  else if (L.hat === 'mage') { const c = []; for (let k = 0; k < 10; k++) { const q = (w - 1) * (1 - k / 11), o = k * k / 28; c.unshift([m - q / 2 + o - .4, m + q / 2 + o - .6]); } f.rows(y - 8, c, X); f.rows(y + 1, [[x, r]], Z); f.rows(y + 2, [[x - 3, r + 3]], X); }
  else if (L.hat === 'cap') { dome(3); f.dot(x + 2, y, X, 4).rows(y + 2, [[x - (v === 'S' || v === 'D' ? 3 : 1), r + (v === 'S' ? 0 : 1)]], X, { k: -1 }); if (L.r) f.dot(r, y - 1, L.r).dot(r, y - 2, L.r).dot(r + 1, y - 2, L.r).dot(r + 1, y - 3, L.r, 4).dot(r + 2, y - 4, L.r, 4); }
  else if (L.hat === 'horn') { dome(4); const H = BONE; for (const [s, e] of v === 'S' ? [[1, m]] : [[-1, x], [1, r]]) for (const [a, b, i] of [[1, 1, 2], [2, 0, 3], [2, -1, 3], [3, -2, 4]]) f.dot(e + s * a, y + b, H, i); if (v !== 'B' && v !== 'U') f.rows(y + 1, v === 'S' ? [[x, x + 1], [x, x + 1]] : [[m - 1, m], [m - 1, m]], Z); }
  else if (L.hat === 'crown') { f.rows(y + 1, [[x, r], [x, r]], Z); for (let a = x; a <= r; a += 2) f.dot(a, y, Z, 4); if (v !== 'B' && v !== 'U') f.dot(v === 'S' ? x + 1 : m - (v === 'D' ? 2 : 1), y + 1, X, 4).dot(v === 'S' ? x + 1 : m - (v === 'D' ? 2 : 1), y, X, 3); }
  else if (L.hat === 'fillet') { f.rows(y + 2, [[x, r]], X); if (v !== 'B' && v !== 'U') f.dot(v === 'S' ? x + 1 : m - 1, y + 2, Z, 4); }
  else if (L.hat === 'kasa') f.rows(y - 3, [[m - 1, m], [m - 3, m + 2], [m - 5, m + 4], [x - 2, r + 2], [x - 4, r + 4]], X);
  else if (L.hat === 'band') { f.rows(y + 2, [[x, r]], X); if (v === 'B') f.dot(m, y + 3, X).dot(m, y + 4, X, 2).dot(m - 1, y + 4, X); else f.dot(r + 1, y + 2, X, 2).dot(r + 2, y + 3, X, 3).dot(r + 2, y + 4, X, 2); }
}
function head(f, C, v, x, y) { // C: body, colours and look
  const { q, sk, hr, L } = C, w = q.hw, h = q.hh, r = x + w - 1, far = v === 'B' || v === 'U', ear = a => { f.dot(a, y + 5, sk, 2).dot(a, y + 4, sk, 3); };
  const hood = L.hood, H = hood || hr;
  const lng = C.long && !hood; if (lng && !far) { if (v === 'S') f.rows(y + 3, Array.from({ length: h }, (_, i) => [r - 2, r + (i > 1 && i < 6 ? 1 : 0)]), H); else for (const [a, b] of v === 'D' ? [[r, r + 1]] : [[x - 1, x], [r, r + 1]]) f.rows(y + 3, Array.from({ length: h - 1 }, () => [a, b]), H, { k: -1 }); }
  if (!far && q.nk) f.rows(y + h, [[x + w / 2 - 1.4, x + w / 2 + .4]], sk, { k: -1 });
  f.rows(y, Array.from({ length: h }, (_, i) => { const s = i === 0 ? 2 : i === 1 || i === h - 2 ? (i === 1 ? 1 : 0) : i === h - 1 ? 1 : 0; return [x + s, r - s]; }), H); f.dot(x + 2, y + 1, H, 4).dot(x + 3, y + 1, H, 4).dot(x + 2, y + 2, H, 4);
  if (v === 'B') { if (lng) f.rows(y + h - 1, [[x, r], [x, r], [x, r], [x + 1, r - 1], [x + 1, r - 1], [x + 2, r - 2]], H); else if (q.nk) f.rows(y + h, [[x + 3, r - 3]], sk, { k: -1 }); if (!hood && !C.hat0) { ear(x); ear(r); } }
  else if (v === 'U') { f.rows(y + 4, [[x, x + 1], [x, x + 1], [x + 1, x + 2]], sk); if (!hood) ear(x + 2); if (lng) f.rows(y + h - 1, [[x + 2, r], [x + 2, r], [x + 2, r], [x + 3, r], [x + 3, r - 1]], H); }
  else {
    const a = v === 'F' ? x + 1 : x, b = v === 'F' ? r - 1 : v === 'D' ? r - 2 : x + 3, e = y + 4; f.rows(y + 3, [[a + 1, b - 1], [a, b], [a, b], [a, b], [a + 1, b - (v === 'F' ? 1 : 0)]], sk, { soft: 1 });
    if (L.mask) f.rows(y + 6, [[a, b], [a + 1, b - (v === 'F' ? 1 : 0)]], L.mask, { soft: 1 });
    const E = v === 'S' ? [x + 1] : v === 'D' ? [x + 1, x + 4] : [x + 2, r - 2]; for (const c of E) f.dot(c, e, INK).dot(c, e + 1, INK);
    if (v === 'S') f.dot(x - 1, y + 5, sk, 3);
    if (!hood) { if (v === 'F') { ear(x); ear(r); } else ear(v === 'S' ? x + 4 : r - 1); }
  }
  if (C.gear.c === 'moon') { const M = flat([250, 240, 170]), a = v === 'S' ? x + 4 : v === 'D' ? r : v === 'U' ? x + 3 : x - 1; f.dot(a, y + 6, M).dot(a, y + 7, M); }
  if (L.hat && L.x) hat(f, L, v, x, y, w);
}
// the weapon in hand; (hx, hy) is the hand, m = -1 draws it reaching right instead of left
function carry(k, id, side, hx, hy, m, sk) {
  const w = IT[id], M = gearCol(id), pts = [], put = (x, y, c) => pts.push([Math.round(hx + (x - hx) * m), Math.round(y), c]), vx = side ? -.8 : -.5, vy = side ? -.6 : -.87, at = (i, c, o = 0) => put(hx + vx * i - vy * o, hy + vy * i + vx * o, c);
  if (w.ty === 'sword' || w.ty === 'dagger') { const L = w.ty === 'sword' ? 13 : 7; for (let i = 0; i <= L; i++) { at(i, i < 2 ? WOOD[2] : M[4]); if (i > 2 && i < L) put(hx + vx * i + 1, hy + vy * i, M[2]); } for (const o of [-1.6, 1.6]) at(2, GOLD[3], o); if (w.ty === 'sword') at(2, GOLD[3]); }
  else if (w.ty === 'rod') { for (let i = 0; i < 9; i++) at(i, WOOD[3]); for (const [a, b, c] of [[0, 0, 4], [1, 0, 3], [0, 1, 3], [1, 1, 2]]) put(hx + vx * 10 + a - .5, hy + vy * 10 + b - .5, M[c]); }
  else if (w.ty === 'staff' || w.ty === 'spear') { const x = hx, t = Math.max(1, hy - 24); for (let y = t + 5; y < 47; y++) put(x, y, WOOD[y & 1 ? 3 : 2]); if (w.ty === 'spear') for (const [a, b, c] of [[0, 0, 4], [0, 1, 4], [-1, 2, 4], [0, 2, 3], [1, 2, 2], [-1, 3, 4], [0, 3, 3], [1, 3, 2], [0, 4, 2], [-1, 6, 1], [1, 6, 1]]) put(x + a, t + b, M[c]); else ['.mmm.', 'm...m', 'm.i.m', 'm...m', '.mmm.'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x + i - 2, t + j, c === 'i' ? [255, 255, 240] : M[i + j < 4 ? 4 : 2]))); put(x, hy, sk[3]); put(x, hy + 1, sk[2]); }
  else if (w.ty === 'bow') for (let j = -9; j <= 9; j++) { put(hx + 1, hy + j, [214, 206, 190]); put(hx - 3 * (1 - (j / 9) ** 2), hy + j, Math.abs(j) < 2 ? WOOD[1] : M[j < 0 ? 4 : 3]); }
  else if (w.ty === 'harp') ['.mmm..', 'm.i.mm', 'm.i.im', 'm.i.im', 'm.i.m.', '.mim..', '..m...'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(hx - 4 + i, hy - 5 + j, c === 'm' ? M[i < 3 ? 4 : 3] : [240, 236, 220])));
  const seen = new Set(pts.map(p => p[0] + ',' + p[1])); k.fillStyle = css(OUTL); for (const [x, y] of pts) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has((x + a) + ',' + (y + b))) k.fillRect(x + a, y + b, 1, 1); for (const [x, y, c] of pts) { k.fillStyle = css(c); k.fillRect(x, y, 1, 1); }
}
// weapons put away: long ones across the back, short ones at the belt. Returns the pixels, and whether the body hides them.
function sling(id, v, top, hip) {
  const w = IT[id], M = gearCol(id), pts = [], put = (x, y, c) => pts.push([Math.round(x), Math.round(y), c]), back = v === 'B' || v === 'U', S = v === 'S', small = w.ty === 'dagger' || w.ty === 'rod';
  if (small) { const s = v === 'B' || v === 'U' ? -1 : 1, x = S ? 15 : 16 + s * 4.5, y = hip - 2; for (let i = 0; i < 8; i++) put(x + (S ? i * .45 : s * i * .35), y + i, w.ty === 'rod' ? i ? WOOD[3] : M[4] : i < 2 ? M[4] : i === 2 ? GOLD[3] : i === 7 ? M[3] : WOOD[i & 1 ? 2 : 1]); if (w.ty === 'rod') { put(x + 1, y, M[3]); put(x, y - 1, M[4]); put(x + 1, y - 1, M[2]); } return { pts, under: 0 }; }
  if (w.ty === 'harp') { const x = S ? 17 : v === 'F' ? 20 : v === 'D' ? 19 : 13, y = top - (back ? -1 : 2); ['.mmm..', 'm.i.mm', 'm.i.im', 'm.i.im', 'm.i.m.', '.mim..', '..m...'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x + i, y + j, c === 'm' ? M[i < 3 ? 4 : 3] : [240, 236, 220]))); return { pts, under: !back }; }
  // a line from over the right shoulder to beside the left hip
  const [x0, y0, x1, y1] = S ? [18, top - 4, 22, hip + 6] : back ? [22, top - 4, 9, hip + 4] : [v === 'D' ? 10 : 9, top - 4, 22, hip + 4], n = Math.ceil(y1 - y0), at = (t, c, o = 0) => put(lerp(x0, x1, t) + o, lerp(y0, y1, t), c);
  if (w.ty === 'sword') for (let i = 0; i <= n; i++) { const t = i / n; at(t, i < 3 ? M[4] : i === 3 ? GOLD[3] : i > n - 2 ? M[3] : WOOD[2]); if (i === 3) { at(t, GOLD[3], -1); at(t, GOLD[3], 1); at(t, GOLD[2], 2); } else if (i > 3) at(t, i > n - 2 ? M[2] : WOOD[1], 1); }
  else if (w.ty === 'bow') for (let i = -1; i <= n + 1; i++) { const t = i / n, b = 4 * (1 - (t * 2 - 1) ** 2); at(t, [214, 206, 190]); at(t, Math.abs(t - .5) < .1 ? WOOD[1] : M[t < .5 ? 4 : 3], (back ? 1 : S ? 1 : -1) * Math.max(0, b)); }
  else if (w.ty === 'spear') { for (let i = -4; i <= n + 4; i++) at(i / n, WOOD[i & 1 ? 3 : 2]); for (const [a, i, c] of [[0, -9, 4], [0, -8, 4], [-1, -7, 4], [0, -7, 3], [1, -7, 2], [-1, -6, 4], [0, -6, 3], [1, -6, 2], [0, -5, 2]]) at(i / n, M[c], a); }
  return { pts, under: !back };
}
// pose: one of the eight directions + 0,1,2 (standing, two strides)  |  kneel0, cast0, swing0
function heroSprite(id, hair, skin, look, pose, gear, long) {
  gear = gear || {}; const key = `${id}|${pose}|${gear.w}|${gear.a}|${gear.c}|${gear.away ? 1 : 0}`; if (spriteCache[key]) return spriteCache[key];
  const q = BODY, base = typeof look === 'string' ? JOBLOOK[look] : look, L = { ...base }, sk = skin || R(26, .6, .72), hr = hair, act = /^(kneel|cast|swing)/.test(pose) ? pose.slice(0, -1) : '', dir = act ? (act === 'cast' ? 'down' : 'left') : pose.slice(0, -1), f_ = act ? 0 : +pose.slice(-1);
  const v = { down: 'F', up: 'B', left: 'S', right: 'S', dl: 'D', dr: 'D', ul: 'U', ur: 'U' }[dir], flip = dir === 'right' || dir === 'dr' || dir === 'ur', S = v === 'S', back = v === 'B' || v === 'U', diag = v === 'D' || v === 'U', f = new Fig();
  // ---- equipment changes the materials ----
  const A = gear.a && IT[gear.a], W_ = gear.w && IT[gear.w], am = A && (A.tier > 0 || A.uq) ? gearCol(gear.a) : null, heavy = am && A.ty === 'heavy', light = am && A.ty === 'light', robeA = am && A.ty === 'robe';
  let cloth = L.c, sleeve = L.c, trim = am ? am : L.t, boot = L.b || WOOD, hand_ = sk; const legs = L.robe ? L.c : L.p;
  if (heavy) { cloth = am; boot = am; if (L.hat === 'helm') L.x = am; trim = L.t === STEEL ? L.c : L.t; } if (light) boot = am; if (gear.c === 'boots') boot = R(4, .75, .5);
  const fist = W_ && W_.ty === 'fist' ? gearCol(gear.w) : gear.c === 'gaunt' ? R(26, .5, .42) : null; if (fist) hand_ = fist;
  const C = { q, sk, hr, L, gear, long, hat0: L.hat === 'helm' };
  // ---- skeleton ----
  const drop = act === 'kneel' ? Math.max(2, Math.round(q.leg * .42)) : 0, bob = f_ && S ? 1 : 0, hip = 47 - q.leg + drop, top = hip - q.tor, tw_ = S ? Math.round(q.sw * .7) : diag ? q.sw - 1 : q.sw, tx = Math.round(16 - tw_ / 2), tr = tx + tw_ - 1, hx = Math.round(16 - q.hw / 2) - (S ? 1 : 0) - (v === 'D' ? 1 : 0), hy = top - q.nk - q.hh, len = q.tor + 1, aw = q.aw;
  const cape = gear.c === 'emberc' ? R(10, .8, .46) : gear.c === 'frostc' ? R(210, .12, .84) : null, capeRows = (a, b, g2) => Array.from({ length: 45 - top }, (_, i) => [a - i * g2 / 26, b + i * g2 / 26]);
  if (cape && !back) f.rows(top, S ? Array.from({ length: 45 - top }, (_, i) => [tr - 1, tr + 2 + i / 7]) : capeRows(tx - aw, tr + aw, 2), cape, { k: -1 });
  // ---- legs ----
  const leg = (x, dx, lift, k) => { const y1 = 46 - lift, b0 = Math.max(hip, y1 - 4), t = y => (y - hip) / Math.max(1, y1 - hip), w = q.lw + (S ? 1 : 0); f.limb([[x, hip], [x + dx, y1]], w, legs, { k }); f.limb([[x + dx * t(b0), b0], [x + dx, y1]], w, boot, { k }); const toe = S ? [-2, w - 1] : diag ? [v === 'D' ? -1 : 0, w - 1] : [0, w - 1]; f.rows(y1, [[x + dx + toe[0], x + dx + toe[1]]], boot, { k, soft: 1 }); };
  const robe = L.robe, st = robe ? Math.min(2, q.st) : q.st, sgn = f_ === 1 ? 1 : f_ === 2 ? -1 : 0;
  if (act === 'kneel') { const x = 14; f.limb([[x + 3, hip], [x + 2, 45], [x + 7, 45]], q.lw, legs, { k: -1 }).limb([[x + 6, 45], [x + 8, 45]], 2, boot, { k: -1 }).limb([[x, hip], [x - 4, hip + 1], [x - 4, 46]], q.lw, legs).rows(45, [[x - 5, x - 4 + q.lw - 1], [x - 6, x - 4 + q.lw - 1]], boot); }
  else if (S) { const x = 16 - Math.round((q.lw + 1) / 2), a = act === 'swing' ? 1 : sgn; leg(x, a * st, a < 0 ? 0 : a > 0 ? 1 : 0, -1); leg(x, -a * st, a < 0 ? 1 : 0, 0); }
  else { const xl = 16 - q.lw - 1, xr = 17, d2 = diag ? Math.ceil(st / 2) : 0; leg(xl, -sgn * d2, sgn > 0 && !diag ? 2 : sgn < 0 && diag ? 1 : 0, sgn > 0 && !diag ? -1 : 0); leg(xr, sgn * d2, sgn < 0 && !diag ? 2 : sgn > 0 && diag ? 1 : 0, sgn < 0 && !diag ? -1 : 0); }
  // ---- arms: shoulder, elbow, hand ----
  const hands = {}, arm = (n, P, k = 0) => { const [x, y] = P[P.length - 1]; f.limb(P, aw, sleeve, { k }); if (heavy || robeA || fist) f.limb([P[P.length - 1], [lerp(x, P[P.length - 2][0], .35), lerp(y, P[P.length - 2][1], .35)]], aw, fist || am, { k: k - (robeA ? 1 : 0), soft: 1 }); f.rows(y, [[x, x + aw - 1], [x, x + aw - 1]], hand_, { k, soft: 1 }); hands[n] = [x + (aw > 2 ? 1 : 0), y + 1]; if (n === 'r' && (gear.c === 'copper' || gear.c === 'leech')) { const z = flat(gear.c === 'leech' ? [226, 50, 90] : [240, 150, 70]); f.dot(x, y, z).dot(x + 1, y, z); } };
  const pad = (x, w) => { if (heavy) f.rows(top, [[x + .6, x + w - 1.6], [x, x + w - 1], [x, x + w - 1]], am, { k: 1 }); else if (light) f.rows(top, [[x, x + w - 1], [x, x + w - 1]], am); else if (robeA) f.rows(top, [[x, x + w - 1], [x, x + w - 1]], am); };
  const sh = top + 1, al = tx - aw, ar = tr + 1, low = top + len, away = W_ && gear.away && !['fist', 'staff'].includes(W_.ty) && !act, holds = W_ && W_.ty !== 'fist' && !away;
  const L_arm = k => { if (act === 'cast') arm('l', [[al, sh], [al - 2, sh - 1], [al - 3, sh - 8]], k); else arm('l', holds && v === 'F' ? [[al, sh], [al - 1, sh + len * .55], [al - 2, low - 3]] : [[al, sh], [al - (sgn > 0 ? 0 : .5), low - (sgn < 0 ? 2 : 0)]], k); pad(al - (heavy ? 1 : 0), aw + 2); }, R_arm = k => { if (act === 'cast') arm('r', [[ar, sh], [ar + 2, sh - 1], [ar + 3, sh - 8]], k); else arm('r', holds && back ? [[ar, sh], [ar + 1, sh + len * .55], [ar + 2, low - 3]] : [[ar, sh], [ar, low - (sgn > 0 ? 2 : 0)]], k); pad(ar - 1, aw + (heavy ? 2 : 1)); };
  if (S && act !== 'swing') { const s = Math.min(3, q.st - 1); arm('far', holds ? [[15, sh + 1], [12, sh + len * .5], [9, low - 4]] : [[15, sh + 1], [15 + (sgn ? -sgn * -s : 0) - 1, low - 1]], -1); } if (S && act === 'swing') arm('far', [[16, sh + 1], [19, low - 2]], -1);
  if (v === 'D') { const o = al; arm('l', holds ? [[o + 1, sh], [o, sh + len * .5], [o - 2, low - 4]] : [[o + 1, sh], [o + 1 - sgn, low - 1]], -1); } if (v === 'U') arm('r', holds ? [[ar - 1, sh], [ar + 1, sh + len * .5], [ar + 2, low - 3]] : [[ar - 1, sh], [ar - 1 + sgn, low - 1]], -1);
  // ---- body ----
  const T_ = Array.from({ length: q.tor }, (_, i) => { const z = i === 0 && !S ? 1 : 0, wst = i > q.tor * .45 && i < q.tor - 1 ? (i > q.tor * .6 && S ? 0 : 1) : 0; return [tx + z + (S ? 0 : wst), tr - z - wst]; });
  if (robe) { const n = 46 - hip - (act === 'kneel' ? 0 : 1); f.rows(top, [...T_, ...Array.from({ length: n }, (_, i) => [tx - (S ? i * 2.5 / n : i * 2 / n) - (sgn > 0 && S ? i / n : 0) - (act === 'kneel' ? i * 3 / n : 0), tr + (S ? i * 2.5 / n : i * 2 / n) + (sgn < 0 && S ? i / n : 0) + (act === 'kneel' ? i * 4 / n : 0)])], cloth); for (let y = hip + 2; y < 45; y++) f.dot(16 + (sgn ? sgn : 0), y, cloth, 1); f.rows(45, [[tx - 2 - (act === 'kneel' ? 3 : 0), tr + 2 + (act === 'kneel' ? 4 : 0)]], robeA ? am : trim, { soft: 1 }); }
  else f.rows(top, [...T_, ...Array.from({ length: heavy ? 2 : 3 }, (_, i) => [tx, tr])], cloth);
  f.rows(hip - 1, [T_[q.tor - 1]], trim, { soft: 1 }); if (!back) f.dot(S ? tx + 1 : 16 - (v === 'D' ? 2 : 1), hip - 1, GOLD, 4);
  if (heavy) { f.rows(top + 2, [[tx + 1, tx + 2], [tx + 1, tx + 1]], am, { k: 1, soft: 1 }); if (!S) for (let y = top + 2; y < hip - 2; y++) f.dot(16 - (v === 'D' ? 1 : 0), y, am, 1); }
  else if (light) for (let i = 1; i < q.tor - 1; i++) { const a = back ? tr - 1 - i * (tw_ - 2) / q.tor : tx + 1 + i * (tw_ - 2) / q.tor; f.dot(a, top + i, am, 4).dot(a + 1, top + i, am, 2); }
  else if (robeA) f.rows(top, [[tx, tr], [tx, tr]], am, { soft: 1 }); else if (v !== 'B') f.dot(S ? tx : 15, top, L.t, 3).dot(S ? tx + 1 : 16, top, L.t, 2);
  const neck = { heart: [255, 80, 110], star: [255, 236, 130], antivenom: [120, 240, 150], watchlan: [255, 196, 70], circlet: [200, 150, 255], veilember: [255, 120, 60], foxcharm: [240, 140, 60], drover: [230, 190, 90], halla: [120, 220, 255] }[gear.c];
  if (cape && back) f.rows(top, capeRows(tx - 1, tr + 1, 4), cape);
  if (v === 'F' || v === 'B') { L_arm(0); R_arm(0); }
  if (v === 'D') { arm('r', [[ar - 1, sh], [ar - 1 + sgn * .5, low - (sgn ? 1 : 0)]]); pad(ar - 2, aw + 2); } if (v === 'U') { arm('l', [[al + 1, sh], [al + 1 - sgn, low - (sgn ? 1 : 0)]]); pad(al, aw + 2); }
  head(f, C, v, hx, hy + (act === 'kneel' ? 1 : 0));
  if (neck && !back) { const x = S ? tx : 15 - (v === 'D' ? 1 : 0), y = top + 2, z = flat(neck); f.dot(x, y, z).dot(x + 1, y, z).dot(x, y + 1, z).dot(x + 1, y + 1, z); }
  if (S) { const x = 16 - Math.floor(aw / 2), s = Math.min(3, q.st - 1); if (act === 'swing') arm('r', [[x, sh], [x - 4, sh], [x - 8, sh - 3]]); else arm('r', [[x, sh], [x + (sgn ? sgn * s * .4 : 0), sh + len * .5], [x + sgn * s, low - (sgn ? 1 : 0)]]); pad(x - 1, aw + 2); if (cape) f.rows(top, [[tx + 1, tr + 2], [tx + 2, tr + 2]], cape); }
  if (away && !/dagger|rod/.test(W_.ty) && !back && !S) for (let i = 0; i < q.tor - 1; i++) f.dot(tx + (i + .5) * (tw_ - 1) / (q.tor - 1), top + i, WOOD, 1); // the strap
  if (gear.c === 'frostc') for (let x = tx - 1; x <= tr + 1; x++) if (x % 3) f.dot(x, top + (x & 1), cape, 4);
  const c = f.done(), k = c.getContext('2d'); if (holds && act !== 'swing' && act !== 'cast') { const rt = back, h = S ? hands.far : rt ? hands.r : hands.l; carry(k, gear.w, S || diag, h[0] + (rt ? 1 : 0), h[1], rt ? -1 : 1, hand_); }
  if (away) { const { pts, under } = sling(gear.w, v, top, hip), seen = new Set(pts.map(p => p[0] + ',' + p[1])), ink = () => { for (const [x, y] of pts) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has((x + a) + ',' + (y + b))) { k.fillStyle = css(OUTL); k.fillRect(x + a, y + b, 1, 1); } }, paint_ = () => { for (const [x, y, c] of pts) { k.fillStyle = css(c); k.fillRect(x, y, 1, 1); } }; if (under) { k.globalCompositeOperation = 'destination-over'; paint_(); ink(); k.globalCompositeOperation = 'source-over'; } else { ink(); paint_(); } }
  const h = hands[S ? 'r' : back ? 'r' : 'l']; let out = c; if (flip) { out = mkCanvas(PW, PH); const n = out.getContext('2d'); n.translate(PW, 0); n.scale(-1, 1); n.drawImage(c, 0, 0); }
  out.hand = flip ? [PW - 1 - h[0], h[1]] : h; out.top = hy; return spriteCache[key] = out;
}
const HAIR = { Wren: R(18, .65, .42), Bram: R(42, .7, .55), Sorrel: R(285, .4, .48), Odo: R(200, .25, .32) }, SKIN = { Wren: R(26, .6, .72), Bram: R(24, .5, .66), Sorrel: R(24, .5, .5), Odo: R(28, .55, .7) };
const kid = c => c.id || c.n; // who somebody is, whatever the player has named them
const hero = (c, pose, bare, away) => // bare: no weapon at all, away: slung as in towns
  heroSprite(kid(c) + c.job, HAIR[kid(c)], SKIN[kid(c)], c.job, pose, { w: bare && c.w && IT[c.w].ty !== 'fist' ? null : c.w, a: c.a, c: c.c, away });
const folkSprite = (i, pose) => heroSprite('folk' + i, R([20, 45, 0, 210, 30, 60][i % 6], [.5, .6, 0, .1, .4, .2][i % 6], [.3, .55, .75, .25, .4, .5][i % 6]), R(26, .5, [.72, .55, .66][i % 3]), FOLK[i % FOLK.length], pose, null, i % 2);
