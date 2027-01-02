// The sheet of the checked cut (Khựng kiếm), its first feint: blue is the lie, red the truth. Redraw: node docs/bosses/swordsman/source/draw.mjs checked-cut
import {mix,picture,timeline,type Shot} from './figure.ts';import {CHOP,COIL,CUT,HALT,HIGH,SIDE} from './poses.ts';
const cells:[string,string,string,Shot][]=[
  ['1','0.25 before the lie','Sword level, out to its right, just like a cross cut. The fire on the blade burns on',{pose:SIDE,fire:'line'}],
  ['2','0.00  The lie: blue','The cross cut begins. Whoever presses now has taken the bait',{pose:COIL,tell:'fast'}],
  ['3','0.23  Stops dead, the truth: red','Halfway across, the sword stops in the air and flashes red',{pose:HALT,tell:'heavy',sweep:[COIL,HALT],stop:true}],
  ['4','0.37  Raised','Straight up beside the hat, still red. No pause at the top',{pose:HIGH,tell:'heavy',sweep:[HALT,HIGH]}],
  ['5','0.50  The chop lands','Down from above. Perfect parry',{pose:CHOP,fire:'out',sweep:[HIGH,CHOP],speed:true}],
  ['=','For comparison: an honest cross cut','Same wind-up, one flash, lands 0.27 after it and goes all the way through',{pose:CUT,fire:'out',sweep:[mix(HALT,CUT,.80),CUT],speed:true}],
];
const $=(q:string)=>document.querySelector<HTMLElement>(q)!,cell=(host:HTMLElement,[n,h,t,o]:[string,string,string,Shot])=>{const f=document.createElement('figure');f.append(picture(o));f.insertAdjacentHTML('beforeend',`<i>${n}</i><figcaption><b>${h}</b>${t}</figcaption>`);host.append(f)};
cells.forEach(c=>cell($('#cards'),c));
([['A','Honest attack','The fire goes out before the flash',{pose:SIDE,fire:'out',zoom:true}],['B','A lie','The thin line on the edge burns on until the true flash',{pose:SIDE,fire:'line',zoom:true}]]as[string,string,string,Shot][]).forEach(c=>cell($('#sign'),c));timeline($('#time'),['Lie','Honest','Press'],[[-.25,.18,0,'#ff8024','fire burns'],[0,.2,0,'#6f9fdc','blue'],[.23,.5,0,'#d8675c','red 0.27'],[0,.27,1,'#6f9fdc','blue 0.27'],[.1,.325,2,'#6b7aa8','at the lie: 30 stamina lost'],[.43,.55,2,'#2f9e6b','perfect parry']],[[.5,0],[.27,1]]);
document.body.dataset.ready='1';
