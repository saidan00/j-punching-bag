# j Duel Zone

Duel a boss one on one, or spend a few minutes with a virtual punching bag: punch as much as you like, switch stances, put a photo on the bag, then unleash a finisher. There are many stances and many animated finishers, and you can play with keys, mouse, touch or a game controller.

A non-commercial project, made by [saidan00](https://github.com/saidan00) and Claude ([read more](#about-the-project)).

Play now: https://saidan00.github.io/j-duel-zone/

Or open `index.html` in Chrome, Edge, Firefox or Safari and play, with no network needed and nothing to install. The whole game is in exactly that one file. The public site will use the split version: the first visit downloads only what is needed to play right away, and the remaining moves download gradually while you play.

## How to play

The opening screen has two modes, **Duel** and **Mayhem**, and **Skills**, where you choose your stance and three finishers. In a fight `Esc` (Menu on a controller, the button at the top right on a phone) pauses: go on, start again, Settings or give up.

### Mayhem

1. **Punch**: click or tap the bag itself, or use the keys, a controller or the on-screen buttons. One button per move; your hands take turns.
2. **Fill the rage bar**: every hit extends the red bar under the three finisher buttons; chaining hits into a combo fills it faster.
3. **Unleash**: when the three finisher buttons light up in full color, press one. Press again to skip the scene.
4. **Go again**: after the K.O., a new bag drops in by itself.

### Duel

Pick a boss on the map. The color of the glint tells you the attack:

| Glint | Attack | Answer |
|---|---|---|
| Blue | Quick | Press guard as it lands to **parry**, or hold guard to block |
| Red | Heavy | Parry with perfect timing: a little early or late only blocks it. Blocking costs a lot of stamina, and a dodge does not help: the fist follows you. A quick punch during the wind-up stops it |
| Yellow, the screen turns gray | Grab | Guard does not help: **dodge** |

Dodging works on blue and yellow, but costs stamina and leaves you unable to guard for a moment. Stamina starts to come back 0.8 seconds after the last block or dodge; parries give some at once. Later in the fight the boss raises its own guard: heavy punches push it open, quick ones bounce off. On the buttons a blue dot marks quick moves, a red dot heavy ones. Cards with moving pictures explain all this before your first fight; open them again with the book button on the boss map, or from the Guide on the opening screen.

Parries fill the boss's posture bar until it breaks. When its health is gone, unleash a finisher. If you go down, choose between trying again and going back to the map.

Each win is ranked S, A, B or C from how well you answered its attacks, the health you have left and the time. Beating a boss unlocks the next one, and the first win can give a reward: the Thunder-armored Guardian gives the Spirit Weaving stance for duels. Mayhem has every stance from the start. The third boss is not in the game yet. Progress is kept in your browser.

**Guide** on the opening screen opens a panel with how to play, the current key bindings, what each setting means and an introduction to the project.

Finishers contain fast flashes. If they bother you, choose Straight Punch (no scene) and turn off **Screen shake on hit** in Settings.

## Default buttons

| Boxing, Bare Knuckle | Spirit Weaving | Keyboard | Controller (Xbox / PlayStation) |
|---|---|---|---|
| Straight punch | Wind | `J` | X / □ |
| Hook | Water | `K` | Y / △ |
| Uppercut | Fire | `I` | B / ○ |
| Body shot | Wire | `L` | A / ✕ |
| Guard, parry (Duel) | | `S`, right click | LB / L1 |
| Dodge (Duel) | | `A` | RB / R1 |
| Switch stance | | `Q` | LT / L2 |
| Settings (a fight stands still while it is open) | | `Esc` | Menu / Options |
| Three finishers | | `Space` `G` `H` | Hold RT / R2, then X Y B / □ △ ○ |

One button per move. Press again and again and your hands take turns: left, right, left. If one hand is still busy, the other one punches.

**Controller:** plug it in and press any button; the buttons on screen change to the names on your controller. In menus the D-pad or left stick moves, A / ✕ selects, B / ○ goes back, LB and RB / L1 and R1 change tabs. Menu / Options pauses a fight and opens Settings elsewhere, View / Create opens the Guide from the menus, and during play the D-pad reaches the buttons at the top. Its buttons can be changed in Settings once it is connected, where vibration can be turned off too. Some browsers only allow sound after one key press, click or tap.

The three unleash buttons play one finisher each. All three share one rage bar: until it is full the pictures are dim and gray, once full they light up in full color and any of them can be pressed. After a finisher comes the K.O., the bag bursts (except with Thunder Spear, where the bag stays whole and only gets a hole) and a new bag drops in. Press one of the three buttons again to skip the scene. Change keys with the Settings button at the top right.
Clicking or tapping the bag itself hits that exact spot: the middle alternates your hands, the sides use the hand on that side. Phones have touch buttons ready: moves under the right thumb, finishers and stance under the left. There are just two attack buttons, blue for quick moves and red for heavy ones, and the moves and hands change by themselves as you keep pressing; Spirit Weaving keeps a button for each spell. It is the same held upright or sideways. With keys all four moves are on screen, placed like `J K L` with `I` above `K`.

For a clean screen, turn off **Show attack buttons** and **Show finisher buttons** in Settings. The keys still work as usual. On a phone, tap the bag to punch, and once rage is full, hold your finger on the bag to unleash one of the three assigned finishers at random.

## Finishers

On the **Skills** screen (from the opening screen, or the lightning button in Mayhem), pick slot 1, 2 or 3, then choose the finisher for it. Press **Preview** to see it right away without filling the rage bar; afterwards you are back on the same screen:

- **Punch Seriously**: one serious punch sends the bag to the horizon and splits the sea of clouds. Its text and voice line can be turned off.
- **Hyperblast**: both hands gather energy at the hip, then blast it into the bag.
- **Godspeed Barrage**: dozens of fists pour down, with a hit counter.
- **Hollow Purple**: a blue and a red orb become a purple one, flicked away with a finger.
- **Blazing Cyclone**: a burning glove sweeps the bag up into a tornado of fire.
- **Thunder Spear**: a hand wrapped in lightning stabs clean through the bag. The bag does not burst, it keeps the hole.
- **Sixty-Four Strikes**: palms and fingertips on an eight-trigram array, 64 strikes, faster and faster.
- **Orbital Energy Sphere**: a spinning sphere grinds into the bag, then hurls it away.
- **Aqua Serpent**: thirty hand seals call a water dragon out of a night lake.
- **Infernal Arrow**: a bow of fire, one arrow, a sea of flames.
- **Straight Punch**: no scene.
- **Random**: each time another one of the ten moves with a scene.

Finisher names are always in English, whichever language is selected.

Every finisher in detail: [docs/skills/finishers.md](docs/skills/finishers.md). How to add one: [docs/code/finisher.md](docs/code/finisher.md).

## Language

The first item in Settings: Vietnamese (default) or English; the game remembers the choice for next time.

To add another language: in `src/core/lang.ts`, copy the `en` block in `LANG`, change the code and `name`, and translate. Settings picks up the new language by itself.

## Sound
Turn it on or off in Settings.

## Slow machines
Turn off **Smooth edges** in Settings: the game runs lighter, at the cost of slightly jagged edges on hands, bag and chain. The game reloads when you close Settings to apply it.

## Saving online

Signing in is optional. Without it everything stays in the browser. With a Google account (Profile, on the opening screen) the name and picture of the profile, progress and the player's settings also follow to other devices; the game still works offline and catches up later. The button style, smooth edges, vibration and the photo belong to the device and are never sent. Stored at [Supabase](https://supabase.com): the save, and the name, email and picture address that Google passes on. Each player can only reach their own, and can delete the account with everything in it on the same screen. Details: [privacy.html](privacy.html), in both languages.

## Photo on the bag

In Mayhem, press the picture button at the top right and choose a photo, drag and drop a file onto the page, or copy an image and press `⌘V` / `Ctrl+V`. The photo is stored in the browser itself and is not sent anywhere.

## Playing on a phone

Open https://saidan00.github.io/j-duel-zone/ and play. The first visit takes a while because the device has to build graphics and sound itself; after that they are saved in the browser (about 25 MB), so later visits start almost instantly. Open it once and wait a few seconds, and from then on you can play without a network (thanks to `sw.js`); for even more convenience, choose "Add to home screen".

## Stances

Pick up to two to bring into a duel on the **Skills** screen or on the screen before the fight, and switch between them with the stance button or `Q`; the first one is in your hands at the start. Boxing can be fought with gloves or bare hands (Bare Knuckle). In Mayhem every stance is open and the same button goes through all of them. The game remembers your choices. Blue dots mark quick moves, red dots heavy ones. You cannot switch while a finisher is playing.

- **Boxing** (default): gloves on, four kinds of punches.
- **Bare Knuckle**: separately sculpted bare fists, no gloves, a tight guard on both sides of the bag. Moves, power, sounds and keys are the same as Boxing.
- **Spirit Weaving**: bare-hand seals, spells fly from hand to bag, each leaving its own kind of mark.

| Spell | Attack | Mark on the bag | Where to click on the bag |
|---|---|---|---|
| Wind | fastest, can be fired in bursts | three scratches, many cuts tear it | the middle |
| Water | sweeps sideways, spins the bag | a horizontal cut, a wet stain that dries by itself | both sides |
| Fire | slowest, big explosion, tosses the bag up, fills rage fast | scorch marks, embers slowly cooling, holes | up high |
| Wire | threads wrap the bag then yank it toward you | three tight grooves | down low |

Marks build up until the bag bursts; a new bag drops in unmarked. Every finisher works in all three stances; finishers that punch with gloves use bare fists in Bare Knuckle and Spirit Weaving.

Every stance and move in detail: [docs/skills/stances.md](docs/skills/stances.md). How to add one: [docs/code/stance.md](docs/code/stance.md).

## Files

- `index.html`: the whole game (WebGL2, sound synthesized with Web Audio, no libraries). This file is assembled from `src/`, do not edit it directly
- `docs/`: design, rules and how the code works, written for AI agents; `CLAUDE.md` says which one to open for what
- `src/`: source code. `index.html` is the page skeleton, `style.css` the UI, `data/` the images and sounds embedded in the game. The rest are TypeScript modules grouped by folder (`core/`, `engine/`, `target/`, `stances/`, `finishers/`, `bosses/`, `scenes/`, `ui/`); `late.ts` sets the load order of the main part, three `catalog.ts` files declare the separate download chunks (finishers, stances, bosses). `combat/` holds the pure duel rules (in use) and the element table (not yet wired into the game)
- `build.mjs`: builds `src/` into a single `index.html` with Vite, which opens with a double click. Needs Node and one run of `npm install`. After editing, run `node build.mjs`, then commit both `src/` and `index.html`
- `npm run dev`: try things out while editing, the page reloads by itself on any change in `src/`. `npm run build:dist`: build the multi-file version into `dist/`, preview it with `npm run preview`
- `npm run check`: quick check for missing names and wrong imports. `npm run test:unit`: tests the rules in `src/combat/`. `npm test`: compares every frame with the original (needs Chrome); for just a few scenarios, `npm test -- fin-kame duel`. All the tests: [docs/code/testing.md](docs/code/testing.md)
- `.github/workflows/pages.yml`: every time `main` changes, checks the code, builds `dist/` and publishes it to the public site. It only publishes if the repository owner has chosen **Settings → Pages → Source: GitHub Actions**; otherwise the site still serves the root `index.html`
- `tools/bake-forest.mjs`: rebuilds the forest images of Orbital Energy Sphere. The result depends on the graphics card, so only run it when you want to change the forest
- `tools/hands.mjs`: sculpts the bare fist and the spear hand and writes `src/data/*.mesh`; only needed when changing hand shapes
- `privacy.html`: the privacy page, linked from the profile and the Guide
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: used when installing on a phone and when offline. The multi-file version has its own `sw.js`, generated from `tools/sw-dist.js`
- `share.jpg`: the picture shown under a shared link to the game, drawn by `tools/share.mjs`
- `icon.svg`: the logo source. When changing the logo, re-export the three PNG sizes and bump the `?v=` number in `manifest.webmanifest` and `src/scenes/loop.ts`, so installed devices get the new icon

## Sound sources

The punch sounds are mixed from three punch sounds on Pixabay, used under the [Pixabay Content License](https://pixabay.com/service/license-summary/): [Punch](https://pixabay.com/sound-effects/punch-416719/) by soraatwod, [Hard Punch SFX](https://pixabay.com/sound-effects/film-special-effects-hard-punch-sfx-515251/) by DRAGON-STUDIO, [Power Punch](https://pixabay.com/sound-effects/film-special-effects-power-punch-192118/) by Universfield. The light set is synthesized by the game itself. Spirit Weaving's wind, water, fire and thread sounds are also built by the game (`src/stances/weaving/sound.ts`), borrowing only a bit of the punch sounds above for weight when they hit the bag.

Sounds embedded in the game are ADPCM-compressed and decompressed by the game itself (the `unpack` function), not by the browser's AAC/MP3 decoder, because some machines running Edge lack the AAC decoder.

## About the project

j Duel Zone is a non-commercial project made for learning, experimentation and entertainment.

Made by: [saidan00](https://github.com/saidan00) and Claude (Anthropic's AI assistant).

This is an independent personal project. It is not affiliated with, sponsored by or endorsed by any company, brand or work, including Anthropic.
