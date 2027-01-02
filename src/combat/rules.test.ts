import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING, attackOf, beaten, bothArms, canPunch, countHit, createDuel, finisherGate, guarding, halved, provoked, reduce, speedOf, startBeat, trainingRage } from './rules.ts';
import { FOES } from './foes.ts';
import { MODES } from './modes.ts';
import type { AttackDef, BeatDef, Foe } from './foes.ts';
import type { Action, AttackId, DuelState } from './rules.ts';
import type { CombatEvent, Hit, HitResolved } from './events.ts';

const rng = () => 0.5, M = MODES.overpressure; // what createDuel takes when nothing is said
const run = (s: DuelState, a: Action, r = rng) => reduce(s, a, r);
const tick = (s: DuelState, dt: number, busy = false) => run(s, { type: 'tick', dt, raw: dt, busy });
const duel = (o: Partial<DuelState> = {}): DuelState => ({ ...createDuel(), status: 'idle', ...o });
const types = (e: CombatEvent[]) => e.map(x => x.type);
const resolved = (e: CombatEvent[]) => e.find(x => x.type === 'hit-resolved')?.data as HitResolved | undefined;
const punch = (power = 1, type: 'fast' | 'heavy' = 'fast'): Hit => ({ move: 'straight', by: 'player', type, at: [0, 0, 0], dir: [0, 0, -1], power, effect: 'blunt' });
const hitBoss = (s: DuelState, power = 1, type: 'fast' | 'heavy' = 'fast') => run(s, { type: 'player-hit', hit: punch(power, type) });
const dodgeAt = (s: DuelState, t: number) => run(s, { type: 'dodge', offset: t - s.clk });
/** an attack that landed at clk=10, waiting for a late press */
const pending = (o: Partial<DuelState> = {}, move: AttackId = 'jab') => duel({
  status: 'atk', clk: 10, seq: [{ move, wind: 0.5, side: 1 }], bt: 2, told: true, swung: true, hit: { move, side: 1, at: 10 }, ...o,
});
const guardAt = (s: DuelState, t: number) => run(s, { type: 'guard', down: true, offset: t - s.clk });

test('parry: inside and outside both window edges', () => {
  const at = (early: number) => resolved(guardAt(pending(), 10 - early).events)!;
  assert.equal(at(M.early - 1e-6).result, 'parried');
  assert.equal(at(M.early + 1e-6).result, 'blocked');
  assert.equal(at(-M.late + 1e-6).result, 'parried');
  assert.equal(at(-M.late - 1e-6).result, 'blocked');
});
test('perfect parry: inside and outside ±perfect around perfectAt', () => {
  const at = (early: number) => resolved(guardAt(pending(), 10 - early).events)!.perfect;
  assert.equal(at(M.perfectAt + M.perfect - 1e-6), true);
  assert.equal(at(M.perfectAt + M.perfect + 1e-6), false);
  assert.equal(at(M.perfectAt), true);
});
test('a heavy attack can only be parried perfectly, a press a little off just blocks it', () => {
  const at = (early: number, move: AttackId) => { const r = resolved(guardAt(pending({}, move), 10 - early).events)!; return r.result + (r.perfect ? '!' : '') + (r.missed ?? '') }, T = M;
  for (const move of ['hook', 'slam'] as const) {
    assert.equal(at(T.perfectAt + T.perfectHeavy - 1e-6, move), 'parried!');
    assert.equal(at(T.perfectAt + T.perfectHeavy + 1e-6, move), 'blockedearly');
    assert.equal(at(T.early - 1e-6, move), 'blockedearly');
    assert.equal(at(T.perfectAt - T.perfectHeavy + 1e-6, move), 'parried!');
    assert.equal(at(T.perfectAt - T.perfectHeavy - 1e-6, move), 'blockedlate');
  }
  assert.equal(at(T.early - 1e-6, 'jab'), 'parried');
  const s = guardAt(pending({}, 'slam'), 10 - T.early + 1e-6).state; assert.ok(s.st < 60 && s.parries === 0);
});
test('normal and perfect parry: hype, stamina, posture, rest', () => {
  const a = guardAt(pending({ st: 50, quiet: 3 }), 9.85), b = guardAt(pending({ st: 50 }), 10);
  assert.deepEqual([a.state.hype, a.state.st, a.state.post, a.state.wait, a.state.quiet, a.state.status], [13, 68, 15, 0.95, 0, 'open']);
  assert.deepEqual([b.state.hype, b.state.st, b.state.post, b.state.wait], [24, 90, 25.5, 1.25]);
});
test('pressing rapidly is only a guard; far enough apart, or after a successful parry, it still parries', () => {
  const r = (press: number, used: number) => resolved(guardAt(pending({ press, used }), 10).events)!.result;
  assert.equal(r(10 - TUNING.spam + 0.001, -9), 'blocked');
  assert.equal(r(10 - TUNING.spam - 0.001, -9), 'parried');
  assert.equal(r(9.9, 9.9), 'parried');
});
test('no press: the hit lands only after late runs out', () => {
  let r = tick(pending(), M.late - 0.001);
  assert.equal(resolved(r.events), undefined);
  r = tick(r.state, 0.002);
  assert.equal(resolved(r.events)!.result, 'hit');
  assert.equal(r.state.my, 91);
  assert.equal(r.state.hit, null);
});
test('holding guard from earlier is a guard: costs stamina and a little health', () => {
  const r = tick(pending({ guard: true, press: 5, used: -9, hit: null, bt: 0.62 }), 0.02);
  assert.equal(resolved(r.events)!.result, 'blocked');
  assert.equal(r.state.st, 94);
  assert.equal(r.state.my, 100 - 9 * 0.06);
});
test('guarding a heavy attack costs far more than guarding a quick one', () => {
  const cost = (move: AttackId) => { const s = guardAt(pending({ press: 9.9, used: 9 }, move), 10).state; return [100 - s.st, 100 - s.my] }, [q, h] = [cost('jab'), cost('slam')];
  assert.ok(h[0] > 5 * q[0] && h[1] > 5 * q[1], JSON.stringify([q, h]));
});
test('stamina just ran out: exhausted, staggered, hype drops; with a little left, none of that', () => {
  const at = (st: number) => tick(pending({ st, hype: 50, guard: true, press: 1, hit: null, bt: 0.62 }), 0);
  const a = at(6), b = at(6.01);
  assert.ok(types(a.events).includes('tired'));
  assert.deepEqual([a.state.st, a.state.stun, a.state.guard, a.state.hype], [0, 1, false, 30]);
  assert.equal(canPunch(a.state), false);
  assert.ok(!types(b.events).includes('tired'));
  assert.equal(b.state.stun, 0);
});
test('while staggered: cannot guard, hits hurt more', () => {
  const s = pending({ stun: 0.5, post: 5 });
  assert.equal(guardAt(s, 10).state.guard, false);
  const r = tick(s, M.late + 0.001);
  assert.equal(r.state.my, 100 - 9 * 1.3);
  assert.equal(r.state.post, 0);
  assert.equal(resolved(r.events)!.posture, -5);
});
test('posture reaching exactly 100 breaks it, slightly short does not', () => {
  const at = (post: number) => guardAt(pending({ post }), 9.85);
  const a = at(85), b = at(84.999);
  assert.deepEqual([a.state.status, a.state.post, a.state.hype, a.state.wait], ['stag', 0, 28, 3]);
  assert.ok(types(a.events).includes('posture-break'));
  assert.equal(b.state.status, 'open');
  const c = hitBoss(duel({ post: 100 - 1.1 }));
  assert.equal(c.state.status, 'stag');
});
test('punching by state and weight', () => {
  const f = (status: DuelState['status'], type: 'fast' | 'heavy') => {
    const s = hitBoss(duel({ status, seq: [{ move: 'jab', wind: 1, side: 1 }] }), 1, type).state;
    return [+(420 - s.hp).toFixed(6), +s.post.toFixed(6), s.hype];
  };
  assert.deepEqual(f('idle', 'fast'), [0.882, 1.1, 0.5]);
  assert.deepEqual(f('open', 'heavy'), [3.54375, 3.9, 0.5]);
  assert.deepEqual(f('stag', 'heavy'), [6.0375, 0, 1.6]);
  assert.deepEqual(f('atk', 'fast'), [0.882, 1.1, 0.5]);
  for (const status of ['rage', 'finish', 'drop', 'lose'] as const) assert.equal(hitBoss(duel({ status })).events.length, 0);
  assert.equal(hitBoss(duel({ hype: 90 })).state.hype, 70);
});
test('a lethal hit in phase 1 only changes the phase; no hitting during the change; after that it can kill', () => {
  const a = hitBoss(duel({ hp: 211 }), 1000);
  assert.deepEqual([a.state.status, a.state.phase, a.state.hp, a.state.post], ['rage', 2, 210, 0]);
  assert.equal(resolved(a.events)!.kill, false);
  assert.equal(resolved(a.events)!.damage, 1);
  assert.equal(hitBoss(a.state, 1000).state.hp, 210);
  const b = hitBoss({ ...a.state, status: 'open' }, 1000);
  assert.deepEqual([b.state.status, b.state.hp, b.state.hype], ['finish', 0, 100]);
  assert.equal(resolved(b.events)!.kill, true);
  assert.equal(resolved(b.events)!.damage, 210);
  assert.equal(canPunch(b.state), false);
});
test('phase change: one roar at .95 seconds, over after 2 seconds', () => {
  let s = duel({ status: 'rage', phase: 2, t: 0 }), roars = 0;
  for (let i = 0; i < 21; i++) { const r = tick(s, 0.1); s = r.state; roars += types(r.events).filter(t => t === 'roar').length }
  assert.deepEqual([roars, s.status, s.wait, s.roared], [1, 'idle', 0.5, false]);
});
test('tutorial combo, tell before impact, sides alternate between beats', () => {
  let r = tick(duel({ wait: 0 }), 0.01);
  assert.deepEqual(types(r.events), ['beat-start']);
  assert.equal(r.state.last, 'jab');
  let tellAt = 0, n = 0;
  for (; !resolved(r.events); n++) { r = tick(r.state, 0.01); if (types(r.events).includes('tell')) tellAt = r.state.bt }
  assert.ok(Math.abs(tellAt - (0.52 + 0.11 - TUNING.tell)) < 0.011);
  assert.equal(r.state.status, 'open');
  const combo = tick(duel({ wait: 0, n: 3 }), 0.01).state;
  assert.deepEqual(combo.seq.map(b => [b.move, b.wind]), [['jab', 0.52], ['jab', 0.31], ['hook', 0.44]]);
  const second = tick({ ...combo, hit: { move: 'jab', side: 1, at: -1 }, bt: 1 }, 0).state;
  assert.equal(second.bi, 1);
  assert.equal(second.seq[1].side, -second.seq[0].side);
});
test('posture break by a punch while an attack is pending: s.hit remains as in the trial version', () => {
  assert.notEqual(hitBoss(pending({ post: 99 })).state.hit, null);
});
test('speed, decay when quiet, stamina recovery', () => {
  assert.equal(speedOf(duel({ phase: 2, round: 9 })), 1.14 * 1.3);
  const q = tick(duel({ quiet: 3, hype: 10, post: 10, st: 50, wait: 99 }), 0.5).state;
  assert.deepEqual([q.hype, q.post, q.st], [8, 8.25, 50 + TUNING.regen.idle / 2]);
  const g = tick(duel({ quiet: 0, hype: 10, guard: true, st: 99, wait: 99 }), 0.5).state;
  assert.deepEqual([g.hype, g.st], [10, 100]);
});
test('stamina waits a moment after a block or a dodge before it comes back', () => {
  const P = TUNING.regen.pause, blocked = guardAt(pending({ press: 9.9, used: 9 }), 10).state, dodge = dodgeAt(duel({ clk: 10 }), 10).state;
  for (const s of [blocked, dodge]) {
    const o = { ...s, guard: false, hold: 0, status: 'idle' as const, wait: 99, hit: null };
    assert.equal(tick(o, P - 0.01).state.st, s.st);
    assert.ok(tick(o, P + 0.01).state.st > s.st);
  }
});
test('defeat: a press after .5 seconds starts a rematch', () => {
  const lost = tick(pending({ my: 5 }), M.late + 0.001).state;
  assert.deepEqual([lost.status, lost.my], ['lose', 0]);
  assert.equal(run(lost, { type: 'punch-pressed' }).state.status, 'lose');
  for (const a of [{ type: 'punch-pressed' }, { type: 'guard', down: true }] as Action[]) {
    const s = run({ ...lost, t: 0.51, round: 2 }, a).state;
    assert.deepEqual([s.status, s.round, s.my, s.wait, s.guard], ['idle', 0, 100, 1, false]);
  }
});
test('finishing blow, finisher plays, the new opponent touches down and the next round starts', () => {
  const fin = duel({ status: 'finish', hype: 100, hp: 0, phase: 2 });
  assert.equal(finisherGate(100, fin), 'ok');
  assert.equal(finisherGate(100, duel()), 'not-finish');
  assert.equal(finisherGate(99, null), 'rage-low');
  const busy = tick(fin, 0.1, true).state;
  assert.equal(busy.status, 'fin');
  const r = run(busy, { type: 'land' });
  assert.deepEqual([r.state.status, r.state.round, r.state.hp, r.state.phase, r.state.wait], ['idle', 1, 420, 1, 1.1]);
  assert.equal(run(createDuel(), { type: 'land' }).state.round, 0);
});
test('the old state is not modified', () => {
  const s = pending(), copy = structuredClone(s);
  guardAt(s, 10); tick(s, 1); hitBoss(s);
  assert.deepEqual(s, copy);
});
test('training: combo within 1.4 seconds, rage bar is capped', () => {
  let c = countHit({ hits: 0, combo: 0, best: 0, last: -9 }, 0);
  c = countHit(c, 1.39); assert.equal(c.combo, 2);
  c = countHit(c, 2.8); assert.deepEqual([c.combo, c.best, c.hits], [1, 2, 3]);
  assert.equal(trainingRage(0, 30), 5);
  assert.equal(trainingRage(99, 1), 100);
});
test('dodge: inside and outside both edges, perfect around the contact', () => {
  const at = (early: number) => { const r = resolved(dodgeAt(pending(), 10 - early).events); return r && r.result + (r.perfect ? '!' : '') }, D = { ...TUNING.dodge, ...M.dodge };
  assert.equal(at(D.evade - 1e-6), 'dodged');
  assert.equal(at(D.evade + 1e-6), undefined); // back in reach too soon
  assert.equal(at(D.perfectAt + D.perfect - 1e-6), 'dodged!');
  assert.equal(at(D.perfectAt + D.perfect + 1e-6), 'dodged');
  assert.equal(at(-M.late + 1e-6), 'dodged!');
  assert.equal(at(-M.late - 1e-6), undefined);
});
test('a heavy attack cannot be dodged: it follows the player, a grab and a quick one do not', () => {
  const end = (move: AttackId, early = 0.02) => resolved(tick(dodgeAt(pending({}, move), 10 - early).state, M.late + 0.001).events);
  for (const move of ['hook', 'slam'] as AttackId[]) for (const early of [TUNING.dodge.evade - 0.01, 0.02]) assert.deepEqual([end(move, early)!.result, end(move, early)!.chased], ['hit', true]);
  assert.equal(resolved(tick(pending({}, 'slam'), M.late + 0.001).events)!.chased, undefined); // did nothing at all
  for (const move of ['jab', 'grab'] as AttackId[]) assert.equal(resolved(dodgeAt(pending({}, move), 9.98).events)!.result, 'dodged');
});
test('dodging costs stamina, takes no posture, and needs enough stamina', () => {
  const a = dodgeAt(pending({ post: 10 }), 9.8);
  assert.deepEqual([a.state.st, a.state.post, a.state.status, a.state.wait], [100 - TUNING.dodge.st, 10, 'open', TUNING.dodge.rest]);
  const b = dodgeAt(pending({ st: TUNING.dodge.st - 1 }), 9.8);
  assert.deepEqual([resolved(b.events), b.state.st, (b.events[0].data as { ok: boolean }).ok], [undefined, TUNING.dodge.st - 1, false]);
});
test('after a dodge the guard comes up late; a perfect dodge can act again at once', () => {
  const s = dodgeAt(duel({ clk: 9.9 }), 9.9).state;
  const early = guardAt(s, 9.95).state;
  assert.equal(early.press, -9);
  const wait = (t: number) => resolved(tick({ ...early, clk: 9.9 + t, seq: [{ move: 'jab', wind: 0.1, side: 1 }], bi: 0, bt: 1, status: 'atk', hit: null, dodge: 9.9 }, M.late).events)?.result;
  assert.equal(wait(TUNING.dodge.evade + 0.01), undefined); // not guarding yet: the blow is about to hurt
  assert.equal(wait(TUNING.dodge.evade + TUNING.dodge.recover + 0.01), 'blocked');
  assert.equal(canPunch(dodgeAt(duel(), 0).state), false);
  assert.equal(canPunch(dodgeAt(pending(), 10).state), true);
});
test('grab: neither parry nor guard stops it, a dodge does', () => {
  const end = (s: DuelState) => resolved(tick(s, M.late + 0.001).events);
  const parry = guardAt(pending({}, 'grab'), 10);
  assert.equal(resolved(parry.events), undefined);
  assert.deepEqual([end(parry.state)!.result, end(parry.state)!.through], ['hit', true]);
  assert.equal(end(pending({ guard: true, press: 5 }, 'grab'))!.through, true);
  assert.equal(end(pending({}, 'grab'))!.through, undefined);
  const away = dodgeAt(pending({}, 'grab'), 9.98);
  assert.deepEqual([resolved(away.events)!.result, away.state.status, away.state.wait], ['dodged', 'open', TUNING.dodge.perfectYellowRest]);
});
test('grab: its tell comes earlier; in phase 1 it only comes after some parries', () => {
  let r = { state: duel({ status: 'atk', seq: [{ move: 'grab', wind: 0.8, side: 1 }] }), events: [] as CombatEvent[] }, at = 0;
  while (!resolved(r.events)) { r = tick(r.state, 0.01); if (types(r.events).includes('tell')) at = r.state.bt }
  assert.ok(Math.abs(at - (0.96 - 0.42)) < 0.011);
  const first = (o: Partial<DuelState>) => tick(duel({ wait: 0, n: 9, made: 3, ...o }), 0.01).state.last;
  assert.equal(first({ parries: FOES.wooden.grab.after }), 'grab');
  assert.notEqual(first({ parries: FOES.wooden.grab.after - 1 }), 'grab');
  assert.notEqual(first({ parries: 9, made: 0 }), 'grab');
  assert.equal(first({ phase: 2, made: 0 }), 'grab'); // phase 2 opens with one if there was none yet
});
test('no punch stops an attack that has begun, quick or heavy, early or late', () => {
  for (const foe of Object.values(FOES)) for (const move of Object.keys(foe.attacks)) for (const left of [0.6, 0.1, -0.01]) for (const type of ['fast', 'heavy'] as const) {
    const r = hitBoss(duel({ foe, hp: foe.hp, status: 'atk', seq: [{ move, wind: 1, side: 1 }], bt: 1 - left, swung: left < 0 }), 1, type);
    assert.deepEqual([r.state.status, resolved(r.events)!.result], ['atk', 'hit'], `${move} ${left} ${type}`);
  }
});
test('the boss guards: heavy opens it, quick hits bounce off and get a counterattack', () => {
  const g = duel({ status: 'guard', phase: 2, hp: 200, wait: 1.5, guards: 1 });
  const a = hitBoss(g, 1, 'heavy');
  assert.deepEqual([resolved(a.events)!.result, a.state.status, a.state.post], ['countered', 'open', FOES.wooden.guard.breakPost]);
  let r = hitBoss(g);
  assert.deepEqual([resolved(r.events)!.result, r.state.status, r.state.post], ['blocked', 'guard', 0]);
  for (let i = 1; i < FOES.wooden.guard.patience; i++) r = hitBoss(r.state);
  assert.deepEqual([r.state.status, r.state.seq.length, r.state.seq[0].wind], ['atk', 1, FOES.wooden.guard.counter[1]]);
  const done = tick({ ...g, t: 2 }, 0.01);
  assert.deepEqual([done.state.status, types(done.events)], ['idle', ['guard-down']]);
});
test('the boss guards only in phase 2, at most as often as the tuning says', () => {
  assert.equal(tick(duel({ wait: 0, n: 9, made: 9 }), 0.01).state.status, 'atk');
  assert.equal(tick(duel({ wait: 0, n: 9, made: FOES.wooden.guard.at[0], phase: 2 }), 0.01).state.status, 'guard');
  assert.equal(tick(duel({ wait: 0, n: 9, made: 99, phase: 2, guards: FOES.wooden.guard.at.length }), 0.01).state.status, 'atk');
});
test('punching lowers a held guard for a moment; pressing guard again brings it up, mashing it does not', () => {
  const s = (o: Partial<DuelState>) => resolved(tick(pending({ guard: true, press: 5, ...o }), 0).events)?.result ?? resolved(tick(pending({ guard: true, press: 5, ...o }), 0.06).events)!.result;
  const up = (o: Partial<DuelState>) => guarding(duel({ clk: 10, guard: true, press: 5, ...o }));
  assert.equal(up({ punched: 9.9 }), false);
  assert.equal(up({ punched: 10 - TUNING.punchDrops }), true);
  assert.equal(up({ punched: 9.9, press: 9.95 }), true);
  assert.equal(up({ punched: 9.9, press: 9.95, spam: true }), false);
  assert.equal(s({ punched: 9.9 }), 'hit');
  assert.equal(run(duel({ clk: 4 }), { type: 'punch-pressed' }).state.punched, 4);
});

test('beaten: straight to waiting for the finishing blow, with a full bar', () => {
  const { state, events } = beaten({ ...createDuel(), status: 'idle' });
  assert.equal(state.status, 'finish'); assert.equal(state.hp, 0);
  assert.equal(finisherGate(state.hype, state), 'ok');
  assert.ok(events.some(e => e.type === 'finish-ready'));
});

const shielded = (o: Partial<DuelState> = {}) => duel({ foe: FOES.guardian, hp: FOES.guardian.hp, n: 9, ...o }), GS = FOES.guardian.guard;
test('boss 2 raises its shield after every one or two combos, already in phase 1', () => {
  const up = (o: Partial<DuelState>, r = rng) => run(shielded({ wait: 0, ...o }), { type: 'tick', dt: 0.01, raw: 0.01 }, r).state;
  assert.equal(up({ due: 1 }).status, 'atk'); assert.equal(up({ due: 1 }).due, 0);
  assert.equal(up({ due: 0 }).status, 'guard');
  assert.deepEqual([up({ due: 0 }, () => 0).due, up({ due: 0 }, () => 0.99).due], [...GS.every!]);
  assert.equal(createDuel(FOES.guardian).due, GS.every![1]); // not before the first attacks were seen
});
test('a punch that lands while the shield is going up is deflected, quick or heavy, and the sweep follows at once', () => {
  for (const type of ['fast', 'heavy'] as const) {
    const g = shielded({ status: 'guard', wait: GS.time, t: GS.deflect! - 0.01 }), r = hitBoss(g, 1, type);
    assert.deepEqual([r.state.status, r.state.seq[0].move, r.state.hp, r.state.post], ['atk', 'sweep', g.hp, g.post]);
    assert.ok(types(r.events).includes('deflect')); assert.equal(resolved(r.events)!.result, 'blocked');
  }
  assert.equal(hitBoss(duel({ status: 'guard', phase: 2, hp: 200, wait: 1.5 }), 1, 'heavy').state.status, 'open'); // boss 1 has no deflect
});
test('a heavy punch costs stamina, a quick one does not, and with the posture broken nothing does', () => {
  const C = M.punch.st, press = (o: Partial<DuelState>, kind: 'fast' | 'heavy') => run(duel({ clk: 4, ...o }), { type: 'punch-pressed', kind });
  const a = press({ st: 50 }, 'heavy').state; assert.deepEqual([a.st, a.spent, a.punched], [50 - C, 4, 4]);
  assert.equal(press({ st: 50 }, 'fast').state.st, 50); assert.equal(press({ st: 50, status: 'stag' }, 'heavy').state.st, 50);
  const low = press({ st: C - 1 }, 'heavy'); assert.deepEqual([low.state.st, low.state.punched, types(low.events)], [C - 1, -9, ['winded']]);
  assert.equal(canPunch(duel({ st: C - 1 }), 'heavy'), false); assert.equal(canPunch(duel({ st: C - 1 }), 'fast'), true);
});
test('the shield: a heavy hit opens it, quick hits bounce off until it sweeps, doing nothing gets a ram', () => {
  const g = shielded({ status: 'guard', wait: GS.time, t: GS.deflect });
  const open = hitBoss(g, 1, 'heavy');
  assert.deepEqual([open.state.status, open.state.wait, types(open.events).includes('guard-break')], ['open', GS.breakRest, true]);
  let r = hitBoss(g); assert.deepEqual([r.state.status, r.state.poked], ['guard', 1]);
  r = hitBoss(r.state); assert.deepEqual([r.state.status, r.state.seq[0].move, r.state.poked], ['atk', 'sweep', 2]);
  const end = tick({ ...g, t: GS.time }, 0.01);
  assert.deepEqual([end.state.status, end.state.seq[0].move, types(end.events)], ['atk', 'ram', ['guard-down', 'beat-start']]);
});
test('every attack of boss 2 comes in its normal strings, also for a player who never leaves the shield alone', () => {
  const F: Foe = FOES.guardian, used = (l: readonly string[]) => [...new Set(l.flatMap(c => F.combos[c].map(b => typeof b === 'string' ? b : b[0])))].sort();
  assert.deepEqual(used([...F.teach, ...F.pool1, 'grab']), Object.keys(F.attacks).filter(a => a !== 'twin').sort());
  assert.deepEqual(used([...F.teach2!, ...F.pool2]), ['grab', 'hammer', 'punch', 'twin']); // without its shield there is no sweep and no ram
  assert.ok(F.teach.includes('ram'));
});
test('the ram needs a perfect parry', () => {
  const hit = { ...pending({}, 'ram'), foe: FOES.guardian, seq: [{ move: 'ram', wind: 0.66, side: -1 as const }] };
  assert.equal(resolved(guardAt(hit, 10).events)!.result, 'parried');
  assert.equal(resolved(guardAt(hit, 10 - M.early + 0.001).events)!.result, 'blocked');
});
test('its shield arm throws the sweep and the ram, the other one the punch and the hammer, whatever came before', () => {
  for (const [move, side] of [['punch', 1], ['hammer', 1], ['sweep', -1], ['ram', -1]] as const) for (const last of [1, -1] as const)
    assert.equal(startBeat(shielded({ status: 'atk', side: last, seq: [{ move, wind: 1, side: 1 }] })).state.seq[0].side, side);
});
test('quick hits lose most of their force on its armor', () => {
  const lost = (o: Partial<DuelState>, type: 'fast' | 'heavy') => { const s = shielded(o); return s.hp - hitBoss(s, 1, type).state.hp }, P = { ...TUNING.punch, ...M.punch };
  assert.ok(Math.abs(lost({ status: 'open' }, 'fast') - P.dmg * P.mult.open * FOES.guardian.quick) < 1e-9);
  assert.ok(Math.abs(lost({ status: 'open' }, 'heavy') - P.dmg * P.mult.open * P.heavy) < 1e-9);
});
test('a boss without a second phase goes straight to the finishing blow', () => {
  const foe: Foe = { ...FOES.guardian, phase2At: 0 }, a = hitBoss(shielded({ foe, status: 'open', hp: 1 }), 10);
  assert.deepEqual([a.state.status, a.state.phase, a.state.hp], ['finish', 1, 0]);
  assert.equal(beaten(shielded({ foe })).state.phase, 1);
});
const second = (o: Partial<DuelState> = {}) => shielded({ phase: 2, hp: 300, ...o });
test('boss 2 at half health: the phase changes, guards are counted anew, and it opens with what is new, in every round', () => {
  const half = FOES.guardian.hp / 2, a = hitBoss(shielded({ status: 'open', hp: half + 1, guards: 6, made: 12 }), 100).state;
  assert.deepEqual([a.status, a.phase, a.hp, a.guards, a.made], ['rage', 2, half, 0, 0]);
  const next = (o: Partial<DuelState>) => tick(second({ wait: 0, ...o }), 0.01).state;
  for (const round of [0, 2]) for (const [made, name] of FOES.guardian.teach2!.entries()) assert.equal(next({ round, made }).last, name);
  assert.equal(next({ made: FOES.guardian.teach2!.length, guards: 1 }).last, 'grab');
});
test('halved, for the Test Lab: the next punch brings phase 2, even the weakest', () => {
  for (const foe of Object.values(FOES)) {
    const a = halved(shielded({ foe, hp: foe.hp })); assert.deepEqual([a.phase, hitBoss(a).state.phase], [1, 2]);
    for (const o of [{ phase: 2, hp: 300 }, { status: 'drop' as const }, { status: 'lose' as const }]) { const s = shielded({ foe, ...o }); assert.equal(halved(s), s) }
  }
  const one = shielded({ foe: { ...FOES.guardian, phase2At: 0 } }); assert.equal(halved(one), one);
});
test('provoked, for the Test Lab: a grab at once, in the phase it is in or in phase 2, and never in the middle of something else', () => {
  const a = provoked(shielded({ status: 'guard', my: 5 }), 'grab', false, rng)!, b = provoked(shielded({ status: 'idle' }), 'grab', true, rng)!;
  assert.deepEqual([a.state.status, a.state.seq[0].move, a.state.phase, a.state.my, types(a.events)], ['atk', 'grab', 1, TUNING.my, ['beat-start']]);
  assert.deepEqual([b.state.phase, b.state.hp], [2, FOES.guardian.hp / 2]);
  for (const status of ['drop', 'rage', 'throw', 'finish', 'fin', 'lose'] as const) assert.equal(provoked(shielded({ status }), 'grab', true, rng), null);
});
test('the drum guard of phase 2: at most twice, deflects every punch while it closes, then a heavy one opens it', () => {
  const g = second({ status: 'guard', wait: GS.time, t: GS.deflect }), up = (o: Partial<DuelState>) => tick(second({ wait: 0, grabs: 1, ...o }), 0.01).state.status;
  assert.deepEqual([up({ made: GS.at[0] }), up({ made: 99, guards: GS.at.length }), up({ made: GS.at[0] - 1, due: 0 })], ['guard', 'atk', 'atk']);
  for (const type of ['fast', 'heavy'] as const) {
    const r = hitBoss({ ...g, t: GS.deflect! - 0.01 }, 1, type);
    assert.deepEqual([r.state.status, r.state.seq[0].move, r.state.hp, r.state.post], ['atk', 'punch', g.hp, g.post]);
    assert.ok(types(r.events).includes('deflect'));
  }
  const open = hitBoss(g, 1, 'heavy'); assert.deepEqual([open.state.status, open.state.wait], ['open', GS.breakRest]);
  const two = hitBoss(hitBoss(g).state); assert.deepEqual([two.state.status, two.state.seq[0].move], ['atk', 'punch']);
  assert.equal(tick({ ...g, t: GS.time }, 0.01).state.seq[0].move, 'twin'); // nobody opened it
});
test('in phase 2 a grab that lands throws the player away, and nobody can do anything until they are back', () => {
  const grab = (o: Partial<DuelState>) => tick(shielded({ ...pending({}, 'grab'), foe: FOES.guardian, hp: 300, st: 40, ...o }), M.late + 0.001), a = grab({ phase: 2, seq: [{ move: 'grab', wind: 0.5, side: 1 }, { move: 'punch', wind: 0.5, side: 1 }] }), s = a.state;
  assert.deepEqual([s.status, s.wait, s.my], ['throw', FOES.guardian.throws, TUNING.my - FOES.guardian.attacks.grab.dmg]);
  assert.deepEqual(a.events.filter(e => e.type === 'thrown').map(e => e.data), [{ time: FOES.guardian.throws }]);
  assert.deepEqual([canPunch(s), hitBoss(s, 1, 'heavy').state.hp, hitBoss(s).events.length, dodgeAt(s, s.clk).events.length], [false, s.hp, 0, 0]);
  const held = guardAt(s, s.clk).state; assert.deepEqual([held.status, held.guard, held.hold], ['throw', true, 0]);
  const later = tick(held, FOES.guardian.throws! / 2).state; assert.deepEqual([later.status, later.st], ['throw', s.st]);
  const back = tick(later, FOES.guardian.throws! / 2 + 0.01).state; assert.deepEqual([back.status, back.wait, guarding(back)], ['idle', TUNING.wait.thrown, true]);
  assert.ok(!types(grab({ phase: 1 }).events).includes('thrown'));
  const dead = grab({ phase: 2, my: 5 }); assert.equal(dead.state.status, 'lose'); assert.ok(!types(dead.events).includes('thrown'));
});
test('a yellow attack that is no grab: only a dodge answers it, but it does not throw the player, count as a grab or need both arms', () => {
  const G = FOES.guardian, foe: Foe = { ...G, attacks: { ...G.attacks, thrust: { ...G.attacks.grab, both: undefined, grab: undefined } }, combos: { ...G.combos, thrust: ['thrust'] }, teach2: ['thrust'] };
  const thrust = (o: Partial<DuelState> = {}) => second({ ...pending({}, 'thrust'), foe, hp: 300, phase: 2, ...o }), hit = tick(guardAt(thrust(), 10).state, M.late + 0.001);
  assert.deepEqual([resolved(hit.events)!.result, resolved(hit.events)!.through, hit.state.my], ['hit', true, TUNING.my - G.attacks.grab.dmg]);
  assert.ok(hit.state.status !== 'throw' && !types(hit.events).includes('thrown'));
  const away = dodgeAt(thrust(), 9.98); assert.deepEqual([resolved(away.events)!.result, away.state.wait], ['dodged', TUNING.dodge.perfectYellowRest]);
  assert.equal(bothArms(attackOf(thrust(), 'thrust')), false);
  const first = tick(second({ foe, wait: 0, made: 0, grabs: 0, status: 'idle' }), 0.01).state; assert.deepEqual([first.last, first.grabs], ['thrust', 0]);
});
test('phase 2 of boss 2: both arms strike, its quick hits are even, the twin hammers need both arms and a perfect parry', () => {
  for (const move of ['punch', 'hammer']) for (const last of [1, -1] as const) assert.equal(startBeat(second({ status: 'atk', side: last, seq: [{ move, wind: 1, side: 1 }] })).state.seq[0].side, last);
  const winds = FOES.guardian.combos.drum.slice(1).map(b => b[1]); assert.ok(winds.length > 1 && winds.every(w => w === winds[0]));
  const hit = second({ ...pending({}, 'twin'), foe: FOES.guardian, hp: 300, phase: 2 });
  assert.deepEqual([bothArms(attackOf(hit, 'twin')), bothArms(attackOf(hit, 'grab')), bothArms(attackOf(hit, 'hammer'))], [true, true, false]);
  assert.equal(resolved(guardAt(hit, 10).events)!.result, 'parried'); assert.equal(resolved(guardAt(hit, 10 - M.early + 0.001).events)!.result, 'blocked');
});
test('every sheet fits together: combos, pools and counterattacks name attacks that exist', () => {
  for (const F of Object.values(FOES) as Foe[]) {
    const name = (b: BeatDef) => typeof b === 'string' ? b : b[0];
    for (const b of [...Object.values(F.combos).flat(), ...[F.guard, F.guard.two].flatMap(g => g ? [g.counter, ...g.over ? [g.over] : []] : [])]) assert.ok(F.attacks[name(b)], name(b));
    for (const c of [...F.teach, ...F.pool1, ...F.pool2, ...F.teach2 ?? [], 'grab']) assert.ok(F.combos[c], c);
    for (const a of Object.values(F.attacks) as AttackDef[]) assert.ok(!a.grab || a.type === 'dodge');
    for (const [id, a] of Object.entries(F.attacks)) assert.ok(a.wind + a.strike > (a.tell ?? TUNING.tell), id);
  }
});
