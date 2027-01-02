# Boss designs

One folder per boss: what it looks like, how it fights, what it teaches, and what the project owner has decided. The documents here say **what** to build. How to build it in code is in [code/boss.md](../code/boss.md), and the order of work is in [plan.md](../plan.md).

| # | Boss | In the game (Vietnamese) | Element, fears | Teaches | Status |
|---|---|---|---|---|---|
| 1 | [Woodclad](wooden/README.md) | Mộc Giáp Võ Sĩ | None | Watch the tell, parry | In the game |
| 2 | [Thunder-armored Guardian](guardian/README.md) | Lôi Giáp Vệ Binh | Lightning, fears Wind | Read the guard, break it with heavy attacks | Phase 1 fights, only in the Test Lab; phase 2 not built |
| 3 | [Fire Swordsman](swordsman/README.md) | Nộ Hỏa Kiếm Khách | Fire, fears Water; phase 2 Lightning, fears Wind | Switch stance mid-fight, feints | Body built, only in the Test Lab; attacks proposed, waiting for approval |

The folder name is the boss's key in `ROSTER` (`src/bosses/catalog.ts`).

## Rules every boss follows

They are in the [design guideline](../design.md): the three attack colors, the free face, left and right, body, head, colors, and what has been turned down. Read it before drawing anything.

## Adding a design

1. Choose the feeling it stands for and write its lines, see [story.md](../story.md).
2. Make `docs/bosses/<key>/README.md` with these sections: idea, look, attacks, guard, phase 2, rewards and numbers, decided, still open.
3. Add the pictures listed in [section 4 of the guideline](../design.md#4-pictures-of-a-boss), with their source beside them. Commit them only [once approved](../design.md#committing-pictures).
4. Add a line to the table above.
5. Once the boss is in the game, the code is right: correct the document when they disagree.
