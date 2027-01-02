/* ───── The Guardian as a model to look at ─────
   The buttons of the Test Lab (looks in target/target.ts): the real poses of the fight, held still, with the color of the tell. "lands" is the moment an attack reaches the player.
   Nothing here runs in the game: only a button of the lab switches it on */
import {setGray} from '../../engine/webgl.ts';
import {attackOf,bothArms} from '../../combat/rules.ts';
import {DU_TELL,duel} from '../shared/duel/state.ts';
import {look,rig,setPose,toRig} from './body.ts';
import {held,idle,swing,windUp} from './poses.ts';
import {reach} from './reach.ts';
import type {Pose} from './body.ts';
import type {Attack,Still} from './poses.ts';
const NAMES:Record<string,Attack>={Punch:'punch',Sweep:'sweep',Ram:'ram',Hammer:'hammer',Twin:'twin',Grab:'grab'},HELD:Record<string,Still>={'Shield up':'shield','Shield open':'opened',Open:'open',Stagger:'broken',Beaten:'beaten'}; // Sweep and Ram exist only in phase 1, Twin and Come here only in phase 2
const COME:Pose={turn:[.10,-.04,.03],head:[-.08,-.06],L:[-.88,.38,.90],R:[.84,-.42,.22],palm:[-.70,-.60,.50],curl:2.4,open:'L'}; // the wave after the throw, half way (throw.ts)
let pose='',yaw=0,two=1;
/** The phase its body has while it waits for a finisher without having been fought, 0 or 1. The Test Lab presses the first button, phase 1, by itself */
export const form=()=>two;
/** Somebody is looking at it as a model right now */
export const shown=()=>!!pose&&duel.state==='finish';
export const undress=()=>{pose='';yaw=0;two=1};
/** Every frame while it waits for a finisher, after the fight has set its own pose and light */
export function dress(t:number){
  if(!pose)return;const D=duel,hit=pose.endsWith(' lands'),name=NAMES[pose.replace(' lands','')],k=name&&(two?name!=='sweep'&&name!=='ram':name!=='twin')?name:undefined,K=k&&attackOf(D.s,k),both=!!K&&bothArms(K),shield=k==='sweep'||k==='ram',tell=k&&DU_TELL[K!.type],still=HELD[pose],p:Pose=k?hit?swing(k,1):windUp(k,1):still?held(still):two&&pose==='Come here'?COME:idle(t),[a,b,c]=p.turn??[0,.05,0];
  rig.w=9;setPose({...p,turn:[a!+yaw,b!,c!]});look.ringsTo=pose==='Shield up'?2:0;D.crack=pose==='Stagger'?1:0;D.core=1;
  if(k&&hit)for(const s of both?[-1,1]:[shield?-1:1]){const T=toRig(reach.at(k!,s)),i=s<0?8:11;for(let j=0;j<3;j++)rig.to[i+j]=T[j]!}
  for(const i of[0,1]){const on=!!tell&&(both||(i===0)===shield);D.fist[i]=on?1:0;if(on)D.glow[i]=tell}
  if(k==='grab'){D.gray=.72;setGray(.72)}
}
export const looks={
  Phase:{'1':()=>{two=0},'2':()=>{two=1}},
  Side:{Front:()=>{yaw=0},'Its left':()=>{yaw=-Math.PI/2},Back:()=>{yaw=Math.PI},'Its right':()=>{yaw=Math.PI/2}},
  Pose:Object.fromEntries(['Stand',...Object.keys(HELD),'Come here',...Object.keys(NAMES).flatMap(k=>[k,k+' lands'])].map(k=>[k,()=>{pose=k}])),
};
