/* ───── Test Lab ─────
   Play any finisher on any boss, or on the bag, without fighting: the boss stands there already beaten, and the next one is beaten again as soon as it lands. Fight turns that off: a real fight, also against a boss players cannot reach yet. Fight phase 2 is the same with phase 1 cut short: one punch that does damage and the phase changes, in every round. Grab makes the boss grab right now: in Fight in the phase it is in, otherwise in phase 2, where a grab that is not dodged throws the player away. It also gives the player full health, so it can be pressed again and again.
   Only on the dev server: npm run lab, or the button it adds to the opening screen. New finishers and bosses appear by themselves, a boss only has to have beaten() (target/target.ts). A boss that cannot fight yet is listed in drafts.ts */
import {el} from '../core/base.ts';
import {tr} from '../core/lang.ts';
import {audioOn} from '../engine/audio.ts';
import {isReady,hurry} from '../engine/webgl.ts';
import {ROSTER} from '../bosses/catalog.ts';
import {CATALOG} from '../finishers/catalog.ts';
import {FINISHERS,fin} from '../finishers/finisher.ts';
import {game,setRage,unleash} from '../scenes/game.ts';
import {home} from '../scenes/home.ts';
import {goTo,scene} from '../scenes/scene.ts';
import {target} from '../target/target.ts';
import {opts as saved} from '../ui/actions.ts';
import {clock} from './clock.ts';
import {DRAFTS} from './drafts.ts';
const opts=saved as unknown as {fins:string[]},now=scene as unknown as {now:{id:string}|null},KEY='lab';
let where=sessionStorage.getItem(KEY)||ROSTER.find(b=>b.scene)!.scene!; // the page reloads on every change in src/: come back to the same opponent
let box:HTMLElement|null=null,inside=false,fight=0,want:string|null=null,grab=false,timer=0; // fight: 0 already beaten, 1 a whole fight, 2 from the phase change on

document.head.append(el('style','',`#lab{position:fixed;left:8px;top:8px;z-index:60;width:184px;max-height:calc(100% - 16px);overflow:auto;box-sizing:border-box;padding:8px;border-radius:10px;background:#10131dd9;color:#dfe5f5;font:13px/1.2 system-ui;touch-action:manipulation;user-select:none}
#lab>div{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#lab>.labHead{margin:0;align-items:center;justify-content:space-between}#lab.shut>:not(.labHead){display:none}#lab.shut{width:auto}
#lab button{flex:1 1 auto;min-height:28px;padding:4px 6px;border:0;border-radius:6px;background:#2b3247;color:inherit;font:inherit;cursor:pointer}#lab .labFins button{flex-basis:100%;text-align:left}#lab .labLooks>div{display:flex;flex-wrap:wrap;gap:4px;width:100%;padding-bottom:4px}#lab .labLooks:empty,#lab>div[hidden]{display:none}
#lab .labHead b{flex:1}#lab .labHead button{flex:none;min-width:28px}#lab button:hover{background:#3c4664}#lab button[aria-pressed=true]{background:#4f7cff;color:#fff}`));
const button=(text:string,go:()=>void)=>{const b=el('button','',text) as HTMLButtonElement;b.onclick=go;return b};
/** A row where one is chosen */
const choice=<T>(list:[string,T][],is:T,set:(v:T)=>void)=>{const r=el('div','');r.append(...list.map(([name,v])=>{const b=button(name,()=>{set(v);for(const o of r.children)o.setAttribute('aria-pressed',String(o===b))});b.setAttribute('aria-pressed',String(v===is));if(typeof v==='string')b.dataset.v=v;return b}));return r};

/** One step at a time, several times a second. Returns what to show at the top */
function beat():string{
  if(document.querySelector('#load'))return'Loading…';
  if(now.now?.id===where)inside=true;else if(home.on&&inside){close();return''}
  if(game.busy||fin.cur)return'Playing';
  if(now.now?.id!==where){want=null;goTo(where);return'Loading…'}
  if(fight&&!want&&target.beaten){if(fight===2)target.halved?.();if(grab&&target.provoke?.('grab',fight===2))grab=false;return grab?'Grab…':'Fight'}
  if(target.noFinisher?.())target.beaten?.();else setRage(100);
  if(!want)return'Ready';
  const f=(FINISHERS as Record<string,{pack?:unknown}>)[want]!;if(!isReady(f)){hurry(f);return'Loading…'}
  const keep=opts.fins[0]!;opts.fins[0]=want;if(unleash(0))want=null;opts.fins[0]=keep;return'Playing';
}
function open(){
  if(box)return;audioOn();inside=false;box=el('div','');box.id='lab';const tell=el('b','','Loading…'),panel=box;
  const head=el('div','labHead'),fins=el('div','labFins'),looks=el('div','labLooks');let seen:typeof target|null=null; // looks: rows of buttons the target itself offers
  head.append(tell,button('–',()=>panel.classList.toggle('shut')),button('×',()=>{clock.speed=1;document.querySelector<HTMLElement>('#btnHome')!.click()}));
  fins.append(...CATALOG.map(c=>{const b=button(c.name,()=>{want=c.id});b.dataset.fin=c.id;return b}));
  const modes=choice([['Beaten',0],['Fight',1],['Fight phase 2',2]],fight,v=>{fight=v;want=null;grab=false;if(v&&target.beaten&&!game.busy){game.busy=true;target.renew()}});
  const hands=el('div',''),grabs=button('Grab',()=>{if(!fight)(modes.children[2] as HTMLElement).click();want=null;grab=true});hands.append(grabs);
  const names=tr('bosses') as unknown as Record<string,string[]>;
  panel.append(head,choice([...ROSTER.filter(b=>b.scene).map(b=>[names[b.key]![0]!,b.scene!] as [string,string]),...DRAFTS.map(k=>[names[k]![0]!,k] as [string,string]),['Bag','training']],where,v=>{where=v;inside=false;want=null;grab=false;sessionStorage.setItem(KEY,v)}),
    modes,hands,looks,fins,choice([['1x',1],['½',.5],['¼',.25],['Stop',0]],1,v=>{clock.speed=v}),button('Next frame',()=>{clock.hop=true}));
  (panel.lastChild as HTMLElement).style.cssText='width:100%;margin-top:6px';
  for(const t of['pointerdown','pointerup','click'])panel.addEventListener(t,e=>e.stopPropagation()); // not a punch
  panel.addEventListener('click',()=>(document.activeElement as HTMLElement|null)?.blur()); // or Space would press the same button again
  document.body.append(panel);timer=window.setInterval(()=>{const s=beat();if(target!==seen){seen=target;hands.hidden=!target.provoke;looks.replaceChildren(...Object.values(target.looks||{}).map(row=>{const first=Object.values(row)[0]!;first();return choice(Object.entries(row),first,f=>f())}))}if(s&&s!==tell.textContent)tell.textContent=s},100);
}
function close(){clearInterval(timer);box?.remove();box=null;clock.speed=1;want=null;grab=false}

const enter=button('Test Lab',open);enter.className='btn';enter.id='goLab';document.querySelector('#goSet')!.after(enter); // in the small row, so the opening screen keeps the layout players see
if(new URLSearchParams(location.search).has('lab'))open();
