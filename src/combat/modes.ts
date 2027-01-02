/* ───── Difficulty ─────
   How forgiving a fight is toward the player: one row per mode, another mode is another row. What is the same in every mode is TUNING in rules.ts, what one boss does is its sheet in foes.ts, and no mode changes a boss: both teach the same rhythm.
   A fight is given its row when it starts (createDuel) and keeps it to the end: the rules never read Settings. Plain data only, the state of a fight is copied as it is.
   Limits, tested in modes.test.ts:
     early   shorter than the tell, so a parry answers the flash and is never a guess before it, and shorter than TUNING.spam, which counts as mashing
     late    also how long the game waits before a hit hurts: much above .08 every hit taken feels late
   How long a dodge is out of reach is not here: it is the movement itself, TUNING.dodge.evade */
export type ModeId = 'leisure' | 'overpressure';
export interface Mode {
  id: ModeId;
  early: number; late: number; // parry window: seconds before and after contact. late is also how late a dodge may come
  perfect: number; perfectAt: number; // perfectAt: center of the perfect parry, perfect: how far off it may be
  perfectHeavy: number; // the same for a heavy attack, where nothing but a perfect parry works
  dodge: { perfect: number; perfectAt: number }; // perfect dodge, measured like the perfect parry
  punch: { dmg: number; st: number }; // st: stamina of a heavy punch. Quick ones are free, and so is everything while the boss's posture is broken
}
/** In the order the player sees them */
export const MODES: Record<ModeId, Mode> = {
  leisure: {
    id: 'leisure', early: 0.22, late: 0.08, perfect: 0.11, perfectAt: 0.01, perfectHeavy: 0.09,
    dodge: { perfect: 0.13, perfectAt: 0.02 }, punch: { dmg: 2.5, st: 7 },
  },
  overpressure: {
    id: 'overpressure', early: 0.17, late: 0.055, perfect: 0.075, perfectAt: 0.01, perfectHeavy: 0.06,
    dodge: { perfect: 0.09, perfectAt: 0.02 }, punch: { dmg: 2.1, st: 10 },
  },
};
/** The mode of a new player */
export const FIRST_MODE: ModeId = 'leisure';
/** The row for what the save says; anything unknown is the mode of a new player */
export const modeOf = (id: unknown): Mode => MODES[typeof id === 'string' && Object.hasOwn(MODES, id) ? id as ModeId : FIRST_MODE];
