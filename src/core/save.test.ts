import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_VERSION, upgrade } from './save.ts';
const old = (o: Record<string, unknown>) => (k: string) => o[k];

test('new player: empty block, current version', () => assert.deepEqual(upgrade(null, old({})), { v: SAVE_VERSION }));
test('the loose keys are all gathered, nothing is lost', () => {
  const o = { opts: { sound: false, lang: 'en', fins: ['kame', 'rush', 'none'], stance: 'weaving' }, binds: { guard: 'KeyP', stance: null }, best: 41, photoCfg: { mode: 'wrap', zoom: 1.4 } };
  assert.deepEqual(upgrade(null, old(o)), { v: SAVE_VERSION, ...o, opts: { ...o.opts, difficulty: 'overpressure' } });
});
test('finisher choice from very old versions', () => {
  const fins = (opts: object) => (upgrade(null, old({ opts })).opts as any).fins;
  assert.deepEqual(fins({ fin: 'kame' }), ['kame', 'punch', 'blaze']);
  assert.deepEqual(fins({ cut: false }), ['none', 'punch', 'kame']);
  assert.deepEqual(fins({ cut: true }), ['punch', 'kame', 'blaze']);
  assert.equal(fins({ sound: true }), undefined); // left to the game's default
  assert.equal('fin' in upgrade(null, old({ opts: { fin: 'kame' } })).opts!, false);
});
test('with a save in place the loose keys are not read any more', () => assert.equal(upgrade({ v: 1, best: 9 }, old({ best: 99 })).best, 9));
test('broken loose keys are skipped', () => assert.deepEqual(upgrade(null, old({ opts: 'x', binds: [1], best: 'abc', photoCfg: 3 })), { v: SAVE_VERSION }));
test('a broken save is rebuilt from the loose keys', () => { for (const bad of ['x', 5, [], {}, { v: 'a' }, { v: -1 }]) assert.equal(upgrade(bad, old({ best: 7 })).best, 7) });
test('a save from a newer game keeps its version and unknown fields', () => assert.deepEqual(upgrade({ v: 99, best: 3, gem: 5 }, old({})), { v: 99, best: 3, gem: 5 }));

const keys = (b: object) => upgrade({ v: 1, binds: { jab: 'KeyF', cross: 'KeyJ', hookL: 'KeyD', hookR: 'KeyK', upL: 'KeyR', upR: 'KeyU', bodyL: 'KeyV', bodyR: 'KeyN', rage: 'Space', guard: 'KeyS', ...b } }, old({})).binds;
test('eight punch keys become four: a changed left hand layout is kept, right hand keys go away', () => {
  assert.deepEqual(keys({ jab: 'KeyP' }), { straight: 'KeyP', hook: 'KeyD', upper: 'KeyR', body: 'KeyV', rage: 'Space', guard: 'KeyS' });
  assert.deepEqual(keys({ hookL: null }), { straight: 'KeyF', hook: 'KeyK', upper: 'KeyR', body: 'KeyV', rage: 'Space', guard: 'KeyS' }); // the left one was empty: the right one stands in
});
test('left hand keys never touched: the new defaults apply', () => assert.deepEqual(keys({ guard: 'KeyP', cross: 'KeyM' }), { rage: 'Space', guard: 'KeyP' }));
test('who has beaten boss 1 before keeps Spirit Weaving, who has not gets nothing', () => {
  const p = (progress: unknown) => upgrade({ v: 2, progress } as object, old({})).progress;
  assert.deepEqual(p({ wooden: { wins: 2, rank: 'A', time: 50 } }), { wooden: { wins: 2, rank: 'A', time: 50, gave: 'weaving' } });
  assert.equal(p(undefined), undefined); assert.deepEqual(p({ wooden: { wins: 0 } }), { wooden: { wins: 0 } });
});
test('difficulty: who played before keeps the fight they know, a new player is left to the default of the game', () => {
  const was = (raw: object) => upgrade(raw, old({})).opts;
  assert.deepEqual(was({ v: 3, opts: { lang: 'en' } }), { lang: 'en', difficulty: 'overpressure' });
  assert.deepEqual(was({ v: 3, best: 4 }), { difficulty: 'overpressure' }); assert.deepEqual(was({ v: 3, opts: 'x' }), { difficulty: 'overpressure' });
  assert.equal(was({ v: 3 }), undefined);
  assert.deepEqual(was({ v: 4, opts: { difficulty: 'leisure' } }), { difficulty: 'leisure' }); assert.deepEqual(was({ v: 4, opts: { lang: 'en' } }), { lang: 'en' });
});
test('another action sits on a new default key: the old left hand layout stays instead', () => assert.deepEqual(keys({ guard: 'KeyL' }), { straight: 'KeyF', hook: 'KeyD', upper: 'KeyR', body: 'KeyV', rage: 'Space', guard: 'KeyL' }));
