/* ───── The storm gets out ─────
   Violet lightning from the inside of the armor: when the drum bursts, and when the armor itself comes apart in phase 2. Each bolt is a jagged line of a few light streaks (engine/lines.ts), worked out from its seed, nothing stored per frame */
import {REDUCED} from '../../core/base.ts';
import {add,cross,mul,norm} from '../../core/math.ts';
import {osLines,osSeg} from '../../engine/lines.ts';
import {spPx} from '../../engine/view.ts';
import {hash} from '../shared/rig.ts';
export const VIOLET=[.45,.25,1];
const N=8,GLOW=[.38,.20,1],HOT=[.72,.58,1];
interface Bolt { at:number[]; d:number[]; side:number[]; up:number[]; long:number; t:number; life:number; sd:number }
let bolts:Bolt[]=[],seed=0;
/** n bolts from a point of the scene in all directions, up to `long` units */
export function discharge(at:number[],n:number,long:number,life:number){
  for(let i=0;i<n;i++){const s=++seed*13,a=(i+.7*hash(s))/n*2*Math.PI,d=norm([Math.cos(a),Math.sin(a)*.85+.12,(hash(s+1)-.55)*.9]),side=norm(cross(d,[0,0,1]));
    bolts.push({at,d,side,up:cross(side,d),long:long*(.55+.45*hash(s+2)),t:-.10*hash(s+3),life:life*(.6+.4*hash(s+4)),sd:s})}}
export const calm=()=>{bolts=[]};
export function stepStorm(dt:number){if(!bolts.length)return;for(const b of bolts)b.t+=dt;bolts=bolts.filter(b=>b.t<b.life)}
export function drawStorm(){
  if(!bolts.length)return;
  osLines(()=>{for(const b of bolts){if(b.t<0)continue;
    const k=b.t/b.life,step=REDUCED?0:Math.floor(b.t*13),s=b.sd+step*31,out=b.long*Math.min(1,.25+b.t/.07),v=Math.pow(1-k,1.3)*(REDUCED?.7:.65+.35*hash(s+5)); // it jumps to a new path 13 times a second; with less motion it keeps the first one
    let p=spPx(b.at);
    for(let i=1;i<=N;i++){const u=i/N,w=.17*out*Math.sqrt(u),j=(q:number)=>(hash(s+i*7+q)-.5)*w,q=spPx(add(add(b.at,mul(b.d,out*u)),add(mul(b.side,j(1)),mul(b.up,j(2))))),thick=.020*(1-.75*u);
      osSeg(p,q,thick*4.5,thick*4,GLOW,v*.34*(1-.6*u),0,1);osSeg(p,q,thick,thick*.85,HOT,v*(1-.35*u),.9,.25);p=q}}});
}
