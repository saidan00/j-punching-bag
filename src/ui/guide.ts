/* ───── Guide and project notice: opened from the opening screen, never during play, four tabs. The text is in LANG (src/core/lang.ts), this file only lays it out.
   Rebuilt each time it opens, so language, bindings and stance are always right ───── */
// @ts-nocheck
import {$,el} from '../core/base.ts';
import {ACT,binds,padBinds} from './actions.ts';
import {tr} from '../core/lang.ts';
import {KINDS,STANCE_LIST,stance} from '../stances/stance.ts';
import {device,how,keyName} from './device.ts';
import {padLabel,padName} from './pad-map.ts';
import {KIND_BTN,actName,movesOf,thumbPads} from './input.ts';
import {match} from '../scenes/match.ts';
import {ROSTER} from '../bosses/catalog.ts';
import {FACE} from '../bosses/faces.ts';
import {stateOf} from '../bosses/progress.ts';
{
  const box=$('#guide'),body=$('#guideBody'),tabs=$('#guideTabs'),REPO='https://github.com/saidan00/j-duel-zone';let tab=0;
  const icon=(d,tint)=>{const s=el('span','gicon');s.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;if(tint)s.style.color=tint;return s},path=d=>`<path d="${d}"/>`;
  const row=(pic,name,about)=>el('div','grow',pic,el('b','',name),el('small','',about));
  const link=(c,href,...k)=>{const a=el('a',c,...k);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
  const key=id=>el('kbd','',binds[id]?keyName(binds[id]):'–'),btn=id=>el('kbd','',padLabel(device.kind,padBinds,id)||'–'),table=(...rows)=>el('table','gtable',el('tbody','',...rows)),head=t=>{const h=el('th','',t);h.scope='row';return h};
  const cell=(span,...k)=>{const d=el('td','',el('div','',...k));d.colSpan=span;return d};
  const names=kind=>[...new Set(Object.values(stance.moves).filter(m=>m[0]===kind).map(m=>m[1]))].join(' / ');
  const HUE={quick:'#2f7bf0',heavy:'#e8352a'},thumbs=()=>thumbPads()==='two'?Object.entries(KIND_BTN).map(([k,b])=>row(icon(b.icon,HUE[k]),tr(k),movesOf(b.type).map(actName).join(', '))):thumbPads()?['fast','heavy'].flatMap(movesOf).map(a=>{const K=KINDS[stance.moves[a.id][0]];const k=K.type==='heavy'?'heavy':'quick';return row(icon(path(K.glyph),HUE[k]),actName(a),tr(k))}):[]; // what each attack button does on a touch screen
  // The tutorial cards: one button, then a page to pick a boss. A locked boss keeps its name to itself; with a single boss open there is nothing to pick
  const open=()=>ROSTER.filter(c=>stateOf(ROSTER,match.progress,c.key).state==='open'),watch=c=>{box.close();match.watch(c,()=>{openGuide();const l=open();if(l.length>1)pick(l,c);else body.querySelector('button').focus()})},button=(c,run,...k)=>{const b=el('button',c,...k);b.onclick=run;return b};
  const learn=()=>button('btn',()=>{const l=open();l.length>1?pick(l):watch(l[0])},tr('learnAgain'));
  const pick=(l,at=l[0])=>{const list=l.map(c=>{const pic=el('img','');pic.src=FACE[c.key]??'';pic.alt='';return button('btn gpick',()=>watch(c),pic,el('span','',tr('bosses')[c.key][0]))});
    body.replaceChildren(el('h3','',tr('learnAgain')),...list,button('btn gback',()=>{show(0);const b=body.querySelector('button');b.focus();b.scrollIntoView({block:'center'})},tr('back')));body.scrollTop=0;list[l.indexOf(at)].focus()};
  const pages=[
    ()=>[
      el('p','',tr('guideIntro')),
      el('ol','gsteps',...tr('guideSteps').map(([a,b])=>el('li','',el('b','',a),el('span','',b)))),
      el('h3','',tr('guideBoss')),el('ul','gtips gboss',...tr('guideBossList').map(([a,b,type])=>el('li',type||'',el('b','',a.replace('{0}',thumbPads()?tr('byHeavy'):'')),': '+b))),learn(),
      el('h3','',tr('guideTips')),el('ul','gtips',...tr('guideTipList').map(t=>el('li','',t)))],
    ()=>{
      const touch=how()==='Touch',pad=!$('#padSec').hidden,col=t=>{const h=el('th','',t);h.scope='col';return h},rowOf=(name,...ids)=>el('tr','',head(name),cell(pad?1:2,...ids.map(key)),...pad?[cell(1,...ids.map(btn))]:[]),zones=[[0,0],[1.2,0],[0,.9],[0,-.9]].map(([a,y])=>stance.aim(a,y).kind);
      return[
        el('h3','',tr('guideMoves',stance.name)),
        touch?el('div','gthumb',el('p','',tr(thumbPads()==='four'?'guideFour':'guideTwo')),...thumbs(),el('p','',tr('guideLeft'))):table(...pad?[el('tr','',el('td',''),col(tr('guideKeys')),col(tr('guidePad')))]:[],...Object.keys(stance.moves).map(id=>rowOf(actName(ACT[id]),id)),
          rowOf(tr('guard'),'guard'),rowOf(tr('dodge'),'dodge'),rowOf(tr('guideFins'),'rage','rage2','rage3'),rowOf(tr('stance'),'stance'),el('tr','',head(tr('settings')+' / '+tr('paused')),cell(pad?1:2,el('kbd','','Esc')),...pad?[cell(1,el('kbd','',padName(device.kind,9)))]:[])),
        ...thumbPads()==='two'?[]:[el('p','note',tr('guideHands')+(touch?'':' '+tr('guideRebind')))],...pad?[el('p','note',tr('guidePadMenu','D-pad',...[0,1,9,8].map(b=>padName(device.kind,b))))]:[],
        el('h3','',tr('guideZones')),table(...tr('guideZone').map((z,i)=>i&&zones[i]===zones[0]?'':el('tr','',head(z),cell(1,names(zones[i]))))),
        el('h3','',tr('guideStances')),
        row(icon($('#btnHome svg').innerHTML),tr('playLeave'),tr('guideHomeBtn')),row(icon($('#btnSkill svg').innerHTML),tr('mSkill'),tr('guideSkillBtn')),row(icon(path(stance.icon)),tr('stance'),tr('guideStanceBtn')),row(icon($('#btnPhoto svg').innerHTML),tr('photoTitle'),tr('guidePhotoBtn')),row(icon($('#btnSet svg').innerHTML),tr('settings'),tr('guideSetBtn')),
        el('h3','',tr('guideStanceList')),el('div','gstances',...STANCE_LIST.map(s=>row(icon(path(s.icon)),s.name,tr('stanceAbout')[s.id]||'')))]},
    ()=>[el('dl','gset',...tr('guideSet').flatMap(([k,t])=>[el('dt','',k.map(x=>tr(x)).join(', ')),el('dd','',t)]))],
    ()=>[
      el('p','',tr('aboutText')),el('h3','',tr('aboutBy')),
      el('ul','gby',el('li','',link('','https://github.com/saidan00','saidan00'),el('small','','GitHub')),el('li','',el('b','','Claude'),el('small','',tr('aboutClaude')))),
      link('btn main',REPO,tr('aboutCode')),el('p','note',tr('aboutNote')),el('p','note',link('','privacy.html#'+document.documentElement.lang,tr('privacy')))]
  ];
  const show=i=>{tab=i;[...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));body.replaceChildren(...pages[i]());body.scrollTop=0};
  const openGuide=()=>{tabs.replaceChildren(...tr('guideTabs').map((t,i)=>{const b=el('button','',t);b.onclick=()=>show(i);return b}));show(tab);box.showModal();body.scrollTop=0};
  $('#goGuide').onclick=openGuide;
  $('#guideX').onclick=()=>box.close();
  box.addEventListener('click',e=>{if(e.target===box)box.close()});
}
