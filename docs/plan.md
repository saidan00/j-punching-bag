# Plan: what is not built yet

**Read when:** you start new content, or need to know whether something exists. **Nothing on this page is in the game.**

- When a part is built, move its rules to `docs/rules/`, `docs/skills/` or the boss's document, and delete it here. History is in git.
- ★ marks a decision of the project owner. *You:* marks a task only the owner can do. "First suggestion" means open.
- Every step must meet the [standards](#standards-for-every-step).

## Order

| Step | Needs first | Done when |
|---|---|---|
| [N5. Boss 2](#boss-2-n5) | | Beatable with heavy attacks, very hard with quick punches only. ★ Play-test: are the two bosses really different |
| [N3. Elements](#elements) | Together with boss 2 | Reordering or adding a fake element to the table needs no edit in any other code file |
| [N4. Sword stance](#sword-stance-n4) | Can run beside N5 | All four attack kinds on both sides, every finisher works from it |
| [N6. Boss 3](#boss-3-n6) | N3, N5 | The last fight forces the use of both stances |
| [D. Difficulty modes](#difficulty-modes-d) | ★ Starts when the owner says so | Right answers win in both modes, mashing loses in both, Pure Leisure is clearly more forgiving |
| [S. Story](#story-s) | Review of the lines | The lines are noticed but never in the way |
| [N7. Polish and release](#release-n7) | Everything | The standards hold on real devices |

★ First release: three bosses, three stances (Boxing, Spirit Weaving, Sword), on the web.

**Waiting for the owner's play-test** of things already built: are the counters and the dodge fun; two thumbs on a real phone, upright and sideways; a real controller.

## Boss 2 (N5)

Design: [docs/bosses/guardian/](bosses/guardian/README.md), ★ approved on 2027-01-02.

Phase 1 can be fought in the Test Lab (`src/bosses/guardian/`). Left to build:

- [ ] N5.3 Phase 2: the drum bursts, its move set, music. `phase2At` of its sheet is 0 until then
- [ ] N5.4 Tutorial card: a quick punch bounces off, a heavy one opens the guard once its rings are out.
- [ ] N5.5 Open it to players: avatar and picture for the boss map (★ the owner approves drawings), the arena measured on an integrated card, then move it from `src/lab/drafts.ts` to the catalog and `ROSTER`
- [ ] N3.2b With it: element slots that open, the boss's element and what it fears, ★ Spirit Weaving and Lightning as its reward (change `reward` of boss 1 in `src/bosses/catalog.ts` too)

## Boss 3 (N6)

Design: [docs/bosses/swordsman/](bosses/swordsman/README.md), body built, move set proposed and waiting for approval.

- [ ] N6.0 *You:* approve the move set and the pictures of the wind-ups. The checked cut, the X cut and the blazing cleave of both phases, and the sword launch are done
- [ ] N6.1 Honest attacks and strings of both phases, with a yellow attack that is no grab
- [ ] N6.2 Feints, their price in stamina, and a bot that falls for them
- [ ] N6.3 Phase 2 changes element, arena, music, and its grab plays the [sword launch](bosses/swordsman/moves.md#sword-launch-hất-kiếm)
- [ ] N6.4 Tutorial card: watch the last color; when the boss changes element, switch stance

## Still open

- **What boss 1 gives,** and which boss gives the Sword.
- **What Lightning is for.** It beats only Earth, which is not in the first release, and is neutral against boss 3 (Fire, then Lightning). Suggested: open Earth and give it to boss 3.
- **What boss 3 gives,** and where Fire, Wind and Water come from.

## Elements

The table and its tests exist (`src/combat/elements.ts`), but nothing in a fight uses them.

★ Ring: Water → Fire → Wind → Lightning → Earth → Water, each beats the next. ★ Earth is not in the first release, so Water is beaten by nothing yet and Lightning beats nothing yet. At most five elements, six at the very most. No cross table, no two elements at once, no exceptions.

- ★ **Stances have no element of their own:** the player attaches one before the fight, or none. Without one every hit is neutral. Spirit Weaving alone has an element per spell, in exchange for about 25% less damage. Suggested: Wire counts as Lightning.
- ★ **Elements are earned.** The player starts with none, boss 1 gives none, so boss 2 has to be beaten without a counter. Slots stay locked until the first one is owned, and always against boss 1.
- **Small factors** (`POWER`: 1.5 and 0.7, on damage and posture), so a wrong pick can still win with good parrying.
- **Hitting with the right element shows at once:** sparks change color, with their own text and sound, ★ without a flash.
- **Only the table knows the elements.** Other code asks `matchup(a, b)` and takes color, icon, sound and sparks from the table; the preparation screen and the hint about what a boss fears are generated from it; bosses, spells and rewards record only the `id`. Keep an `id` when replacing an element, or saves break. A test fails when a reward points to an element that is not open. A boss whose counter the player cannot have yet is allowed: boss 2 is meant to be like that.

Tasks left besides N3.2b:

- [ ] N3.4 Sparks, text and sound of the four elements
- [ ] N3.5 Elements of the four spells

## Sword stance (N4)

High damage and posture, harder to use. Quick: horizontal cut, diagonal cut, thrust. Heavy: vertical chop, charged cut. The guard deflects with the blade: a narrow parry window with a big reward (Boxing keeps the widest; today all stances guard alike). The next cut comes from the opposite side.

- [ ] N4.1 Sword model, hands that hold it, idle pose
- [ ] N4.2 Four attack kinds for both sides, slash paths, sound
- [ ] N4.3 Deflect with the blade
- [ ] N4.4 Sheathe the sword when a finisher needs bare hands

## Difficulty modes (D)

Two modes, chosen in Settings: **Pure Leisure**, where the parry and dodge windows are wider and parrying is easier, and **Overpressure**. ★ In Pure Leisure the player's punches also do more damage and heavy punches cost less stamina (2027-01-02; `punch.dmg` and `punch.st` in `TUNING`, how much is still to be tuned). Boss speed, health, damage and attack patterns stay the same, so both modes teach the same rhythm.

Window, from the earliest press before contact to the latest press after it, in milliseconds:

| | Overpressure (today's numbers) | Pure Leisure (first suggestion, to be tuned by playing) |
|---|---|---|
| Parry, quick attack | 170 + 55 = 225 | 220 + 80 = 300 |
| Perfect parry, quick attack | 85 + 55 = 140 | 120 + 80 = 200 |
| Perfect parry, heavy attack | 70 + 50 = 120 | 100 + 80 = 180 |
| Perfect dodge | 110 + 55 = 165 | 150 + 80 = 230 |
| Dodge | 300 + 55 = 355 | 300 + 80 = 380 |

**Today** the windows are constants mixed into `TUNING` in `src/combat/rules.ts`: `early`, `late`, `perfect`, `perfectAt`, `perfectHeavy`, `dodge.perfect`, `dodge.perfectAt`. Every boss shares them.

The refactor comes first and changes nothing for the player:

- The windows, the damage of a punch and the stamina of a heavy one move out of `TUNING` into one table with a row per mode. Another mode is another row.
- A fight is given its row when it starts and keeps it until it ends. The rules stay pure: they never read Settings themselves.
- The lesson on the tutorial cards, the test bots and the unit tests get their row the same way.

Limits for the numbers:

- The early side stays shorter than the tell (270), so a parry is always an answer to the flash and never a guess before it. It also stays under the 260 that counts as mashing (`spam`).
- The late side is also how long the game waits before a hit hurts. Much above 80 and every hit taken feels late.
- The 300 of the dodge is how long the body is out of the way, so it belongs to the movement and is the same in both modes.
- In the fastest string hits are about 240 apart, less than the widest window. One press must still answer only one hit.
- Mashing parry or dodge must lose in Pure Leisure too.

**Setting:** in the General tab, saved with the settings of the player, so it follows them to another device. A change during a fight counts from the next fight.

★ Decided on 2027-01-02:

- In the Vietnamese game the modes are called **Thư Thái** (Pure Leisure) and **Quá Tải** (Overpressure).
- A new player starts in Pure Leisure and can change it in Settings at any time.
- Existing players get Overpressure, so nothing changes under their hands.
- Both modes unlock the same bosses and rewards. Rank and best time are not kept apart; the result shows which mode the fight was won in.

Tasks:

- [ ] D1 Refactor: move the parry and dodge windows, `punch.dmg` and `punch.st` out of `TUNING` into a table with a row per mode, handed to a fight when it starts. Overpressure is today's numbers, nothing else changes; unit tests and `compare.mjs duel` show the same fight as before
- [ ] D3 Pure Leisure numbers, with unit tests for the limits in the plan, and the test bots run in both modes: right answers win, mashing loses
- [ ] D4 Choice in Settings, General tab, in both languages; saved and synced with the settings of the player (`PLAYER_OPTS`); counts from the next fight. New players start in Pure Leisure, existing players (a save from before this setting) get Overpressure; the result screen shows the mode
- [ ] D5 Guide text in the game, [combat.md](rules/combat.md), menu and controller tests
- [ ] D6 *You:* play-test, Pure Leisure is easier to parry in, yet still feels like the same fight

## Story (S)

The lines, when they appear and the rules for telling them: [story.md](story.md).

- [ ] S1 *You:* review the lines
- [ ] S3 Opening over the bag in the dark: once, about 6 seconds, one tap skips it
- [ ] S4 Lines of boss 2 and 3 into `LANG.story`, together with their fights *(needs N5, N6)*
- [ ] S5 End of chapter 1 after the result screen of boss 3 *(needs N6)*

## Release (N7)

- [ ] N7.1 Balance the difficulty of the three bosses, ranking thresholds
- [ ] N7.2 Test on real devices: Android, iPhone, Firefox, Safari, controller
- [ ] N7.3 Measure speed on an AMD card, loading on a slow network
- [ ] N7.4 Update the documents, merge into `main`

## After the first release

Suggested order: the Earth element with an Earth boss (fears Lightning) and a Water boss (fears Earth), an Android version with Capacitor, a PC version with Electron, a fourth stance (hammer or spear), daily challenges. No online play, shop or skill tree in the first release.

## Standards for every step

- **Speed:** the [budget](code/performance.md#budget).
- **No stutter at key moments:** all shaders of a fight are warmed up before it starts. Without it the first parry once froze for .4 s.
- **A parry is readable at a glance:** every attack has a tell and a warning sound, also with the sound off or reduced motion on.
- **Mayhem unchanged** unless the task is about it: compare the pictures.
- **Phones:** all buttons fit upright and sideways and never cover the tell.
- **Two layers of counters confuse newcomers,** so they come one at a time: boss 1 teaches answering an attack, boss 2 the attack types, only boss 3 needs elements.
