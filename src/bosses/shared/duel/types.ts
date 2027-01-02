// Types of a fight, visual part. Types only, import with import type
import type { DuelState, Status } from '../../../combat/rules.ts';
import type { Foe } from '../../../combat/foes.ts';
import type { Effect, HitResolved, Side } from '../../../combat/events.ts';
import type { Hold, Target } from '../../../target/target.ts';
import type { makeRig, Pose14 } from '../rig.ts';

type Bones = ReturnType<typeof makeRig>;
export interface React { back: number; twist: number; chip?: number[] } // back: knocked back, twist: torso twists, chip: color of the chips that fly off
/** Music: patterns of sixteenth notes in four layers, x is a hit. A drum is a sound of this fight, or one of the boss's own ('kit:name') */
export interface Song { bpm: number; vol: number; drums: Record<string, { on: readonly string[]; gain: number; note?: boolean }>; bass: readonly number[] } // note: plays the bass note of the bar, bass: one per bar

/** What the player sees while a grab throws them away (`throws` in combat/foes.ts). t: seconds since they were caught, time: how long it takes until they are back. Both are pure functions of t, except step */
export interface Ride {
  /** Where the eyes are, what they look at, how far the head is tilted (positive: to the left). low: how far the player's own hands have sunk out of the picture */
  cam(t: number, time: number): { at: number[]; look: number[]; roll: number; low: number };
  hands(t: number, time: number): boolean; // are the player's hands in the picture at all
  step(t: number, time: number, dt: number): void; // every frame: its body, the sounds
}

/** What a boss brings to a fight: its body, its poses, its voice. The rest of this folder is the same for every boss and never asks who it is */
export interface Fighter {
  foe: Foe;       // its numbers, src/combat/foes.ts
  face?: string;  // picture beside its health bar
  name(): string;
  body: {
    rig: Bones['rig']; kick: Bones['kick'];
    set(p: Pose14): void;
    spring(dt: number, skip?: number): void;
    fresh(): void;                  // at once back in guard pose, standing still
    fist(i: number): number[];      // where that fist is in the scene
    flash?(i: number, move: string): number[]; // where the tell flashes, if not on the fist
    local(p: number[]): number[];   // a point of the scene, in the numbers the rig gives a fist
  };
  pose: {
    idle(t: number): Pose14;
    windUp(move: string, side: Side): Pose14;
    swing(move: string, side: Side): Pose14;
    open: Pose14; shield: Pose14; opened: Pose14; broken: Pose14; beaten: Pose14; lost: Pose14; stand: Pose14; // stand: while a finisher plays
    slipped(grab: boolean, lean: number): Pose14; // it fell through the empty spot after a perfect dodge. grab: it was one, not just any yellow attack
    charge?: Pose14; roar?: Pose14;              // phase 2 begins
  }; // a boss whose body changes in phase 2 makes these getters, as the Guardian does
  heft: Record<string, number>; // spring stiffness while winding up each attack
  big: readonly string[];       // the attacks that shake the most
  /** Where the striking hand lands in the scene, and the point its path bends through: A is where it started, T where it lands, both as the rig has them */
  reach: { at(move: string, side: number): number[]; via(move: string, side: number, A: number[], T: number[]): number[] };
  wind(move: string, side: Side): void;  // the sound of winding up
  whoosh(move: string): [number, number]; // gain and rate of the swing
  react: Partial<Record<Effect, React>> & { blunt: React };
  bounce?(at: readonly number[], side: number): void; // a quick hit bounced off its guard. Left out: a plain clink
  struck?(at: readonly number[], side: number, e: { power: number; shut: boolean; open: boolean }): void; // the sound of its armor under a punch. shut: its guard took it, open: its posture is broken
  cue?: Record<string, string>;  // sounds of its own in place of the shared ones, by name
  song?: Song;
  hot: number[][];               // color of its core in each phase
  heat?(): number | null;        // overrides how much the background heats up
  step?(dt: number, raw: number): void;  // every frame, before the rules
  dress?(t: number): void;       // every frame while it waits for the finishing blow
  undress?(): void;
  rage?(): void;                 // phase 2 breaks out, just before pose.roar is taken: here its body changes
  burst?: number[];              // color of that burst, red if left out
  fx?(): void;                   // something see-through of its own, drawn over the boss and the hands every frame
  ride?: Ride;                   // for a boss that throws
  clips?: Record<string, Run[]>; // tutorial cards, lesson.ts
  /** Its body while a finisher plays */
  victim: { take(e: HitResolved): void; step(dt: number, raw: number): void; reset(): void; slump?(): number; hold(by: string): Hold };
  /** What is left of its Target: how it looks and where it stands */
  target: Pick<Target, 'id' | 'foot' | 'pose' | 'draw'> & Partial<Pick<Target, 'looks' | 'arena' | 'sun' | 'handLight' | 'surface' | 'pierceAt'>>; // surface: if a raised shield takes the punches further out
}
export type Answer = 'guard' | 'early' | 'dodge' | 'hold' | ''; // early: guards too soon for a heavy attack. hold: the guard is up from the start. Empty: does nothing
/** punch: instead of an attack it raises its guard, and the player throws these at it, [real seconds after that, quick or heavy]. lit: that guard keeps deflecting until the first one lands, however long it takes */
export interface Run { beats?: [string, number][]; punch?: [number, 'fast' | 'heavy'][]; lit?: true; answer?: Answer[]; set?: Partial<DuelState>; rest?: number } // no beats: only set the state, for example ready to be finished. rest: real seconds before the next run

/** An effect running in duel.fx. k: 0 flash, 1 shockwave ring, 2 contact flash, 9 spark burst */
export interface DuFx {
  k: number; at: () => readonly number[]; t: number; life: number; c: number[];
  r?: number; a?: number;                              // k < 9
  n?: number; v?: number; s?: number; sd?: number;     // k = 9
}

/** duel.s belongs to the rules; its fields can be read straight through duel (state in place of status), the rest belongs to the visuals */
export type Duel = Readonly<Omit<DuelState, 'status'>> & {
  readonly state: Status; readonly progs: object[];
  who: Fighter; // the boss in front of the player
  id: string; on: boolean; s: DuelState; rate: number; raw: number; from: number[] | null;
  hot: number[]; core: number; white: number; crack: number; fist: number[]; glow: number[][]; lean: number; leanTo: number; leanT: number; trail: number; tipT: number; gray: number; grayTo: number; grayK: number; slips: number; slow: number; cz: number; czTo: number; cr: number; lines: number; fx: DuFx[];
};
