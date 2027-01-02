/* ───── A boss fight: the tutorial cards ─────
   Each card is a short clip played over and over by the real boss: the real rules, poses and sounds, slowed down, holding still when the tell flashes and when the button is pressed.
   A clip is a list of runs, one combo each: the beats with their wind-ups, and what the player does about each one; or the punches the player throws at its raised guard. Every boss brings its own clips (Run in types.ts). The words are in LANG (lessons), the panel is in src/ui/menu.ts */
import {REDUCED} from '../../../core/base.ts';
import {TUNING,attackOf,startBeat} from '../../../combat/rules.ts';
import {duel} from './state.ts';
import type {DuelState,Step} from '../../../combat/rules.ts';
import type {Answer,Run} from './types.ts';
const SPEED=.55,LEAD=.02,EARLY=.13; // how slow a clip runs, how long before contact the button is pressed
interface Api { commit(s:DuelState):void; play(events:Step['events']):void; press(id:'guard'|'dodge',down:boolean):void; punch(type:'fast'|'heavy'):void; drop():void; slow(k:number):void; fresh():void }
export function lessonPlayer(api:Api){
  const clips=()=>duel.who.clips??{};
  let clip:Run[]|null=null,at=0,wait=0,freeze=0,told=-1,done=-1,held=false,base:DuelState|null=null,slips=0,clock=0,thrown=0; // clock: real seconds since it raised its guard, thrown: how many punches have been thrown at it
  const end=()=>{const b=duel.s.seq[duel.s.bi];return b.wind+attackOf(duel.s,b.move).strike};
  const view={k:0,press:'' as Answer|'quick'|'heavy',get keys(){return clip?.some(r=>r.punch)?['quick','heavy']:['guard','dodge']}},run=()=>{
    clock=thrown=0;if(clip!.some(r=>r.punch))api.drop();view.k=0;view.press='';const r=clip![at]!,n=duel.s.n+1;if(held){held=false;api.press('guard',false)}told=done=-1;wait=r.rest??.8;
    const s:DuelState={...base!,status:'idle',t:0,wait:99,clk:duel.s.clk,n,phase:1,hp:base!.foe.hp,post:0,my:TUNING.my,st:TUNING.stMax,hype:0,stun:0,hit:null,guard:false,hold:0,press:-9,used:-9,spam:false,dodge:-9,punched:-9,...r.set};
    api.fresh();if(r.punch){api.commit({...s,status:'guard',poked:0});api.play([{type:'guard-up',data:{}}]);return}
    if(!r.beats){api.commit(s);api.play([{type:'finish-ready',data:{}}]);return}
    const{state,events}=startBeat({...s,status:'atk',side:at%2?-1:1,bi:0,seq:r.beats.map(([move,wind])=>({move,wind,side:1}))});api.commit(state);api.play(events);
  };
  return{
    /** 0 to 1 from the wind-up to the contact (or to the last punch), the button being pressed right now, and which buttons this card is about. For the panel */
    view,
    get on(){return!!clip},
    /** Play this card, or null to go back to the fight exactly where it was. Returns false when this is no moment for it */
    show(id:string|null):boolean{
      if(id===null){if(!clip)return true;if(clip.some(r=>r.punch))api.drop();clip=null;if(held){held=false;api.press('guard',false)}duel.slips=slips;api.slow(1);duel.slow=0;
        api.fresh();api.commit({...base!,status:'idle',t:0,wait:1.1,seq:[],hit:null,guard:false,hold:0,stun:0,press:-9,used:-9,dodge:-9,punched:-9,clk:duel.s.clk});return true}
      if(!clips()[id])return false;
      if(!clip){if(!/^(idle|atk|open|guard|stag)$/.test(duel.s.status))return false;base=duel.s;slips=duel.slips}
      clip=clips()[id]!;at=0;freeze=0;run();return true;
    },
    /** Every frame, before the rules */
    step(raw:number){
      if(!clip)return;const s=duel.s,r=clip[at]!,v=view;if(r.punch){clock+=raw;if(thrown&&clock>r.punch[thrown-1]![0]+.5)v.press=''}
      if(s.status==='guard'&&r.punch&&clock<r.punch.at(-1)![0]+2.5){ // the last part: should the punch ever miss, it goes on
        const next=r.punch[thrown];v.k=Math.min(1,clock/r.punch.at(-1)![0]);if(r.lit&&s.t>.1)api.commit({...s,t:.1});
        if(next&&clock>=next[0]){thrown++;v.press=next[1]==='heavy'?'heavy':'quick';api.punch(next[1])}
      }else if(s.status==='atk'){
        const left=(end()-s.bt),what=r.answer?.[s.bi]??'';v.k=s.hit||r.punch?1:Math.min(1,s.bt/end());
        if(what==='hold'&&!held){held=true;api.press('guard',true)}
        if(s.told&&told!==s.bi){told=s.bi;if(s.bi===0&&!r.punch)freeze=REDUCED?1e9:.55}
        if((what==='guard'||what==='early'||what==='dodge')&&done!==s.bi&&left<=(what==='early'?EARLY:LEAD)&&freeze<=0){done=s.bi;const id=what==='dodge'?what:'guard';v.press=id;api.press(id,true);if(id==='guard')api.press('guard',false)}
        else if(what==='hold')v.press='hold';
      }else{
        if(s.wait!==99&&(s.status==='open'||s.status==='idle'||s.status==='stag'))api.commit({...s,wait:99}); // it must not go on with a fight of its own
        if((wait-=raw)<=0&&!(REDUCED&&r.punch&&at===clip.length-1)){at=(at+1)%clip.length;run()}
      }
      if(freeze>0)freeze-=raw;if(duel.slow<=0)api.slow(freeze>0?.02:SPEED);
    },
  };
}
