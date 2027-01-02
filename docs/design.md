# Design guideline

What everything in j Duel Zone has in common: how it should feel, look, read and sound.

**Read when:** you design or change how something looks, reads or sounds: a boss, a move, a screen, a picture, a text.

- ★ marks what the project owner decided. Do not change it without asking. Everything else is practice taken from work the owner approved: depart from it only with a reason.
- This file says **what** is right. How to build it is in [code/](code/core.md), what is not built yet in [plan.md](plan.md), the story in [story.md](story.md), and each boss has its own document in [bosses/](bosses/README.md).
- A new decision that holds for more than one boss or screen goes here, in the same change.

## 1. What the game is

- ★ A first-person, one-on-one boss fight. Hitting, parrying and finishing must feel hyped.
- ★ The punching bag stays as a mode of its own, for letting off steam.
- ★ Each boss is a feeling the player has bottled up. How it looks and strikes says so before any words do.
- ★ The view never leaves the player's head. A cut-in shot is made only when the owner asks for one.

When two rules pull apart, this order decides:

1. The player can read what is coming.
2. It feels good.
3. It runs smoothly.
4. It looks rich.

## 2. The language of a fight

These mean the same thing on every boss.

| Signal | Means | Answer |
|---|---|---|
| ★ **Blue** flash, `rgb(.16, .52, 1)` | Quick attack | Parry or guard |
| ★ **Red** flash, `rgb(1, .10, .05)`, bigger, lower warning sound | Heavy attack | Perfect parry. Guard at a high cost. ★ Never a dodge: it follows the player |
| ★ **Yellow** flash, `rgb(1, .80, .06)`, with an exclamation mark and a **gray screen** | ★ An attack that no guard stops: a grab, a thrust (2027-01-02) | Dodge only |

- ★ **Only these three colors flash.** An element shows in the body, the arena and the sparks, and glows steadily. It may have any color as long as it does not flash.
- **Never by color alone.** Each type also has its own pose, sound and size.
- ★ **Yellow and gray mean dodge,** whatever the attack is, not only a grab (2027-01-02). Nothing else may gray the screen.
- ★ **The face stays free.** No bar, hint, word, fist or glow may cover it: the player reads the eyes and the hands. ★ Two exceptions: the raised shield of the Guardian covers part of its chin, and the hat of the Fire Swordsman its forehead and the very top of its eyes.
- ★ **Left and right are the boss's own.** Its left hand is on the right of the screen. Say "its left" in every document, label and order.
- ★ **A dodge moves the player, not the boss.**
- **Every tell has one best answer.** No single button, mashed, may win.
- **One new thing per boss.** Each boss teaches one idea and the next one builds on it.
- ★ **Do not tell the player that a choice is wrong or weak.** They find out for themselves.
- ★ **A finisher comes only when the boss's health is gone.** Every finisher works on every boss and with every stance.

## 3. Designing a boss

### Body

- **Told apart at a glance and by ear:** its own outline, material and hit sound. Test the outline as a black shape, because that is how a locked boss is shown.
- **One idea for the whole body,** not decoration added part by part. Woodclad is a lacquered samurai; the Guardian is hollow armor around a storm.
- **Most detail on the head, chest and hands.** That is where the player looks. Skirt and back stay calm.
- **Every part must survive movement.** Look at it in every wind-up, in the guard, in phase 2 and under a finisher. A part that touches two others belongs to the one it lies on: the throat guard sits on the chest, because fixed to the head it sank in.
- **Shoulder armor follows the arm** and never covers the upper arm.
- **Two phases.** The second starts at half health and changes the body, the arena and the music, not only the speed.

### Head

- ★ **A mask is a real piece of armor, never a face painted on.**
- ★ **Few large, smooth shapes.** When unsure, take a part away.
- **The eyes are the brightest thing on the head,** and the parts around them are dark.
- **A lower plate lies in front of the eyes** and may cover their lower edge, in 3D and in every drawing.
- **The jaw narrows to a V.** A wide jaw looks fat and friendly.

### Reference

- **Look at real objects first:** museum pieces for armor, the Ngọc Lũ drum for the Lac birds. Then simplify.
- ★ **When the owner sends a picture, follow its shape,** not only its mood. Ask when it is unclear which part of it counts.
- Draw a shape with cultural meaning once, and use that one drawing everywhere.

### Color

- **One dark base, one metal, one accent, one glow.** More colors than that need a reason.
- **The accent is for what matters:** cords, the face plate, the crest. Not for large areas near the fists, where it would compete with a red tell.
- **The glow is one color** shared by eyes and core, so they read as one living thing.
- Check the metal against the yellow of a grab, and the body against its arena. Light the outline if they come close.

| | Base | Lighter base | Metal | Accent | Glow |
|---|---|---|---|---|---|
| Woodclad | `#2c3268` lacquer | `#464f94` | `#eab660` gold | `#be1e2e` red | `#ffd660` |
| Guardian | `#323856` steel | `#485176` | `#ba7e34` bronze, `#e6b05c` edges | `#469288` patina | `#8c68ff` |

These are the blueprint's colors. Lights in the game make them brighter: judge the final color in the game, not on paper.

### Turned down

So that nobody offers them again:

| Idea | Why |
|---|---|
| Whiskers, fangs, teeth or cheek ridges on Woodclad's mask | Read as a mustache, or as noise |
| A wide, rounded lower face | Looked fat |
| A sculpted nose and mouth, as on a real samurai mask | Not the look the owner wanted; the smooth plate is |
| Breathing slots on Woodclad's mask | Clutter |
| Large drum pauldrons on the Guardian | Too big, they hid the arms |
| Legs on the Lac birds | Taken out by the owner |

## 4. Pictures of a boss

Order of work. ★ Nothing goes into the game before the owner has approved the blueprint.

1. **Blueprint,** a flat technical sheet.
2. **Wind-ups,** one picture for every attack, and the guard.
3. **The body in the game,** with a sheet of pictures of it, then the blueprint is corrected to match it.
4. **Avatar and menu picture,** made last, from the finished body.

| Picture | Rules |
|---|---|
| **Blueprint** | ★ 2D, never a 3D render. Front, back, its left, its right, all at one scale with shared height lines. Close-ups of the head or weapon, numbered notes, color swatches, height in game units, status. Background `#123a75`, lines `#eaf2ff`, second text `#a9c8ff` |
| **Wind-ups** | Same angle and size in every cell, tells in their real colors, face visible |
| **Body in the game** | `model.webp`, and `model-phase-2.webp`: real pictures of the 3D body, four sides and every test pose. `node tests/looks.mjs <scene id> --docs` |
| **Avatar** | Flat vector drawing, 512 x 512, dark outline `#0d0b1a` of even width, 3 or 4 flat tones per material, light from the upper left, blue-violet rays behind. Face large, horns or crest inside the circle. Same parts, colors and overlaps as the game; the eyes may be larger. Must be recognized at 40 pixels in a circle |
| **Menu picture** | 480 x 300, taken from the real fight, without the player's hands. Whole crest, face and both fists in the picture |

- Keep the source beside the picture, so anyone can draw it again with one command.
- **When the body changes, every picture changes:** blueprint, wind-ups, pictures of the body, avatar, menu picture.

### Committing pictures

★ Decided on 2027-01-02, to keep the repository small. Pictures are most of its weight: 14.5 of the 23 MB of `main` that day, while the code of a boss packs to about 25 KB. Each saved version of a picture adds about 0.4 MB for good.

| The owner asks for a change | Do |
|---|---|
| Before the commit | Show drafts from outside the repository. Commit only what is approved |
| After the commit, before the push | Fold the change into that commit, unless a branch or worktree has split off from it |
| After the push | A normal new commit. Gather several changes into one redraw |

**Never rewrite pushed history** or force push to remove an old picture: it saves little and breaks every other branch.

## 5. Hits, finishers and effects

- **The reward for timing is the biggest reward.** A perfect parry has to feel better than any plain hit.
- **Picture, sound, pause, shake and vibration start in the same frame,** and grow with the importance of the hit. If everything is loud, nothing is.
- **The boss shows the hit, not only the effect.** It dents, folds, cracks, staggers or flies, in a way that suits its material.
- **One finisher, one clear picture** the player could describe in a sentence. Cut shouts, words and steps that do not serve it.
- **Finishers light the scene.** Target, hands and arena take the color and direction of the light in the picture.
- **The result stays visible.** Smoke clears before the K.O., and the text never hides the hole or the break.
- **Cost before looks.** Choose the effect from the [budget](code/performance.md#budget). The goal is at most 12 ms a frame on average on an integrated graphics card.
- **Reduced motion and no shake are respected:** no inverted frames, camera sway or radial blur.

## 6. Screens

- **The fight comes first.** A bar or button is there only while it is useful, and never over the boss's face.
- ★ **Short words, or none.** Cut notes that explain what a player can see. Use icons and colored dots where they say it.
- ★ **No clutter of buttons.** In training on a tall screen, one corner button fans out into the others. A fight has only the pause button; the Guide is read before playing, not during.
- ★ **Two fighters face each other** at the top, as in a fighting game: the player on the left, the boss on the right, each with picture, name and bars. Equal room is left on both sides, the pause button stands alone in the top right corner: a rounded square with an outlined picture like the other icons.
- ★ **A phone is played with two thumbs,** upright and sideways alike: two attack buttons, blue and red, a picture and no words, guard and dodge too, all along the sweep of each thumb. Blue and red on a button mean an attack; guard is steel.
- ★ **The boss stands in the same place with touch as with keys.** Touch buttons lie over the picture and never push it up, or its crest runs into the health bars.
- ★ **Touch buttons are see-through,** so they do not hide the fight: half-clear fill, solid picture and rim, full color while pressed.
- **Put a setting where it is used.** Fighting choices in Skills, things of the bag in training, the rest in Settings.
- **Consistent corners:** rounded cards, round avatars, heavy lettering, ink `#1b1730`, paper `#f6f5ff`, red `#cf1f2b` for the main action only.
- **At least 44 pixels** for anything to be tapped.
- **Everything works** by keyboard, controller and touch, in portrait and landscape, in both languages. Button prompts match the device in use.
- ★ **Losing offers two things:** try again at once, or go back.
- ★ **A locked boss shows neither name nor feeling,** only a black outline.

## 7. Words and sound

- ★ Vietnamese and English, both natural. Translate the meaning: "Xả stress" is "Mayhem".
- ★ Documents, code comments, commits and tool output are in English. Only what the player reads is in Vietnamese.
- Everyday words, spoken to the player as "bạn" / "you". A story line is at most about 50 characters.
- **Kind when the player loses.** Never blame, never mock.
- **Say what to do,** not which rule was broken: "Can't block that, dodge!"
- **A boss sounds like its material:** dry hollow wood for Woodclad, low ringing bronze for the Guardian.
- Every tell has its own warning sound. Louder is not better: one clean sound beats several on top of each other.

## 8. Before showing it to the owner

- [ ] It reads at a glance: on a phone in portrait, on a phone on its side, and on a wide screen
- [ ] Face and hands are free in every wind-up, with the longest hint on screen
- [ ] Nothing but the three tells flashes
- [ ] Left and right are the boss's own, in pictures and in text
- [ ] No part sinks into another in any pose, in phase 2 or under a finisher
- [ ] The outline alone tells it from the other bosses
- [ ] The drawing, the game, the avatar and the menu picture show the same thing
- [ ] Nothing from "Turned down" has come back
- [ ] The picture was looked at, not only tested

Show a picture, say in one line what changed, and ask one question. Change only what was asked for: when the head is being redone, the body stays as it is.
