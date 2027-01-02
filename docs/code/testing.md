# Build and test

**Read when:** you build, run or check anything, or write a test.
**Which suites to run** for a change is in the table "Testing" of [CLAUDE.md](../../CLAUDE.md). Checklists for one kind of work are in [finisher.md](finisher.md#checklist) and [stance.md](stance.md#checklist).

## Builds

One source, two shapes (`vite.config.ts`, `tools/vite-game.ts`):

| Command | Result | Used for |
|---|---|---|
| `npm run dev` | Vite dev server, reloads on change. Also has the Test Lab button on the opening screen | Working |
| `npm run build:dist` | `dist/`: a small page, minified core, one file per package, pictures and the worker as separate files, all named by content hash | The public site, published by `.github/workflows/pages.yml` |
| `node build.mjs` | `index.html` in the root: everything in one unminified page | Opening by double click (`file://`). Committed with `src/` |
| `--mode test`, `--mode test-one` | The same two shapes plus `window.TG` | Tests |

- `@b64 <file>@` in a string becomes the base64 of `src/data/<file>`, inside the code of its package. `@url <file>@` becomes an address: a separate file in `dist/`, a `data:` URL in the one-page build. Use `@url` for pictures, and load them with `fetch` or `<img>`.
- `import()` must work in both shapes, so give it a plain string, never a computed path.
- The page of `dist/` contains a small script that preloads the packages of the saved choice. It finds them by file name, so **the entry file of a finisher or stance must be named after its id**.
- **Offline.** `dist/sw.js` comes from `tools/sw-dist.js`; the build fills in the file list. Each version has its own cache with exactly its own files, and the previous one is kept for tabs still open. It is registered after the game starts, so it does not compete with the first load. The root `sw.js` serves only the one-page build. Offline play is nice to have, not a requirement (the user's decision).
- **Publishing.** The workflow checks and builds on every push to `main`, and deploys only when the repository's Pages source is "GitHub Actions". Until then Pages keeps serving the root `index.html`.

## Tests

Run `npm install` once. The browser tests need an installed Chrome. They ask for the discrete graphics card (`--force_high_performance_gpu`): on a laptop the integrated one shares heat and power with the processor. Keep the flag in any new script that starts Chrome, and do not compare speed numbers taken on different cards.

| Command | What it does |
|---|---|
| `npm run check` | Names, `late.ts` count, import rules, then `tsc`. Seconds |
| `npm run lab` | Opens the **Test Lab** in the browser (dev server, http://localhost:5182/?lab): play any finisher on any boss or the bag without fighting, or press Fight for a real fight (Fight phase 2: the first punch that does damage starts phase 2; Grab: the boss grabs at once), also against a boss players cannot reach yet, slow down, stop, go frame by frame. See `src/lab/` in [core.md](core.md#files) |
| `node tests/beat.mjs` | The player's rhythm in the real game: hammers the buttons with every stance, in a fight and on the bag, about 15 seconds |
| `node tests/lab.mjs` | Plays every finisher on every boss and the bag in the Test Lab, about a minute and a half. Finisher ids for only some of them, `--who=guardian` for one opponent (scene id), `--look=2` to press one of its `looks` first (phase 2), `--save` for pictures in `tests/.out` |
| `node tests/looks.mjs <scene id>` | Pictures of a boss's body (`duel` is boss 1) from every row of its `looks`, about half a minute, in `tests/.out`. `--portrait` for a phone, `--phase=1` for only one of its sheets, `--one="Phase=2,Side=Back"` for one large picture, `--docs` to save the sheets in the boss's design folder |
| `npm run test:unit` | Unit tests of `src/combat/`, `src/bosses/progress.ts`, `src/core/save.ts`, `src/cloud/merge.ts`, `src/stances/` and `src/ui/pad-map.ts` |
| `node tests/cloud-sql.mjs` | Runs `supabase/*.sql` in a local Postgres (PGlite, no network), syncs two devices through it, and proves that every rule taken away is noticed. About 11 seconds. Run it after touching `supabase/` or `src/cloud/` |
| `npm run test:all` | All 15 picture scenarios in three parallel groups, about a minute |
| `npm run test:targets` | Every finisher and stance against a dummy target and a boss (boss 1, or `--who=guardian`). Run it after touching an attack or a target |
| `npm run test:play` | Seven bots play the real duel with the real buttons: right answers win with three stances, mashing or holding one button loses, and nothing is left over afterwards. Balance itself is checked by `src/combat/bots.test.ts` |
| `npm run test:input` | Keys, taps, a pretend controller (moves, finishers, menus, rebinding, guard timing, dodge), button layout at many screen sizes. Run it after touching `src/ui/`, `src/index.html` or `src/style.css`; `node tests/input.mjs --look <folder>` also saves pictures |
| `npm run test:menu` | Opening screen, map, fight, results with keys and a pretend controller; pause, giving up, rewards, the save; the tutorial cards; menu layout at ten screen sizes in both languages. A test build starts in training unless the address has `?menu` |
| `npm run test:scene` | 20 mode switches without leaked state, and old saves still load |
| `node tests/cloud.mjs` | The account in the real game against a pretend Supabase: signing in, a second device, training, no network, signing out, the profile, deleting the account. Needs a test build. Half a minute. No request leaves the machine |
| `npm run test:packs` | A package that fails once or for good, coming back online, offline play of `dist/`, and an update while a tab is open. Builds both versions |
| `node tests/worker-fail.mjs` | Web Workers blocked or crashing |
| `npm run test:sounds` | Sound on (every other test is silent): the same sounds are played as in the original |
| `npm run test:bakes` | Baked items bit by bit. New ones added on purpose are listed in `ADDED` in the test |

The browser tests open several Chrome windows each: run at most two at a time, or pages crash. `test:targets`, `test:play`, `test:input`, `test:menu` and `test:scene` build first.

| More on `npm test` | |
|---|---|
| `npm test` | Builds `src/` and compares it frame by frame with the original game (commit `2ad4e69`): every finisher, every stance, the duel. The scene lights (`sun()`) are switched off for this, because the original has none. ★ A scene changed on purpose is never skipped or given a looser limit: it goes in `CHANGED` of `tests/compare.mjs` and is compared, every image and with its scene lights, with the newer commit in `SINCE`, which the test builds by itself once. How to move `SINCE` is written there; a clip whose length changed goes in `RETIMED` of `tests/sounds.mjs`. Slow |
| `npm test -- fin-kame stance-knuckle duel` | Only those scenes (matched by name prefix: `fin-` runs all finishers) |
| `npm run test:look -- fin-kame` | Same, and saves the frames of both sides to `tests/.out/` |
| `node tests/compare.mjs fin-kame --portrait` | Portrait screen |

A scene fails if the picture or the result differs, it does not end, or it raises a GL or page error. It plays with sound off and never skips.

`npm test` fails on any **intended** picture change, and on a new finisher or stance, which the original does not have. Then compare with your own baseline:

```bash
npx vite build --mode test --outDir tests/.out/before          # before editing
node tests/compare.mjs fin-kame --a=tests/.out/before --save   # after editing
npx vite build --mode test --outDir tests/.out/new             # new finisher or stance: compare the new build with itself
node tests/compare.mjs fin-demo --a=tests/.out/new --save
```

`--a=git:<ref>` works only for commits from before the module split (later builds expose no globals for `tests/hook.js`). For load time and download size, `node tests/load.mjs` after `npm run build:dist`.

Every browser test takes a build folder, so it can also run on the one-page shape: `npx vite build --mode test-one --outDir tests/.out/build1`, then for example `node tests/compare.mjs --b=tests/.out/build1 fin-orbital duel`. Do that after touching `tools/vite-game.ts`, `packs.ts`, `@url` files or the worker.

## Always before a commit

- [ ] `npm run check`, `npm run test:unit`, and `npm test` or the baseline comparison above.
- [ ] `node build.mjs`, then `node build.mjs --check`. Only intended files in `git status`.
- [ ] Page loads with no console errors. A failed `sw.js` registration on a local server is harmless.
- [ ] `src/` and `index.html` are committed together.

## Deterministic run

To freeze any moment by hand. Start `npm run dev`, wait for the loading screen to go, and paste into the browser console. Game names are not globals: the first line imports `src/test-hook.ts`, which puts them on `window.TG` (for anything else, `await import('/src/late.ts')`). Wait until `TG.ready()` is `true` before the `unleash` line, or it refuses finishers that are still compiling. It stops the real loop and steps the game on a fake clock. Reload afterwards.

```js
await import('/src/test-hook.ts');
var {game,fin,opts,hands,bag,view,perf,tick,render,resize,setRage,unleash,gl,glc,fxc,FINISHERS}=TG;
for(let i=requestAnimationFrame(()=>{}),n=9;n--&&i;i--)cancelAnimationFrame(i);
requestAnimationFrame=()=>0;opts.sound=false;
var clk=performance.now();TG.clock(clk);
var run=(n=1)=>{while(n--)tick(clk+=1000/60)},until=(f,max=1500)=>{while(max--&&!f())run();return !!f()};
opts.fins[0]='orbital';setRage(100);unleash(0);
until(()=>fin.cur&&fin.t>=2.5);          // frozen at fin.t = 2.5: take a screenshot
var ended=until(()=>!game.busy);run(30);  // play it out; must be true
[ended,hands.map(h=>h.phase).join(),game.slow,game.script.length,bag.fly,fin.cur,gl.getError()]
// expected: [true,'idle,idle',1,0,null,null,0]
```

To capture a frame (for example the thumbnail), call `render()` and read `glc.toDataURL('image/jpeg')` **in the same script run**, because the drawing buffer is not preserved. `draw2D` text lives on the separate `fxc` canvas and must be drawn on top.

## Checks of the documents

`npm run check` also runs `tools/docs.mjs`: every relative link and heading link in the `*.md` files must exist, every path in backticks that starts with `src/`, `tools/`, `tests/`, `docs/` or `supabase/` too, no document may pass 28,000 characters (about 7,000 tokens), and `CLAUDE.md` must name every document in `docs/`.

## Not tested

- The measured checks ran in one Chromium-based desktop browser. Safari, Firefox and real touch devices were not tested.
