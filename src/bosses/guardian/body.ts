/* ───── The Guardian's body ─────
   Armor with nothing inside but a storm. The skeleton, the axes and the numbers of a pose are explained in ../shared/rig.ts, the shapes are in body.bake.ts, colors and engraving in paint.ts.
   Phase 1: the drum is a shield on arm 0, its right arm. Phase 2: the drum has burst, each half is part of a forearm and the fists are held upright. Brought together the halves are a drum again, its guard */
import {clamp,lerp} from '../../core/base.ts';
import {later} from '../../engine/bake.ts';
import {ease} from '../../core/num.bake.ts';
import {add,m3m,m3tv,m3v,mat,mix3,mul,norm,rotAxis,sub} from '../../core/math.ts';
import {draw,gl,keptMesh,program} from '../../engine/webgl.ts';
import {view} from '../../engine/view.ts';
import {bag,ko} from '../../target/bag.ts';
import {stage} from '../../target/target.ts';
import {fin} from '../../finishers/finisher.ts';
import {game as shared} from '../../scenes/game.ts';
import {ONE,bodyVS,burst,frame,hash,makeRig,thrown} from '../shared/rig.ts';
import {fresh} from '../shared/hurt/state.ts';
import {DU_TELL,duel} from '../shared/duel/state.ts';
import {SKIRT} from './body.bake.ts';
import {arenaEdges} from './arena.ts';
import {PAINT,PARTS,birdOn} from './paint.ts';
import type {DrawHooks,Mesh,Program} from '../../target/types.ts';
import type {Part,Pose14,Shard} from '../shared/rig.ts';
import type {Wrecked} from '../shared/hurt/state.ts';
import type {HandLight} from '../../target/target.ts';
const game=shared as unknown as {heat:number};
const meshes={} as Record<string,Mesh>;for(const k of PARTS)later('guardian',()=>{meshes[k]=keptMesh('guardian',[k])});
/* The fingers of the open hand curl toward its palm (-y): from z .76 on they are rolled up on a circle, uCurl is 1 divided by its radius */
const CURL='if(uCurl>.01&&aP.z>.76){float r=1./uCurl,a=(aP.z-.76)*uCurl,y=aP.y+r,c=cos(a),q=sin(a);p=vec3(aP.x*(1.-.07*uCurl*min(a,1.)),y*c-r,.76+y*q);n=vec3(aN.x,aN.y*c-aN.z*q,aN.y*q+aN.z*c);}';
export const bodyP=program(bodyVS('uniform float uCurl;',CURL),PAINT);

/* The blueprint is drawn at size 1. Here it is a little larger and lower, so that the hem reaches the floor of boss 1 while the crest stays on the screen and the core sits near the middle, where fists and finishers aim.
   BACK: its chest is deeper than that of boss 1, so it steps back until both chests are equally far from the player, where a punch lands */
const SIZE=1.04,DROP=-.26,BACK=-.07;
const PALM=[-1,0,-.25]; // where the back of its open right hand faces in a grab, so that the palms face each other
/** What the body shows right now. two: 0 phase 1, 1 phase 2, in between the halves fly to its arms; sky: the same for the arena, which never jumps; storm: how bright the light inside is; open: which hands are open (1), an open right hand lets the shield hang on the forearm; palm: where the back of that hand faces; curl: how far its fingers are rolled up, 0 to 5; shut: 1 the halves are slammed together into a drum; rings: how many rings of the drum are lit; whole: it still has its shield */
export const look={two:0,twoTo:0,sky:0,storm:1,clock:0,open:[0,0],openTo:[0,0],palm:[...PALM],palmTo:[...PALM],curl:0,curlTo:0,shut:0,shutTo:0,rings:0,ringsTo:0,whole:true};
/** What a finisher has done to it, see hurt.ts */
export const wrecked:Wrecked=fresh();
/* Numbers 14 and 15: which way the shield faces, as x and y for a z of 1 */
/** open: both hands open, or only the right one ('L', the left of the screen). palm, curl: as in look. shut: the halves are brought together */
export type Pose=Pose14&{shield?:number[];open?:boolean|'L';palm?:number[];curl?:number;shut?:boolean};
export const REST=[0,0,0, 0,.05,0, .04,0, -.70,-.10,.50, .58,.10,.56, -.30,.06];
/** Both fists up, once the shield is gone */
export const REST2:Pose={L:[-.60,.10,.54],R:[.60,.10,.54]};
const bones=makeRig({rest:REST,w:9,hip:[0,-.50,0],shoulder:s=>[s*.60,.50,-.01],arm:[.56,.66],elbow:s=>{const k=ease(look.shut,0,.6);return[s*lerp(.85,1,k),lerp(-.60,-.46,k),lerp(-.45,.10,k)]},pad:{follow:.60,back:.20,max:1.1,w:16,damp:1.1}});
export const rig=bones.rig,kick=bones.kick,placeBody=()=>bones.place(wrecked.rise,wrecked.spin);
/** Narrow screens: the shield and the halves come in toward the middle, or much of them would be cut off */
export const narrow=()=>view.aR<.8,CLOSE:Pose[]=[{L:[-.44,-.22,.52],R:[.50,.10,.56]},{L:[-.45,.02,.50],R:[.45,.02,.50]}];
export function setPose(o:Pose){const two=look.twoTo>.5;bones.set({...narrow()?CLOSE[+two]:two?REST2:{},...o});look.openTo=[o.open?1:0,o.open===true?1:0];look.palmTo=o.palm||PALM;look.curlTo=o.curl||0;look.shutTo=o.shut&&two?1:0;const q=o.shield||(narrow()?[-.12,.06]:REST.slice(14));rig.to[14]=q[0]!;rig.to[15]=q[1]!}
const SHUT=3.8; // how fast the drum closes, 1 / seconds: the fists meet first, then the halves slide shut, all while the guard still deflects (guard.deflect in combat/foes.ts)
/** Every frame, whatever it is doing. The pose itself moves with spring(), on its own clock */
export function stepBody(dt:number,raw:number){const k=(s:number)=>1-Math.exp(-dt*s);look.clock+=dt;look.two+=clamp(look.twoTo-look.two,-dt*2.2,dt*2.2);look.sky+=clamp(look.two-look.sky,-dt*1.6,dt*1.6);look.storm=lerp(look.storm,1+.25*look.two,k(4));
  look.shut+=clamp(look.shutTo-look.shut,-dt*8,dt*SHUT);look.palm=mix3(look.palm,look.palmTo,k(10));look.curl=lerp(look.curl,look.curlTo,k(16));
  look.open=look.open.map((v,i)=>v+clamp(look.openTo[i]!-v,-dt*7,dt*7));look.rings=lerp(look.rings,look.ringsTo,1-Math.exp(-raw*(look.ringsTo>look.rings?26:duel.state==='guard'?16:5)));pieces.t+=dt}
export const spring=bones.spring;
export function resetBody(){rig.x=[...REST];rig.v.fill(0);rig.pad.fill(0);rig.padV.fill(0);setForm(0);look.two=look.curl=look.shut=look.rings=look.ringsTo=0;look.open=[0,0];look.palm=[...PALM];look.storm=1;look.whole=true;setPose({});for(let i=0;i<16;i++)rig.x[i]=rig.to[i]!}

/* Where things are fixed, measured in the guard pose of the blueprint. The shield is held by the cross behind it; each half of the drum moves with its forearm */
const Y=[0,1,0],rows=(m:number[][])=>m.flat(),lower=(E:number[],F:number[],po:number[])=>frame(sub(F,E),norm(sub(Y,mul(po,.45))));
const grip=m3tv(rows(frame([REST[14]!,REST[15]!,1],Y)),[-.07,-.02,.26]);
const halves=[0,1].map(i=>{const s=i?1:-1,F=i?REST2.R!:REST2.L!,{E,po}=bones.elbow(i,F),W=rows(lower(E,F,po)),Q=rows(frame([s*.42,.04,1],Y)),of=[0,3,6].map(j=>m3tv(W,Q.slice(j,j+3)));return{of,at:m3tv(W,sub(add(F,[s*.045,0,.225]),E))}});
const WAIST=-.36; // where the skirt hangs
/* The shield: on the fist, or strapped to the forearm while the hand is open. Returns its axes and its middle */
function shieldAt(){const x=rig.x,F=bones.fist(0),{E}=bones.elbow(0,F),k=look.open[0]!,Q=frame([lerp(x[14]!,-1,k),lerp(x[15]!,.12,k),lerp(1,.16,k)],Y);
  return{Q,at:add(mul(add(F,m3v(rows(Q),grip)),1-k),mul(add(add(E,mul(sub(F,E),.42)),[-.25,0,0]),k))}}
/* The halves of the drum, on the forearm or on their way there. Axes and middle, in the torso's frame */
const birth={Q:[[1,0,0],[0,1,0],[0,0,1]],at:[0,0,0]}; // where the shield was when it burst
function halfAt(i:number){
  const F=bones.fist(i),{s,E,po}=bones.elbow(i,F),W=lower(E,F,po),w=rows(W),{of,at}=halves[i]!,X=of.map(v=>m3v(w,v)),p=add(add(E,m3v(w,at)),mul(W[2]!,.092*ease(look.shut,.45,1))),k=ease(look.two,0,1); // closing, each slides a little along the forearm
  if(k>=1)return{Q:X,at:p};
  const u=1-k,via=[s*(narrow()?.75:1.15),.15,1.05];return{Q:frame(mix3(birth.Q[2]!,X[2]!,k),mix3(birth.Q[1]!,X[1]!,k)),at:add(add(mul(birth.at,u*u),mul(via,2*u*k)),mul(p,k*k))}} // out to the side and round onto the arm
/** Phase 2 (1): the drum bursts here and now, the halves fly to its arms. Phase 1 (0): it has its shield again */
export function setForm(two:number){if(two>.5&&look.twoTo<.5)Object.assign(birth,shieldAt());look.twoTo=two>.5?1:0}
/* Matrix of each block in the torso's frame, in the blueprint's size */
function blocks():Part[]{
  const x=rig.x,out:Part[]=[['torso',ONE,0],['inner',ONE,0]],two=look.two;
  const H=m3m(rotAxis([0,1,0],x[7]!),rotAxis([1,0,0],x[6]!)),neck=[0,.80,.03],h=mat(H.slice(0,3),H.slice(3,6),H.slice(6,9),add(neck,m3v(H,[0,.27,0])));out.push(['helm',h,0],['crest',h,0]);
  const un=(v:number[])=>fin.cur||bag.fly?v:m3tv(bag.M,v),k=mat(un([1,0,0]),un(Y),un([0,0,1]),[0,WAIST,0]);out.push(['skirt',k,0],['liner',k,0]); // the skirt hangs straight even when the body leans
  for(const i of[0,1]){const F=bones.fist(i),{s,S,E,po,k}=bones.elbow(i,F),U=frame(sub(E,S),[0,1,.01]),W=lower(E,F,po),a=two*Math.PI/2,c=Math.cos(a),q=Math.sin(a),arm=i+1;
    out.push(['up',mat(mul(U[0]!,s),U[1]!,mul(U[2]!,k),S),arm],['core',mat(U[0]!,U[1]!,mul(U[2]!,.56*k),S),arm],['ball',mat([1,0,0],Y,[0,0,1],E),arm],['core',mat(W[0]!,W[1]!,mul(W[2]!,.5*k),E),arm]);
    if(look.open[i]!>.5){const V=frame(sub(F,E),i?[1,0,-.25]:look.palm);out.push(['claw',mat(mul(V[0]!,s),V[1]!,mul(V[2]!,k),E),arm])} // open, the palms facing each other
    else out.push(['fore',mat(sub(mul(W[0]!,s*c),mul(W[1]!,q)),add(mul(W[1]!,c),mul(W[0]!,s*q)),mul(W[2]!,k),E),arm]); // the fist turns from flat to upright
    const R=bones.padTurn(i),D=frame([s*.60,.64,.48],Y),T=(v:number[],m:number)=>m3v(R,mul(v,m));out.push(['pad',mat(T(D[0]!,s*.66),T(D[1]!,.66),T(D[2]!,.66),add(S,T([s*.02,.155,.01],1))),arm]);
    if(look.twoTo>.5){const{Q,at}=halfAt(i);out.push([i?'halfR':'halfL',mat(Q[0]!,Q[1]!,Q[2]!,at),arm])}
    else if(!i&&look.whole){const{Q,at}=shieldAt();out.push(['shield',mat(Q[0]!,Q[1]!,Q[2]!,at),arm])}}
  return out}
const sized=(v:number[])=>add(mul(v,SIZE),[0,DROP,BACK]);
/** The middle of the hem */
export const FOOT=sized([0,WAIST-SKIRT,0]);
const inScene=([part,m,arm]:Part):Part=>{const r=(i:number)=>mul([m[i]!,m[i+1]!,m[i+2]!],SIZE);return[part,mat(r(0),r(4),r(8),sized([m[12]!,m[13]!,m[14]!])),arm]},parts=():Part[]=>blocks().map(inScene);
/** How high its core sits, from the middle of the body: what runs it through goes in there, clear of neck and belt */
export const CORE_Y=sized([0,.33,0])[1]!;
/** Where a fist is in the scene */
export const fistAt=(i:number)=>add(bag.pos,m3v(bag.M,sized(bones.fist(i))));
/** A point of the scene, in the numbers the rig gives a fist */
export const toRig=(p:number[])=>mul(sub(m3tv(bag.M,sub(p,bag.pos)),[0,DROP,BACK]),1/SIZE);
/** The middle of the face of the shield, or of the drum its halves make in phase 2, in the scene */
export const shieldFace=()=>{let{Q,at}=look.twoTo>.5?halfAt(0):shieldAt();if(look.twoTo>.5){const r=halfAt(1);at=mul(add(at,r.at),.5);Q=Q.map((v,i)=>mul(add(v,r.Q[i]!),.5))}return add(bag.pos,m3v(bag.M,sized(add(at,mul(Q[2]!,.16)))))};
/* ── The shield is broken: six pieces fly off, worked out from the moment it broke ── */
const pieces={t:9,life:1.5,m:[] as {c:number[];o:number[];v:number[];ax:number[];w:number}[],R:[] as number[]};
export function breakShield(){if(!look.whole)return;look.whole=false;const{Q,at}=shieldAt(),R=rows(Q.map(a=>m3v(bag.M,mul(a,SIZE)))),c=add(bag.pos,m3v(bag.M,sized(at)));pieces.t=0;pieces.R=R;
  pieces.m=Array.from({length:6},(_,i)=>{const a=(i+.5)*Math.PI/3,o=[Math.sin(a)*.36,Math.cos(a)*.36,0],out=m3v(R,o);return{o,c:add(c,out),v:add(mul(out,5.5+3*hash(i+3)),[-.9,1.3+hash(i+8),1.1*hash(i+17)]),ax:norm([hash(i+1)-.5,hash(i+5)-.5,hash(i+9)-.5]),w:3+5*hash(i+21)}})}
export const mendShield=()=>{look.whole=true;pieces.t=9};
const flying=()=>pieces.t>pieces.life?[]:pieces.m.map(q=>{const t=pieces.t,V=rotAxis(q.ax,q.w*t),r=(i:number)=>m3v(V,pieces.R.slice(i,i+3)),X=r(0),U=r(3),Z=r(6),p=add(add(q.c,mul(q.v,t)),[0,-4.9*t*t,0]);return mat(X,U,Z,sub(p,add(mul(X,q.o[0]!),mul(U,q.o[1]!))))});
let debris:Shard[]|null=null;const FLAT=new Float32Array(16),NO_HOLE=new Float32Array(8);
const coreAt=()=>add(bag.pos,m3v(bag.M,sized([0,.33,.62]))),stormNow=()=>look.storm*lerp(1,duel.core,.5)*wrecked.life; // the light inside goes out with its life
/** The same lights from behind and the same core on the player's hands, and the dark of the yard while a finisher plays */
export function handLight():HandLight{
  const e=arenaEdges(look.sky),c=coreAt(),d=stage.dark;
  return{back:mul(e.back,3.4*d),side:mul(e.side,2.2*d),core:[c[0]!,c[1]!,c[2]!,ko.on?0:(1.8*stormNow()+.8*look.two*wrecked.life)*d],coreC:[.25,.115,1],dim:.5*game.heat*d};
}
export function drawBody(F:DrawHooks){
  const u=(bodyP as unknown as Program).u,core=coreAt();gl.useProgram(bodyP.p);gl.uniformMatrix4fv(u.uVP!,false,view.VP);gl.uniform3fv(u.uCam!,view.cam);birdOn(u.uBird!);
  const q=ko.on?null:wrecked.squeeze?.(F),h=ko.on?null:wrecked.hole,D=duel,life=wrecked.life;gl.uniform4fv(u.uCr!,q?q.v:FLAT);gl.uniform1f(u.uSw!,q?q.swirl:0);gl.uniform4fv(u.uHo!,h?[...h.p,h.r,...h.d,h.glow]:NO_HOLE);
  const e=arenaEdges(look.sky),s=F.sun&&F.sun(),left=stage.dark*(1-(s?clamp(s.k,0,1):0));gl.uniform3fv(u.uBack!,mul(e.back,left));gl.uniform3fv(u.uSide!,mul(e.side,left)); // a finisher with a light of its own puts these out
  const storm=stormNow();gl.uniform4f(u.uK!,storm,D.white,look.two,look.clock);const next=bag.move<0;gl.uniform4f(u.uWear!,next?0:D.crack*life*.9,next?0:1-D.hp/D.s.foe.hp,look.rings,0);gl.uniform1i(u.uPiece!,-1);gl.uniform4f(u.uCore!,core[0],core[1],core[2],ko.on?0:.35*storm+.35*look.two*life);
  gl.uniform4fv(u.uLit!,F.lit?F.lit():[0,0,0,0]);const l=F.lamp&&F.lamp();gl.uniform4fv(u.uLamp!,l?l.at:[0,0,0,0]);gl.uniform3fv(u.uLampC!,l?l.c:[0,0,0]);
  const put=(part:string,m:Float32Array,arm=0)=>{const on=arm&&(part==='shield'?D.glow[0]!==DU_TELL.dodge:part!=='fore'||arm===2||look.two>.5)?D.fist[arm-1]!:0;gl.uniform4f(u.uTell!,...(on?D.glow[arm-1]!:[0,0,0]) as [number,number,number],on);gl.uniform1f(u.uCurl!,part==='claw'&&arm===1?look.curl:0);gl.uniform1i(u.uPart!,PARTS.indexOf(part as typeof PARTS[number]));gl.uniformMatrix4fv(u.uL!,false,m);draw(meshes[part])};
  gl.uniformMatrix4fv(u.uB!,false,ko.on?ONE:mat(bag.M.slice(0,3),bag.M.slice(3,6),bag.M.slice(6,9),bag.pos));
  const scrap=()=>{const l=flying();if(!l.length)return;gl.uniformMatrix4fv(u.uB!,false,ONE);gl.uniform4fv(u.uCr!,FLAT);gl.uniform4f(u.uWear!,0,1,0,0);l.forEach((m,i)=>{gl.uniform1i(u.uPiece!,i);put('shield',m)});gl.uniform1i(u.uPiece!,-1)};
  if(ko.on){debris??=burst(parts(),ko.M!,ko.hit);for(const q of debris)if(!/core|ball|inner|liner/.test(q.part))put(q.part,thrown(q,ko.M!,ko.t));scrap();return} // the armor comes apart, the storm is gone
  debris=null;if(bag.move>0&&bag.lift>3.5)return;for(const[part,m,arm]of parts())put(part,m,arm);scrap()}
