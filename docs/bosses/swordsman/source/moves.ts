// One picture for every move of the Fire Swordsman but the checked cut (checked-cut.ts). data-sheet on the body says which. Redraw: node docs/bosses/swordsman/source/draw.mjs <name>
import {picture,size,timeline,css,TELL,type Arc,type Shot,type Tell} from './figure.ts';import * as P from './poses.ts';import {moment} from './sword-launch.ts';
type Cell=[string,string,Shot|(()=>HTMLCanvasElement)];interface Sheet{name:string;type?:Tell[];answer?:string;sub:string;cells:Cell[];time?:[string[],[number,number,number,string,string][],[number,number][],(boolean|number)?]}
const BLUE='#6f9fdc',RED='#d8675c',GOLD='#c2a24a',FIRE='#ff8024',GRAY='#6b7aa8',GREEN='#2f9e6b';
// where a blow comes from, and the cut that stays in the air after it
const CROSS:[number[],number[]]=[[-1.7,.30,.9],[-.1,-.95,2.0]],BACK:[number[],number[]]=[[1.7,.30,.9],[.1,-.95,2.0]];
const hang=(o:Partial<Arc>={}):Arc=>({a:[-1.75,.34,.9],b:[-.05,-.95,2.0],c:[1.75,.40,.9],w:.075,color:'#5a3fc0',core:'#a48cf0',...o}),SLASH=(s:number,alpha=1):Arc=>({a:[1.5*s,1.25,1.2],b:[.10*s,.02,1.7],c:[-1.5*s,-.86,1.2],w:.07,color:'#a9bdf5',core:'#ffffff',alpha}),WAVE=(k:number,alpha=1,color=css([1,.44,.38]),core='#ffd9d0',y=.1):Arc[]=>[1,-1].map(s=>({a:[1.5*s*k,y+1.15*k,1.2],b:[.10*s*k,y-.08*k,1.7],c:[-1.5*s*k,y-.96*k,1.2],w:.075*k,color,core,alpha})),near=(o:Partial<Arc>):Arc=>hang({a:[-1.9,.30,1.9],b:[0,-.80,3.1],c:[1.9,.36,1.9],...o});
// the rising cut of phase 2 from another side: the same four moments as on its own sheet
const RISE=(view:number,t:string[]):Cell[]=>[
    ['1.68  The second flash',t[0]!,{pose:{...P.TWO_TURN,blaze:.5,cinder:true},two:true,tell:'heavy',view}],
    ['1.92  The rising cut',t[1]!,{pose:{...P.TWO_UP,blaze:1},two:true,swing:[P.TWO_TURN,P.TWO_RISE,P.TWO_UP,.07],speed:true,view}],
    ['1.95  The second blow lands',t[2]!,{pose:{...P.TWO_UP,blaze:1},two:true,swing:[P.TWO_TURN,P.TWO_RISE,P.TWO_UP,.10],speed:true,view}],
    ['2.15  Now it is open',t[3]!,{pose:P.TWO_UP,two:true,broken:[P.TWO_TURN,P.TWO_RISE,P.TWO_UP,.7],view}]];
const S:Record<string,Sheet>={
  'cross-cut':{name:'CROSS CUT',type:['fast'],answer:'Parry',sub:'Opens most of its strings',cells:[
    ['Wind-up','Sword level, out to its right. The fire on the blade goes out, then it flashes',{pose:P.COIL,tell:'fast'}],
    ['Strike','Across to its left, below the eyes',{pose:P.CUT,fire:'out',trail:CROSS,speed:true}]]},
  'return-cut':{name:'RETURN CUT',type:['fast'],answer:'Parry',sub:'After a cross cut, or out of its guard: it starts where the cross cut ended',cells:[
    ['Wind-up','Sword still on its left, drawn back over the arm',{pose:P.BACK_WIND,tell:'fast'}],
    ['Strike','The same way back, to its right',{pose:P.BACK_CUT,fire:'out',trail:BACK,speed:true}]]},
  'thrust':{name:'THRUST',type:['grab'],answer:'Dodge',sub:'The point goes past every guard. The wrist bends, thumb forward',cells:[
    ['Wind-up, the screen turns gray','Hilt back at the hip, thumb forward. The blade comes at a slant and flashes yellow',{pose:P.THRUST_WIND,tell:'grab',where:'blade',gray:true,fire:'out'}],
    ['Strike','At a slant, not straight on, the whole arm behind it',{pose:P.THRUST,tell:'grab',where:'blade',gray:true,fire:'out',speed:true}]]},
  'chop':{name:'OVERHEAD CHOP',type:['heavy'],answer:'Perfect parry',sub:'Cannot be dodged',cells:[
    ['Wind-up','Sword up beside the hat',{pose:P.HIGH,tell:'heavy'}],
    ['Strike','Down from above, with the weight of the body',{pose:P.CHOP,fire:'out',sweep:[P.HIGH,P.CHOP],speed:true}]]},
  'draw-cut':{name:'DRAW CUT',type:['heavy'],answer:'Perfect parry',sub:'Never a lie, but nobody can count it: it waits a different time each time. Cannot be dodged',cells:[
    ['1. Sheathes the sword','Turns its left side away, the left hand holds the sheath',{pose:{...P.SHEATHED,sheathed:.55},fire:'out'}],
    ['2. Stands dead still','For 0.3 to 1.2 seconds. Even the scarf hangs quieter',{pose:P.SHEATHED,fire:'out'}],
    ['3. The flash','The thumb pushes the guard open, a finger of blade shines red',{pose:{...P.SHEATHED,sheathed:.20},tell:'heavy',where:'hilt'}],
    ['4. Draws and cuts','One move, from its left hip up to its right',{pose:P.DRAWN,fire:'out',trail:[[.75,-.62,1.0],[-.3,-.95,2.2]],speed:true}]]},
  'grab':{name:'GRAB',type:['grab'],answer:'Dodge',sub:'The free left hand. Guarding does not help',cells:[
    ['Wind-up, the screen turns gray','Sword low, the left hand opens beside the shoulder',{pose:P.GRAB_WIND,tell:'grab',gray:true,fire:'out'}],
    ['Strike','The hand shoots out, below the face',{pose:P.GRAB,tell:'grab',gray:true,fire:'out',speed:true}]]},
  'empty-hand':{name:'EMPTY HAND',type:['heavy','grab'],answer:'Ignore red, dodge yellow',sub:'A feint. Times in seconds from the first flash',cells:[
    ['0.25 before the lie','Sword up beside the hat, just like a chop. The thin line of fire burns on',{pose:P.HIGH,fire:'line'}],
    ['0.00  The lie: red','Whoever guards now has taken the bait',{pose:P.HIGH,tell:'heavy'}],
    ['0.23  The truth: yellow','The sword stays up, the left hand opens. The screen turns gray',{pose:P.EMPTY_WIND,tell:'grab',gray:true,fire:'out'}],
    ['0.65  The hand closes','Dodge only. The sword never comes down',{pose:P.EMPTY,tell:'grab',gray:true,fire:'out',speed:true}]],
    time:[['Lie','Honest','Press'],[[-.25,.18,0,FIRE,'fire burns'],[0,.2,0,RED,'red'],[.23,.65,0,GOLD,'yellow 0.42'],[0,.27,1,RED,'red 0.27: the chop'],[.1,.325,2,GRAY,'guard: 30 stamina lost'],[.35,.67,2,GREEN,'dodge']],[[.65,0],[.27,1]]]},
  'dropped-sword':{name:'DROPPED SWORD',type:['heavy','grab'],answer:'Ignore red, dodge yellow',sub:'A feint, only in phase 2. Times in seconds from the first flash',cells:[
    ['0.25 before the lie','Sword up, just like a chop. The thin line of lightning burns on',{pose:P.HIGH,two:true,fire:'line'}],
    ['0.00  The lie: red','Whoever guards now has taken the bait',{pose:P.HIGH,two:true,tell:'heavy'}],
    ['0.23  The truth: yellow','The sword has dropped to the hip. The screen turns gray',{pose:P.THRUST_WIND,two:true,tell:'grab',where:'blade',gray:true,fire:'out'}],
    ['0.65  The thrust lands','Dodge only. No guard stops it',{pose:P.THRUST,two:true,tell:'grab',where:'blade',gray:true,fire:'out',speed:true}]],
    time:[['Lie','Honest','Press'],[[-.25,.18,0,'#8460ff','lightning burns'],[0,.2,0,RED,'red'],[.23,.65,0,GOLD,'yellow 0.42'],[0,.27,1,RED,'red 0.27: the chop'],[.1,.325,2,GRAY,'guard: 30 stamina lost'],[.35,.67,2,GREEN,'dodge']],[[.65,0],[.27,1]]]},
  'aftershock':{name:'AFTERSHOCK',type:['fast'],answer:'Parry',sub:'Only in phase 2. No arm: the cut itself strikes again. It has the shape of the cut that left it',cells:[
    ['1. The cut lands','A cross cut like any other',{pose:P.CUT,two:true,fire:'out',trail:CROSS,speed:true}],
    ['2. Its path stays','Dim violet in the air, while the sword goes back',{pose:P.STAND,two:true,fire:'line',front:[hang()]}],
    ['3. The flash','0.19 after the cut. Dark for a moment, then blue',{pose:P.STAND,two:true,fire:'line',tell:'fast',where:'air',front:[hang({color:css([.50,.70,1]),core:'#ffffff'})]}],
    ['4. It strikes','0.46 after the cut, an even beat',{pose:P.STAND,two:true,fire:'line',speed:true,front:[near({w:.11,color:'#a9bdf5',core:'#ffffff'})]}]]},
  'heavy-aftershock':{name:'HEAVY AFTERSHOCK',type:['heavy'],answer:'Perfect parry',sub:'Only in phase 2. Begins like the blue one and lands a quarter of a second later. Cannot be dodged',cells:[
    ['1. Its path stays','The same dim violet',{pose:P.STAND,two:true,fire:'line',front:[hang()]}],
    ['2. It swells and shakes','0.19 after the cut, where the blue one would flash, it only grows',{pose:P.STAND,two:true,fire:'line',front:[hang({w:.13,shake:true})]}],
    ['3. The flash','0.45 after the cut, just when the blue one would already strike',{pose:P.STAND,two:true,fire:'line',tell:'heavy',where:'air',front:[hang({w:.14,shake:true,color:css([1,.44,.38]),core:'#ffd9d0'})]}],
    ['4. It strikes','0.72 after the cut',{pose:P.STAND,two:true,fire:'line',speed:true,front:[near({w:.19,shake:true,color:'#7a5cff',core:'#ffffff'})]}]]},
  'guard':{name:'SWORD GUARD',answer:'Open it with a heavy hit',sub:'Only in phase 2, twice in a fight',cells:[
    ['Guard','Sword across the chest, the left hand on the blade. The eyes stay free',{pose:P.GUARD,two:true,fire:'line'}],
    ['A quick hit bounces off','After two it answers with a return cut',{pose:P.GUARD,two:true,fire:'line',knock:.16}],
    ['A heavy hit opens it','The sword is knocked aside, the chest is bare',{pose:P.OPENED,two:true,fire:'line',knock:.30}],
    ['Nobody hits it','It lowers the sword and goes on',{pose:P.STAND,two:true,fire:'line'}]]},
  'pierce':{name:'CROSS, RETURN, THRUST',type:['fast','fast','grab'],answer:'Parry, parry, dodge',sub:'A string without a lie. Times in seconds from its start, in phase 1',cells:[
    ['0.33  Cross cut: blue','Begins like most strings',{pose:P.COIL,tell:'fast'}],
    ['0.60  It lands','Parry. The sword ends on its left',{pose:P.CUT,fire:'out',trail:CROSS,speed:true}],
    ['0.77  Return cut: blue','From there straight back',{pose:P.BACK_WIND,tell:'fast'}],
    ['1.04  It lands','Parry. The sword ends on its right, beside the hip',{pose:P.BACK_CUT,fire:'out',trail:BACK,speed:true}],
    ['1.42  Thrust: yellow','The hilt only has to drop to the hip. The screen turns gray',{pose:P.THRUST_WIND,tell:'grab',where:'blade',gray:true,fire:'out'}],
    ['1.84  It lands','Dodge. Whoever parries a third time is hit',{pose:P.THRUST,tell:'grab',where:'blade',gray:true,fire:'out',speed:true}]]},
  'x-cut':{name:'X CUT',type:['fast','fast'],answer:'Parry, parry',sub:'Two quick diagonal cuts, one X. Times in seconds from the first flash',cells:[
    ['0.00  The first flash','Arm across the body, the point up beside its left shoulder',{pose:P.X_LEFT,tell:'fast',fire:'out'}],
    ['0.27  The first cut lands','Down across the body, from the upper right of the screen',{pose:P.X_ONE,fire:'out',front:[SLASH(1)],speed:true}],
    ['0.32  The second flash','Already over the other shoulder, while the first cut is still fading',{pose:P.X_RIGHT,tell:'fast',fire:'out',front:[SLASH(1,.32)]}],
    ['0.59  The second cut lands','It closes the X. Each cut needs its own parry; a held guard blocks both, at a price',{pose:P.X_TWO,fire:'out',front:[SLASH(1,.45),SLASH(-1)],speed:true}]],
    time:[['Cuts','Press'],[[0,.27,0,BLUE,'blue 0.27'],[.32,.59,0,BLUE,'blue 0.27'],[.1,.325,1,GREEN,'parry'],[.42,.645,1,GREEN,'parry again']],[[.27,0],[.59,0]]]},
  'x-cut-phase-2':{name:'X CUT, PHASE 2',type:['fast','fast','heavy'],answer:'Parry, parry, perfect parry',sub:'The same two cuts, then the X itself comes at the player. Times in seconds from the first flash',cells:[
    ['0.00  The first flash','As in phase 1',{pose:P.X_LEFT,two:true,tell:'fast',fire:'out'}],
    ['0.27  The first cut lands','Parry',{pose:P.X_ONE,two:true,fire:'out',front:[SLASH(1)],speed:true}],
    ['0.32  The second flash','As in phase 1',{pose:P.X_RIGHT,two:true,tell:'fast',fire:'out',front:[SLASH(1,.32)]}],
    ['0.59  The second cut lands','Parry. The X does not fade, it stays in dim violet',{pose:P.X_TWO,two:true,fire:'out',front:[...WAVE(1,.9,'#5a3fc0','#a48cf0').slice(0,1),SLASH(-1)],speed:true}],
    ['1.04  The X flashes red','The sword rests, only the X moves',{pose:P.STAND,two:true,fire:'line',tell:'heavy',where:'air',front:WAVE(1.06)}],
    ['1.31  It reaches the player','It flies at the player and grows. Perfect parry, a dodge does not help',{pose:P.STAND,two:true,fire:'line',speed:true,front:[...WAVE(1.0,.28,undefined,undefined,.42),...WAVE(1.4,.5,undefined,undefined,.16),...WAVE(2.1,1,undefined,undefined,-.34)]}]],
    time:[['Blows','Press'],[[0,.27,0,BLUE,'blue 0.27'],[.32,.59,0,BLUE,'blue 0.27'],[.665,1.04,0,'#5a3fc0','the X hangs in the air'],[1.04,1.31,0,RED,'red 0.27'],[.1,.325,1,GREEN,'parry'],[.42,.645,1,GREEN,'parry'],[1.24,1.36,1,GREEN,'perfect']],[[.27,0],[.59,0],[1.31,0]],true]},
  'blazing-cleave':{name:'BLAZING CLEAVE',type:['heavy'],answer:'Perfect parry',sub:'The hardest blow of all. Two hands on the sword never lie. Times in seconds from its start',cells:[
    ['0.00  Both hands','The left hand closes on the hilt. Only this attack does that',{pose:P.TWO_HIGH,fire:'line'}],
    ['0.35  The sword catches fire','Small flames wrap the blade and run up its back to the point',{pose:{...P.TWO_HIGH,blaze:1},fire:'line'}],
    ['0.70  Both arms go up','Over the head, elbows bent, the blade leaning back',{pose:{...P.TWO_OVER,blaze:1},fire:'line'}],
    ['1.08  The flash','Up there the flames shrink onto the blade, then all of it flashes red',{pose:{...P.TWO_OVER,blaze:.5,cinder:true},tell:'heavy'}],
    ['1.32  The swing','The point draws the cut, the air pulls the fire out behind the blade',{pose:{...P.TWO_LOW,blaze:1},swing:[P.TWO_OVER,P.TWO_BEND,P.TWO_LOW,.07],fire:'line',speed:true}],
    ['1.35  It lands','The point of the sword has drawn the whole curve. No dodging it',{pose:{...P.TWO_LOW,blaze:1},swing:[P.TWO_OVER,P.TWO_BEND,P.TWO_LOW,.10],fire:'line',speed:true}]],
    time:[['Blow','Press'],[[0,.35,0,GRAY,'both hands'],[.35,.70,0,FIRE,'it catches fire'],[.70,1.08,0,GRAY,'both arms go up'],[1.08,1.35,0,RED,'red 0.27'],[1.28,1.4,1,GREEN,'perfect']],[[1.35,0]],true]},
  'blazing-cleave-phase-2':{name:'BLAZING CLEAVE, PHASE 2: FIRST BLOW',type:['heavy'],answer:'Perfect parry',sub:'As in phase 1, with violet fire. It is not over after it. Times in seconds from its start',cells:[
    ['0.70  Both arms go up','As in phase 1, but the fire is violet',{pose:{...P.TWO_OVER,blaze:1},two:true,fire:'line'}],
    ['1.08  The first flash','As in phase 1, above the head',{pose:{...P.TWO_OVER,blaze:.5,cinder:true},two:true,tell:'heavy'}],
    ['1.35  The first blow lands','Down to the lower right. Perfect parry',{pose:{...P.TWO_LOW,blaze:1},two:true,swing:[P.TWO_OVER,P.TWO_BEND,P.TWO_LOW,.10],fire:'line',speed:true}],
    ['1.50  The cut breaks up','Its pieces fade. Both hands stay on the sword: it is not over',{pose:{...P.TWO_LOW,blaze:.8},two:true,broken:[P.TWO_OVER,P.TWO_BEND,P.TWO_LOW,.4],fire:'line'}]],
    time:[['Blow','Press'],[[0,.35,0,GRAY,'both hands'],[.35,.70,0,'#5a3fc0','it catches fire'],[.70,1.08,0,GRAY,'both arms go up'],[1.08,1.35,0,RED,'red 0.27'],[1.28,1.4,1,GREEN,'perfect']],[[1.35,0]],1.6]},
  'blazing-cleave-phase-2-rise':{name:'BLAZING CLEAVE, PHASE 2: SECOND BLOW',type:['heavy'],answer:'Perfect parry',sub:'From its left hip to above its right shoulder, same grip as the first blow. Times in seconds from the start of the attack',cells:[
    ['1.68  The second flash','Low and bowed, the blade out to its left, right forearm over the left',{pose:{...P.TWO_TURN,blaze:.5,cinder:true},two:true,tell:'heavy'}],
    ['1.92  The rising cut','Hips and shoulders turn to its right and carry both arms across the chest',{pose:{...P.TWO_UP,blaze:1},two:true,swing:[P.TWO_TURN,P.TWO_RISE,P.TWO_UP,.07],fire:'line',speed:true}],
    ['1.95  The second blow lands','Both hands out to its right at head height. Perfect parry',{pose:{...P.TWO_UP,blaze:1},two:true,swing:[P.TWO_TURN,P.TWO_RISE,P.TWO_UP,.10],fire:'line',speed:true}],
    ['2.15  Now it is open','The second cut breaks up too, the fire goes out',{pose:P.TWO_UP,two:true,broken:[P.TWO_TURN,P.TWO_RISE,P.TWO_UP,.7],fire:'line'}]],
    time:[['Blows','Press'],[[0,.35,0,GRAY,'both hands'],[.35,.70,0,'#5a3fc0','it catches fire'],[.70,1.08,0,GRAY,'both arms go up'],[1.08,1.35,0,RED,'red 0.27'],[1.50,1.68,0,GRAY,'it sinks'],[1.68,1.95,0,RED,'red 0.27'],[1.28,1.4,1,GREEN,'perfect'],[1.88,2.0,1,GREEN,'perfect']],[[1.35,0],[1.95,0]],2.2]},
  'blazing-cleave-phase-2-rise-right':{name:'BLAZING CLEAVE, PHASE 2: SECOND BLOW, FROM ITS RIGHT',type:['heavy'],sub:'The same four moments as on the sheet of the second blow',cells:RISE(1,['Bowed over the hilt, the sword almost hidden behind the arms','The arms stretch forward, the point comes round to the player','Right arm over the left one, the blade level, pointing at the player','It stays stretched out while the fire goes out'])},
  'blazing-cleave-phase-2-rise-back':{name:'BLAZING CLEAVE, PHASE 2: SECOND BLOW, FROM BEHIND',type:['heavy'],sub:'The same four moments as on the sheet of the second blow. The player stands on the far side',cells:RISE(2,['The sword sticks out past its left hip','The body turns to its right and hides the sword','The right elbow goes up and out, the cut passes on the far side','The sword is still hidden behind the right arm'])},
  'blazing-cleave-phase-2-rise-left':{name:'BLAZING CLEAVE, PHASE 2: SECOND BLOW, FROM ITS LEFT',type:['heavy'],sub:'The same four moments as on the sheet of the second blow',cells:RISE(3,['Bent over the sword, the blade low beside its left hip','The blade comes up in front of the body','Both hands in front of the face, the left elbow low','The cut breaks up in front of it'])},
  'sword-launch':{name:'SWORD LAUNCH 1: THROWN AND RUN THROUGH',type:['grab'],answer:'Seen when the grab lands',sub:'Phase 2. Through the eyes of the player. The boss stays on its spot. Times in seconds after the hand closes',cells:[
    ['0.00 Caught','Its left hand closes on the player',()=>moment(0)],
    ['0.50 Pulled in','Dragged up to its face, off the floor',()=>moment(0.5)],
    ['0.80 Thrown','It rips the arm up, the floor falls away',()=>moment(0.8)],
    ['1.22 Highest point','Above its head, looking down. It draws the sword back',()=>moment(1.22)],
    ['1.62 Falling onto it','The blade lights up, the free hand takes aim',()=>moment(1.62)],
    ['1.74 The thrust lands','Into the left side of the chest. Forearm and sword are one line',()=>moment(1.74)]]},
  'sword-launch-fall':{name:'SWORD LAUNCH 2: DOWN AND UP AGAIN',type:['grab'],answer:'Seen when the grab lands',sub:'Phase 2. Through the eyes of the player. The boss stays on its spot. Times in seconds after the hand closes',cells:[
    ['2.02 Blown away','Backward through the air, the head tips over',()=>moment(2.02)],
    ['2.46 The fall','Down to the floor, the arm of the boss stays where it is',()=>moment(2.46)],
    ['3.04 Coming to','The eyes are only blurred, and slowly clear again',()=>moment(3.04)],
    ['3.68 It waits','The arm still where the thrust ended',()=>moment(3.68)],
    ['4.60 The threat','The arm moves a little: forearm and sword straight at the eye',()=>moment(4.6)],
    ['5.75 Pushing up','Slowly, both hands on the floor',()=>moment(5.75)],
    ['6.50 On one knee','A short rest, then up',()=>moment(6.5)],
    ['7.95 Running back','To the place the fight is fought from, 8.40 in all',()=>moment(7.95)]]},
  'phase-2':{name:'PHASE 2 BEGINS',sub:'At half health. The first attack after it is always honest',cells:[
    ['It roars','Arms low, the blade up to eleven o\'clock. Hat and scarf burn away, all fire turns violet. No attack for 2 seconds',{pose:P.ROAR,two:true,fire:'line',roar:true,speed:true}],
    ['It stands again','All attacks of phase 1 stay, 10% faster, with the same poses and the same tells',{pose:P.STAND,two:true,fire:'line'}]]},
};
const key=document.body.dataset.sheet!,o=S[key]!,$=(q:string)=>document.querySelector<HTMLElement>(q)!;if(!o)throw new Error('no sheet '+key);size(1480);
const TYPE:Record<Tell,string>={fast:'Quick',heavy:'Heavy',grab:'Dodge only'};
$('.head').innerHTML=`<h1>${o.name}</h1>${(o.type||[]).map(t=>`<span class="type"><i style="background:${css(TELL[t])}"></i>${TYPE[t]}</span>`).join('<span>then</span>')}${o.answer?`<span class="ans">${o.answer}</span>`:''}`;$('#sub').textContent=o.sub;
for(const[h,t,shot]of o.cells){const f=document.createElement('figure');f.append(typeof shot==='function'?shot():picture(shot));f.insertAdjacentHTML('beforeend',`<figcaption><b>${h}</b>${t}</figcaption>`);$('#cards').append(f)}
if(o.time)timeline($('#time'),...o.time);document.body.dataset.ready='1';
