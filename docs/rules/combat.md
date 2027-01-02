# Rules of a fight

**Read when:** you change how a fight plays: attacks, parry, dodge, stamina, posture, hype, ranking, the boss's behavior.
**Code:** `src/combat/rules.ts` (numbers every fight shares, in `TUNING`), `src/combat/modes.ts` (numbers of each difficulty, one row each in `MODES`), `src/combat/foes.ts` (the numbers of each boss, one sheet each in `FOES`), `src/combat/score.ts` (numbers in `SCORE`), `src/combat/bots.ts`. How a boss shows all this: [boss.md](../code/boss.md#the-fight).

Everything here is in the game. What is only planned (elements) is in [plan.md](../plan.md). ★ marks a decision of the project owner: do not change it without asking. Numbers are named, not copied: look them up in `TUNING` and `MODES`, or in the boss's sheet for its health, attacks, combos, guard, grab and speed.

## The goal

Every tell has one right answer, and no single button can be mashed to survive. The reward for timing is always bigger than the reward for pressing the right button. Player and boss follow the same rules.

## Attack types

Every attack is `fast`, `heavy` or `dodge`. A player's move is heavy when its `KINDS` entry has `type:'heavy'`, quick otherwise.

| Boss attack | Tell | Parry | Guard | Dodge | Best answer |
|---|---|---|---|---|---|
| Quick | ★ blue | Yes, normal or perfect | Costs almost nothing | Works, but the next hit of a string lands | Parry |
| Heavy | ★ red, bigger, lower sound | Only a **perfect** one (`perfectHeavy`). A little off counts as a guard: `blocked` with `missed: 'early'` or `'late'` | Costs a lot of stamina | ★ **Never works**, the fist follows the player: `hit` with `chased` | Perfect parry |
| Dodge-only (`dodge`) | ★ yellow, "!", gray screen, comes earlier because the player has to change buttons | Never | Never: `hit` with `through` | The only answer | Dodge |

| The player hits | While the boss | Result |
|---|---|---|
| Any | is attacking | An ordinary hit. ★ **Nothing interrupts an attack,** on any boss (2027-01-02) |
| Any | is raising its guard (`guard.deflect`, only boss 2, ★ in both phases) | ★ **Deflected:** no damage, both hands thrown back, the counterattack at once |
| Heavy | is guarding | Opens the guard, posture rises |
| Quick | is guarding | Bounces off; after `guard.patience` of them it counterattacks |

★ **These three colors belong to attack types** on every boss, and nothing else flashes. An element shows in the body, the arena and the sparks.

**Why red cannot be dodged** (★ 2027-01-02): without it, a bot that dodged everything won every fight. Red and yellow are now opposites, blue takes both.

**Yellow is not a grab, it is "dodge, no guard helps"** (★ 2027-01-02). The type `dodge` says only how an attack is answered. That it catches the player is a mark of its own, `grab` in the sheet: only such an attack can [throw](#the-boss) the player, and `grab.after` holds back the first one. Both bosses in the game have yellow only on their grabs; the [thrust of boss 3](../bosses/swordsman/moves.md#thrust-đâm) will have it without the mark.

## The player's numbers

- **Health** (`my`).
- **Stamina** (`st`). Guarding, dodging and ★ heavy punches (`punch.st` of the [difficulty](#difficulty)) spend it, parries give some back at once. It comes back by itself (`regen.idle`, slower with the guard up), but not for `regen.pause` after a block, a dodge or a heavy punch. At zero the player is exhausted: stunned for a moment, hurt more, less hype. This is the player's only "posture break".
  **Why the pause** (★ 2027-01-02): the bar used to be full again before the next attack. Measured with bots, blocking every blue and red attack won 93% of the fights and never ran out; now about half, exhausted three times a fight. Good players notice nothing, because parries pay.
  **Why heavy punches cost stamina** (★ 2027-01-02): they come as fast as quick ones and hit harder, so hammering them was always the best play. Now it leaves nothing to guard and dodge with. Without enough stamina the punch does not come out and the bar shakes; it never exhausts the player by itself. While the boss's posture is broken they are free: that is the moment to let go.
- **Hype** is the rage bar of a fight. It rises with parries, dodges and hits, falls after a quiet moment, and drops when the player is hit or exhausted. It drives the layers of the music and how hot the boss glows; it decides nothing else. When the boss's health is gone it jumps to full, which lights up the finishers.

## Difficulty

★ Two modes, chosen in Settings (2027-01-02). In the Vietnamese game they are called **Thư Thái** and **Quá Tải**.

| Mode | `MODES` | What it is |
|---|---|---|
| **Pure Leisure** | `leisure` | Wider windows for parry, perfect parry and perfect dodge. ★ Punches do more damage and heavy ones cost less stamina |
| **Overpressure** | `overpressure` | The fight as it was before there were modes |

- **The boss is the same in both:** speed, health, damage, attacks. So both teach the same rhythm.
- ★ A new player starts in Pure Leisure (`FIRST_MODE`). Whoever played before the modes came keeps Overpressure (step 3 → 4 in `src/core/save.ts`).
- ★ Both unlock the same bosses and rewards. Rank and best time are not kept apart; the result shows the mode under the rank.
- **A round keeps the row it began with** (`mode` in the state of the fight). A change in Settings counts from the next one: Fight again, Try again, the next boss. The rules never read Settings, `fight.ts` hands the row in between two rounds.
- **Limits of the windows** are written in `src/combat/modes.ts` and tested in `modes.test.ts`: the early side stays shorter than the tell and than `spam`, the late side around .08, because the game waits that long before a hit hurts. How long a dodge is out of reach (`dodge.evade`) is the movement itself, so it is the same in both.
- **Why a punch is not stronger in Pure Leisure** (measured 2027-01-03): at 2.8 damage and 6 stamina, only mashing guard and punching the openings already beat boss 1 in 19% of the fights. Mashing has to lose in both modes. The owner has not tuned these numbers by playing yet.

Measured 2027-01-03 with the rules alone, 600 fights against boss 1 and 400 against boss 2:

| Player | Boss 1: Overpressure | Pure Leisure | Boss 2: Overpressure | Pure Leisure |
|---|---|---|---|---|
| Right answers | 100%, 32 s | 100%, 26 s | 100%, 54 s | 100%, 43 s |
| The same with bad timing | 58% | 93% | 19% | 66% |
| Right answers, quick punches only | 100% | 100% | 16% | 46% |
| Only mashing guard, hitting the openings | 0% | 6% | 0% | 0% |
| Only mashing punches, blocking or dodging | 0% | 0% | 0% | 0% |

## The rhythm of punches

★ **The goal: fighting feels satisfying, the player may hammer the buttons freely, but not too freely** (2027-01-02). Judge every change of the beat and of a boss's health by it: an opening is there to be hammered, and hammering through a whole fight still loses. In a fight there is one punch at a time, whichever hand throws it: `punch.beat.gap` is the time until the next one, ★ the same after quick and heavy punches. A press up to `beat.early` ahead is kept and comes out on the beat, an earlier one is lost. Guard, dodge and being hit drop a kept punch. The time is the scene's, so slow motion slows the beat too. Code: `src/stances/beat.ts`. The punching bag has no beat: there hammering is the point.

## Dodge

- The body slips aside and is out of reach for `dodge.evade`, then cannot guard for `dodge.recover`. So dodging the first hit of a string gets the player hit by the second.
- At the moment of contact it is a **perfect dodge**: slow motion, the boss stumbles and stays open longer, and the player can act at once.
- A dodge takes no posture from the boss.
- A punch lowers a held guard for `punchDrops`. Pressing guard again brings it up at once, mashing it does not (`spam`).

## The boss

- **Posture** fills with parries and hits, and drains when nothing happens. Full, it breaks: the boss is helpless for `stagger.time` and takes much more damage. Its bar runs out to show the time left.
- **Two phases.** At `phase2At` it roars, gets faster and uses longer strings (`pool2`). A boss may open the phase with what is new, in a fixed order (`teach2`), in every round.
- **The throw** (`throws`, only boss 2 in phase 2): an attack marked `grab` that lands ends the string and throws the player away. Until they are back the fight stands still for both: no punch, dodge or guard, no damage, no stamina back. A guard button held all that time works again on return. The boss waits `wait.thrown` longer before it attacks.
- **Gradual teaching.** Boss 1 grabs only after some parries or as phase 2 opens (`grab`), chains a grab after a quick punch only in phase 2, and guards only twice, in phase 2 (`guard.at`). Breaking a guard is taught by boss 2, feints by boss 3.
- **Boss 2 makes the player choose the attack.** It guards all through phase 1, after every one or two strings (`guard.every`). ★ **While the shield is still going up it deflects every punch** (2027-01-02), so hammering on blindly is punished and waiting a moment is rewarded; both rings of the drum are lit that long. After that a heavy hit opens it for the longest rest of the fight, two quick ones bring a counterattack (`guard.counter`), and doing nothing brings a heavy one (`guard.over`). In phase 2 it guards once or twice (`guard.at`) with the halves of the drum: the same rules, deflecting included, other answers (`guard.two`). Its armor takes the edge off quick hits everywhere (`quick`).

### How hard the bosses are

Everything here is Overpressure. Both modes side by side: [Difficulty](#difficulty).

**The table has boss 2 without its phase 2.** With it (2027-01-02, 300 to 400 fights each): right answers 100% in 54 s, the same with bad timing 19%, quick punches only 16%, never opens a guard 74%, hammering all the time 78%, only mashing, blocking or dodging 0%. So only bad timing suffers: its strings are longer, more hits come between two openings. No single attack is the reason, taking any one of them out, or the throw, changes nothing. ★ The owner keeps it this hard (2027-01-03).

★ **The owner played both and called the difficulty right** (2027-01-02); health and damage stay. Measured that day with the rules alone, 200 fights each, after the interrupt went away and the beat and the price of heavy punches came:

| Player | Boss 1 | Boss 2 |
|---|---|---|
| Right answers | 100%, 32 s | 100%, 54 s |
| The same with bad timing | 59% | 48% |
| Right answers, quick punches only | 100%, 40 s | 7% |
| Right answers, never opens a guard | 100% | 73% |
| Right answers, hammering punches all the time | 100% | 58%, deflected six times |
| Only mashing, only blocking or only dodging | 0 to 1% | 0% |

- With real buttons the right answers take 52 to 59 s and 68 to 104 s, which is where `par` comes from.
- **Bad timing costs more than before** because a quick punch used to stop a red attack for free. The price of heavy punches hardly matters for that, and less health only makes fights shorter. What helps is weaker red attacks: a fifth less damage and stamina gives 70% on boss 1 and 54% on boss 2. Not done: whoever wants it easier has [Pure Leisure](#difficulty).
- At zero health it waits for a finisher. ★ A finisher is used only then, and every finisher works with every stance on every boss.

## Words on the screen

One short line names the right button, so the player knows that the button was wrong and not the timing: a guarded grab says to dodge, a dodged red attack says to guard, a red attack blocked by a little says early or late.

## Tutorial cards

They open by themselves before the first fight against a boss, can be skipped, and do not come back on rematches. They can be replayed from the book button on the boss map and from the Guide on the opening screen. ★ Rules are taught before the fight, not as text during it.

| Boss 1 | Shows | Teaches |
|---|---|---|
| `tells` | The three colors | Blue and red: guard. Yellow: dodge |
| `parry` | Blue parried, red pressed too early, red pressed right | Press guard right at contact; red needs perfect timing |
| `grab` | Guarding fails, dodging works | Gray screen: dodge |
| `dodge` | A red attack follows the dodge; two quick hits, dodged and then parried | When not to dodge |
| `finish` | Posture breaks, then a finisher | Parries fill the yellow bar |

| Boss 2 | Shows | Teaches |
|---|---|---|
| `quick` | Two quick punches bounce off the shield, it strikes back | Quick punches do not open a guard, and do little to its armor |
| `rings` | A heavy punch while the rings are lit is thrown back; one after they went out opens the shield | Wait for the rings, then hit hard |

A boss has cards only for what the bosses before it did not teach. The book shows those of the newest boss the player has reached, the Guide has one button that lets the player pick any open one. ★ Skipping or finishing them leads back to the page they were opened from (2027-01-03).

Each card is a looping clip played by the real boss, one main sentence and one more. Button names match the device in use. With reduced motion it holds still on the key moment.

## How a fight is ranked

The numbers are `SCORE` in `src/combat/score.ts`. A win gives up to 100 points:

| Part | Points | How |
|---|---|---|
| Answers | 50 | The average over every boss attack that reached the player: perfect parry 1, parry 0.85, dodge 0.75 (perfect or not), block 0.35, hit 0. |
| Health | 30 | The share of health left |
| Time | 20 | Full up to the boss's `par` (`src/bosses/catalog.ts`), then falls evenly to nothing at three times `par` |

**S** from 90 points, **A** from 70, **B** from 45, **C** below that.

- ★ **Winning and ranking are two different things** (2027-01-02). A strong parrier may win without ever dodging, so the grab of boss 1 stays as weak as it is. The rank asks for clean play. Measured with bots, 400 fights each: parrying well and dodging grabs gets S in 75% of the fights, never dodging gets no S at all.
- ★ **No extra rule for perfect parries** (2027-01-02, offered and turned down). S needs only its points.
- Beating a boss unlocks the next one whatever the rank. Losing has no result screen.

## Changing a number

1. Change it in `TUNING`, in a row of `MODES`, in the boss's sheet in `FOES`, or in `SCORE`, never in a boss's visuals. A change in `TUNING` reaches every boss and both modes, one in `MODES` every boss.
2. `npm run test:unit`. `src/combat/bots.test.ts` plays many fights: right answers must win, mashing one button must lose, and right answers must be faster than only parrying.
3. Measure before and after with the bots: a good player, a sloppy one, one that only blocks, one that only dodges, in both modes (`play(bot, seed, foe, mode)`). Report the table.
4. `tests/duel-play.mjs` for the real buttons, and the texts that explain the rule: `lessons` and `guideBossList` in `src/core/lang.ts`.
