'use strict';
// ---------- Factions, the oath, the endings, and the journal that records it all ----------
// G.fac = { n: quests finished per faction, met, seen: journal entries read, oath, duel, end }
const FACT = {
  lan: {
    n: 'The Lanternwatch', rep: 'Sergeant Ilse', town: 'hearth', at: 3, sp: 6, lead: 'Elder Maud', col: '#ffd75e', want: 'Bury it. Keep the dead under the ground and the star asleep beneath them.',
    early: 'Lanternwatch. We walk the barrows at night so that you do not have to think about them. Speak to Maud, and come back if the Weeping Barrow lets you.',
    hello: ['You broke a Warden and walked home. Then you are who I need. I am Ilse, of the Lanternwatch.', 'We keep a light by every barrow in the Mark. There used to be sixty of us. I can hear all of us breathing in one room now.'],
    quests: [
      { n: 'The Third Grave', dun: 'bell', offer: ['The last party was three and we buried two. The third was my brother, Tam. Nobody ever found him.', 'Since that week a bell has tolled in the Bell Crypt. Tam used to ring the watch bell. Go and tell me I am wrong.'], wait: 'The Bell Crypt. If it is him, be quick about it.', done: ['It was him, then. Ringing the hour for a watch that never came to relieve him.', 'He is relieved now. Thank you. I will carve the third name myself.'], log: 'The Last Ringer was Tam, Ilse\'s brother and the missing third of the party sent before you. He rang the watch bell until you stopped him.' },
      { n: 'The Hangman\'s List', dun: 'gallow', offer: ['Tam carried a page torn from a list of names. The rest of it hangs in Gallows Ruin, with the Hangman.', 'I want to know who wrote my brother\'s name on it.'], wait: 'Gallows Ruin, out in the mire. Bring me the list, not the Hangman.', done: ['Everyone who ever opened a barrow is on here. Tam. Both of the others. And at the very top, in old ink...', 'Maud. Forty years ago. She opened the Weeping Barrow first. She has known what was in there all along.'], log: 'The Hangman kept the names of everyone who ever opened a barrow. The first is Elder Maud. She opened the Weeping Barrow forty years ago and told no one.' },
      { n: 'The Lantern Rite', dun: 'abbey', offer: ['I asked her. Maud wept, and then she told me. She went in to finish a rite that would bind the star without any crowns. She lost her nerve.', 'The rite was written at the Frostbound Abbey. Sister Silence froze the place rather than let it be read. I need you to read it.'], wait: 'The Frostbound Abbey, in the Frostfells. Dress for it.', done: ['A light that never goes out, and somebody always awake beside it. That is the whole rite. No crowns. No kings. Just a rota.', 'We can do that. We have been doing it for three hundred years without knowing why.'], log: 'The Lantern Rite can hold the star without crowns or kings. It needs one light that never goes out, and someone awake beside it for ever.' }
    ],
    vow: 'You are sworn to the Lanternwatch. When the star is in your hands they expect you to bring it to them, to be buried under a light and watched for ever.',
    oath: 'Swear to the Lanternwatch, and when the star falls into your hands, give it to us. We will bury it, and we will stay awake.', gift: 'watchlan', sworn: 'We will be at the throne when it is done. Bring the star down to us. Do not listen if it speaks.', cold: 'You swore to somebody else. I will keep your light burning anyway. That is what the watch is.',
    end: ['They put the star in a lantern and hung it in the deepest barrow in the Mark.', 'Ilse took the first night. There is a rota now. It has been written out for nine hundred years.', 'Maud carved her own confession under the names on the wall, and then asked for the second night.', '@Odo is on the rota for Tuesdays.'], after: 'Quiet night. Every one of them has been. I still count them.', endLog: 'You gave the star to the Lanternwatch. It is buried under a light that never goes out, and somebody is always awake beside it.'
  },
  crown: {
    n: 'The Crownsworn', rep: 'Lady Corvane', town: 'high', at: 4, sp: 7, lead: 'Lady Corvane', col: '#c79bff', want: 'Rule it. A crown fails on a dead head, so put one on the living.',
    early: 'You have the look of someone with an errand. Finish it. I only speak to people who have met Steward Aldis and stopped being impressed.',
    hello: ['Aldis told you to break the crowns. Did he tell you what they were for? No. He is careful that way.', 'I am Corvane. My line comes down from the first king. The Crownsworn believe he had the right idea, and simply had the bad manners to die.'],
    quests: [
      { n: 'The Swallowed Envoy', dun: 'stone', offer: ['I sent an envoy through Stonejaw Pass with my family\'s seal. The hill ate him. I would like the seal back.', 'And the envoy, if there is enough to be polite about.'], wait: 'Stonejaw Pass. The hill has my seal.', done: ['The seal of the first king. Look at the edge. Four notches, one for each crown. And a fifth.', 'There was meant to be a fifth crown. A living one. They buried him before it was finished.'], log: 'The first king\'s seal has five notches. The four crowns were only ever meant to help a fifth, worn by somebody living.' },
      { n: 'The Ninth Sun', dun: 'suns', offer: ['The pattern for the fifth crown was painted in the Vault of Nine Suns. Eight suns are paint. The ninth guards the drawing.', 'It will look at you. Do not take it personally.'], wait: 'The Vault of Nine Suns, in the dunes. The ninth one.', done: ['A circlet, thin as a wedding ring. The wearer does not hold the star down. The wearer listens to it, and tells it no.', 'Every day. For as long as they live. I have been told no all my life. I believe I know how it is done.'], log: 'The fifth crown is a plain circlet. Its wearer must hear the star every day and refuse it. Corvane means to wear it herself.' },
      { n: 'The Fifth Crown', dun: 'slag', offer: ['One forge ever ran hot enough. The Slagworks. It has lit itself again, and the dead Foreman will not let us in.', 'Clear the floor. I will bring the gold.'], wait: 'The Slagworks, in the Cinderwaste. I need the forge, not the Foreman.', done: ['It fits. I had rather hoped it would not.', 'They will say I wanted a throne. Let them. Somebody has to sit there, and I would sooner it was a person who minds.'], log: 'The fifth crown is forged, and it fits. Corvane is afraid of it, which may be the best thing about her.' }
    ],
    vow: 'You are sworn to the Crownsworn. When the star is in your hands Corvane expects you to set it in the fifth crown, which she means to wear.',
    oath: 'Swear to the Crownsworn, and when you take the star, set it in my circlet. I will carry it, and I will tell it no.', gift: 'circlet', sworn: 'When the first king falls, bring me the star. Quickly, please, before I think better of it.', cold: 'You have chosen other company. I shall see you at the throne, then. I would bring everyone.',
    end: ['You set the star in the circlet, and the circlet on a living head.', 'Corvane ruled the Mark for eleven good years. The roads were safe, and nothing knocked.', 'She does not sleep now. She says it is only talking. She says it has begun to ask nicely.', '@Odo writes to her, and the replies have started to come first.'], after: 'It asked after you this morning. I told it no. It is really quite a small word.', endLog: 'You set the star in the fifth crown and Corvane put it on. She hears it every day, and every day she tells it no.'
  },
  flame: {
    n: 'The Veiled Flame', rep: 'Mother Sefa', town: 'fen', at: 4, sp: 8, lead: 'Mother Sefa', col: '#ff8a5a', want: 'Wake it. The star has been calling for three hundred years, and nobody has asked it why.',
    early: 'You are listening for something, child. You do not know it yet. Come back when the old maps have been opened.',
    hello: ['There you are. The lamp leaned toward the door before you knocked. I am Sefa. I tend a very small fire that answers questions.', 'They have told you the star is a monster. Perhaps. But I have noticed that nobody who says so has ever spoken to it.'],
    quests: [
      { n: 'Lights That Wave Back', dun: 'leech', offer: ['There are pale lights in Leechlight Cavern. Folk say they lure people in. I say they are trying to be seen.', 'Something fat has been living off the confusion. Remove it, and then look at the lights.'], wait: 'Leechlight Cavern. Look at the lights when it is quiet.', done: ['They made a shape? The same one, over and over? Draw it for me. Yes. That is a door.', 'It is not luring anybody. It is asking to be let out.'], log: 'With Grandfather Leech gone, the lights in the cavern draw one shape again and again. Sefa says it is a door.' },
      { n: 'The Drowned Hymn', dun: 'sing', offer: ['The abbot of the Sunken Chapel wrote down half a hymn before he drowned. The other half is in the Singing Caves, in the dunes.', 'The Choirmaster has been filling the gaps with the names of dead caravans. Make it stop, and bring me the tune.'], wait: 'The Singing Caves, in the dunes. I need the tune underneath the names.', done: ['Hush. Listen. It is not a hymn at all. It is a direction. Up, and up, and left at the cold part.', 'Child, it is asking the way home.'], log: 'The hymn in the Sunken Chapel and the song in the Singing Caves are halves of one message. The star is asking the way home.' },
      { n: 'Behind the Veil', dun: 'smoke', offer: ['My own temple has gone wrong. The fire there answers, but something stands in front of it and changes the words.', 'I have worshipped that veil for thirty years. Tear it down. I want to hear what was behind it.'], wait: 'The Temple of Smoke, in the Cinderwaste. Tear down the veil.', done: ['I asked it one question. I asked if it was angry.', 'It said: "I was swallowed." And then it said: "Please." That was all. Thirty years, and that was all.'], log: 'The Veiled Flame had been twisting the star\'s words. Behind it was a small voice that said it had been swallowed, and said please.' }
    ],
    vow: 'You are sworn to the Veiled Flame. When the star is in your hands Sefa asks only that you open them, and let it go home.',
    oath: 'Swear to the Flame, and when you hold the star, do not put it out and do not lock it up. Open your hands.', gift: 'veilember', sworn: 'It knows your names now. It is frightened of you. Be gentle, at the end.', cold: 'You have promised it to somebody. I will not beg. It has done enough of that for both of us.',
    end: ['You opened your hands, and the star went up.', 'It had only ever been asking the way home. Three hundred years of knocking, and nobody had tried the door.', 'Every fire in the Mark leaned toward the sky that night. In the morning they burned the way fires do.', '@Odo says there is a new light, low in the north, and that it waves back.'], after: 'The lamp is only a lamp now. I find I do not mind. I look up instead.', endLog: 'You let the star go. It went home. There is a new light low in the north, and it seems to wave back.'
  }
};
acc('watchlan', 'Watch Lantern', 'Max HP +15%. Blocks poison and sleep.', { hp: .15, im: ['poison', 'sleep'] }, 3000); acc('circlet', 'Sworn Circlet', 'Attack and magic +14%.', { str: .14, ma: .14 }, 3000); acc('veilember', 'Veiled Ember', 'Magic and agility +12%. Halves fire.', { ma: .12, agi: .12, res: 'fire' }, 3000);
const OUT_LINES = ['The star went out like a candle in a clean room.', 'In Hearthwick, Elder Maud lay awake and listened to nothing at all.', 'The barrows stand open now. Children dare each other to go in.', '@Odo kept a small light in the window, in case.'];
const fst = () => G.fac || (G.fac = { n: { lan: 0, crown: 0, flame: 0 }, met: {}, seen: {}, oath: null, duel: 0, end: null, jn: 0 });
const facQ = f => G.quests.find(q => q.k === 'fac' && q.fac === f && q.s !== 'done');
function facMark(o) { // what to float over a faction leader's head
  if (!o.fac) return ''; const S = fst(), D = FACT[o.fac], q = facQ(o.fac); if (G.main < D.at || G.main >= 7 || (S.oath && S.oath !== o.fac)) return ''; return q ? (q.s === 'ready' ? '!' : '') : S.oath ? '' : '!';
}
async function facTalk(f) {
  const S = fst(), D = FACT[f], tell = async l => { for (const s of [].concat(l)) await say(s, D.rep); };
  if (G.main < D.at) return tell(D.early); const first = !S.met[f]; S.met[f] = 1;
  if (G.main >= 7) return tell(S.end === f ? D.after : { lan: 'It is over, then. I keep going out at dusk anyway. My feet have not been told.', crown: 'So that is that. I have a circlet and nowhere to wear it. You may laugh.', flame: 'The lamp has gone quiet. I hope you were kind.' }[f]);
  if (S.oath && S.oath !== f) return tell(D.cold); if (first) await tell(D.hello);
  const q = facQ(f), i = S.n[f], T = D.quests[i];
  if (q && q.s !== 'ready') { await tell(T.wait); return save(); }
  if (q) { q.s = 'done'; S.n[f]++; await tell(T.done); await facPay(q); if (G.track === q.id) autoTrack(); save(); if (S.n[f] < 3) return; }
  if (S.n[f] < 3) {
    const U = D.quests[S.n[f]], d = dun(U.dun); await tell(U.offer); if (await ask(`${U.n}. ${d.n}, level ${d.lv}.`, ['I will do it', 'Not now'], D.rep) !== 0) return save();
    const done = G.clear[d.id]; G.marks[d.id] = 1; addQuest({ id: `f_${f}_${S.n[f]}`, k: 'fac', fac: f, n: U.n, dun: d.id, town: D.town, gold: earn(120 + d.lv * 50), xp: Math.round(need(d.lv) * .8), item: d.lv < 12 ? 'hipotion' : 'elixir', txt: U.offer[U.offer.length - 1], s: done ? 'ready' : 'on' }); if (done) await say('You have already been there. You tell it all from the beginning.'); return save();
  }
  if (!S.oath) {
    await tell(D.oath); if (await ask('Swear to one and the other two will close their doors to you.', ['Swear the oath', 'I need time']) !== 0) return save();
    S.oath = f; for (const q of G.quests) if (q.k === 'fac' && q.fac !== f && q.s !== 'done') { q.s = 'done'; q.void = 1; } if (!G.quests.some(q => q.id === G.track && q.s !== 'done')) autoTrack(); sfx('holy'); give(D.gift); await say(`You are sworn to ${D.n.replace('The', 'the')}.\nReceived ${IT[D.gift].n}. ${IT[D.gift].d}`); return save();
  }
  await tell(D.sworn);
}
async function facPay(q) { G.gold += q.gold; give(q.item); G.done++; sfx('quest'); await say(`${q.n}: complete!\nReceived ${q.gold} gold and ${IT[q.item].n}.  Everyone gains ${q.xp} experience.`); const ups = []; for (const c of G.party) if (gainXp(c, q.xp)) ups.push(`${c.n} is now level ${c.lv}.`); if (ups.length) { sfx('level'); await say(ups.join(' ')); } }
function facCleared(d) { for (const q of G.quests) if (qRep(q) && q.dun === d.id && q.s === 'on') { q.s = 'ready'; G.track = q.id; toast(qSee(q), C.gold); sfx('quest'); } }
// whoever you did not side with is waiting at the throne; returns false if the party may not go in
async function throneDoor() {
  const S = fst(); if (S.duel || !Object.keys(S.met).length) return true; const f = S.oath === 'crown' ? 'lan' : 'crown', N_ = FACT[f].rep;
  for (const s of f === 'crown' ? ['That is far enough. I did ask nicely, in my way.', 'If you go in there without a crown to put it in, you will either kill it badly or let it out. I cannot allow either.'] : ['I walked all night to get here before you. Put her circlet down.', 'The last person who tried to wear that thing is on the other side of this door. I will not guard two of them.']) await say(s, N_);
  const r = await battle({ boss: { boss: N_, lv: 27, art: '@' + FACT[f].sp, pal: [], sk: f === 'crown' ? ['boltx', 'cleave', 'mendx'] : ['cleave', 'shieldx', 'firex'], wk: f === 'crown' ? 'fire' : 'ice', hpx: 5 }, bg: 'throne' });
  if (r === 'lose') { await defeat(); return false; } S.duel = f; await fadeIn(300); for (const s of f === 'crown' ? ['Enough. Enough. I yield.', 'Then you had better be right. I would hate to have been beaten by somebody who was only stubborn.'] : ['Lantern is out. That is it, then.', 'I will wait here with a light. If the wrong thing walks out wearing it, somebody should be here to see.']) await say(s, N_); save(); return true;
}
async function chooseEnd() {
  const S = fst(); S.end = 'out'; if (!S.oath) return OUT_LINES; await fadeIn(300); await say('The star lies in your hands. It is no bigger than a coal, and it is still warm.'); const f = S.oath, i = await ask(`You swore an oath to ${FACT[f].n.replace('The', 'the')}. Nobody is here to see whether you keep it.`, [{ lan: 'Give it to the watch', crown: 'Set it in the circlet', flame: 'Let it go home' }[f], 'Put it out for good'], null, 1); if (i === 0) S.end = f; return S.end === 'out' ? OUT_LINES : FACT[f].end;
}
// ---- journal: every entry is worked out from what has happened, so older saves have a full one too ----
const KINGT = { drown: ['The Drowned King', 'He drank the river to keep his people dry, and they left all the same. His crown is broken.'], glass: ['The Glass King', 'He could not bear to be looked at, or not to be. His crown is broken.'], pale: ['The Pale King', 'He froze his own heart so that it would keep. It did not. His crown is broken.'], cking: ['The Cinder King', 'He burned his own land so that nobody could take it. His crown is broken.'] };
function storyLog() {
  const S = fst(), m = G.main, L = [], add = (id, n, t) => L.push({ id, n, t });
  add('s0', 'The Star That Fell', 'Three hundred years ago a star fell on the Mark and the first king swallowed it. He was buried deep, with four crowned kings around him to keep him still. Then everyone forgot.');
  if (m >= 1) add('s1', 'The Knocking', 'Something is knocking on the inside of the Weeping Barrow. Elder Maud of Hearthwick sent you to tell it no. The last party she sent was three, and two were buried.');
  if (m >= 2) add('s2', 'The Warden\'s Warning', 'You broke the Barrow Warden. It said the star is listening. It had not been knocking to get out. It was knocking to warn somebody.');
  if (m >= 4) add('s3', 'Four Crowns', 'Steward Aldis of Highgarde says the four kings have woken with their crowns on, and a crown on a dead head feeds the star. All four crowns must be broken.');
  for (const c of CROWNS) if (G.clear[c]) add('k_' + c, ...KINGT[c]);
  if (m >= 5) add('s4', 'The Hollow Throne', 'With the last crown broken, a black spire rose out of the hill at dawn. The first king is inside, and so is what he swallowed.');
  if (S.duel) add('s5', S.duel === 'crown' ? 'Corvane at the Door' : 'Ilse at the Door', S.duel === 'crown' ? 'Lady Corvane tried to stop you entering the Hollow Throne without a crown for the star. She lost, and stood aside.' : 'Sergeant Ilse walked all night to stop you carrying the fifth crown into the Hollow Throne. She lost, and stayed to keep a light.');
  if (m >= 7) add('s6', 'The End of the Star', S.end && S.end !== 'out' ? FACT[S.end].endLog : 'The first king thanked you for undoing his locks. You put him down, and then you put out the star. The barrows are open, and quiet.' + (S.oath ? ` You had sworn an oath to ${FACT[S.oath].n.replace('The', 'the')}. You did not keep it.` : ''));
  return L;
}
function facLog(f) {
  const S = fst(), D = FACT[f], L = []; if (!S.met[f]) return L; L.push({ id: f + 'm', n: 'What they want', t: `${D.want} You met ${D.rep} in ${townOf(D.town).n}.` });
  D.quests.forEach((q, i) => { if (S.n[f] > i) L.push({ id: f + i, n: q.n, t: q.log }); else if (S.n[f] === i && facQ(f)) L.push({ id: f + i + 'o', n: q.n, t: `${q.offer[q.offer.length - 1]} ${facQ(f).s === 'ready' ? `It is done. Report to ${D.rep}.` : `Go to ${dun(q.dun).n}.`}` }); });
  if (S.oath === f) L.push({ id: f + 's', n: 'The Oath', t: D.vow }); else if (S.oath) L.push({ id: f + 'x', n: 'A Closed Door', t: `You swore yourself to ${FACT[S.oath].n.replace('The', 'the')}. ${D.rep} has nothing more to ask of you.` }); return L;
}
const unread = l => l.filter(e => !fst().seen[e.id]).length;
const allLog = () => [...storyLog(), ...Object.keys(FACT).flatMap(facLog)];
function noteJournal() { const S = fst(), n = allLog().length; if (n > S.jn) { if (S.jn) toast('Journal updated', C.blu); S.jn = n; } }
async function readLog(title, get) {
  const L = get().reverse(), S = fst(); let e = null; const p = panel(() => { win(4, 4, 248, 216); g.fillStyle = '#ffffff30'; g.fillRect(12, 118, 232, 1); if (e) { text(e.n, 14, 125, C.gold); wrap(e.t, 226).slice(0, 7).forEach((s, i) => text(s, 14, 138 + i * 11)); } });
  const m = new Menu({ x: 4, y: 4, w: 246, noBox: 1, rows: 8, title, items: L.map(q => ({ t: q.n, r: S.seen[q.id] ? '' : 'New', rc: C.grn })), onSel: (i, it) => { e = L[i]; if (it.r) { S.seen[e.id] = 1; } } }); while (await m.pick() >= 0) m.key('down'); m.close(); p.close();
}
async function factionMenu() {
  const S = fst(), K = Object.keys(FACT); let f = K[0]; for (let sel = 0; ;) {
    const p = panel(() => { win(4, 4, 248, 216); g.fillStyle = '#ffffff30'; g.fillRect(12, 68, 232, 1); const D = FACT[f], met = S.met[f]; if (!met) { text('Unknown', 14, 76, C.dim); wrap(`You have not dealt with them yet. Somebody in ${townOf(D.town).n} may be able to introduce you, once ${D.at === 3 ? 'the Weeping Barrow is quiet' : 'Steward Aldis has opened the old maps'}.`, 226).forEach((s, i) => text(s, 14, 90 + i * 11)); return; }
      text(D.n, 14, 76, D.col); text('Led by', 14, 90, C.dim); text(D.lead, 60, 90); text('Trust', 14, 102, C.dim); for (let i = 0; i < 3; i++) { g.fillStyle = '#0c0a20'; g.fillRect(60 + i * 16, 102, 13, 7); g.fillStyle = i < S.n[f] ? D.col : '#39449c'; g.fillRect(61 + i * 16, 103, 11, 5); } text(S.oath === f ? 'Sworn' : S.oath ? 'Closed to you' : S.n[f] === 3 ? 'They await your oath' : '', 112, 102, S.oath === f ? C.grn : C.ylw); wrap(D.want, 226).forEach((s, i) => text(s, 14, 118 + i * 11, C.blu)); const l = facLog(f), e = l[l.length - 1]; if (l.length > 1) { text(e.n, 14, 144, C.gold); wrap(e.t, 226).slice(0, 5).forEach((s, i) => text(s, 14, 156 + i * 11)); } });
    const m = new Menu({ x: 4, y: 4, w: 246, noBox: 1, rows: 3, lh: 13, title: 'Factions', sel, items: K.map(k => ({ t: S.met[k] ? FACT[k].n : '? ? ?', c: S.met[k] ? C.w : C.dim, r: S.oath === k ? 'Sworn' : unread(facLog(k)) ? 'New' : '', rc: C.grn })), onSel: i => f = K[i] }); const i = await m.pick(); m.close(); p.close(); if (i < 0) return; sel = i; if (S.met[f]) await readLog(FACT[f].n, () => facLog(f)); else sfx('no');
  }
}
async function journal() {
  for (let sel = 0; ;) {
    const nS = unread(storyLog()), nF = Object.keys(FACT).reduce((a, f) => a + unread(facLog(f)), 0), nQ = G.quests.filter(q => q.s !== 'done').length, m = new Menu({ x: 92, y: 40, w: 132, lh: 15, sel, title: 'Journal', items: [{ t: 'Quests', r: nQ ? nQ + ' active' : '' }, { t: 'Story so far', r: nS ? nS + ' new' : '', rc: C.grn }, { t: 'Factions', r: nF ? nF + ' new' : '', rc: C.grn }, { t: 'Job trials', r: Object.values(jtr()).filter(n => n === 4).length + ' of 10' }, { t: 'Companions', r: bondWho() ? 'Talk' : '', rc: C.grn }, { t: 'Library', r: Object.keys(shelf()).length + ' read' }, { t: 'Progress', r: percent() + '%' }] });
    const i = await m.pick(); m.close(); if (i < 0) return; sel = i; await [questMenu, () => readLog('Story so far', storyLog), factionMenu, trialMenu, bondMenu, library, progressMenu][i]();
  }
}

// ---------- Job trials: every job has a master with a hunt, a lair and a duel, for armour and a weapon only that job can use ----------
// These pieces grow with the highest level among your people, so an early one is never outclassed.
const GROW = (T_, L) => { let i = TLV.filter(l => l <= L).length - 1; return i >= 7 ? T_[7] + (L - 30) * (T_[7] - T_[6]) / 5 * .8 : lerp(T_[i], T_[i + 1], (L - TLV[i]) / (TLV[i + 1] - TLV[i])); };
const topLv = () => typeof G !== 'undefined' && G ? Math.max(...roster().map(c => c.lv)) : 1;
const relic = (id, job, ty, n, d, o, c) => { const W_ = WN[ty], A_ = AN[ty], it = IT[id] = { n, k: W_ ? 'w' : 'a', ty, ic: ty, tier: 7, uq: 1, job, pr: 3000, d, ...o }, def = (k, f) => Object.defineProperty(it, k, { enumerable: true, get: f }); if (W_) { def('atk', () => Math.round(GROW(WATK, topLv()) * W_[1] * 1.08)); def('mag', () => Math.round(GROW(WATK, topLv()) * Math.max(W_[2], o.mg || 0) * 1.08)); } else { def('def', () => Math.round(GROW(ADEF, topLv()) * A_[1] * 1.08)); def('mdf', () => Math.round(GROW(ADEF, topLv()) * A_[2] * 1.08)); } UNIQC[id] = c; };
relic('dawn', 'Knight', 'sword', 'Dawnbreaker', 'Holy.', { el: 'holy' }, R(48, .95, .7)); relic('oathplate', 'Knight', 'heavy', 'Orla\'s Oathplate', 'Max HP +15%.', { hp: .15 }, R(216, .5, .62));
relic('hillbreak', 'Brawler', 'fist', 'Hillbreakers', 'Critical +15%.', { crit: .15 }, R(16, .8, .5)); relic('hobcoat', 'Brawler', 'light', 'Hob\'s Old Coat', 'Max HP +12%.', { hp: .12 }, R(4, .7, .42));
relic('lastword', 'Thief', 'dagger', 'Last Word', 'Critical +20%.', { crit: .2 }, R(290, .5, .6)); relic('nightcoat', 'Thief', 'light', 'Nightcoat', 'Agility +15%.', { agi: .15 }, R(250, .35, .36));
relic('morning', 'Cleric', 'staff', 'Morning Staff', 'Magic +10%.', { ma: .1, el: 'holy' }, R(50, .9, .74)); relic('vesper', 'Cleric', 'robe', 'Vesper Robe', 'No poison or sleep.', { im: ['poison', 'sleep'] }, R(265, .4, .66));
relic('unwritten', 'Magus', 'rod', 'Unwritten Rod', 'Magic +15%.', { ma: .15 }, R(320, .75, .6)); relic('stormrobe', 'Magus', 'robe', 'Thrupp\'s Stormrobe', 'Max MP +25%.', { mp: .25 }, R(200, .85, .58));
relic('longquiet', 'Ranger', 'bow', 'The Long Quiet', 'Critical +20%.', { crit: .2 }, R(140, .5, .5)); relic('greenshade', 'Ranger', 'light', 'Greenshade', 'Agility +12%.', { agi: .12 }, R(120, .55, .36));
relic('secondverse', 'Bard', 'harp', 'Second Verse', 'Magic +12%.', { ma: .12 }, R(335, .75, .64)); relic('motley', 'Bard', 'light', 'Crowd-Pleaser', 'Max MP +20%.', { mp: .2 }, R(52, .9, .56));
relic('heavenspike', 'Lancer', 'spear', 'Heavenspike', 'Lightning.', { el: 'bolt' }, R(190, .8, .66)); relic('skyplate', 'Lancer', 'heavy', 'Skyfall Plate', 'Attack +8%.', { str: .08 }, R(205, .6, .5));
relic('antler', 'Summoner', 'staff', 'Antler Staff', 'Magic +15%.', { ma: .15, mg: 1 }, R(30, .4, .74)); relic('hartrobe', 'Summoner', 'robe', 'Robe of the Hart', 'Max HP +15%.', { hp: .15 }, R(140, .45, .44));
relic('unspoken', 'Runeblade', 'sword', 'Unspoken', 'Magic +12%.', { ma: .12, mg: .6 }, R(170, .8, .56)); relic('runeplate', 'Runeblade', 'heavy', 'Plate of Names', 'Max MP +20%.', { mp: .2 }, R(348, .6, .44));
const TRIAL = {
  Knight: { n: 'Dame Orla', town: 'high', hunt: ['goblin', 'vale', 5], dun: 'tower', w: 'dawn', a: 'oathplate', sk: ['cleave', 'shieldx'], hair: R(45, .1, .8), skin: R(24, .5, .62),
    say: ['A Knight stands in front. That is all it is. Everything else is polishing. Go and stand in front of some Gribbles for me.', 'Good. You came back dented. My old plate is in the Fallen Watchtower, where I left my last command. I did not stand in front, that day. Bring it out for me.', 'Keep it. It fits somebody who went back. One more lesson, and I shall teach it with a sword.', 'There. I could not move you. Dawnbreaker is yours. I have been waiting years to be allowed to sit down.'] },
  Brawler: { n: 'Old Hob', town: 'hearth', hunt: ['wolf', 'vale', 5], dun: 'candle', w: 'hillbreak', a: 'hobcoat', sk: ['quakex', 'howl'], hair: R(30, .05, .75), skin: R(20, .5, .5),
    say: ['Hands up. No, higher. You hit like somebody apologising. Go and argue with some wolves until you stop.', 'Better! I lost my coat down Candlewick Mine, forty years back. A spider took it. I let her. Go and be braver than me.', 'Ha! It still smells of the mine. You wear it. Now then. Hit me.', 'Oh, that was lovely. I felt that in my childhood. Take the Hillbreakers. My hands are only for soup now.'] },
  Thief: { n: 'Nim Quickly', town: 'salt', hunt: ['mush', 'vale', 5], dun: 'grotto', w: 'lastword', a: 'nightcoat', sk: ['spit', 'web', 'cleave'], hair: R(270, .3, .3), skin: R(26, .5, .68),
    say: ['Check your pockets. No? Then you were not paying attention. Dozecaps never see you coming. Go and practise.', 'I hid a coat in Saltwhisper Grotto, and then something large and wet moved in. Steal it back. I would, but I am retired. And afraid.', 'It suits you. It suited the man I stole it from, too. Last lesson. Take the knife off my belt, if you can.', 'When did you... oh, that is good. That is very good. It is called Last Word. You have earned it.'] },
  Cleric: { n: 'Sister Wynn', town: 'fen', hunt: ['rotcap', 'mire', 5], dun: 'chapel', w: 'morning', a: 'vesper', sk: ['mendx', 'boltx'], hair: R(200, .2, .7), skin: R(26, .6, .74),
    say: ['Healing is mostly laundry. But first the thing that makes them ill has to stop. The Rotcaps, please. As many as you can manage.', 'I sang in the Sunken Chapel as a girl. I got out. The abbot did not, and he is still singing. Let him finish.', 'You brought my vesper robe. I thought it had drowned with the rest of them. It is yours. Now show me that you can stay standing.', 'You kept them all on their feet. That is the whole of it. Take the Morning Staff. It is lightest at the end of a long night.'] },
  Magus: { n: 'Professor Thrupp', town: 'high', hunt: ['slime', 'vale', 6], dun: 'cistern', w: 'unwritten', a: 'stormrobe', sk: ['firex', 'icex', 'boltx'], hair: R(210, .1, .85), skin: R(24, .55, .72),
    say: ['Ah, a student! Or an assassin. Either way, I need slimes removed, by magic, with notes. Mostly the removing.', 'A colleague of mine tried to drink a thundercloud in the Dry Cistern. He is what drank the water. Do fetch my robe off him.', 'Barely singed! Wear it. For the final examination I shall attempt to kill you. It is traditional.', 'Full marks. I have never written down how the Unwritten Rod works, and I do not intend to start. Take it before I ask for it back.'] },
  Ranger: { n: 'Corrin Moss', town: 'fen', hunt: ['leech', 'mire', 5], dun: 'toad', w: 'longquiet', a: 'greenshade', sk: ['spit', 'cleave'], hair: R(25, .6, .3), skin: R(24, .45, .46),
    say: ['Shh. You walk like a cupboard. Go and hunt Mire Worms. They feel your feet. You will learn.', 'Better. I went into Toadstool Warren once, and slept nine days. I left my cloak and most of my nerve. Hold your breath.', 'I dreamed about that cloak. It is yours now. Last thing. Hit me before I hear you.', 'I did not hear it. I did not hear anything. That is what she is called. The Long Quiet. Look after her.'] },
  Bard: { n: 'Jessamy Reed', town: 'salt', hunt: ['mush', 'vale', 6], dun: 'oak', w: 'secondverse', a: 'motley', sk: ['howl', 'boltx', 'mendx'], hair: R(350, .65, .5), skin: R(26, .55, .7),
    say: ['Every song wants an audience. Dozecaps are a terrible one. Win them over. Or, you know, the other thing.', 'My partner went under the Hollowoak to find an echo, and never came out. We had a costume each. Bring me back one of them.', 'That one was his. You wear it. He hated when it hung in the dark. Now play against me. Properly. Try to win.', 'He always said that a song is not finished until somebody answers. This is the harp he wrote the second verse on. Answer it for me.'] },
  Lancer: { n: 'Captain Sahir', town: 'sun', hunt: ['sworm', 'dune', 5], dun: 'maw', w: 'heavenspike', a: 'skyplate', sk: ['skyx', 'cleave', 'quakex'], hair: R(20, .4, .2), skin: R(22, .5, .42),
    say: ['The ground is where things happen to you. The air is where you happen to them. Sandworms come up. Meet them on the way down.', 'My company went to the Drakesmaw to fight Scorn. I leapt first and landed last. Their plate is still in there. Finish it.', 'They would have liked you. Wear it high. Now jump, and I will try to stop you landing.', 'I looked up and I could not see you. Heavenspike is yours. I think that I will stay on the ground, now.'] },
  Summoner: { n: 'Grandmother Aske', town: 'frost', hunt: ['fwolf', 'frost', 5], dun: 'icew', w: 'antler', a: 'hartrobe', sk: ['icex', 'howl', 'mendx'], hair: R(210, .15, .85), skin: R(24, .5, .58),
    say: ['You call and they come. Do you ever ask how they are? The wolves here are half mad with cold and hunger. End it kindly.', 'The Icewife was a summoner. She called somebody who had died, and would not let him leave. Go and open her hands.', 'She was my sister. That was her robe before all this. Be warmer in it than she was. Now call something, and I will call something, and we shall see.', 'They came to you gladly. They only ever came to me on time. Take the Antler Staff. The old hart asked for you.'] },
  Runeblade: { n: 'The Unnamed', town: 'cind', hunt: ['imp', 'ash', 6], dun: 'obs', w: 'unspoken', a: 'runeplate', sk: ['flamex', 'cleave', 'boltx'], hair: R(0, 0, .2), skin: R(24, .35, .6),
    say: ['I cut my name into a blade and it kept it. That is the price. Start small. Ash Gribbles have no names to lose.', 'There is a choir in the Obsidian Gut that sings stolen names. One of them is mine. I would like to hear it once.', 'So that was it. It is a very ordinary name. I have put it on the plate, with the others. Wear them. Now draw.', 'You never told the blade your name. Good. Clever. This one is called Unspoken, and it has never asked anybody anything.'] }
};
for (const j in TRIAL) { const T = TRIAL[j]; T.job = j; T.sk = T.sk.map(s => ({ skyx: 'boltx', flamex: 'firex' }[s] || s)); HAIR[T.n] = T.hair; SKIN[T.n] = T.skin; T.look = { n: T.n, job: j, w: T.w, a: T.a, c: null }; }
const TCOL = '#8df0ff';
const jtr = () => { const S = fst(); return S.jtr || (S.jtr = {}); };
// a master is found once spoken to (older saves: once their trial has begun); until then the journal leaves their page blank
const jobMet = j => !!((fst().jm || {})[j] || jtr()[j] || jobQ(j));
const jobQ = j => G.quests.find(q => q.k === 'job' && q.job === j && q.s !== 'done');
const trialOpen = j => G.main > 0 && G.jobs.includes(j), trialHero = j => G.party.find(c => c.job === j && jobLv(c) >= 2);
function trialMark(j) { if (!trialOpen(j) || (jtr()[j] || 0) > 3) return ''; const q = jobQ(j); return q ? (q.s === 'ready' ? '!' : '') : trialHero(j) ? '!' : ''; }
// progress: 0 not begun, 1 hunt finished, 2 lair finished (armour), 3 is unused by the save, 4 duel won (weapon)
async function trialTalk(j) {
  const S_ = fst(); if (!jobMet(j)) { (S_.jm || (S_.jm = {}))[j] = 1; toast(`Journal: ${TRIAL[j].n}`, C.gold); save(); }
  const T = TRIAL[j], J_ = jtr(), tell = s => say(s, T.n); if (!trialOpen(j)) return tell(`I teach the ${j}'s trade, but not to people who have never held the stone for it. Come back when you have.`);
  const st = J_[j] || 0; if (st === 4) return tell({ Knight: 'Still standing? Good.', Brawler: 'Elbows in. There you go.', Thief: 'I have counted my spoons. Well done.' }[j] || 'I have nothing left to teach you. It is a nice feeling.');
  const q = jobQ(j); if (q && q.s !== 'ready') return tell(q.mon ? `${q.have} of ${q.need} so far. ${REG[q.reg].n}. I can wait.` : `${dun(q.dun).n}. Take your time, and take a light.`);
  if (q) { q.s = 'done'; const n = J_[j] = st + 1; await tell(T.say[n]); if (n === 2) { give(T.a); sfx('chest'); await say(`Received ${IT[T.a].n}. ${IT[T.a].d}\nOnly a ${j} can use it, and it grows stronger as you do.`); offer(T.a); } await facPay(q); if (G.track === q.id) autoTrack(); save(); }
  const s = J_[j] || 0; if (!trialHero(j)) return tell(`Bring me a ${j} who has reached job level 2, and we can ${s ? 'go on' : 'begin'}.`);
  if (s < 2) {
    if (s === 0 || !q) await tell(T.say[s]); const d = dun(T.dun), h = T.hunt; if (await ask(s ? `${d.n}, level ${d.lv}.` : `Defeat ${h[2]} ${many(MON[h[0]].n)} in ${REG[h[1]].n}.`, ['I will do it', 'Not now'], T.n) !== 0) return save();
    const z = s ? d.lv : Math.max(REG[h[1]].lv, 3), done = s && G.clear[d.id], b = { id: `j_${j}_${s}`, k: 'job', job: j, rep: T.n, town: T.town, gold: earn(60 + z * 40), xp: Math.round(need(z) * .6), item: z < 12 ? 'ether' : 'hipotion', txt: T.say[s].split('. ').slice(-2).join('. '), s: done ? 'ready' : 'on' };
    if (s) { G.marks[d.id] = 1; Object.assign(b, { n: `${j} trial: the lair`, dun: d.id }); } else Object.assign(b, { n: `${j} trial: the hunt`, mon: h[0], reg: h[1], need: h[2], have: 0 }); addQuest(b); if (done) await say('You have already been there. You hand over what you found.'); return save();
  }
  const av = Math.round(G.party.reduce((a, c) => a + c.lv, 0) / G.party.length), lv = clamp(av, dun(T.dun).lv + 1, 45); if (await ask(`A duel with ${T.n}, level ${lv}. Your whole party may fight.`, ['Begin', 'Not yet'], T.n) !== 0) return;
  const r = await battle({ boss: { boss: T.n, lv, art: '@' + j, pal: [], sk: T.sk, wk: { Knight: 'bolt', Lancer: 'bolt', Runeblade: 'ice', Summoner: 'fire', Bard: 'dark' }[j] || 'fire', hpx: 4.5 }, bg: { vale: 'vale', mire: 'mire', dune: 'dune', frost: 'frost', ash: 'ash' }[townOf(T.town).r] });
  if (r === 'lose') { restAll(); music('town'); await fadeIn(400); await tell('Up you get. No harm done, and none meant. Try again when you are ready.'); return save(); }
  music('town'); await fadeIn(300); J_[j] = 4; await tell(T.say[3]); give(T.w); sfx('chest'); await say(`Received ${IT[T.w].n}. ${IT[T.w].d}\nOnly a ${j} can use it, and it grows stronger as you do.`); offer(T.w); save();
}
function offer(id) { const c = G.party.find(c => canEq(c, id)); if (c) { equip(c, IT[id].k, id); sfx('buff'); toast(`${c.n} equips ${IT[id].n}`, C.gold); } }
function trialLog(j) { const T = TRIAL[j], s = jtr()[j] || 0, q = jobQ(j), d = dun(T.dun); return s === 4 ? `Complete. You earned ${IT[T.a].n} and ${IT[T.w].n}, which only a ${j} can use.` : `${T.n} teaches in ${townOf(T.town).n}. ` + (q ? qGoal(q) : !G.jobs.includes(j) ? `The ${j} job is still held in a stone somewhere. Clear the main barrows to find it.` : s === 0 ? `Bring a ${j} of job level 2 to begin. First a hunt, then a lair, then a duel.` : s === 1 ? `The hunt is done. Next is ${d.n}, level ${d.lv}.` : `You earned ${IT[T.a].n}. Only the duel is left.`); }
async function trialMenu() {
  const K = Object.keys(TRIAL); let j = K[0]; const p = panel(() => { win(4, 4, 248, 216); g.fillStyle = '#ffffff30'; g.fillRect(12, 144, 232, 1); const T = TRIAL[j], n = K.filter(jobMet).length; text(`${n} of ${K.length} masters found`, 240, 10, C.dim, 2); if (!jobMet(j)) return; text(T.n, 14, 151, C.gold); g.drawImage(hero(T.look, LOOKS[(now / 700 | 0) % 8] + '0'), 214, 141); wrap(trialLog(j), 196).slice(0, 5).forEach((s, i) => text(s, 14, 164 + i * 11)); });
  const m = new Menu({ x: 4, y: 4, w: 246, noBox: 1, rows: 10, title: 'Job trials', items: K.map(k => { const s = jtr()[k] || 0, ok = jobMet(k); return { t: ok ? k : '', r: !ok ? '' : s === 4 ? 'Mastered' : s || jobQ(k) ? `${s + 1} of 3` : 'Not begun', rc: s === 4 ? C.grn : C.dim }; }), onSel: i => j = K[i] }); while (await m.pick() >= 0) m.key('down'); m.close(); p.close();
}
const npcMark = o => o.serve === 'hall' ? (storyAt(F.map.t) ? '!' : '') : o.mate ? (now % 1800 < 1300 ? '!' : '') : o.fac ? facMark(o) : o.job ? trialMark(o.job) : '', npcCol = o => o.serve ? '#ffd75e' : o.mate ? '#9dff9a' : o.fac ? FACT[o.fac].col : TCOL;
const npcSprite = o => o.bench ? hero(roster().find(c => kid(c) === o.bench), o.dir + '0', 0, 1) : o.mate ? hero(MATES[o.mate].look || (MATES[o.mate].look = mkMate(o.mate)), o.dir + npcGait(o), 0, 1) : o.job ? hero(TRIAL[o.job].look, o.dir + npcGait(o), 0, 1) : folkSprite(o.sp, o.dir + npcGait(o));
const personArt = k => TRIAL[k] ? hero(TRIAL[k].look, 'right0') : folkSprite(+k, 'right0');

// ---------- Choosing a name, and the three people who can be asked to come along ----------
const MATES = {
  Bram: { town: 'hearth', hello: ['You are the one going to look at the knocking? Alone? With no lunch?', 'I am Bram. I hit things, and I carry the food. I would be doing both of those anyway.'], yes: 'Good. We leave now, or after breakfast. Your choice. It is after breakfast.', no: 'Suit yourself. I will be by the well. I am always by the well.' },
  Sorrel: { town: 'salt', hello: ['Do not move. You are standing on my notes.', 'Sorrel. I am a magus. I am writing a book on what lives in the barrows, and so far it is all guesses. I need to go and look.'], yes: 'Excellent. If I shout "duck", please do not stop to ask which kind.', no: 'Then I shall go on guessing. The book will be shorter, and wrong.' },
  Odo: { town: 'high', hello: ['Oh! Hello. Sorry. I was lighting a candle for whoever goes in next. I suppose that is you.', 'I am Odo. I mend people. I am not brave, but I am usually there, and that turns out to be most of it.'], yes: 'Right. Yes. I will bring the candle.', no: 'That is all right. I will keep it lit for you anyway.' }
};
async function mateTalk(o) {
  const M = MATES[o.mate], T = fst().asked || (fst().asked = {}), c = mkMate(o.mate); if (!T[o.mate]) for (const s of M.hello) await say(s, o.mate); T[o.mate] = 1; catchUp(c);
  if (await ask(`Travel with ${o.mate}? (${c.job}, level ${c.lv})`, ['Come with me', 'Not now']) !== 0) { await say(M.no, o.mate); return save(); }
  await say(M.yes, o.mate); G.party.push(c); restOne(c); F.map.objs = F.map.objs.filter(q => q !== o); P.trail = []; P.fl = []; sfx('level'); toast(`${o.mate} joined the party`, C.gold); await say(`${o.mate} joined you. If you would rather travel alone, any inn has a bed for your companions.`); save();
}
const restOne = c => { const s = stats(c); c.hp = s.mhp; c.mp = s.mmp; };
// endings close on whoever actually came along
const lastLine = s => { if (s[0] !== '@') return s; const R_ = roster(), has = id => R_.some(c => kid(c) === id); return [`${(R_.find(c => kid(c) === 'Wren') || R_[0]).n} kept the sword.`, has('Bram') && 'Bram kept the appetite.', has('Sorrel') && 'Sorrel kept the notes.', has('Odo') && s.slice(1)].filter(Boolean).join(' '); };
async function nameEntry(nm = '') {
  fadeA = 0; let typed = false; const MAX = 8, put = ch => { if (nm.length < MAX) nm += nm ? ch.toLowerCase() : ch.toUpperCase(); else sfx('no'); }, look = mkMate('Wren');
  const p = panel(() => { g.fillStyle = '#0a0820'; g.fillRect(-OX, 0, W, H); win(36, 14, 184, 48); g.drawImage(hero(look, LOOKS[(now / 500 | 0) % 8] + '0'), 44, 9); text('What is your name?', 82, 22, C.gold); text(nm || 'Wren', 82, 40, nm ? C.w : C.dim); if (now % 700 < 400) { g.fillStyle = '#fff'; g.fillRect(83 + (nm ? tw(nm) : -3), 48, 5, 1); } text(device === 'key' ? 'Type a name, then press Enter' : `${btn('cancel')} deletes, ${btn('menu')} finishes`, 128, 206, C.dim, 1); });
  const m = new Menu({ x: 36, y: 66, w: 184, cols: 7, lh: 18, sel: nm ? 29 : 0, items: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ\'-', 'Del', 'Done'].map(t => ({ t })) }); m.onMenu = () => m.done(29);
  typing = k => { if (/^[a-zA-Z'-]$/.test(k)) { put(k); typed = true; return true; } if (k === 'Backspace') { nm = nm.slice(0, -1); return true; } if (k === 'Enter' && (typed || !nm)) { m.done(29); return true; } return /^[^A-Z]$/.test(k) && k !== ' '; };
  while (true) { const i = await m.pick(), t = i < 0 ? 'Del' : m.items[i].t; if (t === 'Done') break; typed = false; if (t === 'Del') nm = nm.slice(0, -1); else put(t); }
  typing = null; m.close(); p.close(); return nm.replace(/^[-']+$/, '') || 'Wren';
}
// choosing the first job: all ten are shown, the ones in stones with where to find them
async function jobEntry(name) {
  let cur = 0; const js = Object.keys(JOBS), me = {}, who = j => me[j] || (me[j] = { ...mkMate('Wren', name, j) }), open = j => FIRSTJOBS.includes(j);
  const p = panel(() => { const j = js[cur], d = DUN.find(d => d.job === j); g.fillStyle = '#0a0820'; g.fillRect(-OX, 0, W, H); jobCard(who(j), j); win(4, 168, 248, 48); text(open(j) ? `${name} the ${j}` : 'Not open yet', 14, 176, open(j) ? C.gold : C.red); wrap(open(j) ? 'Open from the start. You can change job at any time from the menu.' : `Beat the boss of the ${d.n} (level ${d.lv}).`, 228).slice(0, 2).forEach((s, i) => text(s, 14, 189 + i * 11)); });
  const m = new Menu({ x: 4, y: 4, w: 90, h: 160, lh: 14, rows: 10, noBox: 1, items: js.map(j => ({ t: j, c: open(j) ? C.w : C.dim })), onSel: i => cur = i }); let j = null;
  for (;;) { const i = await m.pick(); if (i < 0) break; if (!open(js[i])) { sfx('no'); continue; } if (await ask(`Begin as a ${js[i]}?`, ['Yes', 'No']) === 0) { j = js[i]; break; } }
  m.close(); p.close(); return j;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && G && F.mode !== 'title' && !B) save(); });
