# Finishers

**Read when:** you change or describe a finisher, or build a target that must react to one.
**Code:** `src/finishers/`, how to write one: [finisher.md](../code/finisher.md). What each costs in milliseconds: [performance.md](../code/performance.md#budget). General rules for a target: [boss.md](../code/boss.md#the-contract-of-a-target).

Each entry says what the player sees, what reaches the target and when, and how a target should react. Update it together with the move.

- Times are seconds on `fin.t`, the finisher's own clock, unless said otherwise.
- **Lead:** punches of the stance before `fin.t=0`, ordinary hits about .1 s apart.
- "Visible" notes come from looking at the screen in landscape.
- ★ Every finisher works with every stance, on the bag and on every boss. ★ Names are always English. Elements have nothing to do with them.

| Finisher (id) | Lead | Ends | `knockOut` | `endFinisher` | Playable after | Best example of |
|---|---|---|---|---|---|---|
| Straight Punch (`none`) | 10 | Shatters in place | .28 | 0 | 4.4 | The smallest possible finisher |
| Punch Seriously (`punch`) | 10 | Shatters far away | 4.8 | 7.6 | 9.4 | Cut-in shots, voice line, `struck()`, ray-marched sky, Doppler sound |
| Hyperblast (`kame`) | 10 | Shatters in place | 2.5 | 2.9 | 6.6 | A compact beam with two hands |
| Godspeed Barrage (`rush`) | 4 | Shatters in place | ≈ 2.0 | 1.7 | 5.5 | Many fists, the stance's own hands |
| Hollow Purple (`purple`) | 10 | Shatters in place | 3.9 | 4.3 | 8.0 | **The simplest complete finisher with bare hands**, swapping hand shapes |
| Blazing Cyclone (`blaze`) | 10 | Shatters in the air | 2.0 | 2.4 | 6.1 | Posing the stance's hands, lifting the target, camera sway |
| Thunder Spear (`spear`) | 10 | Stays whole with a hole | 3.7 | 4.0 | 8.3 | Baked hand, piercing, looping sound |
| Sixty-Four Strikes (`palms`) | 0 | Shatters far away | 7.4 | 8.5 | 10.5 | Two-handed choreography, moving camera, hit scheduling, brush text |
| Orbital Energy Sphere (`orbital`) | 10 | Shatters very far away | 5.5 | 8.6 | 10.2 | **The most complete one**: crush, launch, environment, particles, pre-rendered stereo sound, skip per phase. Over the budget |
| Aqua Serpent (`serpent`) | 0 | Vanishes far away | 11.2 | 14.5 | 15.0 | Hands that morph finger by finger, refracting liquid, a creature on a curve, water on the lens. Over the budget |
| Infernal Arrow (`inferno`) | 10 | Shatters in place | 4.8 | 9.5 | 11.1 | **The model for cost**: fire on moving limbs, fireball to smoke, cut-in with a 3D figure, camera that carries the hands |

**[measured]** with Boxing, sound off; "playable" counts from the button press. `punch` is about .7 s longer with its voice line (`LINE_LEN` 3.0 instead of 2.3). **Random** picks one of the ten moves with a scene, never the one just used.

## Straight Punch (`none`)

**Seen:** one wound-up punch, no scene. For players who dislike flashes.

- 0: the final punch winds up in slow motion; the finisher ends at once and holds nothing.
- The punch lands about .3 s later: `straight`, blunt, `final`, dent .19, middle of the chest (angle 0, y .30). `knockOut` follows in the same frame.

React: one huge blunt blow. Almost all of the reaction is the breaking itself.

## Punch Seriously (`punch`)

**Seen:** an anime close-up of the eyes cuts across, a fist rushes at the screen, then the punch sends the target to the horizon. A shockwave splits the sea of clouds and leaves a lane of clear sky; the target bursts at its end. The arm carries on with its momentum and sinks out of the frame. The text and line 「お前はもう死んでいる」 can be turned off, which makes it faster.
**Camera:** a small pitch up to follow the target, a recoil when the blast arrives.

| Time | What |
|---|---|
| 0 | final punch held in its wind-up |
| 0 to cut | eyes, then a fist rushing at the lens. The eye shot lasts 3.0 with the voice line, 2.3 with text only, .64 with no line; the fist shot .80 |
| contact | right after the cut (about 3.2 with text only): final punch calls `struck()`, `hold`, `bend(-.30)` |
| contact + .23 | `fly` every frame: straight away and slightly up, spinning backward fast, shrinking with distance |
| contact + 1.60 | `shards`, then `defeat({late:.55})` |
| contact + 4.40 | finisher ends |

Light: `sun` (sky).

React: the frozen .23 s sells it. Fold around the fist: torso over, head snaps forward, both arms thrown out. In flight the arms and legs trail toward the player. Visible: nothing during the cut-in, so do nothing there. After launch the body is soon a few pixels: only its silhouette matters.

## Hyperblast (`kame`)

**Seen:** both hands gather energy at the hip, then a beam into the target, with a shout timed to the text. No camera move, only pushes.

| Time | What |
|---|---|
| 0 to 1.72 | gathering beside the hip; no hits |
| 1.72 | beam fires |
| 1.77 to 2.52 | taps every .055: burn, around (0, .20), dent .13, push .16, driving back |
| 2.52 | final hit: burn at (0, .20), push 2.2. Shatters |
| 2.88 | finisher ends |

Light: `sun` and `lamp`, blue, from the ball. No hold.

React: sustained pressure, not separate blows. Lean back and stay there, shake fast, head thrown back, forearms crossing against the beam, feet giving ground. Visible: the hands and beam cover chest and belly; head, shoulders, arms and lower body show the reaction.

## Godspeed Barrage (`rush`)

**Seen:** dozens of fists pour down with a hit counter. No camera move, only pushes.

- 0 to 1.55: fists arrive at random spots (angle ±.95, y -.72 to .80), 20 to 46 a second, about 50 in all. Each is blunt, scored, with `side`, dent .10, push .13, back and inward from the side it came from.
- After the last: finisher ends and the final punch lands, as in `none`.
- No hold, no light.

React: one small jolt per hit, on the side it lands. Head left and right, shoulders one after the other, armor plates rattling, a slow lean back that builds. Cap the total so 50 hits never fling a limb. Visible: fists and arms cover the middle; head, shoulders and hips read best.

## Hollow Purple (`purple`)

**Seen:** two bare hands raise a blue orb 蒼 and a red orb 赫, swirl them into a purple orb 茈, and flick it away with one finger. A Japanese call in a machine-made voice. No camera move, only pushes.

| Time | What |
|---|---|
| 0 to 3.12 | two orbs, merged at 1.48, purple at 2.08, resting on the palm in front of the chest |
| 3.12 | flick |
| 3.24 to 3.90 | taps every .06: crush, around the middle, dent .12, push .15 |
| 3.90 | final hit: crush at (0, .05). Shatters |
| 4.32 | finisher ends |

Light: `sun` and `lamp`, blue and red, then purple. No hold.

React: before 3.12 the body may flinch from the light or brace (nothing is sent; only `lamp` shows it). Visible: from about 3.3 the orb covers the whole target, and it still does when it shatters. Spend nothing there.

## Blazing Cyclone (`blaze`)

**Seen:** a crouch, the right glove catches fire and swings up, sweeping the target into a spinning tornado of fire that explodes at the top.
**Camera:** vertical -.26 to +.42, sideways up to .16, roll up to about .11.

| Time | What |
|---|---|
| 0 | `hold` |
| .47 | uppercut: burn at (0, -.66), dent .19, push 1.5, mostly upward. Hit-stop |
| .47 to 1.95 | every frame `raise(y, 15)`, y from .10 to .72 (top at 1.71), and `still({swing:.90})` |
| .78 to 1.71 | taps every .11: burn, random spot (angle ±.4, y ±.5), push .12 |
| 1.95 | final hit: burn at (0, .20). Shatters where it was lifted |
| 2.40 | finisher ends |

Light: `sun` red, `lamp` on the burning glove.

React: the low hit folds the hips and throws head and arms down, then the whole body leaves the floor. Spinning: arms flung out, skirt and shoulder armor spread, legs trailing. A scorch or ember glow that grows. Visible: flame bands and the right glove cover much of the middle; the outline (arms, horns, skirt) carries the spin.

## Thunder Spear (`spear`)

**Seen:** a straight bare hand, five fingers together like a spearhead, blue lightning around the arm, shrieking like a thousand birds. It stabs clean through and slowly pulls out. The bag keeps a see-through hole with sand pouring out.
**Camera:** leans in up to .34, shifts left up to .17, a slight roll.

| Time | What |
|---|---|
| 0 to 1.64 | `still` on swing, angle, spin and twist: it settles |
| 1.64 | pierce at (0, .20), or at the height the target asks for (`pierceAt`), dent .11, push .42, straight back, with `mark:{kind:'hole', r:.25, dir:[0,0,-1]}`. Hit-stop |
| 1.64 to 3.41 | `wound({glow:1.4})` every frame |
| 1.64 to 3.66 | `still` on swing and spin only |
| 1.64 to 2.42 | shock taps every .07 at the hole: push .10, sideways jerks |
| 2.42 | `wound({leak:3.84})`, the hand starts pulling out in jerks |
| 2.42 to 3.66 | shock taps every .11: push .09, toward the player |
| 3.66 | `defeat({pierce:true})`: `slump()`, no shatter |
| 4.02 | finisher ends |

Light: `sun` and `lamp`, electric blue.

React: must not move while the hand is inside (1.64 to about 3.5). The drawn hand runs on a fixed line through the hole: **do not turn, bow or shift the torso off that axis**, or the arm cuts through the armor. Sell the shock with what is off the axis: head thrown back then twitching, fingers and arms stiff and trembling, shoulder armor chattering, sparks at the hole rim. The few small taps toward the player may drag it forward a little, along the axis only. After the hand leaves: the core goes dark, head drops, arms hang, body sinks, the hole stays visible. Visible: the hand and sleeve cover the lower middle; the hole is only fully seen after the pull.

## Sixty-Four Strikes (`palms`)

**Seen:** two bare hands take their stance, a teal eight-trigram array lights up on the floor (drums, clappers, bronze bells, wind). Then 64 strikes, left and right, faster and faster, palms and two-finger stabs mixed. Each lights one of the 64 hexagrams and one pressure point. The count and the call-outs (二掌 to 六十四掌) are written in brush strokes. The last is a straight palm push: a shockwave, the target snaps off and explodes in mid-air.
**Camera:** the largest move, raised to 1.02 and pitched .30 to show the floor, then back.
**Array:** its center is always right under the target (`PM.base`, centered on `target.foot`) and glides along when the flurry pushes the target back. Nobody is cut by the floor: for a target that reaches lower than the bag (`PM.deep`) the array lies lower and is larger, and the camera steps back far enough to show the feet on it before the flurry.
**Opening:** ★ the array opens completely, everything holds still for a short beat (half as long as first tried, which felt slow), and only then does the camera close in, slowly (`PM.OPEN`, `PM.NEAR`, `PM.FIRST`).

| Time | What |
|---|---|
| 0 | `hold` |
| .40 to 1.08 | the array opens, the camera has stepped back by .86 |
| 1.14 to 1.82 | the camera closes in |
| 1.77 to 5.62 | 63 hits, hands alternating, gaps shrinking from about .15 to .02. Blunt, scored, with `side`. Palm: dent .085 to .125. Finger: .045 to .065. Push falls from .37 to .17 (palm) and .24 to .11 (finger); strikes 2, 4, 8, 16 and 32 hit 1.5 times harder |
| until 6.33 | `still`: swing and spin, then angle too after 5.62 |
| 5.62 to 6.24 | energy drawn back into the right palm |
| 6.33 | 64th: blunt at (0, .10), dent .19, push 1.2, straight back, `bend(-.26)`. Hit-stop |
| 6.46 | `bend(null,-3)`, then `fly` every frame: up and far back, tumbling |
| 7.38 | `defeat()` in mid air |
| 8.43 | finisher ends |

Light: `sun` green from the floor, `lit` green.

React: the flurry is a build-up. Every hit jolts its own spot and side; the jolts must stay readable at 40 a second, so add a growing stagger: guard breaking open, head lolling, dents or cracks collecting. At 5.03 to 5.74, hang there, dazed. The 64th is the payoff: deep fold, limbs flung forward, then the tumble. Visible: hands and text cover the sides and middle; the head shows above.

## Orbital Energy Sphere (`orbital`)

**Seen:** the bare right hand gathers a fast-spinning blue sphere above the palm, dust is drawn in, a forest appears around the player. The hand thrusts it in: the target caves in, folds around the sphere, is ground down for over a second, then is hurled away while two walls of dust roll to the sides. It explodes blue-white in the distance.
**Camera:** fixed; `cam()` only removes the red tint of the background (`game.heat`).

| Time | What |
|---|---|
| 0 to 2.95 | `hold`, `still` on everything; late in the charge, `sway` from the sucking wind (not with reduced motion) |
| 2.95 | one hit: crush at (0, .12), dent 0, push 0; then `smooth()` |
| 2.95 to 5.49 | `crush()`: a deep round cave-in at the hit, folding, ripples, then twist. Grinding beats at +.30, +.56, +.78, +.95, +1.07 after contact |
| 2.95 to 4.10 | `fly` every frame (`flat`): pinned on the sphere, pushed back from .13 to .63, trembling |
| 4.10 | launched away, spinning, stretched along the flight |
| 5.49 | `shards`, `defeat({late:.60})` |
| 8.54 | finisher ends |

Light: `sun` forest daylight, `lamp` blue. Bag only: its own chain, no sand.

React: the crush is the move. All of it comes from `crush()`: **a target that ignores `crush()` does nothing at all** here, since push and dent are 0. A body with a head and arms adds: torso folding over the sphere, head down, arms and legs drawn toward the hit, then whipped out at 4.10. Visible: sphere, rings and hand cover the chest center; head, arms and lower body show. After about 4.4 the body is a dot.

## Aqua Serpent (`serpent`)

**Seen:** two bare hands form thirty seals of the zodiac in under three seconds while droplets gather over a night lake. Water is pulled from the lake, becomes a dragon, dives, and rises huge behind the target: a body as clear as the lake, scales flecked with foam, a mane of water. It roars, swoops overhead, waits a beat behind the player, then shoots through the target. Water covers the screen and falls like rain. Sound effects only, no music.
**Camera:** steps back twice (`aqBack` in `src/finishers/serpent/timing.bake.ts`): 3 when the dragon rises, 3 more while it flies past, so its last flight (`AD_RUN`) crosses the picture over the lake; rushes in at the stab. In portrait (`adTall()` 0 to 1) it also tilts up .18 while the dragon is behind the target (`aqTilt`). `aqHand` moves the hands along. Anything placed near the eye must use `view.cam[2]`, not 5.

| Time | What |
|---|---|
| 0 to 3.49 | thirty hand seals |
| 3.49 to 11.08 | water gathers, dives (5.84), the dragon rises (6.18), roars, passes overhead (9.32), returns (10.20). `still` throughout, a slow `sway`, no hits |
| 11.08 | one hit: crush at (0, .12), dent 0, push 0; `smooth()` |
| 11.08 to 11.68 | `crush()`, fading; `fly` every frame: short shove, then away, tumbling |
| 11.70 | shrunk to nothing: `shards(.0001)`, `defeat({late:.70})` |
| 14.96 | finisher ends |

Light: `sun` moonlight, `lamp` water blue. The lake covers the gym.

React: the long build-up is the only readable part: the body may look up, turn its head after the dragon, brace as it returns. Visible: the camera stands back while the dragon is up, so the target is small, and the dragon passes in front of it. From 11.08 water hides almost everything: give the impact only the cheap `crush()` and nothing more.

## Infernal Arrow (`inferno`)

**Seen:** the bare right hand forms a seal, fire coils around the forearm, the room sinks into darkness. The left hand reaches out with two fingers in a V; the right hand kindles a flame at its tips and draws it back like a bowstring, out of the frame. Fire gathers on the left hand into an arrowhead. Cut-in: a black silhouette draws a bow of fire, the string at the right cheek. Silence, then the string snaps free; the arrow flies to the far target and becomes a sea of fire, black smoke, falling embers. When the smoke clears, half a torn bag still hangs on the chain. Sound effects only, no music.
**Camera:** steps back 5 (`IA.BACK`) and down .75 while charging, so the arrow has room to fly; almost still during the flight; rushes in with the blast; holds until the smoke is gone and the torn bag is in plain view (`IA.CLR`), then returns. The K.O. waits for that (`IA.LATE` 2.15), so an event gives `game.slow` back early, because `koEnd` would only do it after `late`. `iaBack(t)` is added to `view.cam` in `cam()` **and** to every hand position. `rope:9`, or the end of the chain shows.

| Time | What |
|---|---|
| 0 to 4.83 | `hold`, `still` on everything; fire gathers on the hands |
| 3.25 to 4.15 | a silhouette cut-in covers the whole screen |
| 4.37 | arrow released |
| 4.83 | burn at (0, .22), dent .19, push 2.2, and `defeat({late:2.15})` in the same step |
| 9.54 | finisher ends |

Light: `sun` and `lamp` orange; only the fire lights the scene.

React: the body breaks on the hit, so there is no hit reaction to show, only the pieces. Before it, a body may brace or recoil from the fire between 4.15 and 4.83 (no call announces it). Visible: a flash and a fireball cover the target from 4.83.
