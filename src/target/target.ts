/* ───── Target: whatever stands in front, a punching bag or a boss ─────
   Shared code (loop, drawing, buttons, moves) only asks `target`, never who it is. To add a target, write an object following this interface, then setTarget(). */
import type { Hit, HitResolved, Vec3 } from '../combat/events.ts';

/** The target's body right now. Read only, moves aim by this; to move it use strike() or hold() */
export interface Body {
  readonly pos: number[];
  /** 3×3 orientation, column major. T: twist not applied, M: applied */
  readonly T: number[]; readonly M: number[];
  /** How many radians it is twisted around the vertical axis */
  readonly tw: number;
  /** Suspension point above the head */
  readonly anchor: number[];
  readonly flying: boolean;  // being flung from where it stands
  readonly broken: boolean;  // just taken down, breaking apart
  readonly moving: boolean;  // the old one is withdrawing or the new one is dropping in
}
/** p: position, R: orientation (with shrink already multiplied in), far: how much it is shrunk for distance, k: fragment scale-up */
/** back: color of the light from above and behind. side: of the lamps behind on both sides. core, coreC: a lamp on the boss, [x, y, z, brightness] and color. dim: how much darker the hands are, 0 to 1 */
export interface HandLight { back: number[]; side: number[]; core: number[]; coreC: number[]; dim: number }
export interface Flight { p: number[]; R: number[]; far: number; k: number }

/** Control of the target body that a finisher is borrowing. Once returned, calls have no effect */
export interface Hold {
  readonly by: string;
  /** Hold down: multipliers applied every frame. swing: swing momentum, angle: tilt, spin: twist momentum, twist: twist amount */
  still(k: { swing?: number; angle?: number; spin?: number; twist?: number }): void;
  /** Light shake: add to the momentum of the upper and lower body as [sideways, depth] */
  sway(top: [number, number], foot: [number, number]): void;
  /** Lift to height y and spin at speed spin */
  raise(y: number, spin: number): void;
  /** Fold the body around the hit point; v is fold momentum instead of fold amount */
  bend(z: number | null, v?: number): void;
  /** Smooth out every dent */
  smooth(): void;
  /** Fling it from where it stands and place it straight here, call again every frame. flat: body stretched straight */
  fly(f: Flight, flat?: boolean): void;
  /** Right before defeat(): how big the fragments are */
  shards(k: number): void;
  /** Hole (mark 'hole'): how brightly the hole mouth glows, how many more seconds it leaks */
  wound(w: { glow?: number; leak?: number }): void;
  release(): void;
}

export interface Target {
  id: string;
  /** A place to practice: hits fill the rage bar, finishers can be used any time, they can be previewed in Settings */
  training: boolean;
  readonly body: Body;
  /** Point on the body surface: angle around the body (0 is the player's side), height relative to mid body */
  surface(ang: number, y: number): number[];
  /** How high a piercing finisher goes through it, from the middle of the body. Left out: .20 */
  pierceAt?: number;
  /** The middle of the body's lowest edge (hem, soles), from mid body, in its frame: a finisher that draws a floor centers it there. Not part of `pendulum`, so every new body has to say it */
  readonly foot: readonly number[];
  /** Rules: how this blow lands, how much is lost. Only computes, changes nothing yet */
  resolve(hit: Hit): HitResolved;
  /** The body takes the force, dent and mark of every hit, including during finishers */
  take(e: HitResolved): void;
  /** The character's reaction to the hit just taken, chosen by the effect label. Not called while a finisher plays */
  react?(e: HitResolved): void;
  /** Lends the body to a finisher. Do not call directly, use hold() below */
  hold(by: string): Hold;
  /** Taken down: breaks apart in place; remove the old remains; bring the new one in, and on arrival set game.busy=false itself */
  shatter(): void;
  /** Taken down by a piercing blow: stays whole with the hole in it. Called instead of shatter(). Returns how much lower the K.O. text has to sit, so that it does not cover the hole */
  slump?(): number;
  leave(): void; renew(): void;
  /** Set the position when no finisher is holding it */
  pose(): void;
  /** Just finished dropping in, ready */
  landed?(): void;
  /** F is the playing finisher, or {} */
  draw(F: any): void;
  /** Chain, suspension cord: drawn with object shader o, before both hands */
  drawRig?(o: any, F: any, ball: (p: number[], r: number) => void): void;
  /** Transparent layer, after both hands */
  drawFx?(F: any): void;
  camera?(): void;
  /** Its own arena, painted over every pixel in place of the gym background, with stage.dark as brightness. Needs its shader in what ready() waits for */
  arena?(): void;
  /** The light of that arena, on the boss and on the player's hands alike, in the form of a finisher's sun(). Without it they stay under the gym lamps and look cut out */
  sun?(): { from: number[]; c: number[]; air: number[]; k: number; skin?: number };
  /** What else that arena does to the player's hands, and only to them. A finisher with a light of its own fades it out */
  handLight?(): HandLight;
  /** How much the background heats up, 0 to 1 */
  heat(): number;
  /** The player currently cannot punch (exhausted, down, awaiting the finishing blow, no stamina for a heavy one). kind: the punch that was pressed; if it can be thrown, this call also pays for it. May handle that press itself, for example press to rematch */
  stuck?(kind?: 'fast' | 'heavy'): boolean;
  guard?(on: boolean, at?: number): void;
  /** The player leans out of the way. at: when it was really pressed, like guard */
  dodge?(at?: number): void;
  /** The player's hand while guarding (h.phase === 'guard') */
  guardPose?(h: any): void;
  /** Tutorial cards: lessons lists them, demo plays one over and over (null: back to the fight, false: not now), lesson tells how far the clip is which button it is pressing, and which buttons the card is about */
  lessons?: readonly string[];
  demo?(id: string | null): boolean;
  lesson?: { readonly k: number; readonly press: string; readonly keys: readonly string[] };
  /** If a finisher cannot be used yet, returns the name of a hint in LANG */
  noFinisher?(): string | null;
  /** Skip the fight: wait for the finishing blow right now. Every boss needs it, the Test Lab (src/lab/) is built on it */
  beaten?(): void;
  /** For the Test Lab: the next punch that does damage brings phase 2. Called again and again, does nothing where it does not fit */
  halved?(): void;
  /** For the Test Lab: it starts this combo now. two: in phase 2. false: not possible at this moment, ask again */
  provoke?(combo: string, two: boolean): boolean;
  /** Ways to look at the body in the Test Lab: rows of buttons, by name. The first of each row is how it starts */
  looks?: Record<string, Record<string, () => void>>;
}

export let target: Target;
export const setTarget = (t: Target) => { releaseHold(); target = t };
export const surface = (ang: number, y: number) => target.surface(ang, y);

let held: Hold | null = null;
/** A finisher borrows the right to place the target. endFinisher() returns it; another move or scene taking it also returns it */
export const hold = (by: string): Hold => { releaseHold(); return held = target.hold(by) };
export const releaseHold = () => { held?.release(); held = null };

/** Gym background: dark 0 is a bright room, 1 a dark arena; blink flashes once */
export const stage = { dark: 0, blink: 0, hands: true }; // hands: whether the player's hands are drawn

type Step = (dt: number, raw: number) => void;
/** Per-frame work of each mode, run right before placing the target */
export const steps: Step[] = [];
