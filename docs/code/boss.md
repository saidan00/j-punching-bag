# Code of a boss or another target

**Read when:** you add or change a boss, or anything a hit lands on.
**Before:** [core.md](core.md), the rules in [combat.md](../rules/combat.md), and the boss's design in [docs/bosses/](../bosses/README.md). Second by second, what each finisher does to a target: [finishers.md](../skills/finishers.md).
**Code:** `src/bosses/shared/duel/` is the fight of every boss, `src/bosses/guardian/` and `src/bosses/wooden/` are what two bosses bring to it; every member of `Target` is documented in `src/target/target.ts`.

| Path | Role |
|---|---|
| `src/combat/score.ts`, `src/bosses/progress.ts` | Pure, unit tested: rank of a fight; what is beaten, unlocked and rewarded |
| `src/bosses/shared/duel/` | **The fight, the same for every boss:** `types.ts` (`Fighter`: everything a boss brings, each member explained), `fight.ts` (feeds the rules, per-frame step, `fighter()` makes the scene and the `Target`), `show.ts` (everything seen and heard), `state.ts` (`duel`; `duel.who` is the boss in front), `guard.ts` (player's guarding hands), `lesson.ts` (plays the clips of the tutorial cards), `sound.ts`, `quad.ts` (flashes) |
| `src/bosses/shared/hurt/` | What finishers do to a body, see [below](#while-a-finisher-plays) |
| `src/bosses/wooden/` | Boss 1: `duel.ts` (its `Fighter`), `poses.ts` (where the body goes), `looks.ts` (the same poses held still for the Test Lab), `clips.ts` (tutorial cards), `hurt.ts` and `pierce.ts` (its numbers and its own layer for finishers), `body.ts` (skeleton and paint), `body.bake.ts` and `head.bake.ts` (shapes). The shader paints by position, so a shape and its paint move together, and the head is one mesh whose crevice shading also carries the part (`part * 2 + shading`) |
| `src/bosses/guardian/` | Boss 2, in `src/lab/drafts.ts` and not in the catalog: `guardian.ts` (its `Fighter`), `poses.ts` and `poses-two.ts` (phase 1 and 2), `reach.ts` (how its blows travel), `throw.ts` (the player thrown away), `storm.ts` (lightning as it bursts), `song.ts`, `looks.ts`, `hurt.ts`, `body.ts` (pose, blocks, `look`, the shield breaking), `paint.ts` (shader), `body.bake.ts` (shapes), `sound.bake.ts` (bronze and drum), `arena.ts` |
| `src/bosses/swordsman/` | Boss 3, **body only, no fight yet**: the same files as boss 2 (`swordsman.ts` is the scene and target), plus `fire.ts`: flames, lightning, sparks, smoke and glow that leave the body, all in one instanced draw. `FIRELIGHT` in `paint.ts` ties all its fire, painted or flying, to the light of a finisher (`sun()`): `inAir()` tints it, `flare()` makes it light the body more as the lamps go out; both are 1 in the gym. Cloth is laid out directly instead of carved. Also in `src/lab/drafts.ts` |
| `src/bosses/shared/` | For every boss: `rig.ts` (skeleton), `sway.ts` (never stands still), `crush.ts` (armor squeezed out of shape), `hole.ts` (run through), `recoil.ts` (jolts, pure math) |
| `src/combat/` | Pure rules, typed event queue and element table, with unit tests. `rules.ts` runs the duel, `foes.ts` holds the numbers of each boss; `bots.ts` plays it in the tests only; `elements.ts` is **not wired in yet** |

## The contract of a target

1. A hit is `strike(hit)`: `resolve` computes, then `take(e)` gets force, spot, effect and mark, in the same frame.
2. `react(e)` follows `take`, but not while `game.busy`. The whole finisher, lead punches included, is busy, so react from `take` there.
3. `tap:true` is one jolt of a series: it scores nothing. `push:0` means no force and no dent: the finisher uses `crush()` instead.
4. `hold(name)` lends the body: `still`, `sway`, `raise`, `bend`, `smooth`, `fly`, `wound`, `shards`, `release`. `none`, `rush`, `kame` and `purple` never take it.
5. `draw(F)` gets the finisher as `F`. The target reads `F.crush()` (squeeze) and `F.lamp()` (colored lamp). `F.sun()` reaches every shader by itself. `F.lit()` is light from below.
6. `shatter()` breaks it, `slump()` is called instead for a piercing kill (it returns how much lower the K.O. text must sit), then `leave()` and `renew()`. `renew` must end with `game.busy=false`.
7. `fin.t` is real seconds. Body physics and layers run on scene time, which slow motion and hit-stop slow down.
8. Pressing the button again skips ahead: hits and calls in between may never arrive. No reaction may depend on having seen them.
9. Finishers aim with `surface(ang,y)` and `target.body`, often every frame. Moving the torso moves the hands and effects with it. A finisher that draws a floor centers it on `foot`, the middle of the hem or soles. Every body has to give it, `npm run check` fails without: work it out from the numbers the body is drawn with, sideways and depth too, as `FOOT` in `src/bosses/guardian/body.ts` does.
10. Finishers and stances never know who is in front. React to `effect`, `push`, `spot`, `dir` and the hold calls, never to a name.

Fields of a hit: `spot` is `{ang, y}` (angle 0 faces the player, `y` from mid body), `dir` is the force direction (x right, y up, z toward the player), `dent` is depth, `push` is force, `side` is -1 left hand or 1 right hand (absent for energy).

### The hold on a posed body

The bag turns these calls into pendulum physics. A posed body only gets what its own code does with them: on the wooden boss the pendulum's angles and twist never show, `victim.ts` answers each call instead.

| Call | Bag | A body with a pose should |
|---|---|---|
| `still({swing,angle,spin,twist})` every frame, factors below 1 | damps the swing | settle, drop old jolts, stand firm |
| `sway(top, foot)` | small swing | lean or shudder with it |
| `raise(y, spin)` | lifts and spins | leave the floor, limbs trailing, turn around the vertical axis |
| `bend(z)`, `bend(null, v)` | folds around the hit | fold at the hit: torso over it, head and arms after |
| `smooth()` | removes all dents | remove its own dents |
| `fly({p,R,k,far}, flat)` every frame | leaves the chain | follow `p` and `R` exactly (`R` already includes the distance shrink) |
| `wound({glow, leak})` | glow and sand at the hole | glow at the hole mouth, leak something |
| `shards(k)` just before `defeat` | fragment size | use the same scale for its pieces |

A `pierce` kill has `late` .52, puts the text low so the hole stays visible, and leaves the body whole. A body that is flying when `defeat` runs (`body.flying`) must break where it is. The seconds of a kill are in [finisher.md](finisher.md#from-the-button-to-the-next-bag).

## How to react, by `effect`

| Effect | Used by | Default reaction |
|---|---|---|
| `blunt` | punches, rush, palms | move away along `dir` at `spot`; twist by `side`; dent. Also the fallback |
| `slash` | Wind, Water | less travel, more twist; cut mark; chips |
| `pierce` | Thunder Spear | hole along `mark.dir`, hold the axis still, stiffen |
| `burn` | Fire, kame, blaze, inferno | recoil, embers, scorch or glow; no dent needed |
| `freeze` | no move yet | stiffen, slow the springs, frost |
| `shock` | spear taps | fast small jitter, no travel, sparks |
| `crush` | Wire, purple, orbital, serpent | cave in or squeeze around `spot`; follow `crush()` when present; `push` may be 0 |

## The fight

- **Only `src/combat/rules.ts` decides.** `reduce(state, action, rng)` returns a new state and a list of events. `commit()` in `src/bosses/shared/duel/fight.ts` is the only place that replaces `duel.s`; `duel.hp`, `duel.state`... are read-only views of it.
- **The fight never asks which boss it is.** What differs is a member of `Fighter`: a pose, a stiffness, a sound, a path of the fist. Need something new? Add an optional member and let the other bosses leave it out.
- **`show.ts` only listens** (`beat-start`, `tell`, `swing`, `hit-resolved`, `posture-break`, ...). Add an effect there; never change the fight from there. Boss hits also travel as `hit-resolved`, with `by:'boss'`.
- **A dodge moves the camera, never the boss.** The boss keeps its place and its fist goes where the player stood. `duSway()` in `show.ts` moves `view.cam` aside and sets `view.sway`; `updateView()` then turns the eyes back to the boss, `render()` draws the hands with `view.handVP` so they travel with the body, and the background swings the other way. With a plain background, a boss that slides and a player who slides look the same without those three.
- **A red attack follows a dodge:** it resolves as `hit` with `chased`, and `duArm()` sends the fist after the player (`duel.lean`).
- **Graying the scene** is `setGray(0..1)` (`src/engine/webgl.ts`), a uniform in the background and lit shaders, not an extra pass. Only the wind-up of a yellow attack uses it. Output that must keep its color goes through `film()` instead of `tone()`. Bronze is close to the yellow of a grab, so `src/bosses/guardian/paint.ts` takes the color out of everything but the hands.
- **Tutorial cards.** They open by themselves before the first fight with a boss (save key `taught`). The target gives `lessons` (ids), `demo(id)` and `lesson`; the words are in `LANG` under `lessons.<boss>`; `src/bosses/shared/duel/lesson.ts` shows how to write a clip: real beats and what the player answers, or punches the player throws at the raised guard (`punch`, see `src/bosses/guardian/clips.ts`). While they are open `body.learning` is set, nothing counts, and the fight continues from where it was afterwards.
- **A tell may sit on something else than the fist:** `body.flash` says where it flashes, and the boss's shader colors what strikes (`duel.fist`, `duel.glow`), on the Guardian the whole shield.
- **Both arms at once:** `both` in the boss's sheet. Glow, flash, path and sparks then work on two fists (`bothArms()` in `rules.ts`). A grab with two hands needs it too, nothing adds it by itself.
- **A body that changes in phase 2:** `rage()` is called at the roar, just before the pose is taken. The Guardian flips `look.twoTo` there; its `pose`, `cue` and `song` are getters and its `reach` asks the same flag, so nothing else has to know. `burst` is the color of the moment, `fx()` draws what is see-through over boss and hands.
- **A ride for the player's eyes:** `ride` in `Fighter`, while the rules say `throw`. `cam(t)` gives eye, aim and tilt, `hands(t)` whether the player's hands are seen, `step()` moves the body. `duRide()` in `show.ts` turns it into `view`. Keep the eyes in front of the boss and do not look past the edge of the arena. With reduced motion: no swing, no tilt, an even glide.
- **The story:** four lines in `LANG.story` by the key of the boss. `src/scenes/story.ts` shows them on `round-start` and `phase-change`, the menu after the fight; nothing to do in the boss. Words and rules: [story.md](../story.md).
- **The ranking** (`src/combat/score.ts`) needs only the rules' events: `round-start` when the boss is in place, `hit-resolved` with `by:'boss'` for its attacks, `finish-ready` when its health is gone (`src/scenes/match.ts`). Without `round-start` nothing is counted and every win is an S.
- **Losing:** emit `lose`. The menu then offers Try again and Go back. Try again calls the target's `stuck()` every frame until the next `round-start`; a boss without `stuck` drops in anew.
- **After the K.O.** a fight started from the map goes to the results; one opened with `goTo()` drops in the next round, which is what the tests use.

## The arena

A target with `arena()` paints its own background over every pixel; without it the gym rays are drawn. `render()` sets up the depth and calls it behind the boss, also under finishers that leave part of the background visible. `src/bosses/guardian/arena.ts` is the example.

- List its shader in `progs`, build its pictures with `later`, and take the live camera (`view.axes` and the rest) so that it shifts when the player steps aside.
- It has to answer what the gym shader answers: `stage.dark`, `stage.blink`, `game.flash`, `game.wave`, `game.heat` and `uGray`.
- ★ **While a finisher plays (`game.heat`) an arena goes dark and keeps its own colors.** Only the gym turns red: red would wipe out the colors of the place, no longer fit the light on the boss, and is the color of a heavy attack.
- **Give it a `sun()` too,** the light of the arena in the form of a [finisher's](effects.md). Boss and hands are lit by it; a finisher's own light fades in over it. Without it they keep the white lamps of the gym and look pasted onto the picture.
- ★ **Every new arena lights the player's hands too,** in all three ways. Judge it on gloves and on bare hands, in every phase, with pictures before and after:
  1. **Bare skin follows the arena,** not only the gloves: `skin` in `sun()` is multiplied by `k`, and the default leaves skin almost in gym light. Aim for about 70% together. At 100% a strongly colored arena dyes the skin.
  2. **The lights in the picture catch the edges of the hands:** `handLight()` of the target (`HandLight` in `src/target/target.ts`) gives the sky behind, the lamps on both sides, and a light on the boss. Take the colors from the same place as the boss's own edges.
  3. **The hands go dark with the arena during a finisher:** `dim` in `handLight()`, tied to `game.heat`. A finisher with its own `sun()` fades all of `handLight()` out, `render()` does that.

  `handLight()` in `src/bosses/guardian/body.ts` is the example.
- ★ **It stays level when the player punches.** A punch pushes the camera aside and shakes it, but the small tilt (`game.lean` in `src/scenes/loop.ts`) is only for targets without an arena: on a roof line and a horizon one degree already shows. The tilt of a dodge, of a heavy shake and of a finisher stays.
- Put still scenery into pictures and keep the shader for what moves: one pass, no second layer over the screen.

## While a finisher plays

`game.busy` pauses its rules, its guard and `react`, so `src/bosses/shared/hurt/victim.ts` takes over: `makeVictim(body, own)` sends `take` and every call on the hold to layers, first one of the boss's own (a hole in wood bleeds splinters, a hole in hollow armor shows the storm), then `fling`, `crush`, `recoil`. Each runs every frame and may return a pose for the springs; the first one that does wins. They write plain data into the `wrecked` of that boss (`hurt/state.ts`), which its `body.ts` reads to draw. Blocks are placed by `uL` in the torso's frame and squeezed there, before `uB` puts the torso in the scene, so a dent runs across all blocks. A new finisher needs nothing for this as long as it goes through `strike` and `hold`; a new boss only gives its numbers (`src/bosses/guardian/hurt.ts` is the example). Timelines and advice per move: [finishers.md](../skills/finishers.md).

★ **A boss never stands like a statue while it lives.** It sways through a finisher as it does while waiting, and freezes where it is with the deciding blow (`'last-blow'`). `makeSway()` gives two waves to **add to whatever pose it is in**, so a beaten pose sways too. They run on real time, because nearly every finisher slows the scene to a third or less. `src/bosses/swordsman/swordsman.ts` is the example of a body that does not fight yet.

★ **Sway and reactions work together, on every boss:** it sways while it waits for the blow, a reaction takes the body over and the sway makes room, and comes back when the reaction is over; after the deciding blow only reactions are left. For a body with reactions of its own use `under()`, as `victim.ts` does: it lays the sway on the body itself, past the springs, so the reactions keep their timing. After the blow the body stays where it was hit, because a hand may be stuck in it.

| Layer in `src/bosses/shared/hurt/` | Purpose |
|---|---|
| `recoil.ts` | every hit jolts the body where it lands; `still` and `sway`. While hits keep coming it reels. Silent once the body is run through |
| `src/bosses/wooden/pierce.ts` | boss 1's own: the hole, the core going out, the body slumping; `wound` and `slump`. The torso stays on the axis while the hand is inside |
| `crush.ts` | squeezed by `crush()`, folded by `bend`; stays doubled over in flight |
| `fling.ts` | swept up, whirled or thrown, limbs trailing; `raise` and `fly` |

### What to reuse

| File | For |
|---|---|
| [src/bosses/shared/sway.ts](../../src/bosses/shared/sway.ts) | `makeSway(side, breath)`: the slow sway of a living body, stopped by `'last-blow'`. `step()` also returns the time step for the pose springs, which slow motion would make too lazy; `under()` is for a body with reactions of its own |
| [src/bosses/shared/rig.ts](../../src/bosses/shared/rig.ts) | `makeRig(bones)`: the skeleton of a body of rigid blocks with two arms. A pose is 14 numbers on springs, more can be added behind them; it places elbows, fists and shoulder armor, and throws the pieces when the body comes apart. `bodyVS(cloth, bend)` is its vertex shader with room for code that bends a part on itself, such as a skirt or a scarf (`src/bosses/swordsman/body.ts`); `BODY_VS` is the plain one |
| [src/bosses/shared/crush.ts](../../src/bosses/shared/crush.ts) | vertex shader code for a body of rigid blocks: with the finisher's `crush()` numbers the chest caves in and buckles, winds around the hit (`uSw`), and head and hips tip as solid pieces |
| [src/bosses/shared/hole.ts](../../src/bosses/shared/hole.ts) | fragment shader code that cuts a hole through a torso, burns its rim and shades its splintered wall. The lip is wood unless the boss paints its own (`holeBronze` in the Guardian's `paint.ts`); `holeMesh(sdf, hole)` builds the wall from the torso's distance function. `holeWall` guesses where the skins are from the wooden boss's shape: give another torso its own numbers |
| [src/bosses/shared/recoil.ts](../../src/bosses/shared/recoil.ts) | pure math: a hit (point, direction, push) becomes velocity for the pose springs, with a cap, and a pain level that fades in half a second |

## Adding a boss

1. Add a line to `src/bosses/catalog.ts`: `demo: packed({ id: 'demo' }, () => import('./demo/demo.ts'))`. The id is also the id of the boss's scene. Until the package is loaded, `goTo('demo')` fetches it and returns `'duLoading'`, the message to show.
2. Create the entry file from the template below. It calls `addScene` with the same id, which replaces that placeholder. **While it cannot fight yet,** put the line of step 1 in `src/lab/drafts.ts` instead: players download everything in the catalog.
3. Body: blocks with two arms build on `makeRig`, `src/bosses/guardian/body.ts` is the shortest example. Give the target `looks` (rows of named buttons: phase, side, pose) and look at the pictures of `node tests/looks.mjs <scene id>`, upright too. A shape that swings like the bag spreads `pendulum`; otherwise implement `body`, `surface`, `take`, `hold`, `shatter`, `leave`, `renew` and `pose` from `Target` (`src/target/target.ts`, every member is documented there). If finishers are only allowed once it is beaten (`noFinisher`), also write `beaten()`, so the Test Lab can skip the fight.
4. Fight: give it a sheet in `src/combat/foes.ts` (health, attacks, combos, guard). `fighter()` starts the fight with it and with the chosen [difficulty](../rules/combat.md#difficulty). A rule it needs that no boss has yet goes into `rules.ts` as a switch in the sheet, with unit tests, never as a question which boss this is. Then call `fighter({id, progs}, {...})` with its body, poses, paths and sounds (`Fighter` in `src/bosses/shared/duel/types.ts`); guard, parry, dodge, posture, phases and tutorial cards come with it. `src/bosses/guardian/guardian.ts` is the shortest example. Try it with the Fight button of the Test Lab.
5. React by the `effect` tag of the hit, never by the name of the attack. Use only `strike` events; finishers work without any change.
6. Put every shader program in `progs` of an object and let `ready()` of the scene return a message until `isReady(thatObject)`; `fighter()` does this by itself.
7. This folder is strictly typed. Run `npm run check`, then `tests/targets.mjs` and `tests/scene-leak.mjs` with `--who=<scene id>`. Then try every finisher on it: `npm run lab`, and `node tests/lab.mjs`.
8. Add it to `ROSTER` in the same file, in the order it unlocks: `{ key, scene, par, reward }` (`scene` is the id above, `par` the seconds a good player needs), its name and [mood](../story.md#where-the-lines-appear) to `bosses` in `LANG`, a 256x256 avatar to `FACE` in `src/bosses/faces.ts` (beside its health bar as `#duFace`, in the profile, and as a picture the player can choose), and a 480x300 picture to `PICTURE` in `src/ui/menu.ts`. A line without `scene` shows as a black shape and "coming soon". The name of a locked boss is never shown, not even in the note of the boss after it.

Order that works for the body: `body`, `surface`, `pose` (keep the chest near where the bag is: Infernal Arrow aims at a fixed point, (0, .22) at the bag's front); `resolve`, `draw`, `heat`; `react`; `take` while `game.busy`; `hold`, starting from `holdBag`, every call dead after `release`; then `shatter`, `slump`, `leave`, `renew`, which clears every hole, dent and pose.

In the dev page, `(await import('/src/late.ts')).goTo('demo')` opens yours; call it again once the package has loaded.

Working template, built and played on 2027-01-01: `src/bosses/demo/demo.ts`. It has a body, health and rounds, but does not attack:

```ts
import {gl} from '../../engine/webgl.ts';
import {pendulum,swingPose,weigh} from '../../target/bag.ts';
import {addScene} from '../../scenes/scene.ts';
import {game,setRage} from '../../scenes/game.ts';
import {steps} from '../../target/target.ts';
import type {Target} from '../../target/target.ts';
/* ───── Demo boss: a stack of balls that swings like the bag. Empty its health, then a finisher ends the round ───── */
const DB={on:false,hp:100,hot:0,t:0};
const dbTarget:Target={...pendulum,id:'demo',training:false,pose:swingPose,foot:[0,-.95,0], // training:false: hits do not fill the rage bar, this file does
  resolve(hit){hit=weigh(hit);return{...hit,result:'hit',damage:hit.final?0:6*hit.power,posture:0,kill:!!hit.final}}, // compute only
  react(e){DB.hp=Math.max(0,DB.hp-e.damage);DB.hot=e.effect==='burn'?1:.5;if(!DB.hp)setRage(100)}, // not called during a finisher
  landed(){DB.hp=100;setRage(0)}, // the next one is in place: new round
  heat:()=>DB.hot,
  draw(){}, // own shader: see duDraw in bosses/wooden/body.ts. This demo borrows the object shader below
  drawRig(o,F,ball){if(dbTarget.body.broken)return;gl.uniform1i(o.uKind,0);for(const[y,r]of[[-.55,.40],[.05,.36],[.62,.27]])ball(dbTarget.surface(0,y).map((v,i)=>i===2?v-.43:v),r)},
};
addScene({id:'demo',target:()=>dbTarget,dark:1,enter(){Object.assign(DB,{on:true,hp:100,hot:0,t:0})},exit(){DB.on=false}});
steps.push((dt,raw)=>{if(!DB.on||document.querySelector('dialog[open]'))return;DB.t+=dt;DB.hot*=Math.exp(-raw*6);if(!game.busy){/* attack patterns go here, see "The fight" */}});
```

A new opponent that swings like the bag starts from `{...pendulum, id, training, foot, pose:swingPose, resolve, draw, heat}`, as in the template; anything else implements `body`, `surface`, `take`, `hold`, `shatter`, `leave` and `renew` itself.

## Testing

`tests/targets.mjs` plays every finisher and stance move against a dummy that stands off-center, and every finisher against the wooden boss. Add a new boss to it. It checks that moves end and hits arrive, not that the reaction looks right: look at screenshots at the times in [finishers.md](../skills/finishers.md).
