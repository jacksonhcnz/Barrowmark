'use strict';
const VERSION = '2.10.0'; // shown on the title screen; android/build.sh checks that the app has the same number
// ---------- Data: skills, jobs, gear, monsters, places, story ----------
// t: e1 one enemy, ea all enemies, p1 one ally, pa all allies, me self, dead fallen ally
// k: phys (p = multiplier), mag, heal, st (status), and a few special kinds
const SK = {
  guard: { n: 'Guard', t: 'me', k: 'st', st: { guard: 1 }, fx: 'buff', d: 'Halve damage and draw enemy attacks.' },
  power: { n: 'Power Strike', t: 'e1', k: 'phys', p: 1.7, mp: 3, fx: 'slash', d: 'A heavy blow. 1.7x damage.' },
  bulwark: { n: 'Bulwark', t: 'pa', k: 'st', st: { shield: 4 }, mp: 10, fx: 'buff', d: 'Shield the whole party.' },
  flurry: { n: 'Flurry', t: 'e1', k: 'phys', p: .72, hits: 2, fx: 'claw', d: 'Two quick punches.' },
  chakra: { n: 'Chakra', t: 'me', k: 'heal', pct: .35, cure: 1, fx: 'heal', d: 'Restore your own HP and cure ailments.' },
  whirl: { n: 'Whirl Kick', t: 'ea', k: 'phys', p: .85, mp: 5, fx: 'claw', d: 'Kick every enemy.' },
  steal: { n: 'Steal', t: 'e1', k: 'steal', fx: 'claw', d: 'Take an item from an enemy.' },
  backstab: { n: 'Backstab', t: 'e1', k: 'phys', p: 1.45, crit: .35, mp: 3, fx: 'slash', d: 'Often lands a critical hit.' },
  mug: { n: 'Mug', t: 'e1', k: 'phys', p: 1.15, steal: 1, fx: 'slash', d: 'Attack and steal at once.' },
  mend: { n: 'Mend', t: 'p1', k: 'heal', p: 1.7, mp: 4, fx: 'heal', field: 1, d: 'Restore one ally\'s HP.' },
  cleanse: { n: 'Cleanse', t: 'p1', k: 'cure', mp: 3, fx: 'heal', field: 1, d: 'Cure poison, sleep and slow.' },
  ward: { n: 'Ward', t: 'p1', k: 'st', st: { shield: 4 }, mp: 5, fx: 'buff', d: 'Cut damage to one ally by a third.' },
  radiance: { n: 'Radiance', t: 'e1', k: 'mag', p: 1.75, el: 'holy', mp: 8, fx: 'holy', d: 'Holy light. Sears the undead.' },
  mendall: { n: 'Mend All', t: 'pa', k: 'heal', p: 1.35, mp: 12, fx: 'heal', field: 1, d: 'Restore HP to the whole party.' },
  raise: { n: 'Raise', t: 'dead', k: 'raise', pct: .4, mp: 14, fx: 'holy', field: 1, d: 'Revive a fallen ally.' },
  grace: { n: 'Grace', t: 'pa', k: 'heal', p: 3, cure: 1, mp: 28, fx: 'holy', field: 1, d: 'Great healing for everyone.' },
  ember: { n: 'Ember', t: 'e1', k: 'mag', p: 1.35, el: 'fire', mp: 4, fx: 'fire', d: 'Fire damage to one enemy.' },
  rime: { n: 'Rime', t: 'e1', k: 'mag', p: 1.35, el: 'ice', mp: 4, fx: 'ice', d: 'Ice damage to one enemy.' },
  spark: { n: 'Spark', t: 'e1', k: 'mag', p: 1.35, el: 'bolt', mp: 4, fx: 'bolt', d: 'Lightning damage to one enemy.' },
  venom: { n: 'Venom', t: 'e1', k: 'mag', p: .8, el: 'dark', st: { poison: 6 }, mp: 5, fx: 'dark', d: 'Damage and poison one enemy.' },
  slumber: { n: 'Slumber', t: 'ea', k: 'st', st: { sleep: 3 }, acc: .65, mp: 7, fx: 'dark', d: 'May put all enemies to sleep.' },
  blaze: { n: 'Blaze', t: 'ea', k: 'mag', p: 1.3, el: 'fire', mp: 12, fx: 'fire', d: 'Fire damage to all enemies.' },
  blizzard: { n: 'Blizzard', t: 'ea', k: 'mag', p: 1.3, el: 'ice', mp: 12, fx: 'ice', d: 'Ice damage to all enemies.' },
  thunder: { n: 'Thunder', t: 'ea', k: 'mag', p: 1.3, el: 'bolt', mp: 12, fx: 'bolt', d: 'Lightning damage to all enemies.' },
  cataclysm: { n: 'Cataclysm', t: 'ea', k: 'mag', p: 2.5, mp: 30, fx: 'quake', d: 'Immense damage to all enemies.' },
  aimed: { n: 'Aimed Shot', t: 'e1', k: 'phys', p: 1.4, sure: 1, fx: 'arrow', d: 'Never misses. 1.4x damage.' },
  pin: { n: 'Pin Down', t: 'e1', k: 'phys', p: .9, st: { slow: 4 }, mp: 3, fx: 'arrow', d: 'Damage and slow one enemy.' },
  barrage: { n: 'Barrage', t: 'er', k: 'phys', p: .62, hits: 4, mp: 8, fx: 'arrow', d: 'Four shots at random enemies.' },
  leap: { n: 'Leap', t: 'e1', k: 'leap', p: 2.3, fx: 'slash', d: 'Leap away, then strike on your next turn.' },
  impale: { n: 'Impale', t: 'e1', k: 'phys', p: 1.4, pierce: 1, mp: 4, fx: 'slash', d: 'Ignores the enemy\'s defence.' },
  skyfall: { n: 'Skyfall', t: 'ea', k: 'phys', p: 1.35, mp: 12, fx: 'quake', d: 'Crash down on every enemy.' },
  flamerune: { n: 'Flame Rune', t: 'e1', k: 'phys', p: 1.4, el: 'fire', mp: 4, fx: 'fire', d: 'A burning sword strike.' },
  frostrune: { n: 'Frost Rune', t: 'e1', k: 'phys', p: 1.4, el: 'ice', mp: 4, fx: 'ice', d: 'A freezing sword strike.' },
  stormrune: { n: 'Storm Rune', t: 'e1', k: 'phys', p: 1.4, el: 'bolt', mp: 4, fx: 'bolt', d: 'A thundering sword strike.' },
  siphon: { n: 'Siphon', t: 'e1', k: 'phys', p: 1.1, drain: .5, mp: 5, fx: 'dark', d: 'Heal for half the damage dealt.' },
  starsever: { n: 'Starsever', t: 'e1', k: 'phys', p: 3, el: 'holy', mp: 20, fx: 'holy', d: 'A blade of starlight. 3x damage.' },
  wolfsp: { n: 'Wolf Spirit', t: 'ea', k: 'mag', p: 1.05, mp: 8, fx: 'claw', d: 'A spectral pack tears at all enemies.' },
  stonewd: { n: 'Stonewarden', t: 'pa', k: 'st', st: { shield: 5, regen: 4 }, mp: 12, fx: 'quake', d: 'Shield and regeneration for all.' },
  stag: { n: 'Frost Stag', t: 'ea', k: 'mag', p: 1.7, el: 'ice', mp: 18, fx: 'ice', d: 'Heavy ice damage to all enemies.' },
  hawk: { n: 'Cinderhawk', t: 'ea', k: 'mag', p: 2.2, el: 'fire', mp: 32, party: 1, fx: 'fire', d: 'Fire to all enemies. Revives the fallen.' },
  march: { n: 'Quick March', t: 'pa', k: 'st', st: { haste: 4 }, mp: 4, fx: 'song', d: 'The whole party acts more often.' },
  hymn: { n: 'Hearth Hymn', t: 'pa', k: 'st', st: { regen: 5 }, mp: 3, fx: 'song', d: 'The whole party regains HP each turn.' },
  lullaby: { n: 'Lullaby', t: 'ea', k: 'st', st: { sleep: 3, slow: 3 }, acc: .7, mp: 4, fx: 'song', d: 'May sleep and slow all enemies.' },
  requiem: { n: 'Requiem', t: 'ea', k: 'mag', p: 1.35, el: 'holy', mp: 9, fx: 'song', d: 'Holy damage to all enemies.' },
  // the Freelancer
  haveago: { n: 'Have a Go', t: 'e1', k: 'phys', p: 1.35, mp: 2, fx: 'slash', d: 'Enthusiasm. 1.35x damage.' },
  patchup: { n: 'Patch Up', t: 'p1', k: 'heal', pct: .3, mp: 4, fx: 'heal', field: 1, d: 'A bandage and some encouragement.' },
  rummage: { n: 'Rummage', t: 'ea', k: 'phys', p: .9, mp: 5, fx: 'quake', d: 'Throw whatever is in the bag at everyone.' },
  // mixed, advanced and master jobs
  aegis: { n: 'Aegis', t: 'me', k: 'st', st: { guard: 1, regen: 3 }, fx: 'holy', d: 'Guard, draw attacks and regain HP.' },
  smite: { n: 'Smite', t: 'e1', k: 'phys', p: 1.5, el: 'holy', mp: 4, fx: 'holy', d: 'A holy sword strike.' },
  layhands: { n: 'Lay on Hands', t: 'p1', k: 'heal', pct: .5, cure: 1, mp: 9, fx: 'holy', field: 1, d: 'Restore half an ally\'s HP and cure them.' },
  judgement: { n: 'Judgement', t: 'ea', k: 'phys', p: 1.5, el: 'holy', mp: 14, fx: 'holy', d: 'Holy steel for every enemy.' },
  palm: { n: 'Open Palm', t: 'e1', k: 'phys', p: 1.25, spread: .2, mp: 3, fx: 'claw', d: 'Strike. Everyone heals from the damage.' },
  breath: { n: 'Shared Breath', t: 'pa', k: 'heal', pct: .2, cure: 1, mp: 6, fx: 'heal', field: 1, d: 'A little HP for all. Cures ailments.' },
  hundred: { n: 'Hundred Hands', t: 'er', k: 'phys', p: .6, hits: 5, mp: 9, fx: 'claw', d: 'Five blows at random enemies.' },
  shuriken: { n: 'Shuriken', t: 'e1', k: 'phys', p: 1.2, sure: 1, fx: 'arrow', d: 'A throwing star. Never misses.' },
  smoke: { n: 'Smoke', t: 'pa', k: 'st', st: { veil: 3 }, mp: 6, fx: 'dark', d: 'Enemies often miss the whole party.' },
  shadow: { n: 'Shadow Cut', t: 'e1', k: 'phys', p: 1.05, hits: 2, crit: .15, mp: 7, fx: 'slash', d: 'Two cuts that are often critical.' },
  dust: { n: 'Dust in the Eyes', t: 'ea', k: 'st', st: { blind: 4 }, acc: .8, mp: 3, fx: 'dark', d: 'May blind all enemies.' },
  needle: { n: 'Needle', t: 'e1', k: 'phys', p: .8, st: { poison: 6, slow: 3 }, mp: 4, fx: 'arrow', d: 'May poison and slow an enemy.' },
  punchline: { n: 'Punchline', t: 'e1', k: 'phys', p: 1.2, prey: 1, mp: 6, fx: 'slash', d: 'Double damage to an ailing enemy.' },
  slapstick: { n: 'Slapstick', t: 'ea', k: 'phys', p: 1, prey: .6, st: { weak: 3 }, mp: 12, fx: 'quake', d: 'Hits and weakens all. Worse if ailing.' },
  bloodedge: { n: 'Blood Edge', t: 'e1', k: 'phys', p: 2.2, cost: .12, fx: 'slash', d: 'Costs 12% of your HP. 2.2x damage.' },
  reap: { n: 'Reap', t: 'ea', k: 'phys', p: 1.5, cost: .18, fx: 'dark', d: 'Costs 18% of your HP. Hits all enemies.' },
  drinkdeep: { n: 'Drink Deep', t: 'e1', k: 'phys', p: 1.5, drain: .6, mp: 8, fx: 'dark', d: 'Heal for most of the damage dealt.' },
  tame: { n: 'Tame', t: 'e1', k: 'tame', fx: 'song', d: 'Win over a creature at a third of its HP.' },
  lash: { n: 'Warning Shot', t: 'e1', k: 'phys', p: 1, st: { slow: 3, weak: 3 }, fx: 'arrow', mp: 3, d: 'May slow and weaken an enemy.' },
  callb: { n: 'Call Creature', t: 'ea', k: 'phys', p: 1.45, sure: 1, call: 1, mp: 7, fx: 'claw', d: 'Your tamed creature attacks all enemies.' },
  stampede: { n: 'Stampede', t: 'ea', k: 'phys', p: 2.1, sure: 1, mp: 20, fx: 'quake', d: 'Everything you ever fed comes running.' },
  sway: { n: 'Slow Waltz', t: 'ea', k: 'st', st: { slow: 4 }, acc: .8, mp: 4, fx: 'song', d: 'May slow all enemies.' },
  veils: { n: 'Dance of Veils', t: 'ea', k: 'st', st: { blind: 4 }, acc: .8, mp: 4, fx: 'song', d: 'May blind all enemies.' },
  swoon: { n: 'Swooning Step', t: 'ea', k: 'st', st: { weak: 5 }, acc: .9, mp: 5, fx: 'song', d: 'Enemies do less damage.' },
  bladedance: { n: 'Blade Dance', t: 'er', k: 'phys', p: .8, hits: 5, mp: 11, fx: 'slash', d: 'Five cuts at random enemies.' },
  onecut: { n: 'One Cut', t: 'e1', k: 'wait', p: 2.9, sure: 1, fx: 'slash', d: 'Wait a turn, then land one great cut.' },
  centre: { n: 'Centre', t: 'me', k: 'heal', pct: .25, cure: 1, mp: 3, fx: 'buff', d: 'Breathe. Restore HP and cure ailments.' },
  moonarc: { n: 'Moon Arc', t: 'ea', k: 'phys', p: 1.2, pierce: 1, mp: 12, fx: 'slash', d: 'A wide cut that ignores defence.' },
  quick: { n: 'Quicken', t: 'p1', k: 'st', st: { haste: 6 }, mp: 4, fx: 'buff', d: 'One ally acts more often for longer.' },
  drag: { n: 'Drag', t: 'ea', k: 'st', st: { slow: 5 }, acc: .9, mp: 6, fx: 'dark', d: 'Slow all enemies.' },
  halt: { n: 'Halt', t: 'e1', k: 'st', st: { stop: 2 }, acc: .85, mp: 9, fx: 'ice', d: 'Stop an enemy for two turns.' },
  rewind: { n: 'Rewind', t: 'pa', k: 'heal', pct: .4, cure: 1, mp: 18, fx: 'holy', field: 1, d: 'Undo the last few wounds, for everyone.' },
  comet: { n: 'Comet', t: 'e1', k: 'mag', p: 3, mp: 20, fx: 'quake', d: 'Something very old lands on an enemy.' },
  kingsword: { n: 'King\'s Sword', t: 'e1', k: 'phys', p: 2, el: 'holy', mp: 6, fx: 'holy', d: 'A holy blow. 2x damage.' },
  rally: { n: 'Rally', t: 'pa', k: 'st', st: { shield: 4, haste: 3 }, mp: 14, fx: 'buff', d: 'Shield and hasten the whole party.' },
  severance: { n: 'Severance', t: 'ea', k: 'phys', p: 1.7, pierce: 1, mp: 18, fx: 'slash', d: 'Cuts every enemy through their armour.' },
  threeoaths: { n: 'Three Oaths', t: 'e1', k: 'phys', p: 1.5, hits: 3, sure: 1, els: ['fire', 'ice', 'holy'], mp: 26, fx: 'holy', d: 'Fire, ice and light in three blows.' },
  starshower: { n: 'Starshower', t: 'er', k: 'mag', p: 1.05, hits: 4, mp: 14, fx: 'holy', d: 'Four falling stars at random enemies.' },
  nightveil: { n: 'Night Veil', t: 'pa', k: 'st', st: { shield: 5, veil: 3, regen: 4 }, mp: 20, fx: 'buff', d: 'Shield, hide and heal the party.' },
  eclipse: { n: 'Eclipse', t: 'ea', k: 'mag', p: 2, el: 'dark', st: { weak: 4, blind: 4 }, mp: 26, fx: 'dark', d: 'Dark for all. May blind and weaken.' },
  heavenfall: { n: 'Heavenfall', t: 'ea', k: 'mag', p: 3.3, mp: 46, fx: 'quake', d: 'The sky, all at once.' },
  // enemy only
  bite: { n: 'Savage Bite', t: 'e1', k: 'phys', p: 1.4, fx: 'claw' }, spit: { n: 'Venom Spit', t: 'e1', k: 'phys', p: .8, st: { poison: 6 }, fx: 'dark' }, web: { n: 'Sticky Web', t: 'e1', k: 'st', st: { slow: 4 }, fx: 'dark' }, howl: { n: 'Howl', t: 'pa', k: 'st', st: { haste: 3 }, fx: 'song' }, spores: { n: 'Sleep Spores', t: 'ea', k: 'st', st: { sleep: 2 }, acc: .4, fx: 'dark' }, drainx: { n: 'Drain Touch', t: 'e1', k: 'mag', p: .9, drain: 1, el: 'dark', fx: 'dark' }, firex: { n: 'Fire Breath', t: 'ea', k: 'mag', p: .72, el: 'fire', fx: 'fire' }, icex: { n: 'Frost Breath', t: 'ea', k: 'mag', p: .72, el: 'ice', fx: 'ice' }, boltx: { n: 'Thunderclap', t: 'ea', k: 'mag', p: .72, el: 'bolt', fx: 'bolt' }, quakex: { n: 'Ground Slam', t: 'ea', k: 'phys', p: .72, fx: 'quake' }, bolt1: { n: 'Hex Bolt', t: 'e1', k: 'mag', p: 1.2, el: 'dark', fx: 'dark' }, mendx: { n: 'Dark Mending', t: 'p1', k: 'heal', pct: .12, fx: 'heal' }, cleave: { n: 'Barrow Cleave', t: 'e1', k: 'phys', p: 1.6, fx: 'slash' }, gaze: { n: 'Hollow Gaze', t: 'e1', k: 'st', st: { sleep: 2, slow: 3 }, fx: 'dark' }, starfall: { n: 'Starfall', t: 'ea', k: 'mag', p: 1, fx: 'holy' }, shieldx: { n: 'Stone Skin', t: 'me', k: 'st', st: { shield: 4 }, fx: 'buff' }
};
const PAS = { lucky: ['Lucky', 'Critical chance +8%.'], allround: ['All-Rounder', 'Attack, magic and agility +6%.'], stalwart: ['Stalwart', 'Max HP +20%.'], riposte: ['Riposte', 'May strike back when hit.'], tough: ['Iron Skin', 'Defence +25%.'], fury: ['Fury', 'Critical chance +20%.'], fleet: ['Fleetfoot', 'Agility +25%.'], scav: ['Scavenger', 'More gold and item drops.'], serene: ['Serenity', 'Max MP +30%.'], focus: ['Focus', 'Magic +20%.'], eagle: ['Eagle Eye', 'Critical chance +12%. Never miss.'], first: ['Initiative', 'Act first in battle.'], dheart: ['Dragon Heart', 'Attack +15%.'], dblood: ['Dragon Blood', 'Halve elemental damage.'], sguard: ['Spellguard', 'Magic defence +40%.'], deep: ['Deep Well', 'Regain a little MP each turn.'], trav: ['Traveller', 'Earn 50% more job points.'], encore: ['Encore', 'Regain a little HP each turn.'], cover: ['Intercede', 'Take blows meant for weak allies.'], flow: ['Inner Flow', 'Heal from the damage you deal by hand.'], calm: ['Calm', 'Attack +10%, spirit +20%.'], twin: ['Twin Blades', 'Fight strikes twice.'], malice: ['Malice', '25% more damage to ailing enemies.'], sleight: ['Sleight', 'Dodge more often.'], mixed: ['Mixed Study', 'Attack +8%, magic +12%.'], echo: ['Echo', 'Spells on one target are cast twice.'], grudge: ['Grudge', 'More damage the lower your HP is.'], notyet: ['Not Yet', 'Survive one deadly blow each battle.'], pack: ['Pack Sense', 'Agility and max HP +12%.'], poise: ['Poise', 'Dodge more often. Agility +10%.'], keen: ['Keen Edge', 'Critical chance +16%.'], zan: ['Follow Through', 'Act again sooner after a defeat.'], hour: ['Hourglass', 'Begin every battle with haste.'], regal: ['Regal', 'Attack and defence +18%.'], astral: ['Astral', 'Magic +18%, max MP +25%.'] };
// lv: the five lessons of a job, learned at the job levels in `at` (or SKILL_AT). "*" marks a passive. req: the job levels one person needs to unlock it for themselves.
// req: the job levels somebody needs before a job opens for them; its book has to have been read as well. Freelancer is where everybody starts.
const JOBS = {
  Freelancer: { grp: 'Odd Jobs', at: [1, 4, 8, 16, 25], s: [1.1, 1.1, 1.1, .95], w: ['sword', 'fist', 'dagger', 'staff', 'rod', 'bow', 'harp', 'spear'], a: 'light', lv: [['haveago'], ['patchup'], ['*lucky'], ['rummage'], ['*allround']], d: 'No trade yet. Will hold any weapon handed over.' },
  Knight: { grp: 'Valor', req: { Freelancer: 10 }, s: [1.25, .9, 1.25, .6], w: ['sword'], a: 'heavy', lv: [['guard'], ['power'], ['*stalwart'], ['bulwark'], ['*riposte']], d: 'A shield for the party. Heavy armour and swords.' },
  Brawler: { grp: 'Fists', req: { Freelancer: 10 }, s: [1.3, 1.05, 1.2, .5], w: ['fist'], a: 'light', lv: [['flurry'], ['chakra'], ['*tough'], ['whirl'], ['*fury']], d: 'Fast fists and a deep well of health.' },
  Thief: { grp: 'Cunning', req: { Freelancer: 10 }, s: [1.05, 1.4, .95, .7], w: ['dagger'], a: 'light', lv: [['steal'], ['backstab'], ['*fleet'], ['mug'], ['*scav']], d: 'Quick hands. Steals rare goods from foes.' },
  Cleric: { grp: 'White Magic', req: { Freelancer: 10 }, s: [.75, .95, .95, 1.25], w: ['staff'], a: 'robe', lv: [['mend', 'cleanse'], ['ward', 'radiance'], ['mendall', 'raise'], ['*serene'], ['grace']], d: 'Heals wounds and burns the undead.' },
  Magus: { grp: 'Black Magic', req: { Freelancer: 10 }, s: [.65, .95, .82, 1.4], w: ['rod'], a: 'robe', lv: [['ember', 'rime', 'spark'], ['venom', 'slumber'], ['blaze', 'blizzard', 'thunder'], ['*focus'], ['cataclysm']], d: 'Commands fire, ice and lightning.' },
  Ranger: { grp: 'Archery', req: { Thief: 15 }, s: [1.15, 1.2, 1, .8], w: ['bow'], a: 'light', lv: [['aimed'], ['pin'], ['*eagle'], ['barrage'], ['*first']], d: 'Strikes from afar and never misses.' },
  Bard: { grp: 'Songs', req: { Thief: 15, Cleric: 15 }, s: [.85, 1.2, .95, 1.1], w: ['harp'], a: 'light', lv: [['march', 'hymn'], ['lullaby'], ['*trav'], ['requiem'], ['*encore']], d: 'Songs that lift the whole party.' },
  Lancer: { grp: 'Lance', req: { Knight: 15, Thief: 15 }, s: [1.3, 1, 1.15, .7], w: ['spear'], a: 'heavy', lv: [['leap'], ['impale'], ['*dheart'], ['skyfall'], ['*dblood']], d: 'Leaps high and falls like a spear.' },
  Summoner: { grp: 'Summon', req: { Magus: 25, Cleric: 15 }, s: [.65, .95, .85, 1.45], w: ['rod', 'staff'], a: 'robe', lv: [['wolfsp'], ['stonewd'], ['*deep'], ['stag'], ['hawk']], d: 'Calls old spirits to fight.' },
  Reaver: { grp: 'Blood', req: { Knight: 25, Brawler: 15 }, s: [1.4, 1, 1.25, .6], w: ['sword'], a: 'heavy', lv: [['bloodedge'], ['reap'], ['*grudge'], ['drinkdeep'], ['*notyet']], d: 'Pays in blood and is rarely given change.' },
  Runeblade: { grp: 'Runes', req: { Knight: 15, Magus: 15 }, s: [1.25, 1.1, 1.1, 1.1], w: ['sword'], a: 'heavy', lv: [['flamerune', 'frostrune'], ['stormrune'], ['*sguard'], ['siphon'], ['starsever']], d: 'Blade and spell as one.' },
  Paladin: { grp: 'Vows', req: { Knight: 15, Cleric: 15 }, s: [1.15, .9, 1.35, 1], w: ['sword'], a: 'heavy', lv: [['aegis', 'smite'], ['layhands'], ['*cover'], ['judgement'], ['*stalwart']], d: 'Stands in front, and means it.' },
  Monk: { grp: 'Open Hand', req: { Brawler: 15, Cleric: 15 }, s: [1.25, 1.1, 1.15, .95], w: ['fist'], a: 'light', lv: [['palm'], ['breath'], ['*flow'], ['hundred'], ['*calm']], d: 'Hits enemies so that friends feel better.' },
  Ninja: { grp: 'Shadows', req: { Thief: 15, Brawler: 15 }, s: [1.2, 1.5, .95, .7], w: ['dagger'], a: 'light', lv: [['shuriken'], ['smoke'], ['*twin'], ['shadow'], ['*fleet']], d: 'Two blades, no footsteps.' },
  Trickster: { grp: 'Tricks', req: { Thief: 15, Magus: 15 }, s: [1.1, 1.35, .9, 1], w: ['dagger'], a: 'light', lv: [['dust'], ['needle', 'punchline'], ['*malice'], ['slapstick'], ['*sleight']], d: 'Ruins an enemy\'s day, then the rest of it.' },
  'Red Mage': { grp: 'Red Magic', req: { Cleric: 15, Magus: 15 }, s: [.95, 1.1, .95, 1.25], w: ['rod', 'staff'], a: 'robe', lv: [['ember', 'mend'], ['rime', 'spark'], ['*mixed'], ['radiance', 'mendall'], ['*echo']], d: 'Burns with one hand, heals with the other.' },
  Beastmaster: { grp: 'Creatures', req: { Brawler: 15, Ranger: 15 }, s: [1.2, 1.15, 1.15, .8], w: ['bow'], a: 'light', lv: [['tame', 'callb'], ['lash'], ['*pack'], ['stampede'], ['*tough']], d: 'Tames a creature and calls it to fight.' },
  Dancer: { grp: 'Dances', req: { Thief: 15, Bard: 15 }, s: [1.1, 1.4, .95, 1], w: ['dagger'], a: 'light', lv: [['sway', 'veils'], ['swoon'], ['*poise'], ['bladedance'], ['*encore']], d: 'Dances that leave enemies worse off.' },
  Samurai: { grp: 'The Cut', req: { Knight: 25, Lancer: 15 }, s: [1.4, 1.1, 1.1, .75], w: ['sword'], a: 'heavy', lv: [['onecut'], ['centre'], ['*keen'], ['moonarc'], ['*zan']], d: 'Waits. Then does not.' },
  'Time Mage': { grp: 'Hours', req: { Magus: 25, Summoner: 15 }, s: [.7, 1.15, .9, 1.4], w: ['rod'], a: 'robe', lv: [['quick', 'drag'], ['halt'], ['*hour'], ['rewind'], ['comet']], d: 'Lends time to friends. Takes it from enemies.' },
  Kingsblade: { grp: 'Kingship', req: { Paladin: 25, Runeblade: 25, Samurai: 25 }, s: [1.45, 1.15, 1.35, 1.05], w: ['sword'], a: 'heavy', lv: [['kingsword'], ['rally'], ['*regal'], ['severance'], ['threeoaths']], d: 'What the old kings should have been.' },
  Starcaller: { grp: 'Stars', req: { Summoner: 25, 'Time Mage': 25, 'Red Mage': 25 }, s: [.75, 1.1, .95, 1.6], w: ['rod', 'staff'], a: 'robe', lv: [['starshower'], ['nightveil'], ['*astral'], ['eclipse'], ['heavenfall']], d: 'Asks the sky, and the sky comes down.' }
};
const BASEJOBS = ['Knight', 'Brawler', 'Thief', 'Cleric', 'Magus'];
const MAXJOB = 100, MASTER_LV = 50, EPIC = 3, FREE_LV = 10, SKILL_AT = [1, 5, 10, 18, 25], jpFor = l => l > MASTER_LV ? jpFor(MASTER_LV) + (l - MASTER_LV) * 44 : Math.round(4 * (l - 1) + .4 * (l - 1) ** 2); // jpFor: total job points for a job level. 15 takes about 20 fights, 50 about 165, 100 about 480
// mastery: what job level MASTER_LV gives a person for good, whatever job they are in. Epic mastery, at MAXJOB, makes it EPIC times as much. str: attack, ma: magic; crit is added, the rest multiply
const MASTERY = {
  Freelancer: { str: .02, ma: .02 }, Knight: { def: .04 }, Brawler: { hp: .04 }, Thief: { agi: .03 }, Cleric: { mdf: .04 }, Magus: { ma: .03 },
  Ranger: { crit: .02 }, Bard: { mp: .04 }, Lancer: { str: .03 }, Summoner: { ma: .02, mp: .02 }, Reaver: { str: .03 }, Runeblade: { str: .02, ma: .02 },
  Paladin: { hp: .02, def: .02 }, Monk: { hp: .02, mdf: .02 }, Ninja: { str: .02, agi: .02 }, Trickster: { agi: .02, crit: .02 }, 'Red Mage': { ma: .02, mdf: .02 },
  Beastmaster: { str: .02, hp: .02 }, Dancer: { agi: .02, mp: .02 }, Samurai: { str: .02, crit: .02 }, 'Time Mage': { ma: .02, agi: .02 },
  Kingsblade: { str: .04, hp: .04 }, Starcaller: { ma: .04, mp: .04 }
}, MNAME = { str: 'Attack', ma: 'Magic', def: 'Defence', mdf: 'Spirit', agi: 'Agility', hp: 'Max HP', mp: 'Max MP', crit: 'Critical' }, MCOL = ['', '#ffd75e', '#ff9df0'];
const HEROES = [['Wren', 'Knight', [1.05, 1, 1.05, .95]], ['Bram', 'Brawler', [1.1, .9, 1.1, .85]], ['Sorrel', 'Magus', [.9, 1.05, .9, 1.15]], ['Odo', 'Cleric', [.95, 1, 1, 1.1]]];

const TIER = ['Worn', 'Iron', 'Steel', 'Silver', 'Frostforged', 'Emberglass', 'Barrow', 'Starmetal'], TLV = [1, 3, 7, 11, 15, 20, 25, 30];
const WATK = [6, 10, 17, 25, 34, 46, 60, 78], ADEF = [4, 7, 12, 17, 23, 31, 40, 52], TPRICE = [20, 90, 260, 560, 1100, 2100, 3900, 8000];
const WN = { sword: ['Sword', 1, 0], fist: ['Knuckles', .95, 0], dagger: ['Dagger', .85, .1], staff: ['Staff', .6, .6], rod: ['Rod', .5, 1], bow: ['Bow', .98, 0], spear: ['Spear', 1.05, 0], harp: ['Harp', .7, .7] };
const AN = { heavy: ['Plate', 1.2, .7], light: ['Leathers', .95, .95], robe: ['Robe', .7, 1.3] };
const IT = {};
for (const w in WN) TIER.forEach((t, i) => IT[w + i] = { n: t + ' ' + WN[w][0], k: 'w', ty: w, ic: w, tier: i, atk: Math.round(WATK[i] * WN[w][1]), mag: Math.round(WATK[i] * WN[w][2]), pr: TPRICE[i] });
for (const a in AN) TIER.forEach((t, i) => IT[a + i] = { n: t + ' ' + AN[a][0], k: 'a', ty: a, ic: a, tier: i, def: Math.round(ADEF[i] * AN[a][1]), mdf: Math.round(ADEF[i] * AN[a][2]), pr: Math.round(TPRICE[i] * .8) });
const uniq = (id, base, n, o) => IT[id] = { ...IT[base], n, uq: 1, pr: IT[base].pr * 2, ...o };
uniq('greyfang', 'dagger2', 'Greyfang', { atk: 20, crit: .1, d: 'Critical +10%.' }); uniq('wardenblade', 'sword2', 'Warden\'s Oath', { atk: 21, hp: .1, d: 'Max HP +10%.' }); uniq('ringerstaff', 'staff3', 'Bell Staff', { mag: 24, mp: .2, d: 'Max MP +20%.' }); uniq('drownedharp', 'harp4', 'Drowned Harp', { mag: 34, d: 'Sings of the deep.' }); uniq('sunspear', 'spear4', 'Sunspear', { atk: 46, el: 'fire', d: 'Fire attacks.' }); uniq('glassbow', 'bow4', 'Glass Bow', { atk: 44, crit: .1, d: 'Critical +10%.' }); uniq('palecrown', 'rod5', 'Pale Sceptre', { mag: 60, el: 'ice', d: 'Ice attacks.' }); uniq('wyrmknuckle', 'fist6', 'Wyrmknuckles', { atk: 70, el: 'fire', d: 'Fire attacks.' }); uniq('cinderking', 'sword6', 'Kingsgrief', { atk: 76, mag: 30, d: 'Blade of the Cinder King.' });
const acc = (id, n, d, o, pr) => IT[id] = { n, k: 'c', ic: 'acc', d, pr, ...o };
acc('copper', 'Copper Ring', 'Defence +4.', { def: 4 }, 120); acc('boots', 'Runner\'s Boots', 'Agility +15%.', { agi: .15 }, 450); acc('gaunt', 'Bear Gauntlet', 'Attack +12%.', { str: .12 }, 900); acc('moon', 'Moon Earring', 'Magic +12%.', { ma: .12 }, 900); acc('heart', 'Heartstone', 'Max HP +15%.', { hp: .15 }, 1300); acc('antivenom', 'Clean Charm', 'Blocks poison and sleep.', { im: ['poison', 'sleep'] }, 700); acc('emberc', 'Ember Cloak', 'Halves fire damage.', { res: 'fire' }, 1000); acc('frostc', 'Fur Mantle', 'Halves ice damage.', { res: 'ice' }, 1000); acc('leech', 'Leech Ring', 'Heal 10% of attack damage.', { leech: .1 }, 2400); acc('star', 'Star Pendant', 'All stats +8%.', { str: .08, ma: .08, agi: .08, hp: .08 }, 5000);
// the two dials for money: what everything costs, and how much gold is earned (fights, chests, quests, treasure, selling)
const PRICES = 1.2, EARN = .8, cost = n => Math.round(n * PRICES), earn = n => Math.round(n * EARN);
const use = (id, n, d, pr, sk, o) => IT[id] = { n, k: 'i', ic: 'pot', d, pr, sk, ...o };
use('potion', 'Potion', 'Restores 60 HP.', 20, { t: 'p1', k: 'heal', fix: 60, fx: 'heal', field: 1 }); use('hipotion', 'High Potion', 'Restores 220 HP.', 90, { t: 'p1', k: 'heal', fix: 220, fx: 'heal', field: 1 }); use('elixir', 'Elixir', 'Restores all HP and MP.', 900, { t: 'p1', k: 'heal', fix: 9999, mpfix: 999, fx: 'holy', field: 1 }); use('ether', 'Ether', 'Restores 40 MP.', 110, { t: 'p1', k: 'heal', fix: 0, mpfix: 40, fx: 'heal', field: 1 }); use('remedy', 'Remedy', 'Cures poison, sleep and slow.', 25, { t: 'p1', k: 'cure', fx: 'heal', field: 1 }); use('feather', 'Ember Feather', 'Revives a fallen ally.', 120, { t: 'dead', k: 'raise', pct: .35, fx: 'holy', field: 1 }); use('tent', 'Camp Kit', 'Fully restores the party. Use outdoors.', 150, null, { camp: 1 }); use('warp', 'Warp Shard', 'Leave a cave or ruin at once.', 80, null, { warp: 1 });
use('oil', 'Fire Flask', 'Fire damage to all enemies.', 60, { t: 'ea', k: 'mag', p: 1.1, flat: 1, el: 'fire', fx: 'fire' });

// art, palettes [h,s,l], multipliers hp atk def mag agi, weak, resist, skills, undead
const M = (n, art, pal, m, wk, rs, sk, o = {}) => ({ n, art, pal, m, wk, rs, sk, ...o });
const MON = {
  slime: M('Dew Slime', 'slime', [[165, .6, .45], [50, .8, .55]], [1, .85, .7, .7, .7], 'fire', '', []), bat: M('Cave Bat', 'bat', [[262, .25, .38], [285, .3, .34]], [.7, .9, .6, .6, 1.5], 'bolt', '', ['drainx']), wolf: M('Vale Wolf', 'wolf', [[28, .3, .42], [32, .3, .56]], [.95, 1.05, .8, .5, 1.25], 'fire', '', ['bite', 'howl']), goblin: M('Gribble', 'goblin', [[88, .45, .42], [22, .5, .36]], [1, 1, .9, .5, 1], 'fire', '', []), mush: M('Dozecap', 'mushroom', [[355, .65, .46], [48, .4, .82]], [1.2, .8, .9, .8, .6], 'fire', '', ['spores']),
  spider: M('Mine Spider', 'spider', [[250, .15, .3], [355, .7, .5]], [.9, 1.05, .9, .5, 1.15], 'fire', '', ['spit', 'web']), skel: M('Barrow Bones', 'skeleton', [[45, .3, .74], [355, .4, .34]], [1, 1.05, 1, .5, .9], 'holy', 'dark', [], { u: 1 }), ghost: M('Mourner', 'ghost', [[222, .3, .66], [262, .3, .3]], [.8, .8, .8, 1.15, 1.1], 'holy', 'ice', ['drainx', 'bolt1'], { u: 1 }), armor: M('Barrow Guard', 'armor', [[220, .16, .5], [355, .55, .36]], [1.35, 1.15, 1.5, .5, .7], 'bolt', '', ['cleave'], { u: 1 }), priest: M('Hollow Priest', 'priest', [[272, .4, .34], [330, .6, .5]], [.85, .7, .8, 1.25, .95], 'holy', 'dark', ['bolt1', 'mendx']),
  bog: M('Bog Slime', 'slime', [[78, .5, .34], [20, .8, .5]], [1.25, .95, .8, .8, .7], 'ice', '', ['spit']), leech: M('Mire Worm', 'worm', [[330, .3, .4], [10, .4, .4]], [1.2, 1.1, .8, .5, .8], 'ice', '', ['bite']), rotcap: M('Rotcap', 'mushroom', [[275, .4, .4], [80, .5, .6]], [1.2, .9, .9, 1, .7], 'fire', '', ['spores', 'spit']), drowned: M('Drowned Bones', 'skeleton', [[140, .2, .6], [185, .35, .3]], [1.1, 1.1, 1, .5, .85], 'holy', 'ice', ['spit'], { u: 1 }), gazer: M('Bog Gazer', 'gazer', [[130, .35, .4], [280, .6, .45]], [1, .8, .9, 1.2, 1], 'bolt', '', ['gaze', 'bolt1']),
  thorn: M('Thornling', 'cactus', [[112, .4, .4], [335, .7, .6]], [1.2, 1, 1.1, .5, .8], 'fire', '', []), scorp: M('Dune Stinger', 'scorpion', [[24, .6, .42], [350, .6, .4]], [1, 1.15, 1.25, .5, 1], 'ice', 'fire', ['spit']), sworm: M('Sandworm', 'worm', [[36, .45, .56], [20, .5, .4]], [1.5, 1.15, .9, .5, .7], 'ice', '', ['quakex', 'bite']), mummy: M('Dust Guard', 'armor', [[42, .5, .52], [200, .4, .36]], [1.3, 1.15, 1.3, .6, .75], 'bolt', 'fire', ['cleave'], { u: 1 }), djinn: M('Sun Shade', 'ghost', [[34, .7, .6], [350, .5, .3]], [.9, .8, .8, 1.25, 1.2], 'ice', 'fire', ['firex', 'bolt1']),
  fwolf: M('Frost Wolf', 'wolf', [[210, .25, .62], [205, .3, .84]], [1, 1.15, .9, .6, 1.3], 'fire', 'ice', ['bite', 'howl']), shard: M('Rimeshard', 'crystal', [[195, .6, .62], [330, .7, .6]], [.9, .8, 1.5, 1.2, .9], 'fire', 'ice', ['icex', 'shieldx']), fgol: M('Glacier Golem', 'golem', [[205, .35, .6], [185, .8, .6]], [1.7, 1.2, 1.4, .5, .55], 'fire', 'ice', ['quakex']), wight: M('Pale Wight', 'priest', [[205, .3, .7], [190, .8, .6]], [.95, .8, .9, 1.3, 1], 'fire', 'ice', ['icex', 'bolt1'], { u: 1 }), fbat: M('Hoar Bat', 'bat', [[200, .3, .7], [215, .3, .56]], [.8, 1, .7, .8, 1.5], 'fire', 'ice', ['drainx']),
  cinder: M('Cinder Slime', 'slime', [[14, .85, .48], [50, .9, .6]], [1.1, 1, .9, 1.1, .9], 'ice', 'fire', ['firex']), imp: M('Ash Gribble', 'goblin', [[355, .5, .38], [270, .2, .26]], [1, 1.15, 1, .8, 1.2], 'ice', 'fire', ['bolt1']), drake: M('Ash Drake', 'drake', [[8, .6, .4], [30, .6, .42]], [1.6, 1.15, 1.2, 1.1, .95], 'ice', 'fire', ['firex', 'bite']), char: M('Charred Knight', 'armor', [[345, .15, .28], [16, .85, .48]], [1.4, 1.25, 1.5, .6, .8], 'ice', 'fire', ['cleave'], { u: 1 }), burnt: M('Burnt Elder', 'treant', [[345, .12, .26], [16, .8, .42]], [1.7, 1.15, 1.1, .8, .6], 'ice', '', ['firex', 'quakex']),
  hgazer: M('Hollow Eye', 'gazer', [[285, .4, .36], [350, .8, .5]], [1.1, .8, 1, 1.3, 1.1], 'holy', 'dark', ['gaze', 'bolt1']), hguard: M('Throne Guard', 'armor', [[285, .25, .36], [44, .7, .45]], [1.5, 1.25, 1.5, .8, .9], 'holy', 'dark', ['cleave', 'shieldx'], { u: 1 })
};
const ELN = { fire: 'Fire', ice: 'Ice', bolt: 'Lightning', holy: 'Holy', dark: 'Dark', '': 'None' };
const REG = {
  vale: { n: 'The Vale', lv: 1, pool: ['slime', 'wolf', 'goblin', 'mush'], cave: ['bat', 'spider', 'slime', 'goblin'], ruin: ['skel', 'ghost', 'bat', 'armor'], bg: 'vale', cr: R(262, .14, .38), rr: R(222, .13, .46) },
  mire: { n: 'Fenreach Mire', lv: 8, pool: ['bog', 'leech', 'rotcap', 'gazer'], cave: ['leech', 'bog', 'rotcap', 'bat'], ruin: ['drowned', 'ghost', 'gazer', 'priest'], bg: 'mire', cr: R(120, .14, .34), rr: R(150, .12, .38) },
  dune: { n: 'The Sunder Dunes', lv: 13, pool: ['thorn', 'scorp', 'sworm'], cave: ['scorp', 'sworm', 'bat', 'spider'], ruin: ['mummy', 'djinn', 'skel', 'priest'], bg: 'dune', cr: R(28, .38, .46), rr: R(38, .38, .56) },
  frost: { n: 'The Frostfells', lv: 18, pool: ['fwolf', 'shard', 'fgol'], cave: ['fbat', 'shard', 'fwolf', 'fgol'], ruin: ['wight', 'fbat', 'armor', 'shard'], bg: 'frost', cr: R(208, .32, .5), rr: R(212, .22, .58) },
  ash: { n: 'The Cinderwaste', lv: 24, pool: ['cinder', 'imp', 'drake', 'burnt'], cave: ['cinder', 'imp', 'drake'], ruin: ['char', 'priest', 'imp', 'djinn'], bg: 'ash', cr: R(350, .18, .32), rr: R(345, .16, .36) },
  hollow: { n: 'The Hollow', lv: 29, pool: ['hgazer', 'hguard'], cave: ['hgazer', 'hguard'], ruin: ['hguard', 'hgazer', 'priest', 'char'], bg: 'throne', cr: R(285, .25, .34), rr: R(285, .22, .4) }
};
const TOWNS = [
  { id: 'hearth', n: 'Hearthwick', x: .40, y: .56, r: 'vale', tier: 1, art: 't_vale', elder: 'Elder Maud' }, { id: 'salt', n: 'Saltmere', x: .20, y: .44, r: 'vale', tier: 2, art: 't_vale', elder: 'Harbourmaster Finn' }, { id: 'high', n: 'Highgarde', x: .60, y: .44, r: 'vale', tier: 2, art: 't_city', elder: 'Steward Aldis' },
  { id: 'fen', n: 'Fenreach', x: .30, y: .81, r: 'mire', tier: 3, art: 't_mire', elder: 'Reedmother Una' }, { id: 'sun', n: 'Sunder Oasis', x: .74, y: .77, r: 'dune', tier: 4, art: 't_dune', elder: 'Caravaneer Idris' }, { id: 'frost', n: 'Frosthollow', x: .44, y: .16, r: 'frost', tier: 5, art: 't_frost', elder: 'Jarl Signe' }, { id: 'cind', n: 'Cinderwatch', x: .81, y: .27, r: 'ash', tier: 6, art: 't_ash', elder: 'Captain Roake' },
  { id: 'lantern', n: 'The Lantern School', x: .655, y: .262, r: 'vale', tier: 3, art: 't_lantern', elder: 'Professor Thrupp', isle: 1 }]; // isle: put in after everything else, on an island in a lake
const D = (id, n, k, r, lv, boss, art, pal, sk, q, o = {}) => ({ id, n, k, r, lv, boss, art, pal, sk, q, ...o });
const DUN = [
  D('moss', 'Mossmouth Cave', 'c', 'vale', 1, 'Old Greymane', 'wolf', [[220, .1, .5], [220, .12, .7]], ['bite', 'howl'], 'Old Greymane, a wolf the size of a pony, has been taking sheep. It dens in Mossmouth Cave.', { fl: 1, rw: 'greyfang', near: 'hearth', dist: [7, 14] }),
  D('weep', 'Weeping Barrow', 'r', 'vale', 3, 'Barrow Warden', 'armor', [[220, .14, .46], [44, .7, .46]], ['cleave', 'shieldx'], '', { fl: 2, rw: 'wardenblade', near: 'hearth', dist: [12, 22], main: 1, wk: 'bolt' }),
  D('candle', 'Candlewick Mine', 'c', 'vale', 3, 'Widow Tallow', 'spider', [[42, .4, .6], [355, .7, .5]], ['spit', 'web', 'bite'], 'Our miners broke into a nest in Candlewick Mine. Something they call Widow Tallow is in there.', { fl: 2, rw: 'copper', near: 'hearth', dist: [12, 24] }),
  D('tower', 'Fallen Watchtower', 'r', 'vale', 4, 'Chief Gristle', 'goblin', [[70, .5, .4], [355, .6, .4]], ['quakex', 'howl'], 'Gribbles hold the Fallen Watchtower and rob every cart. Their chief is called Gristle.', { fl: 2, rw: 'boots', near: 'salt', dist: [8, 20] }),
  D('grotto', 'Saltwhisper Grotto', 'c', 'vale', 5, 'The Brine Mother', 'slime', [[200, .65, .45], [320, .8, .6]], ['icex', 'spit'], 'The tide in Saltwhisper Grotto has started to walk. Fishermen call it the Brine Mother.', { fl: 2, rw: 'moon', near: 'salt', dist: [8, 22] }),
  D('bell', 'The Bell Crypt', 'r', 'vale', 6, 'The Last Ringer', 'ghost', [[240, .3, .72], [262, .4, .3]], ['drainx', 'bolt1', 'gaze'], 'A bell tolls each night from the Bell Crypt, and by morning somebody is gone. Silence it.', { fl: 2, rw: 'ringerstaff', near: 'high', dist: [8, 20], u: 1 }),
  D('oak', 'Hollowoak Den', 'c', 'vale', 6, 'Elder Rot', 'treant', [[30, .3, .3], [75, .45, .36]], ['quakex', 'spores'], 'The great oak has a sickness at its root. Go under Hollowoak and cut it out.', { fl: 2, rw: 'antivenom', near: 'high', dist: [8, 22] }),
  D('stone', 'Stonejaw Pass', 'c', 'vale', 7, 'Stonejaw', 'golem', [[30, .16, .46], [40, .9, .6]], ['quakex', 'shieldx'], 'The hill itself has begun eating travellers at Stonejaw Pass.', { fl: 2, rw: 'gaunt', near: 'high', dist: [12, 28], wk: 'ice' }),
  D('leech', 'Leechlight Cavern', 'c', 'mire', 8, 'Grandfather Leech', 'worm', [[345, .45, .38], [10, .4, .4]], ['bite', 'drainx'], 'Pale lights lure folk into Leechlight Cavern. Grandfather Leech has grown fat on them.', { fl: 2, rw: 'leech', near: 'fen', dist: [7, 20] }),
  D('chapel', 'Sunken Chapel', 'r', 'mire', 9, 'Abbot Murk', 'priest', [[160, .3, .3], [90, .8, .5]], ['bolt1', 'mendx', 'spores'], 'Hymns rise from the Sunken Chapel. The abbot drowned forty years ago.', { fl: 2, rw: 'harp3', near: 'fen', dist: [7, 22] }),
  D('toad', 'Toadstool Warren', 'c', 'mire', 9, 'The Dreaming Cap', 'mushroom', [[295, .5, .44], [60, .8, .6]], ['spores', 'spit', 'quakex'], 'The spores from Toadstool Warren give our children one shared dream. End it.', { fl: 2, rw: 'heart', near: 'fen', dist: [8, 24], wk: 'fire' }),
  D('drown', 'Barrow of the Drowned King', 'r', 'mire', 10, 'The Drowned King', 'king', [[178, .5, .4], [205, .5, .24]], ['icex', 'cleave', 'gaze'], '', { fl: 3, rw: 'drownedharp', near: 'fen', dist: [10, 26], main: 1, crown: 1, u: 1, wk: 'holy' }),
  D('gallow', 'Gallows Ruin', 'r', 'mire', 11, 'The Hangman', 'skeleton', [[60, .2, .66], [280, .4, .24]], ['cleave', 'drainx', 'web'], 'The Hangman of Gallows Ruin still keeps his list. My name is on it.', { fl: 2, rw: 'spear4', near: 'fen', dist: [10, 30], u: 1, wk: 'holy' }),
  D('cradle', 'Scorpion\'s Cradle', 'c', 'dune', 13, 'Mother Sting', 'scorpion', [[350, .55, .38], [48, .9, .5]], ['spit', 'bite', 'quakex'], 'Mother Sting broods in Scorpion\'s Cradle. If her eggs hatch, the oasis is finished.', { fl: 2, rw: 'glassbow', near: 'sun', dist: [7, 20], wk: 'ice' }),
  D('cistern', 'The Dry Cistern', 'r', 'dune', 14, 'The Thirst', 'ghost', [[28, .7, .56], [10, .6, .3]], ['firex', 'drainx'], 'Our water vanished in one night. Something in the Dry Cistern drank it all.', { fl: 2, rw: 'emberc', near: 'sun', dist: [7, 22], wk: 'ice' }),
  D('sing', 'The Singing Caves', 'c', 'dune', 14, 'The Choirmaster', 'worm', [[44, .5, .6], [350, .4, .4]], ['boltx', 'bite', 'quakex'], 'The wind in the Singing Caves has learned words. The words are the names of caravans we lost.', { fl: 2, rw: 'robe4', near: 'sun', dist: [8, 24], wk: 'ice' }),
  D('glass', 'Barrow of the Glass King', 'r', 'dune', 15, 'The Glass King', 'king', [[40, .8, .58], [14, .6, .34]], ['firex', 'cleave', 'boltx'], '', { fl: 3, rw: 'sunspear', near: 'sun', dist: [10, 26], main: 1, crown: 1, u: 1, wk: 'ice' }),
  D('suns', 'Vault of Nine Suns', 'r', 'dune', 16, 'The Ninth Sun', 'gazer', [[38, .8, .5], [8, .9, .5]], ['firex', 'gaze', 'bolt1'], 'Eight of the suns in the Vault are painted. The ninth one looks back at you.', { fl: 2, rw: 'rod5', near: 'sun', dist: [10, 30], wk: 'ice' }),
  D('icew', 'Icewife\'s Hollow', 'c', 'frost', 18, 'The Icewife', 'crystal', [[200, .5, .7], [330, .8, .65]], ['icex', 'gaze', 'shieldx'], 'Every winter a hunter follows a woman into Icewife\'s Hollow. Every spring we find him smiling.', { fl: 2, rw: 'frostc', near: 'frost', dist: [7, 20], wk: 'fire' }),
  D('howl', 'The Howling Den', 'c', 'frost', 19, 'Fenmother', 'wolf', [[215, .3, .36], [205, .3, .8]], ['bite', 'howl', 'icex'], 'The wolves have a queen now. Fenmother rules from the Howling Den.', { fl: 2, rw: 'dagger5', near: 'frost', dist: [7, 22], wk: 'fire' }),
  D('abbey', 'Frostbound Abbey', 'r', 'frost', 20, 'Sister Silence', 'priest', [[210, .25, .8], [195, .8, .6]], ['icex', 'gaze', 'mendx', 'bolt1'], 'Sister Silence froze the whole abbey rather than let it burn. Let them rest.', { fl: 2, rw: 'staff5', near: 'frost', dist: [8, 24], u: 1, wk: 'fire' }),
  D('pale', 'Barrow of the Pale King', 'r', 'frost', 21, 'The Pale King', 'king', [[200, .4, .74], [225, .45, .36]], ['icex', 'cleave', 'drainx', 'shieldx'], '', { fl: 3, rw: 'palecrown', near: 'frost', dist: [10, 28], main: 1, crown: 1, u: 1, wk: 'fire' }),
  D('blue', 'The Blue Deep', 'c', 'frost', 21, 'Old Rimeback', 'golem', [[215, .45, .46], [170, .9, .6]], ['quakex', 'icex', 'shieldx'], 'The glacier moved a mile last night. Old Rimeback is walking in the Blue Deep.', { fl: 2, rw: 'heavy5', near: 'frost', dist: [10, 30], wk: 'fire' }),
  D('slag', 'The Slagworks', 'r', 'ash', 24, 'Foreman Slag', 'golem', [[8, .3, .28], [22, 1, .55]], ['quakex', 'firex'], 'The Slagworks lit its own furnaces. The Foreman has been dead a century.', { fl: 2, rw: 'gaunt', near: 'cind', dist: [7, 20], wk: 'ice' }),
  D('maw', 'The Drakesmaw', 'c', 'ash', 25, 'Scorn', 'drake', [[350, .6, .34], [24, .8, .46]], ['firex', 'bite', 'quakex'], 'Ruin nests in the Drakesmaw: the red drake Scorn. Half my watch is ash.', { fl: 2, rw: 'wyrmknuckle', near: 'cind', dist: [7, 22], wk: 'ice' }),
  D('obs', 'Obsidian Gut', 'c', 'ash', 26, 'The Black Choir', 'gazer', [[270, .2, .24], [14, 1, .55]], ['gaze', 'firex', 'bolt1'], 'Miners in the Obsidian Gut put out their own eyes. They said it was politer.', { fl: 2, rw: 'robe6', near: 'cind', dist: [8, 24], wk: 'holy' }),
  D('cking', 'Barrow of the Cinder King', 'r', 'ash', 27, 'The Cinder King', 'king', [[14, .9, .5], [345, .4, .22]], ['firex', 'cleave', 'quakex', 'boltx'], '', { fl: 3, rw: 'cinderking', near: 'cind', dist: [10, 28], main: 1, crown: 1, u: 1, wk: 'ice' }),
  D('smoke', 'Temple of Smoke', 'r', 'ash', 27, 'The Veiled Flame', 'ghost', [[18, .9, .54], [345, .5, .2]], ['firex', 'drainx', 'gaze'], 'They worship a fire in the Temple of Smoke. Lately it has been answering.', { fl: 2, rw: 'star', near: 'cind', dist: [8, 30], wk: 'ice' }),
  D('throne', 'The Hollow Throne', 'r', 'hollow', 30, 'The Hollow Star', 'star', [[285, .45, .36], [345, .9, .55]], ['starfall', 'gaze', 'drainx', 'boltx', 'quakex'], '', { fl: 3, rw: 'elixir', near: 'high', dist: [9, 26], main: 1, final: 1, wk: 'holy' })
];
const dun = id => DUN.find(d => d.id === id), townOf = id => TOWNS.find(t => t.id === id);
const CROWNS = ['drown', 'glass', 'pale', 'cking'];
const LINES = {
  vale: ['Hold Run to sprint. Wolves are fast, but you are faster on a full stomach.', 'Come at a monster from behind and you will get the first blow.', 'My gran says there are thirty barrows in the Mark. She only ever counted the ones that hum.', 'A job is more than a hat. Skills you learn in one can be carried into another.', 'Gribbles burn well. So do mushrooms. Bring a Magus.', 'Standing stones glow at dusk. Touch one and it teaches you something.'],
  mire: ['Mind the lights. Lights that wave back are not lanterns.', 'Poison lingers after a fight. Pack Remedies.', 'A crown in the wrong skull keeps a dead man busy.', 'The road floods every spring. So does everything else.'],
  dune: ['Ice is worth more than gold out here. Ask any scorpion.', 'The Glass King did not die of thirst. He died of being looked at.', 'Camp Kits work anywhere under the sky.', 'I walked north once. Too much weather.'],
  frost: ['Fire. Always fire.', 'You can hear the glacier think if you hold your breath.', 'The Pale King froze his own heart so it would keep.', 'Shields up when the shards start to glow.'],
  ash: ['Breathe through the scarf. No, the other scarf.', 'Drakes hate the cold. It is the only thing we agree on.', 'When all four crowns are broken, the Hollow Throne will open. Then we will find out who was right.', 'My captain says run. My captain is wise.']
};
