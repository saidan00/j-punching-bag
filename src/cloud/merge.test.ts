import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DEVICE_OPTS, PLAYER_OPTS, linkOf, readCloud, same, signIn, signOut, sync } from './merge.ts';
import { SAVE_VERSION } from '../core/save.ts';
import { win } from '../bosses/progress.ts';
import type { SaveData } from '../core/save.ts';
import type { Progress } from '../bosses/progress.ts';
import type { Rank } from '../combat/score.ts';

const V = SAVE_VERSION, copy = <T>(x: T): T => x === undefined ? x : JSON.parse(JSON.stringify(x));
/** Like the database: fields come back in another order */
const shuffle = (x: unknown): unknown => Array.isArray(x) ? x.map(shuffle) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).reverse().map(([k, v]) => [k, shuffle(v)])) : x;
/** A row in the cloud that only takes a write based on what is there now */
const cloud = () => { let row: unknown = null, rev = 0; return { read: () => ({ raw: shuffle(copy(row)), rev }), write(x: unknown, was: number) { if (was !== rev) return false; row = copy(x); rev++; return true }, get rev() { return rev } } };
type Cloud = ReturnType<typeof cloud>;
class Device {
  d: SaveData; constructor(d: SaveData = { v: V }) { this.d = d }
  in(id: string) { this.d = signIn(this.d, 'u', id); return this }
  set(opts: object) { this.d = { ...this.d, opts: { ...this.d.opts, ...opts } }; return this }
  win(boss: string, rank: Rank = 'B', time = 60) { this.d = { ...this.d, progress: win((this.d.progress ?? {}) as Progress, boss, rank, time).progress }; return this }
  /** cut: where the network dies */
  sync(c: Cloud, cut: '' | 'before' | 'after' = '') {
    const { raw, rev } = c.read(), r = sync(copy(this.d), raw); assert.ok(typeof r === 'object');
    if (r.send) { if (cut === 'before' || !c.write(r.send, rev)) return this; if (cut === 'after') return this }
    this.d = copy(r.save); return this;
  }
  get p() { return (this.d.progress ?? {}) as Progress }
}

test('a stance kept from before its reward moved reaches the other device', () => {
  const c = cloud(), a = new Device().in('a').win('wooden'); (a.d.progress as Progress).wooden!.gave = 'weaving'; a.sync(c);
  const b = new Device().in('b').win('wooden', 'A').sync(c); assert.equal(b.p.wooden?.gave, 'weaving'); assert.equal(b.p.wooden?.wins, 2); a.sync(c); assert.equal(a.p.wooden?.gave, 'weaving');
});
test('every setting of the game is either the player\'s or the device\'s', () => {
  const used = new Set<string>(), src = new URL('../', import.meta.url);
  for (const f of readdirSync(src, { recursive: true }) as string[]) if (/\.ts$/.test(f) && !/\.test\.ts$|^lab|^cloud/.test(f)) for (const m of readFileSync(new URL(f.replaceAll('\\', '/'), src), 'utf8').matchAll(/\bopts\.(\w+)/g)) used.add(m[1]!);
  const first = /export const opts=Object\.assign\(\{(.+?)\}/.exec(readFileSync(new URL('ui/actions.ts', src), 'utf8')); assert.ok(first);
  for (const m of first[1]!.matchAll(/(\w+):/g)) used.add(m[1]!);
  const known = [...Object.keys(PLAYER_OPTS), ...DEVICE_OPTS];
  assert.deepEqual([...used].filter(k => !known.includes(k)), []); assert.deepEqual(known.filter(k => !used.has(k)), []);
  assert.equal(new Set(known).size, known.length);
});

test('a guest is never sent', () => assert.equal(sync({ v: V, best: 9 }, null), 'signed-out'));
test('only the player\'s parts are sent', () => {
  const d = signIn({ v: V, opts: { sound: false, aa: false, pads: 'xbox', later: 1 }, best: 12, photoCfg: { zoom: 2 }, binds: { guard: 'KeyP' }, gem: 5 }, 'u', 'a'), r = sync(d, null);
  assert.ok(typeof r === 'object'); assert.deepEqual(r.send, { v: V, won: {}, opts: { sound: false }, binds: { guard: 'KeyP' }, best: 12 });
  const { link, ...rest } = r.save, { link: _, ...was } = d; assert.deepEqual(rest, was); // the device keeps everything it had
});
test('first sign-in: what the guest did joins the account, settings of the account stay', () => {
  const c = cloud(); new Device().in('a').set({ lang: 'en', stance: 'weaving' }).win('wooden', 'B', 50).sync(c);
  const b = new Device().set({ lang: 'vi', line: false, aa: false }).win('wooden', 'S', 70).in('b').sync(c);
  assert.deepEqual(b.p, { wooden: { wins: 2, rank: 'S', time: 50 } });
  assert.deepEqual(b.d.opts, { lang: 'en', line: false, aa: false, stance: 'weaving' });
});
test('two devices change different things offline: both changes stay', () => {
  const c = cloud(), a = new Device().in('a').set({ sound: true, lang: 'vi', fins: ['punch', 'kame', 'blaze'] }).sync(c), b = new Device().in('b').sync(c);
  a.set({ sound: false }); a.d.best = 30; b.set({ fins: ['spear', 'kame', 'blaze'] }); b.d.best = 44; a.sync(c); b.sync(c); a.sync(c);
  assert.deepEqual(a.d.opts, { sound: false, lang: 'vi', fins: ['spear', 'kame', 'blaze'] }); assert.deepEqual(b.d.opts, a.d.opts); assert.equal(a.d.best, 44);
});
test('both change the same setting: the last one to sync wins', () => {
  const c = cloud(), a = new Device().in('a').set({ lang: 'vi' }).sync(c), b = new Device().in('b').sync(c);
  a.set({ lang: 'en' }); b.set({ lang: 'fr' }); b.sync(c); a.sync(c); b.sync(c); assert.equal(b.d.opts!.lang, 'en');
});
test('a key layout is taken whole, never mixed', () => {
  const c = cloud(), a = new Device({ v: V, binds: { guard: 'KeyS', hook: 'KeyK' } }).in('a').sync(c), b = new Device().in('b').sync(c);
  a.d.binds = { guard: 'KeyK', hook: 'KeyS' }; b.d.binds = { guard: 'KeyS', hook: 'KeyP' }; a.sync(c); b.sync(c); a.sync(c);
  assert.deepEqual(a.d.binds, { guard: 'KeyS', hook: 'KeyP' });
});
test('a setting new in this version does not push aside what another device chose', () => {
  const c = cloud(), a = new Device().in('a').sync(c), b = new Device().in('b').sync(c); a.set({ words: false }).sync(c); b.set({ words: true }).sync(c); assert.equal(b.d.opts!.words, false);
});
test('syncing again sends nothing', () => {
  const c = cloud(), a = new Device().in('a').set({ sound: false }).win('wooden').sync(c), n = c.rev; a.sync(c).sync(c); assert.equal(c.rev, n); assert.equal(a.p.wooden!.wins, 1);
});
test('the answer is lost after the cloud took it: nothing counts twice', () => {
  const c = cloud(), a = new Device().win('wooden').win('wooden').in('a'), b = new Device().in('b');
  a.sync(c, 'after').sync(c, 'after'); b.sync(c); b.win('wooden').sync(c); a.win('wooden').sync(c, 'after').sync(c); b.sync(c);
  assert.equal(a.p.wooden!.wins, 4); assert.equal(b.p.wooden!.wins, 4);
});
test('out and in again on the same device: guest wins in between are added once', () => {
  const c = cloud(), a = new Device().in('a1').win('wooden').sync(c); a.d = signOut(a.d); assert.equal(linkOf(a.d), null); assert.deepEqual(a.p, {});
  a.win('wooden').in('a2').sync(c, 'after').sync(c); assert.equal(a.p.wooden!.wins, 2);
});
test('signing out leaves the device its own settings and the language', () => {
  const d = signOut({ v: V, opts: { lang: 'en', stance: 'weaving', aa: false }, binds: {}, best: 5, taught: ['wooden'], progress: { wooden: { wins: 1 } }, photoCfg: { zoom: 2 }, link: { user: 'u', device: 'a', base: null } });
  assert.deepEqual(d, { v: V, opts: { lang: 'en', aa: false }, photoCfg: { zoom: 2 } });
});
test('the row in the cloud is gone: it is written again', () => {
  const c = cloud(), a = new Device().in('a').set({ sound: false }).win('wooden').sync(c), r = sync(a.d, null);
  assert.ok(typeof r === 'object'); assert.ok(same(r.send, c.read().raw));
});
test('a newer game wrote it: an older one keeps its hands off', () => {
  const d = signIn({ v: V }, 'u', 'a'); assert.equal(sync(d, { v: V + 1, won: {} }), 'newer'); assert.equal(sync({ ...d, v: V + 1 }, null), 'newer');
});
test('a cloud copy from an older game goes through the same steps as the save', () => {
  const r = sync(signIn({ v: V }, 'u', 'a'), { v: 1, binds: { jab: 'KeyP' }, best: 3 }); assert.ok(typeof r === 'object');
  assert.equal(r.send!.v, V); assert.equal(r.save.binds!.straight, 'KeyP'); assert.equal('jab' in r.save.binds!, false);
});
test('nonsense from the cloud never reaches the save', () => {
  const d = signIn({ v: V, opts: { sound: true }, best: 4 }, 'u', 'a');
  for (const raw of ['x', 5, [], {}, { v: 'a' }, { v: V, opts: 'x', binds: [1], best: 'abc', taught: 3, progress: { wooden: 7 }, won: { a: { wooden: -4, x: 'y' }, b: 1 } }, { v: V, opts: { sound: 'loud', fins: 'kame', stance: {} } }]) {
    const r = sync(d, raw); assert.ok(typeof r === 'object'); assert.deepEqual({ ...r.save, link: 0 }, { ...d, link: 0 });
  }
});
test('wins without an owner are kept', () => { const c = readCloud({ v: V, progress: { wooden: { wins: 3 } } }); assert.ok(c && c !== 'newer'); assert.deepEqual(c.won, { '?': { wooden: 3 } }) });
test('order of fields does not count as a change', () => { assert.ok(same({ a: 1, b: [1, { c: 2, d: 3 }] }, { b: [1, { d: 3, c: 2 }], a: 1 })); assert.ok(!same({ a: 1 }, { a: 1, b: 2 })); assert.ok(!same([1, 2], [2, 1])) });

test('three devices, 400 random lives: no win lost, none counted twice, all end up the same', () => {
  let s = 1; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }, any = <T>(l: readonly T[]) => l[rnd() * l.length | 0]!;
  for (let life = 0; life < 400; life++) {
    const c = cloud(), ds = [0, 1, 2].map(() => new Device()), bosses = ['wooden', 'guardian'], wins: Record<string, number> = {}, fast: Record<string, number> = {}; let ids = 0, best = 0;
    for (let i = 0; i < 60; i++) {
      const d = any(ds), x = rnd();
      if (x < .3) { const b = any(bosses), t = 20 + (rnd() * 90 | 0); d.win(b, any(['S', 'A', 'B', 'C'] as const), t); wins[b] = (wins[b] ?? 0) + 1; fast[b] = Math.min(fast[b] ?? 999, t) }
      else if (x < .4) { const n = rnd() * 99 | 0; best = Math.max(best, n); d.d = { ...d.d, best: Math.max(d.d.best ?? 0, n) } }
      else if (x < .5) d.set({ lang: any(['vi', 'en']), aa: rnd() < .5 });
      else if (!linkOf(d.d)) d.in('d' + ids++);
      else if (x < .58) { const n = c.rev; d.sync(c); d.sync(c); if (c.rev >= n) d.d = signOut(d.d) } // everything is safe in the cloud, then out
      else if (x < .66) { const { raw, rev } = c.read(), r = sync(copy(d.d), raw); any(ds.filter(o => o !== d && linkOf(o.d)).concat(d)).sync(c); if (typeof r === 'object' && (!r.send || c.write(r.send, rev))) { if (r.send || c.rev === rev) d.d = copy(r.save) } } // another one gets in between
      else d.sync(c, any(['', '', 'before', 'after'] as const));
    }
    for (const d of ds) if (!linkOf(d.d)) d.in('d' + ids++);
    for (let n = 0; n < 2; n++) for (const d of ds) d.sync(c);
    for (const d of ds) {
      assert.deepEqual(Object.fromEntries(Object.entries(d.p).map(([b, r]) => [b, r.wins])), Object.fromEntries(Object.keys(d.p).map(b => [b, wins[b]])), 'life ' + life);
      assert.equal(Object.keys(d.p).length, Object.keys(wins).length); for (const b in d.p) assert.equal(d.p[b]!.time, fast[b]);
      assert.equal(d.d.best ?? 0, best); assert.equal(d.d.opts?.lang, ds[0]!.d.opts?.lang);
    }
  }
});
