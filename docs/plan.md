# Plan: what is not built yet

**Read when:** you start new content, or need to know whether something exists. **Nothing on this page is in the game.**

- When a part is built, move its rules to `docs/rules/`, `docs/skills/` or the boss's document, and delete it here. History is in git.
- ★ marks a decision of the project owner. *You:* marks a task only the owner can do. "First suggestion" means open.
- Every step must meet the [standards](#standards-for-every-step).

## Order

| Step | Needs first | Done when |
|---|---|---|
| [N5. Boss 2](#boss-2-n5) | | ★ Play-test: are the two bosses really different |
| [N3. Elements](#elements) | ★ Later: put off on 2027-01-03, boss 2 went out without them. Before boss 3 | Reordering or adding a fake element to the table needs no edit in any other code file |
| [N4. Sword stance](#sword-stance-n4) | Can run beside N5 | All four attack kinds on both sides, every finisher works from it |
| [N6. Boss 3](#boss-3-n6) | N3 | The last fight forces the use of both stances |
| [S. Story](#story-s) | Review of the lines | The lines are noticed but never in the way |
| [N7. Polish and release](#release-n7) | Everything | The standards hold on real devices |

★ First release: three bosses, three stances (Boxing, Spirit Weaving, Sword), on the web.

**Waiting for the owner's play-test** of things already built: are the counters and the dodge fun; two thumbs on a real phone, upright and sideways; a real controller; [Pure Leisure](rules/combat.md#difficulty) is easier to parry in, yet still feels like the same fight (its numbers in `src/combat/modes.ts` are a first suggestion).

## Boss 2 (N5)

Design: [docs/bosses/guardian/](bosses/guardian/README.md), ★ approved on 2027-01-02.

Players can fight it, after boss 1. Left to do:

- [ ] N5.6 *You:* play-test: are the two bosses really different

## Boss 3 (N6)

Design: [docs/bosses/swordsman/](bosses/swordsman/README.md), body built, move set proposed and waiting for approval.

- [ ] N6.0 *You:* approve the move set and the pictures of the wind-ups. The checked cut, the X cut and the blazing cleave of both phases, and the sword launch are done
- [ ] N6.1 Honest attacks and strings of both phases, with a yellow attack that is no grab
- [ ] N6.2 Feints, their price in stamina, and a bot that falls for them
- [ ] N6.3 Phase 2 changes element, arena, music, and its grab plays the [sword launch](bosses/swordsman/moves.md#sword-launch-hất-kiếm)
- [ ] N6.4 Tutorial card: watch the last color; when the boss changes element, switch stance

## Still open

- **What boss 1 gives** now that Spirit Weaving comes from boss 2, and which boss gives the Sword.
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

- [ ] N3.2b Element slots that open, the element of boss 2 and what it fears, ★ Lightning as its reward. Whoever has beaten it before then gets Lightning too
- [ ] N3.4 Sparks, text and sound of the four elements
- [ ] N3.5 Elements of the four spells

## Sword stance (N4)

High damage and posture, harder to use. Quick: horizontal cut, diagonal cut, thrust. Heavy: vertical chop, charged cut. The guard deflects with the blade: a narrow parry window with a big reward (Boxing keeps the widest; today all stances guard alike). The next cut comes from the opposite side.

- [ ] N4.1 Sword model, hands that hold it, idle pose
- [ ] N4.2 Four attack kinds for both sides, slash paths, sound
- [ ] N4.3 Deflect with the blade
- [ ] N4.4 Sheathe the sword when a finisher needs bare hands

## Story (S)

The lines, when they appear and the rules for telling them: [story.md](story.md).

- [ ] S1 *You:* review the lines
- [ ] S3 Opening over the bag in the dark: once, about 6 seconds, one tap skips it
- [ ] S4 Lines of boss 3 into `LANG.story`, together with its fight *(needs N6)*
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
