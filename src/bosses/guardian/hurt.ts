/* ───── The Guardian while a finisher plays: its numbers for ../shared/hurt/, and the hole of a piercing one ─────
   There is no one inside, so a hole shows the storm and nothing bleeds: the light goes out and the empty armor is left hanging */
import {clamp} from '../../core/base.ts';
import {dot,m3tv,mul,norm,sub} from '../../core/math.ts';
import {bag} from '../../target/bag.ts';
import {FLING} from '../shared/hurt/fling.ts';
import {makeVictim} from '../shared/hurt/victim.ts';
import {hash} from '../shared/rig.ts';
import {kick,rig,setPose,wrecked} from './body.ts';
import {held as pose} from './poses.ts';
import type {Layer} from '../shared/hurt/victim.ts';
const JOLT=.28,DIE=.9; // seconds: the arms stay flung open, the light goes out
let held=false,t=0,n=0;
const hole:Layer&{wound(w:{glow?:number}):void}={
  take(e){
    if(e.mark?.kind==='hole'){const d=norm(m3tv(bag.M,e.mark.dir!)),q=m3tv(bag.M,sub(e.at,bag.pos));wrecked.hole={r:e.mark.r,p:sub(q,mul(d,dot(q,d))),d,glow:1.4,mesh:null};held=true;t=0;
      kick(2,-.7);kick(4,-.7);kick(6,9,2);kick(8,-5,4,6);kick(11,5,3,6)} // the torso barely moves: the hole has to stay on the hand in it
    else if(held&&e.effect==='shock'){const a=hash(++n)-.5,b=hash(n+40)-.5,s=n&1?1:-1;kick(6,2*b,4*a);kick(8,2.5*a,3*Math.abs(b),1.6*s);kick(11,2.5*b,3*Math.abs(a),-1.6*s)}
  },
  wound({glow}){if(glow!=null&&wrecked.hole)wrecked.hole.glow=glow},
  step(dt){if(!held)return null;t+=dt;wrecked.hole!.glow*=Math.exp(-dt/.8);const k=clamp(t/DIE,0,1);wrecked.life=(1-k)*(hash(Math.floor(t*28))>.45?1.4:.3);
    return t<JOLT?{head:[-.12,0],L:[-1.16,.30,.56],R:[1.16,.26,.56],turn:[0,-.04,0],stiff:12}:{root:[0,.03,0],turn:[0,.03,.02],head:[.50,.14],L:[-.72,-.62,.16],R:[.72,-.62,.16],stiff:7}},
  reset(){held=false;t=n=0},
};
/* In phase 2 the halves hang on the forearms, so it stands with its arms further out: the chest stays free for the blow. When the armor bursts they fly off with it */
const stand={get turn(){return pose('stand').turn!},get head(){return pose('stand').head!},get L(){return pose('stand').L!},get R(){return pose('stand').R!}};
export const victim=makeVictim({rig,kick,set:setPose,wrecked,stand,
  sway:[.8,1.9],wave:(s,b)=>[s*.05,b*.014,0, s*.06,b*.010,-s*.02, 0,-s*.06, 0,b*.014,0, 0,-b*.014,0], // slow and heavy
  recoil:{hip:-.50,stiff:12,chip:[1,.70,.34],heavy:.75,reel:{root:[0,-.02,-.11],turn:[.06,-.18,.06],head:[-.28,.10],L:[-1.06,.22,.44],R:[.98,.04,.60]}},
  crush:{swirl:1.9,L:[-.90,-.16,.96],R:[.90,-.16,.96]},
  fling:{...FLING,whirl:[-1.30,.96,.30, 1.34,.20,.44],blown:[-1.26,.90,.84, 1.20,-.10,.96],limp:[-1.40,1.00,.15, 1.44,-.05,.25],flail:.24,stiff:15},
},hole);
