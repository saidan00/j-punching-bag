// Redraws the arena: node docs/bosses/swordsman/source/arena.mjs [folder for a draft] (needs Chrome). Writes arena.webp, arena-phase-2.webp, and only into a draft folder arena-tells.webp, the three flashes before both pictures
import {writeFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {resolve} from 'node:path';import {build} from 'vite';import {chromium} from 'playwright-core';
const here=fileURLToPath(new URL('.',import.meta.url)),[,,dir]=process.argv,to=dir?resolve(dir):here+'..';
const js=[await build({configFile:false,root:here,logLevel:'error',build:{write:false,minify:false,lib:{entry:here+'arena.ts',formats:['iife'],name:'B'}}})].flat()[0].output[0].code;
const b=await chromium.launch({channel:'chrome',headless:true,args:['--force_high_performance_gpu']}),p=await b.newPage();p.on('pageerror',e=>{throw e});await p.setContent('<body></body>');await p.addScriptTag({content:js});
const save=(name,s)=>writeFileSync(to+'/'+name+'.webp',Buffer.from(s.split(',')[1],'base64'));
for(const two of[false,true])save('arena'+(two?'-phase-2':''),await p.evaluate(two=>B.view(two).toDataURL('image/webp',.88),two));
if(dir)save('arena-tells',await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');for(const r of[0,1])for(const i of[0,1,2])g.drawImage(B.view(!!r,i+1),660,0,960,810,i*640,r*540,640,540);return c.toDataURL('image/webp',.88)}));
await b.close();process.exit()
