// Poses of the Fire Swordsman for its sheets. Numbers as in src/bosses/swordsman/body.ts: L is its right arm with the sword, on the left of the screen
import type {Pose} from './figure.ts';
/* ★ Approved on 2027-01-02 with the checked cut */
export const SIDE:Pose={root:[.03,-.05,-.14],turn:[-.43,.04,-.04],head:[.02,.38],L:[-.72,.06,.46],R:[.50,.06,.50],blade:[-1,.12,-.10]};
export const COIL:Pose={...SIDE,root:[.04,-.06,-.17],turn:[-.48,.04,-.05],head:[.02,.43]};
export const HALT:Pose={root:[0,-.06,.10],turn:[.06,.08,-.02],head:[.02,-.05],L:[-.04,-.04,.90],R:[.62,-.02,.34],blade:[-.90,.24,.34]};
export const HIGH:Pose={root:[0,.0,-.10],turn:[-.14,-.10,0],head:[.02,.12],L:[-.74,.72,.30],R:[.52,.02,.50],blade:[-.42,.90,-.10]};
export const CHOP:Pose={root:[0,-.12,.42],turn:[.10,.34,.02],head:[-.24,-.06],L:[-.20,-.50,.90],R:[.60,-.08,.30],blade:[-.10,.30,.95]};
export const CUT:Pose={root:[0,-.08,.40],turn:[.42,.12,.05],head:[.02,-.36],L:[.10,-.06,.94],R:[.66,-.10,.20],blade:[.95,-.02,.30]};
/* Drafts, not approved yet */
export const STAND:Pose={root:[0,-.04,-.04],turn:[.10,.06,0],head:[.06,-.08],L:[-.44,-.20,.66],R:[.52,-.10,.44],blade:[.88,.50,.10]};
export const BACK_WIND:Pose={root:[-.02,-.06,-.06],turn:[.46,.05,.04],head:[.02,-.40],L:[.14,.02,.88],R:[.66,-.16,.16],blade:[.97,.02,-.05]};
export const BACK_CUT:Pose={root:[.06,-.08,.28],turn:[-.34,.12,-.05],head:[.02,.30],L:[-.14,-.06,.95],R:[.58,-.06,.40],blade:[-.82,.52,.20]};
/* ★ The thrust (2027-01-02): the hand holds the sword as in the approved pose Thrust of src/bosses/swordsman/swordsman.ts, thumb forward and knuckles down, but the blade comes at a slant as drawn here, never straight on */
export const THRUST_WIND:Pose={root:[.02,-.08,-.14],turn:[-.42,.06,0],head:[.02,.38],L:[-.62,-.02,.10],R:[.74,.18,.52],blade:[.30,.10,.94],thrust:true};
export const THRUST:Pose={root:[0,-.10,.50],turn:[.30,.16,0],head:[-.06,-.28],L:[-.34,.06,1.03],R:[.64,-.16,.10],blade:[.17,.10,.97],thrust:true};
export const SHEATHED:Pose={root:[0,-.14,-.06],turn:[.34,.16,0],head:[-.06,-.30],L:[0,0,0],R:[.44,-.20,.30],blade:[0,1,0],sheathed:0};
export const DRAWN:Pose={root:[.06,-.06,.30],turn:[-.30,.06,-.06],head:[.02,.28],L:[-.50,.12,.86],R:[.52,-.14,.36],blade:[-.74,.62,.25]};
export const GRAB_WIND:Pose={root:[0,-.02,-.12],turn:[.30,-.02,0],head:[-.02,-.26],L:[-.62,-.34,.34],R:[.86,.48,.30],blade:[-.34,-.85,.20],open:true};
export const GRAB:Pose={root:[0,-.08,.45],turn:[-.34,.16,0],head:[-.06,.30],L:[-.68,-.34,.20],R:[.34,-.02,1.05],blade:[-.55,-.60,.10],open:true};
export const EMPTY_WIND:Pose={...HIGH,turn:[.24,-.06,0],head:[.02,-.22],R:[.88,.44,.30],open:true};
export const EMPTY:Pose={...HIGH,root:[0,-.06,.42],turn:[-.26,.12,0],head:[-.04,.22],L:[-.80,.66,.20],R:[.34,-.02,1.05],open:true};
export const GUARD:Pose={root:[0,-.06,-.08],turn:[.04,.06,0],head:[.06,-.02],L:[-.50,.12,.62],R:[.50,.30,.56],blade:[.95,.16,.10]};
export const OPENED:Pose={root:[.06,-.03,-.20],turn:[-.24,-.16,.08],head:[-.06,.20],L:[-.92,.40,.34],R:[.72,.16,.34],blade:[-.62,.78,.05]};
export const ROAR:Pose={root:[0,.0,-.40],turn:[0,-.16,0],head:[-.06,0],L:[-.90,-.30,.36],R:[.90,-.30,.36],blade:[-.26,.97,.10],fist:[.26,.97,.10]};
/* ★ Approved on 2027-01-02. X cut: down from its left shoulder, then down from its right */
export const X_LEFT:Pose={root:[0,-.02,-.10],turn:[.34,-.06,0],head:[.02,-.30],L:[.06,-.06,.88],R:[.66,-.16,.20],blade:[.97,.10,.25]};
export const X_ONE:Pose={root:[.06,-.08,.20],turn:[-.22,.20,0],head:[-.10,.18],L:[-.54,-.22,.56],R:[.60,-.04,.36],blade:[-.50,-.87,.70]};
export const X_RIGHT:Pose={root:[0,-.04,.06],turn:[-.26,.02,0],head:[.02,.22],L:[-.66,.62,.42],R:[.56,.02,.46],blade:[-.50,.85,.10]};
export const X_TWO:Pose={root:[0,-.10,.36],turn:[.34,.24,.02],head:[-.14,-.28],L:[-.28,-.04,.88],R:[.66,-.10,.22],blade:[.87,-.50,.70]};
/* ★ Approved on 2027-01-03. Blazing cleave: both hands on the hilt, the right wrist locked */
export const TWO_HIGH:Pose={root:[.10,-.04,-.24],turn:[-.15,-.02,0],head:[.02,.13],L:[-.54,-.50,.95],R:[0,0,0],blade:[0,1,-.80],both:true};
export const TWO_OVER:Pose={root:[.14,-.50,-.38],turn:[.05,-.08,0],head:[.06,.08],L:[-.45,1.22,.80],R:[0,0,0],blade:[-.56,.63,-.54],both:true,raise:1};
export const TWO_BEND:Pose={root:[.07,-.30,-.05],turn:[.04,.10,0],head:[-.07,-.06],L:[-.63,-.46,1.30],R:[0,0,0],blade:[-.63,.77,.21],both:true};
export const TWO_LOW:Pose={root:[0,-.12,.25],turn:[.30,.25,0],head:[-.20,-.21],L:[.14,-.70,.45],R:[0,0,0],blade:[-0.16,0.32,0.93],both:true};
/* Phase 2 only: the second blow, a rising diagonal cut from its left hip to above its right shoulder, after two photos of the owner. Same grip as the first blow: the right hand at the guard, the left one at the end of the hilt. TWO_TURN: sunk and bowed, the blade out to its left side, the right forearm over the left one. TWO_UP: turned to its right, both hands out at the height of the head, the left arm across the chest. Both wrists bend along the blade here (in the photos forearm and blade are almost one line), but hardly to the side, and the edge leads */
export const TWO_TURN:Pose={root:[-.16,-.5,-.25],turn:[.32,.42,0],head:[-.06,-.25],L:[.1,.14,.93],R:[0,0,0],blade:[.96,-.26,.1],loose:[-.85,.15,.51],lead:[-.9,-.06,.44],elbow:[.78,-.4,.48],both:true};
export const TWO_RISE:Pose={root:[-.16,-.05,-.25],turn:[-.78,-.15,0],head:[-.06,.61],L:[-.2,.6,1.08],R:[0,0,0],blade:[.73,-.62,.3],loose:[-.25,.7,.67],lead:[-.49,-.86,-.14],elbow:[.75,.28,.6],both:true};
export const TWO_UP:Pose={root:[-.08,-.27,.17],turn:[-.89,-.15,0],head:[-.06,.69],L:[.1,.95,.93],R:[0,0,0],blade:[.62,-.16,.77],loose:[-.52,.65,-.55],lead:[-.72,-.29,-.63],elbow:[.31,-.79,.53],both:true};
