/* ───── A boss fight: everything seen and heard ─────
   Only listens to the rules' events, then draws, plays sounds, shakes, slows time. Decides nothing about winning or losing, never changes duel.s. Poses, sounds and name of the boss come from duel.who.
   Hype levels: 1 punch lands · 2 parry · 3 perfect parry, posture break · 4 phase change · 5 finished with a finisher */
import {$,REDUCED,clamp,rnd} from '../../../core/base.ts';
import {opts} from '../../../ui/actions.ts';
import {tr} from '../../../core/lang.ts';
import {add,mul,norm,sub} from '../../../core/math.ts';
import {BR,bgVAO,gl,glc,setGray} from '../../../engine/webgl.ts';
import {project,pxPerUnit,spPx,view} from '../../../engine/view.ts';
import {stage} from '../../../target/target.ts';
import {clonePose,hands} from '../../../stances/hands.ts';
import {KINDS} from '../../../stances/stance.ts';
import {PRIORITY} from '../../../combat/events.ts';
import {TUNING,attackOf,bothArms} from '../../../combat/rules.ts';
import {battle} from '../../../scenes/battle.ts';
import {dropPunch,game,quake,setRage} from '../../../scenes/game.ts';
import {hash as duHash} from '../rig.ts';
import {duQuadP} from './quad.ts';
import {DU_AT,DU_TELL,SLIDE,duel} from './state.ts';
import {duHandsBack,duKnock,duRaise} from './guard.ts';
import {FX} from '../../../engine/fx.ts';
import {live} from '../../../engine/audio.ts';
import {osLines,osSeg} from '../../../engine/lines.ts';
import {buzz,finLabels,how,label} from '../../../ui/device.ts';
import {duDuck,duPlay,duSongStop} from './sound.ts';
import {ease} from '../../../core/num.bake.ts';
import type {Beat,CombatEvents,HitResolved,Side} from '../../../combat/events.ts';
import type {Dot,Hand,Move,Program} from '../../../target/types.ts';
import type {DuFx} from './types.ts';
import type {Pose14} from '../rig.ts';
type BossHit=HitResolved&{side:Side};
export const duEl={box:$('#duel'),hp:$('#duHp'),lag:$('#duLag'),post:$('#duPost'),my:$('#duMy'),st:$('#duSt'),tip:$('#duTip'),end:$('#duEnd')};
/* The body of whoever is fighting */
const duSet=(p:Pose14)=>duel.who.body.set(p),duKick=(i:number,...v:number[])=>duel.who.body.kick(i,...v),duFist=(i:number)=>duel.who.body.fist(i),stiff=(w:number)=>{duel.who.body.rig.w=w},big=(move:string)=>duel.who.big.includes(move),pair=(move:string)=>bothArms(attackOf(duel.s,move)),caught=(move:string)=>!!attackOf(duel.s,move).grab; // pair: thrown with both arms. caught: a hand that catches, not just any yellow attack
export const duTip=(s:string,secs=0)=>{duEl.tip.textContent=s;duEl.tip.hidden=!s;duel.tipT=secs}; // secs: goes away by itself after this long

/* Graphics cards only really build a shader on its first draw (a hitch of up to .4 seconds on AMD), so warm up every effect off screen while the opponent is still falling; don't let it land on the first parry */
export function duWarm(){const at=()=>[0,-40,0];for(const k of[0,1,2])duel.fx.push({k,at,r:.1,t:0,life:.3,a:0,c:[1,1,1]});duel.fx.push({k:9,at,n:6,v:.1,c:[1,1,1],s:0,t:0,life:.3,sd:1});duel.lines=.01}
export function duFresh(){ // the body stands back in guard pose, turn off all unfinished effects
  const F=duel.who,face=$<HTMLImageElement>('#duFace');if(F.face&&face.getAttribute('src')!==F.face)face.src=F.face;face.hidden=!F.face;
  Object.assign(duel,{white:0,crack:0,core:1,fist:[0,0],cz:0,czTo:0,cr:0,fx:[],lean:0,leanT:0,trail:0,gray:0,grayTo:0,hot:[...F.hot[0]!]});
  F.body.fresh();duEl.end.hidden=true;duTip('')}

/* ── Tools ── */
function duWord(s:string,x:number,y:number,k:number,fill:string,life=.62){const c=project([x,y,0]);(FX as Dot[]).push({k:'word',s,x:clamp(c[0],view.W*.31,view.W*.69),y:Math.max(view.aR<.8?275:150,c[1]),size:Math.min(pxPerUnit(BR)*.46*k,view.W*.115*k),rot:rnd(-.08,.08),t:0,life,fill})}
function duFlash(at:readonly number[],o:Partial<DuFx>&{k:number}){duel.fx.push({at:()=>at,t:0,life:.3,a:0,c:[1,.75,.35],...o})}
export function duSparks(at:readonly number[],n:number,v:number,c:number[],s=0){duel.fx.push({k:9,at:()=>at,n,v,c,s,t:.035,life:.6,sd:Math.random()*99})}
function duSlow(k:number,t:number){if(REDUCED)k=Math.max(k,.6);game.slow=k;duel.slow=t} // t: real-world seconds

/* ── Boss attacks ── */
function duBeat({index,move:k,type,side:s}:Beat){ // take the wind-up pose for this beat
  const D=duel,F=D.who;D.glow[s<0?0:1]=DU_TELL[type];D.from=null;
  if(pair(k))D.glow=[DU_TELL[type],DU_TELL[type]];
  if(type==='dodge'){ // the color drains out of everything but what strikes
    D.grayTo=.72;D.grayK=9;stiff(F.heft[k]!);duSet(F.pose.windUp(k,s));
    if(live())duPlay('heave',.8,0,1.25);if(!D.slips)duTip(pair(k)?tr('duGrab'+how(),label('dodge')):tr('duNoGuard'),2.2);return} // the first line speaks of two arms
  stiff(F.heft[k]!*(index?1.35:1));
  duSet(F.pose.windUp(k,s));
  if(live())F.wind(k,s);
}
/* The "!" of a yellow attack: outside the boss's own left fist, on the right of the screen, so its face stays free. On a narrow screen it goes as far as the edge, and under the combo when that is in the way */
function duBang(){
  const[fx,fy]=project(duFist(1)) as [number,number],u=pxPerUnit(BR),size=Math.min(u*.69,view.W*.17),x=Math.min(view.W-size*.3-6,fx+u*.40+size*.2),c=$('#combo'),r=c.getBoundingClientRect(),hid=c.classList.contains('on')&&x+size*.3>r.left&&x-size*.3<r.right&&fy-size*.6<r.bottom&&fy+size*.6>r.top;
  (FX as Dot[]).push({k:'word',s:'!',x,y:hid?r.bottom+size*.8:fy,size,rot:.08,t:0,life:.42,fill:'#ffd21a'});
}
function duTell({type,move:k,side:s}:Beat){const D=duel,i=s<0?0:1;
  if(type==='dodge'){for(const j of pair(k)?[0,1]:[i])D.fx.push({k:0,at:()=>D.who.body.flash?.(j,k)??duFist(j),r:1.5,t:0,life:.40,a:j?-.3:.3,c:DU_TELL.dodge});duBang();if(live())duPlay('alert',.9);return}
  for(const j of pair(k)?[0,1]:[i])D.fx.push({k:0,at:()=>D.who.body.flash?.(j,k)??duFist(j),r:type==='heavy'?1.5:1.25,t:0,life:.27,a:(j===i?s:-s)*.25,c:DU_TELL[type]});if(live())duPlay('tell',type==='heavy'?.75:.5,s*.5,type==='heavy'?.72:1)}
function duSwing({move:k,type,side:s}:Beat){ // start the swing: remember where the fist is, duArm() in fight.ts carries it on
  const D=duel,F=D.who;D.from=F.body.rig.x.slice(8,14);stiff(24);duSet(F.pose.swing(k,s));
  if(live()){const[gain,rate]=F.whoosh(k);duPlay('swing',gain,type==='dodge'&&pair(k)?0:s*.5,rate)}
}
function duOpen(){stiff(9);duSet(duel.who.pose.open)}

/* ── The player dodges ── */
function duShort(){duEl.box.classList.remove('short');void duEl.box.offsetWidth;duEl.box.classList.add('short')} // not enough stamina: its bar shakes
function duDodge({side:s,ok}:{side:Side;ok:boolean}){
  const D=duel;if(!ok){duShort();return}
  D.leanTo=s*(REDUCED?.45:1);D.leanT=TUNING.dodge.evade+.04;buzz(1,12);if(live())duPlay('dash',.8,s*.4);
}
function duDodged({type,move,perfect}:BossHit){
  const D=duel,yellow=type==='dodge';D.leanT=Math.max(D.leanT,.16);D.grayTo=0;D.grayK=30;if(yellow&&!D.slips++||D.tipT>0)duTip('');
  if(!perfect){duWord(tr('duDodge'),0,.42,.62,'#fff',.5);buzz(2,24);return}
  D.gray=0;setGray(0);D.lines=1;stage.blink=1;game.flash=Math.max(game.flash,.2);if(!REDUCED)D.czTo=.30;duWord(tr('duDodgePerfect'),0,.55,1,'#ffe15a');buzz(3,18,30,60);
  duSlow(yellow?.24:.32,yellow?.50:.30);if(live()){duDuck(.16,.42);duPlay('perfect',.8,0,1.18)}
  if(D.state==='open'){stiff(8);duSet(D.who.pose.slipped(caught(move),D.leanTo));duKick(2,2.5)} // it falls forward through the empty spot, wide open. Never sideways: the player is the one who moved
}
/* ── The boss guards ── */
function duShield(){stiff(17);duSet(duel.who.pose.shield);if(live())duPlay('raise',.9,0,.7)}
function duOpened(){ // pushed open
  stiff(13);duSet(duel.who.pose.opened);duKick(2,-3);duSparks([0,.35,.8],26,3.4,[1,.72,.35]);duFlash([0,.35,.9],{k:0,r:1.1,life:.22,a:.3,c:[1,.80,.42]});
  game.stop=Math.max(game.stop,.07);if(opts.shake)game.quake=Math.max(game.quake,.25);duWord(tr('duOpened'),0,.58,.8,'#fff');buzz(2,30);if(live())duPlay('opened',.45,0,1.5);
}
function duDeflect(){ // it threw the punch back while the guard was going up; its counterattack is already on the way
  handsOff();duKnock(0,[.34,.16,.34]);duKick(2,3);duSparks([0,.35,.9],30,4.2,[.8,.88,1]);duFlash([0,.35,.95],{k:0,r:1.2,life:.20,a:.4,c:[.8,.88,1]});
  game.stop=Math.max(game.stop,.08);game.kv+=2;if(opts.shake)game.quake=Math.max(game.quake,.3);duWord(tr('duDeflect'),0,.58,.85,'#cfdcff');duTip(tr('duWaitGuard'),2.4);buzz(2,40);if(live())duPlay('parry',.9,0,.66);
}
export function duClink(at:readonly number[],s:number){duSparks(at,8,2.2,[.8,.88,1],s);duFlash(at,{k:2,r:.26,life:.08,c:[.8,.88,1]});if(live())duPlay('clink',.7,s*.3,1.45)} // a quick hit bounces off

/* ── Result of each beat ── */
function duParry({move,side:s,perfect}:BossHit){
  const D=duel,i=s<0?0:1,two=pair(move),at=[two?0:s*DU_AT[0],DU_AT[1]+.05,DU_AT[2]+.05],slam=big(move);if(D.parries===3)duTip('');D.white=perfect?.7:.4;
  duKnock(slam?0:s,slam?[.26,.34,-.30]:[.30,.20,-.34]);duKick(8+i*3,s*(slam?7:11),slam?11:7,perfect?-19:-13);if(two)duKick(11-i*3,-s*7,11,perfect?-19:-13);duKick(3,s*(perfect?6:3.5));duKick(2,perfect?-5.5:-3.2);duKick(4,perfect?-4.5:-2.4);duKick(6,-2.5);
  duSparks(at,perfect?64:30,perfect?6.2:4,perfect?[1,.86,.50]:[1,.62,.22],s);duFlash(at,{k:2,r:perfect?.62:.42,life:.10,c:perfect?[.7,.88,1]:[1,.66,.26]});duFlash(at,{k:0,r:perfect?1.75:.95,life:perfect?.30:.20,a:rnd(-.5,.5),c:perfect?[.72,.88,1]:[1,.80,.42]});
  game.stop=Math.max(game.stop,perfect?.13:.075);game.flash=Math.max(game.flash,perfect?.25:.18);if(opts.shake)game.quake=Math.max(game.quake,perfect?.34:.18);
  const broke=D.state==='stag';
  if(perfect){D.fx.push({k:1,at:()=>at,r:2.5,t:0,life:.42,a:0,c:[.45,.72,1]});D.lines=1;stage.blink=1;if(!REDUCED){D.czTo=.52;D.cr=s*.085}duWord(tr('duPerfect'),-s*.98,.52,1.05,'#ffe15a');buzz(3,18,30,70);if(!broke)duSlow(.26,.36);if(live()){duDuck(.16,.42);duPlay('perfect',1.25)}}
  else{duWord(tr('duParry'),-s*.90,.40,.72,'#fff');buzz(2,28);if(live())duPlay('parry',1.35,s*.3,rnd(.97,1.05))}
}
function duBreak(){ // posture break: the whole armor cracks open, completely exposed
  const D=duel;D.fx=D.fx.filter(q=>q.k!==1);D.crack=1;stiff(6.5);duSet(D.who.pose.broken);duKick(2,-5);duKick(1,-3);
  duSparks([0,.35,.7],90,5,[1,.55,.15]);D.fx.push({k:1,at:()=>[0,.3,.4],r:3.4,t:0,life:.6,a:0,c:[1,.6,.25]});stage.blink=1;game.flash=Math.max(game.flash,.35);D.lines=1;if(!REDUCED)D.czTo=.95;if(opts.shake)game.quake=Math.max(game.quake,.6);game.stop=Math.max(game.stop,.16);duSlow(.22,.62);
  for(let i=FX.length;i--;)if((FX as Dot[])[i].k==='word')FX.splice(i,1);duWord(tr('duBreak'),0,.62,1.35,'#ff5a4d',.95);buzz(4,40,30,120);if(live()){duDuck(.05,.8);duPlay('break',1.1)}
}
let reds=0; // heavy attacks missed by a little since the page opened
function duBlock({move,side:s,missed}:BossHit){
  if(missed){duWord(tr(missed==='early'?'duEarly':'duLate'),-s*.90,.40,.66,'#ffb0a3');if(reds++<2)duTip(tr('duRed'),2.6)}
  const slam=big(move),at=[pair(move)?0:s*DU_AT[0],DU_AT[1],DU_AT[2]+.05];duKnock(slam?0:s,[.05,-.12,.20]);duFlash(at,{k:2,r:.34,life:.10,c:[1,.62,.30]});duSparks(at,9,1.7,[1,.7,.4],s);
  game.stop=Math.max(game.stop,.03);if(opts.shake)game.quake=Math.max(game.quake,slam?.4:.2);game.kv+=slam?1.6:.8;duKick(2,-1);buzz(1,20);if(live())duPlay('block',slam?1.1:.8,s*.3,slam?.82:1);
}
export function handsOff(){for(const h of hands as unknown as Hand[])if(h.phase==='out'||h.phase==='hold'){h.cmd??={K:(KINDS as Record<string,Move>).straight};h.from=clonePose(h.pose);h.phase='back';h.t=0;h.queue=null}dropPunch()} // hit or deflected while punching: both hands come back
function duTired(){duKnock(0,[.5,-.35,.3]);duWord(tr('duTired'),0,.2,.85,'#cfcdf3');if(live())duPlay('hurt',.8,0,.8)}
function duHurt({move,side:s,through,chased}:BossHit){
  const D=duel,slam=big(move);D.grayTo=0;D.grayK=2.2;if(caught(move)){duKnock(0,[.5,-.4,.3]);game.kzTo=0;game.kv-=6}if(through||chased)duTip(tr(through?'duNoGuard':'duNoDodge'),2.4);if(chased)D.leanT=0; // grabbed: yanked forward. Caught while dodging: thrown back to the middle
  game.stop=Math.max(game.stop,.06);if(opts.shake){quake(slam?.95:.6,slam?14:8);game.lean=clamp(game.lean-s*.9,-1,1)}if(!REDUCED)D.cr=-s*(slam?.10:.06);game.kv+=slam?4:2.4;
  handsOff();
  duEl.box.classList.remove('ouch');void duEl.box.offsetWidth;duEl.box.classList.add('ouch');buzz(3,90);if(live()){duPlay('hurt',slam?1.15:.9,s*.2,slam?.85:1);duDuck(.45,.3)}
}
function duThrown(){duel.grayK=14;duel.cr=0;duel.leanT=0} // caught: gray means "dodge now", and it is too late for that. What follows is the ride of this boss (Ride in types.ts), its camera is in duCam
function duLose(){duHandsBack();duSlow(.25,1);stiff(7);duSet(duel.who.pose.lost);duSongStop();if(live())duPlay('fall',1);duEl.end.hidden=false;duEl.end.innerHTML='';const a=document.createElement('b'),c=document.createElement('span');a.textContent=tr('duLose');c.textContent=tr('duAgain');duEl.end.append(a,c);duTip('')}
function duPhase(){ // half health: phase change
  const D=duel;D.fist=[0,0];stiff(9);duSet(D.who.pose.charge??D.who.pose.broken);D.czTo=REDUCED?0:-.25;duTip('');if(live()){duDuck(.02,.75);duPlay('charge',.9)}
}
function duRoar(){const D=duel,hue=D.who.burst;D.who.rage?.();stiff(19);duSet(D.who.pose.roar??D.who.pose.open);D.hot=[...D.who.hot[1]!];D.white=.45;D.core=2;stage.blink=1;game.flash=.5;D.lines=1.3;if(opts.shake)quake(1,14);game.kv+=5;duSlow(.35,.5);
  duSparks([0,.30,.5],110,6,hue??[1,.25,.10]);D.fx.push({k:1,at:()=>[0,.3,.3],r:4.6,t:0,life:.8,a:0,c:hue??[1,.22,.12]});duWord(tr('duPhase'),0,.60,1.25,'#ff5a4d',1.1);buzz(4,200);if(live())duPlay('roar',1.15);duKnock(0,[.25,-.2,.35])}
function duFinish(){ // out of health: sudden silence, wait for the finisher
  const D=duel;D.fist=[0,0];D.crack=1;stiff(6);duSet(D.who.pose.beaten);duKick(2,-4);duSlow(.20,.8);D.lines=1;if(!REDUCED)D.czTo=.45;game.flash=Math.max(game.flash,.6);if(opts.shake)game.quake=Math.max(game.quake,.5);
  duTip(tr(how()==='Touch'?'duFinTouch':'duFinKeys',finLabels().join(' / ')));duEl.tip.classList.add('hot');buzz(5,60,40,60,40,200);if(live()){duDuck(.0,1.4);duPlay('down',1,0,.8)}
}
export function duGreet(){ // just touched down: announce its name or the round; if the player has never parried, remind them of the button
  duKick(1,-2.2);duKick(4,2.2);duWord(duel.round?tr('duRound',duel.round+1):duel.who.name(),0,.55,.9,'#fff');if(!duel.parries)duTip(tr('duTip'+how(),label('guard')));
}
export function duGuardUp(){for(const h of hands as unknown as Hand[])duRaise(h);if(live())duPlay('raise',.5)}
export function duStand(){ // the finisher is about to play: stand straight so it can aim
  const D=duel;D.czTo=0;D.fx=[];D.grayTo=0;duEl.tip.classList.remove('hot');duTip('');duSongStop();stiff(9);duSet(D.who.pose.stand)}

const on=<K extends keyof CombatEvents>(type:K,fn:(e:CombatEvents[K])=>void)=>battle.on(type,e=>{if(duel.on)fn(e)},PRIORITY.target);
on('beat-start',duBeat);on('tell',duTell);on('swing',duSwing);on('combo-end',duOpen);
on('hit-resolved',e=>{if(e.by==='boss')({parried:duParry,blocked:duBlock,hit:duHurt,dodged:duDodged})[e.result as 'parried'|'blocked'|'hit'|'dodged'](e as BossHit)});
on('dodge',duDodge);on('guard-up',duShield);on('guard-break',duOpened);on('deflect',duDeflect);on('thrown',duThrown);on('winded',duShort);
on('tired',duTired);on('posture-break',duBreak);on('phase-change',duPhase);on('roar',duRoar);on('finish-ready',duFinish);on('lose',duLose);
on('round-start',()=>{duFresh();setRage(0)});

/* ── Drawing ── */
export const duHeat=()=>duel.who.heat?.()??(duel.state==='finish'?1:Math.max(duel.phase>1&&duel.core>.5?.72:0,Math.pow(duel.hype/100,1.6)*.6));
/* A dodge moves the player, never the boss: the camera steps aside and dips, the head tilts, and the eyes stay on the boss, so it is seen from the side while the background swings the other way */
function duSway(){
  const D=duel,x=D.lean*SLIDE,far=Math.abs(x);if(!D.lean&&!D.trail)return;
  const off=Math.min(far*.35,view.tan*view.aR*5*.14),y=-.13*D.lean*D.lean,roll=opts.shake?-.11*D.lean:0; // off: how far the boss ends up from the middle, little on a narrow screen
  view.cam[0]+=x;view.cam[1]+=y;view.roll+=roll;view.sway={x,y,roll,yaw:Math.sign(x)*Math.atan((far-off)/5),lag:(D.lean-D.trail)*.34};
}
/* Thrown away: the eyes follow the ride. The player's own hands stay with the body and come up again at its end */
function duRide(){
  const q=duel.who.ride!.cam(duel.t,duel.wait),z=norm(sub(q.at,q.look)),C=add(q.at,[view.cam[0],view.cam[1],view.cam[2]-5]);
  view.cam=[C[0]!,C[1]!,C[2]!];view.pitch+=Math.asin(clamp(z[1]!,-1,1));view.sway={x:C[0]!,y:C[1]!-q.low,roll:q.roll,yaw:Math.atan2(z[0]!,z[2]!),lag:0};view.roll+=q.roll;
}
export function duCam(){if(duel.state==='throw'&&duel.who.ride){duRide();return}duSway();view.cam[2]-=duel.cz;view.cam[1]+=duel.cz*.05;if(opts.shake)view.roll+=duel.cr;if(duel.state==='lose'){const e=ease(duel.t,0,.35);view.cam[1]-=.55*e;view.pitch-=.10*e;if(opts.shake)view.roll+=.12*e}}
export function duDrawFx(){ // sparks, flashes, shockwave rings, speed lines: over both hands
  const D=duel,rush=REDUCED?0:Math.min(1,Math.abs(D.lean-D.trail)*1.6);D.who.fx?.();if(!D.fx.length&&D.lines<=0&&rush<.05)return;
  osLines(()=>{
    for(const q of D.fx)if(q.k===9){const A=q.at(),H=(j:number)=>{const v=Math.sin((j+1)*12.9898+q.sd!*7.7)*43758.5453;return v-Math.floor(v)},P=(d:number[],t:number)=>{const u=(1-Math.exp(-4.2*t))/4.2;return[A[0]+d[0]*u,A[1]+d[1]*u-2.6*t*t,A[2]+d[2]*u]};
      for(let j=0;j<q.n!;j++){const a=H(j)*6.283,r=.25+.95*H(j+200),v=q.v!*r,d=[Math.cos(a)*v+q.s!*v*.35,Math.sin(a)*v+.5,(H(j+400)-.35)*v*.7],L=q.life*(.35+.65*H(j+600)),k=q.t/L;if(k>=1)continue;const t1=q.t,t0=Math.max(0,t1-.045-.03*r);osSeg(spPx(P(d,t0)),spPx(P(d,t1)),.002,.017*(1.2-k),q.c,(1-k*k)*1.4,.8)}}
    if(rush>=.05){const W=(glc as HTMLCanvasElement).width,Hh=(glc as HTMLCanvasElement).height,f=Math.floor(performance.now()/42);for(let j=0;j<22;j++){const a=duHash(j*3+f*17),b=duHash(j*5+f*11),y=Hh*(j+a)/22,x=W*(b*1.3-.3),l=W*(.10+.25*a)*rush;osSeg([x,y,Hh*.5],[x+l,y+view.roll*l,Hh*.5],.0006,.003+.006*b,[1,1,1],rush*.5*Math.min(1,Math.abs(y/Hh-.45)*3),1)}} // the world rushing past sideways
    if(D.lines>0&&!REDUCED){const W=(glc as HTMLCanvasElement).width,Hh=(glc as HTMLCanvasElement).height,c=spPx([0,.15,1.5]),R=Math.hypot(W,Hh)*.62,f=Math.floor(performance.now()/42);for(let j=0;j<46;j++){const h=duHash(j*3+f*17),a=(j+duHash(j+f*5))/46*6.283,r0=R*(.52+.34*h),x=Math.cos(a),y=Math.sin(a);osSeg([c[0]+x*r0,c[1]+y*r0,Hh*.5],[c[0]+x*R*1.35,c[1]+y*R*1.35,Hh*.5],.0004,.005+.010*duHash(j+f),[1,1,1],Math.min(1,D.lines)*.75,1)}}
  });
  const quads=D.fx.filter(q=>q.k<9);if(!quads.length)return;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(duQuadP.p);gl.bindVertexArray(bgVAO);
  for(const q of quads){const p=spPx(q.at()),r=q.r!*p[2];gl.uniform4f((duQuadP as unknown as Program).u.uQ,p[0]/(glc as HTMLCanvasElement).width*2-1,p[1]/(glc as HTMLCanvasElement).height*2-1,r/(glc as HTMLCanvasElement).width*2,r/(glc as HTMLCanvasElement).height*2);gl.uniform4f((duQuadP as unknown as Program).u.uS,q.k,q.t/q.life,q.a,1);gl.uniform3fv((duQuadP as unknown as Program).u.uC,q.c);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
}
const duSeen:Record<string,number|string>={};let duLagV=1;
export function duHud(){const D=duel,set=(k:keyof typeof duEl,v:number)=>{v=Math.round(clamp(v,0,1)*400)/400;if(duSeen[k]!==v){duSeen[k]=v;duEl[k].style.transform=`scaleX(${v})`}};
  const hp=D.hp/D.s.foe.hp;duLagV=hp>duLagV?hp:duLagV+(hp-duLagV)*(1-Math.exp(-D.raw*3.5));set('hp',hp);set('lag',duLagV);set('post',D.state==='stag'?1-D.t/D.wait:D.post/100);set('my',D.my/TUNING.my);set('st',D.st/100); // broken: the bar runs out with the time left until the boss recovers
  const name=D.who.name();if(duSeen.name!==name){duSeen.name=name;$('#duel .foe b').textContent=name} // also when the language changes
  const c=(D.post>70||D.state==='stag'?'near ':'')+(D.my<30?'low ':'')+(D.st<35?'tired ':'')+(D.phase>1?'two ':'');if(duSeen.c!==c){duSeen.c=c;for(const k of['near','low','tired','two'])duEl.box.classList.toggle(k,c.includes(k+' '))}
  const y=Math.round(view.cover);if(duSeen.y!==y){duSeen.y=y;duEl.box.style.setProperty('--above',y?`calc(${y}px + var(--lift,0px))`:null)}} // the hint sits above the touch buttons
