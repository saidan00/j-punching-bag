import { test } from 'node:test';
import assert from 'node:assert/strict';
import { play } from './bots.ts';
import { FOES } from './foes.ts';
import { MODES } from './modes.ts';
import type { Bot, Report } from './bots.ts';
import type { Foe } from './foes.ts';
import type { AttackType } from './events.ts';

const HIT: AttackType[] = ['fast', 'heavy'], ALL: AttackType[] = [...HIT, 'dodge'];
const many = (bot: Bot, n = 60, foe?: Foe, mode = MODES.overpressure): Report[] => Array.from({ length: n }, (_, i) => play(bot, i + 1, foe, mode));
const wins = (r: Report[]) => r.filter(x => x.win).length / r.length;
const mean = (r: Report[], f: (x: Report) => number) => r.reduce((a, x) => a + f(x), 0) / r.length;
const right: Bot = { parry: HIT, dodge: ['dodge'], error: 0.07, miss: 0.05, punch: 'read' };

test('the right answer to every attack wins, even played sloppily', () => {
  const a = many(right), b = many({ ...right, error: 0.13, miss: 0.15 });
  assert.ok(wins(a) > 0.97, `careful ${wins(a)}`);
  assert.ok(wins(b) > 0.45, `sloppy ${wins(b)}`); // lower since red attacks cannot be interrupted, see docs/rules/combat.md
  const t = mean(a, r => r.time); assert.ok(t > 25 && t < 60, `takes ${t} seconds`);
});
test('doing one thing over and over loses', () => {
  for (const [name, bot] of Object.entries<Bot>({
    'guard mashed': { spam: 'guard', punch: 'open' }, 'dodge mashed': { spam: 'dodge', punch: 'open' }, 'guard held': { hold: true, punch: 'open' },
    'punches mashed': { punch: 'mash' }, 'quick punches mashed': { punch: 'quick' }, 'guard held, punches mashed': { hold: true, punch: 'mash' }, 'dodge and punches mashed': { spam: 'dodge', punch: 'mash' },
  })) assert.ok(wins(many(bot)) < 0.15, `${name} wins ${wins(many(bot))}`);
});
test('dodging everything loses, a heavy attack follows; dodging the rest is safe but slower than parrying; never dodging costs health', () => {
  assert.ok(wins(many({ dodge: ALL, error: 0.07, miss: 0.05, punch: 'open' })) < 0.15);
  const good = many(right), dodges = many({ parry: ['heavy'], dodge: ['fast', 'dodge'], error: 0.07, miss: 0.05, punch: 'open' }), never = many({ ...right, parry: ALL, dodge: [] });
  assert.ok(mean(dodges, r => r.time) > 1.08 * mean(good, r => r.time), `${mean(dodges, r => r.time)} against ${mean(good, r => r.time)}`);
  assert.ok(mean(never, r => r.health) < mean(good, r => r.health) - 0.1, `${mean(never, r => r.health)} against ${mean(good, r => r.health)}`);
});
test('the boss guards once or twice, and the player meets a grab', () => {
  const r = many(right);
  for (const x of r) { const g = x.events['guard-up'] ?? 0; assert.ok(g <= 2, `${g} guards`) }
  assert.ok(mean(r, x => x.events['guard-up'] ?? 0) >= 0.95);
  assert.ok(mean(r, x => (x.results['dodged!'] ?? 0) + (x.results.dodged ?? 0)) > 1.2);
});

const G = FOES.guardian, sloppy: Bot = { ...right, error: 0.13, miss: 0.15 };
test('boss 2: the right answers win in about a minute, mashing or doing one thing over and over loses', () => {
  const a = many(right, 60, G), b = many(sloppy, 60, G), t = mean(a, r => r.time);
  assert.ok(wins(a) > 0.97, `careful ${wins(a)}`); assert.ok(wins(b) > 0.1, `sloppy ${wins(b)}`); // hard on bad timing since phase 2, kept on purpose: see docs/rules/combat.md
  assert.ok(t > 40 && t < 65, `takes ${t} seconds`);
  for (const [name, bot] of Object.entries<Bot>({
    'guard mashed': { spam: 'guard', punch: 'open' }, 'dodge mashed': { spam: 'dodge', punch: 'open' }, 'guard held': { hold: true, punch: 'open' }, 'dodging everything': { dodge: ALL, error: 0.07, miss: 0.05, punch: 'open' },
    'punches mashed': { punch: 'mash' }, 'quick punches mashed': { punch: 'quick' }, 'heavy punches mashed': { punch: 'heavy' }, 'guard held, punches mashed': { hold: true, punch: 'mash' },
  })) assert.ok(wins(many(bot, 60, G)) < 0.1, `${name} wins ${wins(many(bot, 60, G))}`);
});
test('boss 2 teaches which attack to use: quick punches alone nearly always fail, against boss 1 they are enough', () => {
  const quick = (b: Bot, foe?: Foe) => many({ ...b, punch: 'onlyquick' }, 60, foe);
  assert.ok(wins(quick(sloppy, G)) < 0.1, `${wins(quick(sloppy, G))}`); assert.ok(wins(quick(right, G)) < 0.3, `${wins(quick(right, G))}`);
  assert.ok(wins(quick(right)) > 0.9, `${wins(quick(right))}`);
});
test('hammering punches all the time while answering well: fine against boss 1, the shield of boss 2 makes it a gamble', () => {
  const a = many({ ...right, punch: 'mash' }), b = many({ ...right, punch: 'mash' }, 60, G);
  assert.ok(wins(a) > 0.9, `${wins(a)}`); assert.ok(wins(b) < wins(many(right, 60, G)) - 0.2, `${wins(b)}`);
  assert.ok(mean(b, x => x.events.deflect ?? 0) > 3);
});
test('boss 2 raises its shield again and again, and the right player opens it nearly every time', () => {
  const r = many(right, 60, G), n = (k: string) => mean(r, x => x.events[k] ?? 0);
  assert.ok(n('guard-up') >= 3, `${n('guard-up')}`); assert.ok(n('guard-break') > 0.85 * n('guard-up'));
  assert.ok(mean(r, x => (x.results['dodged!'] ?? 0) + (x.results.dodged ?? 0)) > 0.8);
});

// Everything above is Overpressure. What the numbers were: docs/rules/combat.md
const EASY = MODES.leisure;
test('Pure Leisure: right answers win faster, bad timing is forgiven far more often', () => {
  for (const [foe, more] of [[FOES.wooden, 0.2], [G, 0.25]] as const) {
    const good = many(right, 60, foe, EASY), hard = many(right, 60, foe), a = wins(many(sloppy, 60, foe, EASY)), b = wins(many(sloppy, 60, foe));
    assert.ok(wins(good) > 0.97, `careful ${wins(good)}`); assert.ok(mean(good, r => r.time) < mean(hard, r => r.time));
    assert.ok(a > b + more, `sloppy ${a} against ${b}`);
  }
});
test('Pure Leisure: doing one thing over and over still loses, and boss 2 still asks for heavy punches', () => {
  for (const foe of [FOES.wooden, G]) for (const [name, bot] of Object.entries<Bot>({
    'guard mashed': { spam: 'guard', punch: 'open' }, 'dodge mashed': { spam: 'dodge', punch: 'open' }, 'guard held': { hold: true, punch: 'open' }, 'dodging everything': { dodge: ALL, error: 0.07, miss: 0.05, punch: 'open' },
    'punches mashed': { punch: 'mash' }, 'quick punches mashed': { punch: 'quick' }, 'heavy punches mashed': { punch: 'heavy' }, 'guard held, punches mashed': { hold: true, punch: 'mash' }, 'guard and punches mashed': { spam: 'guard', punch: 'mash' },
  })) assert.ok(wins(many(bot, 60, foe, EASY)) < 0.15, `${name} wins ${wins(many(bot, 60, foe, EASY))}`);
  assert.ok(wins(many({ ...sloppy, punch: 'onlyquick' }, 60, G, EASY)) < 0.1); assert.ok(wins(many({ ...right, punch: 'onlyquick' }, 60, G, EASY)) < 0.65);
});
