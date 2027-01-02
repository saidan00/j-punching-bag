# Boss 2: Thunder-armored Guardian (Lôi Giáp Vệ Binh)

**Status:** the whole design was approved by the project owner on 2027-01-02, with a blueprint for each phase. In the game since 2027-01-03, after boss 1. In the Test Lab (`npm run lab`, its name) the rows Phase, Side and Pose of Beaten hold it still. Its arena was approved on 2027-01-02. ★ The arena was not measured on an integrated graphics card, the project owner did not ask for it (2027-01-03).

**Idea:** its shield is a Đông Sơn bronze drum. Hit it quickly and the drum booms and throws you off; hit it hard and the shield swings open. Boss 1 teaches how to answer an attack, this one teaches **which attack to use**.

**Story:** it is pressure, closed armor outside and a storm inside. Its lines are in [story.md](../../story.md).

## Look

![Blueprint: front, back, left and right](blueprint.webp)

![The body in the game, phase 1: four sides and five test poses](model.webp)

*The body in the game. The poses are for checking the joints, they are not attacks.*

- **A hollow suit of armor with only a storm inside.** Violet light shows in every gap: visor, core, waist, elbows, and the vents on its back.
- Big and slow next to boss 1, with a feather crest in place of horns.
- **Shield in its right hand**, on the left of the screen. The left hand punches.
- **Drum pauldrons are small caps** on top of the shoulders, tilted up, outward and a little forward. They must never cover the upper arm.
- The back carries a bronze sun, two rows of thunder vents and a neck guard. The inside of the shield is a bronze cross to hold it by.
- **Six Lac birds fly around the shield**, heads counterclockwise and backs to the rim, as on the Ngọc Lũ drum: long tapering beak, round eye, crest close behind the head with a thin gap, a body that bends only as much as the ring it flies on, two short combed wings across the body, straight fan tail. No legs: the project owner had them taken out. One drawing serves every picture and the game: [lac-bird.svg](../../../src/data/lac-bird.svg). References: [drawing of the drum face](https://commons.wikimedia.org/wiki/File:Trống_đồng_Đông_Sơn.svg), [one bird](https://commons.wikimedia.org/wiki/File:Chim_Trong_Dong.PNG).

| Color | Used for |
|---|---|
| `#323856` blue-black steel | Body, helmet, skirt |
| `#485176` lighter steel | Chest plate, jaw |
| `#ba7e34` bronze | Shoulders, fists, belt, shield |
| `#e6b05c` bright bronze | Edges, crest, face of the shield |
| `#68441a` dark bronze | Grooves, middle plate of the skirt |
| `#469288` patina | Engraved lines |
| `#8c68ff` violet | Eyes, core, joints, cracks |

Hit sound: low and ringing, a full boom on the shield. Hits dent it and throw sparks. Music: mostly drums.

## Arena

A temple yard on a rainy night, `src/bosses/guardian/arena.ts` (sky, rain, mist, wet floor) and `arena-art.ts` beside it (the pictures). ★ Approved on 2027-01-02. Its cost is measured on an RTX 3060 only, and before the light was added: measure it on an integrated card before players get this boss.

- **From back to front:** storm clouds, a temple with two curved roofs and dragons on the ridge, stone lanterns, banners, two Đông Sơn drums with toads on the rim, and the face of a drum carved into the floor. ★ The boss stands exactly in its middle.
- **One plan of light for boss, hands and arena,** written down at `arenaSun` in `arena.ts`. Main light: the cold storm sky from high up. Behind the boss: a cold edge from the clouds, and a warm one on both flanks from the stone lanterns. Its core shines violet on the wet floor. The player's hands get the same lights through `handLight` in `body.ts`. ★ Their edges take on the color of skin and glove too, so the lamps look orange-red there, not amber: seen in the game and approved on 2027-01-02. Change the color of the sky or the lamps there too, or the boss looks cut out.
- **Phase 1 is steel blue and amber,** near the color of the armor but lighter, and the big drums are of the same bronze as the shield. **In phase 2 everything turns violet,** lamps included, and the temple goes darker and more purple than the armor.
- **No lightning.** Only the three tells may flash, so the thunder crawls inside the clouds and swells slowly.
- **The lamps are orange, never yellow:** yellow belongs to the grab.
- **Brighter air right behind the boss** keeps its outline clear. Lanterns and drums stand wide, so nothing bright is behind its fists. Upright phones show only the temple, the sky and the floor.

## Attacks

![Phase 1: wind-up and strike of every attack, and the shield guard](moves.webp)

![Phase 2: wind-up and strike of every attack, the throw, "come here", the drum guard, how it starts and ends](moves-phase-2.webp)

*★ Both sheets approved on 2027-01-02. They are drawn from the blueprint shapes with the camera of the game, the real ones in `poses.ts` and `poses-two.ts` in `src/bosses/guardian/` come from `source/moves.ts` and only step closer, so that the hand reaches the player.*

| Attack | Type | Phase | Answer |
|---|---|---|---|
| Straight punch (Đấm thẳng) | Quick, blue | 1, 2 | Parry |
| Shield sweep (Quét khiên) | Quick, blue | 1 | Parry |
| Shield ram (Húc khiên) | Heavy, red | 1 | Perfect parry. Comes alone, after a punch, and out of a guard nobody touches |
| Thunder hammer (Búa sấm) | Heavy, red, the longest wind-up | 1, 2 | The same |
| Grab (Vồ) | Grab, yellow, gray screen | 1, 2 | Dodge |
| Twin hammers (Song chùy) | Heavy, red, the hardest hit of the fight | 2 | Perfect parry |

## Shield

After every one or two strings it raises the shield. ★ Its rim covers the lower part of the chin, never the eyes:

| The player | What happens |
|---|---|
| Hits while it is going up | ★ Deflected, heavy hits too, and it counters with a shield sweep at once. Both rings are lit for as long as this lasts |
| Hits heavy after that | The shield swings open, its flank is exposed |
| Hits quickly | Bounces off, one ring of the drum lights up. At two rings it counters with a shield sweep |
| Does nothing | When the time is up it rams |

The shield cracks as health drops, so it needs no bar of its own. At zero it breaks into six pieces along the same cracks. Punches stop at the raised shield, and the drum booms with each one that bounces off.

## Phase 2, at half health

![Blueprint of phase 2: front, back, left and right](blueprint-phase-2.webp)

![The body in the game, phase 2: four sides and five test poses](model-phase-2.webp)

- The drum bursts in two and **the halves lock onto both fists** as gauntlets. The sky turns violet, the core brightens, thunder leaks from cracks in the chest, helmet and skirt, and the drums speed up.
- **Each half bends round the outside of a fist and is part of the arm armor:** no clamps or straps are shown (decided by the project owner). **It is as big as it was on the shield**, 1.28 tall (asked for by the project owner on 2027-01-02; it was 84% before), and **its middle sits on the middle of the fist** (also asked for by the project owner). In the guard pose they cover most of the pauldrons from the front; the owner has accepted that. The broken edge glows and faces inward. Seen from the front **the half covers the outer part of the fist** (asked for by the project owner).
- **Before a hit the fist and its half flash together** in the color of the attack (decided by the project owner): one hand for a one-handed attack, both for twin hammers and the grab.
- **The fists are held upright,** thumb side up and knuckles one above another (asked for by the project owner), not flat as in phase 1.
- Cracks also run across the back, through the bronze sun. The core grows, the middle of each pauldron lights up, the waist flares.
- It strikes with both hands. Quick hits in a string come **evenly, like a drum beat**, so a player who finds the rhythm can parry them all; the heavy hit at the end comes later than the beat. In the first round that rhythm is exactly the beat of the music (`SONG2` in `song.ts`).
- Right after the burst it shows a string of even hits, then the twin hammers, then guards (`teach2`).
- It guards less, only once or twice. ★ **It punches its fists together and the halves slam shut into one drum** in front of its chest. To close, each half slides a little along the forearm. The fists are hidden once it is shut, so show them meeting on the way.
- ★ **The drum guard deflects like the shield** (2027-01-02): every punch, heavy too, while it closes, with both rings lit. Then a heavy hit opens it. It has no shield to sweep with, so it counters with a quick punch, and when nobody opens it, twin hammers follow.
- ★ **In the grab the palms face each other,** in both phases.
- ★ **A grab that is not dodged, only in this phase:** its right hand lifts the player up and throws them far away, all seen from the player's own eyes. Four steps: caught, lifted, swung back, thrown. ★ It holds the player up in the air for a beat before the swing (2027-01-02).
- ★ **After the throw it does not follow.** It stays on its spot and beckons "come here" with its right hand, palm toward itself, fingers curling in. ★ **The player lies on the floor for a moment, just under a second, before it beckons, watches it,** and only then gets up and runs back (2027-01-02; the sheet still shows them getting up during it). So the boss never leaves the middle of the drum on the floor, the background stays the same, and finishers keep their aim.
- Around the throw: the color comes back as soon as the player is caught, because gray means "dodge now" and it is too late for that. It does not attack before the player is back. ★ **In flight the view only tilts,** from one side to the other, and never goes around (2027-01-02: a full turn was tried and turned down). With reduced motion there is no swing and no tilt.

**Finish:** the armor bursts apart, the halves with it, and the storm inside gets out as violet lightning (`storm.ts`). These two moments, the drum bursting and the end, are the only ones with lightning: nothing has to be read then. In phase 2 the halves stay on the forearms during a finisher, with the arms wide enough to leave the chest free.

## Avatar

<img src="avatar.webp" width="256" alt="Avatar of Thunder-armored Guardian">

Approved with the menu picture on 2027-01-03. `avatar.svg` is the original, drawn by `source/avatar.mjs`; the game uses a 256x256 copy, `src/data/face-guardian.webp`. The visor is taller than on the body, so it reads at 40 pixels. The menu picture, `src/data/boss-guardian.jpg`, is taken from the real fight in its guard pose: take it again when the model or the arena changes.

## Rewards and numbers

★ **No attack can be interrupted** (2027-01-02, for every boss).

- A good player needs about 60 seconds. Its health is in `FOES.guardian`: the 520 first planned lasted a bot only 35 seconds. Measured with both phases: [combat.md](../../rules/combat.md#how-hard-the-bosses-are).
- Choosing the right attack wins; only quick hits, or only heavy ones, should rarely win. Heavy ones cost stamina, which is what speaks for quick hits now that nothing can be interrupted. Quick ones alone now win 7% of the time, even with right answers; heavy ones run out of stamina.
- Two tutorial cards before the fight: quick punches bounce off, heavy ones open the guard once its rings are out (`src/bosses/guardian/clips.ts`).
- Gives the **Spirit Weaving** stance. Anyone who already got it from boss 1 keeps it. Planned: the **Lightning** element too, and element slots that open from here ([plan.md](../../plan.md#elements)).

## Watch out when building

- **Bronze is close to the yellow of a grab.** Dull the bronze while the screen is gray, so that only the two hands glow.
- **Dark body on a dark arena.** Light its outline.
- **The violet light on the halves must not mix with the tell.** While an attack is announced, the broken edge and the cracks of that half take the color of the tell too, so the whole hand is one color.
- **Halves near the head.** They are wide: in twin hammers and the grab, turn them outward so they cover neither the eyes nor the pauldrons.
- **Twin hammers can hide the eyes.** Keep the fists apart, beside the head. The halves reach further than the fists, so every blow of phase 2 ends further from the player and off the middle (`TWO` in `reach.ts`).
- **Open hands.** The grab, the throw and "come here" need an open hand and one with curled fingers; `source/body.bake.ts` draws both (`claw`, `curl`), the game bends its open one (`look.curl` in `body.ts`). In phase 1 the shield hangs on the forearm during the grab.
- **Height.** It is 3.87 tall on the blueprint and boss 1 is about 4.8. In the game the skirt is longer (`SKIRT` in `src/bosses/guardian/body.bake.ts`). ★ The whole body is only slightly enlarged (`SIZE` in `body.ts` beside it), so that its hem touches the floor boss 1 stands on. Any larger and it looks nearer than boss 1, any smaller and its head looks too little beside it.
- **Distance.** ★ It stands where boss 1 stands. Its chest is deeper, so the body steps back (`BACK` in `body.ts`) until both chests are equally far from the player. The shield still reaches closer than the fists of boss 1.
- **Upright phones.** Standing, the shield and the halves come closer (`CLOSE` in `body.ts`), but with arms wide or up they are cut off at the edge. Every attack has its own pose for narrow screens (`CLOSE` in `poses.ts` and `poses-two.ts`), and the sweep and the grab a tighter path (`reach.ts`).
- The pauldrons turn with the arms, as on boss 1. Check every wind-up for overlap.
- The shapes in `source/body.bake.ts` are only for drawing. The game has its own, with far fewer triangles; change both when a shape changes.

## Drawing it again

`node docs/bosses/guardian/source/draw.mjs` redraws all the pictures from `source/` (needs Chrome); add `blueprint`, `blueprint-phase-2`, `moves` or `moves-phase-2` for only one, and a folder to put a draft there. `figure.ts` draws the body for all four, `moves.ts` holds the pose of every attack. `node tests/looks.mjs guardian --docs` takes the pictures of the body in the game (`model.webp`, `model-phase-2.webp`) again.
