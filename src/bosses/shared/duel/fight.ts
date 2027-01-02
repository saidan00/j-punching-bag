/* ───── A boss fight: running it ─────
   The rules are in src/combat/rules.ts; this file only feeds actions into the rules (commit) and passes the events they return on to show.ts. A boss is a Fighter (types.ts): fighter() gives it a scene and turns it into a Target. Sound is in sound.ts, the guarding hands in guard.ts.
   The opponent attacks in chains of beats: wind-up (wind) → a flash tells exactly TUNING.tell seconds ahead → throw (strike) → contact. Pressing guard right at contact is a parry, holding it from earlier is a block.
   duel.clk runs on the scene's time (slower during slow motion, nearly stopped during hit-stop), so the parry window always matches the picture on screen */
import {$,REDUCED,clamp,lerp,rnd} from '../../../core/base.ts';
import {add,m3tv,mix3,sub} from '../../../core/math.ts';
import {hurry,isReady,setGray} from '../../../engine/webgl.ts';
import {measureInset} from '../../../engine/view.ts';
import {bag,pendulum,weigh} from '../../../target/bag.ts';
import {stage,steps} from '../../../target/target.ts';
import {hands,nextHand,requestPunch} from '../../../stances/hands.ts';
import {KINDS,stance,swap} from '../../../stances/stance.ts';
import {addScene} from '../../../scenes/scene.ts';
import {emitAll} from '../../../combat/events.ts';
import {modeOf} from '../../../combat/modes.ts';
import {TUNING,attackOf,beaten,bothArms,canPunch,createDuel,finisherGate,halved,provoked,reduce,speedOf} from '../../../combat/rules.ts';
import {opts} from '../../../ui/actions.ts';
import {battle} from '../../../scenes/battle.ts';
import {game,setRage} from '../../../scenes/game.ts';
import {duQuadP} from './quad.ts';
import {SLIDE,duel} from './state.ts';
import {duHand,duHandsBack,duRaise} from './guard.ts';
import {duCam,duClink,duDrawFx,duEl,duFresh,duGreet,duGuardUp,duHeat,duHud,duSparks,duStand,duTip,duWarm,handsOff} from './show.ts';
import {osLineP} from '../../../engine/lines.ts';
import {prev} from '../../../scenes/loop.ts';
import {lessonPlayer} from './lesson.ts';
import {duSong,duSongStop,duSounds} from './sound.ts';
import {ease} from '../../../core/num.bake.ts';
import type {Hit,HitResolved} from '../../../combat/events.ts';
import type {Action,DuelState,SeqBeat,Step} from '../../../combat/rules.ts';
import type {Target} from '../../../target/target.ts';
import type {Hand} from '../../../target/types.ts';
import type {Fighter} from './types.ts';

/* The only place that changes the fight state. The rage bar in the duel is the hype */
function commit(s:DuelState){const{hype,status}=duel.s;duel.s=s;if(s.hype!==hype)setRage(s.hype);if(s.status!==status)document.body.classList.toggle('finishing',s.status==='finish')} // finishing: a phone swaps the guard button for the finishers
const picked=()=>modeOf(opts.difficulty),BETWEEN=/^(drop|lose|fin)$/; // the difficulty chosen in Settings. A round keeps the one it began with, so it is only taken over between two rounds
function act(a:Action,first?:(was:DuelState)=>void){ // first: what must be done before the events are played out
  const was=BETWEEN.test(duel.s.status)?{...duel.s,mode:picked()}:duel.s,{state,events}=reduce(was,a,Math.random);commit(state);if(first)first(was);emitAll(battle,events);battle.flush();return was;
}

/* ── Entering, leaving, new round ── */
let gone=false;const hideHands=(on:boolean)=>{if(on!==gone){gone=on;stage.hands=!on}}; // while the boss throws the player away
const show=(on:boolean,who=duel.who)=>{hideHands(false);duel.who.undress?.();demo.show(null);duel.who=who;duel.on=on;document.body.classList.toggle('dueling',on);document.body.classList.remove('finishing');duEl.box.hidden=!on;duel.slow=0;duel.s={...createDuel(who.foe,picked()),parries:duel.parries};duFresh();who.victim.reset();duSongStop();setGray(0);measureInset()}; // parries: once you have parried, no need to point out the button again
function duLand(){ // just touched the ground
  act({type:'land'});duGreet();
}

/* ── Buttons ── */
const again=(was:DuelState)=>{if(was.status==='lose'&&duel.state!=='lose')game.slow=1}; // just started a rematch
export function duGuard(on:boolean,at=performance.now()){ // at: when the button was really pressed, earlier than now on a controller (ui/gamepad.ts)
  const D=duel;if(!on){act({type:'guard',down:false});return}if(!D.on)return;
  const offset=clamp((at-prev)/1000,0,.05)*D.rate; // the part of a frame between the last tick and the press
  again(act({type:'guard',down:true,offset,busy:!!(game.busy||swap.to)},was=>{if(D.press===was.press||was.status==='lose')return;duGuardUp()}));
}
function duDodge(at=performance.now()){if(duel.on)act({type:'dodge',offset:clamp((at-prev)/1000,0,.05)*duel.rate,busy:!!(game.busy||swap.to)})}
const duStuck=(kind?:'fast'|'heavy')=>{const no=!canPunch(duel.s,kind);again(act({type:'punch-pressed',kind}));return no}; // while down, out of stamina, or waiting for the finishing blow you cannot punch

/* ── Tutorial cards ── */
const demo=lessonPlayer({commit,play(events){emitAll(battle,events);battle.flush()},slow(k){game.slow=k},fresh:duFresh,
  press(id,down){if(id==='dodge')act({type:'dodge'});else if(down)act({type:'guard',down},duGuardUp);else act({type:'guard',down})},
  drop:handsOff,punch(type){const k=Object.values((stance as unknown as {moves:Record<string,string[]>}).moves).map(m=>m[0]!).find(k=>((KINDS as Record<string,{type?:string}>)[k]!.type??'fast')===type);if(k)(requestPunch as (i:number,kind:string)=>void)((nextHand as ()=>number)(),k)}}); // thrown with whatever stance is in hand

/* ── My punch hits it ── */
let blow:Step|null=null; // the hit being handled: the rules already computed it in resolve, it is applied only in react
function duResolveHit(hit:Hit):HitResolved{
  hit=weigh(hit);blow=reduce(duel.s,{type:'player-hit',hit,busy:game.busy},Math.random);
  const e=blow.events[0]?.data as HitResolved|undefined;return{...hit,result:e?e.result:'hit',damage:e?e.damage:0,posture:e?e.posture:0,kill:!!hit.final};
}
/* How it reacts depends on the effect label, not on the move name; a label its table does not list counts as blunt */
function duReact({effect,at:w,power:p,result,side:s=0}:Omit<HitResolved,'side'>&{side?:number}){ // called when a finisher is not playing
  const D=duel,{kick}=D.who.body,T=D.who.react,{state,events}=blow!;if(!events.length)return;const stag=D.state==='stag',shut=result==='blocked',soft=D.state==='atk'||shut?.25:stag?1.25:1;if(shut)(D.who.bounce??duClink)(w,s);D.white=Math.max(D.white,stag?.55:.32);D.who.struck?.(w,s,{power:p,shut,open:stag});
  const{back:b,twist:q,chip}=T[effect]||T.blunt;kick(2,-1.5*p*soft*b);kick(4,-1.3*p*soft*b,s*.7*p*soft*q);kick(3,s*1.1*p*soft*q);kick(6,-2*p*soft*b,-s*1.6*p*soft*q);if(chip)duSparks(w,4,1.4,chip);if(stag)duSparks(w,7,2.2,[1,.55,.2]);
  commit(state);emitAll(battle,events.slice(1)); // the first event is this very hit, strike() is already emitting it
}

/* ── Every frame ── */
function duArm(b:SeqBeat,bt:number){ // bring the fist being thrown to where my hand is; a grab and a blow with both arms bring both. It goes for the place where the player stood, so whoever stepped aside sees it pass by. A heavy attack follows the player instead
  const D=duel,k=b.move,K=attackOf(D.s,k),{type,strike}=K,{body,reach}=D.who,x=body.rig,p=clamp((bt-b.wind)/strike,0,1),e=Math.pow(p,1.9),u=1-e;
  for(const s of bothArms(K)?[-1,1]:[b.side]){const i=s<0?0:1,w=reach.at(k,s),T=body.local([w[0]!+(type==='heavy'?duel.lean*SLIDE:0),w[1]!,w[2]!]),A=D.from!.slice(i*3,i*3+3),c=reach.via(k,s,A,T);
  for(let j=0;j<3;j++){x.x[8+i*3+j]=u*u*A[j]+2*u*e*c[j]+e*e*T[j];x.v[8+i*3+j]=0}}
}
function duStep(dt:number,raw:number){
  const D=duel,F=D.who,{rig,kick,set,spring}=F.body;D.raw=raw;if(!D.on||document.querySelector('dialog[open]'))return; // the fight stands still while the settings dialog is open
  demo.step(raw);F.step?.(dt,raw);
  const was=D.s,S=was.status,t=was.t+dt,b=S==='atk'&&was.seq[was.bi],bt=was.bt+dt*speedOf(was);D.rate=raw>0?dt/raw:1;
  if(D.slow>0&&(D.slow-=raw)<=0){D.czTo=0;if(!game.busy)game.slow=1}
  for(let i=D.fx.length-1;i>=0;i--)if((D.fx[i].t+=raw*(game.stop>0?.45:1))>D.fx[i].life)D.fx.splice(i,1);
  D.cz+=(D.czTo-D.cz)*(1-Math.exp(-raw*(D.czTo?16:6)));D.cr*=Math.exp(-raw*5.5);D.lines=Math.max(0,D.lines-raw*3.2);D.white*=Math.exp(-raw*11);
  D.leanT-=dt;D.lean+=((D.leanT>0?D.leanTo:0)-D.lean)*(1-Math.exp(-dt*(D.leanT>0?22:10)));if(Math.abs(D.lean)<.001)D.lean=0;D.trail+=(D.lean-D.trail)*(1-Math.exp(-dt*11));if(!D.lean&&Math.abs(D.trail)<.001)D.trail=0;
  if(game.busy)D.grayK=12;const K=b&&attackOf(was,b.move),both=K&&bothArms(K),mine=(i:number)=>both||b&&(b.side<0?0:1)===i;
  if(!K||K.type!=='grab')D.grayTo=0;D.gray+=(D.grayTo-D.gray)*(1-Math.exp(-raw*D.grayK));if(Math.abs(D.grayTo-D.gray)<.01)D.gray=D.grayTo;setGray(D.gray);
  if(D.tipT>0&&(D.tipT-=raw)<=0)duTip('');
  const near=ease(D.post,45,100)*.75;D.crack=lerp(D.crack,S==='stag'||S==='finish'||S==='fin'?1:near,1-Math.exp(-raw*5));
  const on=S==='finish'?1.4+.9*Math.sin(t*9):S==='stag'?1.5+.6*Math.sin(t*14):S==='rage'&&t<.95?.15:1+.15*Math.sin(t*3);D.core=lerp(D.core,on,1-Math.exp(-raw*7));
  for(const i of[0,1])if(!mine(i))D.fist[i]*=Math.exp(-raw*9);
  const{state,events}=reduce(was,{type:'tick',dt,raw,busy:game.busy},Math.random);
  if(game.busy){ // a finisher is playing, the bag is bursting or a new opponent is dropping in
    commit(state);hideHands(false);if(D.state!==S)duStand();F.victim.step(dt,raw);if(D.hold<=0)duHandsBack();spring(dt);duHud();return}
  if(b){for(const i of[0,1])if(mine(i))D.fist[i]=Math.max(D.fist[i],ease(bt,b.wind*.15,b.wind))}
  else if(S==='idle'){rig.w=8;set(F.pose.idle(was.clk+dt))}
  else if(S==='stag'||S==='finish'){const f=S==='stag'?2.6:1.7,a=S==='stag'?.05:.06;rig.to[0]=Math.sin(t*f)*a;rig.to[5]=a===.05?.06+Math.sin(t*f)*.05:.05+Math.sin(t*f)*.06}
  else if(S==='rage'&&t<TUNING.rage.roarAt)rig.x[0]+=rnd(-.006,.006);
  else if(S==='throw')F.ride?.step(t,was.wait,dt);
  commit(state);
  const n=events.findIndex(e=>e.type!=='tell'&&e.type!=='swing'),lead=n<0?events.length:n;emitAll(battle,events.slice(0,lead));battle.flush(); // tell flash, throw the arm, then bring the fist all the way in, and only then the result
  if(b&&bt>=b.wind)duArm(b,bt);
  emitAll(battle,events.slice(lead));battle.flush();
  if(D.state==='finish')F.dress?.(t);
  if(S==='stag'&&D.state==='idle')kick(1,2);if(S==='rage'&&D.state==='idle')D.czTo=0;
  spring(dt,b&&bt>=b.wind&&D.state==='atk'&&D.n===was.n&&D.bi===was.bi?(both?2:b.side<0?0:1):-1);
  hideHands(D.state==='throw'&&!!F.ride&&!F.ride.hands(D.t,D.wait));
  if((D.guard||D.hold>0)&&D.state!=='throw'){for(const h of hands as unknown as Hand[])if(h.phase==='idle'||h.phase==='back')duRaise(h)}else duHandsBack();
  duSong();duHud();
}
for(const t of['blur','pagehide'])addEventListener(t,()=>duGuard(false));
steps.push(duStep);
const shared:Omit<Target,keyof Fighter['target']|'hold'|'body'|'surface'|'shatter'|'leave'>={training:false,resolve:duResolveHit,react:duReact,take(e){pendulum.take(e);if(game.busy)duel.who.victim.take(e)},renew(){duel.who.victim.reset();pendulum.renew()},
  landed:duLand,drawFx:duDrawFx,camera:duCam,heat:duHeat,stuck:duStuck,guard:duGuard,dodge:duDodge,demo:demo.show.bind(demo),lesson:demo.view,guardPose:duHand,
  beaten(){const{state,events}=beaten(duel.s);commit(state);emitAll(battle,events);battle.flush()},halved(){const s=halved(duel.s);if(s!==duel.s)commit(s)},
  provoke(combo,two){if(duel.state==='lose'){duStuck();return false}const step=provoked(duel.s,combo,two,Math.random);if(!step)return false;if(step.state.phase>duel.phase){duel.hot=[...duel.who.hot[1]!];duel.who.rage?.()}commit(step.state);emitAll(battle,step.events);battle.flush();return true}, // lost: first a rematch
  noFinisher:()=>finisherGate(game.rage,duel.s)==='not-finish'?'duNoFin':null};
/** Gives a boss its scene. card: what has to be loaded before the scene opens, its id is the id of the scene; the shaders and sounds of the fight itself are added here */
export function fighter(card:{id:string;progs:object[]},who:Fighter){
  duel.who??=who;duSounds(card.id);const ready={id:card.id,get progs(){return[...card.progs,duQuadP,osLineP]}};
  const t:Target={...pendulum,...shared,...who.target,hold:by=>who.victim.hold(by),...who.victim.slump?{slump:who.victim.slump}:{},...who.clips?{lessons:Object.keys(who.clips)}:{}};
  addScene({id:card.id,target:()=>t,dark:1,ready(){if(isReady(ready))return null;hurry(ready);return'duLoading'},enter(){show(true,who);duWarm()},exit(){show(false)}});
  return ready;
}
export {duel};
