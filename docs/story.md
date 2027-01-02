# Story: The ring in your head (Võ đài trong đầu)

**Read when:** you write or place a line of story, or start a new boss.
**Code:** `src/scenes/story.ts`, the lines in `LANG.story` (`src/core/lang.ts`).
**Status:** direction chosen by the project owner on 2027-01-02. In the game: the four lines of bosses 1 and 2. Not yet: the opening, boss 3, the end of the chapter ([plan.md](plan.md#story-s)).

**In one sentence:** after a bad day you go home and punch the bag; punch hard enough and it opens the Duel Zone, where everything you have bottled up stands waiting in armor.

## How it holds the game together

| In the game | In the story |
|---|---|
| Mayhem (Xả stress) | The real world: you, the bag, your day |
| Duel | Inside your head |
| A boss | One feeling you have bottled up. It wears armor because you never look at it straight |
| A finisher | The moment you let it out |
| Winning a stance or an element | The feeling is not gone: you can now carry it, and it is yours to use |
| Losing | Nothing is lost. It waits, you come back |

## Rules for telling it

- **Thin.** One line when the boss enters, one at phase 2, one at the end. No cutscene, nothing to click through. A player who never reads a word misses nothing needed to play.
- **One line is at most about 50 characters,** in everyday words, spoken to the player as "bạn" / "you".
- **Kind when you lose.** Never blame, never mock.
- **It is a game, not therapy.** No medical words, no advice, no promise that playing heals anything.
- **The fight shows the feeling.** How a boss looks and strikes has to say it before the words do.
- **Hidden until met.** A locked boss shows neither its name nor its feeling.
- The rule of every fight still holds: no text may cover the boss's face.

## Where the lines appear

★ Agreed with the project owner on 2027-01-02. Every line uses a pause the game already has: no new screen, no extra press.

| Moment | Where | How |
|---|---|---|
| Opening *(planned)* | The bag in the dark, before the menu | Three lines one after another, about 6 seconds. Only the first time the game is opened; one tap or key skips it |
| Before the fight | The boss map, under the boss's name (second text in `LANG.bosses`) | ★ The mood of the boss, never how to beat it (2027-01-03): that is what the tutorial cards are for. Hidden while the boss is locked |
| Boss enters | A small line low on the screen (`#duLine`), on phones just above or between the buttons | It lands, its name shows large, the line follows and fades |
| Phase 2 | The same line | During the roar, about 2 seconds in which it does not attack |
| Beaten | Result screen, right under "… is down!" | Stays |
| You lose | The screen with the two buttons, above them | Stays |
| End of a chapter *(planned)* | After the result screen of its last boss | Like the opening |

- **Low on the screen,** never over the boss's face or fists.
- **The entering line only when the fight is started from the menu.** Trying again at once skips it, Fight again on the results counts as from the menu.
- **One text at a time.** If the player still needs the hint about the guard button, the story line comes first and the hint after it. A hint about the attack coming right now ends the story line, and the tutorial cards and the pause menu hold it back.
- **Text only,** no voice. It follows the language of the game.
- **Each boss brings its own four lines** in `LANG.story`, by its key and in both languages: `enter`, `two`, `beaten`, `lost`. Nothing else to do: `story.ts` listens to the events of the fight, and a boss without lines shows none.

## Opening, shown once, can be skipped

| Vietnamese | English |
|---|---|
| Hôm nay tệ thật. | Today was a bad one. |
| Bạn đấm bao cát. Rồi lại đấm. | You punch the bag. And again. |
| Phía sau nó, có ai đó vừa đứng dậy. | Behind it, someone just stood up. |

## Chapter 1: the first release

Three bosses are only the beginning. The chapter closes on its own and leaves a door open.

### 1. Woodclad (Mộc Giáp Võ Sĩ): the rut (sự ì ạch)

Every day the same, until you go stiff as wood. It is rigid, its blows are honest, and it cracks a little each time you answer one in time.

| When | Vietnamese | English |
|---|---|---|
| On the map | Ì ạch, chẳng buồn nhúc nhích | Stuck in a rut, barely stirring |
| Enters | Ngày nào cũng như ngày nào. Nó đứng đó lâu rồi. | Every day the same. It has stood here a while. |
| Phase 2 | Nó không muốn bạn thay đổi. | It does not want you to change. |
| Beaten | Gỗ nứt rồi. Mai thử đi đường khác nhé. | The wood cracked. Take another road tomorrow. |
| You lose | Đứng dậy được là đã khác hôm qua. | Getting up already beats yesterday. |

### 2. Thunder-armored Guardian (Lôi Giáp Vệ Binh): pressure (áp lực)

Closed armor outside, nothing but a storm inside. It hides behind its shield, and light taps only make it boom. It opens when you hit it for real.

| When | Vietnamese | English |
|---|---|---|
| On the map | Ngoài mặt lặng im, trong lòng nổi sóng | Calm outside, a storm inside |
| Enters | Bạn bảo mình ổn. Nó thì không. | You said you were fine. It is not. |
| Phase 2, the shield bursts | Còn kìm nén nữa là nó sẽ vỡ. | Hold it in, and it bursts. |
| Beaten | Sấm tan rồi. Thở đi. | The thunder is gone. Breathe. |
| You lose | Nặng quá thì đặt xuống. Nó vẫn chờ bạn. | Too heavy? Put it down. It will wait. |

### 3. Fire Swordsman (Nộ Hỏa Kiếm Khách): anger (cơn giận)

Fast, hot, hard to read. In phase 2 it changes from Fire to Lightning: under the anger is the pressure from the fight before.

| When | Vietnamese | English |
|---|---|---|
| Enters | Nó đến trước khi bạn kịp nghĩ. | It is here before you can think. |
| Phase 2, Fire turns to Lightning | Dưới cơn giận còn có thứ khác. | There is something under the anger. |
| Beaten | Ngọn lửa vẫn cháy. Hãy học cách điều khiển nó. | The flame still burns. Learn to control it. |
| You lose | Chậm một chút cũng chẳng sao. Đừng để nó cuốn đi. | Slow down a beat. Fast is all it is. |

### End of chapter 1

| Vietnamese | English |
|---|---|
| Lần đầu tiên, trong đầu bạn im lặng. | For the first time, it is quiet in here. |
| Rồi ở cuối phòng, một cánh cửa nữa hé mở. | Then, at the far end, another door opens. |

## More bosses

Every new boss is one more feeling, and the story takes any number of them. Bosses come in chapters of about three. A chapter has its own small ending and opens the next door, so the game feels finished after every update.

Ideas to pick from. **None of these is decided:**

| Feeling | How it could fight | Element |
|---|---|---|
| Overthinking (nghĩ quá nhiều) | Endless strings of small quick hits, hard to find the gap | Wind |
| Sadness (nỗi buồn) | Slow, flowing, one move runs into the next | Water |
| Burden (gánh nặng) | Huge and slow, every blocked hit drains your stamina | Earth |
| Procrastination (trì hoãn) | Winds up, waits, and strikes late | None |
| Fear (nỗi sợ) | A dark arena, feints, backs away when you step in | None |
| Comparison (so sánh) | Copies the stance you bring and does it a little better | Yours |
| Perfectionism (cầu toàn) | Forgives nothing: only perfect parries shake it | None |

**The very last boss is you,** fighting with the stances you have learned. It ends the whole story, not a chapter, so it stays out of the plan until the owner decides to end it. You do not destroy it: the last blow is a hand held out.

## Checklist for a new boss

1. Name its feeling in one or two everyday words.
2. Find the one habit in its fight that shows that feeling.
3. Write its four lines in both languages: enters, phase 2, beaten, you lose.
4. Say what the player carries away, as a stance or an element.
