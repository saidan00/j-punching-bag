/* ───── The account ─────
   The account part of the profile screen (ui/profile.ts), and the moments to sync. Everything that talks to the network is in cloud/cloud.ts, a package of its own: a guest never loads it.
   Syncing happens in the menus only, never in a fight or in training, and nobody ever waits for it. Not offered where signing in cannot work: the page opened from disk, or without https */
import {$,store} from '../core/base.ts';
import {applyLang,tr} from '../core/lang.ts';
import {binds as keys,merged,opts as saved,defaults,padBinds as pads,padDefaults} from './actions.ts';
import {boot} from '../engine/bake.ts';
import {hurry,isReady} from '../engine/webgl.ts';
import {STANCES,pickStance} from '../stances/stance.ts';
import {game as shared} from '../scenes/game.ts';
import {home} from '../scenes/home.ts';
import {match} from '../scenes/match.ts';
import {readProgress} from '../bosses/progress.ts';
import {syncMode,syncSound,toast} from './input.ts';
import {profile} from './profile.ts';
import type {CloudApi,Env,Outcome,Session} from '../cloud/cloud.ts';
const opts=saved as Record<string,unknown>,game=shared as unknown as {best:number};
const can=/^https?:$/.test(location.protocol)&&isSecureContext&&!!crypto.subtle,page=location.origin+location.pathname.replace(/index\.html$/,'');
const session=()=>store.get<Session|null>('session',null),linked=()=>!!store.read().link;
let state:Outcome|'busy'|null=null,due=false,last=0,fails=0,timer=0,api:Promise<CloudApi>|null=null;

/* ── What came from another device goes on the screen ── */
function show(){
  const d=store.read(),now=d.opts??{};Object.assign(opts,now);match.progress=readProgress(d.progress);game.best=Math.max(game.best,d.best??0);
  Object.assign(keys,merged('binds',defaults));Object.assign(pads,merged('padBinds',padDefaults));
  for(const[id,k]of[['#optShake','shake'],['#optWords','words'],['#optLine','line']] as const)($(id) as HTMLInputElement).checked=!!opts[k];syncSound();syncMode();
  const s=(STANCES as Record<string,{id:string}|undefined>)[opts.stance as string];if(s){if(isReady(s))pickStance(s.id);else hurry(s)} // not loaded yet: loop.ts takes it as soon as it is
  applyLang(); // also redraws the keys, the finishers and the menu that is open
}
const env:Env={
  fetch:(...a)=>fetch(...a),now:Date.now,id:()=>crypto.randomUUID().slice(0,8),
  get:k=>store.get<unknown>(k,null),set:(k,v)=>{if(v===null)store.del(k);else store.set(k,v)},
  read:()=>store.read(),write:d=>{store.write(d)},
  free:()=>home.on&&!document.querySelector('dialog[open]'),changed:show,reload(){store.closed=true;location.reload()},
  lock:fn=>navigator.locks?navigator.locks.request('punchbag-cloud',fn) as ReturnType<typeof fn>:fn(),
};
const cloud=()=>api??=import('../cloud/cloud.ts').then(m=>m.createCloud(env),e=>{api=null;throw e});

/* ── When to sync ── */
function soon(ms:number){clearTimeout(timer);if(can&&session())timer=window.setTimeout(go,ms)}
async function go(){
  if(!home.on||state==='busy')return; // coming back to the menu asks again
  if(!env.free()){soon(2000);return}
  due=false;await run(c=>c.sync());
}
async function run(fn:(c:CloudApi)=>Promise<Outcome>):Promise<Outcome>{
  state='busy';draw();let out:Outcome='wait';try{out=await fn(await cloud())}catch(e){console.warn('cloud save',e)} // also when the package itself could not be loaded
  state=out;if(out==='ok'){last=Date.now();fails=0;if(due)soon(3000)}else if(out==='later'){due=true;soon(5000)}else if(out==='wait'){due=true;soon(Math.min(600,30*2**fails++)*1000)}
  draw();return out;
}
store.onset=()=>{if(session()){due=true;if(state!=='busy')soon(3000)}};
{const on=home.show;home.show=x=>{on(x);if(x&&due)soon(800)}}
addEventListener('online',()=>soon(1000));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(due||Date.now()-last>3e5))soon(1000)});

/* ── On the profile screen ── */
const box=$('#acct'),into=$<HTMLButtonElement>('#acctIn'),out=$<HTMLButtonElement>('#acctOut'),del=$<HTMLButtonElement>('#acctDel'),sure=$<HTMLDialogElement>('#goneDlg'),yes=$<HTMLButtonElement>('#goneYes');
function draw(){
  const s=session(),again=!s&&linked();box.hidden=!can;($('#acctPriv') as HTMLAnchorElement).href='privacy.html#'+opts.lang;del.hidden=!s;$('#acctWho').textContent=s?s.email:tr('acct');
  $('#acctNote').textContent=tr(s?state==='busy'||state===null?'acBusy':state==='ok'&&!due?'acOk':state==='old'?'acOld':state==='wait'?'acWait':'acDue':again?'acAgain':'acNote');
  into.hidden=!!s;into.textContent=tr(again?'acBack':'acIn');out.hidden=!s&&!again;
}
into.onclick=async()=>{into.disabled=true;try{location.href=await(await cloud()).start(page)}catch{toast(tr('acNo'));into.disabled=false}};
out.onclick=async()=>{out.disabled=true;clearTimeout(timer);store.set('best',game.best);try{await(await cloud()).leave()}catch{toast(tr('acNo'));out.disabled=false}};
addEventListener('pageshow',e=>{if(e.persisted)into.disabled=false}); // back from Google without signing in
profile.account=draw;
del.onclick=()=>{yes.disabled=false;sure.showModal()};$('#goneNo').onclick=()=>sure.close();
yes.onclick=async()=>{
  yes.disabled=true;clearTimeout(timer);let r:Outcome='wait';try{r=await(await cloud()).erase()}catch(e){console.warn('cloud save',e)}
  if(r==='guest')due=false;state=r==='guest'?null:r;sure.close();draw();toast(tr(r==='guest'?'acGone':'acGoneNo'),4000);if(r!=='guest')soon(3000);into.focus({preventScroll:true});
};

/* ── Once the game has started ── */
const h=new URLSearchParams(location.hash.slice(1)),token=h.get('id_token'),no=h.get('error'); // what Google wrote behind the #
if(token||no)history.replaceState(null,'',location.pathname+location.search); // not for the history of the browser, and a reload must not use it again
async function begin(){
  if(boot.on){setTimeout(begin,200);return}
  if(no)toast(tr(no==='access_denied'?'acOff':'acNo'),4000);
  if(can&&token){const r=await run(c=>c.finish(token,h.get('state'))),s=session();toast(s?tr(r==='ok'?'acHello':'acLater'):tr('acNo'),4000)}
  else soon(1500);
}
if(token||no||session())begin();
