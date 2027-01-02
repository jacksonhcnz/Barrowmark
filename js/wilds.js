'use strict';
// ---------- Things to find out on the long walks: signposts by the roads, and camps, chests, shrines and cairns off them ----------
const FCELL = 46, finds = new Map(), AREA = { chest: .22, camp: .22, shrine: .11, cairn: .45 }; // one chance of a find in every FCELL by FCELL paces
prop('signpost', 22, 26, s => { s.limb(11, 3, 1.3, 11, 24, 1.5, WOOD); s.poly([[3, 4], [17, 4], [20, 7], [17, 10], [3, 10]], WOOD, 1.1, .7).poly([[5, 12], [19, 12], [19, 17], [5, 17], [2, 14.5]], WOOD, .95, .55); s.line(5, 7, 15, 7, BLK, .4).line(7, 14.5, 17, 14.5, BLK, .4); });
prop('camp', 24, 12, s => { const a = R(225, .07, .5); for (const [x, y] of [[4, 7], [7, 9.6], [12, 10.4], [17, 9.6], [20, 7], [17, 4.6], [7, 4.6]]) s.blob(x, y, 2.3, 1.8, a); s.limb(7, 8, 1.3, 17, 5.4, 1.3, WOOD).limb(7, 5.4, 1.3, 17, 8, 1.3, WOOD); });
prop('shrine', 18, 24, s => { const a = R(222, .12, .6); s.poly([[2, 19], [16, 19], [17, 23], [1, 23]], a, .9, .5).poly([[5, 8], [13, 8], [13, 19], [5, 19]], a, 1, .5).poly([[2, 8], [9, 1], [16, 8]], R(8, .5, .46), 1, .6).poly([[7, 11], [11, 11], [11, 18], [7, 18]], [BLK, BLK, [60, 40, 30], [60, 40, 30], [90, 60, 30]]); s.dot(9, 15, [255, 220, 120], 1.3); });
prop('cairn', 18, 18, s => { const a = R(225, .08, .55); s.blob(9, 14.4, 7.6, 3.2, a).blob(8.6, 10.4, 5.6, 2.6, a).blob(9.4, 7, 4, 2.1, a).blob(9, 4, 2.5, 1.7, a); });

const CAIRNS = ['A scratched stone: I WAS GOING TO TURN BACK TOMORROW.', 'A scratched stone: HERE LIES A VERY GOOD MULE. And under that, smaller: and Edwin.', 'Three stones, one on top of another. Someone has gone to a lot of trouble to say nothing.', 'A scratched stone: HALF WAY. It does not say between what.', 'A scratched stone: THE VIEW IS BETTER FROM UP THERE. There is no up there.', 'A pair of boots, neatly side by side. The stones are on top of the rest.', 'A scratched stone: HE SAID IT WAS FRIENDLY.', 'A scratched stone: KEEP LEFT. Somebody else has scratched: DO NOT.', 'Somebody has left a wooden horse here, with a flower in its mouth. The flower is fresh.', 'A scratched stone: THE STAR WAS BEAUTIFUL. EVERYONE FORGETS THAT PART.', 'A scratched stone: WE WERE FIVE. Four of the marks have been crossed out.', 'A scratched stone: SHORT CUT. There are quite a lot of stones here.', 'You add a stone. It seems polite.', 'A scratched stone: IF YOU CAN READ THIS, IT HAS STOPPED SNOWING.', 'A scratched stone: I BURIED THE SOUP. DO NOT DIG UP THE SOUP.', 'A tin cup, and a note under it: Help yourself. There is nothing in the cup.', 'A scratched stone: THE FIRST KING SLEPT HERE. And under that: BADLY.', 'A scratched stone: LISTEN. You listen. Something a long way down is counting.'];
// the one find in a cell, or nothing. Worked out the first time the ground there is filled in
function findIn(cx, cy) {
  const k = cy * 1000 + cx; if (finds.has(k)) return finds.get(k); const q = hash(cx, cy, 601), x0 = cx * FCELL, y0 = cy * FCELL; if (q > .8) { finds.set(k, null); return null; }
  for (let n = 0; n < 5; n++) {
    const x = x0 + 3 + Math.floor(hash(cx, cy, 610 + n) * (FCELL - 6)), y = y0 + 3 + Math.floor(hash(cx, cy, 620 + n) * (FCELL - 6)), i = inW(x, y) ? wi(x, y) : -1; if (i < 0) continue; if (!filled[oi(blockOf(x), blockOf(y))] || !filled[oi(blockOf(x), blockOf(y + 1))]) return null; // not yet: ask again later
    if (w.t[i] < 2 || w.t[i] >= 8 || w.o[i] === 2 || wSolid(x, y + 1) || wSolid(x - 1, y) && wSolid(x + 1, y) || vilIn(x, y, OUTER) || w.poi.some(p => Math.abs(p.x - x) < 12 && Math.abs(p.y - y) < 12)) continue;
    let r = hash(cx, cy, 630), kind = 'cairn'; for (const a in AREA) { if (r < AREA[a]) { kind = a; break; } r -= AREA[a]; } const f = { k: kind, id: k, x, y }; w.o[i] = 0; finds.set(k, f); return f;
  }
  finds.set(k, null); return null;
}
// a signpost beside the road at every junction, and now and then along the way
let posts = null;
function signposts() {
  if (posts) return posts; posts = []; for (const [a, p] of laneAt) { if (p.n < 3 && hash(a, 1, 640) > .16 || TOWNS.some(t => Math.hypot(t.wx - p.x, t.wy - p.y) < 50)) continue; posts.push({ k: 'sign', id: 's' + a, x: Math.round(p.x) + 6, y: Math.round(p.y) + 5, at: a }); } return posts;
}
function settle(s) { // the first dry, open spot near the road
  if (s.ok !== undefined) return s.ok; for (let j = -8; j <= 8; j += 8) for (let i = -8; i <= 8; i += 8) if (inW(s.x + i, s.y + j) && !filled[oi(blockOf(s.x + i), blockOf(s.y + j))]) return false;
  let b = null, bd = 99; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const x = s.x + i, y = s.y + j; if (!inW(x, y) || w.t[wi(x, y)] < 2 || w.t[wi(x, y)] >= 8 || w.o[wi(x, y)] === 2) continue; let road = 0; for (const [a, c] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (inW(x + a, y + c) && w.t[wi(x + a, y + c)] >= 8) road = 1; const d = Math.hypot(i, j); if (road && d < bd) { bd = d; b = [x, y]; } }
  if (b) { [s.x, s.y] = b; w.o[wi(s.x, s.y)] = 0; } return s.ok = !!b;
}
function findsNear() {
  const X = WX(), Y = WY(), L = []; for (let j = Math.floor((Y - 26) / FCELL); j <= Math.floor((Y + 18) / FCELL); j++) for (let i = Math.floor((X - 26) / FCELL); i <= Math.floor((X + 26) / FCELL); i++) { const f = i >= 0 && j >= 0 && findIn(i, j); if (f && Math.abs(f.x - X) < 26 && Math.abs(f.y - Y) < 24) L.push(f); }
  for (const s of signposts()) if (Math.abs(s.x - X) < 34 && Math.abs(s.y - Y) < 34 && settle(s)) L.push(s); return L;
}
const findAt = (x, y) => findsNear().find(f => f.x === x && f.y === y);
const CAMPREST = 600000, findOpen = f => f.k === 'chest' || f.k === 'shrine' ? !G.finds[f.id] : f.k === 'camp' ? !(G.time - G.finds[f.id] < CAMPREST) : true, findArt = f => f.k === 'chest' ? (G.finds[f.id] ? 'chestO' : 'chest') : f.k === 'sign' ? 'signpost' : f.k;
const onRoad = () => F.mode === 'world' && w.t[wi(P.x, P.y)] >= 8;
const DIR8 = ['East', 'South-east', 'South', 'South-west', 'West', 'North-west', 'North', 'North-east'], bearing = (x, y) => DIR8[(Math.round(Math.atan2(y, x) / 6.2832 * 8) + 8) % 8];
async function useFind(f) {
  const lv = zoneLv(f.x, f.y);
  if (f.k === 'sign') { const l = TOWNS.map(t => [t, Math.hypot(t.wx - f.x, t.wy - f.y)]).sort((a, b) => a[1] - b[1]).slice(0, 3); await say(l.map(([t, d]) => `${bearing(t.wx - f.x, t.wy - f.y)}: ${t.n}, ${Math.round(d / 10) * 10} paces.`).join('\n')); }
  else if (f.k === 'cairn') await say(CAIRNS[Math.floor(hash(f.x, f.y, 650) * CAIRNS.length)]);
  else if (f.k === 'camp') { if (await ask('Somebody left this fire burning, and left in a hurry. It is warm.', ['Rest here', 'Keep walking']) === 0) { await fadeOut(400); restAll(); G.finds[f.id] = Math.max(1, Math.round(G.time)); await wait(500); await fadeIn(500); sfx('heal'); await say('Everyone is fully restored. The fire has burned down to ash.'); save(); } }
  else if (f.k === 'chest') { G.finds[f.id] = 1; sfx('chest'); if (hash(f.x, f.y, 660) < .55) { const n = earn(14 + lv * 9 + hash(f.x, f.y, 661) * 20); G.gold += n; await say(`Half buried, and forgotten. Found ${n} gold.`); } else { const id = rnd.pick(stealTable(lv)); give(id); await say(`Half buried, and forgotten. Found ${IT[id].n}. ${itemDesc(id)}`); } save(); }
  else if (f.k === 'shrine') { G.finds[f.id] = 1; sfx('holy'); const l = [], M = []; for (const c of G.party) { const j = gainJp(c, 6); if (j.mas) M.push(c); else if (j.lv) l.push(`${c.n}: ${c.job} level ${j.lv}!`); } await say('A wayside shrine, no bigger than a cupboard. You sit for a while, and think about your work.\nEveryone gains 6 job points. ' + l.join(' ')); for (const c of M) await sayMastery(c); await newJobs(); save(); }
}
