import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventQueue, PRIORITY, emitAll } from './events.ts';

type M = { a: number; b: number };
const make = (limit?: number) => {
  const errors: unknown[] = [];
  return { errors, q: new EventQueue<M>(e => errors.push(e), limit) };
};

test('listeners run by priority, ties in subscription order; only run on flush', () => {
  const { q } = make(), log: string[] = [];
  q.on('a', () => log.push('score'), PRIORITY.score);
  q.on('a', () => log.push('target'), PRIORITY.target);
  q.on('a', () => log.push('audio1'), PRIORITY.audio);
  q.on('a', () => log.push('audio2'), PRIORITY.audio);
  q.emit('a', 1);
  assert.deepEqual(log, []);
  q.flush();
  assert.deepEqual(log, ['score', 'audio1', 'audio2', 'target']);
});
test('emit during a flush: same flush, after the pending events', () => {
  const { q } = make(), log: string[] = [];
  q.on('a', n => { log.push('a' + n); if (n === 1) { q.emit('b', 9); q.flush(); log.push('after') } });
  q.on('b', n => log.push('b' + n));
  q.emit('a', 1); q.emit('a', 2); q.flush();
  assert.deepEqual(log, ['a1', 'after', 'a2', 'b9']);
});
test('an infinite loop throws a clear error, the next flush is still clean', () => {
  const { q } = make(20);
  let count = 0;
  const off = q.on('a', n => { count++; q.emit('a', n) });
  q.emit('a', 1);
  assert.throws(() => q.flush(), /more than 20 events.*a → a/);
  assert.equal(count, 20);
  q.flush();
  assert.equal(count, 20);
  off(); q.emit('a', 1); q.flush();
  assert.equal(count, 20);
});
test('unsubscribing removes only that one registration', () => {
  const { q } = make();
  let n = 0;
  const f = () => { n++ };
  const off = q.on('a', f); q.on('a', f);
  off(); off(); q.emit('a', 0); q.flush();
  assert.equal(n, 1);
});
test('one failing listener does not block the others, even when onError also fails', () => {
  const { q, errors } = make();
  let ran = 0;
  q.on('a', () => { throw new Error('x') });
  q.on('a', () => { ran++ });
  q.emit('a', 0); q.flush();
  assert.equal(ran, 1); assert.equal(errors.length, 1);
  const bad = new EventQueue<M>(() => { throw new Error('y') });
  bad.on('a', () => { throw new Error('x') }); bad.on('a', () => { ran++ });
  bad.emit('a', 0); bad.flush();
  assert.equal(ran, 2);
});
test('emitAll puts the rules\' events into the queue', () => {
  const q = new EventQueue(() => {}), got: number[] = [];
  q.on('round-start', d => got.push(d.round));
  emitAll(q, [{ type: 'round-start', data: { round: 3, mode: 'leisure' } }]); q.flush();
  assert.deepEqual(got, [3]);
});
