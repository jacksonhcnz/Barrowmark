'use strict';
// ---------- The airship: moored outside Hearthwick, quick, and over anything ----------
// G.ship is where it stands, in world paces, and whether the party is up in it (on). In the air the party stays in 'world' mode,
// but move() hands over to fly(): nothing blocks, nothing attacks, and nothing on the ground is touched until it lands.
const SHIPV = .3, SHIPFAST = .42, SKYH = 6.5; // pixels a millisecond, and how high it flies in paces
const sky = { up: 0, vx: 0, vy: 0, yaw: 0, rest: 0, asked: 0 }; // up: 0 on the ground, 1 at full height
const newShip = () => ({ x: VILS[0].ox + 15, y: VILS[0].oy + 35, on: 0 }), flying = () => !!(G && G.ship && G.ship.on && F.mode === 'world');
const shipAt = (x, y) => !!(G && G.ship && !G.ship.on && y === G.ship.y && Math.abs(x - G.ship.x) < 3), shipNear = () => { if (!land() || !G.ship || G.ship.on) return false; return Math.abs(P.px / TS + LX() - G.ship.x) < 3.8 && Math.abs(P.py / TS + LY() - G.ship.y) < 2.2; };
const shipShown = () => G && G.ship && land() && Math.hypot(G.ship.x - WX(), G.ship.y - WY()) < 34;
function skyStep(dt) {
  const s = G.ship; if (!s) return; const to = flying() ? 1 : 0; sky.up = clamp(sky.up + Math.sign(to - sky.up) * dt / 1100, 0, 1); if (Math.abs(sky.up - to) < .01) sky.up = to;
  const v = Math.hypot(sky.vx, sky.vy), want = s.on && v > .04 ? Math.atan2(-sky.vy, sky.vx) : s.on ? sky.yaw : sky.rest; let d = (want - sky.yaw) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; sky.yaw += d * (1 - Math.exp(-dt / 260)); if (s.on) sky.rest = Math.cos(sky.yaw) < 0 ? 3.1416 : 0;
  if (!shipNear()) sky.asked = 0; if (s.on && !free()) sky.vx = sky.vy = 0;
}
function fly(dt) {
  const h = heading(), v = !!held.run !== !!SET.run ? SHIPFAST : SHIPV, k = 1 - Math.exp(-dt / 320); if (h) turnTo(h); sky.vx += ((h ? h[0] * v : 0) - sky.vx) * k; sky.vy += ((h ? h[1] * v : 0) - sky.vy) * k; P.mv = null; P.step = 0;
  P.px = clamp(P.px + sky.vx * dt, 24 * TS, (N - 24) * TS); P.py = clamp(P.py + sky.vy * dt, 24 * TS, (N - 24) * TS); const x = tileAt(P.px), y = tileAt(P.py); if (x === P.x && y === P.y) return;
  P.x = F.wx = G.ship.x = x; P.y = F.wy = G.ship.y = y; landAround(x, y); explore(); vilStep(); music('world');
}
async function boardShip() {
  const s = G.ship; sky.asked = 1; P.mv = null; if (!s.met) { s.met = 1; await say('An airship, tied to a post. Nobody is aboard. A note is pinned to the wheel: BACK SOON. It is dated eleven years ago.'); }
  if (await ask('The airship tugs at its rope.', ['Take off', 'Stay here']) !== 0) return; sfx('gate'); foesW = []; if (F.mode === 'town') walkOut(); s.on = 1; sky.vx = sky.vy = 0; putP(s.x, s.y, 'down'); F.wx = s.x; F.wy = s.y; await wait(1150); if (!s.flown) { s.flown = 1; toast(`${btn('ok')} to land, run to go faster`, C.gold); }
}
// open, level ground with room to step out. Not on bridges, in fields or towns, or on top of anything
function canLand(x, y) {
  for (let j = -1; j <= 2; j++) for (let i = -2; i <= 2; i++) { const X = x + i, Y = y + j; if (wSolid(X, Y)) return false; const k = wi(X, Y), t = w.t[k]; if (t === T.BRIDGE || t === T.FARM || w.o[k] > 1 || w.o[k] && j > -1 && Math.abs(i) < 2) return false; }
  return !vilIn(x, y, 3) && !w.poi.some(p => !OPENTOWN[p.id] && Math.abs(p.x - x) < 5 && Math.abs(p.y - y) < 5) && !findsNear().some(f => Math.abs(f.x - x) < 4 && Math.abs(f.y - y) < 4) && !Object.values(TREASURE).some(t => Math.abs(t.wx - x) < 4 && Math.abs(t.wy - y) < 4);
}
async function landShip() {
  let b = null, bd = 99; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d < bd && canLand(P.x + i, P.y + j)) { bd = d; b = [P.x + i, P.y + j]; } }
  if (!b) { sfx('no'); toast('There is no room to land here', C.red); return; }
  const s = G.ship, x0 = P.px, y0 = P.py; sky.vx = sky.vy = 0; for (let i = 1; i <= 12 && bd > 0; i++) { P.px = lerp(x0, b[0] * TS, i / 12); P.py = lerp(y0, b[1] * TS, i / 12); await wait(25); }
  s.x = b[0]; s.y = b[1]; P.px = s.x * TS; P.py = s.y * TS; P.x = s.x; P.y = s.y; s.on = 0; await wait(1100); sfx('stair'); putP(s.x, s.y + 1, 'down'); F.wx = P.x; F.wy = P.y; sky.asked = 1; foesW = []; spawnT = 2500; explore(); save();
}
// ---- the flat view: balloon behind the captain, hull in front ----
prop('ship_b', 84, 50, s => { const a = R(352, .55, .5), b = R(44, .55, .76); s.blob(42, 20, 39, 17, a); for (const x of [-26, 0, 26]) s.poly([[42 + x - 5, 4 + Math.abs(x) * .16], [42 + x + 5, 4 + Math.abs(x) * .16], [42 + x + 5, 36 - Math.abs(x) * .16], [42 + x - 5, 36 - Math.abs(x) * .16]], b, 1, .5); for (const [x, q] of [[20, 24], [32, 33], [52, 51], [64, 60]]) s.line(x, 33, q, 49, WOOD[1], .5); });
prop('ship_h', 84, 26, s => { s.poly([[12, 5], [72, 5], [64, 20], [56, 24], [26, 24], [18, 19]], WOOD, 1, .5); s.line(13, 6, 71, 6, GOLD[3], .9).line(18, 13, 67, 13, WOOD[1], .5); for (const x of [30, 42, 54]) s.dot(x, 16, [255, 226, 140], 1.6); s.poly([[72, 4], [80, 1], [76, 8]], WOOD, 1, .5); });
function drawShip(cx, cy) { // [order, painter] for drawWorld
  const s = G.ship, x = (s.on ? P.px : s.x * TS) + 8 - cx, y0 = (s.on ? P.py : s.y * TS) + 14 - cy, y = y0 - sky.up * 70 - (s.on ? Math.sin(now / 500) * 2 : 0), L_ = Math.cos(sky.yaw) < 0, pic = (n, dy) => { const c = PROP[n](); g.save(); g.translate(Math.round(x), Math.round(y + dy)); if (L_) g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), 0); g.restore(); };
  return [s.on || sky.up > 0 ? 1e9 : s.y * TS + 12, () => { g.fillStyle = 'rgba(16,12,40,.32)'; g.beginPath(); g.ellipse(x, y0, 30 - sky.up * 6, 7, 0, 0, 7); g.fill(); const dy = s.y - WY(); if (!s.on && dy > 0 && dy < 6 && Math.abs(s.x - WX()) < 3.5) g.globalAlpha = .45; pic('ship_b', -78); g.globalAlpha = 1; if (s.on) g.drawImage(hero(G.party[0], P.look + '0', 0, 1), Math.round(x - 16), Math.round(y - 62)); pic('ship_h', -24); const t = now / 60, r = Math.abs(Math.sin(t)) * 9 + 2; g.fillStyle = '#e8d8b0'; if (sky.up > 0) g.fillRect(Math.round(x + (L_ ? 33 : -35)), Math.round(y - 14 - r), 2, r * 2); }];
}
