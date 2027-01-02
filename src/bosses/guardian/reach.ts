/* ───── How the Guardian's blows reach the player ───── */
import {add,mix3} from '../../core/math.ts';
import {look,narrow} from './body.ts';
import {DU_AT} from '../shared/duel/state.ts';
/* Phase 2. The halves are wide and reach further than the fist, so a blow ends further from the player and off the middle: the fist stays beside the face of the boss, never in front of it. The same in rig numbers for the path, which comes from the outside */
const TWO:Record<string,{at:number[];narrow:number}>={punch:{at:[.40,-.10,2.05],narrow:.29},hammer:{at:[.42,-.13,2.02],narrow:.30},twin:{at:[.46,-.14,1.96],narrow:.33},grab:{at:[.50,.05,2.02],narrow:.36}}; // narrow: the first number on a narrow screen
const two=(k:string)=>look.twoTo>.5?TWO[k]:undefined;
/** at: where the hand is at the moment of contact, in the scene. With the shield the hand stays behind it, so that its edge (sweep) or its face (ram) meets the player's hand.
    via: the point the path bends through, as the rig has it, closer in on a narrow screen. A: where the hand started, T: where it lands */
export const reach={
  at:(k:string,s:number)=>{const q=two(k);if(q)return[s*(narrow()?q.narrow:q.at[0]!),q.at[1]!,q.at[2]!];return k==='sweep'?[-.02,-.06,1.92]:k==='ram'?[-.05,-.10,1.86]:[s*(k==='grab'?.34:DU_AT[0]!),DU_AT[1]!+(k==='grab'?.06:0),DU_AT[2]!-(k==='grab'?.16:0)]},
  via:(k:string,s:number,A:number[],T:number[])=>two(k)&&k!=='grab'?k==='punch'?add(mix3(A,T,.5),[s*(narrow()?.14:.42),.05,0]):[s*(narrow()?.66:1.05),1.25,1.00]:k==='grab'?[s*(narrow()?.72:1.45),.34,1.15]:k==='sweep'?[narrow()?-.72:-1.45,.20,1.05]:k==='hammer'?[s*.42,1.45,1.05]:add(mix3(A,T,.5),k==='ram'?[-.04,-.10,0]:[s*.30,.05,0]),
};
