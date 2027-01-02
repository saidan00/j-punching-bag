/* ───────── Actions ─────────
   Everything the player can do, whatever they hold. Keys, mouse, touch and controllers all end in press(id) and release(id) (scenes/game.ts); the fight rules never see the device.
   Four move slots: the stance in use decides what each one throws (addStance), so changing stance never rebinds anything. The hands take turns (stances/turn.ts).
   Three finisher slots: the same in every stance, opts.fins says which finisher each one plays.
     key   default key                pad   default controller button (standard mapping, see ui/pad-map.ts)
     fin   which finisher slot        sys   not an attack
   On a controller a finisher is: hold the burst button, then press the button of the move slot with the same number */
// @ts-nocheck
import {REDUCED,store} from '../core/base.ts';
import {FIRST_MODE} from '../combat/modes.ts';
export const L=0,Rt=1;
export const ACTIONS=[
  {id:'straight',move:true,key:'KeyJ',pad:2},
  {id:'hook',    move:true,key:'KeyK',pad:3},
  {id:'upper',   move:true,key:'KeyI',pad:1},
  {id:'body',    move:true,key:'KeyL',pad:0},
  {id:'rage', fin:0,key:'Space'},
  {id:'rage2',fin:1,key:'KeyG'},
  {id:'rage3',fin:2,key:'KeyH'},
  {id:'guard',sys:true,guard:true,key:'KeyS',pad:4}, // block and parry, only used in a fight (target.guard)
  {id:'dodge',sys:true,dodge:true,key:'KeyA',pad:5}, // lean out of the way, only used in a fight (target.dodge)
  {id:'stance',sys:true,key:'KeyQ',pad:6} // go to the next stance
];
export const ACT=Object.fromEntries(ACTIONS.map(a=>[a.id,a]));
export const opts=Object.assign({sound:true,shake:!REDUCED,words:true,line:true,showPads:true,showUlt:true,pads:'auto',lang:'vi',stance:'boxing',aa:true,rumble:true,difficulty:FIRST_MODE},store.get('opts',{}));
if(!Array.isArray(opts.fins))opts.fins=REDUCED?['none','punch','kame']:['punch','kame','blaze'];
/* Saved bindings over the defaults. An action that is new to the player stays empty when its default is already used for something else */
export const merged=(name,def)=>{const old=store.get(name,{}),b=Object.assign(def(),old);for(const[id,v]of Object.entries(def()))if(!(id in old)&&Object.values(old).includes(v))b[id]=null;return b};
export const defaults=()=>Object.fromEntries(ACTIONS.map(a=>[a.id,a.key])),padDefaults=()=>({...Object.fromEntries(ACTIONS.filter(a=>a.pad!=null).map(a=>[a.id,a.pad])),burst:7});
export const binds=merged('binds',defaults),padBinds=merged('padBinds',padDefaults);
