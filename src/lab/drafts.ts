/* Bosses being built: their body can be looked at in the Test Lab, but they cannot fight, so they are not in src/bosses/catalog.ts and players never download them.
   The file must call addScene with the boss's key. Once it fights, move the line over to the catalog */
import {packed} from '../engine/packs.ts';
import {hurry} from '../engine/webgl.ts';
import {addScene} from '../scenes/scene.ts';
const LIST={swordsman:()=>import('../bosses/swordsman/swordsman.ts')};
for(const[id,load]of Object.entries(LIST)){const p=packed({id},load);addScene({id,ready(){hurry(p);return'duLoading'}})}
export const DRAFTS=Object.keys(LIST);
