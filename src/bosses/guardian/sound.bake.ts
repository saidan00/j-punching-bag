// Sounds of the Guardian: bronze, and the drum it carries as a shield. Pure code, also runs in the worker: imports only from *.bake.ts files (or core/math.ts)
import {rnd} from '../../core/num.bake.ts';
import {KIT_SR,boom,decay,filt,finish,mixIn,noiseArr} from '../../engine/sound.bake.ts';
export const GUARD_LEN={bell:.9,gong:1.5,gongopen:1.6,gongburst:2.0,clank:.5,skin:.45,edge:.14,gongsplit:2.4,gongshut:1.0,thunderboom:2.3,thud:.8};
export type GuardSound=keyof typeof GUARD_LEN;
export function guardSound(k:GuardSound){
  const S=KIT_SR,n=GUARD_LEN[k]*S|0,o=new Float32Array(n),N=()=>noiseArr(n);
  // thick bronze: its partials do not fit together, and two nearly equal ones beat against each other
  const bronze=(f0:number,g:number,long:number,at=0)=>{const a=at*S|0;for(const[r,v,t]of[[1,1,1],[1.51,.55,.72],[2.03,.80,.55],[2.74,.60,.38],[3.62,.42,.24],[4.85,.30,.14],[6.3,.20,.08]]as const)for(const d of[.997,1.003]){const w=2*Math.PI*f0*r*d/S,p=rnd(0,6);for(let i=a;i<n;i++){const u=i-a;o[i]!+=g*v*.5*Math.sin(w*u+p)*Math.exp(-u/(t*long*S))*Math.min(1,u/14)}}};
  if(k==='bell'){bronze(233,.8,.26);mixIn(o,decay(filt(N(),'band',1500,1),.012),1.3);mixIn(o,boom(n,150,70,.02,.06),1);return finish(o,1.5)}
  if(k==='gong'){bronze(131,.9,.42);mixIn(o,boom(n,138,58,.05,.42),2.6);mixIn(o,decay(filt(N(),'low',900,.8),.03),1.8);return finish(o,1.9)}
  if(k==='gongopen'){bronze(131,.7,.5);bronze(349,.45,.3,.02);mixIn(o,boom(n,170,46,.07,.5),2.8);mixIn(o,decay(filt(N(),'band',2100,.8,500,.3),.14),1.7);return finish(o,2.1)}
  if(k==='gongburst'){bronze(110,.8,.6);mixIn(o,decay(N(),.010),2.6);mixIn(o,boom(n,180,32,.09,.6),3);for(let j=0;j<12;j++){const at=.06+.9*Math.pow(j/12,1.3)+rnd(0,.03);bronze(rnd(420,1150),.34*Math.exp(-at*2.4),.10,at)}mixIn(o,decay(filt(N(),'low',4200,.8,240,.8),.24),2);return finish(o,2.2,1)}
  // thunder: a crack that tears, then a low rumble that comes in waves
  const thunder=(g:number,at:number)=>{const a=at*S|0,c=filt(N(),'band',2600,.7,500,.3),l=filt(N(),'low',210,.9,80,1.4);for(let i=a;i<n;i++){const t=(i-a)/S;o[i]!+=g*(1.5*c[i-a]!*Math.exp(-t/.07)*(Math.sin(t*410+5*Math.sin(t*67))>-.2?1:.25)+3.2*l[i-a]!*Math.min(1,t/.05)*Math.exp(-t/.55)*(.7+.3*Math.sin(t*13+2*Math.sin(t*5))))}};
  if(k==='gongsplit'){bronze(104,.8,.5);bronze(147,.5,.35,.03);mixIn(o,decay(N(),.012),2.6);mixIn(o,boom(n,190,30,.10,.7),3);thunder(1,.05);for(let j=0;j<8;j++){const at=.10+.5*Math.pow(j/8,1.2)+rnd(0,.03);bronze(rnd(380,900),.26*Math.exp(-at*2.4),.10,at)}return finish(o,2.4,1)}
  if(k==='gongshut'){bronze(165,.8,.26);bronze(412,.4,.12);mixIn(o,boom(n,170,64,.035,.16),2.6);mixIn(o,decay(filt(N(),'band',1900,.9),.014),2);return finish(o,2)}
  if(k==='thunderboom'){bronze(98,.45,.5);mixIn(o,boom(n,120,28,.12,.7),2.6);thunder(1.2,0);return finish(o,2.2,1)}
  if(k==='thud'){ // the player thrown to the ground: back, hips, then the bounce (when the view bounces, throw.ts) and an arm after it. Flesh and cloth on wet stone, so short, dull and without any ring. Not a name that gets the long echo (duPlay), it happens right at the ear
    const shaped=(x:Float32Array,f:(t:number)=>number)=>{for(let i=0;i<n;i++)x[i]!*=f(i/S);return x};
    for(const[at,g,f]of[[0,1,165],[.045,.55,128],[.175,.50,142],[.235,.22,190],[.350,.20,150]]as const){
      mixIn(o,boom(n,f,f*.40,.020,.060),2.3*g,at);mixIn(o,decay(filt(N(),'low',900,.7,170,.07),.030),4.2*g,at);mixIn(o,decay(filt(N(),'band',1250,.8),.010),1.5*g,at)}
    mixIn(o,decay(filt(N(),'high',2800,.7),.045),.16,.004); // a splash of rain water
    mixIn(o,shaped(filt(N(),'band',760,.9,330,.45),t=>Math.min(1,t/.05)*Math.exp(-t/.16)*(.55+.45*Math.sin(t*88+3*Math.sin(t*31)))),.85,.20); // slides a little
    let a=0;const v=new Float32Array(n);for(let i=0;i<n;i++){const t=i/S;a+=(150-175*Math.min(t,.30))/S;v[i]=((a%1)*2-1)*.55+(Math.random()*2-1)*.5} // the air knocked out of the chest: half voice, half breath
    const out=(t:number)=>Math.min(1,t/.018)*Math.exp(-Math.max(0,t-.04)/.075);mixIn(o,shaped(filt(v,'band',560,3.2,400,.25),out),.80,.030);mixIn(o,shaped(filt(v,'band',1020,4.5,820,.25),out),.38,.030);
    return finish(o,1.9)}
  if(k==='clank'){bronze(410,.5,.10);bronze(587,.35,.07,.07);const c=filt(N(),'band',620,2.2,1100,.3);for(let i=0;i<n;i++)c[i]!*=Math.sin(Math.PI*Math.min(1,i/S/.34));mixIn(o,c,1.2);return finish(o,1.3)}
  if(k==='skin'){mixIn(o,boom(n,190,92,.028,.13),2.4);mixIn(o,decay(filt(N(),'low',1700,.8),.012),1.5);bronze(262,.10,.16);return finish(o,1.6)}
  bronze(880,.5,.035);mixIn(o,decay(filt(N(),'band',3100,1.4),.007),1.5);return finish(o,1.3); // edge: a stick on the rim of the drum
}
