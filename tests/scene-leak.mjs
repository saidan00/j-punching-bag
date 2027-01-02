/* Does switching between the two modes leak anything, and does the save keep the old settings: node tests/scene-leak.mjs [--mode test build folder] [--who=guardian]
   Snapshots the state before any switch, then 20 times goes to the duel, messes around and leaves midway. Every return must look exactly like the start */
import {serve,open,freeze} from './lib.mjs';
const WHO=process.argv.find(a=>a.startsWith('--who='))?.slice(6),ID=WHO&&WHO!=='wooden'?WHO:'duel',s=await serve(process.argv.slice(2).find(a=>!a.startsWith('--'))||'tests/.out/build');let bad=0;const say=(ok,n,x='')=>{if(!ok)bad=1;console.log((ok?'ok    ':'FAIL  ')+n+(ok?'':' '+x))};
function trips([stance,ID]){const QUICK=Object.keys(TG.FOES[ID==='duel'?'wooden':ID].attacks)[0]; // its first attack is a quick one
  const gl=TG.gl,live={};for(const k of['Texture','Buffer','Framebuffer','Renderbuffer','Program','Shader','VertexArray']){live[k]=0;const c=gl['create'+k].bind(gl),d=gl['delete'+k].bind(gl);gl['create'+k]=(...a)=>{live[k]++;return c(...a)};gl['delete'+k]=x=>{if(x)live[k]--;return d(x)}}
  const zero=()=>{for(const k of['a1','w1','a2','w2','bend','bv'])TG.bag[k]=[0,0];TG.bag.tw=TG.bag.twv=0},near=v=>JSON.parse(JSON.stringify(v,(k,x)=>typeof x==='number'?Math.abs(x)<2e-3?0:+x.toFixed(3):x));
  const snap=()=>{TT.step(150);zero();TG.game.time=100;TG.game.rot=0;TT.step(1);const{hits,best,last,time,rot,...g}=TG.game;
    return near({g,bag:{...TG.bag,pos:0,T:0,M:0,top:0},hands:TG.hands.map(h=>[h.phase,h.queue,h.smear,h.squash,h.pose.pos]),target:TG.target.id,scene:TG.scene.now.id,stage:TG.stage,fx:TG.FX.length,steps:TG.steps.length,on:TG.duel.on,guard:TG.duel.guard,gray:TG.duel.gray,lean:TG.duel.lean,trail:TG.duel.trail,side:TG.view.side,
      dfx:TG.duel.on?0:TG.duel.fx.length,fin:TG.fin.cur,cls:document.body.className,hud:document.querySelector('#duel').hidden,menu:document.querySelector('#menu').hidden,cam:TG.view.cam,roll:TG.view.roll,gl:live})};
  TT.reset();TT.idle();TG.pickStance(stance);TT.step(200);const ids=Object.keys(TG.STANCES[stance].moves),hit=i=>TG.act(ids[i%ids.length]);
  const visit=i=>{const go=()=>{let n=0;while(TG.scene.now.id!==ID&&n++<900){TG.du.duToggle(ID);TT.step()}};go();
    if(i%5!==4)TT.idle();TT.step(10+i*13);if(i%3===0)for(let j=0;j<8;j++){hit(j);TT.step(6)}if(i%4===1)TG.du.duGuard(true);if(i%4===2&&TG.target.dodge){TG.duel.seq=[{k:'grab',wind:.5}];TG.duel.bi=0;TG.du.duGo('atk');TG.du.duBeat();TT.step(20);TG.press('dodge');TT.step(3)}if(i%5===2){TG.du.duGo('stag');TG.duel.wait=9;TG.duel.phase=2;TG.duel.hp=.5;hit(0);TT.step(40);if(TG.duel.state==='finish'){TG.opts.fins[0]='none';TG.unleash(0)}}
    if(i%5===3){TG.duel.my=.1;TG.duel.press=-9;TG.du.duGo('atk');TG.duel.seq=[{k:QUICK,wind:.1}];TG.duel.bi=0;TG.du.duBeat();TT.step(40)}hit(i);TT.step(i%7);
    const state=TG.duel.state;let n=0;while(TG.scene.now.id===ID&&n++<2000){TG.du.duToggle(ID);TT.step()}TT.idle();return state};
  const no=TG.duel.parries;visit(1);const base=snap(),first=JSON.stringify(base),out=[];
  for(let i=0;i<20;i++){const state=visit(i),x=JSON.stringify(snap());if(x!==first){const y=JSON.parse(x),d=Object.keys(base).filter(k=>JSON.stringify(base[k])!==JSON.stringify(y[k]));out.push('run '+(i+1)+' ('+state+'): '+d.map(k=>k+' '+JSON.stringify(base[k])+' → '+JSON.stringify(y[k])).join('; ').slice(0,500))}}
  return{out,scene:base.scene,cls:base.cls};
}
const OLD={opts:{lang:'en',fin:'kame',stance:'weaving',shake:false},binds:{jab:'KeyP'},best:37};
await Promise.all([
  ...['boxing','weaving'].map(async st=>{const errors=[],g=await open(s.url,{w:240,h:140,errors});if(ID!=='duel')await g.p.evaluate(async id=>{await TG.draft(id)},ID);await freeze(g.p);if(ID!=='duel')await g.p.evaluate(id=>{TT.idle();TT.step(5);TG.du.duToggle(id);TT.idle()},ID);const r=await g.p.evaluate(trips,[st,ID]);await g.close();say(!r.out.length&&!errors.length&&r.scene==='training','20 switches, '+st,'\n  '+r.out.slice(0,4).join('\n  ')+JSON.stringify(errors.slice(0,3)))}),
  (async()=>{
    const errors=[],g=await open(s.url,{w:240,h:140,errors,opts:OLD.opts,init:`if(sessionStorage.bad){localStorage.setItem('punchbag.save','{broken');delete sessionStorage.bad}for(const[k,v]of Object.entries(${JSON.stringify({binds:OLD.binds,best:OLD.best})}))localStorage.getItem('punchbag.'+k)||localStorage.setItem('punchbag.'+k,JSON.stringify(v))`}),p=g.p;
    const read=()=>p.evaluate(()=>({lang:TG.opts.lang,fins:TG.opts.fins,stance:TG.opts.stance,shake:TG.opts.shake,best:TG.game.best,jab:TG.binds.straight,hook:TG.binds.hook,save:JSON.parse(localStorage.getItem('punchbag.save')),old:localStorage.getItem('punchbag.best')}));
    const a=await read();say(a.lang==='en'&&a.fins.join()==='kame,punch,blaze'&&a.stance==='weaving'&&a.shake===false&&a.best===37&&a.jab==='KeyP'&&a.hook==='KeyD'&&a.save?.v===4&&a.save.opts.difficulty==='overpressure'&&a.old==='37','old settings preserved',JSON.stringify(a));
    const again=async()=>{await p.reload();await p.waitForFunction(()=>document.querySelector('#load')===null&&window.TG,null,{timeout:30000,polling:100});return read()};
    await p.evaluate(()=>{TG.opts.lang='vi';TG.store.set('opts',TG.opts);TG.game.best=50;TG.store.set('best',50)});const b=await again();say(b.lang==='vi'&&b.best===50&&b.jab==='KeyP','changes remembered after reopening',JSON.stringify(b));
    await p.evaluate(()=>sessionStorage.bad=1);const c=await again();say(c.best===37&&c.lang==='en'&&c.save.v===4,'broken save is restored from the old keys',JSON.stringify(c));if(errors.length)say(false,'page error',JSON.stringify(errors));await g.close()})(),
]);
s.close();console.log(bad?'ERRORS FOUND':'all passed');process.exit(bad);
