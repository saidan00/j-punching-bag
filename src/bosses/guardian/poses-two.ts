/* ───── The Guardian's poses, phase 2 ─────
   Both arms strike now and take turns, so an attack is written for its left arm (R, on the right of the screen) and mirrored for the other.
   From the approved sheet moves-phase-2, docs/bosses/guardian/source/moves.ts; in a strike the body only steps closer. Every wind-up has a version for narrow screens: the halves are wide, and the fist that flashes has to stay in the picture, beside the face and never over it */
import {REST2,narrow} from './body.ts';
import type {Side} from '../../combat/events.ts';
import type {Pose} from './body.ts';
import type {Still} from './poses.ts';
const across=(v:number[])=>[-v[0]!,v[1]!,v[2]!];
const mirror=({L,R,...p}:Pose):Pose=>({...p,...p.root&&{root:across(p.root)},...p.turn&&{turn:[-p.turn[0]!,p.turn[1]!,-p.turn[2]!]},...p.head&&{head:[p.head[0]!,-p.head[1]!]},...R&&{L:across(R)},...L&&{R:across(L)}}); // a pose that leaves out a fist still leaves it out: the one that strikes follows its own path
const facing=(p:Pose,s:Side)=>s>0?p:mirror(p);
const both=(v:number[])=>({L:across(v),R:v});
/** Both halves beside the body, slow and heavy. t: seconds */
export function idle2(t:number):Pose{
  const s=Math.sin(t*.9),b=Math.sin(t*2.2)*.016,g=narrow()?[.45,.02,.50]:REST2.R!;
  return{root:[s*.05,b,0],turn:[s*.07,.05+b*.7,-s*.02],head:[.04,-s*.07],L:[-g[0]!,g[1]!+b,g[2]!],R:[g[0]!,g[1]!-b,g[2]!]}}
const WIND:Record<string,Pose>={
  punch:{root:[.03,-.03,-.10],turn:[.32,0,.04],head:[.04,-.28],L:[-.70,.02,.50],R:[.98,.34,.28]}, // one fist goes back
  hammer:{root:[0,.02,-.14],turn:[.14,-.12,0],head:[-.02,-.12],L:[-.68,0,.50],R:[.86,1.00,.20]}, // one fist above the shoulder
  twin:{root:[0,0,-.18],turn:[0,-.10,0],head:[-.02,0],...both([.86,1.00,.16])}, // both beside the head, the eyes stay free
  grab:{root:[0,.02,-.12],turn:[0,-.06,0],head:[-.02,0],...both([.98,.50,.40]),open:true}, // the halves turn outward
},CLOSE:Record<string,Pose>={
  punch:{turn:[.22,0,.04],L:[-.46,-.06,.48],R:[.68,.42,.18]},hammer:{L:[-.46,-.06,.48],R:[.62,1.02,.16]},twin:both([.62,1.02,.14]),grab:both([.66,.64,.34]),
},SWING:Record<string,Pose>={
  punch:{root:[0,-.10,.85],turn:[-.40,.16,0],head:[-.08,.34],L:[-.80,.02,.30]},
  hammer:{root:[0,-.14,.85],turn:[-.18,.30,0],head:[-.24,.14],L:[-.78,0,.34]},
  twin:{root:[0,-.14,.85],turn:[0,.32,0],head:[-.24,0]},
  grab:{root:[0,-.10,.80],turn:[0,.16,0],head:[-.14,0],open:true},
};
export const windUp2=(k:string,s:Side):Pose=>facing(narrow()?{...WIND[k],...CLOSE[k]}:WIND[k]??{},s);
export const swing2=(k:string,s:Side):Pose=>facing(SWING[k]??{},s);
/** After a perfect dodge it falls forward through the empty spot. lean: which way the player went */
export const slipped2=(grab:boolean,lean:number):Pose=>({root:[0,grab?-.18:-.12,grab?.45:.28],turn:[lean*.16,grab?.42:.30,0],head:[grab?.32:.24,0],...both(grab?[.66,-.06,.66]:[.78,-.06,.50]),open:grab});
const out=(wide:number[],tight:number[])=>both(narrow()?tight:wide);
/** Functions, because the screen can be turned during a fight */
export const HELD2:Record<Still,()=>Pose>={
  open:()=>({root:[0,-.05,.06],turn:[.04,.16,0],head:[.14,0],...out([.82,-.16,.40],[.66,-.16,.40])}), // combo over, chest open
  shield:()=>({root:[0,-.06,-.10],turn:[0,.10,0],head:[.06,0],L:[-.175,.16,.63],R:[.175,.16,.63],shut:true}), // the fists punch together and the halves slam shut. With these numbers the two edges meet
  opened:()=>({root:[0,-.02,-.18],turn:[.06,-.14,.04],head:[-.12,-.10],...out([.98,.30,.36],[.72,.34,.34])}), // the arms fly apart
  broken:()=>({root:[0,-.24,.06],turn:[.04,.36,.06],head:[.46,.12],...out([.92,-.44,.32],[.72,-.44,.32])}),
  beaten:()=>({root:[0,-.22,.02],turn:[0,.28,.05],head:[.42,.10],...out([.90,-.44,.28],[.72,-.44,.28])}),
  lost:()=>({root:[0,.03,.16],turn:[0,-.06,0],head:[-.10,0],...out([.80,-.10,.40],[.60,-.10,.40])}),
  stand:()=>({turn:[0,0,0],head:[.20,0],...both([.84,-.10,.38])}), // while a finisher plays
  charge:()=>({root:[0,-.16,-.10],turn:[0,.34,0],head:[.34,0]}), // never seen, it still has the shield then
  roar:()=>({root:[0,0,-.10],turn:[0,-.10,0],head:[-.10,0],...out([.98,.22,.36],[.72,.22,.36])}), // the halves land on its arms
};
