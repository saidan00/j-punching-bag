/* ───────── Score, combo, rage ───────── */
// @ts-nocheck
import {$,REDUCED,clamp,rnd,store} from '../core/base.ts';
import {ACT,L,Rt,opts} from '../ui/actions.ts';
import {tr} from '../core/lang.ts';
import {buzz,rumble} from '../ui/device.ts';
import {BR,hurry,isReady} from '../engine/webgl.ts';
import {project,pxPerUnit,view} from '../engine/view.ts';
import {target} from '../target/target.ts';
import {PRIORITY} from '../combat/events.ts';
import {TUNING,finisherGate,trainingRage} from '../combat/rules.ts';
import {battle} from './battle.ts';
import {createPace,pressPunch,stepPace} from '../stances/beat.ts';
import {nextHand,requestPunch,throwPunch} from '../stances/hands.ts';
import {KINDS,nextStance,stance,swap} from '../stances/stance.ts';
import {FX,audioOn,chainSound,fin,flashPad,hitSound,koSlamSound,koSound,pickFinisher,spawnFx,startFinisher,toast} from '../late.ts';
import {KO_HIT} from '../target/ko-sound.bake.ts';
export const game={hits:0,combo:0,best:store.get('best',0),last:-9,rage:0,keep:0,heat:0,time:0,stop:0,slow:1,shake:0,quake:0,kz:0,kv:0,kzTo:0,wave:0,flash:0,lean:0,script:[],busy:false,rot:.1,spin:0};
export const elHits=$('#hits'),elCombo=$('#combo'),elBest=$('#best');
export const showBest=()=>elBest.textContent=game.best>2?tr('best',game.best):'';
function countHit(){
  if(document.body.classList.contains('learning'))return; // thrown by a tutorial card, not by the player
  game.hits++;elHits.textContent=game.hits;
  const now=performance.now();game.combo=now-game.last<TUNING.combo.window*1000?game.combo+1:1;game.last=now;
  if(game.combo>game.best){game.best=game.combo;showBest()}
  if(game.combo>2){elCombo.textContent=`Combo ×${game.combo}`;elCombo.classList.add('on');
    if(!REDUCED)elCombo.animate([{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'})}
}
/* Who hears what on a hit (strike() in battle.ts). Score is counted first because later parts need the combo number. A solo move handles its own sound, visuals and camera; a tap only pushes the target */
const mine=fn=>e=>{if(e.by==='player')fn(e)},full=fn=>mine(e=>{if(!e.solo)fn(e)}); // a boss's moves: the boss handles their presentation itself
battle.on('hit-resolved',mine(e=>target.take(e)),PRIORITY.body);
battle.on('hit-resolved',mine(({cmd,tap})=>{if(tap)return;countHit();if(!game.busy&&target.training)setRage(trainingRage(game.rage,game.combo,cmd.K.rage))}),PRIORITY.score);
battle.on('hit-resolved',full(({power:p,dir,final})=>{
  game.stop=final?.20:game.combo>6?.012+.012*p:.016+.022*p;game.shake=Math.min(1.6,game.shake+(final?1.5:.22*p));game.flash=Math.min(1,game.flash+(final?1:.24*p));
  game.lean=clamp(game.lean+dir[0]*.5*p,-1,1);
}),PRIORITY.camera);
battle.on('hit-resolved',full(({move,power:p,at,final})=>{
  hitSound(move,p,clamp(at[0]*1.4,-.8,.8));if(p>.8&&Math.random()<.6)chainSound(.25*p);
  buzz(final?5:p>.8?2:1,...final?[140,30,90,30,160]:[Math.round(10+14*p)]);
}),PRIORITY.audio);
battle.on('hit-resolved',full(e=>spawnFx(e.at,e.power,e.cmd,e.from)),PRIORITY.vfx);
battle.on('hit-resolved',mine(e=>{if(target.react&&!game.busy)target.react(e)}),PRIORITY.target);
battle.on('hit-resolved',mine(e=>{if(!e.final)return;const f=fin.cur;f&&f.struck?f.struck():knockOut()}),PRIORITY.finish);
battle.on('finish',f=>knockOut(f));
export function setRage(v){
  game.rage=clamp(v,0,100);const b=$('#pads'),full=game.rage>=100;b.style.setProperty('--fill',game.rage/100);
  if(b.classList.contains('full')!==full){b.classList.toggle('full',full)}
}
export function unleash(slot){ // slot: which finisher button, counted from 0. Returns true if the move comes out
  if(game.busy||swap.to)return;
  const no=target.noFinisher&&target.noFinisher();if(no){toast(tr(no));return}
  if(finisherGate(game.rage,null)==='rage-low'){toast(tr('rageLow',Math.floor(game.rage)));return}
  const f=pickFinisher(opts.fins[slot]);
  if(!f||!isReady(f)){if(f)hurry(f);toast(tr('finLoading'));return} // not loaded yet: do not spend the rage bar
  game.busy=true;let t=0;const n=f.lead??10,seq=n?stance.lead.slice(-n):[];
  seq.forEach((k,i)=>{game.script.push({t,fn:()=>throwPunch(i%2?Rt:L,k,{speed:1.45,power:.62,force:true})});t+=.1});
  t+=.12;game.script.push({t,fn:()=>startFinisher(f)});return true;
}
export function quake(v,px){ // a heavy shake: the scene, the score, the buttons and the controller
  rumble(v>=.8?5:v>=.5?4:3,v*520);
  if(!opts.shake)return;game.quake=Math.max(game.quake,v);
  for(const e of document.querySelectorAll('.score,body:not(.dueling) .tools,#pads'))e.animate(Array.from({length:14},(_,i)=>{const k=px*Math.pow(1-i/13,1.6);return{transform:`translate(${rnd(-k,k)}px,${rnd(-k,k)}px)`}}),{duration:v*620}); // the pause button keeps still, or it would run into the bars
}
function knockOut(c={}){ // c: see Finish in combat/events.ts. finishing blow: the bag bursts apart, the K.O text slams down, then a new bag drops. c.pierce: the bag stays whole, only a hole is punched through, so wait longer to show the hole. c.late: how many seconds later the K.O text slams down. c.mute: the move makes its own burst sound. A bag in flight (bag.fly) bursts where it is flying to
  if(c.pierce){const low=target.slump?target.slump():0;game.slow=1;setRage(game.keep);game.keep=0;koEnd(.52,-.62-low);return}
  target.shatter();const fly=target.body.flying;
  game.slow=.5;setRage(game.keep);game.keep=0;if(!c.mute)koSound(fly?.05:.15);
  game.kz=fly?.22:-.62;game.kv=0;game.kzTo=0;game.wave=.001;quake(1,16);koEnd(c.late||0);
}
export const afterKO={run:null}; // after a K.O: return true if no new target should drop in (scenes/match.ts)
function koEnd(d=0,y=.12){ // d: delayed by how many seconds; y: where across the bag the K.O text sits
  game.script.push({t:.66+d,fn:()=>{game.slow=1}},{t:1-KO_HIT+d,fn:koSlamSound},{t:.88+d,fn:()=>{
    FX.push({k:'ko',s:'K.O',x:view.W/2,y:project([0,y,0])[1],size:Math.min(pxPerUnit(BR)*1.15,view.W*.36),rot:-.07,t:0,life:1.35})}},
  {t:1+d,fn:()=>{quake(.55,8);game.flash=Math.max(game.flash,.45)}}, // the text takes .12 seconds to fly in: sound, shake and flash all land as the text hits the screen
  {t:1.82+d,fn:()=>target.leave()},{t:2.42+d,fn:()=>{if(!(afterKO.run&&afterKO.run()))target.renew()}});
}
/* In a fight the punches keep a beat (stances/beat.ts), the bag takes them as fast as they come */
const pace=createPace(),punch=go=>{if(target.training)go();else pressPunch(pace,game.time,go)};
export const dropPunch=()=>{pace.kept=null},stepPunch=()=>{if(target.training)dropPunch();else stepPace(pace,game.time)};
const canThrow=k=>!game.busy&&!swap.to&&!(target.stuck&&target.stuck(KINDS[k].type||'fast'));
/* Every device ends here: id is an action of ui/actions.ts. o.at: when it was really pressed (performance.now(), only the controller needs it), o.hand: this hand must punch, o.by: the on-screen button for several moves that chose this one, its hands change at random */
export function press(id,o={}){
  const a=ACT[id];audioOn();flashPad(o.by||id);if(a.guard||a.dodge)dropPunch();if(a.guard){if(target.guard)target.guard(true,o.at);return}if(a.dodge){if(target.dodge)target.dodge(o.at);return}if(a.sys){nextStance();return}
  if(a.fin!=null){if(!fin.cur)unleash(a.fin);else if(fin.t>.2&&fin.cur.skip)fin.cur.skip();return} // press again to skip the cutscene
  punch(()=>{const k=stance.moves[id]?.[0];if(!k||!canThrow(k))return false;requestPunch(nextHand(o.hand,!!o.by),k);return true});
}
export function release(id){if(ACT[id].guard&&target.guard)target.guard(false)}
export function punchAt(x,y){ // a tap right on the target: punch that spot. The middle takes turns, the sides use the hand on that side
  audioOn();punch(()=>{
  const c=project(target.body.pos),k=pxPerUnit(BR),lx=(x-c[0])/k,ly=clamp((c[1]-y)/k,-1.05,1.05),ang=Math.asin(clamp(lx/BR,-.95,.95));
  const m=stance.aim(ang,ly);if(!canThrow(m.kind))return false;requestPunch(nextHand(Math.abs(lx)>.12?(lx<0?L:Rt):undefined),m.kind,{aim:{ang:m.ang,y:ly}});return true});
}

