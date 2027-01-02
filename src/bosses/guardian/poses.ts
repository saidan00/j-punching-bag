/* ───── The Guardian's poses ─────
   Phase 1 is here, phase 2 in poses-two.ts; what this file exports is always the one it is in.
   Only where the body goes. guardian.ts hands them to the fight (../shared/duel/show.ts), and to the Test Lab one at a time.
   They come from the approved sheets, docs/bosses/guardian/source/moves.ts. L is the arm with the shield, on the left of the screen. In a strike the hand itself follows its path, see reach.ts.
   On a narrow screen the arms come in, or the tell would be off the picture */
import {REST,look,narrow} from './body.ts';
import {HELD2,idle2,slipped2,swing2,windUp2} from './poses-two.ts';
import type {Pose} from './body.ts';
import type {Side} from '../../combat/events.ts';
type One='punch'|'sweep'|'ram'|'hammer'|'grab';
export type Attack=One|'twin';
const two=()=>look.twoTo>.5;
/** Between attacks: slow and heavy. t: seconds */
export function idle(t:number):Pose{
  if(two())return idle2(t);
  const s=Math.sin(t*.8),b=Math.sin(t*1.9)*.014,n=narrow(),L=n?[-.44,-.22,.52]:REST.slice(8,11),R=n?[.50,.10,.56]:REST.slice(11,14);
  return{root:[s*.05,b,0],turn:[s*.06,.05+b*.7,-s*.02],head:[.04,-s*.06],L:[L[0]!,L[1]!+b,L[2]!],R:[R[0]!,R[1]!-b,R[2]!]}}
const WIND:Record<One,Pose>={
  punch:{root:[.03,-.03,-.10],turn:[.34,0,.04],head:[.04,-.28],L:[-.80,-.16,.46],R:[1.00,.40,.24]}, // the left fist back beside the shoulder
  sweep:{root:[-.03,0,-.08],turn:[-.34,0,-.05],head:[.04,.30],L:[-1.04,.22,.34],shield:[-1.5,.10]}, // the shield swings out, edge first
  ram:{root:[-.05,-.16,-.20],turn:[-.30,.24,-.06],head:[-.16,.26],L:[-.74,-.24,.34],R:[.56,.10,.50],shield:[-.20,.22]}, // crouched behind the shield
  hammer:{root:[0,.02,-.14],turn:[.14,-.12,0],head:[-.02,-.12],L:[-.78,-.16,.44],R:[.80,1.10,.20]}, // the left fist above the shoulder
  grab:{root:[0,.02,-.12],turn:[0,-.06,0],head:[-.02,0],L:[-.98,.56,.40],R:[.98,.56,.40],open:true},
},CLOSE:Partial<Record<One,Pose>>={
  punch:{L:[-.48,-.24,.46],R:[.70,.56,.14],turn:[.24,0,.04]},sweep:{L:[-.64,.26,.36],turn:[-.24,0,-.05],shield:[-1.2,.10]},ram:{L:[-.38,-.16,.40],turn:[-.18,.24,-.06]},
  hammer:{L:[-.46,-.24,.44],R:[.58,1.08,.20]},grab:{L:[-.70,.74,.34],R:[.70,.74,.34]},
};
/** s: the arm that strikes. In phase 1 each attack has its own */
export const windUp=(k:Attack,s:Side):Pose=>two()?windUp2(k,s):narrow()?{...WIND[k as One],...CLOSE[k as One]}:WIND[k as One];
export const swing=(k:Attack,s:Side):Pose=>two()?swing2(k,s):SWING[k as One];
/* Closer than on the sheets: the hand has to reach the player's */
const SWING:Record<One,Pose>={
  punch:{root:[0,-.10,1.00],turn:[-.38,.20,0],head:[-.10,.32],L:[-.84,-.20,.30]},
  sweep:{root:[-.05,-.10,.72],turn:[.26,.12,-.04],head:[-.06,-.20],R:[.84,0,.30],shield:[-6,.5]}, // a flat sweep to the right of the screen, the edge leads
  ram:{root:[0,-.12,.80],turn:[.16,.20,0],head:[-.18,-.10],R:[.76,-.02,.34],shield:[-.06,.10]},
  hammer:{root:[0,-.14,1.00],turn:[-.18,.32,0],head:[-.26,.14],L:[-.82,-.10,.32]},
  grab:{root:[0,-.10,.95],turn:[0,.18,0],head:[-.16,0],open:true},
};
/** After a perfect dodge it falls forward through the empty spot. lean: which way the player went */
export const slipped=(grab:boolean,lean:number):Pose=>two()?slipped2(grab,lean):grab?{root:[0,-.18,.50],turn:[lean*.18,.44,0],head:[.34,.10],L:[-.52,-.10,.66],R:[.46,-.10,.66],open:true}:
  {root:[0,-.12,.30],turn:[lean*.14,.30,0],head:[.24,0],L:[-.70,-.12,.50],R:[.52,0,.56],shield:[-.50,.16]};
const HELD={
  open:{root:[0,-.05,.06],turn:[.04,.16,0],head:[.14,0],L:[-.80,-.24,.40],R:[.64,-.06,.46],shield:[-.70,.10]}, // combo over, chest open
  shield:{root:[0,-.05,-.06],turn:[0,.10,0],head:[.10,0],L:[-.20,.27,.66],R:[.50,-.06,.44],shield:[.02,.04]}, // its rim covers the lower chin, never the eyes
  opened:{root:[.06,-.04,-.16],turn:[-.24,-.14,.09],head:[-.10,.16],L:[-1.00,.34,.34],R:[.74,.10,.40],shield:[-.95,.25]},
  broken:{root:[0,-.24,.06],turn:[.04,.36,.06],head:[.46,.12],L:[-.84,-.48,.34],R:[.72,-.46,.34],shield:[-.80,-.20]},
  beaten:{root:[0,-.22,.02],turn:[0,.28,.05],head:[.42,.10],L:[-.70,-.46,.32],R:[.68,-.50,.30]},
  lost:{root:[0,.03,.16],turn:[0,-.06,0],head:[-.10,0],L:[-.78,-.16,.40],R:[.66,-.16,.40]},
  stand:{turn:[0,0,0],head:[.20,0],L:[-.66,-.14,.46],R:[.62,-.06,.48]}, // while a finisher plays. The shield is gone by then
  charge:{root:[0,-.16,-.10],turn:[0,.34,0],head:[.34,0],L:[-.16,.10,.62],R:[.36,.02,.56],shield:[0,.10]}, // half its health is gone: bent over the shield, holding it in
  roar:{root:[0,0,-.10],turn:[0,-.10,0],head:[-.10,0]}, // never seen, the drum has burst by then
} satisfies Record<string,Pose>;
export type Still=keyof typeof HELD;
/** The poses that do not depend on an attack */
export const held=(k:Still):Pose=>two()?HELD2[k]():HELD[k];
