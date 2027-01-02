/* ───── A boss fight: its state ─────
   Everything in this folder serves every boss; who stands there is duel.who (Fighter in types.ts).
   lean: how far the player leans out of the way, negative is left. trail: the same a moment later, the hands swing behind by the difference. gray, grayTo, grayK: how colorless the scene is, where that is heading and how fast. slips: yellow attacks dodged since the page opened
   duel.s is the rules' state (src/combat/rules.ts), only commit() in fight.ts may replace it. duel.hp, duel.state... read straight from it; assigning to them throws.
   The rest belongs to the visuals: camera springs, sparks, core color. Lose all of it and the fight still follows the rules */
import {createDuel} from '../../../combat/rules.ts';
import type {DuelState} from '../../../combat/rules.ts';
import type {Duel} from './types.ts';
export const DU_TELL={fast:[.16,.52,1],heavy:[1,.10,.05],dodge:[1,.80,.06]}; // color of the tell and the fist during wind-up: quick attack blue, heavy attack red, dodge-only yellow
export const SLIDE=1.05; // how far a dodge carries the player, in scene units: enough for a fist to pass beside the face
export const DU_AT=[.15,-.03,2.66]; // where its fist touches the player's hand (x times the side)
export const duel={id:'duel',on:false,s:createDuel(),rate:1,raw:0,from:null,
  hot:[1,1,1],core:1,white:0,crack:0,fist:[0,0],glow:[DU_TELL.fast,DU_TELL.fast],lean:0,leanTo:0,leanT:0,trail:0,tipT:0,gray:0,grayTo:0,grayK:0,slips:0,slow:0,cz:0,czTo:0,cr:0,lines:0,fx:[]} as unknown as Duel;
for(const k of Object.keys(duel.s))Object.defineProperty(duel,k==='status'?'state':k,{get:()=>duel.s[k as keyof DuelState],configurable:true});
