/* ───── Boss 2: the clips of its tutorial cards, played by src/bosses/shared/duel/lesson.ts ─────
   Only what boss 1 did not teach: the shield. Seconds are real ones, a clip runs at about half speed; the rings are lit for the first .3 of the fight's own seconds (guard.deflect in src/combat/foes.ts) */
import type {Run} from '../shared/duel/types.ts';
export const CLIPS:Record<string,Run[]>={
  quick:[{punch:[[1,'fast'],[1.7,'fast']],rest:1.2}],
  rings:[{lit:true,punch:[[.8,'heavy']],rest:1.2},{punch:[[1.4,'heavy']],rest:1.8}],
};
