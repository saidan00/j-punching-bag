/* ───── Progress through the bosses ─────
   Pure: which bosses are beaten, what that unlocks. Saved as `progress` (core/save.ts). Unlocking is worked out from the wins. When a reward moves to another boss, a step in core/save.ts writes it into `gave` of the old one, so whoever earned it there keeps it */
import { RANKS, better } from '../combat/score.ts';
import type { Rank } from '../combat/score.ts';

export interface BossCard {
  key: string;
  scene?: string;              // the boss's scene, missing while the boss is not made yet
  reward?: { stance?: string }; // for the first win
  par: number;                 // seconds a good player needs, for the rank
}
export interface Record { wins: number; rank?: Rank; time?: number; gave?: string } // gave: the stance this boss gave this player before that reward moved to another boss
export type Progress = { [boss: string]: Record };

/** A save can hold anything: keep only what makes sense */
export function readProgress(raw: unknown): Progress {
  const out: Progress = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const [k, v] of Object.entries(raw as { [k: string]: Partial<Record> | null })) {
    if (!v || typeof v !== 'object' || typeof v.wins !== 'number' || !(v.wins > 0)) continue;
    out[k] = { wins: Math.floor(v.wins), ...RANKS.includes(v.rank as Rank) ? { rank: v.rank } : {}, ...typeof v.time === 'number' && v.time > 0 ? { time: v.time } : {}, ...typeof v.gave === 'string' && v.gave && v.gave.length <= 40 ? { gave: v.gave } : {} };
  }
  return out;
}

export const beaten = (p: Progress, key: string): boolean => !!p[key]?.wins;

/** open: can be fought, locked: beat `after` first, soon: its turn has come but it is not made yet */
export function stateOf(list: readonly BossCard[], p: Progress, key: string): { state: 'open' | 'locked' | 'soon'; after?: string } {
  const i = list.findIndex(b => b.key === key), before = list[i - 1];
  if (before && !beaten(p, before.key)) return { state: 'locked', after: before.key };
  return { state: list[i]?.scene ? 'open' : 'soon' };
}

const kept = (p: Progress, stance: string): boolean => Object.values(p).some(r => r.gave === stance);
/** The stance the first win against this boss brings, undefined when there is none or the player has it from before */
export const giftOf = (b: BossCard, p: Progress): string | undefined => b.reward?.stance && !kept(p, b.reward.stance) ? b.reward.stance : undefined;

/** Stances that some boss gives as a reward and that are not won yet. They cannot be used against bosses; training always has everything */
export const lockedStances = (list: readonly BossCard[], p: Progress): string[] =>
  list.flatMap(b => { const gift = giftOf(b, p); return gift && !beaten(p, b.key) ? [gift] : [] });

export interface Won { progress: Progress; first: boolean; bestRank: boolean; bestTime: boolean }
export function win(p: Progress, key: string, rank: Rank, time: number): Won {
  const old = p[key], top = better(old?.rank, rank)!, fast = old?.time == null || time < old.time;
  return {
    progress: { ...p, [key]: { ...old, wins: (old?.wins ?? 0) + 1, rank: top, time: fast ? time : old!.time! } },
    first: !old, bestRank: !!old && top !== old.rank, bestTime: !!old && fast,
  };
}
