# Modes, screens, progression

**Read when:** you change what a screen is for, what unlocks what, or how the modes differ.
**Code:** `src/scenes/`, `src/ui/menu.ts`, `src/ui/loadout.ts`, `src/bosses/catalog.ts`, `src/bosses/progress.ts`. How screens are built: [ui.md](../code/ui.md).

Everything here is in the game unless it says *planned*. ★ marks a decision of the project owner.

## What the game is

★ A first-person, one-on-one fight against a boss. The first goal is the hype of hitting, parrying and finishing. The project is non-commercial.

| Mode | In Vietnamese | What |
|---|---|---|
| ★ **Duel** | Duel | A boss fight, started from the boss map |
| ★ **Mayhem**, `training` in the code | Xả stress | The punching bag, to let off steam. Every stance is open from the start |

★ Weapons are called **stances**. ★ Names of finishers are always English.

## Screens

```
Opening screen ─┬─ Duel ──── Boss map ── Preparation ── Tutorial cards ── Fight ── Results ─┐
                │               ▲                                          │ pause           │
                │               └──────────────────────────────────────────┴─────────────────┘
                ├─ Mayhem
                ├─ Skills (stances, finishers)
                └─ Profile, Guide, Settings
```

- **Opening screen:** a live 3D scene behind it.
- **Boss map:** name, best rank and reward of each boss. ★ A locked boss shows only a black outline, no name.
- **Preparation:** up to two stances, three finishers. Element slots show a lock (*planned*, see [plan.md](../plan.md#elements)).
  - Start is already selected, so going in with the same things is one press. Try again and Fight again skip this screen.
  - Slot 1 is in hand at the start. With one stance the switch button is hidden.
  - ★ The player is never told that a choice is wrong or weak.
- **Results:** rank with the [difficulty](combat.md#difficulty) under it, reward, again or back to the map. ★ After losing there are only two buttons: try again at once, or go back.
- **Pause** ★: Keep fighting, Fight again, Settings, Give up. Settings opens over it. It cannot change what was brought into the fight.
- **Guide** ★: only from the opening screen, never in Mayhem or a fight.

## Skills

One component, `#loadout`, on the Skills screen and on Preparation: what is picked in one shows in the other.

1. **Stance:** one card each with its quick and heavy moves behind a blue and a red dot. Two slots hold the stances for a duel. One not won yet says so and cannot go in.
2. **Finishers:** three slots, every finisher and Random below, and Preview, which plays on the bag and comes back.

★ Bare Knuckle is a look of Boxing, not a stance of its own: whoever owns only Boxing brings one stance. In Mayhem the quick stance menu stays (`Q` and the corner button).

## Settings

★ Small, in three tabs: General (language, sound, [difficulty](combat.md#difficulty)), Controls (keys, controller, button style, which buttons show, vibration), Display (shake, hit words, smooth edges). What you fight with is in Skills, the photo of the bag is a corner button in Mayhem. ★ No quality setting besides smooth edges.

## Progression

- Beating a boss unlocks the next one. A beaten boss can be fought again at any time.
- The first win may give a reward (`reward` in `src/bosses/catalog.ts`). ★ Boss 2 gives Spirit Weaving for duels, boss 1 nothing yet. Until 2027-01-03 boss 1 gave it: whoever earned it there keeps it (`gave` in `src/bosses/progress.ts`).
- Saved on the device first, and online for those who sign in: [cloud.md](../code/cloud.md).
