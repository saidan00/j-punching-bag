/* ───── One boss fight, from the map to the results ─────
   Starts the boss's scene, counts what happens in it (combat/score.ts), and when the boss is finished grades it, saves the progress and goes back to the menu.
   A boss knows nothing about this: a fight opened straight with goTo() has no match around it and simply goes on to the next round */
import {store} from '../core/base.ts';
import {opts as saved} from '../ui/actions.ts';
import {hurry,isReady} from '../engine/webgl.ts';
import {steps,target} from '../target/target.ts';
import {STANCES,STANCE_LIST,brought as out,setStance,stance,swap as change} from '../stances/stance.ts';
import {owned,readBring} from '../stances/bring.ts';
import {battle} from './battle.ts';
import {afterKO as after,game as shared} from './game.ts';
import {goTo} from './scene.ts';
import {home} from './home.ts';
import {fin} from '../finishers/finisher.ts';
import {renderKeys,renderPads,saveOpts} from '../ui/input.ts';
import {ROSTER} from '../bosses/catalog.ts';
import {giftOf,lockedStances,readProgress,win} from '../bosses/progress.ts';
import {countAttack,createTally,grade} from '../combat/score.ts';
import {PRIORITY} from '../combat/events.ts';
import {FIRST_MODE} from '../combat/modes.ts';
import {TUNING} from '../combat/rules.ts';
import type {BossCard,Won} from '../bosses/progress.ts';
import type {Result} from '../combat/score.ts';
import type {ModeId} from '../combat/modes.ts';
const opts=saved as unknown as {stance:string;bring?:string[]};
const game=shared as unknown as {busy:boolean;script:{t:number;fn:()=>void}[]},afterKO=after as unknown as {run:null|(()=>boolean)},brought=out as {ids:string[]|null},swap=change as {to:string|null};
type Packed={pack?:{bad:number}};const all=STANCES as Record<string,Packed>;
export interface Ending extends Result,Omit<Won,'progress'> { boss:BossCard; mode:ModeId }
export const match={
  boss:null as BossCard|null, // the boss being fought
  progress:readProgress(store.get<unknown>('progress',null)),
  tally:createTally(),live:false, // live: from the moment the boss lands until it is ready to be finished
  mode:FIRST_MODE,            // the difficulty of this round, as the rules began it
  lost:false,                 // knocked down, choosing between trying again and leaving
  greet:false,                // the boss about to land was chosen in the menu, so it may say its line (story.ts)
  ended(_e:Ending){},         // ui/menu.ts
  lose(_on:boolean){},        // ui/menu.ts: show or hide the two buttons
  teaching:false,             // the tutorial cards are open, the fight waits
  get watching(){return only}, // the cards were opened from the menu: no fight comes after them
  learn(_on:boolean){},       // ui/menu.ts: show or hide them
  watch(_b:BossCard,_after?:()=>void){}, // ui/menu.ts: from the menu, play a boss's cards without fighting, then come back to the same screen and run `after`
};
/** The stances that go into the next fight, whatever the save says */
export const bringing=():string[]=>readBring(opts.bring,STANCE_LIST as {id:string}[],lockedStances(ROSTER,match.progress),opts.stance);
const wear=(id:string)=>{const s=(STANCES as Record<string,{id:string}|undefined>)[id];if(s&&s!==stance&&isReady(s)){setStance(s);renderPads();renderKeys()}};
/* Anything that has to wait for a finisher or a falling target to end. A finisher that can be skipped is skipped */
let waiting:(()=>void)|null=null;
export const whenFree=(fn:()=>void)=>{waiting=fn;const f=fin.cur as {skip?():void}|null;if(f?.skip&&fin.t>.2)f.skip()};
const lose=(on:boolean)=>{if(match.lost!==on){match.lost=on;match.lose(on)}};
/** Returns null once the fight has begun, or the name of a hint in LANG saying why not yet: ask again */
export function startFight(b:BossCard,watch=false):string|null{ // watch: only the tutorial cards, then back to the menu
  let ids=bringing();for(const id of ids)if(!isReady(all[id]!))hurry(all[id]!);
  if(!watch){const late=ids.filter(id=>!isReady(all[id]!));if(late.some(id=>!all[id]!.pack?.bad))return'duLoading';if(late.length)ids=ids.filter(id=>!late.includes(id))} // no network: go in with what is here
  const no=goTo(b.scene!);if(no)return no;
  again=false;lose(false);wanted=watch||!taught().includes(b.key);only=watch;match.boss=b;match.greet=!watch;match.live=false;match.tally=createTally();
  brought.ids=ids.length?ids:['boxing'];first();return null;
}
/** Every try starts with the stance in the first slot */
const first=()=>{swap.to=null;wear(brought.ids![0]!);renderPads()};
/* ── The tutorial cards ── they open by themselves the first time each boss is fought */
let wanted=false,only=false;
const taught=()=>{const l=store.get<unknown>('taught',[]);return Array.isArray(l)?l as string[]:[]};
/** Returns false when this is no moment for it */
export function openLesson():boolean{
  const first=target.lessons?.[0];if(match.teaching||game.busy||!first||!target.demo!(first))return false;
  match.teaching=true;match.live=false;match.learn(true);return true;
}
export function closeLesson(){
  const b=match.boss;if(!match.teaching||!b)return;target.demo!(null);match.teaching=false;match.live=true;match.learn(false);
  if(!taught().includes(b.key))store.set('taught',[...taught(),b.key]);if(only)goHome();
}
/** From the beginning, same boss */
export const retryFight=()=>whenFree(()=>{const b=match.boss;if(b&&!startFight(b))match.greet=false});
/** After losing: get up where you are, so the next try starts at once */
let again=false;
export function rematch(){if(!match.lost)return;lose(false);first();if(target.stuck)again=true;else retryFight()}
/** Back to the menu, from training or out of a fight. first: run right before leaving */
export const goHome=(first?:()=>void)=>whenFree(()=>{first?.();const dark=!!match.boss;home.dark=dark;if(!goTo('home'))close()});
function close(){again=match.lost=wanted=only=false;if(match.teaching){match.teaching=false;match.learn(false)}match.boss=null;match.live=match.greet=false;brought.ids=null;wear(opts.stance);renderPads()} // back to the stance chosen for training
afterKO.run=()=>{ // the boss is gone and the next one would drop in now
  const b=match.boss;if(!b)return false;
  if(fin.cur){game.script.push({t:.05,fn:()=>{afterKO.run!()}});return true} // let the finisher's own scene end first
  const r=grade(match.tally,b.par,TUNING.my),{progress,...won}=win(readProgress(store.read().progress),b.key,r.rank,r.time),gift=giftOf(b,progress);
  if(won.first&&gift&&Array.isArray(opts.bring)&&owned(STANCE_LIST as {id:string}[],lockedStances(ROSTER,match.progress)).length<2){opts.bring=[...bringing(),gift];saveOpts()} // the second slot has just opened: the new stance goes in
  match.progress=progress;store.set('progress',progress);home.dark=true;game.busy=false;
  match.ended({...r,...won,boss:b,mode:match.mode});goTo('home');close();return true;
};
battle.on('round-start',e=>{match.mode=e.mode;match.tally=createTally();match.live=!!match.boss;again=false},PRIORITY.score);
battle.on('finish-ready',()=>{match.live=false},PRIORITY.score);
battle.on('lose',()=>{match.live=false;if(match.boss)lose(true)},PRIORITY.score);
battle.on('hit-resolved',e=>{if(match.live)match.tally=countAttack(match.tally,e)},PRIORITY.score);
steps.push((dt:number)=>{
  if(wanted&&match.live&&!game.busy&&!document.querySelector('dialog[open]')){if(!target.lessons)wanted=false;else if(openLesson())wanted=false}
  if(match.live&&!game.busy&&!document.querySelector('dialog[open]'))match.tally.time+=dt;
  if(again&&!document.querySelector('dialog[open]'))target.stuck!(); // the rules refuse for a moment after the fall, so keep asking until round-start
  if(waiting&&!game.busy&&!fin.cur){const fn=waiting;waiting=null;fn()}
});
/* Looking away is not losing: stop the fight when the page is hidden or the controller is gone */
const pause=()=>{if(match.boss&&!match.lost&&!match.teaching&&!document.querySelector('dialog[open]'))document.querySelector<HTMLElement>('#btnPause')!.click()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('gamepaddisconnected',pause);
