/* Every hit of a finisher jolts the body where it lands: it flinches, twists and throws its arms, and while the hits keep coming it reels */
import {m3tv,sub} from '../../../core/math.ts';
import {bag} from '../../../target/bag.ts';
import {CAP,capped,ease,hurt,jolt} from '../recoil.ts';
import {duSparks} from '../duel/show.ts';
import {duel} from '../duel/state.ts';
import type {Effect} from '../../../combat/events.ts';
import type {Pose14} from '../rig.ts';
import type {Flesh,Layer} from './victim.ts';
/** hip: height of the hips. chip: what flies off it. reel: leaning back, chin up, both arms torn off the hips, half raised and open, unevenly. heavy: 1 is thrown about like boss 1, less for a body that gives way less */
export interface RecoilNumbers { hip:number; stiff:number; chip:number[]; heavy:number; reel:Required<Pose14> }
const CHIP:Partial<Record<Effect,number[]>>={burn:[1,.45,.10],shock:[.45,.70,1],crush:[.72,.45,1],freeze:[.75,.92,1]};
const MAX=[CAP.root,CAP.root,CAP.root,CAP.turn,CAP.turn,CAP.turn,CAP.head,CAP.head,CAP.arm,CAP.arm,CAP.arm,CAP.arm,CAP.arm,CAP.arm];
export function makeRecoil({rig,kick,wrecked,stand:S,recoil:{hip,stiff,chip,heavy,reel:REEL}}:Flesh):Layer&{calm(k:number):void;sway(top:[number,number],foot:[number,number]):void}{
const now=()=>[[0,0,0],S.turn,S.head,S.L,S.R],reel=[REEL.root,REEL.turn,REEL.head,REEL.L,REEL.R]; // now: asked every time, a boss may stand differently in phase 2
const out=now().map(a=>[...a]),pose:Pose14&{stiff:number}={root:out[0],turn:out[1],head:out[2],L:out[3],R:out[4],stiff};
let pain=0,n=0;
return{
  take(e){
    if(!e.push||wrecked.hole)return; // another layer deforms the body for this one; run through, it must stay on the axis of the hole
    const k=jolt(m3tv(bag.T,sub(e.at,bag.pos)),m3tv(bag.T,e.dir),e.push*heavy,hip,++n);
    kick(0,...k.root);kick(3,...k.turn);kick(6,...k.head);kick(8,...k.L);kick(11,...k.R);
    for(let i=0;i<14;i++)rig.v[i]=capped(rig.v[i],MAX[i]);
    pain=hurt(pain,k.j);
    if(duel.white<.10)duel.white=Math.min(.10,duel.white+(e.tap?.02:.05)); // faint: dozens of hits a second would bleach it
    if(n%(e.tap?5:2)===0)duSparks(e.at,e.tap?3:5,1.6,CHIP[e.effect]||chip,k.side);
  },
  step(dt){
    if(!(pain=ease(pain,dt)))return null;
    const w=Math.min(1,pain*1.6),stand=now();for(let i=0;i<out.length;i++)for(let j=0;j<out[i].length;j++)out[i][j]=stand[i][j]+(reel[i][j]-stand[i][j])*w;
    return pose;
  },
  /** A finisher holds it still to aim. Mild: some call this on every frame between hits */
  calm(k){const m=.5+.5*k;for(let i=0;i<6;i++)rig.v[i]*=m;pain*=m},
  /** Same momenta as the pendulum takes: [x,z] of the top and of the foot, the foot swinging out tips the top the other way */
  sway(t,f){kick(0,(t[0]+f[0])*.6,0,(t[1]+f[1])*.6);kick(4,-f[1],f[0])},
  reset(){pain=0;n=0},
}}
