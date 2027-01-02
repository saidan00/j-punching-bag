/* ───── Boss 2, the Thunder-armored Guardian ─────
   What it brings to a fight: body, poses, sounds, arena. The fight itself is the same for every boss, see ../shared/duel/fight.ts; its numbers and the rules of its shield are in src/combat/foes.ts.
   Phase 2 begins when the drum bursts: rage() below changes the body (look.twoTo in body.ts), and poses, paths, sounds and music follow it by themselves.
   Design: docs/bosses/guardian/README.md */
import {FOES} from '../../combat/foes.ts';
import {REDUCED} from '../../core/base.ts';
import {tr} from '../../core/lang.ts';
import {laterSounds,live} from '../../engine/audio.ts';
import {bag,ko,pendulum} from '../../target/bag.ts';
import {duel,fighter} from '../shared/duel/fight.ts';
import {duSparks} from '../shared/duel/show.ts';
import {duPlay} from '../shared/duel/sound.ts';
import {FACE} from '../faces.ts';
import {arenaP,arenaSun,drawArena} from './arena.ts';
import {CORE_Y,FOOT,bodyP,breakShield,drawBody,fistAt,handLight,kick,look,mendShield,placeBody,resetBody,rig,setForm,setPose,shieldFace,spring,stepBody,toRig} from './body.ts';
import {victim} from './hurt.ts';
import {dress,form,looks,shown,undress} from './looks.ts';
import {CLIPS} from './clips.ts';
import {held,idle,slipped,swing,windUp} from './poses.ts';
import {reach} from './reach.ts';
import {SONG,SONG2} from './song.ts';
import {GUARD_LEN} from './sound.bake.ts';
import {VIOLET,calm,discharge,drawStorm,stepStorm} from './storm.ts';
import {ride} from './throw.ts';
import type {Attack} from './poses.ts';
(laterSounds as (id:string,l:string[],w?:number)=>void)('guardian',Object.keys(GUARD_LEN).map(k=>'guardiansnd:'+k));
const SHIELD=['sweep','ram'],two=()=>look.twoTo>.5,heart=()=>[bag.pos[0]!,bag.pos[1]!+.25,bag.pos[2]!+.30];
let lit=0,slam=false,out=false,fought=false; // fought: its drum burst in a real fight, so no button of the Test Lab gives it another body. lit: how long the rings of the drum stay lit after the last punch that bounced off. slam: the halves have met, out: the storm has left the armor
/* The sounds of its own in place of the shared ones. Without the drum there is thunder */
const CUE={clink:'guardiansnd:gong',opened:'guardiansnd:gongopen',down:'guardiansnd:gongburst'},CUE2={...CUE,down:'guardiansnd:thunderboom',roar:'guardiansnd:gongsplit'};
/* The two halves meet: the moment its guard is shut */
function shutDrum(){const at=shieldFace();duSparks(at,18,2.8,[1,.74,.36]);duSparks(at,8,2.2,[.62,.45,1]);kick(10,1.6);kick(13,1.6);if(live())duPlay('guardiansnd:gongshut',.95)}
/* Which body it has. It changes at the roar, see rage below; here only what is not part of a fight: the next one that drops in, and the wait for a finisher that was not fought for */
function pickForm(){const S=duel.state;
  if(bag.move<0){setForm(0);look.two=0}
  else if(S==='finish'&&!fought&&!!form()!==two()){setForm(form());setPose(held('beaten'))}
  else if(!['finish','fin','drop','rage'].includes(S)&&duel.phase>1)setForm(1)}
fighter({id:'guardian',progs:[bodyP,arenaP]},{
  foe:FOES.guardian,face:FACE.guardian,clips:CLIPS,name:()=>(tr('bosses') as unknown as Record<string,string[]>).guardian![0]!,
  body:{rig,kick,set:setPose,spring,fist:fistAt,local:toRig,fresh(){resetBody();calm();lit=0;slam=out=fought=false},flash:(i,k)=>SHIELD.includes(k)?shieldFace():fistAt(i)}, // the whole shield is the tell
  pose:{idle,slipped,windUp:(k,s)=>windUp(k as Attack,s),swing:(k,s)=>swing(k as Attack,s),
    get open(){return held('open')},get shield(){return held('shield')},get opened(){return held('opened')},get broken(){return held('broken')},get beaten(){return held('beaten')},get lost(){return held('lost')},get stand(){return held('stand')},get charge(){return held('charge')},get roar(){return held('roar')}},
  heft:{punch:13,sweep:11.5,ram:10.5,hammer:8,twin:8.5,grab:12},big:['hammer','ram','twin'],reach,
  wind(k,s){if(SHIELD.includes(k))duPlay('guardiansnd:clank',.45,s*.4,k==='ram'?.72:1);else if(k==='twin')duPlay('heave',1,0,.74);else duPlay(k==='hammer'?'heave':'creak',k==='hammer'?.8:.35,s*.4,k==='hammer'?.9:.8)},
  whoosh:k=>({punch:[.75,1],sweep:[.95,.80],ram:[1,.64],hammer:[1,.72],twin:[1.1,.66],grab:[1,.80]} as Record<string,[number,number]>)[k]!,
  react:{blunt:{back:.7,twist:.7},slash:{back:.5,twist:1.05,chip:[1,.74,.38]},burn:{back:.75,twist:.5,chip:[1,.45,.10]},crush:{back:-.4,twist:.55}}, // heavy: it gives way less than boss 1
  bounce(at,s){lit=.9;kick(10,-3.2);if(two())kick(13,-3.2);else kick(14,s*1.1,.5);duSparks(at,9,2.3,[1,.74,.36],s);if(live())duPlay('clink',.95,s*.2,duel.s.poked?1.12:1)}, // the drum booms, higher the second time
  struck(at,s,{power,shut,open}){if(!shut&&live())duPlay('guardiansnd:bell',Math.min(.75,.20+.20*power)*(open?1.2:1),s*.3,open?.84:1);if(!shut&&power>1)duSparks(at,5,1.8,[1,.74,.38],s)},
  get cue(){return two()?CUE2:CUE},get song(){return two()?SONG2:SONG},
  hot:[[.45,.25,1],[.45,.25,1]],heat:()=>0, // the arena keeps its own colors
  rage(){fought=true;setForm(1);discharge(heart(),REDUCED?6:13,3.1,.75)},burst:VIOLET,fx:drawStorm,ride, // the drum bursts and its halves fly to the forearms
  step(dt,raw){const S=duel.state,whole=S==='finish'?shown():S!=='fin'||bag.move<0;pickForm();
    if(two())look.whole=true;else if(whole&&!look.whole)mendShield();else if(!whole)breakShield(); // gone before any finisher, so it is never in the way of one. The next one drops in with a new shield. In phase 2 there is none to break: the halves come apart with the rest
    if(look.shut>.97!==slam){slam=!slam;if(slam&&S==='guard')shutDrum()}
    if(ko.on&&!out&&two()){out=true;const at=heart();discharge(at,REDUCED?7:16,3.6,.9);duel.fx.push({k:1,at:()=>at,r:4.2,t:0,life:.7,a:0,c:VIOLET})}else if(!ko.on)out=false; // its armor comes apart and the storm gets out
    stepStorm(raw);
    if(!shown()){lit-=raw;if(S==='guard')look.ringsTo=duel.s.t<(FOES.guardian.guard.deflect??0)?2:duel.s.poked; // both rings lit: hit it now and it strikes back, when it goes up as well as after two quick hits
    else if(lit<=0)look.ringsTo=0;else if(duel.s.poked)look.ringsTo=Math.max(look.ringsTo,duel.s.poked)}
    stepBody(dt,raw)},
  dress,undress,victim,
  target:{id:'guardian',foot:FOOT,pierceAt:CORE_Y,pose:placeBody,draw:drawBody,arena:()=>drawArena(look.clock,look.sky),sun:()=>arenaSun(look.sky),handLight,looks,
    surface(ang,y){const p=pendulum.surface(ang,y);if(duel.state!=='guard')return p;const f=shieldFace(),r=Math.hypot(p[0]!-f[0]!,p[1]!-f[1]!);return r<.64?[p[0]!,p[1]!,Math.max(p[2]!,f[2]!-.04)]:p}}, // punches stop at the raised shield, or at the drum its arms have shut
});
