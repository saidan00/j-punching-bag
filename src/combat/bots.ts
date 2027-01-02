/* ───── Bots ─────
   Play a whole round on the rules alone, to check the balance: see bots.test.ts. Not part of the game.
   A bot sees what a player sees (the tell, the wind-up, the guard) and presses buttons with human-like errors; its punches take as long as the real ones */
import { FOES } from './foes.ts';
import { MODES } from './modes.ts';
import { TUNING, attackOf, canPunch, createDuel, reduce, tellOf } from './rules.ts';
import type { Foe } from './foes.ts';
import type { Mode } from './modes.ts';
import type { Action, DuelState } from './rules.ts';
import type { AttackType, HitResolved } from './events.ts';

export interface Bot {
  parry?: readonly AttackType[];  // answers these attacks with a parry
  dodge?: readonly AttackType[];  // and these with a dodge
  error?: number;                 // how far off the press is, in seconds, at most
  miss?: number;                  // chance not to react at all
  hold?: boolean;                 // keeps the guard up
  spam?: 'guard' | 'dodge';       // presses this over and over instead of watching
  /** Which punches and when. mash: all the time, any kind. open: only when the boss cannot answer. read: as open, but also opens guards with a heavy punch. onlyquick: as read, but with quick punches for everything */
  punch?: 'mash' | 'quick' | 'heavy' | 'open' | 'read' | 'onlyquick';
}
export interface Report { win: boolean; time: number; health: number; results: Record<string, number>; events: Record<string, number> }

export function random(seed: number): () => number {
  let a = seed * 2654435761 | 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
}
const FAST = { out: 0.11, gap: TUNING.punch.beat.gap }, HEAVY = { out: 0.16, gap: TUNING.punch.beat.gap }; // from the press to the hit, and until the next punch

/** One round, until one side is down or secs have passed */
export function play(bot: Bot, seed: number, foe: Foe = FOES.wooden, mode: Mode = MODES.overpressure, secs = 240): Report {
  const R = random(seed), dt = 1 / 60, results: Record<string, number> = {}, events: Record<string, number> = {};
  let s: DuelState = createDuel(foe, mode), key = '', plan: { what: 'guard' | 'dodge'; at: number } | null = null, ready = 0, off = -1, time = 0;
  let flying: { at: number; type: 'fast' | 'heavy' }[] = [];
  const act = (a: Action) => {
    const r = reduce(s, a, R); s = r.state;
    for (const e of r.events) {
      events[e.type] = (events[e.type] ?? 0) + 1;
      if (e.type !== 'hit-resolved') continue;
      const h = e.data as HitResolved; if (h.by !== 'boss') continue;
      const k = h.result + (h.perfect ? '!' : ''); results[k] = (results[k] ?? 0) + 1;
      if (h.result === 'hit') flying = []; // being hit stops the punch
    }
  };
  const throwIt = (want: 'fast' | 'heavy') => { const type = canPunch(s, want) ? want : 'fast', k = type === 'heavy' ? HEAVY : FAST; act({ type: 'punch-pressed', kind: type }); flying.push({ at: time + k.out, type }); ready = time + k.gap };
  act({ type: 'land' });
  while (time < secs && s.status !== 'finish' && s.status !== 'lose') {
    time += dt; act({ type: 'tick', dt, raw: dt });
    if (off >= 0 && time >= off) { act({ type: 'guard', down: false }); off = -1 }
    if (bot.hold && !s.guard) act({ type: 'guard', down: true });
    if (bot.spam && R() < 0.12) { act(bot.spam === 'guard' ? { type: 'guard', down: true } : { type: 'dodge' }); if (bot.spam === 'guard') off = time + 0.05 }
    if (s.status === 'atk') {
      const b = s.seq[s.bi], K = attackOf(s, b.move), id = s.n + ':' + s.bi + ':' + s.made;
      if (s.told && id !== key) { // the tell: decide now, press when it is about to land
        key = id; const what = bot.dodge?.includes(K.type) ? 'dodge' : bot.parry?.includes(K.type) ? 'guard' : null;
        plan = what && R() >= (bot.miss ?? 0) ? { what, at: time + tellOf(s, b.move) - 0.03 + (R() * 2 - 1) * (bot.error ?? 0) } : null;
      }
    }
    if (plan && time >= plan.at) { act({ type: plan.what, down: true } as Action); if (plan.what === 'guard') off = time + 0.08; plan = null }
    for (const p of flying.filter(p => p.at <= time)) act({ type: 'player-hit', hit: { move: p.type, by: 'player', type: p.type, at: [0, 0, 0], dir: [0, 0, -1], power: 1, effect: 'blunt' } });
    flying = flying.filter(p => p.at > time);
    if (!bot.punch || time < ready || !canPunch(s)) continue;
    const open = s.status === 'open' || s.status === 'stag';
    if (bot.punch === 'mash') throwIt(R() < 0.5 ? 'heavy' : 'fast');
    else if (bot.punch === 'quick') throwIt('fast');
    else if (bot.punch === 'heavy') throwIt('heavy');
    else if (open) throwIt(bot.punch === 'onlyquick' ? 'fast' : 'heavy');
    else if (bot.punch !== 'open' && s.status === 'guard' && s.t > Math.max(0.25, foe.guard.deflect ?? 0)) throwIt(bot.punch === 'onlyquick' ? 'fast' : 'heavy');
  }
  return { win: s.status === 'finish', time, health: Math.max(0, s.my) / TUNING.my, results, events };
}
