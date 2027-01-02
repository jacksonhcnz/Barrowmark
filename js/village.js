'use strict';
// ---------- Villages that stand in the open world at full size: no loading, no fade, you just walk in ----------
// Inside one the party is in 'town' mode and counts in village paces, exactly as in any other town; out on the land it counts in world paces.
// Crossing the edge only swaps one for the other (hop), and both are drawn as one place, so nothing shows.
// To open up another town, add it here: the number is the spot in its 30 by 26 plan where the road on the chart arrives.
const OPENTOWN = { hearth: [20, 9] }, VILS = [];
const land = () => F.mode === 'world' || !!(F.map && F.map.open), LX = () => F.map && F.map.open ? F.map.ox : 0, LY = () => F.map && F.map.open ? F.map.oy : 0, WX = () => P.x + LX(), WY = () => P.y + LY(); // WX, WY: where the party is in the world, even in a village
const vilIn = (x, y, pad = 0) => VILS.find(v => x >= v.ox - pad && y >= v.oy - pad && x < v.ox + v.w + pad && y < v.oy + v.h + pad);
const vilDist = (v, x, y) => Math.hypot(Math.max(v.ox - x, 0, x - v.ox - v.w + 1), Math.max(v.oy - y, 0, y - v.oy - v.h + 1)); // paces from the edge; 0 inside
const vilNear = d => VILS.filter(v => vilDist(v, WX(), WY()) < d), folkOf = v => v.m || (v.m = buildTown(v.t)); // its people are met afresh each time you come back from far away
function layVillages() {
  for (const t of TOWNS) if (OPENTOWN[t.id]) { const [a, b] = OPENTOWN[t.id], m = buildTown(t), v = { t, ox: t.wx - a, oy: t.wy - b, w: m.w, h: m.h, g: m.g, path: m.path, m: null, met: 0 }; VILS.push(v); delete w.at[wi(t.wx, t.wy)]; spot(v.ox + 15, v.oy + 13, 22); }
}
// the ground of a village, and the beaten track that leads out of its gate
function vilGround(v, x, y, t) { const a = x - v.ox, b = y - v.oy; if (a >= 0 && b >= 0 && a < v.w && b < v.h) return v.path[b * v.w + a] || t === T.ROAD ? T.ROAD : RT[v.t.r]; return b >= v.h && (a === 14 || a === 15) && b - v.h < 2 + hash(x, 7, 91) * 4 ? T.ROAD : t; }
const vilWall = (x, y) => { const v = vilIn(x, y); return v && v.g[(y - v.oy) * v.w + x - v.ox] === 1; };
function hop(dx, dy) { P.px += dx * TS; P.py += dy * TS; P.x += dx; P.y += dy; for (const q of P.trail) { q[0] += dx * TS; q[1] += dy * TS; } }
function walkIn(v) { F.mode = 'town'; F.map = folkOf(v); F.wx = v.t.wx; F.wy = v.t.wy; hop(-v.ox, -v.oy); music('town'); if (!v.met) { v.met = 1; showBanner(v.t.n, REG[v.t.r].n); welcome(v.t.id); save(); } }
function walkOut() { const m = F.map; hop(m.ox, m.oy); F.mode = 'world'; F.map = null; F.wx = P.x; F.wy = P.y; spawnT = 1800; }
function vilStep() { for (const v of VILS) { const d = vilDist(v, WX(), WY()); if (d > 25) v.met = 0; if (d > 50) v.m = null; } music(vilNear(6).length ? 'town' : 'world'); }
const gateOf = t => { const v = VILS.find(v => v.t === t); return v ? { x: v.ox + 15, y: v.oy + 13, n: 'the well in ' + t.n } : { x: t.wx, y: t.wy, n: 'the gate of ' + t.n }; }; // where directions start from
