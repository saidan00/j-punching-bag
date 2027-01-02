/* ───── Phase 2: caught, the player is thrown away ─────
   From the approved sheet moves-phase-2, docs/bosses/guardian/source/moves.ts: pulled in, lifted over its head and held there for a beat, swung back, thrown across the yard; lying there they watch it wave them back, and only then get up and run to it. Only what is seen and heard, no rule: how long it takes is `throws` in src/combat/foes.ts, and every time here is a share of END seconds of it.
   The boss holds the player by the front of the armor, so while it holds them its right hand follows the camera and not its pose */
import {REDUCED,clamp,lerp} from '../../core/base.ts';
import {ease} from '../../core/num.bake.ts';
import {add,cross,m3tv,mix3,mul,norm,sub} from '../../core/math.ts';
import {live} from '../../engine/audio.ts';
import {quake} from '../../scenes/game.ts';
import {bag} from '../../target/bag.ts';
import {opts} from '../../ui/actions.ts';
import {buzz} from '../../ui/device.ts';
import {duSparks} from '../shared/duel/show.ts';
import {duPlay} from '../shared/duel/sound.ts';
import {duel} from '../shared/duel/state.ts';
import {look,rig,setPose,toRig} from './body.ts';
import {idle2} from './poses-two.ts';
import type {Ride} from '../shared/duel/types.ts';
import type {Pose} from './body.ts';
const CAUGHT=.42,LIFTED=.86,HELD=1.26,SWUNG=1.62,LET_GO=1.67,LANDED=2.20,WAVES=3.00,RISE=4.10,UP=4.62,END=5.40; // HELD: until then it holds the player up in the air without moving, WAVES: it starts to beckon, after the player has lain there for a moment, RISE: the player starts to get up
type View={at:number[];look:number[];roll:number};
const HOME:View={at:[0,0,5],look:[0,0,0],roll:0},HIGH:View={at:[.15,2.20,1.95],look:[.05,.50,.15],roll:0};
/* Where the eyes are at each of those moments. go: how they get there from the one before, 0 to 1 */
const soft=(p:number)=>p*p*(3-2*p),KEYS:(View&{t:number;go(p:number):number})[]=[
  {t:0,...HOME,go:soft},
  {t:CAUGHT,at:[.22,.15,3.70],look:[.12,.30,0],roll:0,go:p=>1-(1-p)**3}, // yanked forward
  {t:LIFTED,...HIGH,go:soft},
  {t:HELD,...HIGH,at:[.15,2.15,2.00],go:soft}, // sinks a little in its grip, so the picture does not freeze
  {t:SWUNG,...REDUCED?HIGH:{at:[-1.55,1.45,1.90],look:[.10,.75,.05],roll:-.42},go:soft},
  {t:LANDED,at:[.90,-1.95,7.40],look:[0,-.10,0],roll:.50,go:REDUCED?soft:p=>p*(1.45-.45*p)}, // the view only tilts, from one side to the other, and never turns over
  {t:RISE,at:[.90,-1.95,7.40],look:[0,-.10,0],roll:.50,go:soft},
  {t:UP,at:[.60,-.12,6.90],look:[-.06,-.05,0],roll:0,go:soft},
  {t:END,...HOME,go:soft},
];
function eyes(u:number):View{
  const i=clamp(KEYS.findIndex(k=>k.t>u),0,KEYS.length-1)||(u<=0?1:KEYS.length-1),a=KEYS[i-1]!,b=KEYS[i]!,p=clamp((u-a.t)/(b.t-a.t),0,1),e=b.go(p),at=mix3(a.at,b.at,e);
  if(b.t===LANDED)at[1]!+=(REDUCED?.3:1.1)*4*e*(1-e); // a throw is an arc
  if(!REDUCED){if(b.t===RISE)at[1]!+=.16*Math.exp(-10*(u-LANDED))*Math.abs(Math.sin((u-LANDED)*18));if(b.t===END)at[1]!+=.055*Math.abs(Math.sin((u-UP)*Math.PI*4.3))*(1-p)} // bounces once, then runs
  return{at,look:mix3(a.look,b.look,e),roll:REDUCED||!opts.shake?0:lerp(a.roll,b.roll,b.t===LANDED?p*p:e)}} // in flight it keeps the tilt of the swing at first, as on the sheet

/* Its body at the same moments. L is the hand that holds, until it lets go */
const caught:Pose={root:[0,-.08,.70],turn:[.05,.20,0],head:[-.18,-.05],R:[.90,.30,.60],open:'L'};
const lifted:Pose={root:[0,0,.25],turn:[.25,-.22,0],head:[-.50,-.20],R:[.70,-.10,.40],open:'L'};
const swung:Pose={turn:[-.60,-.05,-.08],head:[-.15,-.45],R:[.66,.10,.50],open:'L'};
const threw:Pose={root:[0,-.10,.40],turn:[.28,.28,.06],head:[-.20,-.20],L:[-.66,.80,1.08],R:[.85,-.10,.10],palm:[-.2,1,-.6],open:'L'};
const waits:Pose={turn:[.10,0,0],head:[.10,0],L:[-.72,-.10,.40],R:[.72,-.10,.40]};
const beckon=(u:number):Pose=>{const w=.5-.5*Math.cos(Math.max(0,u-WAVES-.22)*2*Math.PI/.44); // "come here": the hand comes up, then the fingers curl twice and it comes along a little
  return{turn:[.10,-.04,.03],head:[-.04-.05*w,-.06],L:mix3([-.88,.34,.95],[-.88,.42,.84],w),R:[.84,-.42,.22],palm:[-.70,-.60,.50],curl:.8+3.6*w,open:'L'}};
/* Where the holding hand is as the player sees it: right, up, ahead. Low in the picture, its arm must not cover its face */
const GRIP=[[-.03,-.46,1.30],[-.12,-.42,1.00],[-.18,-.40,1.00]];
let was=9,from:number[]=[];
export const ride:Ride={
  cam(t,time){const u=t*END/time;return{...eyes(u),low:u<1?0:.9*(1-ease(u,END-.45,END-.05))}},
  hands(t,time){const u=t*END/time;return u<.18||u>END-.45},
  step(t,time){
    const u=t*END/time,now=(m:number)=>was<m&&u>=m,sound=live();
    if(u<was){was=-1;from=rig.x.slice(8,11)}
    rig.w=u<LIFTED?10:u<LET_GO?12:u<LANDED+.10?16:9;
    setPose(u<CAUGHT?caught:u<HELD?lifted:u<SWUNG-.02?swung:u<LANDED+.15?threw:u<WAVES?waits:u<RISE+.10?beckon(u):idle2(duel.s.clk));
    if(u<LET_GO){
      const v=eyes(u),z=norm(sub(v.at,v.look)),x=norm(cross([0,1,0],z)),y=cross(z,x),h=mix3(mix3(GRIP[0]!,GRIP[1]!,ease(u,CAUGHT,LIFTED)),GRIP[2]!,ease(u,HELD,SWUNG));
      const T=mix3(from,toRig(add(v.at,add(add(mul(x,h[0]!),mul(y,h[1]!)),mul(z,-h[2]!)))),ease(u,0,.2));
      for(let j=0;j<3;j++){rig.x[8+j]=rig.to[8+j]=T[j]!;rig.v[8+j]=0}
      look.palmTo=m3tv(bag.M,add(mul(y,-1),mul(z,-.35)))} // the back of that hand is below, its fingers hold on from under
    if(now(CAUGHT)&&sound)duPlay('heave',.9,0,.8);
    if(now(LIFTED)&&sound)duPlay('creak',.55,-.2,.7);
    if(now(SWUNG)){if(!REDUCED)duel.lines=1.2;if(sound){duPlay('swing',1.15,0,.58);duPlay('guardiansnd:clank',.5,-.3,.7)}}
    if(now(LANDED)){duSparks([.55,-1.95,5.6],22,2.4,[.80,.66,.46]);buzz(3,70);if(opts.shake)quake(.85,9);if(sound)duPlay('guardiansnd:thud',1.25)}
    if(now(WAVES)&&sound)duPlay('guardiansnd:clank',.35,-.3,1.15);
    was=u},
};
