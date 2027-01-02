# Code of menus, buttons and input

**Read when:** you change a menu, Settings, a button, keys, touch, the controller, the bars of a fight or a text.
**With:** what each button does in [controls.md](../rules/controls.md), screens in [game.md](../rules/game.md), looks in [design.md](../design.md#6-screens).
**Texts:** `LANG` in `src/core/lang.ts`, always both `vi` and `en`.

| Path | Role |
|---|---|
| `src/ui/profile.ts` | The profile screen: name, picture (one of the finisher pictures, no uploads), bosses beaten, longest combo. `profile.account()` redraws the account part |
| `src/ui/actions.ts` | `ACTIONS` (4 move slots, 3 finisher slots, guard, dodge, stance), `opts`, `binds` (keys), `padBinds` (controller) |
| `src/ui/device.ts` | The device used last, `label(id)` (what its button is called), `how()`, `handheld()`, `vibrate`, `rumble`, `buzz` |
| `src/ui/gamepad.ts`, `src/ui/pad-map.ts` | Controller: read once per frame, menus, rebinding; pure part with unit tests (names, which action a button means, D-pad movement) |
| `src/target/photo.ts`, `src/ui/input.ts` | Photo on the bag; buttons, keys, touch, settings toggles |
| `src/scenes/home.ts` | The live scene behind the menus: background only, no hands, the bag pulled up out of sight |
| `src/scenes/match.ts` | One boss fight from the map to the results: `startFight`, `retryFight`, `goHome`, `openLesson` (tutorial cards), counting, saving, and which stances go in (`bringing()`, `brought` in `stance.ts`) |
| `src/scenes/story.ts` | The four story lines of a boss: `storyLine(boss, when)` for the screens, `#duLine` during the fight. What to write: [story.md](../story.md) |
| `src/ui/menu.ts` | Opening screen, profile, Skill screen, boss map, preparation before a fight, results, the tutorial card panel, and the pause menu of a fight (`#pause`; Settings opens on top of it) |
| `src/scenes/preview.ts` | Preview of a finisher: to training, play it with the HUD away, back to the menu. Leaving early runs the rest fast behind a curtain (`body.quiet`) with the sound cut (`mute`) |
| `src/ui/loadout.ts` | `#loadout`: two stance slots and the stance cards, the three finisher slots, `FIN_IMG` thumbnails and finisher cards. One component that edits the saved `opts.bring` and `opts.fins`; `open()` in `menu.ts` moves it between the Skill and the preparation screen. Do not build a second picker |
| `src/ui/settings.ts` | The three tabs of Settings. Put a new setting in the tab it belongs to; what you fight with goes to the Skill screen, what belongs to the bag goes to training. The difficulty buttons are made from `MODES` (`syncMode()` in `src/ui/input.ts`): a new row needs only its name in `LANG`, under its id |
| `.tools` in `src/index.html`, `toggleFan()` in `src/ui/input.ts` | The corner buttons. Training in portrait shows only `#btnMore`; the rest fan out around it. A new corner button needs a `.cap` label and its place on the arc (`--x`, `--y`) in `style.css`. A fight shows only `#btnPause`, and `#btnStance` under it with keys. `openMenu()` is Esc and the controller's Menu: pause in a fight, Settings elsewhere |
| `src/ui/guide.ts` | In-game Guide dialog; reads `STANCE_LIST` and `stance.moves` |

## Input

- Every device ends in `press(id,{at,hand})` and `release(id)` (`src/scenes/game.ts`), `id` from `ACTIONS`; clicks on the target go through `punchAt(x,y)`. Do not add key listeners for combat, and never ask in the rules which device is used.
- **New action** (`dodge` is an example): one line in `ACTIONS` with its default `key` and `pad` button, a branch in `press` (and `release` if it is held), its name in `LANG`, and an on-screen button in `src/ui/input.ts`. Key lists, rebinding and controller labels follow. Saved bindings that already use the default leave the new action empty.
- **Naming a button on screen:** always `label(id)`; wording per device: `tr('duTip'+how(),label('guard'))` with the texts `duTipKeys`, `duTipPad`, `duTipTouch`.
- **Controller:** browsers only let you look once per frame. `pollPads()` runs at the top of `tick`, and passes `at`, the middle of the last frame, so timing (the parry window) is not half a frame late. Finishers are: hold `burst`, press the button of move 1 to 3. View, Menu, the D-pad and the `Esc` key belong to the menus and cannot be bound.
- **Menus need no controller code** as long as they are made of `button`, `a[href]`, `input` and `select` in a `dialog`, `#sheet`, `#stances` or `#menu`: the D-pad moves to the nearest one. LB and RB step through any row of buttons with the class `tabs`. A new kind of panel must be added to `scope()` in `src/ui/gamepad.ts`. A new screen is a `<section>` in `#menu` and an entry in `PAGES` (`src/ui/menu.ts`); its back button has `data-back`. Arrow keys move like the D-pad.
- **Touch has two attack buttons,** upright and sideways, `KIND_BTN` in `src/ui/input.ts`: quick (blue) and heavy (red). Each goes through the stance's moves of its `type` in turn and calls `press(id,{by})`; `by` makes the hand throw 1 to 3 in a row at random and lights the button that was really pressed. The rules see an ordinary move. A stance with `four:true` (Spirit Weaving, whose spells have their own elements) keeps four round buttons, quick pair low, heavy pair high. Only `style.css` decides which ones show (`.right`, `.kind`, `.four`, places in `--r --b --d`), so picking up a controller needs no code. Texts ask `thumbPads()`: `'two'`, `'four'` or empty. The top button sticks out of the box of `.right`, whose top edge places the hint of a fight (`view.cover`); `--lift` raises the hint above that button.
- **Color of a touch button:** set `--c` (fill, as `r g b`), `--a` (how solid) and `--rim` (edge, and fill while pressed) in `style.css`, not `background`.
- **Blue and red buttons are attacks only.** Guard is steel, dodge dark yellow; by touch both show a large picture and no words, so their names are in `aria-label`. In a fight they lie with the stance button along the sweep of the left thumb (`--l --b --d` in `style.css`).
- **Button layout everywhere else:** the four moves sit like the keys `J K L` with `I` above `K`; with a controller in use they follow its face buttons instead (`placeMoves()` in `src/ui/input.ts`). On a phone every cell is `--pad` wide. Left thumb: stance and the three finishers; in a fight guard with dodge beside it, and the finishers again while `body.finishing`. `npm run test:input` fails when buttons overlap, leave the screen or get too small at eight screen sizes.
- `body.dataset.input` (`touch`, `keys`) is the button style, `body.dataset.pad` is set while a controller is in use. For lighter rendering on phones ask `handheld()`.
- `game.busy` blocks punches, stance changes and new finishers until the new bag lands. `swap.to` blocks punches and finishers while hands are going down.
- Rage: each hit adds `(3.2+Math.min(combo,20)*.09)*(K.rage||1)`; combo window 1.4 s. `defeat()` resets rage to `game.keep`. The preview button sets `game.keep` so it does not cost rage.
- Touch with hidden finisher buttons: holding the bag for .42 s at full rage picks a random slot.

## Bars of a fight

- **The face of a boss stays free.** Its eyes and fists are what the player reads. The two sides face each other along the top edge: `#duel .mine` (from the profile, `showMe()` in `src/ui/profile.ts`) and `#duel .foe`, each with picture, name, health and stamina or posture. `--w --g --out --f --h` in `src/style.css` set width, gap, outer margin, picture and bar height per screen shape. `#duTip` sits above the touch buttons on a tall, narrow screen (`--above`, set by `duHud()`) and under the player's bars on a phone on its side; `tests/input.mjs` fails if either covers the face.

- The bars are hidden while the tutorial cards are open (`body.learning`). When the boss's posture breaks, its full bar runs out with the time left until it recovers (`duHud()` in `src/bosses/shared/duel/show.ts`).
- The pause button does not shake with the rest of the HUD.

## Cards with text

The tutorial cards and the lines of the guide are checked at small screens in both languages: a card must fit 568x320, a line of the boss guide (`guideBossList`) fits one line at 375 wide. Keep new text short, English is usually the longer one.
