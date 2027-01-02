/* ───── The Guardian's music: nearly only drums ─────
   How a song is written: Song in ../shared/duel/types.ts, its layers: ../shared/duel/sound.ts */
import type {Song} from '../shared/duel/types.ts';
/** Phase 1: slow and heavy, where boss 1 is quick */
export const SONG:Song={bpm:104,vol:.15,bass:[1,1,.891,1],drums:{
  low:{gain:1.1,on:['x.......x.......','x.......x.x.....','x..x....x.x.....','x..x..x.x.x.x...']},
  'guardiansnd:skin':{gain:.80,on:['....x.......x...','....x..x....x.x.','..x.x..x..x.x.x.','x.xxx.xxx.xxx.xx']},
  'guardiansnd:edge':{gain:.26,on:['................','x...x...x...x...','x.x.x.x.x.x.x.x.','x.xxx.xxx.xxx.xx']},
  'guardiansnd:gong':{gain:.30,note:true,on:['................','................','x...............','x...............']}}};
/** Phase 2: a march, every beat is struck. One beat at this tempo is exactly the time between two quick hits of its strings (the combo `drum` in src/combat/foes.ts, first round): change one, change the other.
    Phase 2 always plays layer 2 or 3 */
export const SONG2:Song={bpm:132,vol:.15,bass:[1,1,.891,1.189],drums:{
  low:{gain:1.1,on:['x...x...x...x...','x...x...x...x...','x...x...x...x...','x...x...x...x.x.']},
  'guardiansnd:skin':{gain:.78,on:['....x.......x...','..x...x...x...x.','..x..xx...x..xx.','x.xxx.xxx.xxxxxx']},
  'guardiansnd:edge':{gain:.24,on:['................','................','x.x.x.x.x.x.x.x.','xxxxxxxxxxxxxxxx']},
  'guardiansnd:gong':{gain:.28,note:true,on:['................','................','x...............','x.......x.......']},
  bass:{gain:.40,note:true,on:['................','................','x.....x.x.......','x..x..x.x..x..x.']}}};
