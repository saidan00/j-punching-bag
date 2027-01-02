import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_MODE, MODES, modeOf } from './modes.ts';
import { TUNING, createDuel, reduce } from './rules.ts';
import { FOES } from './foes.ts';
import type { Mode } from './modes.ts';
import type { DuelState } from './rules.ts';
import type { AttackType, CombatEvent, HitResolved } from './events.ts';

const L = MODES.leisure, O = MODES.overpressure, all = Object.values(MODES), near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a}, not ${b}`);
const step = (s: DuelState, dt: number) => reduce(s, { type: 'tick', dt, raw: dt }, () => 0.5);
const answers = (e: CombatEvent[]) => e.filter(x => x.type === 'hit-resolved').map(x => x.data as HitResolved);
/** A jab that has just landed at clk 10 */
const landed = (mode: Mode, o: Partial<DuelState> = {}): DuelState => ({ ...createDuel(FOES.wooden, mode), status: 'atk', clk: 10, seq: [{ move: 'jab', wind: 0.5, side: 1 }], bt: 2, told: true, swung: true, hit: { move: 'jab', side: 1, at: 10 }, ...o });
const guard = (s: DuelState, t: number) => reduce(s, { type: 'guard', down: true, offset: t - s.clk }, () => 0.5);

test('every row keeps the limits that make a parry an answer and not a guess', () => {
  for (const [id, m] of Object.entries(MODES)) {
    assert.equal(m.id, id);
    const tells = Object.values(FOES).flatMap(f => Object.values(f.attacks).map(a => a.tell ?? TUNING.tell));
    assert.ok(m.early < Math.min(...tells), `${id}: a press before the flash`); assert.ok(m.early < TUNING.spam, `${id}: reaches into mashing`);
    assert.ok(m.late <= 0.0801, `${id}: every hit taken feels late`);
    assert.ok(m.perfectAt + m.perfect < m.early, `${id}: nothing but perfect parries`); assert.ok(m.perfectHeavy < m.perfect);
    assert.ok(m.dodge.perfectAt + m.dodge.perfect < TUNING.dodge.evade);
  }
});
test('the windows of both modes, in seconds from the earliest to the latest press', () => {
  const windows = (m: Mode) => [m.early + m.late, ...[[m.perfectAt, m.perfect], [m.perfectAt, m.perfectHeavy], [m.dodge.perfectAt, m.dodge.perfect]].map(([at, r]) => at! + r! + Math.min(m.late, r! - at!))];
  [0.225, 0.14, 0.12, 0.165].forEach((x, i) => near(windows(O)[i]!, x)); [0.3, 0.2, 0.18, 0.23].forEach((x, i) => near(windows(L)[i]!, x));
});
test('Pure Leisure is more forgiving in everything', () => {
  for (const k of ['early', 'late', 'perfect', 'perfectHeavy'] as const) assert.ok(L[k] > O[k], k);
  assert.ok(L.dodge.perfect > O.dodge.perfect && L.punch.dmg > O.punch.dmg && L.punch.st < O.punch.st);
});
test('a press between the two windows is a parry in one mode and a block in the other, and a late one comes too late', () => {
  const early = 10 - (O.early + L.early) / 2, late = 10 + (O.late + L.late) / 2;
  assert.equal(answers(guard(landed(L), early).events)[0]!.result, 'parried'); assert.equal(answers(guard(landed(O), early).events)[0]!.result, 'blocked');
  assert.equal(answers(step(landed(O), late - 10).events)[0]!.result, 'hit'); assert.equal(answers(step(landed(L), late - 10).events).length, 0);
  assert.equal(answers(guard(landed(L), late).events)[0]!.result, 'parried');
});
test('one press answers one hit, also when the next one lands within the same window', () => {
  for (const m of all) {
    const s = guard(landed(m, { seq: [{ move: 'jab', wind: 0.5, side: 1 }, { move: 'jab', wind: 0.25, side: -1 }] }), 10).state; assert.equal(s.parries, 1);
    const r = step({ ...s, clk: 10.01, hit: { move: 'jab', side: -1, at: 10.01 }, guard: false, hold: 0, bt: 2, told: true, swung: true }, m.late + 0.001);
    assert.equal(answers(r.events)[0]!.result, 'hit', m.id);
  }
});
test('punches: damage and the price of a heavy one come from the row', () => {
  const s = { ...createDuel(FOES.wooden, L), status: 'open' as const, wait: 9 }, hit = (type: AttackType) => ({ move: 'x', by: 'player' as const, type, at: [0, 0, 0] as const, dir: [0, 0, -1] as const, power: 1, effect: 'blunt' as const });
  near(s.hp - reduce(s, { type: 'player-hit', hit: hit('heavy') }, () => 0.5).state.hp, L.punch.dmg * TUNING.punch.mult.open * TUNING.punch.heavy);
  near(s.st - reduce(s, { type: 'punch-pressed', kind: 'heavy' }, () => 0.5).state.st, L.punch.st);
});
test('a fight keeps its row through a new round and a rematch, and says which one it is', () => {
  const s = { ...createDuel(FOES.guardian, L), status: 'lose' as const, t: 9 }, again = reduce(s, { type: 'guard', down: true }, () => 0.5), next = reduce({ ...s, status: 'fin' }, { type: 'land' }, () => 0.5);
  for (const r of [again, next]) { assert.equal(r.state.mode, L); assert.equal((r.events.find(e => e.type === 'round-start')!.data as { mode: string }).mode, 'leisure') }
});
test('an unknown name in a save is the mode of a new player', () => {
  assert.equal(FIRST_MODE, 'leisure'); assert.equal(modeOf('overpressure'), O);
  for (const x of [undefined, null, 3, 'gone', 'toString']) assert.equal(modeOf(x), L);
});
