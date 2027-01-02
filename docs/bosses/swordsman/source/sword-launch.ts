// The grab of phase 2 when it lands, through the eyes of the player: sword launch. One scene over time, for its sheets (moves.ts) and its film.
// The boss never leaves its place: every pose here has its root at x 0, z 0. Only the camera moves. Same axes and units as the game: the player stands at 0,0,5, the floor is at FLOOR
import {add,sub,mul,dot,norm,cross,mat,type Item,type V} from '../../shared/plate.ts';import {clamp,lerp} from '../../../../src/core/num.bake.ts';
import {figure,mix,plate,at,fire,glow,flare,css,eye,type Pose} from './figure.ts';
type G2=CanvasRenderingContext2D;
export const END=8.4,FLOOR=-3.05;
/** When things happen, in seconds after the hand has closed */
export const T={held:.30,throw:.62,top:1.22,hit:1.72,launch:1.82,crash:2.50,open:2.88,aim:4.20,up:5.00,run:7.60};
/* ── The boss ── blade: where it points, seen from the player. loose: where the knuckles of the sword hand point */
const B=(o:Partial<Pose>):Pose=>({root:[0,-.06,0],turn:[0,.08,0],head:[0,0],L:[-.66,-.34,.30],R:[.50,-.10,.44],blade:[-.45,-.80,.25],loose:[0,-.5,.85],lead:[-.75,-.75,-.60],thrust:true,...o});
const CATCH=B({turn:[-.30,.20,0],head:[-.06,.28],R:[.22,.02,1.12],open:true}),PULL=B({turn:[-.22,.10,0],head:[-.05,.20],R:[.14,.16,1.06]}),LIFT=B({turn:[-.10,-.04,0],head:[-.10,.08],R:[.12,.40,1.06]}),
  DIP=B({root:[0,-.20,0],turn:[-.30,.16,0],head:[-.26,.26],R:[.20,.16,1.00]}),TOSS=B({turn:[.12,-.20,0],head:[-.42,-.10],R:[.34,1.45,.62],open:true}),
  READY=B({root:[0,-.22,0],turn:[-.52,-.12,0],head:[-.62,.44],L:[-.50,-.10,.05],R:[.52,.50,.70],blade:[.16,.62,.77],open:true}),
  STAB=B({root:[0,-.04,0],turn:[.34,.10,0],head:[-.20,-.30],R:[.66,-.16,.10],lead:[-.20,-.62,.76]}),AIM=B({root:[0,-.06,0],turn:[.34,.14,0],head:[.10,-.30],R:[.66,-.16,.10],lead:[-.20,-.62,.76]}), // the sword arm of both: line()
  STAND=B({root:[0,-.04,0],turn:[.10,.06,0],head:[.04,-.08],L:[-.44,-.20,.66],R:[.52,-.10,.44],blade:[.80,.56,.14],loose:[-.2,-.5,.85]});
const ACT:[number,Pose][]=[[0,CATCH],[.26,PULL],[.48,LIFT],[.58,DIP],[.70,TOSS],[.95,TOSS],[1.35,READY],[1.62,READY],[T.hit,STAB],[3.70,STAB],[T.aim,AIM],[5.70,AIM],[6.80,STAND],[END,STAND]];
const FAST=new Set([.70,T.hit]),ease=(u:number)=>u*u*(3-2*u);
/** The left side of the chest of the player when the thrust lands */
const CHEST:V=[-.14,.84,3.35];
/** Forearm, hand and sword in one straight line, its point toward p. The upper arm goes along lead, the rest follows from that. The blade bends, so it is turned a little until its point, not its root, is on the line */
const line=(o:Pose,p:V)=>{const w=figure(o,0,true).at,O=w([0,0,0]),ax=[[1,0,0],[0,1,0],[0,0,1]].map(v=>sub(w(v),O)),q=sub(p,O),C=ax.map(v=>dot(v,q)),E=add([-.43,.545,0],mul(norm(o.lead!),.56)),d=norm(sub(C,E)),l=o.loose!,e=norm(sub(l,mul(d,dot(l,d)))),b=norm(add(d,mul(e,.08/2.05)));
  o.L=add(E,mul(d,.66));o.blade=add(add(mul(ax[0]!,b[0]!),mul(ax[1]!,b[1]!)),mul(ax[2]!,b[2]!))};
/** Worked out once, the first time it is needed, so that merely importing this file draws nothing */
let aimed=false;const aim=()=>{if(!aimed){aimed=true;line(STAB,CHEST);line(AIM,WAY.find(k=>k[0]===T.aim)![1])}};
export function pose(t:number):Pose{aim();let i=0;while(i<ACT.length-2&&t>=ACT[i+1]![0])i++;const[a,p]=ACT[i]!,[b,q]=ACT[i+1]!,u=clamp((t-a)/(b-a),0,1),k=FAST.has(b)?u**2.2:ease(u),o=mix(p,q,k);return{...o,open:k<.5?p.open:q.open}}
/* ── The eyes of the player ── time, where, what they look at, roll (the head tips to its right), zoom */
type Key=[number,V,V,number,number];const LIE=-.70; // on the floor the view is tipped by 40 degrees
const WAY:Key[]=[[0,[0,0,5],[0,.05,0],0,1],[.10,[.02,0,4.3],[.05,.10,0],.03,1],[.28,[.06,.28,2.62],[.02,.56,0],.07,1],[.48,[.02,.80,2.62],[0,.66,0],-.05,1],[T.throw,[.02,.50,2.58],[0,.56,0],.03,1],
  [.80,[.10,2.50,2.75],[0,.75,0],.16,.90],[1.00,[.16,4.10,3.05],[0,.45,.1],.26,1],[T.top,[.18,4.70,3.25],[0,.30,.2],.30,1],[1.45,[.12,3.95,3.40],[0,.35,.3],.20,1],[1.60,[.05,2.75,3.72],[0,.30,.4],.08,1],[T.hit,[.04,1.60,3.78],[.02,.10,.1],-.03,.84],[T.launch,[.04,1.63,3.84],[.02,.14,.1],-.06,.84],
  [1.95,[-.06,2.00,4.90],[0,.95,0],-.14,.90],[2.15,[-.16,1.75,5.85],[0,1.60,0],-.30,.90],[2.35,[-.28,-.20,6.55],[0,1.20,0],-.50,.95],[T.crash,[-.36,-2.66,6.95],[0,-.30,0],-.64,.98],[2.60,[-.38,-2.42,7.08],[0,-.45,0],-.54,1],[2.74,[-.40,-2.72,7.15],[0,-.70,0],-.78,1],
  [T.open,[-.40,-2.72,7.20],[-.10,-.55,.5],LIE,1],[3.70,[-.40,-2.72,7.20],[-.10,-.55,.5],LIE,1],[T.aim,[-.40,-2.72,7.20],[-.33,-.08,1.2],LIE,1.52],[T.up,[-.40,-2.71,7.20],[-.33,-.08,1.2],LIE,1.72],
  [5.70,[-.34,-2.34,7.26],[0,-.85,.5],-.52,1.04],[6.20,[-.28,-2.00,7.32],[0,-.95,.8],-.36,1],[6.62,[-.26,-1.96,7.34],[0,-.85,.6],-.30,1],[7.15,[-.08,-1.12,7.36],[0,-.55,.3],-.10,1],[T.run,[.04,-.42,7.32],[0,-.22,0],.04,1],[END-.05,[0,-.02,5.02],[0,.02,0],0,1],[END,[0,0,5],[0,0,0],0,1]];
const flat=(k:Key)=>[...k[1],...k[2],k[3],k[4]],SHOCK=new Set([T.hit,T.crash,T.throw]); // the way breaks here instead of bending
export interface Eye{pos:V;r:V;u:V;f:V;zoom:number}
export function look(t:number,shake=true):Eye{let i=0;while(i<WAY.length-2&&t>=WAY[i+1]![0])i++;const K=(n:number)=>WAY[clamp(n,0,WAY.length-1)]!,a=K(i),b=K(i+1),h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),
    slope=(n:number,side:number)=>{const k=K(n),p=SHOCK.has(k[0])&&side>0?k:K(n-1),q=SHOCK.has(k[0])&&side<0?k:K(n+1),d=q[0]-p[0]||1,P=flat(p),Q=flat(q);return n<=0||n>=WAY.length-1?P.map(()=>0):P.map((v,j)=>(Q[j]!-v)/d)},
    A=flat(a),C=flat(b),m=slope(i,1),n=slope(i+1,-1),v=A.map((p,j)=>(2*u**3-3*u*u+1)*p+(u**3-2*u*u+u)*h*m[j]!+(3*u*u-2*u**3)*C[j]!+(u**3-u*u)*h*n[j]!);
  const pos=v.slice(0,3),to=v.slice(3,6);let roll=v[6]!;pos[1]=Math.max(pos[1]!,FLOOR+.30);
  if(t>T.run){const s=clamp((t-T.run)/.15,0,1)*clamp((END-.10-t)/.25,0,1),w=(t-T.run)*Math.PI/.21;pos[1]!-=.16*s*Math.abs(Math.cos(w));pos[0]!+=.07*s*Math.sin(w);roll+=.035*s*Math.sin(w)} // running: one step every .21 s
  if(t>T.crash+.3&&t<T.up+.2){const k=Math.sin((t-T.crash)*3.4);pos[1]!+=.012*k;roll+=.006*k} // breathing
  if(shake)for(const[t0,a]of[[T.throw,.05],[T.hit,.11],[T.crash,.16],[0,.04]]as[number,number][]){const q=t-t0;if(q<0||q>.5)continue;const k=a*Math.exp(-q*9);pos[0]!+=k*Math.sin(q*96);pos[1]!+=k*Math.sin(q*81+1);roll+=k*.5*Math.sin(q*70+2)}
  const f=norm(sub(to,pos)),x=norm(cross(f,[0,1,0])),y=cross(x,f),c=Math.cos(roll),s=Math.sin(roll);return{pos,f,r:add(mul(x,c),mul(y,-s)),u:add(mul(y,c),mul(x,s)),zoom:v[7]!}}
/** How blurred the eyes are, 0 to 1: at once at the crash, slowly clear again, then two faint blinks. They never shut */
const hazeAt=(t:number)=>{if(t<T.crash)return 0;const dip=(at:number,l:number,k:number)=>k*ease(Math.max(0,1-Math.abs(t-at)/l));return Math.max(t<T.open?clamp((t-T.crash)/.07,0,1):1-ease(clamp((t-T.open)/.50,0,1)),dip(3.52,.14,.38),dip(T.up+.12,.20,.45))};
/* ── One moment ── everything is brought before the camera of figure.ts, which stays at 0,0,5 */
const NEAR=.14;
export function moment(t:number,W=1480,still=true):HTMLCanvasElement{const H=Math.round(W*.75),E=look(t,true),dir=(v:V):V=>[dot(v,E.r)*E.zoom,dot(v,E.u)*E.zoom,-dot(v,E.f)],cam=(p:V):V=>add(dir(sub(p,E.pos)),[0,0,5]),sheet=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
  return eye(W,H,()=>{const c=sheet(),g=c.getContext('2d')!,depth=(p:V)=>5-p[2]!;
  const poly=(P:V[],fill:string,a=1)=>{const q=P.map(cam),o:V[]=[];q.forEach((p,i)=>{const n=q[(i+1)%q.length]!,d=depth(p),e=depth(n);if(d>=NEAR)o.push(p);if((d>=NEAR)!==(e>=NEAR))o.push(add(p,mul(sub(n,p),(d-NEAR)/(d-e))))});if(o.length<3)return;g.globalAlpha=a;g.fillStyle=fill;g.beginPath();for(const p of o){const s=at(p);g.lineTo(s[0]!,s[1]!)}g.fill();g.globalAlpha=1};
  const thread=(P:V[],w:number,color:string,a=1)=>{g.fillStyle=color;g.globalAlpha=a;for(let i=0;i<P.length-1;i++){const p=P[i]!,q=P[i+1]!,s=norm(cross(sub(q,p),[0,1,0]));poly([add(p,mul(s,w)),add(q,mul(s,w)),sub(q,mul(s,w)),sub(p,mul(s,w))],color,a)}g.globalAlpha=1};
  // sky, far posts, floor. A stand-in: the arena of this boss is not designed yet
  g.fillStyle='#0e0a1c';g.fillRect(0,0,W,H);const ring=(r:number,y:number,n=28)=>Array.from({length:n},(_,i)=>[Math.sin(i*2*Math.PI/n)*r,y,Math.cos(i*2*Math.PI/n)*r]as V),R0=ring(46,FLOOR);
  for(const[h,f]of[[34,'#1a1434'],[19,'#231a47'],[10,'#2f2260'],[4,'#42308a']]as[number,string][])R0.forEach((p,i)=>{const q=R0[(i+1)%28]!;poly([p,q,[q[0]!*1.01,FLOOR+h,q[2]!*1.01],[p[0]!*1.01,FLOOR+h,p[2]!*1.01]],f)});
  for(let i=0;i<14;i++){const a=i*Math.PI*2/14+.22,r=21+3*Math.sin(i*5.1),h=6+4*Math.abs(Math.sin(i*3.7)),s=.55,X=Math.sin(a)*r,Z=Math.cos(a)*r,tx=Math.cos(a)*s,tz=-Math.sin(a)*s;poly([[X-tx,FLOOR,Z-tz],[X+tx,FLOOR,Z+tz],[X+tx*.9,FLOOR+h+.5*Math.sin(i*9),Z+tz*.9],[X-tx*.9,FLOOR+h,Z-tz*.9]],'#15102a')}
  poly(ring(46,FLOOR),'#1b1630');for(const[r,f]of[[15,'#201a3a'],[8,'#272046'],[4.4,'#2e2654']]as[number,string][])poly(ring(r,FLOOR),f);
  for(const r of[2.4,4.4,6.6,9,12,16,22]){const P=ring(r,FLOOR,40);thread([...P,P[0]!],.022+.0012*r,'#5b4c96',.75)}for(let i=0;i<24;i++){const a=(i+.5)*Math.PI/12;thread([2.4,5,8,12,17,24].map(r=>[Math.sin(a)*r,FLOOR,Math.cos(a)*r]as V),.022,'#5b4c96',i%2?.35:.7)}
  poly(ring(1.05,FLOOR+.002),'#0b0816',.75); // its shadow: the boss stands here from the first to the last moment
  const bolt=(x:number,z:number,n:number,l:number,w:number,color:string,a:number)=>{for(let i=0;i<n;i++){let p:V=[x,FLOOR+.004,z],q=i*2*Math.PI/n+.4*Math.sin(i*7);const P=[p];for(let j=0;j<5;j++){q+=.55*Math.sin(i*13+j*5.3);p=add(p,[Math.sin(q)*l/5,0,Math.cos(q)*l/5]);P.push(p)}thread(P,w,color,a)}};
  if(t>=T.crash)bolt(-.36,6.9,7,1.5,.013,'#070510',.8);
  // the boss
  const o=pose(t),burns=t>1.25&&t<2.15,F=figure(o,1,true),turn=(l:Item[])=>l.map(([n,m,q])=>[n,mat(...[0,4,8].map(i=>dir([...m.slice(i,i+3)]))as[V,V,V],cam([...m.slice(12,15)])),q]as Item);
  const q=cam([0,.1,.2]);if(depth(q)>.3){const s=at(q);glow(g,s[0]!,s[1]!,s[2]!*1.9,[.48,.32,1],.34)}
  const body=sheet();plate(body,0,0,0,0,turn(F.list),{z:5,tan:.368,near:NEAR});g.drawImage(body,0,0);
  const hues=['#8460ff','#baa4ff','#f3eeff'],blade=(ago:number)=>(figure(pose(t>1.66&&t<2.05?t:t-ago),0,true).blade as V[]).map(cam);if(burns&&blade(0).every(p=>depth(p)>.2)){fire(g,blade,t>1.66&&t<2?.45:.9,hues);const s=sheet();plate(s,0,0,0,0,turn(F.list.filter(i=>i[0]==='sword')),{z:5,tan:.368,near:NEAR});g.globalAlpha=t>1.66&&t<2?1:.55;g.drawImage(s,0,0);g.globalAlpha=1}
  const rays=(x:number,y:number,a:number,r0:number,n=54,color='235,232,255')=>{g.fillStyle=`rgba(${color},${a})`;for(let i=0;i<n;i++){const b=i*2*Math.PI/n+.06*Math.sin(i*7),r=W*(r0+.09*Math.sin(i*5.1)),w=.009+.013*Math.sin(i*3.3)**2;g.beginPath();g.moveTo(x+Math.cos(b)*r,y+Math.sin(b)*r);g.lineTo(x+Math.cos(b-w)*W*1.4,y+Math.sin(b-w)*W*1.4);g.lineTo(x+Math.cos(b+w)*W*1.4,y+Math.sin(b+w)*W*1.4);g.fill()}},heart=()=>{const p=cam([0,.5,.2]);return depth(p)>.3?at(p):[W/2,H/2]};
  // what the blows do
  const near=(a:number,b:number)=>t>=a&&t<b?1-(t-a)/(b-a):0;
  if(t>T.throw+.03&&t<1.08){const h=heart();rays(h[0]!,h[1]!,.34*near(T.throw-.1,1.12),.40)}if(t>1.42&&t<T.hit){const h=heart();rays(h[0]!,h[1]!,.30*clamp((t-1.42)/.2,0,1),.42)}
  if(t>=T.hit&&t<2.02){const k=clamp((t-T.hit)/.10,0,1),root=at(cam(F.blade[0]!)),tip=at(cam(F.blade[2]!)),y=Math.min(tip[1]!,H*.93),x=lerp(root[0]!,tip[0]!,clamp((y-root[1]!)/((tip[1]!-root[1]!)||1),0,1)),a=1-clamp((t-T.launch)/.10,0,1);glow(g,x,y,W*(.40+.1*k),[.62,.48,1],.6*a);g.save();g.globalAlpha=a;
    for(let i=0;i<8;i++){let b=Math.PI*(1.02+.96*i/7)+.1*Math.sin(i*9),r=W*.03,px=x+Math.cos(b)*r,py=y+Math.sin(b)*r;const L=W*(.16+.14*Math.abs(Math.sin(i*4.3)))*(.6+.5*k);for(const[w,f]of[[.0070,'#8460ff'],[.0026,'#ffffff']]as[number,string][]){g.strokeStyle=f;g.lineWidth=W*w;g.lineJoin='miter';g.beginPath();g.moveTo(px,py);for(let j=1;j<=6;j++){const d=b+.34*Math.sin(i*17+j*4.1);g.lineTo(x+Math.cos(d)*(r+L*j/6),y+Math.sin(d)*(r+L*j/6))}g.stroke()}}g.restore();g.globalAlpha=a;flare(g,x,y,W*(.17-.04*k),[.72,.60,1]);g.globalAlpha=1;rays(x,y,.40*a,.46)}
  if(t>=T.launch&&t<2.48){const h=heart();rays(h[0]!,h[1]!,.40*near(T.launch-.1,2.7),.34)}
  if(t>=T.crash&&t<3.15){const k=(t-T.crash)/.65;for(let i=0;i<46;i++){const h=Math.abs(Math.sin(i*12.9898)*43758.5453)%1,j=Math.abs(Math.sin(i*78.233)*12543.123)%1,a=i*2.399,v=1.2+2.8*h,p=cam([-.40+Math.sin(a)*v*k*1.3,FLOOR+.05+Math.max(0,(1.0+3.2*j)*k-3.6*k*k),6.6+Math.cos(a)*v*k*1.1]);if(depth(p)<.25)continue;const s=at(p),r=Math.min(W*.016,s[2]!*(.014+.034*j))*(1-.35*k);g.globalAlpha=clamp(1.5-1.3*k,0,1);g.fillStyle=i%3?'#5d5190':'#2a2248';g.beginPath();for(let n=0;n<5;n++){const b=n*1.257+i+k*6;g.lineTo(s[0]!+Math.cos(b)*r*(.55+.45*Math.abs(Math.sin(i*3.1+n*2.3))),s[1]!+Math.sin(b)*r)}g.fill()}g.globalAlpha=1;
    for(let i=0;i<7;i++){const p=cam([-.4+(i-3)*.62*(1+k),FLOOR+.25+.35*k,6.5-.9*k]);if(depth(p)>.3){const s=at(p);glow(g,s[0]!,s[1]!,s[2]!*(.7+.9*k),[.62,.56,.82],.30*clamp(1.2-k,0,1))}}}
  if(t>T.aim-.2&&t<5.75){const p=F.blade[2]!,z=cam(p),a=clamp((t-T.aim+.12)/.12,0,1)*clamp((5.7-t)/.3,0,1);if(a>0){const s=at(z);glow(g,s[0]!,s[1]!,W*.045,[.62,.48,1],.30*a);g.globalAlpha=a;flare(g,s[0]!,s[1]!,W*.030*(1+.12*Math.sin(t*22)),[.72,.60,1]);g.globalAlpha=1}}
  // the hands of the player: [left or right, open, where the wrist ends up, where it points, where the back of the hand looks]
  const hands:[number,boolean,V,V,V][]=[];{const s=(x:number)=>ease(clamp(x,0,1)),fly=s((t-.66)/.25)*(1-s((t-2.30)/.15)),w=Math.sin(t*15)*.03,k=s((t-T.up-.15)/.55)*(1-s((t-6.66)/.45)),r=s((t-T.run-.02)/.16);
    if(fly>0){const a=t<T.hit?0:1;hands.push([-1,true,[-.44-.05*a+w,-.36-.30*(1-fly)+.07*a,-1.02],[.16,.40+.2*a,-.9],[-.35,.8,.5]],[1,true,[.46+.05*a+w,-.33-.30*(1-fly)+.10*a,-.98],[-.18,.44+.2*a,-.9],[.35,.8,.5]])}
    if(k>0)hands.push([-1,true,[-.31,-.30-.45*(1-k),-1.05],[.12,-.10,-1],[-.1,1,-.1]],[1,true,[.33,-.33-.45*(1-k),-1.0],[-.14,-.12,-1],[.1,1,-.1]]);
    if(r>0){const e=clamp((END-.05-t)/.25,0,1),b=Math.sin((t-T.run)*Math.PI/.21)*e;for(const x of[-1,1])hands.push([x,false,[x*(.40+.03*b*x),-.33+.075*b*x-.34*(1-r),-1.02-.14*b*x],[-x*.20,.46,-.88],[x*.5,.5,.6]])}}
  if(hands.length){const l:Item[]=hands.map(([s,open,p,z,up])=>{const Z=norm(z),X=norm(cross(up,Z)),Y=cross(Z,X),k=.62,b=sub(p,mul(Z,.66*k));return[open?'claw':'fore',mat(mul(X,k*(s>0?-1:1)),mul(Y,k),mul(Z,k),add(b,[0,0,5])),1]}),h=sheet();plate(h,0,0,0,0,l,{z:5,tan:.368,near:NEAR});g.filter='sepia(.55) saturate(1.25) brightness(1.5)';g.drawImage(h,0,0);g.filter='none'}
  // the eyes themselves: dark edges, white at a blow, lids
  const dark=(a:number,r=.36)=>{const s=g.createRadialGradient(W/2,H/2,W*r,W/2,H/2,W*.68);s.addColorStop(0,'rgba(6,3,14,0)');s.addColorStop(1,`rgba(6,3,14,${a})`);g.fillStyle=s;g.fillRect(0,0,W,H)};dark(t>T.hit&&t<T.run?.85:.55);
  const white=(t0:number,a:number,l:number)=>{const q=t-t0;if(q>=0&&q<l){g.fillStyle=`rgba(240,234,255,${a*(1-q/l)})`;g.fillRect(0,0,W,H)}};white(T.hit,still?.18:.85,.10);white(T.crash,still?.0:.35,.08);
  const haze=hazeAt(t);if(haze>.01){const s=sheet(),h=s.getContext('2d')!;h.drawImage(c,0,0);g.filter=`blur(${(W*.0060*haze).toFixed(2)}px)`;g.drawImage(s,0,0);g.globalAlpha=.34*haze;g.drawImage(s,W*.020*haze,-H*.010*haze);g.globalAlpha=1;g.filter='none';g.fillStyle=`rgba(7,4,15,${.16*haze})`;g.fillRect(0,0,W,H);
    for(const d of[0,1]){const q=g.createLinearGradient(0,d*H,0,d?H*.58:H*.42);q.addColorStop(0,`rgba(7,4,15,${.60*haze})`);q.addColorStop(1,'rgba(7,4,15,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}}
  return c})}
