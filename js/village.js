'use strict';
// ---------- Villages that stand in the open world at full size: no loading, no fade, you just walk in ----------
// Inside one the party is in 'town' mode and counts in village paces, exactly as in any other town; out on the land it counts in world paces.
// Crossing the edge only swaps one for the other (hop), and both are drawn as one place, so nothing shows.
// Each town has the spot in its plan where the road on the chart arrives: beside the hall, at the south gate, or along the lower street.
const OPENTOWN = { hearth: [20, 9], salt: [15, 20], high: [15, 18], fen: [18, 18], sun: [20, 9], frost: [18, 18], cind: [12, 18], lantern: [15, 25] }, VILS = [];
const OUTER = 16; // the fields, or the school's lake, reach this far beyond the plan
const land = () => F.mode === 'world' || !!(F.map && F.map.open), LX = () => F.map && F.map.open ? F.map.ox : 0, LY = () => F.map && F.map.open ? F.map.oy : 0, WX = () => P.x + LX(), WY = () => P.y + LY(); // WX, WY: where the party is in the world, even in a village
const vilIn = (x, y, pad = 0) => VILS.find(v => x >= v.ox - pad && y >= v.oy - pad && x < v.ox + v.w + pad && y < v.oy + v.h + pad);
const vilDist = (v, x, y) => Math.hypot(Math.max(v.ox - x, 0, x - v.ox - v.w + 1), Math.max(v.oy - y, 0, y - v.oy - v.h + 1)); // paces from the edge; 0 inside
const vilNear = d => VILS.filter(v => vilDist(v, WX(), WY()) < d), folkOf = v => v.m || (v.m = buildTown(v.t)); // its people are met afresh each time you come back from far away
function layVillages() {
  for (const t of TOWNS) if (OPENTOWN[t.id]) { const [a, b] = OPENTOWN[t.id], m = buildTown(t), v = { t, ox: t.wx - a, oy: t.wy - b, w: m.w, h: m.h, g: m.g, path: m.path, tile: m.tile, farms: [], m: null, met: 0 }; VILS.push(v); delete w.at[wi(t.wx, t.wy)]; spot(v.ox + 15, v.oy + 13, 22); }
}
// ---- farmland: fenced fields round every village, where there is room between the roads, the rocks and the sea ----
const FIELDS = [[-14, 0, 11, 8], [33, 11, 11, 9], [19, 29, 11, 8], [-14, 11, 11, 9], [0, 29, 11, 8], [33, 0, 11, 8], [0, -11, 11, 8], [33, 22, 11, 8], [-14, 22, 11, 8], [23, -11, 11, 8]], MAXFARM = 6;
const CROPS = { // nothing grows in the desert or the snow
  vale: ['wheat', 'cabbage', 'corn'], mire: ['pumpkin', 'reeds'], ash: ['pepper', 'pumpkin'] };
prop('wheat', 16, 16, s => { const a = R(44, .72, .56); for (const [x, t] of [[3.4, 3], [8, 1.6], [12.6, 3.4]]) { s.poly([[x - 2, 15], [x - 2.6, t + 3], [x, t], [x + 2.6, t + 3], [x + 2, 15]], a, .95, .5); s.line(x - 1, 14, x - 1.2, t + 5, a[1], .35).line(x + 1, 14, x + 1.2, t + 5, a[1], .35).dot(x, t + 2, a[4], .9).dot(x - 1.2, t + 4, a[4], .7).dot(x + 1.2, t + 4, a[3], .7); } });
prop('corn', 16, 20, s => { const a = R(100, .5, .42); for (const x of [4, 11]) { s.line(x, 19, x, 3, a[2], .8).line(x, 12, x - 3, 7, a[3], .7).line(x, 14, x + 3, 9, a[3], .7).line(x, 8, x + 2, 3, a[4], .6); s.blob(x + 1, 9, 1.5, 2.6, R(48, .8, .6)); } });
prop('cabbage', 16, 11, s => { const a = R(112, .45, .5); for (const x of [4.2, 11.6]) { s.blob(x, 7, 3.6, 3.2, a); s.line(x - 2, 5.5, x, 8, a[1], .4).line(x + 2, 5.5, x, 8, a[1], .4); } });
prop('pumpkin', 16, 11, s => { const a = R(26, .85, .52); for (const [x, y, r] of [[4.4, 7, 3.8], [12, 7.8, 3]]) { s.blob(x, y, r, r * .82, a); s.line(x, y - 2, x, y + 2, a[1], .4).line(x, y - r * .8, x + 1, y - r * .8 - 2, R(100, .4, .36)[2], .6); } });
prop('pepper', 16, 14, s => { const a = R(90, .3, .36); for (const x of [4.2, 11.6]) { s.blob(x, 6, 3.4, 3.4, a).line(x, 13, x, 8, a[1], .6); for (const [i, j] of [[-2, 6], [1.4, 4.6], [.6, 8.4]]) s.dot(x + i, j, [240, 70, 40], 1.1); } });
prop('reeds', 16, 19, s => { const a = R(78, .4, .46); for (let i = 0; i < 6; i++) { const x = 2.5 + i * 2.2, t = 2 + hash(i, 8, 95) * 5; s.line(x, 18, x + (i % 3 - 1), t + 2, a[1 + i % 3], .55); if (i % 2) s.blob(x + (i % 3 - 1), t + 2, .9, 2, WOOD); } });
prop('scarecrow', 22, 28, s => { s.limb(11, 9, .9, 11, 27, 1, WOOD).limb(2, 13, .8, 20, 13, .8, WOOD); s.poly([[5, 11], [17, 11], [15, 21], [7, 21]], R(212, .35, .46), 1, .5); s.blob(11, 7, 3.4, 3.4, R(40, .5, .68)); s.poly([[4, 5], [18, 5], [14, 4], [13, 0], [9, 0], [8, 4]], R(28, .5, .36), 1, .6); s.dot(9.8, 7, BLK, .6).dot(12.4, 7, BLK, .6); });
prop('hay', 24, 18, s => { const a = R(46, .6, .58); s.blob(12, 10, 10.5, 7.6, a); for (let i = 0; i < 9; i++) s.line(3 + i * 2, 8 + (i % 3) * 2, 6 + i * 1.8, 7 + (i % 4) * 2, a[1 + (i % 2) * 2], .4); });
const FARMBITS = ['wheat', 'corn', 'cabbage', 'pumpkin', 'pepper', 'reeds', 'scarecrow', 'hay'], FENCE = 3, CROP = 4, SCARE = 5, HAY = 6; // what stands on a tile, after 1 tree and 2 mountain
function layFarms() {
  for (const v of VILS) { const C_ = CROPS[v.t.r]; if (v.t.isle || !C_) continue;
    for (const [a, b, c, d] of FIELDS) {
      if (v.farms.length >= MAXFARM) break; const x = v.ox + a, y = v.oy + b; let ok = inW(x - 2, y - 2) && inW(x + c + 2, y + d + 2);
      for (let j = 0; ok && j <= d; j += 2) for (let i = 0; i <= c; i += 2) { const X = x + i, Y = y + j, L = lanesAt.get(oi(blockOf(X), blockOf(Y))), q = oi(Math.round(X / MZ), Math.round(Y / MZ)); if (L && toLane(L, X, Y) < 6 || CHART.t[q] < 2 || CHART.o[q] === 2) { ok = false; break; } }
      if (ok) { v.farms.push({ x, y, w: c, h: d, c: C_[(v.farms.length + (C_.length > 2 ? v.farms.length / 3 | 0 : 0)) % C_.length], side: a < 0 || a > 30 }); spot(x + c / 2, y + d / 2, 8); }
    }
  }
}
// what the fields put on a tile: nothing, or [ground, thing]
function farmTile(v, x, y, t) {
  for (const f of v.farms) { const a = x - f.x, b = y - f.y; if (a < 0 || b < 0 || a >= f.w || b >= f.h) continue;
    if (a && b && a < f.w - 1 && b < f.h - 1) return [T.FARM, a === (f.w >> 1) && b === (f.h >> 1) ? SCARE : a === 1 && b === 1 ? HAY : CROP]; const m = f.side ? b - (f.h >> 1) : a - (f.w >> 1), end = f.side ? !a || a === f.w - 1 : !b || b === f.h - 1; return [t, end && (m === 0 || m === -1) && (f.side ? b && b < f.h - 1 : a && a < f.w - 1) ? 0 : FENCE]; } // a gateway at each end
  return null;
}
const cropAt = (x, y) => { for (const v of VILS) for (const f of v.farms) if (x >= f.x && y >= f.y && x < f.x + f.w && y < f.y + f.h) return f.c; return 'wheat'; };
// the ground of a village, and the beaten track that leads out of its gate. Returns [ground, thing standing there]
function vilGround(v, x, y, t, o) { const a = x - v.ox, b = y - v.oy, in_ = a >= 0 && b >= 0 && a < v.w && b < v.h;
  if (v.tile) { const q = v.tile(a, b); return q < 0 ? [t, o] : [q, 0]; }
  if (in_) { const rd = v.path[b * v.w + a] || t === T.ROAD; return [rd ? T.ROAD : t, !rd && v.g[b * v.w + a] !== 1 && (a < 2 || a > v.w - 3 || b < 2 || b > v.h - 2) && hash(x, y, 92) < .2 ? 1 : 0]; }
  const f = farmTile(v, x, y, t); if (f) return f; const u = vilTrack(v, x, y, t); return [u, u === T.ROAD ? 0 : o]; }
function vilTrack(v, x, y, t) { const a = x - v.ox, b = y - v.oy; return b >= v.h && (a === 14 || a === 15) && b - v.h < 2 + hash(x, 7, 91) * 4 ? T.ROAD : t; }
const vilWall = (x, y) => { const v = vilIn(x, y); return v && v.g[(y - v.oy) * v.w + x - v.ox] === 1; };
function hop(dx, dy) { P.px += dx * TS; P.py += dy * TS; P.x += dx; P.y += dy; for (const q of P.trail) { q[0] += dx * TS; q[1] += dy * TS; } }
function walkIn(v) { F.mode = 'town'; F.map = folkOf(v); F.wx = v.t.wx; F.wy = v.t.wy; hop(-v.ox, -v.oy); music('town'); if (!v.met) { v.met = 1; showBanner(v.t.n, REG[v.t.r].n); welcome(v.t.id); save(); } }
function walkOut() { const m = F.map; hop(m.ox, m.oy); F.mode = 'world'; F.map = null; F.wx = P.x; F.wy = P.y; spawnT = 1800; }
function vilStep() { for (const v of VILS) { const d = vilDist(v, WX(), WY()); if (d > 25) v.met = 0; if (d > 50) v.m = null; } music(vilNear(14).length ? 'town' : 'world'); }
const gateOf = t => { const v = VILS.find(v => v.t === t); return v ? { x: v.ox + 15, y: v.oy + 13, n: t.isle ? 'the great lantern of ' + t.n : 'the well in ' + t.n } : { x: t.wx, y: t.wy, n: 'the gate of ' + t.n }; }; // where directions start from
