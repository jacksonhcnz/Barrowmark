'use strict';
// ---------- Party rules ----------
let G = null; // the saved game
const skillAt = j => JOBS[j].at || SKILL_AT;
const jobLv = (c, j = c.job) => { const p = c.jp[j] || 0; let l = 1; while (l < MAXJOB && p >= jpFor(l + 1)) l++; return l; };
const mastered = (c, j) => (c.jp[j] || 0) >= jpFor(MAXJOB) ? 2 : (c.jp[j] || 0) >= jpFor(MASTER_LV) ? 1 : 0, // 2 is epic
  masteryOf = (c, k) => Object.keys(c.jp).reduce((a, j) => a + [0, 1, EPIC][mastered(c, j)] * (MASTERY[j][k] || 0), 0);
const masteryText = (j, m = 1) => Object.keys(MASTERY[j]).map(k => MNAME[k]).join(', ') + ` +${Math.round(Object.values(MASTERY[j])[0] * 100 * [0, 1, EPIC][m])}%`;
const learned = (c, j) => (j in c.jp) ? JOBS[j].lv.filter((_, i) => jobLv(c, j) >= skillAt(j)[i]).flat() : [];
const skillsOf = (c, j) => learned(c, j).filter(s => s[0] !== '*');
const passivesOf = c => { const s = learned(c, c.job).filter(s => s[0] === '*').map(s => s.slice(1)); if (c.pas) s.push(c.pas); return s; };
function stats(c) {
  const J = JOBS[c.job], b = HEROES.find(h => h[0] === kid(c))[2], f = (c.lv + 8) / 12, L = c.lv, P = passivesOf(c), has = p => P.includes(p), W_ = IT[c.w] || { atk: 2, mag: 2 }, A = IT[c.a] || { def: 0, mdf: 0 }, X = IT[c.c] || {}, s = J.s, jg = 1 + (jobLv(c) - 1) * .0025, gear = k => (X[k] || 0) + (W_[k] || 0) + (A[k] || 0), ex = k => gear(k) + masteryOf(c, k);
  const hp = 1 + (has('stalwart') ? .2 : 0) + (has('pack') ? .12 : 0) + ex('hp'), mp = 1 + (has('serene') ? .3 : 0) + (has('astral') ? .25 : 0) + ex('mp');
  return {
    mhp: Math.round((38 + L * 14 + .12 * L * L) * b[2] * s[2] * hp * jg), mmp: Math.round((12 + L * 3.4) * b[3] * s[3] * mp), atk: Math.round((W_.atk + 10 * f * b[0] * s[0]) * jg * (1 + (has('dheart') ? .15 : 0) + (has('calm') ? .1 : 0) + (has('mixed') ? .08 : 0) + (has('regal') ? .18 : 0) + (has('allround') ? .06 : 0) + ex('str'))), mag: Math.round((W_.mag + 10 * f * b[3] * s[3]) * jg * (1 + (has('focus') ? .2 : 0) + (has('mixed') ? .12 : 0) + (has('astral') ? .18 : 0) + (has('allround') ? .06 : 0) + ex('ma'))),
    def: Math.round((A.def + (X.def || 0) + 5 * f * b[2] * s[2]) * (has('tough') ? 1.25 : 1) * (has('regal') ? 1.18 : 1) * (1 + masteryOf(c, 'def'))), mdf: Math.round((A.mdf + 5 * f * b[3] * s[3]) * (has('sguard') ? 1.4 : 1) * (has('calm') ? 1.2 : 1) * (1 + masteryOf(c, 'mdf'))), agi: (10 + L * .2) * b[1] * s[1] * (1 + (has('fleet') ? .25 : 0) + (has('pack') ? .12 : 0) + (has('poise') ? .1 : 0) + (has('allround') ? .06 : 0) + ex('agi')), crit: .06 + (has('fury') ? .2 : 0) + (has('eagle') ? .12 : 0) + (has('keen') ? .16 : 0) + (has('lucky') ? .08 : 0) + ex('crit'), el: W_.el, im: [...(X.im || []), ...(A.im || [])], res: X.res, leech: X.leech, P
  };
}
const jobReq = j => JOBS[j].req, metReq = (c, j) => (taught() || !BASEJOBS.includes(j)) && Object.entries(jobReq(j)).every(([k, l]) => k in c.jp && jobLv(c, k) >= l);
const jobOpen = (c, j) => G.jobs.includes(j) || j in c.jp || jobRead(j) && metReq(c, j); // a job needs its book and the levels, and opens for one person at a time
const jobRead = j => Object.keys(BOOKS).some(b => shelf()[b] && (BOOKS[b].job || []).includes(j)), jobList = c => Object.keys(JOBS).filter(j => jobOpen(c, j) || jobRead(j)); // everything else stays out of sight
const jobKnown = j => jobRead(j) || roster().some(c => jobOpen(c, j));
const jobWay = (c, j) => { const r = jobReq(j); return r ? Object.entries(r).map(([k, l]) => `${k} ${k in c.jp ? Math.min(jobLv(c, k), l) : 0} of ${l}`).join(', ') + (BASEJOBS.includes(j) && !taught() ? '. Then see Elder Maud in Hearthwick.' : '') : ''; };
async function newJobs() { // tell people about the jobs they have just earned
  learnLook();
  for (const c of G.party) { const S = c.op || (c.op = {}), l = Object.keys(JOBS).filter(j => jobReq(j) && !S[j] && !G.jobs.includes(j) && !(j in c.jp) && jobRead(j) && metReq(c, j)); if (!l.length) continue; for (const j of l) S[j] = 1; sfx('level'); await say(l.length === 1 ? `${c.n} has put two and two together. The ${l[0]} job is open to ${c.n}!\n${JOBS[l[0]].d}` : `New jobs are open to ${c.n}: ${l.join(', ')}.\nChoose Jobs in the menu to change.`); }
}
const need = l => Math.round(18 + 12 * l + 3 * l * l);
const canEq = (c, id) => { const i = IT[id]; return !!i && (!i.job || i.job === c.job) && (i.k === 'w' ? JOBS[c.job].w.includes(i.ty) : i.k === 'a' ? JOBS[c.job].a === i.ty : i.k === 'c'); };
const give = (id, n = 1) => { G.inv[id] = (G.inv[id] || 0) + n; if (G.inv[id] <= 0) delete G.inv[id]; };
function capHp(c) { const s = stats(c); c.hp = Math.min(c.hp, s.mhp); c.mp = Math.min(c.mp, s.mmp); }
function equip(c, slot, id) { if (c[slot]) give(c[slot]); c[slot] = id || null; if (id) give(id, -1); capHp(c); }
const worth = i => i.k === 'w' ? i.atk + i.mag : i.k === 'a' ? i.def + i.mdf : 0;
function optimise(c) { for (const [s, k] of [['w', 'w'], ['a', 'a']]) { let best = c[s] && canEq(c, c[s]) ? c[s] : null; if (c[s] && !best) equip(c, s, null); for (const id in G.inv) if (IT[id].k === k && canEq(c, id)) { const J = JOBS[c.job].s, sc = i => k === 'w' ? IT[i].atk * J[0] + IT[i].mag * J[3] : worth(IT[i]); if (!best || sc(id) > sc(best)) best = id; } if (best && best !== c[s]) equip(c, s, best); } }
function setJob(c, j) { const r = c.hp / stats(c).mhp, m = c.mp / Math.max(1, stats(c).mmp); c.job = j; if (!(j in c.jp)) c.jp[j] = 0; if (c.sub === j) c.sub = null; for (const [s, id] of [['w', JOBS[j].w[0] + 0], ['a', JOBS[j].a + 0]]) if (!canEq(c, c[s] || '') && !Object.keys(G.inv).some(i => IT[i].k === s && canEq(c, i))) give(id); optimise(c); const n = stats(c); c.hp = c.hp > 0 ? Math.max(1, Math.round(r * n.mhp)) : 0; c.mp = Math.round(m * n.mmp); }
function gainXp(c, x) { let ups = 0; c.xp += x; while (c.lv < 50 && c.xp >= need(c.lv)) { c.xp -= need(c.lv); const o = stats(c); c.lv++; ups++; const n = stats(c); if (c.hp > 0) c.hp += n.mhp - o.mhp; c.mp += n.mmp - o.mmp; } return ups; }
// people waiting at an inn earn nothing; they are brought up to the level this part of the story expects
const storyLv = () => G.main === 4 ? [6, 11, 16, 22, 27][CROWNS.filter(c => G.clear[c]).length] : [1, 2, 4, 5, 6, 27, 28, 30][G.main];
function catchUp(c) {
  const L = storyLv(); if (c.lv >= L) return; c.lv = L; c.xp = 0; c.jp[c.job] = Math.max(c.jp[c.job] || 0, jpFor(Math.min(45, Math.round(L * 1.5))));
  const t = TLV.filter(l => l <= L).length - 1; for (const [k, id] of [['w', JOBS[c.job].w[0] + t], ['a', JOBS[c.job].a + t]]) if (!c[k] || worth(IT[id]) > worth(IT[c[k]])) { give(id); equip(c, k, id); }
  const n = stats(c); c.hp = n.mhp; c.mp = n.mmp;
}
function gainJp(c, n) { const o = jobLv(c), m = mastered(c, c.job); c.jp[c.job] = Math.min(jpFor(MAXJOB), (c.jp[c.job] || 0) + n); const l = jobLv(c); const out = []; JOBS[c.job].lv.forEach((a, i) => { const n = skillAt(c.job)[i]; if (n > o && n <= l) out.push(...a); }); return { lv: l > o ? l : 0, new: out, mas: mastered(c, c.job) > m }; }
async function sayMastery(c) { sfx('holy'); const m = mastered(c, c.job); await say(`${m > 1 ? `Epic Mastery! Nobody living knows more about being a ${c.job} than ${c.n}.` : `${c.n} has mastered the ${c.job} job!`}\n${masteryText(c.job, m)}, for good, in every job.`); }
const skName = s => s[0] === '*' ? PAS[s.slice(1)][0] : SK[s].n;

// ---------- Battle ----------
let B = null;
const FXD = { slash: 260, claw: 240, arrow: 260, fire: 460, ice: 460, bolt: 420, holy: 520, dark: 460, quake: 520, heal: 460, buff: 380, song: 460 };
const FXS = { slash: 'hit', claw: 'hit', arrow: 'miss' };
function mkFoe(id, lv, boss) {
  const m = boss ? { n: boss.boss, art: boss.art, pal: boss.pal, m: [1, 1, 1, 1, 1], wk: boss.wk || (boss.u ? 'holy' : 'fire'), rs: '', sk: boss.sk, u: boss.u } : MON[id], q = m.m, L = lv;
  const e = { foe: 1, id, n: m.n, lv: L, art: m.art, pal: m.pal, wk: m.wk, rs: m.rs, sk: m.sk, u: m.u, atk: (9 + 3.7 * L) * q[1], mag: (9 + 3.7 * L) * q[3], def: (5 + 1.4 * L) * q[2], mdf: (5 + 1.2 * L) * (q[3] + .4) / 1.4, agi: (9 + .2 * L) * q[4], mhp: Math.round((20 + 5.5 * L + .06 * L * L) * q[0]), xp: Math.round((5 + 2.2 * L + .12 * L * L) * q[0]), gold: Math.round((5 + 2.6 * L) * q[0]), crit: .04, im: [], st: {}, ct: 0, boss: boss || null, stolen: 0 };
  if (boss) { e.mhp = Math.round(e.mhp * (boss.hpx || (boss.final ? 15 : boss.main ? 10.5 : L < 3 ? 6 : 8.5))); e.atk *= 1.35; e.mag *= 1.35; e.agi *= 1.45; e.xp *= 7; e.gold *= 8; e.im = ['sleep', 'stop']; }
  e.hp = e.mhp; e.scale = monScale(m.art, boss); return e;
}
const alive = l => l.filter(u => u.hp > 0);
function mkHero(c, i) { const s = stats(c); return { c, n: c.n, ...s, hp: c.hp, mp: c.mp, st: {}, ct: 0, x: 223 - i * 11, y: 141 - i * 21, i, pose: 'left0' }; }
// a smaller party meets gentler foes, so travelling alone is hard but fair
const FEWHP = [.27, .56, .78, 1], FEWATK = [.62, .84, .93, 1];
async function battle(o) {
  sfx('enc'); rumble(200, .6); const old = curTrack; music(o.boss ? 'boss' : 'battle');
  await tween(480, t => { B0 = t; }); B0 = 0; fadeA = 1;
  const foes = o.boss ? [mkFoe(null, o.boss.lv + (o.boss.lvx || 0), o.boss), ...(o.adds || [])] : o.foes.map(f => mkFoe(f.mon, f.lv));
  const few = G.party.length - 1; for (const e of foes) { if (o.boss) e.hp = e.mhp = Math.round(e.mhp * FEWHP[few]); if (!o.boss) e.xp = Math.round(e.xp * [1.4, 1.2, 1.05, 1][few]); e.atk *= FEWATK[few]; e.mag *= FEWATK[few]; }
  const POS = { 1: [[74, 134]], 2: [[46, 98], [98, 140]], 3: [[38, 92], [98, 110], [48, 146]], 4: [[34, 90], [94, 94], [44, 146], [106, 146]] }[foes.length]; const cnt = {};
  foes.forEach((e, i) => { [e.x, e.y] = o.boss ? [76, 148] : POS[i]; cnt[e.n] = (cnt[e.n] || 0) + 1; e.k = cnt[e.n]; }); foes.forEach(e => { if (cnt[e.n] > 1) e.n += ' ' + 'ABCD'[e.k - 1]; });
  B = { e: foes, p: G.party.map(mkHero), bg: backdrop(o.bg), fx: [], nums: [], msg: '', shake: 0, cur: null, order: [], tgt: null, flash: 0, bossFight: !!o.boss, t0: now, gold: 0 };
  for (const u of [...B.p, ...B.e]) u.ct = 50 + rnd() * 50 / 1 - (u.P && u.P.includes('first') ? 100 : 0) + (o.amb === 1 && u.foe ? 90 : 0) + (o.amb === -1 && !u.foe ? 60 : 0);
  for (const u of B.p) if (u.P.includes('hour')) u.st.haste = 4;
  await fadeIn(300); if (o.boss) await bmsg(o.boss.boss + ' blocks the way!', 1200); else if (o.amb === 1) await bmsg('First strike!', 800); else if (o.amb === -1) await bmsg('Ambushed!', 800);
  let res = null; while (!res) { res = await turn(o); if (!alive(B.p).length) res = 'lose'; else if (!alive(B.e).length) res = 'win'; }
  for (const u of B.p) { u.c.hp = Math.round(clamp(u.hp, 0, u.mhp)); u.c.mp = Math.round(u.mp); }
  if (res === 'win') await victory(o); else if (res === 'lose') { music(null); await bmsg('The party has fallen...', 1800); }
  await fadeOut(300); B = null; if (res !== 'lose') music(old); return res;
}
let B0 = 0;
async function bmsg(s, ms = 700) { B.msg = s; await wait(ms); if (B) B.msg = ''; }
const spd = u => u.agi * (u.st.haste ? 1.5 : 1) * (u.st.slow ? .6 : 1);
function forecast() { const l = [...alive(B.p), ...alive(B.e)].map(u => ({ u, c: u.ct, s: 1000 / spd(u) })), out = []; for (let i = 0; i < 8; i++) { l.sort((a, b) => a.c - b.c); out.push(l[0].u); l[0].c += l[0].s; } return out; }
async function turn(o) {
  const all = [...alive(B.p), ...alive(B.e)].sort((a, b) => a.ct - b.ct), u = all[0], dt = u.ct; for (const q of all) q.ct -= dt; B.order = forecast(); u.ct += 1000 / spd(u); delete u.st.guard;
  if (u.st.poison) { num(u, Math.max(1, Math.round(u.mhp * (u.boss ? .015 : .06))), '#c98cff'); u.hp -= Math.max(1, Math.round(u.mhp * (u.boss ? .015 : .06))); await wait(260); if (u.hp <= 0) { await kill(u); return; } }
  if (u.st.regen) heal(u, u.mhp * .07); if (u.P && u.P.includes('encore')) heal(u, u.mhp * .03, 1); if (u.P && u.P.includes('deep')) u.mp = Math.min(u.mmp, u.mp + 1 + Math.round(u.mmp * .03));
  const stun = u.st.sleep || u.st.stop; for (const k in u.st) if (k !== 'guard' && --u.st[k] <= 0) delete u.st[k];
  if (stun) { await wait(300); return; }
  if (u.leap) { const l = u.leap; u.leap = null; const t = alive(B.e).includes(l) ? l : alive(B.e)[0]; u.air = 0; if (t) await act(u, { ...SK.leap, k: 'phys' }, [t]); return; }
  if (u.wait) { const [t0, sk] = u.wait, l = alive(u.foe ? B.p : B.e), t = l.includes(t0) ? t0 : l[0]; u.wait = null; if (t) await act(u, { ...sk, k: 'phys' }, [t]); return; }
  if (u.foe) return foeTurn(u);
  B.cur = u; await tween(120, t => u.dx = -10 * t); let done = false, r = null; while (!done) { r = await playerCmd(u, o); if (r === 'flee') { u.dx = 0; B.cur = null; return 'flee'; } done = !!r; } B.cur = null; tween(120, t => u.dx = -10 * (1 - t));
}
async function pickTarget(u, sk) {
  if (sk.t === 'me') return [u]; if (sk.t === 'er') return ['r']; const L = () => sk.t === 'dead' ? B.p.filter(p => p.hp <= 0) : sk.t[0] === 'p' ? B.p.filter(p => p.hp > 0) : alive(B.e); const l = L(); if (l.length && !l[0].foe) l.sort((a, b) => a.y - b.y); if (!l.length) { sfx('no'); return null; }
  const all = sk.t[1] === 'a'; return new Promise(res => { let i = sk.t[0] === 'p' ? Math.max(0, l.indexOf(u)) : clamp(B.last | 0, 0, l.length - 1); const set = () => B.tgt = all ? l : [l[i]]; set(); const end = v => { popUI(q); B.tgt = null; res(v); }; const q = { draw() { }, key(a) { if (a === 'ok') { sfx('ok'); if (!all && sk.t[0] === 'e') B.last = i; end(all ? l : [l[i]]); } else if (a === 'cancel') { sfx('back'); end(null); } else if (!all && ['up', 'down', 'left', 'right'].includes(a)) { i = (i + (a === 'up' || a === 'left' ? -1 : 1) + l.length) % l.length; sfx('cur'); set(); } }, tap(x, y) { x -= OX; let b = -1, bd = 40; l.forEach((t, k) => { const d = Math.hypot(t.x - x, t.y - (t.foe ? 20 * t.scale : 12) - y); if (d < bd) { bd = d; b = k; } }); if (b < 0) return q.key('cancel'); if (all || b === i) q.key('ok'); else { i = b; set(); sfx('cur'); } } }; UI.push(q); });
}
async function playerCmd(u, o) {
  const c = u.c, items = [{ t: 'Fight' }, { t: JOBS[c.job].grp, j: c.job }]; if (c.sub) items.push({ t: JOBS[c.sub].grp, j: c.sub }); items.push({ t: 'Item' }, { t: 'Flee', off: B.bossFight });
  const m = new Menu({ x: 4, y: 152, w: 102, items, sel: SET.txt === 9 ? 0 : (u.lastCmd || 0), h: 70 }); try {
    for (; ;) {
      const i = await m.pick(); if (i < 0) continue; const it = items[i]; u.lastCmd = i; let sk = null, item = null;
      if (it.t === 'Fight') sk = { t: 'e1', k: 'phys', p: 1, el: u.el, fx: { bow: 'arrow', fist: 'claw' }[IT[c.w] && IT[c.w].ty] || 'slash', plain: 1, ...(u.P.includes('twin') ? { p: .68, hits: 2 } : {}) };
      else if (it.t === 'Flee') { m.close(); sfx('flee'); if (rnd() < .72) { await bmsg('Got away safely!', 700); return 'flee'; } await bmsg('Could not escape!', 700); return 'x'; }
      else if (it.t === 'Item') { const ids = Object.keys(G.inv).filter(k => IT[k].sk); if (!ids.length) { sfx('no'); continue; } const k = await skillMenu(ids.map(k => ({ t: IT[k].n, r: G.inv[k], d: IT[k].d, id: k }))); if (!k) continue; item = k.id; sk = IT[item].sk; }
      else { const l = skillsOf(c, it.j); const k = await skillMenu(l.map(s => ({ t: SK[s].n, r: SK[s].mp || '', d: SK[s].call ? (c.beast ? `${MON[c.beast].n} attacks all enemies.` : 'You have not tamed a creature yet.') : SK[s].d, id: s, off: (SK[s].mp || 0) > u.mp || SK[s].call && !c.beast }))); if (!k) continue; sk = SK[k.id]; }
      const t = await pickTarget(u, sk); if (!t) continue; m.close(); if (item) give(item, -1); if (sk.mp && !item) u.mp -= sk.mp; if (item) sk = { ...sk, n: IT[item].n, item: 1 }; await act(u, sk, t); return 'ok';
    }
  } finally { m.close(); }
}
async function skillMenu(items) { let d = ''; const p = panel(() => { win(4, 134, 248, 19); text(d, 14, 140); }), m = new Menu({ x: 4, y: 152, w: 248, cols: 2, rows: 5, items, h: 70, onSel: (i, it) => d = it.d }); const i = await m.pick(); m.close(); p.close(); return i < 0 ? null : items[i]; }
async function foeTurn(e) {
  const P = alive(B.p).filter(p => !p.air), sks = e.sk.map(s => SK[s]).filter(s => !(s.k === 'heal' && !alive(B.e).some(q => q.hp < q.mhp * .7)) && !(s.st && s.t === 'me' && e.st.shield) && !(s.n === 'Howl' && e.st.haste)); if (!P.length) { await wait(200); return; }
  if (e.boss && !e.rage && e.hp < e.mhp * .4) { e.rage = 1; e.atk *= 1.15; e.mag *= 1.15; sfx('dark'); B.flash = 1; await bmsg(e.n + ' rages!', 800); }
  let sk = sks.length && rnd() < (e.boss ? .6 : .38) ? rnd.pick(sks) : { t: 'e1', k: 'phys', p: 1, fx: 'claw', plain: 1 };
  const g_ = P.filter(p => p.st.guard), one = () => g_.length && rnd() < .75 ? rnd.pick(g_) : rnd.pick(P); const t = sk.t === 'e1' ? [one()] : sk.t === 'ea' ? P : sk.t === 'me' ? [e] : sk.t === 'p1' ? [alive(B.e).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]] : alive(B.e);
  if (sk.t === 'e1' && t[0].hp < t[0].mhp * .45) { const c = P.find(p => p !== t[0] && p.P.includes('cover') && p.hp > p.mhp * .2 && !p.st.sleep); if (c) { t[0] = c; num(c, 'Intercede', '#ffe680'); } }
  e.white = 1; await wait(120); e.white = 0; await act(e, sk, t);
}
function num(u, n, c = '#fff', big) { B.nums.push({ x: u.x + (rnd() - .5) * 8, y: u.y - (u.foe ? 24 * u.scale : 20), n, c, t: 0, big }); }
function heal(u, v, q) { if (u.hp <= 0) return; v = Math.round(Math.min(v, u.mhp - u.hp)); if (v > 0) { u.hp += v; if (!q) num(u, v, '#8df08a'); } }
const AIL = ['poison', 'sleep', 'slow', 'blind', 'weak', 'stop'], ailing = t => AIL.some(k => t.st[k]);
function addSt(t, k, n) { if (t.im.includes(k)) { num(t, 'Immune', '#ccc'); return; } t.st[k] = Math.max(t.st[k] || 0, n + (t === B.cur ? 1 : 0)); }
function dmg(u, t, sk) {
  const ph = sk.k === 'phys'; let A = ph ? u.atk : u.mag, Df = ph ? (sk.pierce ? t.def * .15 : t.def) : t.mdf, d = A * A / (A + Df) * (u.foe ? 1 : 1.3) * sk.p, crit = false; if (sk.flat) d = 24 + u.c.lv * 6;
  const el = sk.el || (ph && u.el); let wk = 0; if (el) { if (t.wk === el || (el === 'holy' && t.u)) { d *= 1.6; wk = 1; } else if (t.rs === el) { d *= .5; wk = -1; } if (t.res === el) d *= .5; if (t.P && t.P.includes('dblood') && el !== 'dark') d *= .5; }
  if (ph && rnd() < u.crit + (sk.crit || 0)) { d *= 1.7; crit = true; } if (u.st.weak) d *= .7; if (ailing(t)) d *= (1 + (sk.prey || 0)) * (u.P && u.P.includes('malice') ? 1.25 : 1); if (u.P && u.P.includes('grudge')) d *= 1 + .6 * (1 - Math.max(0, u.hp) / u.mhp); if (t.st.guard) d *= .5; if (t.st.shield) d *= .67; if (t.st.sleep) { d *= 1.2; } return { d: Math.max(1, Math.round(d * (.9 + rnd() * .2))), crit, wk };
}
async function kill(t) { t.hp = 0; t.st = {}; if (t.foe) { sfx('die'); await tween(t.boss ? 1600 : 380, k => { t.dis = k; if (t.boss) { B.shake = 3 * (1 - k); if (rnd() < .1) { sfx('quake'); addFx('fire', t.x + (rnd() - .5) * 60, t.y - rnd() * 70); } } }); } else { t.leap = t.wait = null; t.air = 0; } }
const addFx = (k, x, y, s = 1) => B.fx.push({ k, x, y, t: 0, d: FXD[k] || 300, s });
async function act(u, sk, T_) {
  const hero = !u.foe; if (sk.n) B.msg = sk.n;
  if (sk.k === 'leap') { sfx('jump'); u.leap = T_[0]; await tween(350, t => u.air = t * 160); u.air = 160; B.msg = ''; return; }
  if (sk.k === 'wait') { u.wait = [T_[0], sk]; addFx('buff', u.x, u.y - 12); sfx('buff'); await wait(450); B.msg = ''; return; }
  if (sk.call) { const M = MON[u.c && u.c.beast]; if (!M) { await wait(300); B.msg = ''; return; } B.msg = M.n; sk = { ...sk, el: M.sk.map(s => SK[s].el).find(Boolean) }; B.fx.push({ k: 'beast', art: M.art, pal: M.pal, x: 150, y: 140, t: 0, d: 900 }); }
  if (sk.cost && hero) { const v = Math.min(u.hp - 1, Math.round(u.mhp * sk.cost)); if (v > 0) { u.hp -= v; num(u, v, '#ff7a7a'); } }
  const has = p => hero && u.P.includes(p), echo = has('echo') && !sk.item && !sk.hits && ['e1', 'p1'].includes(sk.t) && ['mag', 'heal'].includes(sk.k); let fell = 0;
  const caster = ['mag', 'heal', 'st', 'cure', 'raise'].includes(sk.k); if (hero) { if (caster) { u.pose = 'cast0'; for (let i = 0; i < 3; i++) B.fx.push({ k: 'chant', x: u.x + (u.dx || 0), y: u.y - 12, t: -i * 90, d: 330 }); await wait(420); } else { await tween(130, t => u.dx = -10 - 26 * t); u.pose = 'swing0'; u.sw = 0; tween(180, t => u.sw = t); } } else { await tween(90, t => u.dx = 12 * t); }
  const hits = echo ? 2 : sk.hits || 1;
  for (let h = 0; h < hits; h++) {
    if (sk.els) sk = { ...sk, el: sk.els[h], fx: sk.els[h] }; if (echo && h) sk = { ...sk, p: (sk.p || 0) * .6, pct: sk.pct && sk.pct * .6 };
    let L = T_[0] === 'r' ? [rnd.pick(alive(B.e))] : T_; L = L.filter(t => t && (sk.k === 'raise' || t.hp > 0)); if (!L.length) { const l = alive(u.foe ? B.p : B.e); if (!l.length || !['phys', 'mag', 'steal'].includes(sk.k)) break; L = [l[0]]; }
    L.forEach((t, i) => addFx(sk.fx, t.x, t.y - (t.foe ? 22 * t.scale : 12), t.boss ? 1.7 : 1)); sfx(FXS[sk.fx] || sk.fx); if (sk.fx === 'quake') tween(420, t => B.shake = 5 * (1 - t)); if (h && hero) { u.sw = 0; tween(120, t => u.sw = t); } await wait((FXD[sk.fx] || 260) * (hits > 1 ? .55 : .75));
    let total = 0; for (const t of L) {
      if (sk.k === 'phys' || sk.k === 'mag') {
        const miss = sk.k === 'phys' && !sk.sure && !(u.P && u.P.includes('eagle')) && !t.st.sleep && rnd() < clamp(.04 + (t.agi - u.agi) * .006, .02, .18) + (u.st.blind ? .45 : 0) + (t.st.veil ? .35 : 0) + (t.P && (t.P.includes('sleight') || t.P.includes('poise')) ? .12 : 0); if (miss) { num(t, 'Miss', '#ccc'); sfx('miss'); continue; }
        const r = dmg(u, t, sk); t.hp -= r.d; total += r.d; if (t.hp <= 0 && t.P && t.P.includes('notyet') && !t.saved) { t.hp = t.saved = 1; num(t, 'Not yet!', '#ffd75e', 1); } delete t.st.sleep; t.hit = 1; tween(260, k => t.hit = 1 - k); num(t, r.d, r.crit ? '#ffd75e' : '#fff', r.crit); if (r.crit) { sfx('crit'); B.flash = .7; B.shake = 4; tween(200, k => B.shake = 4 * (1 - k)); } else if (sk.k === 'mag' || hits > 1) sfx(t.foe ? 'hit' : 'hurt'); if (r.wk > 0) B.nums.push({ x: t.x, y: t.y - (t.foe ? 36 * t.scale : 32), n: 'Weak!', c: '#ff9a5e', t: 0 }); if (!t.foe) rumble(110, Math.min(1, r.d / t.mhp * 2.5));
        if (sk.st && t.hp > 0) for (const k in sk.st) if (rnd() < .75) addSt(t, k, sk.st[k]); if (sk.steal && t.hp > 0) doSteal(u, t);
      } else if (sk.k === 'heal') { const v = sk.fix != null ? sk.fix : sk.pct ? t.mhp * sk.pct : u.mag * sk.p + 12; if (v) heal(t, v); if (sk.mpfix) { t.mp = Math.min(t.mmp, t.mp + sk.mpfix); num(t, 'MP', '#8fd0ff'); } if (sk.cure) for (const k of AIL) delete t.st[k]; }
      else if (sk.k === 'tame') { if (t.boss) num(t, 'Too proud', '#ccc'); else if (t.hp > t.mhp * .35) num(t, 'Too strong', '#ccc'); else { u.c.beast = t.id; t.hp = 0; toast(`${u.n} tamed ${MON[t.id].n}`, C.gold); sfx('level'); } }
      else if (sk.k === 'cure') { for (const k of AIL) delete t.st[k]; } else if (sk.k === 'raise') { if (t.hp <= 0) { t.hp = Math.max(1, Math.round(t.mhp * sk.pct)); num(t, t.hp, '#8df08a'); t.ct = 60; } } else if (sk.k === 'st') { for (const k in sk.st) if (rnd() < (sk.acc || 1)) addSt(t, k, sk.st[k]); else num(t, 'Resist', '#ccc'); } else if (sk.k === 'steal') doSteal(u, t);
    }
    if (sk.party) for (const p of B.p) if (p.hp <= 0) { p.hp = Math.round(p.mhp * .3); num(p, p.hp, '#8df08a'); } if (total && (sk.drain || u.leech)) heal(u, total * (sk.drain || u.leech)); if (total && sk.spread) for (const p of alive(B.p)) heal(p, total * sk.spread); if (total && sk.k === 'phys' && has('flow')) heal(u, total * .12);
    await wait(hits > 1 ? 90 : 260); for (const t of L) if (t.hp <= 0 && !(t.foe && t.dis) && sk.k !== 'raise') { fell++; await kill(t); }
    if (sk.k === 'phys' && u.foe && u.hp > 0) for (const t of L) if (t.hp > 0 && t.P.includes('riposte') && rnd() < .4) { B.msg = 'Riposte'; t.pose = 'swing0'; t.sw = 1; const r = dmg(t, u, { k: 'phys', p: .8 }); addFx('slash', u.x, u.y - 22 * u.scale); sfx('hit'); u.hp -= r.d; num(u, r.d); await wait(300); t.pose = 'left0'; if (u.hp <= 0) await kill(u); }
  }
  if (fell && has('zan')) u.ct *= .35;
  B.msg = ''; if (hero) { u.pose = 'left0'; u.sw = null; } tween(130, t => { u.dx = (hero ? -10 : 12) * (1 - t); }); await wait(140);
}
const stealTable = lv => lv < 7 ? ['potion', 'potion', 'remedy', 'oil'] : lv < 15 ? ['potion', 'hipotion', 'ether', 'oil', 'feather'] : ['hipotion', 'ether', 'ether', 'feather', 'tent', 'elixir'];
function doSteal(u, t) { if (t.stolen) { num(t, 'Nothing left', '#ccc'); return; } if (rnd() < .62 + (u.agi - t.agi) * .01) { const id = rnd.pick(stealTable(t.lv)); give(id); t.stolen = 1; toast('Stole ' + IT[id].n, C.gold); sfx('coin'); } else num(t, 'Failed', '#ccc'); }
async function victory(o) {
  music('win'); for (const p of B.p) if (p.hp > 0) p.vic = 1; const scav = B.p.some(p => p.P.includes('scav')), xp = B.e.reduce((a, e) => a + e.xp, 0), gold = Math.round(B.e.reduce((a, e) => a + e.gold, 0) * (scav ? 1.5 : 1) * EARN), jp = B.e.reduce((a, e) => a + (e.boss ? (e.boss.main ? 26 : 16) : 2), 1), drops = [];
  for (const e of B.e) if (rnd() < (scav ? .24 : .14)) { const id = rnd.pick(stealTable(e.lv)); drops.push(id); give(id); } G.gold += gold; G.kills += B.e.length; const names = B.e.map(e => e.id);
  B.msg = 'Victory!'; const lines = [`${xp} experience   ${gold} gold   ${jp} job points`]; if (drops.length) lines.push('Found ' + drops.map(d => IT[d].n).join(', ') + '.');
  await wait(500); await say(lines.join('\n')); let lvd = false; for (const c of G.party) { const p = B.p.find(p => p.c === c); if (c.hp <= 0) continue; const o_ = c.lv, u = gainXp(c, xp), j = gainJp(c, Math.round(jp * (p.P.includes('trav') ? 1.5 : 1))); const t = []; if (u) t.push(`${c.n} reached level ${o_ + u}!`); if (j.new.length) t.push(`${c.n}: ${c.job} level ${j.lv}! Learned ${j.new.map(skName).join(', ')}.`); else if (j.lv && !j.mas) toast(`${c.n}: ${c.job} level ${j.lv}`, C.blu); if (t.length) { sfx('level'); await say(t.join('\n')); } if (j.mas) await sayMastery(c); p.hp = c.hp; p.mhp = stats(c).mhp; }
  await newJobs(); B.msg = ''; for (const n of names) if (n) onKill(n); bondKills(names);
}
const onKill = id => { for (const q of G.quests) if (q.mon === id && q.s === 'on' && ++q.have >= q.need) { q.s = 'ready'; toast(qRep(q) ? qSee(q) : 'Bounty complete: return to ' + townOf(q.town).n, C.gold); sfx('quest'); } };

// ---------- Battle drawing ----------
const STI = { blind: ['B', '#c8b070'], weak: ['W', '#ff8a8a'], stop: ['X', '#b8ecff'], veil: ['V', '#a0a8ff'], poison: ['P', '#c98cff'], sleep: ['Z', '#8fd0ff'], slow: ['S', '#b0b0b0'], haste: ['H', '#ff9a5e'], shield: ['D', '#ffd75e'], regen: ['R', '#8df08a'], guard: ['G', '#fff'] };
const WCOL = { sword: STEEL, dagger: STEEL, spear: WOOD, staff: WOOD, rod: WOOD, bow: WOOD, harp: GOLD };
// the ground is redrawn row by row, so near rows slide further than far ones as the camera drifts
let bCam = 0; const camOff = y => Math.round(SET.view === 2 ? 0 : bCam * (y < 64 ? .12 : .16 + .84 * (y - 64) / 88));
function battleCam(dt) {
  const aim = Math.sin(now / 2600) * 7 + (B.cur || B.tgt ? 7 : 0) - (B.e.some(e => e.dx > 1) ? 9 : 0); bCam += (aim - bCam) * Math.min(1, dt / 420); const x = Math.round((W - 440) / 2); g.drawImage(B.bg, 0, 0, 440, 64, x + camOff(0), 0, 440, 64); for (let y = 64; y < 156; y += 2) g.drawImage(B.bg, 0, y, 440, 2, x + camOff(y), y, 440, 2);
  if (SET.view !== 2) { const l = g.createLinearGradient(0, 40, 0, 156); l.addColorStop(0, 'rgba(255,240,210,.14)'); l.addColorStop(.35, 'rgba(255,240,210,0)'); l.addColorStop(1, 'rgba(10,6,30,.34)'); g.fillStyle = l; g.fillRect(-OX, 0, W + OX, 156); }
}
function drawBattle(dt) {
  const sx = B.shake ? Math.round((Math.random() - .5) * B.shake * 2) : 0, sy = B.shake ? Math.round((Math.random() - .5) * B.shake * 2) : 0; g.save(); g.translate(sx, sy); battleCam(dt); g.translate(OX, 0);
  for (const e of [...B.e].sort((a, b) => a.y - b.y)) {
    if (e.dis >= 1) continue; g.save(); g.translate(camOff(e.y), 0); const c = monSprite(e.art, e.pal, e.scale), bob = e.st.sleep ? 0 : Math.round(Math.sin(now / 420 + e.x) * 1), x = Math.round(e.x - c.width / 2 + (e.dx || 0) + (e.hit ? Math.sin(e.hit * 25) * 3 : 0)), h = c.height; g.fillStyle = 'rgba(12,8,30,.35)'; if (!e.dis) { g.beginPath(); g.ellipse(e.x, e.y - 1, c.width * .4, 4 * e.scale, 0, 0, 7); g.fill(); }
    if (e.dis) { for (let y = 0; y < h; y += 1) if (hash(y, 1) > e.dis) g.drawImage(c, 0, y, c.width, 1, x + Math.sin(y + e.dis * 12) * e.dis * 10, e.y - h + y, c.width, 1); } else { g.drawImage(c, x, e.y - h + bob); if (e.white || e.hit > .5) { g.globalCompositeOperation = 'lighter'; g.drawImage(c, x, e.y - h + bob); g.globalCompositeOperation = 'source-over'; } }
    if (!e.dis) { let k = 0; for (const s in e.st) if (STI[s]) outlined(STI[s][0], e.x - 8 + k++ * 7, e.y - h - 6, STI[s][1], 0); } g.restore();
  }
  for (const p of [...B.p].sort((a, b) => a.y - b.y)) { // the leader stands nearest the screen
    g.save(); g.translate(camOff(p.y), 0); const x = Math.round(p.x + (p.dx || 0) + (p.hit ? Math.sin(p.hit * 25) * 2 : 0)), y = Math.round(p.y - (p.air || 0)); g.fillStyle = 'rgba(12,8,30,.35)'; g.beginPath(); g.ellipse(p.x + (p.dx || 0), p.y, 8, 2.5, 0, 0, 7); g.fill();
    if (p.hp <= 0) { const c = hero(p.c, 'left0'); g.save(); g.translate(x, p.y - 4); g.rotate(Math.PI / 2); g.drawImage(c, -16, -30); g.restore(); g.restore(); continue; }
    const low = p.hp < p.mhp * .25 || p.st.sleep || p.st.poison, ps = p.vic ? (Math.floor(now / 260) % 2 ? 'cast0' : 'left0') : p.pose !== 'left0' ? p.pose : p.st.guard || p.wait || low ? 'kneel0' : 'left0', c = hero(p.c, ps); if (ps === 'swing0' || (p.sw != null)) weapon(p, x - 16 + c.hand[0], y - 48 + c.hand[1]); g.drawImage(c, x - 16, y - 48); if (p.hit > .5) { g.globalCompositeOperation = 'lighter'; g.drawImage(c, x - 16, y - 48); g.globalCompositeOperation = 'source-over'; }
    let k = 0; for (const s in p.st) if (STI[s]) outlined(STI[s][0], x + 10 + k++ * 6, y - 38, STI[s][1], 0); g.restore();
  }
  for (const f of B.fx) { f.t += dt; if (f.t > 0) { g.save(); g.translate(camOff(f.y + 14), 0); drawFx(f); g.restore(); } } B.fx = B.fx.filter(f => f.t < f.d);
  for (const n of B.nums) { n.t += dt; const b = Math.abs(Math.sin(Math.min(n.t, 420) / 420 * Math.PI)) * (n.big ? 20 : 13); outlined(n.n, n.x + camOff(n.y + 20), n.y - b, n.c); } B.nums = B.nums.filter(n => n.t < 850);
  if (B.tgt) for (const t of B.tgt) if (now % 300 < 220 || B.tgt.length === 1) hand(camOff(t.y) + t.x - (t.foe ? 26 * t.scale : 26) + Math.sin(now / 110), t.y - (t.foe ? 24 * t.scale : 16)); g.restore();
  if (B.flash > 0) { g.fillStyle = `rgba(255,255,255,${B.flash * .6})`; g.fillRect(0, 0, W, 152); B.flash -= dt / 250; }
  g.save(); g.translate(OX, 0); if (OX) { g.fillStyle = '#0c0a20'; g.fillRect(-OX, 152, W, 72); }
  // turn order
  B.order.forEach((u, i) => { const x = 4 + i * 18, s = i ? 14 : 17; g.fillStyle = i ? '#120e2ee0' : '#ffd75e'; g.fillRect(x, 3, s, s); g.fillStyle = u.foe ? '#6a2438' : '#2e3a8c'; g.fillRect(x + 1, 4, s - 2, s - 2); if (u.foe && u.art[0] !== '@') { const c = monSprite(u.art, u.pal, .28); g.drawImage(c, x + s / 2 - c.width / 2, 3 + s / 2 - c.height / 2); } else { const c = u.foe ? personArt(u.art.slice(1)) : hero(u.c, 'down0', 1); g.drawImage(c, 10, c.top - 1, 12, 12, x + s / 2 - 6, 3 + s / 2 - 6, 12, 12); } });
  const m = B.tgt ? (B.tgt.length > 1 ? 'All' : B.tgt[0].n) : B.msg; if (m) { const w_ = tw(m) + 24; win(128 - w_ / 2, 22, w_, 19); text(m, 128, 28, '#fff', 1); }
  win(4, 152, 102, 70); let k = 0; const names = {}; for (const e of alive(B.e)) text(e.n, 14, 159 + k++ * 13); const bs = alive(B.e).find(e => e.boss); if (bs) { bar(14, 173, 82, bs.hp / bs.mhp, '#e2455e', 5); text('Level ' + bs.lv, 14, 183, C.dim); }
  win(104, 152, 148, 70); B.p.forEach((p, i) => { const y = 159 + i * 15, hp = Math.max(0, Math.round(p.hp)); if (B.cur === p) { g.fillStyle = '#ffffff2a'; g.fillRect(108, y - 2, 140, 13); } text(p.n, 113, y, hp <= 0 ? C.red : B.cur === p ? C.gold : C.w); text(hp, 183, y, hp <= 0 ? C.red : hp < p.mhp * .3 ? C.ylw : C.w, 2); text('/' + p.mhp, 184, y, C.dim); text(Math.round(p.mp), 243, y, C.blu, 2); bar(149, y + 9, 60, p.hp / p.mhp, hp < p.mhp * .3 ? '#ffb040' : '#54d868', 3); bar(218, y + 9, 26, p.mp / (p.mmp || 1), '#4a9cf0', 3); }); g.restore();
}
function weapon(p, x, y) /* x, y: the hand */ { const w_ = IT[p.c.w]; if (!w_ || w_.ty === 'fist') return; const s = p.sw == null ? 0 : p.sw, a = lerp(-2.4, -3.5, s), hx = x, hy = y, L = { sword: 15, dagger: 9, spear: 21, staff: 16, rod: 13 }[w_.ty]; g.save(); if (L) { for (let i = 0; i <= L; i++) for (const [o, c] of [[1, OUTL], [-1, OUTL], [0, i < 3 ? GOLD[2] : w_.ty === 'spear' && i < 15 || w_.ty === 'staff' || w_.ty === 'rod' ? WOOD[3] : gearCol(p.c.w)[4]]]) { g.fillStyle = css(c); g.fillRect(Math.round(hx + Math.cos(a) * i + (o ? Math.sin(a) * o : 0)), Math.round(hy - Math.sin(a) * -i + (o ? Math.cos(a) * o : 0)), 1, 1); } if (w_.ty === 'staff' || w_.ty === 'rod') { g.fillStyle = css(gearCol(p.c.w)[3]); g.fillRect(Math.round(hx + Math.cos(a) * L) - 1, Math.round(hy + Math.sin(a) * L) - 1, 3, 3); } } else { g.drawImage(ICON[w_.ty], hx - 7, hy - 7, 14, 14); } g.restore(); }
function drawFx(f) {
  const t = f.t / f.d, { x, y } = f, S = f.s || 1, px = (a, b, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a * S), Math.round(y + b * S), Math.ceil(s * S), Math.ceil(s * S)); };
  if (f.k === 'beast') { const c = monSprite(f.art, f.pal, monScale(f.art)), q = Math.min(1, t * 2), X = lerp(200, 90, q * q), a = t > .7 ? (1 - t) / .3 : Math.min(1, t * 6); g.globalAlpha = a; g.save(); g.translate(Math.round(X), Math.round(y - c.height - Math.sin(q * Math.PI) * 14)); g.scale(-1, 1); g.drawImage(c, -c.width / 2, 0); g.restore(); g.globalAlpha = 1; }
  else if (f.k === 'slash') { const n = 16; for (let i = 0; i < n; i++) { const q = i / n; if (q < t * 1.6 && q > t * 1.6 - .7) { const a = lerp(22, -22, q), b = lerp(-22, 20, q) - Math.sin(q * 3) * 6; px(a, b, 4 - Math.abs(q - .5) * 5, '#fff'); px(a + 2, b + 2, 2, '#9fd8ff'); } } }
  else if (f.k === 'claw') { for (let j = -1; j < 2; j++) for (let i = 0; i < 12; i++) { const q = i / 12; if (q < t * 1.6 && q > t * 1.6 - .8) px(lerp(-14, 12, q) + j * 8, lerp(-14, 14, q), 2.4, i % 2 ? '#fff' : '#ffb0a0'); } }
  else if (f.k === 'arrow') { const q = Math.min(1, t * 1.5); for (let i = 0; i < 9; i++) px(lerp(110, 0, q) + i * 2, lerp(-26, 0, q) - i * .5, 2, i < 2 ? '#fff' : '#c89050'); if (q === 1) for (let i = 0; i < 6; i++) px(Math.cos(i) * t * 14, Math.sin(i) * t * 14, 2, '#fff'); }
  else if (f.k === 'fire') { for (let i = 0; i < 26; i++) { const p = (t * 1.4 + hash(i, 1)) % 1, a = (hash(i, 2) - .5) * 34 * (1 - p * .5); px(a + Math.sin(p * 9 + i) * 3, 20 - p * 46, 7 * (1 - p) * Math.min(1, (1 - t) * 3) + 1, ['#fff6b0', '#ffcf4a', '#ff8a2a', '#d83a20'][Math.min(3, p * 4 | 0)]); } }
  else if (f.k === 'ice') { for (let i = 0; i < 7; i++) { const a = (i - 3) * 8, h = 22 * Math.min(1, t * 3 - hash(i, 4) * .5); if (h > 0 && t < .8) for (let k = 0; k < h; k += 2) { const v = 5 * (1 - k / h) + 1; px(a - v / 2, 20 - k * 1.5, v, k % 4 ? '#b8ecff' : '#fff'); } if (t > .7) for (let k = 0; k < 3; k++) px(a + (hash(i, k) - .5) * 50 * (t - .6), 10 - hash(k, i) * 30, 2, '#dff6ff'); } }
  else if (f.k === 'bolt') { if ((f.t / 50 | 0) % 3 !== 2) { let a = 0; for (let b = -y - 4; b < 18; b += 3) { a += (hash(b, f.t / 60 | 0) - .5) * 10; a *= .9; px(a - 2, b, 5, '#b89cff'); px(a - 1, b, 3, '#fff'); } g.fillStyle = 'rgba(220,210,255,.14)'; g.fillRect(-OX, 0, W, 152); } }
  else if (f.k === 'holy') { const r = 4 + Math.sin(t * Math.PI) * 13; g.fillStyle = `rgba(255,250,210,${.55 * Math.sin(t * Math.PI)})`; g.fillRect(x - r, 0, r * 2, y + 22); for (let i = 0; i < 14; i++) { const p = (t + hash(i, 3)) % 1; px((hash(i, 1) - .5) * 38, 20 - p * 54, 2, i % 2 ? '#fff' : '#ffe680'); } }
  else if (f.k === 'dark') { for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + t * 7, r = (1 - t) * 30 * (.5 + hash(i, 1) * .6); px(Math.cos(a) * r, Math.sin(a) * r, 5 * (1 - t) + 1, i % 3 ? '#6a2a9a' : '#e06cff'); } }
  else if (f.k === 'quake') { for (let i = 0; i < 14; i++) { const p = clamp(t * 1.5 - hash(i, 1) * .4, 0, 1), a = (hash(i, 2) - .5) * 54; if (p > 0 && p < 1) px(a, 20 - Math.sin(p * Math.PI) * (18 + hash(i, 3) * 26), 5, ['#a08a78', '#6a584e', '#c8b8a0'][i % 3]); } }
  else if (f.k === 'heal' || f.k === 'buff' || f.k === 'song') { const c = { heal: ['#8df08a', '#e8ffe0'], buff: ['#ffd75e', '#fff6d0'], song: ['#ff9ad8', '#ffe0f4'] }[f.k]; for (let i = 0; i < 12; i++) { const p = (t + hash(i, 5)) % 1, a = Math.sin(p * 6 + i) * 13, b = 16 - p * 38; if (f.k === 'song') { px(a, b, 3, c[0]); px(a + 2, b - 5, 1, c[0]); px(a + 2, b - 3, 1, c[0]); px(a + 2, b - 1, 1, c[0]); } else { px(a - 1, b, 3, c[0]); px(a, b - 1, 1, c[1]); px(a, b + 3, 1, c[1]); } } }
  else if (f.k === 'chant') { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * 3, r = 20 * (1 - t); px(Math.cos(a) * r, Math.sin(a) * r * .6 + 6, 2, i % 2 ? '#a0d0ff' : '#fff'); } }
}
