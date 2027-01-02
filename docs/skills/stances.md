# Stances and their moves

**Read when:** you change or describe a move, or build a target that must react to one.
**Code:** `src/stances/`, how to write one: [stance.md](../code/stance.md). Timing, speed and reach are in each move's entry in `kinds`.

Every stance fills the same four buttons (see [controls.md](../rules/controls.md)). Blue dots mark quick moves, red dots heavy ones. Every finisher works with every stance; those that punch with gloves use bare fists in Bare Knuckle and Spirit Weaving.

| Stance (id) | What it is | How to get it for duels |
|---|---|---|
| **Boxing** (`boxing`) | Gloves, four punches. The default, always loaded | From the start |
| **Bare Knuckle** (`knuckle`) | ★ A look of Boxing: sculpted bare fists, a tight guard on both sides of the target. Same moves, power, sounds and keys | With Boxing |
| **Spirit Weaving** (`weaving`) | Bare hands form seals, spells fly from hand to target, each leaves its own mark | ★ Beating boss 2 |

In Mayhem all of them are open. The Sword stance is only planned: [plan.md](../plan.md#sword-stance-n4).

## Moves

Every hit of a stance is one scored `take` with `side`, and `react` when no finisher plays. `push` comes from the speed of the hand and the target's own motion. The last punch of any finisher is a Boxing `straight`.

| Slot | Move (`kind`) | Type | `effect` | Click zone | How a target should react |
|---|---|---|---|---|---|
| 1 | Straight (`straight`) | Quick | blunt | Middle | Head and chest back |
| 2 | Hook (`hook`) | Heavy | blunt | Both sides | Twist hard away from the hand, head turns |
| 3 | Uppercut (`upper`) | Heavy | blunt | | Chin up, lifted a little |
| 4 | Body (`body`) | Quick | blunt | Low | Fold over the hit, head down |
| 1 | Wind (`wind`) | Quick | slash | Middle | Small turn, chips off |
| 2 | Water (`water`) | Quick | slash | Both sides | Twist along the blade, drips |
| 3 | Fire (`fire`) | Heavy | burn | High | Knocked back and up, embers |
| 4 | Wire (`wire`) | Heavy | crush, pulls | Low | Yanked toward the player, arms pinned |

## The four spells

| Spell | Feel | Mark left (`mark`) |
|---|---|---|
| Wind | The fastest, can be fired in bursts | `slash`: three cuts; many of them tear the bag |
| Water | Sweeps sideways, spins the target more | `blade`: one wet cut, the stain dries by itself |
| Fire | The slowest, a big explosion that tosses the bag up. Fills the rage bar fastest | `burn`: scorch marks, embers that cool, holes |
| Wire | Threads wrap the target, then yank it toward the player | `coil`: three tight grooves |

Marks are shown only on the bag. They add up until it bursts, whatever the stance, and a new bag is clean. Elements of the spells do not count in a fight yet.
