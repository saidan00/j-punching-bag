# Boss 3: Fire Swordsman (Nộ Hỏa Kiếm Khách)

**Read when** you work on boss 3. What each move looks like, with pictures: [moves.md](moves.md).
**Code:** `src/bosses/swordsman/`, only the body of both phases so far. Look at it in the Test Lab (`npm run lab`, rows Phase, Side, Pose, View). It does not fight yet, and players cannot reach it.

**Approved by the project owner:** the look of both phases, the [arena](#arena), and the moves marked so in [moves.md](moves.md). The rest of the [attacks](#attacks), [feints](#feints) and [strings](#strings) is proposed.

**Idea:** it hides its face and pretends to be calm, but the edge of its hat is already on fire. Boss 1 teaches how to answer an attack, boss 2 which attack to use, this one **not to believe the first flash**.

**Story:** it is anger, and under the anger is the pressure from the fight before. The hat burns away at the line "Dưới cơn giận còn có thứ khác." ([story.md](../../story.md)).

## Look

![Blueprint: front, back, left and right, and phase 2](blueprint.webp)

![The body in the game, phase 1: four sides and four test poses](model.webp)

*The poses only check the joints, they are not attacks.*

- **Wide flat hat, thin body, long sword.** Nobody else has this outline. About 4.6 tall with the hat, close to boss 1.
- ★ **The rim hides the forehead and the very top of the eyes,** no more. A straw-colored cloth covers nose and mouth.
- **Fire, small and steady:** a bite out of the rim on its left, the two scarf ends, the foot of the skirt, a line along the cutting edge. Orange, never red, because red is a tell.
  - ★ On the skirt it is wild: thin curling tongues of uneven height, hooked tips, burned lumps at the foot.
  - ★ On hat and scarf the blueprint shows only a symbol. In the game it is a moving effect, and small (`SMALL`), leaning to the right of the screen in the breeze that carries the scarf (`WIND`).
- ★ **The clothes are visibly woven.** Threads get wider on a small screen (`uThread`), or they shimmer.
- **Hands:** sword in the right one, on the left of the screen; the left one is free for the grab. ★ The thumb is short and starts in the middle of the thumb side. ★ The blade lies along the hand, edge over the knuckles, back over the wrist.
- ★ **It stands with the sword across the body** (`STAND`), steeper on narrow screens so that the tip stays in view.
- ★ **The sword is old steel:** still bright, but blurred, scratched and nicked, never like new; its fittings are brown iron rubbed bare, the wrap is faded (`steel()`, `iron()`). Only the line of fire glows.
- ★ **The sheath** at its left hip curves down, edge up, as a katana is worn. Wood under flat dark paint, no metal, no shine, the ends bare wood. The cord sits close to its mouth and touches the sash. In the game it points a little further back than on the blueprint, to stay clear of the skirt (`sheathed`).
- On the back a flame badge and the knot of the sash.
- **On a wide screen the hem is below the edge** in a fight: of the skirt fire only sparks and light from below are seen.
- **Colors** are in `paint.ts`: plum coat, straw hat and cloth, steel, coal in the shade, orange fire; violet lightning in phase 2.

### Phase 2, at half health

![Blueprint of phase 2: front, back, left and right](blueprint-phase-2.webp)

![The body in the game, phase 2: four sides and four test poses](model-phase-2.webp)

- Hat and scarf burn away. Under them **a head of coal with hair of lightning**, and a coat torn open over a chest of bright cracks; the back splits along the spine. 4.89 tall with the hair.
- The face is a smooth plate with brighter eyes and one crack down the brow, a torn collar around the neck.
- The hair is a symbol in the drawing too, in the game a moving effect.
- Everything straw-colored is charred, everything orange turns violet. Sword, sheath and the shape of the skirt fire stay.
- Fire (fears Water) becomes Lightning (fears Wind). Arena and music change with it.

## Arena

![Phase 1: a field of reeds at dusk, the sun low on the right](arena.webp)

![Phase 2: the same field burned down under a storm](arena-phase-2.webp)

*★ Both pictures approved on 2027-01-03. Not built yet.*

An open field of reeds, dry and windy. Like the boss, it pretends to be calm.

- **Phase 1:** dusk in dull violet and rose, pale plumes leaning with `WIND`, low hills, seeds in the air. Far on the left one thin column of smoke: something already burns.
- **Phase 2:** black stalks, gray ash, a few small violet fires far off, storm clouds, no sun. A paler strip along the horizon keeps the outline of the boss clear.
- **The boss stands in a round clearing** of trodden earth, about 6.5 wide to each side, with no reeds in front of it.
- **Only the three tells may flash.** So no lightning strikes: the light crawls and swells slowly inside the clouds, weakest behind the raised blade.
- **The sun is rose, never yellow or orange,** off to the right, away from the tip of the sword. The sky is never bright orange, or the fire of the boss drowns in it.
- **Building it:** reeds as a few swaying layers of pictures, because thousands of thin lines are slow and shimmer. It must not look like the storm of boss 2: no rain, an open horizon. Yellow is the weakest tell here in phase 1, close to the plumes. Rules: [the arena](../../code/boss.md#the-arena).

## Attacks

**Nothing here is built, every number is a first value** (2027-01-02, blazing cleave 2027-01-03). Times in seconds. Blue: parry. Red: perfect parry. Yellow with a gray screen: dodge.

| Attack | Tell | Phase | Wind-up | Damage | Stamina |
|---|---|---|---|---|---|
| [Cross cut](moves.md#cross-cut-chém-ngang) | Blue | 1, 2 | 0.50 | 8 | 6 |
| [Return cut](moves.md#return-cut-chém-ngược) | Blue | 1, 2 | 0.34 | 8 | 6 |
| [X cut](moves.md#x-cut-chém-chữ-x) | ★ Blue, blue | 1, 2 | 0.60, then 0.22 | 7 each | 6 each |
| [Flying X](moves.md#x-cut-phase-2-chữ-x-bay), only after an X cut | ★ Red | 2 | 0.62 | 15 | 28 |
| [Thrust](moves.md#thrust-đâm) | ★ Yellow | 1, 2 | 0.80 | 16 | 0 |
| [Overhead chop](moves.md#overhead-chop-bổ-dọc) | Red | 1, 2 | 0.85 | 19 | 33 |
| [Draw cut](moves.md#draw-cut-rút-kiếm) | Red | 1, 2 | 1.0 to 1.9, new each time | 23 | 40 |
| [Blazing cleave](moves.md#blazing-cleave-bổ-lửa) | ★ Red | 1, 2 | 1.25 | 26 | 45 |
| [Rising cut](moves.md#blazing-cleave-phase-2-bổ-lửa-hai-nhát) (Chém hất), only after a blazing cleave | ★ Red | 2 | 0.50 | 18 | 30 |
| [Grab](moves.md#grab-tóm) | Yellow | 1, 2 | 0.80 | 20 | 0 |
| [Aftershock](moves.md#aftershock-dư-chấn) | Blue | 2 | 0.36 | 7 | 5 |
| [Heavy aftershock](moves.md#heavy-aftershock-dư-chấn-nặng) | Red | 2 | 0.62 | 15 | 28 |

- The sword is always its right arm, the grab its left. Only the blazing cleave has both hands on the hilt. Honest tells are as long as on boss 1 and 2.
- ★ **Every thrust is yellow.** So yellow comes from either arm, and it warns as long as a grab.
- ★ **The X cut asks for two fast presses.** The cuts land 0.32 apart (0.29 in phase 2), about as long as a dodge lasts (`dodge.evade`), so neither one dodge nor one press answers both. ★ A held guard blocks both.
- ★ **In phase 2 the X always comes at the player,** whatever they did with the cuts, on the beat of the heavy aftershock. A third press in the rhythm of the cuts is too early.
- ★ **The blazing cleave is the hardest blow and never lies.** Two hands on the hilt and a burning blade show it at once. In phase 2 the second red blow lands 0.60 after the first; guarding both costs 75 of 100 stamina.
- **The draw cut never lies, but nobody can count it.** It stands still and invites punches, and each one lowers a held guard (`punchDrops`).
- **The two aftershocks start alike, the red one lands later.** At 0.62 a press on the blue beat is too early and a second press only blocks; at 0.68 the second press would parry again.
- ★ **A grab that lands in phase 2** plays the [sword launch](moves.md#sword-launch-hất-kiếm).

## Feints

One attack with two flashes: first a lie, then the truth. It makes one blow, so it counts as one answer in the ranking.

| Feint | Lie | Truth | Lie comes before the blow | Phase |
|---|---|---|---|---|
| [Checked cut](moves.md#checked-cut-khựng-kiếm) | Blue | **Red** chop | 0.50 | 1, 2 |
| [Empty hand](moves.md#empty-hand-tay-không) | Red | **Yellow** grab | 0.65 | 1, 2 |
| [Dropped sword](moves.md#dropped-sword-rơi-kiếm) | Red | **Yellow** thrust | 0.65 | 2 |

- Both times are real time, like a tell, so a faster boss does not shorten them.
- **Why 0.50:** the second press comes less than `TUNING.spam` after the first, so it can only block. At 0.62 it parries again, below 0.45 the flashes run together.
- **Why 0.65:** yellow needs its own 0.42 of warning, after the lie is over.
- **The checked cut** halts and flashes red in the same moment. Then up in about 0.14, down in about 0.10, no pause at the top.

### Rules of a lie

1. **Yellow never lies** (★ [guideline](../../design.md#2-the-language-of-a-fight)). It may be the truth behind a lie, with its full warning.
2. **One lie per attack,** never two in a row in one string, never a third flash.
3. **The last flash is always true** and keeps its normal length.
4. **The fire on the blade tells the truth,** in phase 2 the lightning. Before an honest flash it goes out, about 0.3 earlier, with a short hiss. Before a lie it burns on. ★ It stays a thin line along the edge; small flames on the blade were turned down, so the hiss carries much of it. Only the blazing cleave burns with flames.
5. **Nobody explains rule 4.** The card says only that the last color counts.

### The price of falling for it

With today's rules a feint costs nothing. So one new rule: **a guard pressed against the lie costs stamina, 30 to start with.**

| The player | Checked cut | Empty hand, dropped sword |
|---|---|---|
| Waits, then answers the true flash | Perfect parry | Perfect dodge |
| Guards at the lie, then answers | Blocked: 63 stamina and 4 health gone | Dodged, 52 stamina gone |
| Taps guard at the lie and does no more | Hit | Hit |
| Dodges at the lie | Hit, red follows a dodge | Hit, the dodge is already over |

Falling for it once costs stamina, not a hit, as long as the player still answers. Twice in a row exhausts them.

## Strings

Numbers are wind-ups that differ from the table above. **Bold** is a feint.

### Phase 1: calm, it only pretends

| Name | String | For |
|---|---|---|
| `cut`, `chop`, `thrust`, `draw` | One attack | Honest |
| `pair` | Cross, return 0.32 | Only opens the fight |
| `rush` | Cross, return 0.38, cross 0.32, return 0.26 | Each sooner than the last |
| `close` | Cross, return 0.34, chop 0.62 | The honest twin of `trap` |
| `pierce` | Cross, return 0.34, thrust 0.70 | ★ Honest, but the hand has to change buttons ([picture](moves.md#cross-return-thrust)) |
| `x` | X cut | ★ Two fast parries |
| `blaze` | Blazing cleave | ★ The hardest blow |
| `checked` | **Checked cut** | First lie of the fight |
| `trap` | Cross, return 0.34, **checked cut** | Looks like `rush` until its third cut is pulled up |
| `empty` | **Empty hand** 0.90 | |

- First, in this order: `cut`, `pair`, `chop`, `checked`. Then at random: `blaze`, `x`, `pierce`, `rush`, `close`, `draw`, `checked`, `trap` twice, `empty`, `thrust` and the honest grab.
- **One in three is a lie:** with fewer the player can ignore them, with more the first flash means nothing.
- The first yellow attack is the honest grab, after three parries as on boss 1. `thrust`, `pierce` and `empty` join only after it.
- No guard in this phase: it is angry, it does not hide.

### Phase 2: the lightning under the anger

| Name | String | For |
|---|---|---|
| `echoes` | Cross, aftershock, return 0.40, aftershock | An even beat |
| `storm` | Cross, return 0.34, cross 0.30, aftershock 0.40 | The fastest long string |
| `surge` | Cross, return 0.34, cross 0.30, heavy aftershock | `storm` up to the last blow: watch, do not count |
| `thunder` | Chop, aftershock 0.42 | Red, then blue at once |
| `drawn` | Draw cut, aftershock 0.42 | |
| `x` | X cut, flying X | ★ Two fast parries, then wait for the red |
| `blaze` | Blazing cleave, rising cut | ★ Two perfect parries |
| `split` | **Checked cut**, aftershock 0.42 | |
| `drop` | **Dropped sword** 0.90 | The answer of `empty`, from the other arm |
| `snatch` | Cross, return 0.34, **empty hand** 0.90 | The hardest lie |
| `trap`, `empty`, `pierce` | As in phase 1 | The thrust no longer comes alone |

- All equally often, 10% faster (`speed.phase2`). Five of thirteen hold a lie. The first attack after the change is honest.
- **No aftershock lies.** It follows its cut whatever the player did with it, and a dodge does not clear it. The heavy one never follows a red cut, because two heavy blocks that close leave no way out. ★ Only the blazing cleave has two red blows; its long wind-up leaves time to get ready.
- **[Guard](moves.md#sword-guard-thế-thủ):** only twice, after 3 and 8 attacks, 1.4 long. A heavy hit opens it, two quick ones bring a return cut.

## Numbers

Health 560, phase 2 at half, quick hits at 0.8, rest after an opened guard 0.9, `par` 60. Measured on 2027-01-02 with a throwaway copy of the rules, before the blazing cleave, before there were [two difficulties](../../rules/combat.md#difficulty) (so all in Overpressure) and before phase 2 of boss 2, 200 fights each, the bots of [combat.md](../../rules/combat.md#how-hard-the-bosses-are):

| Player | Boss 1 | Boss 2 | Boss 3 |
|---|---|---|---|
| Right answers, never falls for a lie | 100%, 32 s | 100%, 54 s | 100%, 39 s |
| Right answers, falls for every lie | | | 98.5%, 44 s |
| Bad timing, never falls for a lie | 58% | 48% | 34.5% |
| Bad timing, falls for every lie | | | 20% |
| Only mashing or only blocking | 0% | 0% | 0% |

The blazing cleave hardly changed this when tried. Bots do not get confused, people do: how hard the lies and the two red blows are shows only in play.

## Watch out when building

**Colors and light**

- ★ **The fire belongs to the scene around it:** it takes on the light of a finisher and lights hat, scarf and shoulders in the dark. Anything new that burns uses `FIRELIGHT` in `paint.ts`, or it looks pasted on.
- **Orange lies between the red and the yellow tell.** The fire burns evenly and never flashes. Before a lie the blade keeps burning: check that red and blue still read beside it.
- **Straw is close to yellow.** Dull it while the screen is gray; only the hand or the blade that strikes keeps its color.
- **Violet is close to blue.** The path of an aftershock hangs in a dim violet and goes dark just before it flashes.
- **Dark body on a dark arena.** Light its outline.

**Poses**

- ★ **The wrist is locked:** the hand stays in line with the forearm and only rolls around it (`bladeAt()` in `body.ts`). To aim the blade, move the arm. ★ Two exceptions:
  - the grip of the thrust, with thumb and blade forward, 10 degrees up (`knuckles`), also used in the sword launch;
  - the rising cut, where both wrists bend along the blade, up to about 60 degrees, and hardly to the side (`loose` in `source/poses.ts`).
- The draw cut still bends the wrist in its drawing. The project owner will set it right once it exists in 3D.
- **Keep the eyes free** of sword, sleeves and fire in every new pose. `hatTip()` tilts the hat for each one; look at the eyes all the same. With stiff wrists a cross cut swings up past the hat: lead the arm so that the blade stays below the eyes.
- **The checked cut has little time.** If it does not read in motion, the red cut comes from the same side with the whole body behind it.
- **On an upright phone the level sword is cut off.** The cross cut and the checked cut need a pose of their own there.
- **The left hand is only a fist so far.** The grab needs it open, the blazing cleave closed on the hilt under the right hand (`both`).

**Rules and texts**

- **Thrust and grab are both `type: 'dodge'`,** but only the grab gets `grab: true`. So only the grab throws the player in phase 2 (`throws`), and the thrust just hurts. Neither gets `both`, each belongs to one arm.
- **Missing in the rules,** all to be switches in the sheet of a boss: a false tell inside an attack and its price, a wind-up drawn at random, strings that join only after the first grab. The honest first attack of phase 2 can go into `teach2`.
- **Words on the screen and tutorial clips** must know that the first flash was a lie, or they name the wrong button.

## Still open

- **The lies in Pure Leisure:** 0.50, 0.65 and the price were worked out with the windows of Overpressure. Measure them in both modes.
- **Approval** of the attacks, feints and pictures still marked as drafts in [moves.md](moves.md), above all the price of a lie
- **Pale flashes:** the project owner wants blue nearly white, red and yellow paler, as on the sheets. The game has one set for all bosses (`DU_TELL`): change it for everyone, or only here?
- **The empty hand in phase 2** ends in a grab: does it play the sword launch too?
- **Elements:** the fight must also be winnable with neutral hits, because what the player owns by then is [open](../../plan.md#still-open). Suggested: the card before the fight speaks only of feints, and switching stance is taught when phase 2 begins
- Poses for an upright phone, music and hit sounds, what it gives (Earth is suggested)

## Drawing it again

All from `source/`, needs Chrome. A folder at the end puts a draft there instead.

| Command | Draws |
|---|---|
| `node docs/bosses/swordsman/source/draw.mjs [names] [folder]` | Blueprints and sheets. Names joined by commas, `moves` for all moves but the checked cut, or `all` |
| `node docs/bosses/swordsman/source/arena.mjs` | The arena |
| `node docs/bosses/swordsman/source/film.mjs <folder>` | The sword launch as a film |
| `node tests/looks.mjs swordsman --docs` | The body in the game |

`poses.ts` holds the poses with the numbers of the game, `moves.ts` what is on each sheet, `figure.ts` how the player sees it, `colors.ts` the paint. When `STAND` or a shape changes, change `blueprint.ts` too. `body.bake.ts` has too many triangles for the game. The drawing engine is [shared/plate.ts](../shared/plate.ts), ready for the next bosses.
