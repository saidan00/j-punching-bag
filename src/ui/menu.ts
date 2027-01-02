/* ───── Menus ─────
   Six screens over the home scene (scenes/home.ts): the opening screen, the profile (ui/profile.ts), the Skill screen, the boss map, the preparation before a fight and the results. The Skill and preparation screens share one component (ui/loadout.ts). One over training: nothing but a way back while a finisher is previewed. Two more lie over the fight itself: the two buttons after losing, and the tutorial cards. Also the row of buttons at the top of Settings, which makes Settings the pause screen.
   Everything here is plain buttons inside #menu, so a controller needs no code of its own (ui/gamepad.ts). Fixed texts are in index.html with data-t, the rest is redrawn by draw() */
import {$,el} from '../core/base.ts';
import {tr} from '../core/lang.ts';
import {STANCES} from '../stances/stance.ts';
import {measureInset} from '../engine/view.ts';
import {audioOn} from '../engine/audio.ts';
import {steps,target} from '../target/target.ts';
import {goTo} from '../scenes/scene.ts';
import {home} from '../scenes/home.ts';
import {game as shared,setRage} from '../scenes/game.ts';
import {startPreview,stopPreview} from '../scenes/preview.ts';
import {toggleSheet} from '../target/photo.ts';
import {closeLesson,goHome,match,rematch,retryFight,startFight,whenFree} from '../scenes/match.ts';
import {storyLine} from '../scenes/story.ts';
import {ROSTER} from '../bosses/catalog.ts';
import {beaten,giftOf,stateOf} from '../bosses/progress.ts';
import {device,how,label} from './device.ts';
import {dlg,movesOf,toast} from './input.ts';
import {steerMenu} from './gamepad.ts';
import {finSlot,renderLoadout} from './loadout.ts';
import {clock,renderProfile,showMe} from './profile.ts';
import type {BossCard} from '../bosses/progress.ts';
import type {Ending} from '../scenes/match.ts';
type Screen='home'|'profile'|'skill'|'try'|'map'|'prep'|'end'|'lost'|'learn';
const game=shared as unknown as {rage:number};
const PICTURE:Record<string,string>={wooden:'@url boss-wooden.jpg@',guardian:'@url boss-guardian.jpg@'}; // 480x300, taken from the real fight
const SHADE:Record<string,string>={ // black shapes of the bosses still to come
  guardian:'M45 6l6-4-1 7c2 2 2 7-1 10 8 2 15 7 17 15l3 16H33V21c2-1 4-2 6-2-3-4-3-10 0-12zM10 17c8 0 14-2 18-5 4 3 9 5 15 5v14c0 9-6 15-15 19h0c-11-4-18-10-18-19z',
  swordsman:'M40 7c4 0 7 3 7 8 0 3-1 5-3 7l10 5 5 23H23l4-22 9-6c-2-2-3-4-3-7 0-5 3-8 7-8zM55 33L71 5l3-2v4L60 36l3 2-2 3-3-2-4 7-3-2 4-7-3-2 2-3z',
};
const box=$('#menu'),PAGES:Record<Screen,HTMLElement>={home:$('#mHome'),profile:$('#mProfile'),skill:$('#mSkill'),try:$('#mTry'),map:$('#mMap'),prep:$('#mPrep'),end:$('#mEnd'),lost:$('#mLost'),learn:$('#mLearn')};
let screen:Screen='home',landing:Screen|null=null,tried:(()=>void)|null=null,ending:Ending|null=null,wanted:BossCard|null=null,chosen:BossCard|null=null; // wanted: the fight starts as soon as it is loaded. chosen: the boss being prepared for
const bossName=(k:string)=>tr<Record<string,string[]>>('bosses')[k]![0]!,stanceName=(id:string)=>(STANCES as Record<string,{name:string}>)[id]!.name;

/* ── The boss map ── */
const photo=(b:BossCard)=>{const i=new Image();i.src=PICTURE[b.key]??'';i.alt='';i.draggable=false;return i};
function card(b:BossCard){
  const{state,after}=stateOf(ROSTER,match.progress,b.key),won=match.progress[b.key],open=state==='open',c=el('button','boss '+state) as HTMLButtonElement,pic=el('span','bpic'),gift=giftOf(b,match.progress);
  if(open&&PICTURE[b.key])pic.append(photo(b));else pic.innerHTML=`<svg viewBox="0 0 80 50" aria-hidden="true"><path d="${SHADE[b.key]??SHADE.swordsman}"/></svg>`;
  if(won?.rank)pic.append(el('i','rank r'+won.rank,won.rank));
  const hidden=(k:string)=>stateOf(ROSTER,match.progress,k).state==='locked'; // a name is a surprise until its turn comes: never show it, not even in another boss's hint
  const note=wanted===b?tr('mLoading'):state==='locked'?hidden(after!)?tr('mLockedNext'):tr('mLocked',bossName(after!)):state==='soon'?tr('mSoon'):won?tr('mBest',clock(won.time??0),won.wins):gift?tr('mGift',stanceName(gift)):'';
  c.append(pic,el('b','',hidden(b.key)?'???':bossName(b.key)),el('small','',open?tr<Record<string,string[]>>('bosses')[b.key]![1]!:''),el('small','gift',note));
  c.disabled=!open;c.dataset.boss=b.key;c.onclick=()=>prepare(b);return c;
}
/** Choose what to bring, then fight. Trying again and fighting again go straight in */
function prepare(b:BossCard){audioOn();chosen=b;ending=null;open('prep')}
$('#prepGo').onclick=()=>{if(chosen&&wanted!==chosen)fight(chosen)};
/** Start as soon as it can: the boss may still be loading, or the bag may still be falling */
function fight(b:BossCard,watch=false,after?:()=>void){ // watch: only its cards, then back to the screen they were opened from, where `after` runs
  audioOn();wanted=b;let slow=0;
  const go=()=>{if(wanted!==b||!home.on)return;const no=startFight(b,watch);if(!no){wanted=null;if(watch){landing=screen;tried=after??null}return}if(no==='duLoading'){if(++slow===2)draw();if(screen==='home'&&slow%15===2)toast(tr('mLoading'))}setTimeout(go,120)};go();
}

/* ── The results ── */
function results(e:Ending){
  const row=(k:string,v:string,extra='')=>el('li','',el('span','',tr(k)),el('b','',v,...extra?[el('small','',extra)]:[])),gift=e.first&&giftOf(e.boss,match.progress);
  $('#endTitle').textContent=tr('endWin',bossName(e.boss.key));$('#endLine').textContent=storyLine(e.boss.key,'beaten');const r=$('#endRank');r.textContent=e.rank;r.className='rank big r'+e.rank;r.setAttribute('aria-label',tr('endRank',e.rank));$('#endMode').textContent=tr(e.mode);
  $('#endList').replaceChildren(row('endParry',e.parries+'/'+e.attacks,e.perfects?tr('endPerfect',e.perfects):''),row('endHealth',Math.round(e.health*100)+'%'),row('endTime',clock(e.time),e.bestTime?tr('endRecord'):''));
  $('#endGift').hidden=!gift;if(gift)$('#endGift').replaceChildren(icon((STANCES as Record<string,{icon:string}>)[gift]!.icon),el('span','',el('b','',tr('endGift',stanceName(gift))),el('small','',tr('endGiftNote'))));
  const next=ROSTER[ROSTER.indexOf(e.boss)+1],can=!!next&&stateOf(ROSTER,match.progress,next.key).state==='open';
  $('#endNext').hidden=!can;$('#endNext').onclick=()=>{if(next)prepare(next)};$('#endAgain').onclick=()=>fight(e.boss);
}
const icon=(d:string)=>{const s=el('span','gicon');s.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;return s};

/* ── Screens ── */
const main=():HTMLElement|null=>screen==='home'?$('#goBoss'):screen==='profile'?box.querySelector('#pfPics [aria-pressed=true]'):screen==='skill'?box.querySelector('.stc[aria-pressed=true]'):screen==='prep'?$('#prepGo'):screen==='try'?$('#mTry [data-back]'):screen==='map'?box.querySelector(`.boss:enabled[data-boss="${chosen?.key}"]`)??box.querySelector('.boss:enabled'):$(screen==='learn'?'#learnNext':screen==='lost'?'#lostAgain':'#endAgain');
function draw(){
  const held=box.contains(document.activeElement)?(document.activeElement as HTMLElement).dataset.boss:undefined;
  for(const k of Object.keys(PAGES) as Screen[])PAGES[k].hidden=k!==screen;
  if(screen==='map')$('#bosses').replaceChildren(...ROSTER.map(card));if(screen==='end'&&ending)results(ending);if(screen==='lost')$('#lostLine').textContent=storyLine(match.boss?.key,'lost');if(screen==='learn')lesson();if(screen==='profile')renderProfile();if(screen==='skill'||screen==='prep')renderLoadout();
  if(screen==='prep'&&chosen){$('#prepT').textContent=bossName(chosen.key);if(PICTURE[chosen.key])$('#prepPic').replaceChildren(photo(chosen));$('#prepPic').hidden=!PICTURE[chosen.key];$('#prepGo').textContent=tr(wanted?'mLoading':'prepGo')}
  if(held)box.querySelector<HTMLElement>(`[data-boss="${held}"]`)?.focus();
}
function open(s:Screen){
  if(s==='skill')$('#mSkill').append($('#loadout'));if(s==='prep')$('#prepGo').before($('#loadout'));screen=s;wanted=null;home.dark=s!=='home';draw();box.scrollTop=0;$('#loadout').scrollTop=0;if(!device.touch||device.now==='pad')main()?.focus({preventScroll:true})}
const back=()=>{if(screen==='try')stopPreview();else if(screen==='skill'&&kept!==null)toTraining();else if(screen!=='home')open(screen==='end'||screen==='prep'?'map':'home')};
home.show=on=>{if(!on)showMe();document.body.classList.toggle('at-menu',on);box.hidden=!on;measureInset();if(on){if(!$('#sheet').hidden)toggleSheet(false);open(ending?'end':landing??(home.dark?'map':'home'));landing=null;tried?.();tried=null}else{wanted=null;ending=null;if(box.contains(document.activeElement))(document.activeElement as HTMLElement).blur()}};
match.ended=e=>{ending=e};
$('#goBoss').onclick=()=>{audioOn();open('map')};
$('#goTrain').onclick=()=>{audioOn();const no=goTo('training');if(no)toast(tr(no))};
$('#goProfile').onclick=()=>{audioOn();open('profile')};
$('#goSet').onclick=()=>$('#btnSet').click();
for(const b of box.querySelectorAll<HTMLElement>('[data-back]'))b.onclick=()=>{ending=null;back()};
/* ── The Skill and preparation screens ── Skill opens from the opening screen, or from training and then back to it */
let kept:number|null=null; // rage to give back on returning to training, null: opened from the opening screen
$('#goSkill').onclick=()=>{audioOn();kept=null;open('skill')};
$('#btnSkill').onclick=()=>goHome(()=>{kept=game.rage;landing='skill'});
const toTraining=()=>whenFree(()=>{const no=goTo('training') as string|null;if(no)toast(tr(no));else setRage(kept??0)});
$('#finTry').onclick=()=>{
  audioOn();const top=$('#loadout').scrollTop,no=startPreview(finSlot);if(no){toast(tr(no));return}
  landing=screen;document.body.classList.add('at-menu');box.hidden=false;open('try');tried=()=>{$('#loadout').scrollTop=top;if(!device.touch||device.now==='pad')$('#finTry').focus({preventScroll:true})}; // come back to the same spot
};
/* ── After losing ── */
const LOST=[$('#lostAgain'),$('#lostBack')] as HTMLButtonElement[];let wake=0; // seconds until the two buttons work: whoever was still mashing must not press one by accident
match.lose=on=>{document.body.classList.toggle('at-menu',on);box.hidden=!on;measureInset();wake=on?.9:0;for(const b of LOST)b.disabled=on;if(on)open('lost')};
steps.push((_dt:number,raw:number)=>{if(wake>0&&(wake-=raw)<=0){for(const b of LOST)b.disabled=false;if(!document.querySelector('dialog[open]')&&(!device.touch||device.now==='pad'))LOST[0]!.focus({preventScroll:true})}});
LOST[0]!.onclick=()=>rematch();LOST[1]!.onclick=()=>goHome();
/* ── Tutorial cards ── the boss plays the clip behind the panel */
let page=0;const track=$('.track i'),chips=[...document.querySelectorAll<HTMLElement>('#learnKeys span')];
function lesson(){
  const l=target.lessons??[],id=l[page]!,[t,a,b]=tr<Record<string,Record<string,string[]>>>('lessons')[match.boss!.key]![id]!,name=(k:string)=>how()==='Touch'?tr<string>(k):label(k)||tr<string>(k),keys=(movesOf('heavy') as {id:string}[]).map(m=>label(m.id)).filter(Boolean).join(', '),hard=how()==='Touch'?tr<string>('byHeavy'):keys&&` (${keys})`,put=(s:string)=>s.replaceAll('{0}',name('guard')).replaceAll('{1}',name('dodge')).replaceAll('{2}',hard);
  $('#learnStep').textContent=page+1+' / '+l.length;$('#learnT').textContent=t!;$('#learnMain').textContent=put(a!);$('#learnMore').textContent=put(b!);
  for(const c of chips){const k=c.dataset.k!,key=how()==='Touch'||k==='quick'||k==='heavy'?'':label(k);c.hidden=!target.lesson!.keys.includes(k);c.replaceChildren(...key?[el('kbd','',key)]:[],tr(k))}
  ($('#learnPrev') as HTMLButtonElement).disabled=!page;$('#learnNext').textContent=tr(page<l.length-1?'learnNext':match.watching?'learnDone':'learnGo');measureInset();
}
function turn(d:number){const l=target.lessons??[];if(page+d>=l.length){closeLesson();return}page=Math.max(0,page+d);target.demo!(l[page]!);lesson()}
match.learn=on=>{for(const c of['at-menu','learning'])document.body.classList.toggle(c,on);box.hidden=!on;if(on){page=0;open('learn')}else if(box.contains(document.activeElement))(document.activeElement as HTMLElement).blur();measureInset()};
match.watch=(b,after)=>fight(b,true,after);$('#mapHelp').onclick=()=>fight(ROSTER.filter(b=>stateOf(ROSTER,match.progress,b.key).state==='open').at(-1)!,true); // the cards of the boss the player has come to. In the Guide the player picks a boss
$('#learnNext').onclick=()=>turn(1);$('#learnPrev').onclick=()=>turn(-1);$('#learnSkip').onclick=()=>closeLesson();
steps.push(()=>{const v=target.lesson;if(!match.teaching||!v)return;track.style.transform=`translateX(${(v.k*100).toFixed(1)}%)`;for(const c of chips)c.classList.toggle('on',v.press===c.dataset.k||v.press==='hold'&&c.dataset.k==='guard')});
addEventListener('resize',()=>{if(match.teaching)measureInset()});
addEventListener('keydown',e=>{ // ui/input.ts leaves every key alone while a menu is open
  if(box.hidden||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
  if(e.code==='Escape'){if(!e.repeat)box.querySelector<HTMLElement>('section:not([hidden]) [data-back]')?.click();return}
  const d=({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'} as const)[e.code as 'ArrowUp'];if(d&&!(/Left|Right/.test(e.code)&&(e.target as Element).matches('input[type=text]'))){e.preventDefault();steerMenu(d)} // left and right move the cursor while writing a name
});
{const redraw=device.changed;device.changed=()=>{redraw();showMe();if(home.on||match.teaching)draw()}} // also after a language change

/* ── Pause ── the fight stands still while a dialog is open. Settings opens on top of it and closing it comes back here */
$('#btnHome').onclick=()=>goHome();
const pause=$('#pause') as unknown as HTMLDialogElement,settings=dlg as unknown as HTMLDialogElement;
$('#btnPause').onclick=()=>{$('#playAgain').hidden=!match.boss;pause.showModal()};
$('#playOn').onclick=()=>pause.close();
$('#playAgain').onclick=()=>{pause.close();retryFight()};
$('#pauseSet').onclick=()=>$('#btnSet').click();
$('#playQuit').onclick=()=>{pause.close();goHome()};
/* In training the way out is at the top of Settings */
$('#btnSet').addEventListener('click',()=>{$('#playRow').hidden=!box.hidden||pause.open},true);
$('#playLeave').onclick=()=>{settings.close();goHome()};
