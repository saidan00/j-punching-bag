// Boss 3 meshes, for drawing only. Same axes as the other bosses: x screen right, y up, z toward the player
import {clamp,lerp} from '../../../../src/core/num.bake.ts';
import {cap,ell,netData,smin} from '../../../../src/engine/mesh.bake.ts';
const smax=(a:number,b:number,k:number)=>-smin(-a,-b,k),sm=(t:number)=>t*t*(3-2*t),tri=(v:number)=>Math.abs(v-Math.floor(v)-.5)*2;
const ring=(x:number,z:number,w:number,d:number)=>{const a=Math.sqrt(x*x/w/w+z*z/d/d),b=Math.sqrt(x*x/w**4+z*z/d**4);return b<1e-5?-Math.min(w,d):a*(a-1)/b};
const tube=(x:number,y:number,z:number,a:number,b:number,r1:number,r2:number)=>smax(Math.hypot(x,y)-lerp(r1,r2,clamp((z-a)/(b-a),0,1)),Math.abs(z-(a+b)/2)-(b-a)/2,.02);
const torso=(x:number,y:number,z:number)=>{const t=clamp((y+.45)/1.05,0,1),w=lerp(.265,.44,sm(t)),d=lerp(.205,.255,Math.sin(t*2.1)),sh=ring(x,z,w,d);
  let b=smax(smax(sh,y-.76+.95*x*x,.10),-.46-y,.02);
  b=Math.min(b,smax(Math.max(sh-.030,-.20-sh),Math.abs(y+.37)-.085,.02)); // sash
  return b};
export const skirtR=(t:number)=>lerp(.285,.70,Math.pow(t,.86));
const SK=2.60;
const skirt=(x:number,y:number,z:number)=>{const zz=z/.86,q=Math.hypot(x,zz),a=Math.atan2(x,zz),t=clamp(-y/SK,0,1),n=a/Math.PI*9;
  const R=skirtR(t)+.034*(tri(n/2)-.5)*clamp(-y*1.6,0,1);return Math.max((Math.abs(q-R+.025)-.025)*.75,y,(-y-SK+.035+.035*Math.sin(a*11+Math.sin(a*3)))*.8)};
// knot of the sash and its two ends, down the back
const knot=(x:number,y:number,z:number)=>{let d=ell(x,y,z,0,-.37,-.275,.085,.085,.060);for(const s of[-1,1]){d=smin(d,ell(x,y,z,s*.115,-.355,-.275,.090,.060,.040),.015);
  const t=clamp((-.40-y)/2.6,0,1),cx=s*(.055+.10*(-.40-y)),cz=-(skirtR(t)*.86+.035);d=Math.min(d,Math.max(Math.abs(x-cx)-.050,Math.abs(z-cz)*.9-.018,y+.38,-(y+(s>0?1.12:1.00))+.10*(x-cx)*s/.05*.5))}return d};
const head=(x:number,y:number,z:number)=>ell(x,y,z,0,.02,0,.180,.225,.195);
// cloth over nose, mouth and chin, and two turns around the neck
const wrap=(x:number,y:number,z:number)=>{const X=Math.abs(x);let d=smin(ell(x,y,z,0,-.07,.015,.198,.190,.208),cap(x,y,z,[0,-.10,.10],[0,-.225,.125],.100,.050),.07);d=smax(d,y+.028+.16*X,.012);d=smax(d,.06*0-z-.16,.02);
  const q=Math.hypot(x,(z+.02)*1.06);d=smin(d,Math.hypot(q-.185,y+.285+.032*x/.2)-.068,.012);return Math.min(d,Math.hypot(q-.215,y+.375-.032*x/.2)-.062)};
export const HAT={R:.76,H:.45,bite:[.63,.02,.40,.185]};
const roof=(q:number)=>HAT.H*(1-q/HAT.R)-.040*Math.sin(Math.PI*clamp(q/HAT.R,0,1));
const hat=(x:number,y:number,z:number)=>{const q=Math.hypot(x,z),f=y-roof(q);let d=Math.max(Math.abs(f)*.84-.017,q-HAT.R);d=Math.min(d,Math.hypot(q-HAT.R,y-roof(HAT.R))-.021);d=smin(d,ell(x,y,z,0,HAT.H-.015,0,.050,.060,.050),.02);
  d=Math.min(d,Math.max(Math.abs(q-.21)-.018,y-roof(.21),.10-y)); // ring it sits on
  const[a,b,c,r]=HAT.bite as[number,number,number,number],an=Math.atan2(x-a,z-c);return Math.max(d,-(Math.hypot(x-a,(y-b)*.5,z-c)-r-.022*Math.sin(an*6)-.012*Math.sin(an*11+1)))};
// scarf end: 1 along x, waving
const tail=(x:number,y:number,z:number)=>{const t=clamp(x/1.12,0,1),cy=.085*Math.sin(t*5.2)+.05*t,cz=.050*Math.sin(t*7+1)+.035*Math.sin(y*16)*t,w=.095+.045*t;
  return Math.max((Math.abs(y-cy)-w)*.85,(Math.abs(z-cz)-.020)*.8,-x,x-1.12+.11*tri((y-cy)/w*1.0+.2))};
// one lock of fire, 1 tall, standing on 0,0,0
const flame=(x:number,y:number,z:number)=>{const t=clamp(y,0,1),r=.205*Math.pow(Math.sin(Math.PI*Math.pow(t*.94+.06,.52)),.9)*(1-.25*t)+.004;return Math.max((Math.hypot(x-.20*t*t,z*1.15)-r)*.62,y-1,-y-.02)};
const up=(x:number,y:number,z:number)=>smin(ell(x,y,z,0,0,0,.155,.150,.150),tube(x,y,z,0,.50,.140,.135),.04);
const fist=(x:number,y:number,z:number)=>{const k=.86;x/=k;y/=k;z=(z-.69)/k+.69;let f=smax(smax(Math.abs(x)-.150,Math.abs(y)-.125,.07),Math.abs(z-.66)-.105,.07);for(let i=0;i<4;i++){const a=-.114+i*.076;f=smin(f,cap(x,y,z,[a,.085,.745],[a,-.060,.790],.047,.043),.014)}return smin(f,cap(x,y,z,[-.145,-.01,.63],[-.077,-.093,.734],.050,.043),.018)*k};
const wrist=(x:number,y:number,z:number)=>tube(x,y,z,.20,.62,.090,.078);
// The left hand open, for the grab. The palm faces down (-y), the thumb is at -x
const claw=(x:number,y:number,z:number)=>{const d=wrist(x,y,z),q=.86;x/=q;y/=q;z=(z-.69)/q+.69;let f=smax(smax(Math.abs(x)-.140,Math.abs(y)-.060,.06),Math.abs(z-.66)-.105,.06);const finger=(a:number[],b:number[],c:number[],r:number)=>{f=smin(f,Math.min(cap(x,y,z,a,b,r,r*.92),cap(x,y,z,b,c,r*.92,r*.66)),.022)};
  for(let i=0;i<4;i++){const u=-.110+i*.073,l=i===0||i===3?-.03:0;finger([u,.005,.74],[u*1.75,.015,.93+l],[u*2.10,-.085,1.07+l],.042)}finger([-.11,-.02,.60],[-.24,-.035,.72],[-.275,-.100,.84],.047);return Math.min(d,f*q)};
const fore=(x:number,y:number,z:number)=>Math.min(tube(x,y,z,.20,.62,.090,.078),fist(x,y,z)); // wrapped wrist and fist
const sleeve=(x:number,y:number,z:number)=>{const t=clamp((z+.08)/.48,0,1);return smax(ell(x,y+.055*t,0,0,0,0,lerp(.145,.185,t),lerp(.145,.245,t),9),Math.abs(z-.16)-.24,.02)};
const bow=(y:number)=>.11*Math.pow(clamp((y-.2)/1.85,0,1),2);
const drawn=(end:number)=>(x:number,y:number,z:number)=>{const c=bow(y),w=.046*clamp((2.05-y)/.16,.05,1);
  const bl=Math.max((Math.abs(x-c-.5*(.046-w))-w)*.9,Math.abs(z)-.015,.2-y,y-end);return Math.min(bl,smax((Math.hypot(x/.118,z/.082)-1)*.082,Math.abs(y-.205)-.020,.008),smax(Math.hypot(x,z*1.25)-.036,Math.abs(y-.01)-.20,.01),smax(Math.hypot(x,z*1.1)-.045,Math.abs(y+.205)-.022,.01))};
const sword=drawn(2.05); // the others are partly in the sheath: only what is outside
const sheath=(x:number,y:number,z:number)=>{const c=bow(y+.2);let d=smax(Math.hypot(x-c,z*1.5)-.058,Math.abs(y-.90)-.90,.02);d=Math.min(d,smax(Math.hypot(x-c,z*1.45)-.068,Math.abs(y-.035)-.035,.01),smax(Math.hypot(x-c,z*1.45)-.066,Math.abs(y-.16)-.030,.01));return Math.min(d,smax(Math.hypot(x-c,z*1.45)-.068,Math.abs(y-1.74)-.07,.02))};
// under the hat, phase 2: a head of coal, a smooth plate narrowing to the chin
// The plate has a keel, the jaw narrows to a V; around the neck what is left of the collar, open in front
const jaw=(X:number,y:number)=>.775*X-.632*y-.208;
export const PLATE=(x:number,y:number,z:number)=>{const X=Math.abs(x);return Math.max(smax(smax(ell(x,y,z,0,-.045,.020,.205,.245,.215),jaw(X,y),.035),z+.42*X-.225,.03),y+.045-.30*X,.02-z,-.262-y)};
const coal=(x:number,y:number,z:number)=>{const X=Math.abs(x);let d=smax(ell(x,y,z,0,.030,-.01,.190,.230,.205),jaw(X,y),.05);d=Math.min(d,PLATE(x,y,z));d=Math.min(d,smax(Math.hypot(x,z+.015)-lerp(.115,.175,clamp((-.22-y)/.2,0,1)),Math.abs(y+.30)-.13,.02));
  const q=Math.hypot(x,z+.01),a=Math.atan2(x,z+.01),R=lerp(.245,.205,clamp((y+.42)/.25,0,1));return Math.min(d,Math.max(Math.abs(q-R)-.016,-.44-y,y+.150+.060*tri(a*2.1+.15)+.05*clamp(1.5-Math.abs(a),0,1),.52-Math.abs(a)+.9*(-.44-y+.1)))};
export const PARTS:Record<string,()=>ReturnType<typeof netData>>={
  torso:()=>netData(torso,[-.52,-.50,-.34],[.52,.82,.34],.0115),skirt:()=>netData(skirt,[-.80,-2.66,-.70],[.80,.04,.70],.0155),knot:()=>netData(knot,[-.24,-1.20,-.62],[.24,-.24,-.18],.010),
  head:()=>netData(head,[-.22,-.24,-.23],[.22,.28,.23],.012),wrap:()=>netData(wrap,[-.32,-.48,-.30],[.32,.06,.32],.0095),hat:()=>netData(hat,[-.80,-.06,-.80],[.80,.52,.80],.0125),
  tail:()=>netData(tail,[-.03,-.28,-.14],[1.16,.30,.14],.010),flame:()=>netData(flame,[-.26,-.05,-.24],[.42,1.03,.24],.016),up:()=>netData(up,[-.19,-.19,-.19],[.19,.19,.62],.012),fore:()=>netData(fore,[-.19,-.19,.16],[.19,.19,.86],.0105),sleeve:()=>netData(sleeve,[-.24,-.36,-.14],[.24,.24,.44],.0105),
  sword:()=>netData(sword,[-.15,-.26,-.09],[.24,2.09,.09],.0085),sheath:()=>netData(sheath,[-.09,-.04,-.08],[.22,1.85,.08],.0095),coal:()=>netData(coal,[-.29,-.47,-.30],[.29,.30,.28],.0095),
  claw:()=>netData(claw,[-.34,-.19,.16],[.32,.16,1.10],.0105),wrist:()=>netData(wrist,[-.12,-.12,.16],[.12,.12,.66],.0105),fist:()=>netData(fist,[-.19,-.19,.48],[.19,.19,.86],.0105),
  sword0:()=>netData(drawn(.22),[-.15,-.26,-.09],[.24,.30,.09],.0085),sword1:()=>netData(drawn(.45),[-.15,-.26,-.09],[.24,.50,.09],.0085),sword2:()=>netData(drawn(.80),[-.15,-.26,-.09],[.24,.85,.09],.0085)};
