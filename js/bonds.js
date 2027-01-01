'use strict';
// ---------- Companion stories, the play clock and the completion count ----------
// G.play = milliseconds played, everything included. G.bond = per companion: t time together, n chapters finished,
// kills { monster: count }, rest nights, been { town: 1 }, no = turned down for now. Only counted while they travel with you.
const BOND = {
  Bram: {
    title: 'The Empty Chair', col: '#ffb070', ch: [
      { n: 'A Proper Stew', need: { t: 15, rest: 2 }, lv: 3, mon: 'mush', reg: 'vale', cnt: 6, goal: '', item: 'hipotion',
        offer: ['You never asked why I carry so much food. Most people ask. Usually with their mouth full.', 'When I was nine there was a bad winter. My sister Nell gave me her half and told me she had eaten. She had not. She always did that.', 'She left when I was fourteen, to find work. I have been carrying her half ever since. Anyway. Dozecaps. I need six, for a stew. A proper one.'],
        wait: 'Dozecaps, out in the Vale. The red ones. Do not lick them.', done: ['Smell that. That is Nell\'s stew. She made it out of a boot once, and it was still better than mine.', 'I set out one bowl too many. I always do. You have it. Go on. It is only sad if it gets cold.'], log: 'Bram carries two lunches because his sister Nell once gave him hers. She left home to find work when he was fourteen, and he still sets a place for her.' },
      { n: 'Nell\'s Handwriting', need: { t: 45, kill: ['wolf', 8], town: 'salt' }, lv: 9, town: 'fen', goal: 'Visit Fenreach with Bram and ask after Nell.', item: 'elixir',
        offer: ['I asked around in Saltmere, while you were buying things. There was a cook on the boats, years ago. Loud. Hit a man with a ladle.', 'That is Nell. That is exactly Nell. They still had a recipe she had written down, and it said "more" at the end of every line.', 'She took a boat to Fenreach. Will you come and ask with me? I am all right with monsters. I am not very good at asking.'],
        wait: 'Fenreach. I have been practising what to say. So far I have "hello".', done: ['She was here! She cooked at the inn for three winters. Nobody went hungry, and nobody was allowed to say thank you.', 'Then she joined a caravan going east, to the Sunder Oasis. She told them she was saving up to go home. To see if her brother had grown.', 'I have grown. I have grown quite a lot.'], log: 'Nell cooked on the Saltmere boats and then at Fenreach, before joining a caravan to the Sunder Oasis. She was saving to go home and see her brother.' },
      { n: 'The Other Half', need: { t: 90, town: 'sun' }, lv: 14, dun: 'cradle', goal: 'Clear Scorpion\'s Cradle, where Nell\'s caravan was lost.', item: 'nellpan',
        offer: ['Her caravan never got to the next well. The drovers say it went to ground by Scorpion\'s Cradle, and that Mother Sting has sat on the way out ever since.', 'They also say that some nights there is smoke. Somebody in there is cooking.', 'I am going. I would like it if you came. I would like it very much.'],
        wait: 'Scorpion\'s Cradle. There was smoke. I am not imagining the smoke.', done: ['She was behind the last wall, with eleven people and one pot. She had kept every one of them alive. She looked at me and said, "You are late, and you are thin."', 'I gave her the other half of my lunch. I have been carrying it for eleven years. Not the same one. You know what I mean.', 'She is taking them all home to Hearthwick. She said to give you this. She said you had better use it.'], log: 'Nell had kept eleven people alive in the dark behind Scorpion\'s Cradle, with one pot. Bram gave her the other half of his lunch. She is going home.' }]
  },
  Sorrel: {
    title: 'The Second Author', col: '#a9b8ff', ch: [
      { n: 'Things That Look Back', need: { t: 15, kinds: 8 }, lv: 8, mon: 'gazer', reg: 'mire', cnt: 4, goal: '', item: 'ether',
        offer: ['Eight kinds so far. I have drawn all of them, and only two of the drawings have been bled on. We are doing very well.', 'I should tell you something. The book is not only mine. The first nine chapters were written by my teacher, Ysolde Vane. I have been letting people think otherwise.', 'Her tenth chapter was to be on Bog Gazers. She wrote one line: "They are not looking at us. They are reading." I need to see four of them, up close.'],
        wait: 'Bog Gazers, in the mire. Four. I shall stand behind you and take notes.', done: ['She was right. They go left to right. They were reading my notebook over my shoulder, and one of them sighed.', 'I have put her name on the first page. In pencil. It is a start.'], log: 'Sorrel\'s book was begun by her teacher, Ysolde Vane, and she has been letting people think it was all hers. She has now put Ysolde\'s name on it. In pencil.' },
      { n: 'The Margin Notes', need: { t: 45, read: 8, kinds: 14 }, lv: 15, town: 'sun', goal: 'Visit the Sunder Oasis with Sorrel to find Ysolde\'s letters.', item: 'elixir',
        offer: ['All those books we have been reading. Somebody has been writing in the margins. "Nonsense." "Better." "Who told you this?" I know that handwriting. I was marked by it for six years.', 'Ysolde disappeared four winters ago. We had quarrelled. I told her that the book would be finished sooner without her. It was not even true.', 'The newest note says that her letters are held at the Sunder Oasis. Will you come?'],
        wait: 'The Sunder Oasis. She will have asked them to charge me for storage.', done: ['Eleven letters. All to me. She never sent any of them. The first says that I am an arrogant child. The last says that I was right about the wolves.', 'She went north, to see a glacier that had started to walk. She thought it would make a good last chapter.', 'I would like to sit down for a minute, please. Do not write that down. That is my job.'], log: 'Ysolde wrote Sorrel eleven letters after they quarrelled and never sent them. The last says she went north, to see a glacier that had begun to walk.' },
      { n: 'The Last Chapter', need: { t: 90, kinds: 19, town: 'frost' }, lv: 21, dun: 'blue', goal: 'Clear the Blue Deep and find Ysolde\'s last camp.', item: 'yslens',
        offer: ['The walking glacier is called Old Rimeback, and it lives in the Blue Deep. She camped inside. Nobody camps inside a glacier unless they are very stupid or nearly finished.', 'I know what we are going to find. I have done the sums. I would still like to go and get her notes.'],
        wait: 'The Blue Deep. She hated the cold. She must have been so annoyed.', done: ['She was at her desk. Of course she had brought a desk. The ice had kept everything, even the ink.', 'The last page says: "If Sorrel is reading this, the book was always hers. I only corrected the spelling." And under that: "There is no K in magic."', 'It will have both our names on it. In ink. She left her glasses on the page, for whoever came. You look after them. I cannot see a thing just now, and it is not my eyes.'], log: 'Sorrel found Ysolde\'s last camp in the ice of the Blue Deep, with the final page finished. The book will carry both their names, in ink.' }]
  },
  Odo: {
    title: 'A Candle for Each', col: '#ffe9a0', ch: [
      { n: 'Three Small Lights', need: { t: 15, rest: 3 }, lv: 6, stones: 3, goal: 'Light candles at standing stones with Odo', item: 'ether',
        offer: ['Can I ask for something? It is not important. Well. It is to me.', 'I light a candle for everyone who goes in somewhere. When they come out, I put it out again. That is the best part. I am three behind.', 'They ought to be lit at the old stones, where people can see them. Any three. I will bring the matches.'],
        wait: 'Any three standing stones. It does not matter if we have been there before. It is a different candle.', done: ['There. Three lights. They are for Hale, Marrin and Little Jo. I was their healer.', 'I have not said their names out loud for a while. They sound the same. That is good. I was worried.'], log: 'Odo lit candles at three standing stones for Hale, Marrin and Little Jo. He was their healer, and he had not said their names in a long time.' },
      { n: 'The One Who Waited', need: { t: 45, kill: ['ghost', 6] }, lv: 18, town: 'frost', goal: 'Visit Frosthollow with Odo and ask about his old party.', item: 'elixir',
        offer: ['You have seen how I am with Mourners. I always stop for a moment. I check their faces first.', 'We went north, the four of us, to a den. Hale told me to wait outside with the packs. I waited two days. Then I got scared, and I walked home.', 'I never went back to ask. Would you come with me? If I go on my own I will only wait outside.'],
        wait: 'It is a long way north. I know. I have walked it once, quite fast, in the other direction.', done: ['The hunters remember them. There was a family trapped in that den. Hale and the others held the way so that they could get out. All five of them did.', 'One of the children is a hunter now. She said there was a man outside who gave them bread and bandages, and pointed them at the town.', 'That was me. I had forgotten that. How could I have forgotten that?'], log: 'Odo waited outside a den in the north and walked home when his friends did not come out. A family did come out. He had fed them, bandaged them, and forgotten it.' },
      { n: 'Everybody Out', need: { t: 90, rest: 8 }, lv: 19, dun: 'howl', goal: 'Clear the Howling Den and bring Odo\'s friends out.', item: 'odocandle',
        offer: ['It is the Howling Den. There is something worse than wolves in charge there now.', 'I would like to go in this time. Right in. To the back. I have brought four candles, and I would like to bring them out again.', 'I am very frightened. I thought I should mention it. I am still going.'],
        wait: 'The Howling Den, in the Frostfells. I am ready. I have been ready since about four this morning.', done: ['They were together, at the narrow part, all facing the same way. I sat with them for a bit. I told them about you.', 'Then I carried the candles out, and I put them out, one at a time, in the daylight. That is how you do it. That is the best part.', 'This is the fourth one. It was mine. I lit it for myself, that day, and I never put it out. You keep it lit. I do not think that I need it now.'], log: 'Odo walked to the back of the Howling Den and brought his friends\' candles out into the daylight. He gave you the fourth, which he had once lit for himself.' }]
  }
};
acc('nellpan', 'Nell\'s Ladle', 'Max HP +20%, attack +8%.', { hp: .2, str: .08 }, 2600); acc('yslens', 'Ysolde\'s Glasses', 'Magic +16%, critical +6%.', { ma: .16, crit: .06 }, 2600); acc('odocandle', 'Odo\'s Fourth Candle', 'Max HP +12%, magic +8%. No poison.', { hp: .12, ma: .08, im: ['poison'] }, 2600);

const bnd = id => { const A = G.bond || (G.bond = {}); return A[id] || (A[id] = { t: 0, n: 0, kills: {}, rest: 0, been: {} }); };
const bondQ = id => G.quests.find(q => q.k === 'bond' && q.mate === id && q.s !== 'done'), mates = () => G.party.filter(c => BOND[kid(c)]);
const minT = ms => { const m = Math.floor(ms / 60000), h = m / 60 | 0; return h ? `${h} h ${m % 60} min` : `${m} min`; };
// what still stands between you and the next chapter: [words, have, need]
function bondNeeds(id) {
  const B_ = bnd(id), c = BOND[id].ch[B_.n], N_ = c && c.need, L = []; if (!c) return L;
  if (N_.t) L.push(['Minutes together', Math.floor(B_.t / 60000), N_.t]); if (N_.rest) L.push(['Nights at an inn or camp', B_.rest, N_.rest]); if (N_.kill) L.push([many(MON[N_.kill[0]].n) + ' beaten together', B_.kills[N_.kill[0]] || 0, N_.kill[1]]);
  if (N_.kinds) L.push(['Kinds of creature beaten', Object.keys(B_.kills).length, N_.kinds]); if (N_.read) L.push(['Books read', Object.keys(shelf()).length, N_.read]); if (N_.town) L.push([`Visit ${townOf(N_.town).n} together`, B_.been[N_.town] ? 1 : 0, 1]);
  return L.map(l => [l[0], Math.min(l[1], l[2]), l[2]]);
}
const bondReady = id => { const q = bondQ(id); return q ? q.s === 'ready' : bnd(id).n < 3 && bondNeeds(id).every(l => l[1] >= l[2]); };
const bondWho = () => G ? mates().find(c => bondReady(kid(c))) : null;

// ---- the clock: menus, fights and conversations all count; the title screen and a hidden page do not ----
let bondT = 0;
function clock(ms) {
  if (!G || F.mode === 'title') return; if (G.play == null) { G.play = G.time || 0; for (const c of roster()) if (BOND[kid(c)]) bnd(kid(c)).t = G.play; } // journeys begun before v2.0
  G.play += ms; for (const c of mates()) bnd(kid(c)).t += ms; bondT += ms; if (bondT > 700 && free()) { bondT = 0; bondLook(); }
}
function bondLook() {
  for (const c of mates()) {
    const id = kid(c), B_ = bnd(id), q = bondQ(id); if (F.mode === 'town') B_.been[F.map.t.id] = 1;
    if (q && q.s === 'on' && (q.visit ? F.mode === 'town' && F.map.t.id === q.visit : q.dun ? G.clear[q.dun] : 0)) { q.s = 'ready'; G.track = q.id; }
    if (bondReady(id)) { const k = B_.n + (q ? 'r' : 'o'); if (B_.told !== k) { B_.told = k; toast(`${c.n} wants to talk to you`, C.grn); sfx('quest'); } }
  }
}
function bondKills(names) { for (const c of mates()) { const K = bnd(kid(c)).kills; for (const n of names) if (n) K[n] = (K[n] || 0) + 1; } }
function bondRest() { for (const c of mates()) { const B_ = bnd(kid(c)); B_.rest++; } }
async function bondStone(p) { const q = G.party.some(c => kid(c) === 'Odo') && bondQ('Odo'); if (!q || !q.at || q.s !== 'on' || q.at[p.id]) return; q.at[p.id] = 1; q.have = Object.keys(q.at).length; sfx('holy'); await say(['There. That one is for Hale. He went first. He always went first.', 'This one is Marrin\'s. She would say that I have put it on crooked.', 'And Little Jo. She was taller than all of us. It was that sort of joke.'][q.have - 1] || 'There. A little light.', 'Odo'); if (q.have >= q.need) q.s = 'ready'; }
async function bondNight() { const c = mates().find(c => bondReady(kid(c)) && bnd(kid(c)).no !== bnd(kid(c)).n); if (c) { await say(`${c.n} sits down beside you.`); await bondTalk(kid(c)); } }
async function bondTalk(id) {
  const B_ = bnd(id), D = BOND[id], tell = async l => { for (const s of l) await say(s, id); }; let q = bondQ(id);
  if (q && q.s !== 'ready') return tell([D.ch[B_.n].wait]);
  if (q) { const T_ = D.ch[B_.n]; await tell(T_.done); q.s = 'done'; B_.n++; await facPay(q); if (IT[q.item].k === 'c') { await say(`${IT[q.item].n}. ${IT[q.item].d}`); const c = G.party.find(c => kid(c) === id); if (c && !c.c) { equip(c, 'c', q.item); toast(`${c.n} equips ${IT[q.item].n}`, C.gold); } } if (G.track === q.id) autoTrack(); if (B_.n === 3) toast(`${D.title}: complete`, C.gold); return save(); }
  if (!bondReady(id)) return; const T_ = D.ch[B_.n]; await tell(T_.offer);
  if (await ask(`${D.title}, part ${B_.n + 1}: ${T_.n}.`, ['We will do it', 'Not now'], id) !== 0) { B_.no = B_.n; return save(); }
  q = { id: `b_${id}_${B_.n}`, k: 'bond', mate: id, n: T_.n, goal: T_.goal, gold: earn(80 + T_.lv * 45), xp: Math.round(need(T_.lv) * .7), item: T_.item, txt: T_.offer[T_.offer.length - 1] };
  if (T_.mon) Object.assign(q, { mon: T_.mon, reg: T_.reg, need: T_.cnt, have: 0 }); if (T_.town) q.visit = T_.town; if (T_.stones) Object.assign(q, { at: {}, need: T_.stones, have: 0 }); if (T_.dun) { q.dun = T_.dun; G.marks[T_.dun] = 1; }
  addQuest(q); if (T_.dun && G.clear[T_.dun]) { q.s = 'ready'; await say(`You have already been there. ${id} asks you to go back, just the once, and it is quiet enough now to look properly.`); await bondTalk(id); } save();
}
const bondLog = id => { const L = [], M = MATES[id], n = bnd(id).n; L.push({ id: id + 'h', n: 'How you met', t: `You met ${id} in ${townOf(M.town).n}. "${M.hello[M.hello.length - 1]}"` }); BOND[id].ch.forEach((c, i) => { if (i < n) L.push({ id: id + i, n: c.n, t: c.log }); }); return L; };
async function bondMenu() {
  const K = Object.keys(BOND); let f = K[0]; for (let sel = 0; ;) {
    const has = id => roster().some(c => kid(c) === id), here = id => G.party.some(c => kid(c) === id), p = panel(() => {
      win(4, 4, 248, 216); g.fillStyle = '#ffffff30'; g.fillRect(12, 68, 232, 1); const D = BOND[f]; if (!has(f)) { wrap(`Somebody in ${townOf(MATES[f].town).n} might be glad to be asked along.`, 226).forEach((s, i) => text(s, 14, 78 + i * 11, C.dim)); return; }
      const B_ = bnd(f), q = bondQ(f), c = D.ch[B_.n]; text(D.title, 14, 76, D.col); for (let i = 0; i < 3; i++) { g.fillStyle = '#0c0a20'; g.fillRect(190 + i * 18, 77, 15, 7); g.fillStyle = i < B_.n ? D.col : '#39449c'; g.fillRect(191 + i * 18, 78, 13, 5); }
      text(`Together ${minT(B_.t)}`, 14, 90, C.dim); if (!here(f)) text('Waiting at the inn', 242, 90, C.ylw, 2);
      if (!c) { wrap('There is nothing left unsaid. It is a comfortable sort of quiet.', 226).forEach((s, i) => text(s, 14, 110 + i * 11)); return; }
      if (q) { text(c.n, 14, 110, C.gold); const l = wrap(qGoal(q), 226); l.forEach((s, i) => text(s, 14, 124 + i * 11, C.blu)); wrap(q.txt, 226).slice(0, 5).forEach((s, i) => text(s, 14, 130 + l.length * 11 + i * 11)); return; }
      if (bondReady(f)) { text(here(f) ? `${f} has something to tell you.` : `Bring ${f} along to hear what is next.`, 14, 110, C.grn); return; }
      text(`To hear part ${B_.n + 1} of ${f}'s story:`, 14, 110, C.gold); bondNeeds(f).forEach(([t, a, b], i) => { const ok = a >= b; text(t, 14, 126 + i * 13, ok ? C.grn : C.w); text(b === 1 ? (ok ? 'Done' : 'Not yet') : `${a} of ${b}`, 242, 126 + i * 13, ok ? C.grn : C.dim, 2); });
    });
    const m = new Menu({ x: 4, y: 4, w: 246, noBox: 1, rows: 3, lh: 13, title: 'Companions', sel, items: K.map(k => ({ t: has(k) ? k : '? ? ?', c: has(k) ? C.w : C.dim, r: !has(k) ? '' : here(k) && bondReady(k) ? 'Talk' : bnd(k).n + ' of 3', rc: here(k) && bondReady(k) ? C.grn : C.dim })), onSel: i => f = K[i] });
    const i = await m.pick(); m.close(); p.close(); if (i < 0) return; sel = i; if (!has(f)) sfx('no'); else if (here(f) && bondReady(f)) await bondTalk(f); else await readLog(f, () => bondLog(f));
  }
}

// ---- how much of the Mark has been seen: [name, have, of, weight] ----
let exAll = null; // the map squares that can be uncovered on foot
function reachable() { if (exAll) return exAll; const seen = new Uint8Array(N * N), q = [wi(START.x, START.y)], S = new Set(); seen[q[0]] = 1; for (let h = 0; h < q.length; h++) { const x = q[h] % N, y = q[h] / N | 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (inW(x + i * 4, y + j * 3)) S.add(exIdx(x + i * 4, y + j * 3)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inW(x + a, y + b) && !wSolid(x + a, y + b) && !seen[wi(x + a, y + b)]) { seen[wi(x + a, y + b)] = 1; q.push(wi(x + a, y + b)); } } return exAll = [...S]; }
function progress() {
  const S = fst(), F_ = Object.keys(FACT), n = f => S.n[f] || 0, sum = (l, f) => l.reduce((a, x) => a + (+f(x) || 0), 0), R_ = reachable(), side = DUN.filter(d => !d.main), done = id => G.quests.some(q => q.id === id && q.s === 'done' && !q.void), found = k => w.poi.filter(p => p.k === k), have = roster().map(kid);
  const shut = f => G.main >= 7 || S.oath && S.oath !== f, fh = sum(F_, n) + (S.oath ? 1 : 0), ft = sum(F_, f => shut(f) ? n(f) : 3) + (S.oath || G.main < 7 ? 1 : 0); // an oath closes the other two for good, so they stop counting
  return [
    ['Main story', G.main + sum(CROWNS, c => !!G.clear[c]), 7 + CROWNS.length, 20], ['Caves and ruins', sum(DUN, d => !!G.clear[d.id]), DUN.length, 20], ['Lair bounties', sum(side, d => done('d_' + d.id)), side.length, 10],
    ['Faction quests', fh, ft, 10], ['Job trials', sum(Object.values(jtr()), v => Math.min(v, 3)), Object.keys(TRIAL).length * 3, 10], ['Companion stories', sum(Object.keys(BOND), id => bnd(id).n + have.includes(id)), 12, 10],
    ['Map explored', sum(R_, i => G.ex[i]), R_.length, 10], ['Places discovered', sum(w.poi, p => !!G.disc[p.id]), w.poi.length, 4], ['Standing stones', sum(found('stone'), p => !!G.stones[p.id]), found('stone').length, 2], ['Books read', Object.keys(shelf()).filter(b => BOOKS[b]).length, Object.keys(BOOKS).length, 2], ['Treasures dug up', sum(Object.keys(TREASURE), t => G.quests.some(q => q.k === 'map' && q.at === t && q.s === 'done')), Object.keys(TREASURE).length, 2]
  ];
}
const percent = () => { const L = progress().filter(l => l[2] > 0); return Math.floor(L.reduce((a, l) => a + l[3] * Math.min(1, l[1] / l[2]), 0) / L.reduce((a, l) => a + l[3], 0) * 100 + 1e-9); };
const played = () => G.play == null ? G.time || 0 : G.play;
async function progressMenu() {
  const L = progress().filter(l => l[0] !== 'Job trials'), pc = percent(), // they count, but how many there are is a secret
    p = panel(() => { win(4, 4, 248, 216); text('Progress', 14, 13, C.gold); text(pc + '% complete', 242, 13, C.gold, 2); text('Time played', 14, 28, C.dim); text(minT(played()), 242, 28, C.w, 2);
    L.forEach(([t, a, b], i) => { const y = 44 + i * 14, k = b ? Math.min(1, a / b) : 1, ok = k === 1; text(t, 14, y, ok ? C.grn : C.w); g.fillStyle = '#0c0a20'; g.fillRect(142, y + 1, 56, 6); g.fillStyle = ok ? '#8df08a' : '#ffd75e'; g.fillRect(143, y + 2, Math.round(54 * k), 4); text(!b ? 'Closed' : t === 'Map explored' ? Math.floor(k * 100) + '%' : `${a} of ${b}`, 242, y, ok ? C.grn : C.dim, 2); }); text(`${btn('cancel')} close`, 128, 203, C.dim, 1); });
  await new Promise(r => { const o = { key(a) { if (a === 'cancel' || a === 'ok' || a === 'menu') { sfx('back'); popUI(o); r(); } }, tap() { this.key('ok'); } }; UI.push(o); }); p.close();
}
// what the title screen says about the saved journey
function saveInfo(s) { const g0 = G; try { G = unpack(s); const l = G.loc, c = G.party[0], n = l.mode === 'town' ? townOf(l.id).n : l.mode === 'dun' ? dun(l.id).n : REG[RK[w.r[wi(l.x, l.y)]]].n; return { who: `${c.n}, level ${c.lv}`, at: n, t: minT(played()), pc: percent() + '% complete' }; } catch (e) { return null; } finally { G = g0; } }
