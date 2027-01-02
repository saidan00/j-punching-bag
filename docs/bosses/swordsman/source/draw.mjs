// Redraws the pictures: node docs/bosses/swordsman/source/draw.mjs [name|moves|all] [folder for a draft] (needs Chrome). Names joined by commas draw only those; moves: every move but the checked cut. The names are in ALL below
import {readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {resolve} from 'node:path';import {build} from 'vite';import {chromium} from 'playwright-core';
const here=fileURLToPath(new URL('.',import.meta.url)),read=f=>readFileSync(here+f,'utf8'),[,,only='all',dir]=process.argv,to=dir?resolve(dir):here+'..',MOVES=['cross-cut','return-cut','thrust','chop','draw-cut','grab','empty-hand','dropped-sword','aftershock','heavy-aftershock','guard','phase-2','pierce','x-cut','x-cut-phase-2','blazing-cleave','blazing-cleave-phase-2','blazing-cleave-phase-2-rise','blazing-cleave-phase-2-rise-right','blazing-cleave-phase-2-rise-back','blazing-cleave-phase-2-rise-left','sword-launch','sword-launch-fall'],ALL=['blueprint','blueprint-phase-2','checked-cut',...MOVES],want=only==='all'?ALL:only==='moves'?MOVES:only.split(',');
if(want.some(n=>!ALL.includes(n))){console.log('FAIL no such picture: '+only+'. Known: '+ALL.join(', '));process.exit(1)}
const page=async f=>{const js=[await build({configFile:false,root:here,logLevel:'error',build:{write:false,minify:false,lib:{entry:here+f+'.ts',formats:['iife'],name:'B'}}})].flat()[0].output[0].code.replace(/<\/script/g,'<\\/script');return read(f+'.html').replace('/*SCRIPT*/',()=>js)};
const b=await chromium.launch({channel:'chrome',headless:true,args:['--force_high_performance_gpu']});
async function shoot(name,html,width,height,scale,select,quality=.9){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:scale});p.on('pageerror',e=>{throw e});await p.setContent(html);if(select==='#bp')await p.waitForFunction(()=>document.body.dataset.ready,null,{timeout:60000});
  const png=(await p.locator(select).screenshot()).toString('base64');
  const webp=await p.evaluate(async([s,q])=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',q)},[png,quality]);
  writeFileSync(to+'/'+name,Buffer.from(webp.split(',')[1],'base64'));await p.close();
}
if(want.some(n=>n.startsWith('blueprint'))){const html=await page('blueprint');
  if(want.includes('blueprint'))await shoot('blueprint.webp',html,2400,1980,1,'#bp');
  if(want.includes('blueprint-phase-2'))await shoot('blueprint-phase-2.webp',html.replace('<div id="bp">','<body data-phase="2"><div id="bp">').replace('BOSS 3 BLUEPRINT','BOSS 3 BLUEPRINT, PHASE 2'),2400,1980,1,'#bp')}
if(want.includes('checked-cut'))await shoot('checked-cut.webp',await page('checked-cut'),2400,1560,1,'#bp',.75);
const moves=want.filter(n=>MOVES.includes(n));if(moves.length){const html=await page('moves');for(const n of moves)await shoot(n+'.webp',html.replace('<div id="bp">',`<body data-sheet="${n}"><div id="bp">`),2400,1560,1,'#bp',.75)}
await b.close();process.exit();
