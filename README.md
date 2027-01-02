# Barrowmark

A 16-bit style open world RPG built from an eight-page paper design. Open `index.html` in a browser; there is no build step.

| Design page | Where it lives |
| --- | --- |
| Core concept, core loop | `js/game.js` (field, discovery, quests), `js/menus.js` (boards, rewards) |
| Controls and controller support | `js/core.js` |
| Story and world | `js/data.js` (places, text), `js/world.js` (map, towns, caves, ruins) |
| Art style | `js/art.js` (every sprite is drawn in code), `js/people.js` (people; `BODY` sets their proportions) |
| 2.5D view | `js/view3d.js` (3D world, light and shadow; uses three.js 0.147, bundled as `js/three.min.js`, and falls back to flat 2D without it) |
| Audio | `js/audio.js` (chip music and effects) |
| Job system, combat | `js/data.js` (jobs, skills, monsters), `js/battle.js` |

To tune the game, start with the tables in `js/data.js`. `PRICES` and `EARN` there scale what things cost and how much gold is earned.

Walking is free in every direction: controller stick, touch pad, or hold the mouse on the ground to walk towards it. Keyboard and d-pad give eight directions. Walls and entrances still use the 16-pixel tile grid.

Characters have eight views (`LOOKS` in `js/game.js`; drawn in `js/people.js`). In towns the other three party members follow the leader's path.

Any inn has a Change party screen (`partyMenu` in `js/menus.js`). `G.party` is who is travelling (at least one, first is the leader); `G.bench` is who is waiting. They earn no experience; `catchUp` in `js/battle.js` raises them to the level for the current part of the story (`storyLv`), and never lowers anyone.

Equipment is drawn on the characters (`heroSprite` and `carry` in `js/people.js`): weapon shape by type, metal by tier (`TIERC`), own colours for named weapons (`UNIQC`), and a detail for every charm.

Factions, oaths, the throne-door duel, endings and the journal are in `js/factions.js` (`FACT` holds all their text). Journal entries are derived from progress, not stored, so old saves get a full journal.
Books, treasure maps and the journal's library are in `js/books.js`: add an entry to `BOOKS` to put a new one in a town (say which building in `BOOKIN`) or on a dungeon floor, and to `TREASURE` for somewhere to dig.

Job trials (masters, unique job gear that scales with party level) are in the same file under `TRIAL` and `relic`.

A new game asks for a name (`nameEntry`) and starts with one person, a Freelancer. Bram, Sorrel and Odo wait in Hearthwick, Saltmere and Highgarde and can be recruited (`MATES`), all in `js/factions.js`. Look people up with `kid(c)`, not by their name, since the player chooses it. Foes are gentler for small parties (`FEWHP`, `FEWATK` in `js/battle.js`).

Companion stories, the play clock and the completion count are in `js/bonds.js`. Each of the three companions has three chapters in `BOND`; `need` lists what unlocks one (minutes together, nights rested, foes beaten, towns visited, books read). `G.play` counts everything except the title screen. `progress` lists what goes into the completion percentage and how much each part weighs.

The world takes about 20 minutes to cross on foot. It is laid out on a small chart (`CHART` in `js/world.js`, 200 squares a side), and each square is `MZ` paces across. `genWorld` makes the chart, the roads and the places; `fill` turns it into ground a block at a time around the party, from the same noise (`lay`). Change `MZ` to make the whole world longer or shorter. Maps are drawn from the chart, and everything else is in paces.

Every town stands in the world at full size, so you walk in and out without a break. `js/village.js` does this, and `OPENTOWN` says where the road meets each town's plan. The same file puts fenced fields round the towns, except in the desert and the snow (`FIELDS`, `CROPS`); fences are solid, with a gateway at each end, and crops and trees can be walked through. The Lantern School, on its island, has no fields.

An airship stands outside Hearthwick (`js/airship.js`). Walk into it to board; in the air nothing blocks it, and it can land on any open, level ground. `SHIPV` and `SHIPFAST` are its speeds.

The world map is a picture made from the ground itself. After changing the land, roads, towns or fields, run `node tools/bakemap.js` (it needs Playwright) to redraw `js/mapart.js`.

Signposts, camps, buried chests, shrines and cairns are in `js/wilds.js`. They are worked out from the position, so only the ones that have been used are saved (`G.finds`).

Creature sizes are in `SIZE` in `js/art.js`, as a multiple of a person's height. The field and battles both use them through `monScale`, so nothing changes size between the two.

Every building in town can be entered. Rooms are in `js/rooms.js`: `buildRoom` lays out each kind, `FURN` holds the furniture as lists of boxes that both views draw, and `HOMELINES` is what people at home say. Inside a room `F.mode` is still `town` and `F.map.room` is the door you came through.

Jobs are in `JOBS` in `js/data.js`. Each one except Freelancer needs two things: its book has been read by the party (`job` in `BOOKS`), and the person has the job levels in `req`. The five base jobs need Freelancer 10 and also a visit to Elder Maud, see `taught` in `js/menus.js`. Companions keep the job they arrive with. Job levels go up to 100 (`jpFor` is the curve), the five lessons of a job come at levels 1, 5, 10, 18 and 25 (`SKILL_AT`), and every level adds a quarter of a percent to health, attack and magic while in that job. Level 50 masters the job: a small bonus from `MASTERY` that the person keeps in every job. Level 100 is Epic Mastery and triples it (`EPIC`). The job screen lists only jobs that are open or named by a book that has been read (`job` in `BOOKS`), see `jobList` in `js/battle.js`.

Job masters are in `TRIAL`: ten in `js/factions.js` and the later twelve in `js/school.js`, which also builds the Lantern School, a small town on a lake island with its own map (`buildIsle`), where the Magus, Red Mage, Summoner, Time Mage and Starcaller masters teach. A master with `room` is indoors. Until somebody has earned or read about a job, its master will not say what they teach.

Elder Maud's second quest, "A Trade of Your Own" (`startLearn`, `learnLook` and `teach` in `js/menus.js`), asks the hero to reach Freelancer level 10 and pays with the four books marked `gift` in `BOOKS`, which are not on any shelf.

Books are kept on shelves indoors, on altars in churches and tombs, in bookcases in other ruins and in caves where people have set something up (`LIVED`), and in natural caves in chests (job books) or on tables (`ALTAR` in `js/books.js`). One that can be read glints until it has been read, unless it is in a chest.

## Android app

`android/build.sh` bundles the game into an offline app for Android phones and handhelds; its header lists what to install and how to run it. The signing key is kept out of this repository.

In towns, and on the world map until a creature is within `DRAW_AT` tiles (`sheathed` in `js/game.js`), weapons are put away (`sling` in `js/people.js`): across the back or at the belt. Staffs stay in hand.
