// The arena of the Fire Swordsman as the player sees it in a fight: a field of reeds at dusk, burned down in phase 2. Drawn by arena.mjs. Eye at 0,0,5, floor at FL. Canvas 2D, the same picture every time
import {figure,flare,plate,TELL} from './figure.ts';import {STAND} from './poses.ts';
type G=CanvasRenderingContext2D;type V=number[];
const W=1920,H=1080,HZ=540,K=H/2/.368,FL=-3.05;
const dice=(a:number)=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a:number,b:number,v:number)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},lp=(a:V,b:V,t:number)=>a.map((v,i)=>v+(b[i]!-v)*t),hex=(h:string):V=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=(c:V,a=1)=>`rgba(${c.slice(0,3).map(v=>Math.round(cl(v,0,255)))},${a})`;
const N=256,GRID=(()=>{const r=dice(3);return Float32Array.from({length:N*N},r)})();
const ns=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(a:number,b:number)=>GRID[((j+b)&255)*N+((i+a)&255)]!;return(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v};
const fbm=(x:number,y:number,o=5)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*ns(x,y);t+=a;a*=.5;const X=x*1.6-y*1.2;y=x*1.2+y*1.6+7;x=X+3}return s/t};
const at=(x:number,y:number,z:number):V=>{const d=5-z;return[W/2+K*x/d,HZ-K*y/d,K/d]};
const sheet=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/** Every pixel, at half size. a: across, u: up, both per unit of distance */
const field=(g:G,f:(a:number,u:number)=>V,y0=0,y1=H)=>{const w=W/2,h=Math.ceil((y1-y0)/2),c=sheet(w,h),q=c.getContext('2d')!,d=q.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=f((x*2+1-W/2)/K,(HZ-y0-y*2-1)/K),i=(y*w+x)*4,n=(ns(x*7.3+.5,y*7.7+.5)-.5)*2;d.data[i]=v[0]!+n;d.data[i+1]=v[1]!+n;d.data[i+2]=v[2]!+n;d.data[i+3]=255*(v[3]??1)}q.putImageData(d,0,0);g.imageSmoothingQuality='high';g.drawImage(c,0,y0,W,h*2)};
const grad=(stops:[number,string][])=>{const s=stops.map(([p,c])=>[p,hex(c)]as[number,V]);return(t:number)=>{for(let i=1;i<s.length;i++)if(t<=s[i]![0])return lp(s[i-1]![1],s[i]![1],cl((t-s[i-1]![0])/(s[i]![0]-s[i-1]![0])));return s[s.length-1]![1]}};
const soft=(g:G,x:number,y:number,rx:number,ry:number,c:V,a:number)=>{g.save();g.translate(x,y);g.scale(rx,ry);const f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,rgb(c,a));f.addColorStop(.4,rgb(c,a*.5));f.addColorStop(1,rgb(c,0));g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()};
const ridge=(g:G,seed:number,base:number,h:number,f:number,c:V,c2:V,sharp=1)=>{const l=g.createLinearGradient(0,HZ-h-base,0,HZ+30);l.addColorStop(0,rgb(c));l.addColorStop(1,rgb(c2));g.fillStyle=l;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=3){const n=fbm(seed+x*f,seed*1.7,6);g.lineTo(x,HZ-base-h*Math.pow(n,sharp)*1.5+h*.35)}g.lineTo(W,H);g.fill()};
/** Storm of phase 2: the light crawls inside the clouds and swells slowly. Never a bolt, never a flash: only the three tells may flash */
const storm=(a:number,u:number,deep:V,pale:V,vein:number,low:V,seed=0)=>{const k=.62/(Math.max(u,0)+.16),x=a*k*2.1+seed,y=k*1.5+seed*.7,w=fbm(x*.8+4,y*.8,3),n=fbm(x+w*1.6,y+w*1.2,6),e=Math.exp(-((a+.34)**2*5+(u-.24)**2*16))+.7*Math.exp(-((a-.47)**2*9+(u-.17)**2*30));
  let c=lp(deep,pale,ss(.34,.80,n)*(.45+.75*e));const v=Math.abs(fbm(x*1.5+w*2.4+11,y*1.5+2,4)-.5),m=ss(.42,.72,n+.16*e)*(.10+.95*e)*vein*(1-.75*Math.exp(-((a-.16)**2*22+(u-.12)**2*30)));c=c.map((q,i)=>q+m*([120,84,232][i]!*Math.exp(-v*24)*.62+[214,196,255][i]!*ss(.020,0,v)*.30));return lp(c,low,Math.exp(-Math.max(u,0)*13)*.85)};
const haze=(g:G,y0:number,y1:number,c:V,a:number)=>{const f=g.createLinearGradient(0,y0,0,y1);f.addColorStop(0,rgb(c,0));f.addColorStop(.35,rgb(c,a));f.addColorStop(1,rgb(c,0));g.fillStyle=f;g.fillRect(0,y0,W,y1-y0)};
const smokes=(g:G,l:V[],c:V,A:number)=>field(g,(a,u)=>{let s=0;const X=W/2+a*K,Y=HZ-u*K;for(const[x,h,w,b=6]of l as[number,number,number,number?][]){const q=(HZ+b-Y)/h;if(q<0||q>1)continue;const cx=x+w*3*q*q+(fbm(q*3+x,x,3)-.5)*70*q,W0=8+w*1.1*q,d=(X-cx)/W0;s+=Math.exp(-d*d*1.4)*(1-q)*ss(0,.06,q)*(.45+1.1*fbm(X*.020-q*2,Y*.028+x,4))}return[...c,cl(s*A)]},HZ-330,HZ+190);
const tongue=(g:G,x:number,y:number,w:number,h:number,s:number,c:string)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*1.1,y-h*.45,x-w*.1+s*h*.1,y-h*.55,x+s*h*.34,y-h);g.bezierCurveTo(x+w*.6+s*h*.16,y-h*.5,x+w*1.2,y-h*.35,x+w,y);g.fill()};
const specks=(g:G,r:()=>number,n:number,c:V[],size:number,a=.8,y0=80,y1=980)=>{for(let i=0;i<n;i++){const x=r()*W,y=y0+r()*(y1-y0),s=size*(.4+r()*r()*1.9);if(Math.abs(x-W/2)<230&&y<560)continue;g.save();g.translate(x,y);g.rotate(-.35+r()*.7);g.fillStyle=rgb(c[i%c.length]!,a*(.35+.65*r()));g.beginPath();g.ellipse(0,0,s*1.7,s*.6,0,0,7);g.fill();g.restore()}};

/* ── The field ── */
function reeds(g:G,two:boolean){const r=dice(two?21:20);
  const top=grad([[0,'#4a3f63'],[.07,'#94708a'],[.13,'#a87f92'],[.26,'#7e6a8f'],[.42,'#565582'],[.8,'#3d4170']]),SUN=[.36,.050],S=hex('#e6b3a4');
  if(two)field(g,(a,u)=>{const shelf=.105+.035*Math.cos(a*2.4)+.030*(fbm(a*5+3,2,4)-.5)*2,c=storm(a,u,hex('#15102a'),hex('#4d3f7e'),.9,hex('#2b2150'),23),b=ss(shelf+.012,shelf-.030,u);return lp(c,lp(hex('#a394c6'),hex('#5b4c92'),ss(0,shelf,u)).map(v=>v*(.80+.35*fbm(a*9,u*60,4))),b*.92)},0,HZ+4);
  else field(g,(a,u)=>{let c=top(u+.0);const n=fbm(a*2.2+2+u*1.5,u*17+1,6),m=fbm(a*1.1+9,u*8+5,5);c=lp(c,hex('#d3a3a0'),ss(.50,.78,n)*.55*Math.exp(-u*3));c=lp(c,hex('#39365f'),ss(.52,.80,m)*.55*ss(.06,.3,u));const q=Math.hypot(a-SUN[0]!,u-SUN[1]!);c=lp(c,S,.55*Math.exp(-q*7));const s=ss(.0545,.0525,q)*(1-.45*ss(.05,.01,Math.abs(u-.035-.02*(n-.5)))*ss(.45,.6,n));return lp(c,hex('#f0c9b8'),s*.92)},0,HZ+4);
  const far=two?['#3c3068','#4a3c7c','#2a2150','#3a2e66']:['#7c627f','#9b7a90','#5c4b6d','#84687f'];ridge(g,5.2,6,60,.0042,hex(far[0]!),hex(far[1]!));ridge(g,9.4,-8,44,.0075,hex(far[2]!),hex(far[3]!));
  if(!two)smokes(g,[[300,270,46]],hex('#4a3e5e'),.42);
  // phase 2: where it still burns. x on the picture, distance, half width, height of the flames
  const FIRES=[[330,52,120,20],[1470,46,170,24],[560,33,80,30],[1790,27,110,46],[40,24,90,50]]as V[];
  // ground
  field(g,(a,u)=>{const t=-FL/Math.max(-u,.004),x=a*t,z=5-t,n=fbm(x*1.6,t*1.6,5),q=Math.hypot(x,z),in_=ss(7.2,6.0,q+(n-.5)*1.6);let c=two?lp(hex('#1a132b'),hex('#6f628f'),cl(ss(.42,.74,fbm(x*.9+3,t*.9+1,5))*.62+.34*(fbm(x*9,t*6,4)-.35))):lp(hex('#4b3a50'),hex('#8c6b72'),n);if(!two)c=lp(c,lp(hex('#6d5663'),hex('#a08084'),.35+.5*fbm(x*5,t*2.2+4,5)+.35*(fbm(x*26,t*5,3)-.5)),in_);else{c=lp(c,lp(hex('#1a132a'),hex('#4a3c64'),.25+.6*fbm(x*5,t*2+4,5)+.3*(fbm(x*26,t*5,3)-.5)),in_);}
    return lp(c,hex(two?'#6a5b98':'#997890'),1-Math.exp(-Math.max(0,t-9)/(two?34:30)))},HZ,H);
  const HAZE=hex(two?'#66578f':'#96768c'),DARK=hex(two?'#0c0817':'#3a2c42'),LIT=hex(two?'#2c2146':'#e2bfb4');
  for(let d=70;d>8.35;d*=.945){const n=Math.round(two?150:300),near=Math.exp(-(d-8)/15),span=.68*d;if(two)for(const[x,D,w,h]of FIRES)if(d<=D!&&d/.945>D!){const y0=HZ+K*3.05/d;soft(g,x!,y0-h!*.3,w!*1.5,h!*2.0,hex('#7a5cf0'),.42);for(const[k,c]of[[1,'#4a2f9c'],[.70,'#7757e0'],[.38,'#b9a6ff']]as[number,string][])for(let i=0;i<w!/4;i++){const o=(r()+r()+r())/1.5-1,q=h!*k*(1-o*o)*(.35+.8*r()*r()),X=x!+o*w!;tongue(g,X,y0+4+5*ns(X*.05,d),q*.22+1.2,q+2,.3+.7*r(),c)}smokes(g,[[x!,210+h!*2.2,46+h!*.8,K*3.05/d-h!*.4]],hex('#171029'),.62)}
    for(let i=0;i<n;i++){const x=(-1+2*(i+r())/n)*span,z=5-d*(1+.05*(r()-.5)),q=Math.hypot(x,z);if(q<6.3+.7*ns(x*.7,z*.7))continue;const edge=ss(.38,.68,Math.abs(x)/d);if(two&&r()<.25)continue;
      const h=two?.3+1.25*r()*r()+1.1*edge*r():(1.55+.75*r()+edge*1.5*r()*near)*(.85+.3*ns(x*.22+4,z*.22)),b=at(x,FL,z),s=b[2]!,wave=.75+.7*ns(x*.35+2,z*.35),L=(two?.25*(r()-.3):.34*wave+.1*r())*h,tx=b[0]!+L*s,ty=b[1]!-h*s*(1-.1*wave),sun=two?0:Math.exp(-9*((b[0]!-W/2)/K-SUN[0]!)**2),tone=lp(HAZE,DARK,(two?.22+.78*near:near*.92)*(.75+.25*r()));
      g.lineCap='round';g.strokeStyle=rgb(tone);g.lineWidth=Math.max(.7,s*(two?.020:.013));g.beginPath();g.moveTo(b[0]!,b[1]!);g.quadraticCurveTo(b[0]!+L*s*.18,b[1]!-h*s*.62,tx,ty);g.stroke();
      if(two){if(r()<.35){g.lineWidth=Math.max(.6,s*.012);g.beginPath();g.moveTo(b[0]!+L*s*.3,b[1]!-h*s*.55);g.lineTo(b[0]!+L*s*.3+s*(.10+.2*r()),b[1]!-h*s*(.45+.3*r()));g.stroke()}if(d<22&&r()<.045){soft(g,tx,ty+s*.05,s*.05,s*.10,hex('#8d70f5'),.55);g.strokeStyle='#b7a5ff';g.lineWidth=Math.max(1,s*.014);g.beginPath();g.moveTo(tx,ty);g.lineTo(tx-L*s*.06,ty+s*.07);g.stroke()}continue}
      if(d<26&&r()<.8){const e=1+r();g.lineWidth=Math.max(.6,s*.016);g.beginPath();g.moveTo(b[0]!,b[1]!-h*s*.12*e);g.quadraticCurveTo(b[0]!+s*.22*e,b[1]!-h*s*(.45+.1*e),b[0]!+s*(.55+.3*e)*wave,b[1]!-h*s*(.30+.1*r()));g.stroke()} // a long leaf bending down the wind
      const pc=lp(lp(HAZE,hex('#a88896'),near*.8),LIT,cl(.15+.60*sun+.40*r()*near)),m=d<16?30:d<30?12:4,pl=(.46+.18*r())*s;for(let k=0;k<m;k++){const t=(k+r())/m,o=(1-t),ax=tx-L*s*.34*o,ay=ty+pl*o,l=pl*(.15+.22*Math.sin(Math.PI*Math.min(1,o*.9+.12)))*(.7+.6*r()),up=.75-.5*o*r();g.strokeStyle=rgb(lp(pc,DARK,.22*r()),.30+.45*r());g.lineWidth=Math.max(.7,s*(.007+.008*r()));g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(ax+l*.45,ay-l*up*1.3,ax+l*(1.0+.5*r()),ay-l*(up-.45));g.stroke()}}
  }
  haze(g,HZ-36,HZ+(two?80:120),HAZE,two?.50:.55);
  specks(g,r,two?150:90,two?[hex('#0d0818'),hex('#2a1f45'),hex('#9d84ff'),hex('#1b1230')]:[hex('#ecd0c6'),hex('#c9a5a8')],two?3:2.6,.75)}

/* ── Put together ── tell: a flash on the blade, to see whether it still reads */
const LIGHT:[V,V]=[[226,170,170],[120,96,220]];
export function view(two:boolean,tell=0):HTMLCanvasElement{const c=sheet(),g=c.getContext('2d')!,light=LIGHT[two?1:0];reeds(g,two);
  soft(g,W/2,HZ-90,330,420,light,two?.20:.16); // brighter air behind it, as for boss 2
  const b=sheet(),q=b.getContext('2d')!,F=figure(STAND,tell?(tell===1?(two?6:2):tell===2?(two?7:3):9):two?1:0,two);plate(b,0,0,0,0,F.list,{z:5,tan:.368});
  q.globalCompositeOperation='source-atop';const f=q.createLinearGradient(0,60,0,H);f.addColorStop(0,rgb(light,.16));f.addColorStop(.6,rgb(light,.07));f.addColorStop(1,rgb(light,.20));q.fillStyle=f;q.fillRect(0,0,W,H);g.drawImage(b,0,0);
  if(tell){const c=TELL[(['fast','heavy','grab']as const)[tell-1]!],p=F.blade[1]!,m=at(p[0]!,p[1]!,p[2]!);soft(g,m[0]!,m[1]!,300,300,c.map(v=>v*255),.55);flare(g,m[0]!,m[1]!,150,c)}
  const v=g.createRadialGradient(W/2,HZ,W*.34,W/2,HZ,W*.62);v.addColorStop(0,'rgba(12,8,22,0)');v.addColorStop(1,'rgba(12,8,22,.38)');g.fillStyle=v;g.fillRect(0,0,W,H);return c}
