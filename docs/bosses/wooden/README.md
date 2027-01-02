# Boss 1: Woodclad (Mộc Giáp Võ Sĩ)

**Status:** in the game, `src/bosses/wooden/`. Numbers below are from its sheet in `src/combat/foes.ts` on 2027-01-02; the code is right if they differ.

**Idea:** the first boss teaches one thing, to watch the color of the flash and press guard as the blow lands.

![Woodclad standing, winding up each attack, and guarding](moves.webp)

**Story:** it is the rut, every day the same until you go stiff as wood. Its lines are in [story.md](../../story.md).

## Look

- A wooden samurai. Blue-black lacquer, red cords, gold edges, flat gold horns, a helmet closed over the whole face.
- Core in the chest and eyes glow gold; the armor cracks as its posture wears down.
- Hit sound: dry, hollow wood.

## Helmet

![Blueprint of Woodclad: front, back, left, right, and the helmet](blueprint.webp)

- One closed samurai helmet in place of a hat over a painted mask.
- A dark upper plate carries on from the helmet and holds the glowing eye slits.
- Nose and mouth are covered by one smooth red plate shaped like a shield, with a keel down the middle. A rolled gold band along its top edge rises at the nose and dips under each eye.
- An upright bar covers each cheek, and a dark band runs around the chin below the plate, with a gold seam between them.
- No sculpted nose or mouth, no whiskers, fangs, teeth or breathing slots: all tried and turned down.
- Flat gold horns from the sun on the brow, and a laced neck guard in three plates.
- The throat guard, three curved plates, lies on the chest and belongs to the body: fixed to the head it sank into the chest when the head turned.
- The blueprint paints the red cords of the belly and shoulders evenly all the way around. In the game they still run into red patches from some angles.
- Shapes: `src/bosses/wooden/head.bake.ts` (helmet) and `body.bake.ts` (the rest). The blueprint draws the same ones, so it cannot drift; `source/blueprint.ts` is the sheet and has its own paint. Redraw: `node docs/bosses/wooden/source/draw.mjs`.

## Avatar

<img src="avatar.webp" width="256" alt="Avatar of Woodclad">

Shown beside its health bar, in the list of wins, and as a picture the player can choose in the profile. `avatar.svg` is the original, drawn by `source/avatar.mjs`; the game uses a 256x256 copy, `src/data/face-wooden.webp`. The picture of the boss in the menu, `src/data/boss-wooden.jpg`, is taken from the real fight: take it again when the model changes. It has to read at 40 pixels inside a circle: big face, bright eyes, horns inside the circle.

## Attacks

| Attack | Type | Wind-up | Damage | Answer |
|---|---|---|---|---|
| Jab | Quick, blue | 0.52 s | 9 | Parry or guard |
| Hook | Heavy, red | 0.62 s | 14 | Perfect parry. Cannot be dodged |
| Slam | Heavy, red | 0.98 s | 24 | The same |
| Grab | Grab, yellow, gray screen | 0.80 s | 22 | Dodge |

It strings them together: jab, jab, hook; in phase 2 also three jabs and a slam, a delayed slam, and a jab followed by a grab. The first grab comes only after three parries, or as phase 2 opens.

## Phase 2

At half health it roars, moves 14% faster and uses the longer strings. It guards only twice; breaking a guard is taught by [boss 2](../guardian/README.md).

## Rewards and numbers

- Health 420. A good player needs about 55 seconds (`par` in `src/bosses/catalog.ts`).
- Gives nothing. Spirit Weaving comes from [boss 2](../guardian/README.md) now.
- Tutorial cards: the colors, parry, grab, when not to dodge, posture break and finisher.

## Still open

- What it gives. Planned: nothing until the Sword stance exists.
