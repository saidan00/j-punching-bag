/* ───── Fight rules ─────
   Pure: no drawing, no sound, no clock reads. reduce(state, action, rng) returns the new state and the events.
   Every attack is quick ('fast'), heavy or dodge-only ('dodge'), and each has a right answer:
     boss attacks   quick: parry, or guard at a small price. Heavy: only a perfect parry, a press a little off is just a guard, which costs a lot of stamina; a dodge does not help, it follows the player. Dodge-only, a grab for example: no guard and no parry stops it. A dodge takes no posture and leaves the player open for a moment
     boss attacks   a punch never stops an attack that has begun
     boss guards    a boss with guard.deflect throws back every punch while the guard is still going up. After that heavy pushes it open; quick hits bounce off, and too many of them get a fast counterattack. A boss may attack by itself when nobody opened it in time
     throw          a boss with throws picks up a player its grab has caught, in phase 2. Until they are back nothing counts: no button, no hit, no attack, no stamina
   Not done yet: elements. That field is only carried along. */
import { FOES } from './foes.ts';
import { MODES } from './modes.ts';
import type { AttackDef, AttackId, BeatDef, Foe } from './foes.ts';
import type { Mode } from './modes.ts';
import type { AttackType, Beat, CombatEvent, Hit, HitResolved, Side } from './events.ts';

export type { AttackDef, AttackId } from './foes.ts';

/** What every fight shares. What one boss does is its sheet in foes.ts, how forgiving a fight is (parry and dodge windows, what a punch does and costs) is its row in modes.ts */
export const TUNING = {
  my: 100, stMax: 100,
  tell: 0.27, // how long the tell comes before impact
  spam: 0.26, guardHold: 0.15, punchDrops: 0.3, // punchDrops: after a punch the held guard is down this long. Pressing guard again brings it up at once, mashing it does not
  dodge: {
    evade: 0.30, recover: 0.15, // out of reach, then back in place but not able to guard yet
    st: 22, hype: 4, perfectHype: 18,
    rest: 0.62, perfectRest: 0.95, yellowRest: 1, perfectYellowRest: 1.6, // flank open afterwards. yellow: after an attack that only a dodge answers
  },
  rest: { parry: 0.95, perfect: 1.25, block: 0.62, hurt: 0.5 }, // flank open after a combo
  wait: { land: 1.1, again: 1, stag: 0.8, guard: 0.12, rage: 0.5, thrown: 0.55, idle: [0.45, 1] as const, idlePhase2: 0.65 },
  parry: { hype: 13, perfectHype: 24, st: 18, perfectSt: 40, perfectPost: 1.7, maxHype: 99 },
  block: { chip: { fast: 0.06, heavy: 0.2, dodge: 1 } as Record<AttackType, number>, stun: 1, tiredHype: 0.6 }, // chip: part of the damage that still gets through a guard
  hurt: { stunned: 1.3, hype: 0.45, post: 12 },
  stagger: { at: 100, time: 3, hype: 15 },
  punch: {
    heavy: 1.25, mult: { stag: 2.3, open: 1.35, other: 0.42 }, // heavy: heavy hits hurt this much more
    beat: { gap: 0.15, early: 0.08 }, // the player's rhythm: seconds from one punch to the next, the same for every kind. early: a press this long before the beat still counts. See stances/beat.ts
    post: 2.6, lightPost: 1.1, openPost: 1.5,
    hype: 0.5, stagHype: 1.6, cap: 70, stagCap: 99,
  },
  rage: { roarAt: 0.95, end: 2 },
  decay: { hypeAfter: 2.5, hype: 4, postAfter: 2, post: 3.5 },
  regen: { idle: 25, guard: 7, pause: 0.8 }, // stamina per second. pause: none comes back for this long after a block or a dodge, or the bar would always be full again before the next attack
  finishHype: 100, rageFull: 100,
  loseRestartAfter: 0.5,
  combo: { window: 1.4, rage: 3.2, perHit: 0.09, cap: 20 }, // training mode
};

export type Status = 'drop' | 'idle' | 'atk' | 'guard' | 'open' | 'stag' | 'rage' | 'throw' | 'finish' | 'fin' | 'lose';
export interface SeqBeat { move: AttackId; wind: number; side: Side }

export interface DuelState {
  foe: Foe; // whom the player is fighting
  mode: Mode; // how forgiving this fight is
  status: Status; t: number; wait: number; clk: number;
  phase: number; round: number; hp: number; post: number; my: number; st: number; hype: number;
  seq: readonly SeqBeat[]; bi: number; bt: number; side: Side; n: number; last: string;
  told: boolean; swung: boolean; roared: boolean;
  hit: { move: AttackId; side: Side; at: number } | null; // the blow that has landed, still waiting for a late press
  press: number; used: number; spam: boolean; guard: boolean; hold: number; stun: number; quiet: number;
  parries: number;
  punched: number; // clk when the player last threw a punch
  dodge: number;  // clk when the last dodge began
  spent: number;  // clk when stamina was last spent
  made: number;   // attacks made in this phase
  grabs: number;  // made in this round
  guards: number; // made in this phase
  poked: number;  // quick hits that bounced off the guard it is holding now
  due: number;    // combos left until the next guard, for a boss with guard.every
}

export type Action =
  | { type: 'tick'; dt: number; raw: number; busy?: boolean } // dt: scene time, raw: real time, busy: a finisher is playing or the opponent is being dropped in
  | { type: 'guard'; down: boolean; offset?: number; busy?: boolean } // offset: scene time elapsed since the previous tick
  | { type: 'dodge'; offset?: number; busy?: boolean }
  | { type: 'player-hit'; hit: Hit; busy?: boolean } // hit.power: force, hit.type: quick or heavy
  | { type: 'punch-pressed'; kind?: AttackType }
  | { type: 'land' };

export type Rng = () => number; // [0,1)
export interface Step { state: DuelState; events: CombatEvent[] }

const fresh = (foe: Foe, mode: Mode) => ({
  foe, mode,
  status: 'drop' as Status, t: 0, phase: 1, hp: foe.hp, post: 0, my: TUNING.my, st: TUNING.stMax, hype: 0,
  seq: [] as readonly SeqBeat[], hit: null, press: -9, used: -9, stun: 0, punched: -9, dodge: -9, spent: -9, made: 0, grabs: 0, guards: 0, poked: 0, due: foe.guard.every?.[1] ?? 0,
});

export const createDuel = (foe: Foe = FOES.wooden, mode: Mode = MODES.overpressure): DuelState => ({
  ...fresh(foe, mode), wait: 1, clk: 0, round: 0, bi: 0, bt: 0, side: 1, n: 0, last: '',
  told: false, swung: false, roared: false, spam: false, guard: false, hold: 0, quiet: 0, parries: 0,
});

export const speedOf = (s: DuelState): number =>
  (s.phase > 1 ? s.foe.speed.phase2 : 1) * (1 + Math.min(s.round, s.foe.speed.rounds) * s.foe.speed.round);

/** Leaning away right now: nothing reaches the player, and the player cannot punch */
export const evading = (s: DuelState): boolean => s.clk - s.dodge < TUNING.dodge.evade;
/** From the dodge until the player can guard again */
export const offBalance = (s: DuelState): boolean => s.clk - s.dodge < TUNING.dodge.evade + TUNING.dodge.recover;
/** The guard is up and in place, so it stops a quick or heavy attack */
export const guarding = (s: DuelState): boolean => (s.guard || s.hold > 0) && !offBalance(s) && (s.press > s.punched && !s.spam || s.clk - s.punched >= TUNING.punchDrops);
export const attackOf = (s: DuelState, move: AttackId): AttackDef => s.foe.attacks[move];
export const bothArms = (K: AttackDef): boolean => !!K.both;
export const tellOf = (s: DuelState, move: AttackId): number => attackOf(s, move).tell ?? TUNING.tell;

/** What a punch costs in stamina right now */
export const punchCost = (s: DuelState, kind?: AttackType): number => kind === 'heavy' && s.status !== 'stag' ? s.mode.punch.st : 0;
/** While down, thrown, exhausted, dodging, or awaiting the finishing blow you cannot punch, and a heavy punch needs its stamina */
export const canPunch = (s: DuelState, kind?: AttackType): boolean => !(s.status === 'lose' || s.status === 'throw' || s.stun > 0 || s.status === 'finish' || evading(s)) && s.st >= punchCost(s, kind);

/** Press the finisher button. duel = null is training mode */
export function finisherGate(rage: number, duel: DuelState | null): 'ok' | 'not-finish' | 'rage-low' {
  if (duel && duel.status !== 'finish') return 'not-finish';
  return rage < TUNING.rageFull ? 'rage-low' : 'ok';
}

export interface Combo { hits: number; combo: number; best: number; last: number }
/** now is in seconds */
export function countHit(c: Combo, now: number): Combo {
  const combo = now - c.last < TUNING.combo.window ? c.combo + 1 : 1;
  return { hits: c.hits + 1, combo, best: Math.max(c.best, combo), last: now };
}
export const clampRage = (v: number): number => Math.max(0, Math.min(TUNING.rageFull, v));
/** The rage bar rises when punching the bag; mult is the punch's K.rage */
export const trainingRage = (rage: number, combo: number, mult = 1): number =>
  clampRage(rage + (TUNING.combo.rage + Math.min(combo, TUNING.combo.cap) * TUNING.combo.perHit) * mult);

type Out = CombatEvent[];

function go(s: DuelState, status: Status) { s.status = status; s.t = 0 }

function reset(s: DuelState) { Object.assign(s, fresh(s.foe, s.mode)) } // n, last, clk, quiet are kept as in the trial version

function restart(s: DuelState, out: Out) {
  s.round = 0; reset(s); go(s, 'idle'); s.wait = TUNING.wait.again;
  out.push({ type: 'round-start', data: { round: 0, mode: s.mode.id } });
}

const beatInfo = (s: DuelState): Beat => {
  const b = s.seq[s.bi];
  return { index: s.bi, move: b.move, type: attackOf(s, b.move).type, side: b.side };
};

function beat(s: DuelState, out: Out) {
  const side = (s.phase > 1 ? undefined : attackOf(s, s.seq[s.bi].move).arm) ?? s.side;
  s.seq = s.seq.map((b, i) => i === s.bi ? { ...b, side } : b);
  s.side = side === 1 ? -1 : 1; s.bt = 0; s.told = false; s.swung = false;
  out.push({ type: 'beat-start', data: beatInfo(s) });
}

/** Enter beat s.bi right away, without picking an attack. For the tutorial card and tests */
export function startBeat(state: DuelState): Step { const s = { ...state }, events: Out = []; beat(s, events); return { state: s, events } }

const isGrab = (s: DuelState, combo: string) => !!s.foe.combos[combo]?.some(b => attackOf(s, typeof b === 'string' ? b : b[0]).grab);

function attack(s: DuelState, rng: Rng, out: Out) {
  const F = s.foe, G = F.grab, pool = s.phase > 1 ? F.pool2 : s.grabs ? [...F.pool1, 'grab'] : F.pool1;
  let m: string;
  const first = s.phase > 1 ? F.teach2?.[s.made] : undefined;
  if (first) m = first;
  else if (s.n < F.teach.length && !s.round) m = F.teach[s.n];
  else if (!s.grabs && (s.phase > 1 || s.parries >= G.after && s.made >= G.from)) m = 'grab';
  else for (let i = 0; ; i++) {
    m = pool[rng() * pool.length | 0];
    if (i > 7 || !(isGrab(s, m) && isGrab(s, s.last)) && !(m === s.last && rng() < F.repeat)) break;
  }
  s.n++; s.made++; s.due--; s.last = m; if (isGrab(s, m)) s.grabs++;
  swingInto(s, F.combos[m], rng, out);
}

function swingInto(s: DuelState, combo: readonly BeatDef[], rng: Rng, out: Out) {
  s.seq = combo.map(d => {
    const [move, wind] = typeof d === 'string' ? [d, attackOf(s, d).wind] : d;
    return { move, wind, side: 1 as Side };
  });
  s.bi = 0; s.side = rng() < 0.5 ? -1 : 1; go(s, 'atk'); beat(s, out);
}

function next(s: DuelState, rest: number, out: Out) {
  if (s.status !== 'atk') return;
  if (++s.bi < s.seq.length) { beat(s, out); return }
  go(s, 'open'); s.wait = rest;
  out.push({ type: 'combo-end', data: { rest } });
}

/** Nothing to do right now: attack, or guard first if it is time for that */
function decide(s: DuelState, rng: Rng, out: Out) {
  const G = s.foe.guard, at = G.at[s.guards], E = s.phase === 1 ? G.every : undefined;
  if (E ? s.due > 0 : s.phase === 1 || at === undefined || s.made < at) { attack(s, rng, out); return }
  if (E) s.due = E[0] + (rng() * (E[1] - E[0] + 1) | 0);
  s.guards++; s.poked = 0; go(s, 'guard'); s.wait = G.time;
  out.push({ type: 'guard-up', data: {} });
}

function breakPosture(s: DuelState, out: Out) {
  go(s, 'stag'); s.post = 0; s.wait = TUNING.stagger.time; s.hype = Math.min(TUNING.parry.maxHype, s.hype + TUNING.stagger.hype);
  // as in the trial version: do not clear the pending s.hit
  out.push({ type: 'posture-break', data: {} }, { type: 'hype', data: { level: 3 } });
}

function lose(s: DuelState, out: Out) {
  s.my = 0; go(s, 'lose'); s.guard = false; s.hold = 0;
  out.push({ type: 'lose', data: {} });
}

/** The boss's attack has landed, becomes HitResolved. at: where the fist touches the player's hand */
function bossHit(s: DuelState, move: AttackId, side: Side, r: Pick<HitResolved, 'result' | 'damage' | 'posture' | 'kill' | 'perfect' | 'missed' | 'through' | 'chased'>): CombatEvent {
  return {
    type: 'hit-resolved',
    data: { move, by: 'boss', type: attackOf(s, move).type, at: [side * 0.15, -0.03, 2.66], dir: [0, 0, 1], power: 1, effect: 'blunt', side, ...r },
  };
}

function parry(s: DuelState, move: AttackId, side: Side, perfect: boolean, out: Out) {
  const P = TUNING.parry, K = attackOf(s, move);
  const gain = K.post * (perfect ? P.perfectPost : 1);
  s.parries++;
  s.hype = Math.min(P.maxHype, s.hype + (perfect ? P.perfectHype : P.hype)); s.quiet = 0;
  s.st = Math.min(TUNING.stMax, s.st + (perfect ? P.perfectSt : P.st)); s.post += gain;
  const broke = s.post >= TUNING.stagger.at;
  out.push(bossHit(s, move, side, { result: 'parried', damage: 0, posture: gain, kill: false, perfect }),
    { type: 'hype', data: { level: perfect ? 3 : 2 } });
  if (broke) breakPosture(s, out);
  else next(s, perfect ? TUNING.rest.perfect : TUNING.rest.parry, out);
}

function block(s: DuelState, move: AttackId, side: Side, out: Out, missed?: 'early' | 'late') {
  const K = attackOf(s, move), chip = K.dmg * TUNING.block.chip[K.type];
  s.st -= K.st; s.spent = s.clk; s.my -= chip;
  out.push(bossHit(s, move, side, { result: 'blocked', damage: chip, posture: 0, kill: s.my <= 0, ...missed ? { missed } : {} }));
  if (s.st <= 0) {
    s.st = 0; s.stun = TUNING.block.stun; s.guard = false; s.hold = 0; s.hype *= TUNING.block.tiredHype;
    out.push({ type: 'tired', data: {} });
  }
  if (s.my <= 0) lose(s, out); else next(s, TUNING.rest.block, out);
}

/** The player leaned out of the way. The dodge that just worked is used up: a perfect one lets the player act again at once */
function dodged(s: DuelState, move: AttackId, side: Side, perfect: boolean, out: Out) {
  const D = TUNING.dodge, yellow = attackOf(s, move).type === 'dodge';
  s.hype = Math.min(TUNING.parry.maxHype, s.hype + (perfect ? D.perfectHype : D.hype)); s.quiet = 0;
  if (perfect) s.dodge = -9;
  out.push(bossHit(s, move, side, { result: 'dodged', damage: 0, posture: 0, kill: false, perfect }), { type: 'hype', data: { level: perfect ? 3 : 2 } });
  next(s, yellow ? perfect ? D.perfectYellowRest : D.yellowRest : perfect ? D.perfectRest : D.rest, out);
}

/** wrong: the player did something, but it is no answer to this attack. 'through': guarded a dodge-only attack, 'chased': dodged a heavy attack */
function hurt(s: DuelState, move: AttackId, side: Side, out: Out, wrong?: 'through' | 'chased' | false) {
  const dmg = attackOf(s, move).dmg * (s.stun > 0 ? TUNING.hurt.stunned : 1), post = Math.max(0, s.post - TUNING.hurt.post);
  const posture = post - s.post;
  s.my -= dmg; s.hype *= TUNING.hurt.hype; s.quiet = 0; s.post = post;
  out.push(bossHit(s, move, side, { result: 'hit', damage: dmg, posture, kill: s.my <= 0, ...wrong ? { [wrong]: true } : {} }));
  if (s.my <= 0) lose(s, out);
  else if (s.phase > 1 && s.foe.throws && attackOf(s, move).grab) { // the rest of the string is dropped
    go(s, 'throw'); s.wait = s.foe.throws; s.guard = false; s.hold = 0;
    out.push({ type: 'thrown', data: { time: s.wait } });
  } else next(s, TUNING.rest.hurt, out);
}

/** Contact: dodge, parry, guard or get hit. over: the grace period for a late press has passed */
function resolve(s: DuelState, over: boolean, out: Out) {
  const { move, side, at } = s.hit!, d = at - s.press, M = s.mode, away = at - s.dodge; // positive d, away: pressed early
  const type = attackOf(s, move).type, heavy = type === 'heavy', leaned = away <= TUNING.dodge.evade && away >= -M.late;
  if (leaned && !heavy) { s.hit = null; dodged(s, move, side, Math.abs(away - M.dodge.perfectAt) <= M.dodge.perfect, out); return }
  if (type === 'dodge') { // no guard stops it
    if (over) { s.hit = null; hurt(s, move, side, out, (s.guard || s.hold > 0 || d <= M.early) && 'through') }
    return;
  }
  if (!s.spam && s.press !== s.used && d <= M.early && d >= -M.late) {
    s.used = s.press; s.hit = null;
    const off = d - M.perfectAt, perfect = Math.abs(off) <= (heavy ? M.perfectHeavy : M.perfect);
    if (perfect || !heavy) parry(s, move, side, perfect, out); else block(s, move, side, out, off > 0 ? 'early' : 'late');
    return;
  }
  if (guarding(s)) { s.hit = null; block(s, move, side, out); return }
  if (over) { s.hit = null; hurt(s, move, side, out, leaned && 'chased') }
}

function stepAttack(s: DuelState, dt: number, out: Out) {
  const b = s.seq[s.bi], K = attackOf(s, b.move), end = b.wind + K.strike, sp = speedOf(s);
  s.bt += dt * sp;
  if (!s.told && s.bt >= end - tellOf(s, b.move) * sp) { s.told = true; out.push({ type: 'tell', data: beatInfo(s) }) }
  if (s.bt < b.wind) return;
  if (!s.swung) { s.swung = true; out.push({ type: 'swing', data: beatInfo(s) }) }
  const p = (s.bt - b.wind) / K.strike;
  if (p >= 1 && !s.hit) { s.hit = { move: b.move, side: b.side, at: s.clk }; resolve(s, false, out) }
  else if (s.hit && s.clk - s.hit.at >= s.mode.late) resolve(s, true, out);
}

/** No health left: it waits for the finishing blow */
function down(s: DuelState, out: Out) {
  s.hp = 0; s.hit = null; go(s, 'finish'); s.hype = TUNING.finishHype;
  out.push({ type: 'finish-ready', data: {} }, { type: 'hype', data: { level: 5 } });
}
/** Skip the fight: straight to waiting for the finishing blow. The game itself never asks for it, see beaten() in target/target.ts */
export function beaten(state: DuelState): Step { const s: DuelState = { ...state, phase: state.foe.phase2At ? 2 : 1, stun: 0 }, events: Out = []; down(s, events); return { state: s, events } }

/** Skip phase 1: so little above its phase change that any punch that does damage brings it. Only for the Test Lab, see halved() in target/target.ts */
export function halved(state: DuelState): DuelState {
  const hp = state.foe.hp * state.foe.phase2At + 0.01;
  return state.foe.phase2At && state.phase === 1 && state.hp > hp && !['drop', 'fin', 'finish', 'lose'].includes(state.status) ? { ...state, hp } : state;
}

/** Make it start this combo right now, whatever it was doing, against a player with full health. two: in phase 2, without the roar if it was not there yet. null: not at this moment. Only for the Test Lab, see provoke() in target/target.ts */
export function provoked(state: DuelState, combo: string, two: boolean, rng: Rng): Step | null {
  const F = state.foe;
  if (!F.combos[combo] || !['idle', 'atk', 'open', 'guard', 'stag'].includes(state.status)) return null;
  const s: DuelState = { ...state, my: TUNING.my, hit: null }, events: Out = [];
  if (two && F.phase2At && s.phase === 1) { s.phase = 2; s.hp = Math.min(s.hp, F.hp * F.phase2At); s.made = s.guards = s.post = 0 }
  swingInto(s, F.combos[combo], rng, events);
  return { state: s, events };
}

/** Its attack out of a guard: the answer to punches, or what it does when nobody opened it */
const fromGuard = (s: DuelState, what: 'counter' | 'over'): BeatDef | undefined => { const G = s.foe.guard; return s.phase > 1 && G.two ? G.two[what] : G[what] };

/** The player's punch hits the boss */
function playerHit(s: DuelState, hit: Hit, rng: Rng, out: Out) {
  if (s.status === 'rage' || s.status === 'throw' || s.status === 'finish' || s.status === 'drop' || s.status === 'lose') return;
  const P = TUNING.punch, F = s.foe, G = F.guard, heavy = hit.type === 'heavy', open = s.status === 'open', stag = s.status === 'stag', hp0 = s.hp, post0 = s.post;
  const shut = s.status === 'guard', deflected = shut && s.t < (G.deflect ?? 0), bounced = shut && (!heavy || deflected), pushed = shut && !bounced;
  s.hp -= s.mode.punch.dmg * hit.power * (heavy ? P.heavy : 1) * (deflected ? 0 : bounced ? G.chip : (stag ? P.mult.stag : open ? P.mult.open : P.mult.other) * (heavy ? 1 : F.quick));
  s.post += bounced ? 0 : pushed ? G.breakPost : (heavy ? P.post : P.lightPost) * (open ? P.openPost : 1) * (stag ? 0 : 1);
  s.hype = Math.min(stag ? P.stagCap : P.cap, s.hype + (stag ? P.stagHype : P.hype)); // as in the trial version: above 70, a normal punch drops it back to 70
  const half = F.hp * F.phase2At, phase = half > 0 && s.phase === 1 && s.hp <= half, dead = !phase && s.hp <= 0;
  if (phase) s.hp = half;
  const damage = hp0 - Math.max(0, s.hp), posture = s.post - post0;
  out.push({ type: 'hit-resolved', data: { ...hit, result: bounced ? 'blocked' : pushed ? 'countered' : 'hit', damage, posture, kill: dead } }, { type: 'hype', data: { level: 1 } });
  if (phase) {
    s.phase = 2; s.made = 0; s.guards = 0; s.post = 0; s.hit = null; go(s, 'rage');
    out.push({ type: 'phase-change', data: { phase: 2 } }, { type: 'hype', data: { level: 4 } });
  } else if (dead) {
    down(s, out);
  } else if (s.post >= TUNING.stagger.at && !stag) breakPosture(s, out);
  else if (pushed) { go(s, 'open'); s.wait = G.breakRest; out.push({ type: 'guard-break', data: {} }) }
  else if (deflected) { out.push({ type: 'deflect', data: {} }); swingInto(s, [fromGuard(s, 'counter')!], rng, out) }
  else if (bounced && ++s.poked >= G.patience) swingInto(s, [fromGuard(s, 'counter')!], rng, out);
}

function tick(s: DuelState, dt: number, raw: number, busy: boolean, rng: Rng, out: Out) {
  s.clk += dt; s.t += dt; s.hold = Math.max(0, s.hold - raw); s.stun = Math.max(0, s.stun - dt);
  if (busy) { // a finisher is playing, or the opponent is falling
    if (s.status !== 'fin' && s.status !== 'drop') { go(s, 'fin'); s.guard = false; s.hold = 0 }
    return;
  }
  const sp = speedOf(s), W = TUNING.wait;
  if (s.status === 'atk') stepAttack(s, dt, out);
  else if (s.status === 'idle') { if (s.t >= s.wait) decide(s, rng, out) }
  else if (s.status === 'guard') {
    if (s.t >= s.wait / sp) {
      const over = fromGuard(s, 'over'); out.push({ type: 'guard-down', data: {} });
      if (over) swingInto(s, [over], rng, out); else { go(s, 'idle'); s.wait = W.guard }
    }
  }
  else if (s.status === 'open') {
    if (s.t >= s.wait / sp) { go(s, 'idle'); s.wait = (W.idle[0] + rng() * (W.idle[1] - W.idle[0])) / sp * (s.phase > 1 ? W.idlePhase2 : 1) }
  }
  else if (s.status === 'throw') { if (s.t >= s.wait) { go(s, 'idle'); s.wait = W.thrown } }
  else if (s.status === 'stag') { if (s.t >= s.wait) { go(s, 'idle'); s.wait = W.stag } }
  else if (s.status === 'rage') {
    if (s.t >= TUNING.rage.roarAt && !s.roared) { s.roared = true; out.push({ type: 'roar', data: {} }) }
    if (s.t > TUNING.rage.end) { s.roared = false; go(s, 'idle'); s.wait = W.rage }
  }
  if (s.status !== 'rage') s.roared = false;
  const D = TUNING.decay;
  s.quiet += dt;
  if (s.quiet > D.hypeAfter && s.status !== 'finish' && s.status !== 'stag') s.hype = Math.max(0, s.hype - D.hype * dt);
  if (s.quiet > D.postAfter && s.status !== 'stag') s.post = Math.max(0, s.post - D.post * dt);
  if (s.status !== 'throw' && !offBalance(s) && s.clk - s.spent >= TUNING.regen.pause) s.st = Math.min(TUNING.stMax, s.st + (s.guard || s.hold > 0 ? TUNING.regen.guard : TUNING.regen.idle) * dt);
}

export function reduce(state: DuelState, a: Action, rng: Rng): Step {
  const s: DuelState = { ...state }, out: Out = [];
  switch (a.type) {
    case 'tick': tick(s, a.dt, a.raw, !!a.busy, rng, out); break;
    case 'guard':
      if (!a.down) { s.guard = false; break }
      if (s.status === 'lose') { if (s.t > TUNING.loseRestartAfter) restart(s, out); break }
      if (a.busy || s.stun > 0) break;
      if (offBalance(s) || s.status === 'throw') { s.guard = true; break } // held: it goes up as soon as the player is back in place
      {
        const now = s.clk + (a.offset ?? 0);
        s.spam = now - s.press < TUNING.spam && s.used !== s.press;
        s.press = now; s.guard = true; s.hold = TUNING.guardHold;
        if (s.hit) resolve(s, false, out);
      }
      break;
    case 'dodge': {
      if (a.busy || s.stun > 0 || offBalance(s) || s.status === 'lose' || s.status === 'throw' || s.status === 'drop' || s.status === 'finish' || s.status === 'fin') break;
      if (s.st < TUNING.dodge.st) { out.push({ type: 'dodge', data: { side: s.side, ok: false } }); break }
      const b = s.status === 'atk' ? s.seq[s.bi] : null, side = (b ? -b.side : s.side) as Side; // away from the fist
      s.st -= TUNING.dodge.st; s.spent = s.clk; s.dodge = s.clk + (a.offset ?? 0); s.hold = 0;
      out.push({ type: 'dodge', data: { side, ok: true } });
      if (s.hit) resolve(s, false, out);
      break;
    }
    case 'player-hit': if (!a.busy) playerHit(s, a.hit, rng, out); break;
    case 'punch-pressed':
      if (s.status === 'lose') { if (s.t > TUNING.loseRestartAfter) restart(s, out) }
      else if (canPunch(s, a.kind)) { const cost = punchCost(s, a.kind); s.punched = s.clk; if (cost) { s.st -= cost; s.spent = s.clk } }
      else if (canPunch(s)) out.push({ type: 'winded', data: {} });
      break;
    case 'land': // the opponent just touched down: after a finisher, move to the next round
      if (s.status === 'fin') s.round++;
      reset(s); go(s, 'idle'); s.wait = TUNING.wait.land;
      out.push({ type: 'round-start', data: { round: s.round, mode: s.mode.id } });
      break;
  }
  return { state: s, events: out };
}
