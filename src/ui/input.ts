/* ───────── On-screen buttons, keys, mouse and touch ───────── (controllers: gamepad.ts) */
// @ts-nocheck
import {$,el,store} from '../core/base.ts';
import {ACT,ACTIONS,binds,defaults,opts,padBinds} from './actions.ts';
import {MODES,modeOf} from '../combat/modes.ts';
import {tr} from '../core/lang.ts';
import {device,finLabels,how,keyName,label,using} from './device.ts';
import {boot} from '../engine/bake.ts';
import {AA,BR,glc} from '../engine/webgl.ts';
import {measureInset,pxPerUnit} from '../engine/view.ts';
import {KINDS,STANCES,STANCE_LIST,brought,pickStance,stance,swap} from '../stances/stance.ts';
import {game,press,punchAt,release,unleash} from '../scenes/game.ts';
import {takeMove} from '../stances/turn.ts';
import {target} from '../target/target.ts';
import {audioOn,hitSound} from '../engine/audio.ts';
import {CTRL,photo,savePhotoCfg,toggleSheet} from '../target/photo.ts';
export const padEl={stance:$('#btnStance')};
/* A touch screen is played with two thumbs, so a stance gets two attack buttons there: quick and heavy. Each goes through the stance's moves of its kind in turn (see turn.ts) and ends in the same press(). Which buttons show is up to style.css (.right) */
export const KIND_BTN={quick:{type:'fast',icon:'<path d="M2.500 8h8M1.500 12h6.500M2.500 16h8M13 4.500l8 7.500-8 7.500"/>'},
  heavy:{type:'heavy',icon:'<path fill="currentColor" d="M12 1.500l2.300 5.100 5.200-2.100-2.100 5.200 5.100 2.300-5.100 2.300 2.100 5.200-5.200-2.100-2.300 5.100-2.300-5.100-5.200 2.100 2.100-5.200-5.100-2.300 5.100-2.300-2.100-5.200 5.200 2.100z"/>'}};
export const movesOf=type=>ACTIONS.filter(a=>a.move&&stance.moves[a.id]&&(KINDS[stance.moves[a.id][0]].type||'fast')===type);
const kindTurn={quick:{n:0,at:-9},heavy:{n:0,at:-9}},tall=matchMedia('(orientation:portrait)');
function pressKind(k){const l=movesOf(KIND_BTN[k].type);if(l.length)press(l[takeMove(kindTurn[k],l.length,performance.now()/1000)].id,{by:k})}
/** By touch: 'two' attack buttons, or 'four' along the sweep of the thumb. Empty with keys or a controller */
export const thumbPads=()=>how()==='Touch'?stance.four?'four':'two':'';
(()=>{
  // Left thumb: change stance, the finishers, or guard during a fight. Right thumb: the four moves. The middle stays free for the hands
  const box=$('#pads'),mk=c=>{const d=document.createElement('div');d.className='cluster '+c;return d},left=mk('left'),right=mk('right'),pic=(d='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const go=id=>KIND_BTN[id]?pressKind(id):press(id),add=(to,id,c,html)=>{const b=document.createElement('button');b.className=c;b.innerHTML=html;to.append(b);
    b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();noteHand(e);if(ACT[id]?.guard)b.setPointerCapture(e.pointerId);go(id)});
    if(ACT[id]?.guard)for(const t of['pointerup','pointercancel'])b.addEventListener(t,()=>release(id));
    else b.addEventListener('click',e=>{if(e.detail===0)go(id)}); // from the keyboard or a screen reader
    b.addEventListener('contextmenu',e=>e.preventDefault());return b};
  padEl.swap=add(left,'stance','pad swap',pic()); // touch only: with keys the button in the corner already shows its key
  for(const a of ACTIONS)if(a.fin!=null)padEl[a.id]=add(left,a.id,'ult u'+(a.fin+1),'<span></span><kbd></kbd>');
  padEl.guard=add(left,'guard','pad guard',pic('M12 3l7.5 2.8v5.4c0 4.6-3 7.9-7.5 9.8-4.5-1.9-7.5-5.2-7.5-9.8V5.8z')+'<kbd></kbd><span data-t="guard"></span>'); // only shown in a fight
  padEl.dodge=add(left,'dodge','pad dodge',pic('M13.5 4.5a2 2 0 1 0 .01 0M12 9.5l-3.5 4 3 3-1.5 4M12 9.5l4 2.5M8.5 13.5L5 12M19.5 6.5l-3 0M21 10h-3M20.5 13.5h-3')+'<kbd></kbd><span data-t="dodge"></span>'); // same
  for(const a of ACTIONS)if(a.move)padEl[a.id]=add(right,a.id,'pad',pic()+'<kbd></kbd><span></span>');
  for(const k in KIND_BTN)padEl[k]=add(right,k,'pad kind '+k,`<svg viewBox="0 0 24 24" aria-hidden="true">${KIND_BTN[k].icon}</svg>`);
  box.append(left,right);
})();
if(!STANCES[opts.stance])opts.stance=stance.id; // the stance chosen last time; loop.ts equips it once its package arrives
export const actName=a=>!a.move?tr(a.id):stance.label?stance.label(a):stance.moves[a.id][1];
export function renderPads(){ // pictures and names on the four move buttons, from the stance in use
  for(const a of ACTIONS)if(a.move){const b=padEl[a.id],m=stance.moves[a.id];b.hidden=!m;if(!m)continue;const K=KINDS[m[0]],s=b.querySelector('svg');
    s.firstChild.setAttribute('d',K.glyph);s.style.color=K.tint?`rgb(${K.tint.map(v=>v*255|0)})`:'';b.querySelector('span').textContent=actName(a);b.setAttribute('aria-label',actName(a));b.dataset.type=K.type||'fast'}
  for(const[c,k]of[['q','quick'],['h','heavy']])movesOf(KIND_BTN[k].type).forEach((a,i)=>{const l=padEl[a.id].classList;l.remove('q1','q2','h1','h2');l.add(c+(i+1))}); // its place under the thumb
  for(const k of['guard','dodge',...Object.keys(KIND_BTN)])padEl[k].setAttribute('aria-label',tr(k)); // no words on them
  padEl.quick.parentNode.classList.toggle('four',!!stance.four);
  syncStance();
}

/* Training in portrait: the corner buttons wait behind a single one and fan out around it (.fan, style.css). Everywhere else they are all in view and #btnMore is hidden */
const tools=$('.tools'),more=$('#btnMore');
export function toggleFan(on){tools.classList.toggle('fan',on);more.setAttribute('aria-expanded',on);more.querySelector('path').setAttribute('d',on?'M6 6l12 12M18 6L6 18':'M4.5 7h15M4.5 12h15M4.5 17h15')}
toggleFan(false);tools.addEventListener('click',e=>{const b=e.target.closest('.tool');if(b)toggleFan(b===more&&!tools.classList.contains('fan'))});
document.addEventListener('pointerdown',e=>{if(tools.classList.contains('fan')&&!e.target.closest('.tool'))toggleFan(false)},true); // the shade around the fan belongs to .tools, so this tap is not a punch
tall.addEventListener('change',()=>toggleFan(false));

/* Button and menu to pick a stance */
const stanceMenu=$('#stances'),stanceBtn=$('#btnStance');
function toggleStances(on){stanceMenu.hidden=!on;stanceBtn.setAttribute('aria-expanded',on)}
stanceMenu.append(...STANCE_LIST.map(s=>{const b=document.createElement('button');b.setAttribute('role','menuitemradio');b.dataset.s=s.id;
  b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.icon}"/></svg><span>${s.name}</span><small></small>`;b.onclick=()=>{pickStance(s.id);toggleStances(false)};return b}));
export function syncStance(){ // halfway through a change it already shows the next stance
  const s=STANCES[swap.to]||stance;for(const b of[stanceBtn,padEl.swap])b.querySelector('path').setAttribute('d',s.icon);padEl.swap.setAttribute('aria-label',tr('stance'));stanceBtn.title=s.name;stanceBtn.setAttribute('aria-label',tr('stanceNow',s.name));
  stanceBtn.hidden=padEl.swap.hidden=brought.ids?.length===1; // nothing to switch to
  for(const b of stanceMenu.children){b.setAttribute('aria-checked',b.dataset.s===s.id);b.hidden=!!brought.ids&&!brought.ids.includes(b.dataset.s);b.querySelector('small').textContent=tr('stanceAbout')[b.dataset.s]||''}
}
stanceBtn.onclick=()=>toggleStances(stanceMenu.hidden);
document.addEventListener('pointerdown',e=>{if(!stanceMenu.hidden&&!e.target.closest('#stances,#btnStance'))toggleStances(false)},true);
stanceMenu.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key],l=[...stanceMenu.children].filter(b=>!b.hidden);if(d){e.preventDefault();l[(l.indexOf(document.activeElement)+d+l.length)%l.length].focus()}});
const padT={};
export function flashPad(id){const l=id==='stance'?[padEl.stance,padEl.swap]:[padEl[id]];for(const b of l)b.classList.add('hit');clearTimeout(padT[id]);padT[id]=setTimeout(()=>{for(const b of l)b.classList.remove('hit')},90)}
function ultNote(){ // how to use a finisher while its buttons are hidden, for the device in use
  const k=finLabels().join(', ');
  $('#ultNote').textContent=how()==='Touch'?tr('ultTouch'):k?tr('ultKeys',k):tr('ultNone');
}
let waiting=null;
/* Where the four moves sit on screen: like the keys J K L with I above K. With a controller: like its four face buttons, X Y B A */
const SPOT={straight:'left',hook:'down',upper:'up',body:'right'},FACE=['down','right','left','up'];
function placeMoves(){
  const l=ACTIONS.filter(a=>a.move),face=device.now==='pad'&&l.every(a=>FACE[padBinds[a.id]]);
  for(const a of l)padEl[a.id].dataset.at=face?FACE[padBinds[a.id]]:SPOT[a.id];
}
export function renderKeys(){
  placeMoves();
  for(const a of ACTIONS)padEl[a.id].querySelector('kbd').textContent=label(a.id)||'–';
  $('#keys').replaceChildren(...ACTIONS.map(a=>{const d=document.createElement('div');d.className='bind';const s=document.createElement('span');s.textContent=actName(a);
    const b=document.createElement('button');b.textContent=waiting===a.id?tr('keyWait'):keyName(binds[a.id]);b.className=waiting===a.id?'wait':'';b.setAttribute('aria-label',tr('keyChange',actName(a)));
    b.onclick=()=>{waiting=waiting===a.id?null:a.id;renderKeys();$('#keys').children[ACTIONS.indexOf(a)].querySelector('button').focus()};d.append(s,b);return d}));ultNote();
}
addEventListener('keydown',e=>{
  if(boot.on)return;using('hand');if(waiting&&!$('#keys').getClientRects().length)waiting=null; // its tab was left
  if(waiting){
    e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const id=waiting,i=ACTIONS.indexOf(ACT[id]);
    if(e.code!=='Escape'){
      if(!e.code||/^(Meta|Control|Alt|Tab|CapsLock|Fn)/.test(e.code)){toast(tr('keyBad'));return}
      const other=ACTIONS.find(a=>a.id!==id&&binds[a.id]===e.code);if(other){binds[other.id]=binds[id];toast(tr('keySwap',actName(other)))}
      binds[id]=e.code;store.set('binds',binds);
    }
    waiting=null;renderKeys();$('#keys').children[i].querySelector('button').focus();return;
  }
  if(e.code==='Escape'&&e.repeat){e.preventDefault();return} // held down: do not open and close it over and over
  if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]')||document.body.classList.contains('at-menu'))return; // with Settings, the pause menu or another menu (ui/menu.ts) open, keys do not punch
  if(e.code==='Escape'&&tools.classList.contains('fan')){toggleFan(false);more.focus();return}
  if(e.code==='Escape'&&!stanceMenu.hidden){toggleStances(false);stanceBtn.focus();return}
  if(e.code==='Escape'&&!$('#sheet').hidden){toggleSheet(false);return}
  if(e.code==='Escape'){e.preventDefault();openMenu();return} // without preventDefault the same press would close it again
  const f=document.activeElement;
  if(f&&f!==document.body&&f.matches(':focus-visible')&&(/^(Space|Enter)$/.test(e.code)&&f.matches('button')||/^Arrow/.test(e.code)&&f.matches('input')))return;
  const a=ACTIONS.find(a=>binds[a.id]===e.code);if(!a)return;
  e.preventDefault();if(!e.repeat)press(a.id);
},true);
addEventListener('keyup',e=>{if(e.code===binds.guard)release('guard')},true);

/* Tap or drag on the target */
let drag=null,holdT; // holdT: a finger is held on it
glc.addEventListener('pointerdown',e=>{
  noteHand(e);if(target.guard&&e.button===2){press('guard');glc.setPointerCapture(e.pointerId);return} // the right mouse button guards too
  if(e.button)return;
  if(!$('#sheet').hidden&&photo.src){drag={id:e.pointerId,x:e.clientX,y:e.clientY};glc.setPointerCapture(e.pointerId);return}
  punchAt(e.clientX,e.clientY);
  if(e.pointerType==='touch'&&!opts.showUlt){clearTimeout(holdT);holdT=setTimeout(()=>{if(game.rage>=100)unleash(Math.random()*3|0)},420)} // finisher buttons hidden: hold the target to play one of the three
});
glc.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;const c=photo.cfg[photo.cfg.mode],k=pxPerUnit(BR);
  c.x+=(e.clientX-drag.x)/k;c.y-=(e.clientY-drag.y)/k;drag.x=e.clientX;drag.y=e.clientY;photo.dirty=true;
});
for(const t of['pointerup','pointercancel'])glc.addEventListener(t,e=>{clearTimeout(holdT);if(e.button===2)release('guard');if(drag&&drag.id===e.pointerId){drag=null;savePhotoCfg()}});
glc.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());

/* Which buttons to show. A controller uses the small ones, with its own button names (data-pad, see device.ts) */
export function applyInput(){
  document.body.dataset.input=opts.pads!=='auto'?opts.pads:device.touch&&device.now==='hand'?'touch':'keys';if(device.now==='pad')document.body.dataset.pad=device.kind;else delete document.body.dataset.pad;document.body.classList.toggle('no-pads',!opts.showPads);document.body.classList.toggle('no-ult',!opts.showUlt);
  $('#dropNote').textContent=document.body.dataset.input==='touch'?tr('noteTouch'):tr('noteKeys',CTRL);
  document.querySelectorAll('#padMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===opts.pads));ultNote();measureInset();
}
const noteHand=e=>using('hand',{touch:e.pointerType==='touch'});
device.changed=()=>{applyInput();renderKeys()}; // gamepad.ts adds its own table
document.addEventListener('pointerdown',noteHand,true);

/* Settings */
export const saveOpts=()=>store.set('opts',opts),dlg=$('#settings');
export const syncSound=()=>{$('#optSound').checked=opts.sound};
$('#optSound').onchange=e=>{opts.sound=e.target.checked;saveOpts();syncSound();if(opts.sound){audioOn();setTimeout(()=>hitSound('straight',.8,0),60)}}; // switched back on: one punch to hear it
/** Esc, or Menu on a controller: pause a fight, otherwise Settings */
export const openMenu=()=>{const c=document.body.classList;$(c.contains('dueling')&&!c.contains('at-menu')?'#btnPause':'#btnSet').click()};
$('#btnSet').onclick=()=>{waiting=null;renderKeys();dlg.showModal()};
$('#setX').onclick=()=>dlg.close();
dlg.addEventListener('cancel',e=>{if(waiting)e.preventDefault()});
dlg.addEventListener('close',()=>{waiting=null;if(opts.aa!==AA&&saveOpts()){store.set('best',game.best);location.reload()}}); // changing antialiasing needs a new canvas; if it cannot be saved, reloading would be useless
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
$('#resetKeys').onclick=()=>{waiting=null;Object.assign(binds,defaults());store.set('binds',binds);renderKeys()};
/* Difficulty: one button per row of MODES, its id is also its text in LANG. The fight takes it over at its next round (bosses/shared/duel/fight.ts) */
export const syncMode=()=>{const id=modeOf(opts.difficulty).id;for(const b of $('#diffs').children)b.setAttribute('aria-pressed',b.dataset.v===id)};
$('#diffs').append(...Object.keys(MODES).map(id=>{const b=el('button','');b.dataset.v=b.dataset.t=id;b.onclick=()=>{opts.difficulty=id;saveOpts();syncMode()};return b}));syncMode();
$('#padMode').onclick=e=>{const v=e.target.dataset.v;if(v){opts.pads=v;saveOpts();applyInput()}};
for(const[id,k]of[['#optShake','shake'],['#optWords','words'],['#optLine','line'],['#optRumble','rumble'],['#optShowPads','showPads'],['#optShowUlt','showUlt'],['#optAa','aa']]){$(id).checked=opts[k];$(id).onchange=e=>{opts[k]=e.target.checked;saveOpts();applyInput()}}
// let go of the focus after a click, so Space still plays a finisher
document.addEventListener('pointerup',()=>setTimeout(()=>{const f=document.activeElement;if(f&&f.matches('.tool,.menu button,.sheet button,.sheet input,.pad,.ult'))f.blur()},0));
let toastT;export function toast(s,ms=2400){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}

