/* Bots play the boss in the real game, pressing the real buttons: node tests/duel-play.mjs [--mode test build folder] [--who=guardian]
   src/combat/bots.test.ts checks the balance on the rules alone; this checks that the game around them (hands, boss, camera, finishers) lets the same play win or lose, and leaves nothing behind */
import {serve,open,freeze} from './lib.mjs';
const WHO=process.argv.find(a=>a.startsWith('--who='))?.slice(6)||'wooden',ID=WHO==='wooden'?'duel':WHO; // the scene of a boss is its key, except for boss 1
const s=await serve(process.argv.slice(2).find(a=>!a.startsWith('--'))||'tests/.out/build'),t0=Date.now();let bad=0;
const BOTS=[ // parry: how many seconds before contact [from, to]; read: also opens guards
  {name:'right answers, Boxing',seed:1,win:true,parry:[-.02,.10],dodge:true,read:true,stance:'boxing',fin:'kame'},
  {name:'right answers, Spirit Weaving',seed:2,win:true,parry:[-.02,.10],dodge:true,read:true,stance:'weaving',fin:'none'},
  {name:'right answers, uneven frames',seed:3,win:true,parry:[0,.08],dodge:true,read:true,stance:'knuckle',fin:'punch',jitter:true},
  {name:'guard mashed',seed:4,win:false,spam:'guard',stance:'boxing',hit:true},{name:'dodge mashed',seed:5,win:false,spam:'dodge',stance:'boxing',hit:true},
  {name:'punches mashed',seed:6,win:false,mash:true,stance:'boxing'},{name:'guard held, punches mashed',seed:7,win:false,hold:true,mash:true,stance:'boxing'}];
function play(c){
  let a=c.seed*2654435761|0;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},U=(x,y)=>x+R()*(y-x);
  TT.reset(c.seed);TT.idle();TG.pickStance(c.stance);TT.step(60);const D=TG.duel,G=TG.game,T={fast:{},heavy:{}},types={},seen={},count={};
  const moves=Object.entries(TG.stance.moves).map(([id,[k]])=>[id,TG.KINDS[k].type||'fast']),pick=t=>{if(t==='heavy'&&!c.mash&&TG.duel.s.st<10&&TG.duel.state!=='stag')t='fast';const l=moves.filter(m=>m[1]===t);return l[R()*l.length|0][0]};
  TG.opts.fins[0]=c.fin||'none';TG.du.duToggle(c.id);TT.idle();let key='',plan=null,rel=-1,time=0,was='',gray=0;const A=TG.FOES[c.who].attacks;
  while(time<400&&D.state!=='finish'&&D.state!=='lose'){
    const d=c.jitter?U(6,36):1000/60;time+=d/1000;TT.step(1,d);gray=Math.max(gray,D.gray);if(D.state!==was){was=D.state;seen[was]=(seen[was]||0)+1}
    if(rel>=0&&rel--===0)TG.release('guard');
    if(c.spam&&R()<.12){TG.press(c.spam);rel=2}if(c.hold&&!D.guard)TG.press('guard');
    if(D.state==='atk'&&D.told&&c.parry){const b=D.seq[D.bi],k=D.n+':'+D.made+':'+D.bi;if(k!==key){key=k;types[b.k]=(types[b.k]||0)+1;plan={id:A[b.k].type==='dodge'?'dodge':'guard',at:U(...c.parry)}}
      if(plan&&(b.wind+A[b.k].strike-D.bt)/1.1<=Math.max(.01,plan.at)){TG.press(plan.id);if(plan.id==='guard')rel=4;plan=null}}
    if(c.mash){if(R()<.13)TG.press(pick(R()<.5?'fast':'heavy'))}
    else if(D.state==='open'||D.state==='stag'){if((c.read||c.hit)&&R()<.13)TG.press(pick('heavy'))}
    else if(c.read&&D.state==='guard'&&D.s.t>(TG.FOES[c.who].guard.deflect||0)&&R()<.1)TG.press(pick('heavy'));
  }
  const r={state:D.state,time:Math.round(time),my:Math.round(D.my),parries:D.parries,slips:D.slips,types,seen,gray:+gray.toFixed(2)};TG.release('guard');
  if(D.state==='finish'){TT.step(60);TG.unleash(0);let n=0;while(G.busy&&n++<2500)TT.step();r.round=D.round}
  TT.step(120);r.slow=G.slow;let n=0;while(D.on&&n++<2000){TG.du.duToggle(c.id);TT.step()}TT.idle();TT.step(60);r.left=[D.gray,D.lean,TG.view.side,G.slow,TG.hands.map(h=>h.phase).join()].join();return r;
}
// Each page always plays the same bots in the same order: a fight depends on the ones played before it on that page
await Promise.all([0,1].map(async lane=>{const q=BOTS.filter((_,i)=>i%2===lane),errors=[],g=await open(s.url,{w:200,h:120,errors});if(ID!=='duel')await g.p.evaluate(async id=>{await TG.draft(id)},ID);await freeze(g.p);if(ID!=='duel')await g.p.evaluate(id=>{TT.idle();TT.step(5);TG.du.duToggle(id);TT.idle()},ID);
  for(let c;c=q.shift();){const r=await g.p.evaluate(play,{...c,who:WHO,id:ID}),ok=(r.state==='finish')===c.win&&r.left==='0,0,0,1,idle,idle'&&(!c.win||r.round===1&&r.seen.guard>=1&&(WHO!=='wooden'||r.seen.guard<=2)&&r.types.grab>=1&&r.gray>.5);if(!ok)bad=1;console.log((ok?'ok    ':'FAIL  ')+c.name.padEnd(30)+JSON.stringify(r))}
  if(errors.length){bad=1;console.log('ERROR',errors.slice(0,4))}await g.close()}));
s.close();console.log(bad?'ERRORS FOUND':'all passed',((Date.now()-t0)/1000).toFixed(0)+' s');process.exit(bad);
