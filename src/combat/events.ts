/* ───── Fight events and a typed queue ─────
   Handled within the frame: the rules emit(), the loop calls flush(). Listener order is fixed by PRIORITY. */
import type { ElementId } from './elements.ts';
import type { ModeId } from './modes.ts';

export type AttackType = 'fast' | 'heavy' | 'dodge'; // what answers it, and so its color: blue, red, yellow. dodge: no guard stops it, whatever strikes. Whether it also catches the player is AttackDef.grab
export type Effect = 'blunt' | 'slash' | 'pierce' | 'burn' | 'freeze' | 'shock' | 'crush';
export type Vec3 = readonly [number, number, number];
export type Side = -1 | 1;

export interface Mark { kind: 'slash' | 'blade' | 'burn' | 'coil' | 'hole'; r: number; ang?: number; seed?: number; power?: number; side?: number; dir?: Vec3 }

/** An attack thrown: only describes the blow */
export interface Hit {
  move: string; by: 'player' | 'boss';
  type: AttackType; element?: ElementId;
  at: Vec3; dir: Vec3; power: number;
  effect: Effect;
  final?: boolean; // the finisher's closing blow
  side?: Side;     // which hand attacks; absent means magic or a finisher
  speed?: number;  // hand speed, decides how much posture is lost
  from?: Vec3;     // where the sparks burst from
  spot?: { ang: number; y: number }; // where on the body it hits: angle around the body, height
  dent?: number;   // how deep the dent is
  push?: number;   // fixed push force; if absent the target computes it from hand speed and its own momentum
  mark?: Mark;     // mark left on the body, printed only if the target supports it
  solo?: boolean;  // the attack handles its own sound, visuals, camera; only pushing the target and scoring remain
  tap?: boolean;   // one of a rapid series of jolts: push only, no score
  fatal?: boolean; // the blow that decides a finisher, when the target only breaks later (run through, launched). Sends 'last-blow'. A final hit does so by itself
  cmd?: any;       // the attack being thrown from hands.ts, for visuals and sound; the rules do not read it
}
/** The rules' answer */
export interface HitResolved extends Hit {
  result: 'hit' | 'blocked' | 'parried' | 'dodged' | 'countered'; // countered: the player's hit pushed a guard open
  damage: number;   // health the defender loses
  posture: number;  // how much the boss's posture changes (negative: decrease)
  kill: boolean;
  perfect?: boolean; // perfect parry or dodge
  missed?: 'early' | 'late'; // blocked only because the press was a little off: a heavy attack needs a perfect parry
  through?: boolean; // the player guarded or tried to parry, but only a dodge stops this attack
  chased?: boolean; // the player dodged, but a heavy attack follows
}

/** late: how many extra seconds the K.O text is delayed; mute: the attack plays its own explosion sound; pierce: the target stays whole, only run through */
export interface Finish { late?: number; mute?: boolean; pierce?: boolean }

/** Hype levels: 1 punch lands · 2 parry · 3 perfect parry, posture break · 4 phase change · 5 finishing blow */
export type HypeLevel = 1 | 2 | 3 | 4 | 5;

export interface Beat { index: number; move: string; type: AttackType; side: Side }

export interface CombatEvents {
  'hit-resolved': HitResolved;
  'finish': Finish;        // the finishing move is done hitting: target breaks, K.O text
  'last-blow': {};         // the finisher has landed the blow that decides it: from here on the body is lifeless. May come again with 'finish', so only switch something off with it
  'hype': { level: HypeLevel };
  'beat-start': Beat;      // the boss takes the wind-up pose
  'tell': Beat;            // the tell
  'swing': Beat;           // the boss swings
  'combo-end': { rest: number }; // combo over, the boss's flank is open
  'dodge': { side: Side; ok: boolean }; // the player dodges to that side; ok false: not enough stamina, nothing happens
  'guard-up': {};          // the boss guards
  'guard-down': {};        // the boss stops guarding by itself
  'guard-break': {};       // pushed open by a heavy hit
  'deflect': {};           // a punch ran into the guard while it was going up: no damage, the counterattack follows at once
  'thrown': { time: number }; // a grab has the player and throws them away: seconds until they are back
  'winded': {};            // not enough stamina for a heavy punch, nothing happens
  'tired': {};             // stamina ran out while guarding
  'posture-break': {};
  'phase-change': { phase: number };
  'roar': {};
  'finish-ready': {};
  'lose': {};
  'round-start': { round: number; mode: ModeId }; // mode: the difficulty this round is fought in
}

export type CombatEvent = { [K in keyof CombatEvents]: { type: K; data: CombatEvents[K] } }[keyof CombatEvents];

/** Smaller numbers run first. body: the target takes the force and marks. Score counts first because the camera needs the combo count; finish: the closing blow, after every part is done */
export const PRIORITY = { body: 5, score: 10, camera: 20, audio: 30, vfx: 40, target: 50, finish: 60 } as const;

export type Handler<T> = (data: T) => void;
export type OnError<M> = (error: unknown, type: keyof M, data: M[keyof M]) => void;

interface Sub { fn: Handler<any>; priority: number }

export class EventQueue<M extends object = CombatEvents> {
  private subs = new Map<keyof M, Sub[]>();
  private queue: { type: keyof M; data: M[keyof M] }[] = [];
  private flushing = false;
  private onError: OnError<M>;
  private limit: number;

  /** limit: maximum number of events in one flush; beyond that it is treated as an infinite loop */
  constructor(onError: OnError<M>, limit = 1000) { this.onError = onError; this.limit = limit }

  /** Equal priority runs in subscription order. Returns the unsubscribe function. */
  on<K extends keyof M>(type: K, fn: Handler<M[K]>, priority = 0): () => void {
    const sub: Sub = { fn, priority }, list = [...(this.subs.get(type) ?? []), sub].sort((a, b) => a.priority - b.priority);
    this.subs.set(type, list);
    return () => { this.subs.set(type, (this.subs.get(type) ?? []).filter(s => s !== sub)) };
  }

  emit<K extends keyof M>(type: K, data: M[K]): void { this.queue.push({ type, data }) }

  /** Events emitted during a flush are handled right away, queued after the pending ones */
  flush(): void {
    if (this.flushing) return; // nested call: the outer loop will handle it
    this.flushing = true;
    try {
      for (let i = 0; i < this.queue.length; i++) {
        const { type, data } = this.queue[i];
        if (i >= this.limit) {
          const recent = this.queue.slice(i - 6, i + 1).map(e => String(e.type)).join(' → ');
          throw new Error(`EventQueue: more than ${this.limit} events in one flush, is there a loop? (${recent})`);
        }
        // the listener array is never modified in place, so subscribing or unsubscribing midway only takes effect from the next event
        for (const s of this.subs.get(type) ?? []) {
          try { s.fn(data) }
          catch (error) { try { this.onError(error, type, data) } catch { /* a failing error report must not stop it either */ } }
        }
      }
    } finally { this.queue.length = 0; this.flushing = false }
  }
}

/** Puts the events returned by the rules into the queue */
export function emitAll(q: EventQueue<CombatEvents>, events: readonly CombatEvent[]): void {
  for (const e of events) q.emit(e.type, e.data as never);
}
