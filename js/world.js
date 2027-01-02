'use strict';
// ---------- World: the seamless overworld, towns, and generated caves and ruins ----------
// the world is laid out on a small chart (MN squares a side, held in CHART) and every square of it is MZ paces across on foot (w, filled in around the party as it walks)
const MN = 200, MZ = 24, N = MN * MZ, TS = 16, SEED = 7341;
const T = { DEEP: 0, WATER: 1, SAND: 2, GRASS: 3, SNOW: 4, DUNE: 5, MIRE: 6, ASH: 7, ROAD: 8, BRIDGE: 9, STONE: 10, FARM: 11 };
const w = { t: new Uint8Array(N * N), o: new Uint8Array(N * N), r: new Uint8Array(N * N), poi: [], at: {} }; // o: 0 none 1 tree 2 mountain
const RK = ['vale', 'mire', 'dune', 'frost', 'ash'], RT = { vale: T.GRASS, mire: T.MIRE, dune: T.DUNE, frost: T.SNOW, ash: T.ASH };
const CHART = { t: new Uint8Array(MN * MN), o: new Uint8Array(MN * MN), r: new Uint8Array(MN * MN), fix: new Uint8Array(MN * MN) }; // fix: what was changed by hand after the noise. 1 land or water, 2 a mountain removed, 4 region
const oi = (x, y) => y * MN + x, inO = (x, y) => x >= 0 && y >= 0 && x < MN && y < MN, oSolid = (x, y) => { if (!inO(x, y)) return true; const i = oi(x, y); return CHART.t[i] < 2 || CHART.o[i] === 2; };
const wi = (x, y) => y * N + x, inW = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const wSolid = (x, y) => { if (!inW(x, y)) return true; const i = wi(x, y); return w.t[i] < 2 || w.o[i] === 2 || w.o[i] > 2 && w.o[i] !== CROP; };
const START = { x: 0, y: 0 };
// a town on the world map is three tiles wide and two deep, and every one of them leads in
const poiAt = (x, y) => w.at[wi(x, y)] || w.poi.find(p => p.k === 'town' && !OPENTOWN[p.id] && Math.abs(p.x - x) < 2 && (p.y === y || p.y - 1 === y));
const LAND = [[.4, .54, 0], [.6, .44, 0], [.22, .42, 0], [.3, .82, 1], [.18, .72, 1], [.76, .78, 2], [.62, .84, 2], [.42, .14, 3], [.24, .18, 3], [.84, .26, 4], [.86, .42, 4]], WOODS = [.575, .56, .69, .59, .64];
// the shape of the land at a point on the chart: region, ground and mountain. d is a little fine noise, for ragged edges up close
function lay(x, y, d) {
  const u = x / MN, v = y / MN, jx = (fbm(x / 22, y / 22, 40, 3) - .5) * .2 + d * .02, jy = (fbm(x / 22, y / 22, 50, 3) - .5) * .2; let b = 9, r = 0;
  for (const [sx, sy, k] of LAND) { const q = Math.hypot(u + jx - sx, v + jy - sy); if (q < b) { b = q; r = k; } }
  const e = Math.max(Math.abs(u - .5), Math.abs(v - .5)) * 2, rad = Math.max(e, Math.hypot(u - .5, v - .5) * 1.85), el = fbm(x / 26, y / 26, 60, 5) * .85 + .5 - rad ** 3 * .95 + d * .03, lake = fbm(x / 13, y / 13, 90, 3) + d * .03;
  let t = RT[RK[r]]; if (el < .42) t = T.DEEP; else if (el < .5) t = T.WATER; else if (el < .535 && r !== 3) t = T.SAND; else if (lake < .27 && r !== 2) t = T.WATER; if (e > .97) t = T.DEEP;
  return { r, t, m: t > 1 && t !== T.SAND && el > .57 && 1 - Math.abs(fbm(x / 24, y / 24, 120, 4) - .5) * 2 + d * .05 > .925 - (r === 3 || r === 4 ? .02 : 0) };
}
function genWorld() {
  const rg = mkRng(SEED);
  for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) {
    const i = oi(x, y), q = lay(x, y, 0); CHART.r[i] = q.r; CHART.t[i] = q.t; if (q.t > 1 && q.t !== T.SAND) { const f = fbm(x / 9, y / 9, 150, 3); CHART.o[i] = q.m ? 2 : f > WOODS[q.r] && hash(x, y, 5) < .82 ? 1 : 0; }
  }
  const clear = (x, y, q, ter) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (inO(x + i, y + j) && Math.hypot(i, j) <= q + .3) { const k = oi(x + i, y + j); if (CHART.o[k] === 2) CHART.fix[k] |= 2; CHART.o[k] = 0; if (CHART.t[k] < 2) { CHART.t[k] = ter; CHART.fix[k] |= 1; } } };
  for (const t of TOWNS) { if (t.isle) continue; t.wx = Math.round(t.x * MN); t.wy = Math.round(t.y * MN); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { CHART.r[oi(t.wx + i, t.wy + j)] = RK.indexOf(t.r); CHART.fix[oi(t.wx + i, t.wy + j)] |= 4; } clear(t.wx, t.wy, 4, RT[t.r]); w.poi.push({ k: 'town', id: t.id, n: t.n, x: t.wx, y: t.wy, r: t.r, art: t.art }); }
  // roads: cheapest path between towns; they bridge water and cut passes
  const road = (a, b) => {
    const cost = new Float32Array(MN * MN).fill(1e9), prev = new Int32Array(MN * MN).fill(-1), B = []; const pu = (i, c) => { (B[c | 0] = B[c | 0] || []).push(i); }; const s = oi(a.wx, a.wy), e = oi(b.wx, b.wy); cost[s] = 0; pu(s, 0);
    for (let c = 0; c < B.length; c++) { const q = B[c]; if (!q) continue; for (let n = 0; n < q.length; n++) { const i = q[n]; if ((cost[i] | 0) !== c) continue; if (i === e) { c = 1e9; break; } const x = i % MN, y = i / MN | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (!inO(X, Y)) continue; const k = oi(X, Y), tt = CHART.t[k], m = cost[i] + (tt >= 8 ? 1 : tt < 2 ? (tt ? 9 : 16) : CHART.o[k] === 2 ? 13 : 2.2 + noise(X / 5, Y / 5, 77) * 5); if (m < cost[k]) { cost[k] = m; prev[k] = i; pu(k, m); } } } }
    for (let i = e; i >= 0; i = prev[i]) { if (prev[i] >= 0) lane(i, prev[i]); CHART.t[i] = CHART.t[i] < 2 || CHART.t[i] === T.BRIDGE ? T.BRIDGE : T.ROAD; CHART.o[i] = 0; }
  };
  const tw_ = id => TOWNS.find(t => t.id === id); for (const [a, b] of [['hearth', 'salt'], ['hearth', 'high'], ['hearth', 'fen'], ['high', 'sun'], ['high', 'frost'], ['high', 'cind'], ['fen', 'sun']]) road(tw_(a), tw_(b));
  // reachability from the first town
  const reach = new Int32Array(MN * MN).fill(-1), q = [oi(TOWNS[0].wx, TOWNS[0].wy)]; reach[q[0]] = 0; for (let h = 0; h < q.length; h++) { const i = q[h], x = i % MN, y = i / MN | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!oSolid(x + dx, y + dy)) { const k = oi(x + dx, y + dy); if (reach[k] < 0) { reach[k] = reach[i] + 1; q.push(k); } } }
  const far = (x, y, d) => w.poi.every(p => Math.hypot(p.x - x, p.y - y) >= d);
  for (const d of DUN) {
    const t = tw_(d.near); let best = null, bs = -1e9;
    for (let n = 0; n < 5000; n++) { const a = rg() * 6.283, z = lerp(d.dist[0], d.dist[1] + (n > 2500 ? 12 : 0), rg()), x = Math.round(t.wx + Math.cos(a) * z), y = Math.round(t.wy + Math.sin(a) * z); if (x < 3 || y < 3 || x > MN - 4 || y > MN - 4) continue; const i = oi(x, y); if (reach[i] < 0 || CHART.t[i] >= 8 || CHART.t[i] === T.SAND || oSolid(x, y + 1) || !far(x, y, 6)) continue; if (d.r !== 'hollow' && RK[CHART.r[i]] !== d.r) continue; let sc = rg() * 2; if (d.k === 'c' && CHART.o[oi(x, y - 1)] === 2) sc += 3; if (d.k === 'r' && !CHART.o[i]) sc += 1; if (reach[i] > z * 3 + 20) sc -= 3; if (sc > bs) { bs = sc; best = [x, y]; } }
    if (!best) { console.warn('no place for', d.id); continue; } [d.wx, d.wy] = best; CHART.o[oi(d.wx, d.wy)] = 0; CHART.o[oi(d.wx, d.wy + 1)] = 0; if (d.k === 'r') for (const [i, j] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) if (CHART.o[oi(d.wx + i, d.wy + j)] === 1) CHART.o[oi(d.wx + i, d.wy + j)] = 0;
    w.poi.push({ k: 'dun', id: d.id, n: d.n, x: d.wx, y: d.wy, r: d.r, art: d.final ? 'throne' : (d.k === 'c' ? 'c_' : 'r_') + d.r });
  }
  const SN = ['The Shepherd', 'The Lantern', 'The Twins', 'The Drowned Oar', 'The Sleeping Hare', 'The Broken Wheel', 'The Weaver', 'The Long Winter', 'The Coal']; let sn = 0;
  for (let n = 0; n < 9000 && sn < SN.length; n++) { const x = 6 + rg.i(MN - 12), y = 6 + rg.i(MN - 12), i = oi(x, y); if (reach[i] < 0 || CHART.t[i] >= 8 || !far(x, y, 14) || reach[i + MN] < 0 || CHART.o[i + MN]) continue; CHART.o[i] = 0; w.poi.push({ k: 'stone', id: 'stone' + sn, n: SN[sn] + ' Stone', x, y, r: RK[CHART.r[i]], art: 'stone' }); sn++; }
  placeTreasure(reach); placeIsle(road);
  // from chart squares to paces; off the middle of the square, so that nothing stands in rows
  const pace = (v, i, a) => v * MZ + Math.round((hash(i, v, a) - .5) * 12); w.poi.forEach((p, i) => { const own = p.k === 'town' ? townOf(p.id) : p.k === 'dun' ? dun(p.id) : null, town = p.k === 'town'; p.x = town ? p.x * MZ : pace(p.x, i, 31); p.y = town ? p.y * MZ : pace(p.y, i, 32); if (own) { own.mx = own.wx; own.wx = p.x; own.wy = p.y; } w.at[wi(p.x, p.y)] = p; spot(p.x, p.y, town ? 8 : 3); });
  Object.values(TREASURE).forEach((t, i) => { t.wx = pace(t.wx, i, 33); t.wy = pace(t.wy, i, 34); spot(t.wx, t.wy, 2); }); layVillages(); smoothLanes(); layFarms(); START.x = VILS[0].ox + 15; START.y = VILS[0].oy + VILS[0].h + 1;
}
// ---- the ground on foot: the same land as the chart, filled in a block at a time around the party ----
const lanes = new Map(), lanesAt = new Map(), spotsAt = new Map(), filled = new Uint8Array(MN * MN), blockOf = v => Math.floor(v / MZ);
const push_ = (M, k, v) => { const l = M.get(k); l ? l.push(v) : M.set(k, [v]); };
function lane(a, b) { const k = a < b ? a + ',' + b : b + ',' + a; lanes.set(k, a < b ? [a, b] : [b, a]); } // a stretch of road between two chart squares
function spot(x, y, r) { for (let j = blockOf(y - r); j <= blockOf(y + r); j++) for (let i = blockOf(x - r); i <= blockOf(x + r); i++) push_(spotsAt, oi(i, j), [x, y, r]); } // kept clear
const laneAt = new Map(); // where the road runs through a chart square, in paces
function smoothLanes() {
  const near = new Map(); for (const [a, b] of lanes.values()) { push_(near, a, b); push_(near, b, a); }
  for (const [a, l] of near) { const t = TOWNS.find(t => oi(blockOf(t.wx), blockOf(t.wy)) === a); let x = a % MN * 2, y = (a / MN | 0) * 2, n = 2; if (!t) for (const b of l) { x += b % MN; y += b / MN | 0; n++; } laneAt.set(a, { x: x / n * MZ, y: y / n * MZ, n: l.length }); }
  for (const [a, b] of lanes.values()) { const p = laneAt.get(a), q = laneAt.get(b); for (let j = blockOf(Math.min(p.y, q.y) - 7); j <= blockOf(Math.max(p.y, q.y) + 7); j++) for (let i = blockOf(Math.min(p.x, q.x) - 7); i <= blockOf(Math.max(p.x, q.x) + 7); i++) push_(lanesAt, oi(i, j), [p.x, p.y, q.x, q.y]); }
}
const toLane = (l, x, y) => { let b = 99; for (const [a, c, d, e] of l) { const X = d - a, Y = e - c, t = clamp(((x - a) * X + (y - c) * Y) / (X * X + Y * Y || 1), 0, 1), q = Math.hypot(x - a - X * t, y - c - Y * t); if (q < b) b = q; } return b; };
function fill(bx, by) {
  if (!inO(bx, by) || filled[oi(bx, by)]) return; filled[oi(bx, by)] = 1; const L = lanesAt.get(oi(bx, by)), S = spotsAt.get(oi(bx, by)) || [];
  for (let y = by * MZ; y < by * MZ + MZ; y++) for (let x = bx * MZ; x < bx * MZ + MZ; x++) {
    const i = wi(x, y), d = fbm(x / 18, y / 18, 500, 3) - .5, q = lay(x / MZ, y / MZ, d), c = clamp(Math.round((x + d * 16) / MZ), 0, MN - 1) + clamp(Math.round((y + d * 16) / MZ), 0, MN - 1) * MN, fx = CHART.fix[c]; let t = q.t, r = q.r, o = 0;
    if (fx & 4) { if (t === RT[RK[r]]) t = RT[RK[CHART.r[c]]]; r = CHART.r[c]; } if (fx & 1) { t = CHART.t[c] > 7 ? RT[RK[r]] : CHART.t[c]; r = CHART.r[c]; }
    if (t > 1 && t !== T.SAND) { if (q.m && !(fx & 3) && Math.abs(fbm(x / 34, y / 34, 520, 3) - .5) > .028) o = 2; else { const big = fbm(x / MZ / 9, y / MZ / 9, 150, 3) - WOODS[r], g_ = fbm(x / 11, y / 11, 540, 3); if (hash(x, y, 5) < (big > 0 ? g_ > .44 ? .66 : .05 : g_ > (r === 2 ? .7 : .62) ? .4 : .012)) o = 1; } }
    if (L) { const z = toLane(L, x + (noise(x / 11, y / 11, 560) - .5) * 7, y + (noise(x / 11, y / 11, 570) - .5) * 7); if (z < 1.7) { t = t < 2 ? T.BRIDGE : T.ROAD; o = 0; } else if (z < 4 && o && (o === 2 || hash(x, y, 6) < .7)) o = 0; }
    for (const [a, b, e] of S) if (Math.hypot(x - a, y - b) <= e + .3) { if (o) o = 0; if (t < 2) t = RT[RK[r]]; }
    const V = vilIn(x, y, OUTER); if (V) { [t, o] = vilGround(V, x, y, t, o); if (vilIn(x, y)) r = RK.indexOf(V.t.r); } w.t[i] = t; w.o[i] = o; w.r[i] = r;
  }
}
// everything in sight at once; then one block at a time further out, so that walking never has to wait
function landAround(x, y, far = 0) { const R_ = far ? 62 : 36; let n = 0; for (let j = blockOf(y - R_); j <= blockOf(y + R_); j++) for (let i = blockOf(x - R_); i <= blockOf(x + R_); i++) if (inO(i, j) && !filled[oi(i, j)]) { fill(i, j); if (far && ++n >= far) return; } }
const regionAt = (x, y) => RK[CHART.r[oi(clamp(Math.round(x / MZ), 0, MN - 1), clamp(Math.round(y / MZ), 0, MN - 1))]];
const zoneLv = (x, y) => { const r = RK[w.r[wi(clamp(x, 0, N - 1), clamp(y, 0, N - 1))]]; if (r === 'vale') { const h = TOWNS[0]; return 1 + Math.min(6, Math.floor(Math.hypot(x - h.wx, y - h.wy) / (9 * MZ))); } const t = TOWNS.find(t => t.r === r); return REG[r].lv + Math.min(3, Math.floor(Math.hypot(x - t.wx, y - t.wy) / (14 * MZ))); };

// ---- ground painting: each pixel samples a jittered tile so biomes meet in organic edges ----
const GP = [R(222, .55, .32), R(206, .55, .48), R(44, .5, .74), R(100, .42, .42), SNOW, R(38, .52, .66), R(76, .28, .34), R(345, .12, .3), R(34, .34, .58), R(30, .45, .42), R(225, .1, .62), R(24, .4, .34)];
const JN = 64, jt = new Int8Array(JN * JN * 2); for (let y = 0; y < JN; y++) for (let x = 0; x < JN; x++) { const wrapN = (s, f) => { const u = x / JN, v = y / JN; return lerp(lerp(noise(x / f, y / f, s), noise((x - JN) / f, y / f, s), u), lerp(noise(x / f, (y - JN) / f, s), noise((x - JN) / f, (y - JN) / f, s), u), v); }; jt[(y * JN + x) * 2] = (wrapN(200, 6) - .5) * 17 + (hash(x, y, 1) - .5) * 2; jt[(y * JN + x) * 2 + 1] = (wrapN(210, 6) - .5) * 17 + (hash(x, y, 2) - .5) * 2; }
const groundAt = (px, py) => { const j = ((py & 63) * JN + (px & 63)) * 2, x = (px + jt[j]) >> 4, y = (py + jt[j + 1]) >> 4; if (!inW(x, y)) return 0; const i = wi(x, y), t = w.t[i], u = w.t[wi(px >> 4, py >> 4)]; if (u === 10) return 10; if (t === 10) return u; if (t === 9) return (w.t[wi(px >> 4, py >> 4)] === 9) ? 9 : 1; return w.t[wi(px >> 4, py >> 4)] === 9 ? 9 : t; };
function groundCol(t, x, y, gt) {
  const G = GP[t]; let v; const n = noise(x / 19, y / 19, 300), h = hash(x, y, 9), h2 = hash(x >> 1, y >> 1, 11);
  if (t < 2) { const wv = Math.sin(x / 7 + Math.sin(y / 5) * 1.6) * Math.sin(y / 3.2 + n * 6); v = .46 + n * .16 + (wv > .82 ? .28 : 0); for (const o of [2, 4]) if (gt(x, y - o) > 1 && gt(x, y - o) !== 9) v = o === 2 ? 1 : .8; if (gt(x - 2, y) > 1 || gt(x + 2, y) > 1 || gt(x, y + 2) > 1) v = Math.max(v, .85); }
  else {
    v = .5 + (n - .5) * (t === 8 ? .3 : .48); if (t === 3) { if (h > .955) v += .3; else if (h2 > .93) v -= .22; } else if (t === 4) { v = .72 + (n - .5) * .5; if (h > .985) v = 1; } else if (t === 5 || t === 2) { v = .55 + Math.sin(x / 9 + y / 3.4 + n * 9) * .2; if (h > .97) v += .2; } else if (t === 6) { if (n > .68) return h2 > .9 ? [120, 150, 120] : bay(x, y) + n * 3 > 2.2 ? [58, 84, 92] : [72, 100, 100]; if (h > .94) v += .28; else if (h < .06) v -= .25; } else if (t === 7) { if (noise(x / 5, y / 5, 330) > .8 && n > .5) return h > .5 ? [250, 130, 50] : [200, 60, 36]; if (h > .95) v += .25; else if (h2 > .9) v -= .25; } else if (t === 8) { if (h2 > .88) v += .26; else if (h2 < .1) v -= .25; if (gt(x, y - 2) !== 8) v -= .25; } else if (t === 10) { const row = y >> 3, bx = (x + (row & 1) * 8) & 15; v = (y & 7) === 7 || bx === 15 ? .3 : .5 + (hash((x + (row & 1) * 8) >> 4, row, 9) - .5) * .3 + (hash(x, y, 4) - .5) * .12; } else if (t === 11) { v = .42 + (n - .5) * .3 + [-.22, -.1, .12, .24, .2, .1, -.04, -.16][y & 7] + (h > .94 ? .2 : 0); } else if (t === 9) { v = (x % 5 === 0 || y % 16 < 2 || y % 16 > 13) ? .15 : .55 + h2 * .25; }
    if (t !== 9 && gt(x, y + 2) < 2) v = -.1; else if (t !== 9 && gt(x, y + 3) < 2) v = .25;
  }
  return G[clamp(Math.floor(v * 5 + bay(x, y) * .8), 0, 4)];
}
const treeOf = (x, y) => { const r = w.r[wi(x, y)], v = Math.floor(hash(x, y, 3) * 3); return [hash(x >> 3, y >> 3, 8) > .8 ? 'autumn' : 'oak', 'dead', 'palm', 'pine', 'dead'][r] + v; };
const CK = 8, chunks = new Map();
function chunk(cx, cy) {
  const key = cy * 4096 + cx; let c = chunks.get(key); if (c) { chunks.delete(key); chunks.set(key, c); return c; }
  const S = CK * TS, x0 = cx * S, y0 = cy * S, m = 5, L = S + m * 2, buf = new Uint8Array(L * L); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) buf[y * L + x] = groundAt(x0 + x - m, y0 + y - m); const gt = (x, y) => buf[(y - y0 + m) * L + x - x0 + m];
  c = mkCanvas(S, S); const k = c.getContext('2d'), im = k.createImageData(S, S); for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { const q = groundCol(buf[(y + m) * L + x + m], x0 + x, y0 + y, gt); im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255; } k.putImageData(im, 0, 0);
  for (let ty = cy * CK - 1; ty < cy * CK + CK + 2; ty++) for (let tx = cx * CK - 2; tx < cx * CK + CK + 2; tx++) {
    if (!inW(tx, ty)) continue; const i = wi(tx, ty), px = tx * TS + 8 - x0, py = ty * TS + 16 - y0, o = w.o[i], h = hash(tx, ty, 3);
    if (o === FENCE) { const q = (a, b) => inW(tx + a, ty + b) && w.o[wi(tx + a, ty + b)] === FENCE, r = (c, x, y, a, b) => { k.fillStyle = css(c); k.fillRect(px + x, py + y, a, b); }; if (q(1, 0)) for (const y of [-12, -7]) { r(OUTL, 0, y - 1, 16, 4); r(WOOD[3], 0, y, 16, 2); } if (q(0, 1)) { r(OUTL, -2, -10, 4, 17); r(WOOD[3], -1, -10, 2, 17); } r(OUTL, -3, -16, 6, 15); r(WOOD[3], -2, -15, 4, 13); r(WOOD[4], -2, -15, 2, 12); } else if (o > 3) drawP(o === CROP ? cropAt(tx, ty) : o === SCARE ? 'scarecrow' : 'hay', px, py, k);
    else if (o) { k.fillStyle = 'rgba(16,12,40,.28)'; k.beginPath(); k.ellipse(px + 2, py - 2, o === 2 ? 14 : 8, 3.5, 0, 0, 7); k.fill(); } if (o === 1) drawP(treeOf(tx, ty), px + (hash(tx, ty, 6) - .5) * 5, py + 1, k); else if (o === 2) drawP('mt_' + RK[w.r[i]] + Math.floor(h * 3), px + (hash(tx, ty, 6) - .5) * 4, py + 3, k); else if (w.t[i] === T.GRASS && h > .955 && !vilWall(tx, ty)) drawP('flower', px, py, k);
    const p = w.at[i]; if (p) { k.fillStyle = 'rgba(16,12,40,.3)'; k.beginPath(); k.ellipse(px + 2, py - 2, 15, 4, 0, 0, 7); k.fill(); drawP(p.art, px, py + 2, k); }
  }
  chunks.set(key, c); if (chunks.size > 60) chunks.delete(chunks.keys().next().value); return c;
}
let mapC = null;
function worldMap() { if (mapC) return mapC; mapC = mkCanvas(MN, MN); const k = mapC.getContext('2d'), im = k.createImageData(MN, MN); for (let i = 0; i < MN * MN; i++) { const x = i % MN, y = i / MN | 0; let c = GP[CHART.t[i]][CHART.t[i] < 2 ? 2 : 2 + (hash(x, y) > .8 ? 1 : 0)]; if (CHART.o[i] === 1) c = GP[CHART.t[i]][1]; if (CHART.o[i] === 2) c = CHART.o[i - 1] === 2 ? [96, 84, 92] : [170, 156, 150]; im.data.set([...c, 255], i * 4); } k.putImageData(im, 0, 0); return mapC; }

// ---------- Shared map object for towns and dungeons ----------
function newMap(W_, H_, fill = 1) { return { w: W_, h: H_, g: new Uint8Array(W_ * H_).fill(fill), objs: [], solid(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h || this.g[y * this.w + x] === 1; } }; }
const HOUSE = (rf, wall, door = true, sign) => { const c = mkCanvas(68, 66), k = c.getContext('2d'), im = k.createImageData(68, 66); const roof = rf, put = (x, y, q) => { const i = (y * 68 + x) * 4; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255; };
  for (let y = 0; y < 66; y++) for (let x = 0; x < 68; x++) { const sh = (r, v) => r[clamp(Math.floor(v * 5 + bay(x, y) * .7), 0, 4)]; const edge = 6 - y * .16; if (y < 38 && x >= edge && x < 68 - edge) { const row = y >> 2, bx = (x + (row & 1) * 3) % 6; let v = .82 - Math.abs(y - 6) * .014 - (x > 40 ? .1 : 0) + hash((x + (row & 1) * 3) / 6 | 0, row, 6) * .16; if (y % 4 === 3 || bx === 0) v -= .26; if (y < 3) v = .95; if (x < edge + 1.5 || x > 66 - edge || y > 35) v = .05; put(x, y, sh(roof, v)); } else if (y >= 38 && x > 2 && x < 65) { let v = .7 - (y < 42 ? .4 : 0) + (hash(x >> 2, y >> 1, 2) - .5) * .14; let r = wall; if (x < 6 || x > 61 || y > 62 || (y > 40 && (x === 22 || x === 45)) ) { r = WOOD; v = .6; } if (x === 3 || x === 64 || y === 65) v = -.1; put(x, y, sh(r, v)); } }
  const rect = (x0, y0, a, b, f) => { for (let y = y0; y < y0 + b; y++) for (let x = x0; x < x0 + a; x++) put(x, y, f(x - x0, y - y0)); }; for (const x of [10, 49]) rect(x, 46, 9, 10, (i, j) => i === 0 || j === 0 || i === 8 || j === 9 ? WOOD[1] : i === 4 || j === 4 ? WOOD[2] : (i + j) % 7 < 2 ? [255, 246, 190] : [250, 206, 110]);
  if (door) rect(27, 45, 14, 21, (i, j) => i < 1 || i > 12 || j < 1 ? OUTL : j < 3 || i < 3 || i > 10 ? WOOD[2] : i === 9 && j === 11 ? GOLD[4] : WOOD[(i % 3 === 0) ? 0 : 1]); k.putImageData(im, 0, 0); if (sign) { k.fillStyle = css(OUTL); k.fillRect(44, 32, 15, 14); k.fillStyle = css(WOOD[3]); k.fillRect(45, 33, 13, 12); k.drawImage(ICON[sign], 46, 34); } return c; };
const ROOFS = { vale: [R(8, .55, .44), R(210, .4, .42), R(30, .5, .42)], mire: [R(75, .35, .34), R(95, .3, .3), R(50, .35, .36)], dune: [R(20, .5, .54), R(190, .4, .44), R(38, .5, .6)], frost: [R(205, .3, .88), R(205, .3, .84), R(205, .3, .9)], ash: [R(340, .3, .32), R(12, .5, .34), R(270, .2, .34)] };
function buildTown(t) {
  if (t.isle) return buildIsle(t);
  const m = newMap(30, 26, 0), rg = mkRng(SEED + t.mx * 7), reg = t.r, S = TS, gk = RT[reg], open = OPENTOWN[t.id]; m.t = t; if (open) { m.open = 1; m.ox = t.wx - open[0]; m.oy = t.wy - open[1]; } m.sx = 15; m.sy = 23;
  const path = new Uint8Array(m.w * m.h), P = (x, y) => { if (x >= 0 && y >= 0 && x < m.w && y < m.h) path[y * m.w + x] = 1; };
  for (let y = 7; y < 26; y++) { P(14, y); P(15, y); } for (let x = 3; x < 27; x++) { P(x, 9); P(x, 10); P(x, 17); P(x, 18); } for (let y = 9; y < 18; y++) for (let x = 11; x < 19; x++) P(x, y);
  if (open && open[1] === 9) for (let y = 0; y < 9; y++) { P(19, y); P(20, y); } m.path = path; // the road comes in beside the hall
  const c = m.c = open ? mkCanvas(m.w * S + 32, m.h * S + 48) : mkCanvas(m.w * S, m.h * S), k = c.getContext('2d'), im = open ? null : k.createImageData(c.width, c.height), gt = (x, y) => { const j = ((y & 63) * JN + (x & 63)) * 2, a = clamp((x + jt[j] * .5) >> 4, 0, m.w - 1), b = clamp((y + jt[j + 1] * .5) >> 4, 0, m.h - 1); return path[b * m.w + a] ? 8 : gk; };
  if (open) k.translate(16, 32); else { for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) { const q = groundCol(gt(x, y), x, y, gt); im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255; } k.putImageData(im, 0, 0); m.ground = mkCanvas(c.width, c.height); m.ground.getContext('2d').drawImage(c, 0, 0); } m.props = []; m.houses = [];
  const put = [], wall = { vale: R(40, .35, .76), mire: R(34, .25, .5), dune: R(36, .5, .76), frost: R(214, .15, .62), ash: R(345, .1, .46) }[reg], slots = [[4, 5, 'shop', 'sword'], [22, 5, 'inn', 'magic'], [4, 13, 'items', 'pot'], [22, 13, 'home', null], [4, 20, 'home', null], [22, 20, 'home', null]], hall = [13, 3];
  const house = (x, y, k2, sg, ri, n) => { m.houses.push({ x, y, roof: ROOFS[reg][ri], wall, sg }); put.push([y + 4, () => { k.fillStyle = 'rgba(16,12,40,.3)'; k.fillRect(x * S + 2, (y + 4) * S - 1, 64, 5); k.drawImage(HOUSE(ROOFS[reg][ri], wall, true, sg), x * S - 2, y * S - 2); }]); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) m.g[(y + j) * m.w + x + i] = 1; m.g[(y + 3) * m.w + x + 1] = m.g[(y + 3) * m.w + x + 2] = 0; m.objs.push({ k: 'door', x: x + 1, y: y + 3, w: 2, to: k2, n }); };
  slots.forEach(([x, y, k2, sg], i) => house(x, y, k2, sg, k2 === 'home' ? rg.i(3) : 0, i)); house(hall[0], hall[1], 'hall', 'quest', 1, 6);
  if (t.art === 't_city') { m.castle = hall; for (const x of [12, 17]) for (const y of [5, 6]) m.g[y * m.w + x] = 1; put.push([3, () => tower2d(k, 15 * S, 4 * S, 13, 58, 22, ROOFS.vale[1])], [7.1, () => { tower2d(k, 12.3 * S, 7 * S, 10, 62, 20, ROOFS.vale[1]); tower2d(k, 17.7 * S, 7 * S, 10, 62, 20, ROOFS.vale[1]); }]); }
  const solid = (n, x, y, dx = 8) => { m.props.push([n, x + .5, y + .75]); m.g[y * m.w + x] = 1; put.push([y + 1, () => drawP(n, x * S + dx, y * S + 16, k)]); }; m.objs.push({ k: 'board', x: 18, y: 8, solid: 1 }); solid('board', 18, 8); solid('well', 15, 13); solid('barrel', 9, 8); solid('barrel', 27, 8);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const e = x < 2 || x > m.w - 3 || y < 2, b = y > m.h - 2 && (x < 13 || x > 16); if ((e || b) && !path[y * m.w + x]) { const v = rg.i(3); if (!open) solid({ vale: 'oak', mire: 'dead', dune: 'palm', frost: 'pine', ash: 'dead' }[reg] + v, x, y); } else if (!m.g[y * m.w + x] && !path[y * m.w + x] && rg() > .93) { if (reg === 'vale' || reg === 'dune') m.props.push(['flower', x + .5, y + .8]), put.push([y, () => drawP('flower', x * S + 8, y * S + 14, k)]); } }
  put.sort((a, b) => a[0] - b[0]).forEach(p => p[1]()); const ls = [...LINES[reg]]; for (const [x, y] of [[10, 10], [19, 12], [12, 17], [24, 18], [8, 18]]) m.objs.push({ k: 'npc', x, y, px: x * S, py: y * S, solid: 1, sp: rg.i(6), dir: 'down', line: ls.splice(rg.i(ls.length), 1)[0] || LINES[reg][0], tm: rg() * 2000, hx: x, hy: y, rumor: x === 19 });
  const spots = [[17, 15], [12, 14], [18, 17], [11, 12], [20, 9], [10, 16]], place = o => { const i = spots.findIndex(([x, y]) => !m.g[y * m.w + x] && !m.objs.some(q => q.x === x && q.y === y)), [x, y] = spots.splice(i, 1)[0]; m.objs.push({ k: 'npc', x, y, px: x * S, py: y * S, solid: 1, dir: 'down', tm: Infinity, hx: x, hy: y, ...o }); };
  for (const f in FACT) if (FACT[f].town === t.id) place({ fac: f, sp: FACT[f].sp }); for (const id in MATES) if (MATES[id].town === t.id && G && !roster().some(c => kid(c) === id)) place({ mate: id, sp: 0 }); for (const j in TRIAL) if (TRIAL[j].town === t.id && TRIAL[j].room == null) place({ job: j, sp: 0 });
  return m;
}

// ---------- Caves and ruins ----------
function buildDun(d, floor) {
  const W_ = 46, H_ = 38, m = newMap(W_, H_, 1), rg = mkRng(hash(DUN.indexOf(d), floor, 99) * 1e9), last = floor === d.fl - 1, cv_ = d.k === 'c', cx = 23, set = (x, y) => { if (x > 1 && y > 1 && x < W_ - 2 && y < H_ - 2) m.g[y * W_ + x] = 0; }; m.d = d; m.floor = floor;
  const nodes = [[cx, 17]], room = (x, y, a, b) => { for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) if (!cv_ || (i / (a + .4)) ** 2 + (j / (b + .4)) ** 2 < 1 + (hash(x + i, y + j, floor) - .5) * .5) if (y + j >= 15) set(x + i, y + j); };
  for (let n = 0; n < 400 && nodes.length < 10; n++) { const x = 5 + rg.i(W_ - 10), y = 18 + rg.i(H_ - 23); if (nodes.every(q => Math.abs(q[0] - x) > 7 || Math.abs(q[1] - y) > 6)) nodes.push([x, y]); }
  nodes.forEach(([x, y], i) => i ? room(x, y, 2 + rg.i(3), 1 + rg.i(3)) : room(x, y, 3, 1));
  const carve = (a, b) => { let [x, y] = a; if (cv_) { let g_ = 0; while ((x !== b[0] || y !== b[1]) && g_++ < 400) { if (rg() < .35) { x += rg.i(3) - 1; y += rg.i(3) - 1; } else if (Math.abs(b[0] - x) > Math.abs(b[1] - y)) x += Math.sign(b[0] - x); else y += Math.sign(b[1] - y); x = clamp(x, 3, W_ - 5); y = clamp(y, 16, H_ - 5); set(x, y); set(x + 1, y); set(x, y + 1); } } else { const h = rg() < .5, go = (tx, ty) => { while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += x === tx ? Math.sign(ty - y) : 0; set(x, y); } }; set(x, y); if (h) { go(b[0], y); go(x, b[1]); } else { while (y !== b[1]) { y += Math.sign(b[1] - y); set(x, y); } go(b[0], y); } } };
  const inn = [0]; while (inn.length < nodes.length) { let b = [1e9]; for (const i of inn) nodes.forEach((q, j) => { if (inn.includes(j)) return; const z = Math.hypot(q[0] - nodes[i][0], q[1] - nodes[i][1]); if (z < b[0]) b = [z, i, j]; }); carve(nodes[b[1]], nodes[b[2]]); inn.push(b[2]); } carve(nodes[2], nodes[nodes.length - 1]);
  if (last) { for (let y = 3; y < 10; y++) for (let x = cx - 7; x <= cx + 7; x++) if (!cv_ || ((x - cx) / 7.4) ** 2 + ((y - 6) / 3.9) ** 2 < 1) set(x, y); for (let y = 10; y < 17; y++) set(cx, y); }
  const bfs = (sx, sy) => { const D_ = new Int16Array(W_ * H_).fill(-1), q = [sy * W_ + sx]; D_[q[0]] = 0; for (let h = 0; h < q.length; h++) for (const o of [1, -1, W_, -W_]) { const k = q[h] + o; if (!m.g[k] && D_[k] < 0) { D_[k] = D_[q[h]] + 1; q.push(k); } } return D_; };
  // the way in is as far as possible from the way onward
  const goalD = bfs(cx, 17); const order = nodes.map((q, i) => [goalD[q[1] * W_ + q[0]], i]).sort((a, b) => b[0] - a[0]); const st = nodes[order[0][1]]; m.sx = st[0]; m.sy = st[1]; const sd = bfs(...st);
  const used = {}, free = (x, y) => !used[x + ',' + y] && !m.solid(x, y), take = (x, y) => used[x + ',' + y] = 1; take(...st); m.objs.push({ k: 'exit', x: st[0], y: st[1], solid: 0 }); m.sy = st[1]; if (!m.solid(st[0], st[1] + 1)) m.sy++; take(m.sx, m.sy);
  const spot = (n) => { for (let i = 0; i < 60; i++) { const q = nodes[n], x = q[0] + rg.i(5) - 2, y = q[1] + rg.i(3) - 1; if (free(x, y)) { take(x, y); return [x, y]; } } return null; };
  if (!last) { m.objs.push({ k: 'stair', x: cx, y: 17 }); take(cx, 17); } else { m.objs.push({ k: 'boss', x: cx, y: 5, solid: 1 }); take(cx, 5); }
  const mid = order.slice(1, -1).map(o => o[1]).filter(i => i); if (!cv_ && last) { m.objs.push({ k: 'gate', x: cx, y: 12, solid: 1 }); let s = null; for (const i of mid.slice(0, 4)) if ((s = spot(i))) break; if (!s) s = [m.sx, m.sy]; m.objs.push({ k: 'lever', x: s[0], y: s[1], solid: 1 }); }
  const nearSolid = (x, y) => { let c = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c += m.solid(x + i, y + j) ? 1 : 0; return c; };
  let ch = 0; const need = 3 + (floor > 0); for (let t = 0; t < 300 && ch < need; t++) { const n = mid[rg.i(mid.length)], q = nodes[n], x = q[0] + rg.i(9) - 4, y = q[1] + rg.i(7) - 3; if (!free(x, y) || nearSolid(x, y) !== 2 || !m.solid(x, y - 1) || sd[y * W_ + x] < 8) continue; take(x, y); m.objs.push({ k: 'chest', x, y, solid: 1, id: d.id + floor + '_' + ch++ }); }
  let f = 0; for (const i of [...mid, ...mid]) { if (f >= 7) break; const s = spot(i); if (s && sd[s[1] * W_ + s[0]] > 7) { const pool = REG[d.r][cv_ ? 'cave' : 'ruin']; m.objs.push({ k: 'foe', id: floor + '_' + f++, x: s[0], y: s[1], px: s[0] * 16, py: s[1] * 16, mon: pool[rg.i(pool.length)], lv: d.lv + floor, dir: 'down', tm: 800 }); } }
  if (d.final && last) m.objs.find(o => o.k === 'lever') && 0;
  // a chest or lever must never wall off the path
  for (const o of m.objs) if (o.solid && (o.k === 'chest' || o.k === 'lever')) { m.g[o.y * W_ + o.x] = 1; const z = bfs(...st); if ((last ? z[13 * W_ + cx] : z[17 * W_ + cx]) < 0 || m.objs.some(p => p !== o && !['boss', 'gate'].includes(p.k) && [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].every(([i, j]) => z[(p.y + j) * W_ + p.x + i] < 0))) { o.gone = o.k === 'chest'; if (o.k === 'lever') { o.solid = 0; } } m.g[o.y * W_ + o.x] = 0; } m.objs = m.objs.filter(o => !o.gone);
  { const bl = m.objs.filter(o => o.solid && o.k !== 'gate'); for (const o of bl) m.g[o.y * W_ + o.x] = 1; const z = bfs(...st); for (const o of bl) m.g[o.y * W_ + o.x] = 0; m.objs = m.objs.filter(o => o.k !== 'chest' || [1, -1, W_, -W_].some(q => z[o.y * W_ + o.x + q] >= 0)); }
  // the ways up and down are doorways cut into a north wall, each as near as it can be to the spot the layout chose
  { const bl = m.objs.filter(o => o.solid && o.k !== 'gate'); for (const o of bl) m.g[o.y * W_ + o.x] = 1; const z = bfs(...st); for (const o of bl) m.g[o.y * W_ + o.x] = 0; m.doors = [];
    for (const o of m.objs) if (o.k === 'exit' || o.k === 'stair') { let best = null, bs = 1e9; for (let y = 13; y < H_ - 3; y++) for (let x = 3; x < W_ - 3; x++) {
      if (!m.solid(x, y) || m.solid(x, y + 1) || z[(y + 1) * W_ + x] < 0 || !m.solid(x - 1, y) || !m.solid(x + 1, y) || m.objs.some(q => q !== o && Math.abs(q.x - x) < 2 && Math.abs(q.y - y - 1) < 2) || m.doors.some(q => Math.abs(q.x - x) < 5 && Math.abs(q.y - y) < 5)) continue;
      let s = Math.hypot(x - o.x, (y + 1 - o.y) * 1.2); if (m.solid(x - 1, y + 1) || m.solid(x + 1, y + 1)) s += 6; if (m.solid(x, y + 2)) s += 6; for (let j = 1; j < 4; j++) for (let i = -1; i < 2; i++) if (!m.solid(x + i, y - j)) s += j === 1 ? 60 : j === 2 ? 14 : 5; if (s < bs) { bs = s; best = [x, y]; } }
      if (!best) { console.warn('no doorway', d.id, floor, o.k); continue; } [o.x, o.y] = best; m.doors.push(o); if (o.k === 'exit') { m.sx = o.x; m.sy = o.y + 1; } }
    for (const o of m.doors) m.g[o.y * W_ + o.x] = 0; }
  dunBooks(m, d, floor); bakeDun(m); return m;
}
function bakeDun(m) {
  const S = TS, c = m.c = mkCanvas(m.w * S, m.h * S), k = c.getContext('2d'), im = k.createImageData(c.width, c.height), Rg = REG[m.d.r], cave_ = m.d.k === 'c', F = cave_ ? Rg.cr : Rg.rr, lit = [];
  const sol = (x, y) => m.solid(x, y), pj = (x, y) => { if (!cave_) return sol(x >> 4, y >> 4); const j = ((y & 63) * JN + (x & 63)) * 2, a = x + jt[j] * .45, b = y + jt[j + 1] * .3; return sol(a >> 4, b >> 4) && sol(x >> 4, y >> 4) || (sol(a >> 4, b >> 4) && ((x & 15) < 4 || (x & 15) > 11 || (y & 15) > 12)); };
  for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) {
    let v, r = F; const h = hash(x, y, 4), n = noise(x / 11, y / 11, 60);
    if (!pj(x, y)) { v = .46 + (n - .5) * .55; if (cave_) { if (h > .965) v += .25; else if (hash(x >> 1, y >> 1, 5) > .94) v -= .22; } else { const bx = x & 15, by = y & 15, t = hash(x >> 4, y >> 4, 12); v = .44 + t * .18; if (!bx || !by) v -= .22; if (bx === 1 || by === 1) v += .1; if (t > .84 && Math.abs(bx - by + (n - .5) * 9) < 1) v -= .25; if (h > .98) v += .15; } let s = 0; for (const o of [3, 7]) if (pj(x, y - o)) s = Math.max(s, .3 - o * .03); if (pj(x - 3, y)) s = Math.max(s, .16); v -= s; }
    else { const ty = y >> 4, face = !sol(x >> 4, ty + 1) && ty + 1 < m.h && sol(x >> 4, ty); if (face) { const by = y & 15; if (cave_) { v = .72 - by * .022 + (fbm(x / 6, y / 9, 71, 3) - .5) * .9; if (by < 2) v = 1; } else { const row = by >> 2, bx = (x + (row & 1) * 4) & 7; v = .74 - by * .018 + (hash((x + (row & 1) * 4) >> 3, y >> 2, 3) - .5) * .2; if ((by & 3) === 3 || bx === 7) v -= .28; if (by < 2) v = 1; } } else { v = .08 + (cave_ ? (n - .5) * .2 : (((x >> 3) + (y >> 3)) & 1) * .04); let e = 9; for (const [a, b] of [[3, 0], [-3, 0], [0, -3], [0, 3]]) if (!pj(clamp(x + a, 0, c.width - 1), clamp(y + b, 0, c.height - 1))) e = 0; if (!e) v = .5; r = F; } }
    const q = r[clamp(Math.floor(v * 5 + bay(x, y) * .7), 0, 4)]; const dk = pj(x, y) && v < .3 ? .55 : 1; im.data[i] = q[0] * dk; im.data[i + 1] = q[1] * dk; im.data[i + 2] = q[2] * dk; im.data[i + 3] = 255;
  }
  k.putImageData(im, 0, 0);
  for (let y = 0; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (sol(x, y) && !sol(x, y + 1) && !m.doors.some(o => o.x === x && o.y === y + 1)) { const h = hash(x, y, 31), by = m.doors.some(o => o.y === y && Math.abs(o.x - x) === 1); if (!cave_ && (by || x % 5 === 2 && h > .25 && !m.doors.some(o => o.y === y && Math.abs(o.x - x) === 2))) { drawP('torch', x * S + 8, y * S + 15, k); lit.push([x * S + 8, y * S + 5]); } else if (cave_ && h > .88) { const s = new Sc(12, 14), cr = R({ vale: 275, mire: 95, dune: 40, frost: 190, ash: 16, hollow: 320 }[m.d.r], .8, .6); s.poly([[3, 13], [2, 5], [5, 2], [6, 13]], cr, 1.1, .2).poly([[6, 13], [7, 1], [10, 6], [9, 13]], cr, 1, .1); k.drawImage(s.done(), x * S + 1, y * S + 5); lit.push([x * S + 8, y * S + 12, 1]); } }
  if (m.floor === m.d.fl - 1 && m.d.main) { k.fillStyle = 'rgba(150,30,60,.55)'; k.fillRect(23 * S + 2, 6 * S, 12, 9 * S); k.fillStyle = 'rgba(255,215,110,.6)'; k.fillRect(23 * S + 2, 6 * S, 1, 9 * S); k.fillRect(23 * S + 13, 6 * S, 1, 9 * S); }
  m.lit = lit;
}
