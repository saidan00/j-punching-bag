/* ───── The numbers of each boss ─────
   What one boss does and how much it takes. What every fight shares (the player's own numbers) is TUNING in rules.ts, the parry and dodge windows and what a punch is worth are in modes.ts.
   A fight is given its sheet when it starts (createDuel) and keeps it to the end: the rules never ask which boss it is. Plain data only, the state of a fight is copied as it is. */
import type { AttackType, Side } from './events.ts';

/** st: stamina lost when guarding it, post: posture the boss loses when it is parried, tell: how long its tell comes before impact, TUNING.tell if left out. arm: in phase 1 always thrown by this arm; otherwise, and in phase 2, they take turns. both: thrown with both arms at once. grab: a hand that catches the player. It decides what follows a hit (throws) and when it may come (Foe.grab), not how it is answered: that is the type, always 'dodge' */
export interface AttackDef { type: AttackType; wind: number; strike: number; dmg: number; st: number; post: number; tell?: number; arm?: Side; both?: true; grab?: true }
export type AttackId = string;
export type BeatDef = AttackId | readonly [AttackId, number]; // [attack, its own wind-up]

export interface Foe {
  hp: number;
  phase2At: number; // the share of its health where phase 2 starts. 0: it has no second phase
  attacks: Readonly<Record<AttackId, AttackDef>>;
  combos: Readonly<Record<string, readonly BeatDef[]>>;
  teach: readonly string[]; pool1: readonly string[]; pool2: readonly string[]; // names of combos. teach: the first ones of the first round, in this order
  teach2?: readonly string[]; // the same as phase 2 opens, in every round: what is new comes first
  throws?: number; // in phase 2 an attack marked `grab` that lands throws the player away, any other yellow one just hurts: seconds until they are back on their feet in front of it. Nobody can do anything until then. Left out: it never throws
  grab: { after: number; from: number }; // phase 1 has no grab until the player has parried `after` times; then the first one comes as attack number `from` (counted from 0) or later. Phase 2 opens with one if it has not been seen yet
  repeat: number; // if it repeats the combo just used, redraw with this probability
  speed: { phase2: number; round: number; rounds: number };
  quick: number; // how much of a quick hit gets through its armor, 1 is all.
  guard: {
    at: readonly number[];              // in phase 2 it guards once it has made this many attacks, one guard for each number
    every?: readonly [number, number];  // in phase 1 it guards after this many combos, at least and at most. Left out: never
    deflect?: number;                   // seconds from raising the guard in which every punch, heavy ones too, is deflected and answered with the counterattack. Left out: never
    time: number; chip: number; patience: number; // chip: part of a quick hit that gets through. patience: quick hits it takes before the counterattack
    counter: BeatDef;                   // that counterattack
    over?: BeatDef;                     // the attack it makes when nobody opened its guard in time. Left out: it just lowers it
    breakRest: number; breakPost: number; // pushed open by a heavy hit
    two?: { counter: BeatDef; over?: BeatDef }; // what answers instead in phase 2, when it no longer has the attacks of phase 1
  };
}

const wooden: Foe = {
  hp: 420, phase2At: 0.5,
  attacks: {
    jab: { type: 'fast', wind: 0.52, strike: 0.11, dmg: 9, st: 6, post: 15 },
    hook: { type: 'heavy', wind: 0.62, strike: 0.15, dmg: 14, st: 26, post: 20 },
    slam: { type: 'heavy', wind: 0.98, strike: 0.16, dmg: 24, st: 45, post: 30 },
    grab: { type: 'dodge', wind: 0.80, strike: 0.16, dmg: 22, st: 0, post: 0, tell: 0.42, both: true, grab: true },
  },
  combos: {
    jab: ['jab'], slam: ['slam'], combo: ['jab', ['jab', 0.31], ['hook', 0.44]],
    flurry: ['jab', ['jab', 0.25], ['jab', 0.25], ['slam', 0.70]], feint: [['slam', 1.42]],
    grab: ['grab'], snatch: ['jab', ['grab', 0.60]],
  },
  teach: ['jab', 'jab', 'slam', 'combo'], pool1: ['jab', 'slam', 'combo', 'combo'], pool2: ['combo', 'flurry', 'slam', 'feint', 'grab', 'snatch', 'snatch'],
  grab: { after: 3, from: 3 }, repeat: 0.7,
  speed: { phase2: 1.14, round: 0.06, rounds: 5 },
  quick: 1,
  guard: { at: [2, 7], time: 1.5, chip: 0.1, patience: 2, counter: ['jab', 0.36], breakRest: 0.8, breakPost: 4 },
};

/* Boss 2. In phase 1 its shield is on its right arm (arm -1), so every attack but the grab belongs to one arm. In phase 2 the shield is gone: no more sweep and ram, both arms strike, and each new thing is shown once as it begins (teach2).
   Its quick hits in phase 2 are even: 0.38 + 0.12 seconds at 1.1 times the speed is one beat of its music (SONG2 in bosses/guardian/song.ts), and the heavy one that ends a string comes later than the beat.
   quick and guard are what it teaches: quick punches alone take so long that only a nearly perfect player survives them, a heavy hit on the shield opens the longest rest of the fight (bots.test.ts) */
const guardian: Foe = {
  hp: 720, phase2At: 0.5,
  attacks: {
    punch: { type: 'fast', wind: 0.60, strike: 0.12, dmg: 10, st: 7, post: 10, arm: 1 },
    sweep: { type: 'fast', wind: 0.70, strike: 0.15, dmg: 12, st: 9, post: 11, arm: -1 },
    ram: { type: 'heavy', wind: 0.80, strike: 0.17, dmg: 20, st: 36, post: 17, arm: -1 },
    hammer: { type: 'heavy', wind: 1.15, strike: 0.16, dmg: 27, st: 48, post: 21, arm: 1 },
    twin: { type: 'heavy', wind: 1.05, strike: 0.17, dmg: 32, st: 56, post: 25, both: true }, // phase 2 only, the hardest hit of the fight
    grab: { type: 'dodge', wind: 0.88, strike: 0.17, dmg: 22, st: 0, post: 0, tell: 0.42, both: true, grab: true },
  },
  combos: {
    punch: ['punch'], hammer: ['hammer'], pair: ['punch', ['sweep', 0.44]], roll: ['sweep', ['punch', 0.40], ['hammer', 0.86]],
    ram: ['ram'], crash: ['punch', ['ram', 0.70]], // the ram must not wait for an idle player: whoever keeps hitting the shield would never see it
    grab: ['grab'],
    drum: ['punch', ['punch', 0.38], ['punch', 0.38]], march: ['punch', ['punch', 0.38], ['punch', 0.38], ['hammer', 0.86]], // from here on phase 2
    smash: ['punch', ['punch', 0.38], ['twin', 0.94]], twin: ['twin'], snatch: ['punch', ['punch', 0.38], ['grab', 0.72]],
  },
  teach: ['punch', 'pair', 'ram', 'hammer'], pool1: ['hammer', 'ram', 'pair', 'roll', 'roll', 'crash'], pool2: ['drum', 'march', 'march', 'smash', 'twin', 'hammer', 'grab', 'snatch'],
  teach2: ['drum', 'twin'], throws: 5.4,
  grab: { after: 2, from: 3 }, repeat: 0.7,
  speed: { phase2: 1.1, round: 0.06, rounds: 5 },
  quick: 0.45,
  guard: { at: [2, 7], every: [1, 2], deflect: 0.3, time: 1.7, chip: 0.05, patience: 2, counter: ['sweep', 0.42], over: ['ram', 0.66], breakRest: 1.15, breakPost: 12,
    two: { counter: ['punch', 0.42], over: ['twin', 0.84] } },
};

export const FOES = { wooden, guardian } satisfies Record<string, Foe>;
