/* ───── Thunder Spear: a bare hand with all five fingers straight, wrapped in blue lightning, shrieking like a thousand birds, stabs through the bag and out its back, then slowly pulls out, leaving exactly one hole ───── */
// @ts-nocheck
import {vibrate} from '../ui/device.ts';
import {REDUCED,clamp,lerp,rnd} from '../core/base.ts';
import {opts} from '../ui/actions.ts';
import {kept,later} from '../engine/bake.ts';
import {add,mix3,mul,norm,sub} from '../core/math.ts';
import {BG_VS,BR,NOISE,gl,glc,program} from '../engine/webgl.ts';
import {project,pxPerUnit,view} from '../engine/view.ts';
import {hold,surface,target} from '../target/target.ts';
import {defeat} from '../scenes/battle.ts';
import {CUFF,FIST_WRIST_R,WRIST,bakedHand,bareArm,drawHand,handAt} from '../stances/barehand.ts';
import {clonePose,gloveScale,hands,idlePose} from '../stances/hands.ts';
import {game,quake} from '../scenes/game.ts';
import {FX,burstNo,stars} from '../engine/fx.ts';
import {KIT_SR,ac,burst,bus,cueSound,hitSound,koSound,live,tone} from '../engine/audio.ts';
import {gloveMat} from '../engine/render.ts';
import {addFinisher,ease,endFinisher,fin,freeHands,overlay,takeHands,soloHit,tapHit} from './finisher.ts';
let grip;const TS={TIP:.92,COCK:1.26,GO:1.52,HIT:1.64,SURGE:2.02,PULL:2.42,END:3.66,OUT:.36,Y:.20,R:.25,ev:0,tap:0,hit:false,pull:false,out:false,cues:[],hand:null,birds:null}; // seconds: lightning wraps the hand, draw the hand back, lunge, pierce the bag, lightning pours through the bag, start pulling out, pulled out, fade; Y, R: hole height (a target may ask for another, pierceAt in target/target.ts) and radius
const TS_FS=`#version 300 es
precision highp float; out vec4 o; uniform vec2 uRes; uniform vec4 uA,uB,uC,uS; uniform float uT,uIm,uBk; uniform highp int uPass;
// uA: wrist (center), hand size, how much charge has built up; uB: tip of the lightning beyond the fingertips, width of the lightning layer, from which section the hand is inside the bag (0 is the wrist, 1 is the tip); uBk: the hand has come out behind the bag
// uC: hole mouth, bag radius, whether it has stabbed; uS: background darkness, lunge smears, lightning on the bag, how much is left; uIm: ink frame
${NOISE}
const vec3 INK=vec3(.012,.025,.13),BLU=vec3(.03,.27,1.),SKY=vec3(.36,.76,1.);
void put(inout vec4 a,vec3 c,float m){ a=vec4(mix(a.rgb,c,m),max(a.a,m)); }
float zg(float x){ float i=floor(x),f=x-i; return mix(h1(i),h1(i+1.),f)*2.-1.; } // zigzag line
vec2 dir(float a){return vec2(cos(a),sin(a));}
void stroke(inout vec4 r,float e,float w,float ink){ // lightning stroke, e: distance to the stroke center. Ink outline, blue, light blue, white core. Over skin drop the ink outline, or it looks like cracks
  if(e>w*26.)return; r.rgb+=(1.-r.a)*BLU*.55*exp(-e/(w*6.)); put(r,INK,(1.-smoothstep(w*2.1,w*2.1+1.5,e))*ink);
  put(r,BLU,1.-smoothstep(w*1.5,w*1.5+1.3,e)); put(r,SKY,1.-smoothstep(w,w+1.2,e)); put(r,vec3(1.),1.-smoothstep(w*.5,w*.5+1.,e));
}
void arc(inout vec4 r,vec2 P,vec2 a,vec2 b,float amp,float w,float sd,float ink){ // one zigzag bolt from a to b, tapering
  vec2 d=b-a; float L=max(length(d),1.); d/=L; vec2 q=P-a; float s=dot(q,d)/L,k=clamp(s,0.,1.),h=dot(q,vec2(-d.y,d.x))-(zg(s*5.+sd)+.42*zg(s*14.+sd*2.+7.))*amp*L*smoothstep(0.,.12,k);
  stroke(r,abs(h)+L*3.*max(0.,max(-s,s-1.)),w*(1.-.75*k),ink);
}
vec3 axis(vec2 P){ vec2 d=uB.xy-uA.xy; float L=max(length(d),1.); d/=L; vec2 q=P-uA.xy; return vec3(dot(q,d)/L,dot(q,vec2(-d.y,d.x)),L); } // along the hand (0 wrist, 1 tip), sideways offset, length
float prof(float s){ return mix(.66,1.,smoothstep(-.10,.25,s))*(s<.5?1.:pow(max(1.-(s-.5)*2.,0.),.56)); } // lightning layer wrapping the whole hand, narrowing only at the fingertips
void sheath(inout vec4 r,vec2 P,float sd,float fl,float to){ // lightning layer around the hand, drawn only up to section "to"
  vec3 a=axis(P); float s=a.x,h=a.y,L=a.z,W=uB.z,sg=h<0.?20.:0.,k=clamp(s,0.,1.),w=W*prof(k)*(1.+.24*zg(s*8.-uT*30.+sg)+.22*zg(s*21.-uT*52.+sg*2.)),y=(s-.42)*L;
  float x=s<0.?length(vec2(h,s*L*.8))/(W*.66):s>1.?9.:abs(h)/max(w,.6); x=min(x,length(vec2(h,y))/(W*.94*(1.+.24*zg(atan(h,y)*4.+sd*5.)))); float m=1.-smoothstep(to-.05,to+.05,s);
  r.rgb+=BLU*.75*fl*m*exp(-max(length(vec2(h,(s-k)*L))-W*.8*prof(k),0.)/(W*.55));
  vec3 c=mix(vec3(.02,.15,.80),vec3(.05,.46,1.),vn(vec2(s*9.-uT*22.,h/W*3.))); c=mix(c,SKY,1.-smoothstep(.55,.63,x)); c=mix(c,vec3(1.),1.-smoothstep(.30,.36,x)); c=mix(c,vec3(.80,.94,1.),smoothstep(.86,.91,x));
  for(int i=0;i<4;i++){ float z=abs(h/max(w,1.)-zg(s*7.+float(i)*9.+sd*3.)*.95); c=mix(c,vec3(1.),1.-smoothstep(.03,.07,z)); }
  put(r,c,(1.-smoothstep(1.,1.05,x))*m);
}
void coils(inout vec4 r,vec2 P,float sd,float front,float w0){ // lightning coiling around the hand; front: 1 is the front half turn, -1 is the half turn hidden behind the hand
  vec3 a=axis(P); float n=clamp(floor(a.z/uB.z*2.2),2.,5.); /* when the hand points straight away it looks foreshortened, so use fewer coils or they would hide the hand */ for(int i=0;i<5;i++){ float f=float(i); if(f>=n)break; float c=(f+h1(f*3.+sd*1.7))/n*1.02-.10,w=uB.z*prof(clamp(c,0.,.94))*1.16,u=a.y/max(w,1.); if(abs(u)>1.)continue;
    stroke(r,abs((a.x-c)*a.z-front*.42*w*sqrt(1.-u*u)-u*w*.9*(h1(f+sd)-.5)-zg(u*3.5+sd*3.+f*11.)*.17*w),w0*(1.15-.5*abs(u)),front<0.?1.:0.); }
}
void flare(inout vec4 r,vec2 q,float sd,float m){ // spray of lightning at the mouth of the hole
  float l=length(q),x=l/(max(uS.z,.05)*.66*(1.+.80*pow(vn(q/max(l,.001)*5.+sd*3.7),2.))); r.rgb+=(1.-r.a)*BLU*.8*exp(-1.2*max(x-1.,0.))*uS.z*m;
  put(r,mix(mix(INK,BLU,1.-smoothstep(.93,1.,x)),mix(SKY,vec3(1.),1.-smoothstep(.50,.56,x)),1.-smoothstep(.72,.78,x)),(1.-smoothstep(1.06,1.10,x))*m);
}
void main(){
  vec2 P=gl_FragCoord.xy,mid=mix(uA.xy,uB.xy,.45); float S=min(uRes.x,uRes.y),sd=floor(uT*20.),T=S*.0030,fl=.70+.30*step(.45,h1(floor(uT*24.))); vec4 r=vec4(0);
  if(uPass==0){ // dark blue night, brightening with the hand, electric dust floating up
    vec2 p=(P-uC.xy)/S; float l=length(p),bk=(atan(p.y,p.x)/6.2831853+.5)*84.,j=floor(bk);
    vec3 c=mix(vec3(.028,.080,.29),vec3(.006,.012,.062),smoothstep(.0,.85,l))+vec3(.015,.070,.27)*smoothstep(.40,.85,fb(p*2.4+vec2(uT*.5,-uT*.3)))*(.4+.9*uA.w);
    c+=vec3(.03,.28,1.)*exp(-length(P-mid)/S*3.4)*uA.w*fl*.85; vec2 g=vec2(p.x*9.,p.y*9.-uT*3.),k=floor(g); float h=h2(k);
    c+=SKY*step(.86,h)*smoothstep(.10*fract(h*37.)+.03,.0,length(fract(g)-.5-.3*(vec2(h2(k+3.),h2(k+7.))-.5)))*uA.w;
    float r0=.12+.5*h1(j+sd*1.3); c=mix(c,mix(SKY,vec3(1.),step(.7,h1(j+3.))),step(.45,h1(j+sd*2.1))*smoothstep(r0,r0+.25,l)*(1.-smoothstep(.15,.42,abs(fract(bk)-.5)))*uS.y*.85); // lunge smears
    r=vec4(c,1.);
    if(uC.w>.5&&uS.z>.02)for(int i=0;i<9;i++){ float f=float(i),a=(f+.8*h1(f+sd*3.))*.69813170; arc(r,P,uC.xy,uC.xy+dir(a)*uC.z*(1.25+.95*h1(f*3.+sd)),.12,T*(1.2+1.2*h1(f*5.+sd))*min(uS.z,1.3),f*9.+sd,1.); } // lightning spraying around the back of the bag
    if(uIm>.5){ float t=abs(fract(bk)-.5)*2.,r1=.14+.60*pow(h1(j+sd*2.3),1.5),q=smoothstep(.0,.04,l-r1-.25*t); r=vec4(uIm>1.5?mix(vec3(.01,.03,.20),SKY,q):mix(vec3(1.),vec3(.02,.05,.24),q),1.); } // ink spikes when the pierce lands
    if(uBk>.5&&uB.z>1.){ vec4 t=vec4(0); sheath(t,P,sd,fl,2.); coils(t,P,sd,-1.,T); r=t+r*(1.-t.a); } // the hand sticking out behind the bag is still wrapped in lightning
    r*=uS.x*uS.w;
  }else if(uPass==1){ // between the bag and the hand
    if(uB.z>1.&&uB.w>-.2){ sheath(r,P,sd,fl,uB.w); if(uB.w>1.)coils(r,P,sd,-1.,T); }
    if(uC.w>.5&&uS.z>.02){ // lightning spraying at the mouth of the hole and crawling over the bag surface
      for(int i=0;i<9;i++){ float f=float(i),a=(f+.8*h1(f+sd*2.))*.69813170; arc(r,P,uC.xy,uC.xy+dir(a)*uC.z*(.85+.60*h1(f*3.+sd*1.3)),.13,T*(1.+h1(f*5.+sd))*min(uS.z,1.2),f*13.+sd,1.); }
      flare(r,(P-uC.xy)/uC.z,sd,1.);
    }
    r*=uS.w;
  }else{ // on top of the hand: blue light, lightning wrapping the fingers and short bolts jumping outward
    vec3 a=axis(P); float on=uA.w*uS.w,out1=smoothstep(1.0,1.06,abs(P.x-uC.x)/uC.z)*uBk,m=max(1.-smoothstep(uB.w-.04,uB.w+.04,a.x),out1); // m: draw only on the exposed section of the hand, in front of the bag or behind it
    r.rgb=BLU*.24*exp(-.85*length(P-mid)/max(uA.z,1.))*on*fl*m;
    if(on>.05&&m>.0&&length(P-mid)<uA.z*5.){ vec4 t=vec4(0); if(uB.z>1.)coils(t,P,sd,1.,T*.95*on);
      for(int i=0;i<9;i++){ float f=float(i),b=6.2831853*(f+h1(f*3.1+sd*1.3))/9.; if(h1(f*7.7+sd)<(.20+.45*on)*(1.-.55*uBk))arc(t,P,mid+dir(b)*uA.z*(.35+.5*h1(f+sd)),mid+dir(b+1.3*zg(f*5.+sd))*uA.z*(1.15+.75*h1(f*2.+sd*.7)),.20,T*.85*on,f*17.+sd,0.); }
      r+=t*m*(1.-r.a); r.a=max(r.a,t.a*m); }
    if(uC.w>.5&&uS.z>.02){ vec2 q=(P-uC.xy)/uC.z,e=normalize(uA.xy-uB.xy+.001); float h=dot(q,vec2(-e.y,e.x)); vec4 t=vec4(0); flare(t,q,sd,1.-smoothstep(-.02,.02,dot(q,e)-.16+.9*h*h)); r=t+r*(1.-t.a); } // the inner half of the lightning glow covers the arm, so the hand seems sunk into the hole
  }
  o=r;
}`;
const tsP=program(BG_VS,TS_FS),TS_SKIN=[-.42,.10,.95];
const tsHand=()=>TS.hand||(TS.hand=bakedHand('@b64 spear.mesh@')); // the spear hand: five fingers pressed together, modeled in tools/hands.mjs
function tsLine(){ // stab path: E is the hole mouth, f the hand direction, M the middle inside the bag, right on the hole axis so the hand passes through without scraping the hole wall. The hand tilts up about 17 degrees, shared by landscape and portrait. The x:y ratio of f decides how diagonally the forearm lies on screen, z decides stabbing deep versus tilting up: tilt a lot and the hand sticks out behind the bag, lie any flatter and the forearm grows large and hides the bag
  const E=surface(0,TS.Y);return{E,f:norm([-.13,.27,-.86]),M:sub(E,[0,0,BR])};
}
function tsPose(){ // right hand: raise to charge, draw back to wind up, stab through the bag and out the back, then pull out slowly
  const t=fin.t,d=2.2,hh=view.tan*d,hw=hh*view.aR,{E,f,M}=tsLine(),q=.003+.010*ease(t,.3,TS.GO)*(1-ease(t,TS.END-.2,TS.END)),n=k=>Math.sin(t*k)*q;
  const b=[Math.min(.50,hw*.74),-.44*hh,3.22],A={pos:[Math.min(.32,hw*.44),-.50*hh,2.80],f:[-.55,.74,-.38],u:[.34,.24,.90]},B={pos:b,f:norm(sub(E,b)),u:[.52,.80,.20]},C=k=>({pos:add(M,mul(f,k)),f,u:[.42,.46,.78]});
  const mix=(a,b,e)=>({pos:mix3(a.pos,b.pos,e),f:mix3(norm(a.f),norm(b.f),e),u:mix3(norm(a.u),norm(b.u),e)}),deep=1.36+.16*ease(t,TS.HIT,TS.SURGE);let p; // deep: how far past the middle of the bag the palm is, at this value the whole hand sticks out behind the bag
  if(t<TS.GO)p=mix(A,B,ease(t,TS.COCK,TS.GO-.05));else if(t<TS.PULL)p=mix(B,C(deep),Math.pow(clamp((t-TS.GO)/(TS.HIT-TS.GO),0,1),1.6));
  else{const e=ease(t,TS.PULL,TS.END);p=C(lerp(deep,-1.16,e)+.012*Math.sin(t*34)*Math.sin(Math.PI*e));p.pos=add(p.pos,mul([.30,-1.5*hh,.50],ease(t,TS.END-.06,TS.END+TS.OUT-.04)))} // pull out in small jerks as if the sand is gripping it, lower the hand only after it has left the hole
  p.pos=add(p.pos,[n(83),n(97)-1.6*hh*(1-ease(t,.04,.34)),n(71)]);p.f=norm(p.f);p.u=norm(p.u);return p;
}
function tsPass(pass){
  overlay(()=>{const u=tsP.u,t=fin.t,k=glc.width/view.W,px=p=>{const q=project(p);return[q[0]*k,(view.H-q[1])*k]},per=p=>(px(add(p,[.1,0,0]))[0]-px(p)[0])*10; // per: how many pixels long one unit is at that point
    const p=tsPose(),E=surface(0,TS.Y),z=gloveScale(p.pos[2]),hit=t>=TS.HIT,left=1-ease(t,TS.END-.40,TS.END+.24),fade=1-ease(t,TS.PULL+.45,TS.END+.05),charge=ease(t,.22,TS.TIP)*fade,grow=ease(t,.34,TS.TIP+.14)*fade,W=.228*z*per(p.pos)*grow*(1+.07*Math.sin(t*61));
    const wr=add(p.pos,mul(p.f,-.26*z)),tip=add(p.pos,mul(p.f,(.44+.27*grow+.05*Math.sin(t*47)*grow)*z)),a=sub(wr,target.body.pos),d=sub(tip,wr),qa=d[0]*d[0]+d[2]*d[2],qb=a[0]*d[0]+a[2]*d[2],D=qb*qb-qa*(a[0]*a[0]+a[2]*a[2]-BR*BR),cut=D>0?Math.min(2,(-qb-Math.sqrt(D))/qa):2; // cut: at which section the hand meets the front face of the bag
    const pulse=t<TS.SURGE?0:Math.exp(-(t-TS.SURGE)*7),im=t-TS.HIT;gl.useProgram(tsP.p);gl.uniform2f(u.uRes,glc.width,glc.height);gl.uniform4f(u.uA,...px(wr),.21*z*per(p.pos),charge);gl.uniform4f(u.uB,...px(tip),W,cut);gl.uniform1f(u.uBk,hit&&cut<1?1:0);gl.uniform4f(u.uC,...px(E),BR*per(E),hit?1:0);
    gl.uniform4f(u.uS,ease(t,0,.24)*.97,REDUCED?0:ease(t,TS.GO-.04,TS.GO+.04)*(1-ease(t,TS.HIT+.08,TS.HIT+.20)),hit?(.72+.45*pulse+.4*Math.exp(-im*9))*(1-ease(t,TS.PULL-.04,TS.PULL+.20)):0,left);
    gl.uniform1f(u.uT,t);gl.uniform1f(u.uIm,REDUCED||im<0||im>=.10?0:im<.05?1:2);gl.uniform1i(u.uPass,pass)});
}
/* The shriek: 28 birds, each chirping rapidly at its own rhythm and pitch, plus crackling sparks and a 100 Hz buzz. Baked into a 2 second loop */

later('spear',()=>{const c=kept('birds'),b=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,KIT_SR).createBuffer(2,c[0].length,KIT_SR);c.forEach((x,i)=>b.getChannelData(i).set(x));TS.birds=b},3);
const tsCue=fn=>{if(live())TS.cues.push(cueSound(fn))};
function tsSing(...pts){ // makes the bird flock shriek along keyframes [seconds, loudness, playback rate]
  if(!TS.birds)return;const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=TS.birds;s.loop=true;s.connect(g);g.connect(bus());
  pts.forEach(([at,v,r],i)=>{if(i){g.gain.linearRampToValueAtTime(v,t+at);s.playbackRate.linearRampToValueAtTime(r,t+at)}else{g.gain.setValueAtTime(v,t);s.playbackRate.setValueAtTime(r,t)}});s.start(t,Math.random()*2);s.stop(t+pts[pts.length-1][0]+.05);
}
const tsZap=(n,v,span)=>{for(let i=0;i<n;i++)burst('highpass',rnd(3200,6400),rnd(1800,2600),1.4,v*rnd(.5,1),.001,rnd(.012,.05),rnd(-.7,.7),i/n*span*rnd(.8,1.2))}; // crackling sparks
const TS_EV=[ // [seconds, thing to do]
  [.02,()=>tsCue(()=>{tsSing([0,.0001,.80],[.30,.50,.86],[TS.TIP,1.25,1],[TS.GO-.16,1.8,1.08],[TS.GO-.05,.30,1.12],[TS.GO+.05,.0001,1.12]);tone('sawtooth',50,104,TS.GO-.12,.10,.06);tone('sine',62,96,TS.GO-.12,.26,.06);burst('lowpass',150,620,.8,.34,TS.GO-.25,.12)})],
  [.28,()=>{game.flash=Math.max(game.flash,.35);tsCue(()=>{tsZap(12,.42,.55);burst('bandpass',900,5200,1.2,.45,.03,.18);tone('sine',140,52,.004,.42,.26)})}], // electricity catches on the hand
  [TS.TIP,()=>{game.flash=Math.max(game.flash,.6);game.kzTo=-.12;game.kv-=1.2;if(opts.shake)game.quake=Math.max(game.quake,.38);tsCue(()=>{tone('sine',120,40,.004,.60,.32);tsZap(10,.40,.50)})}], // lightning wraps the hand completely
  [TS.COCK,()=>{game.kzTo=.20;tsCue(()=>burst('bandpass',2400,420,1.3,.42,.12,.10,.4))}],
  [TS.GO,()=>{game.slow=1;game.kzTo=-.40;tsCue(()=>{tsSing([0,.80,1.14],[TS.HIT-TS.GO,1.6,1.20],[TS.SURGE-TS.GO,1.3,1.10],[TS.SURGE-TS.GO+.05,1.7,1.24],[TS.PULL-TS.GO,1.3,1.14],[TS.END-TS.GO-.30,.50,.96],[TS.END-TS.GO+.10,.0001,.82]);burst('bandpass',700,5600,1,1.0,.10,.05,.2)})}],
  [TS.SURGE,()=>{game.flash=Math.max(game.flash,.75);game.stop=Math.max(game.stop,.04);if(opts.shake)game.quake=Math.max(game.quake,.70);tsCue(()=>{burst('highpass',7200,2200,.8,1.1,.001,.10);burst('lowpass',4200,130,.8,1.6,.003,.55);tone('sine',104,30,.004,1.3,.50);tsZap(9,.45,.28)})}] // lightning all pours through the bag
];
function tsBoom(){koSound(0);burst('highpass',7600,1800,.8,1.1,.001,.09);burst('bandpass',2800,420,.9,.9,.002,.20);tone('sawtooth',420,60,.003,.18,.16);tsZap(10,.45,.40)} // a bang as loud as the bag bursting, right at the moment of piercing, plus a thunderclap
function tsPull(){const T=TS.END-TS.PULL;burst('bandpass',380,980,1.3,.62,T*.7,T*.35);burst('highpass',4600,3200,.6,.11,.40,T+1.7);tsZap(12,.24,T)} // the hand drags rustling through the sand, sand trickling
addFinisher({id:'spear',hud:false,
  get hands(){return fin.t<.20}, // the current stance's hands slide down, a charged bare hand comes up
  start(){tsHand();Object.assign(TS,{Y:target.pierceAt??.20,ev:0,tap:0,hit:false,pull:false,out:false,cues:[]});grip=hold('spear');game.slow=.35;game.kzTo=.12;takeHands()},
  skip(){if(fin.t<TS.GO-.08){for(const c of TS.cues)c.fade(.05);TS.cues=[];TS.ev=TS_EV.findIndex(e=>e[0]===TS.GO);fin.t=TS.GO-.06}},
  pose(h){const e=ease(fin.t,0,.20);h.pose.pos=add(h.from.pos,[0,-1.3*e,.1*e])},
  cam(){ // lean while charging, dive forward with the stab, rebound when pulling the hand out
    if(REDUCED)return;const t=fin.t,back=1-ease(t,TS.PULL,TS.END),k=ease(t,TS.GO,TS.HIT+.03);view.cam[2]-=(.10*ease(t,.2,TS.COCK)+.24*k)*back;view.cam[0]-=.17*k*back;view.cam[1]-=.10*ease(t,.1,.7)*(1-k);view.roll+=(-.05*ease(t,.2,TS.COCK)*(1-k)+.035*k)*back;
  },
  step(raw){
    const t=fin.t;while(TS.ev<TS_EV.length&&t>=TS_EV[TS.ev][0])TS_EV[TS.ev++][1]();
    if(t<TS.END){const k=Math.exp(-raw*(t<TS.HIT?3:11));if(t<TS.HIT)grip.still({swing:k,angle:k,spin:k,twist:k});else grip.still({swing:k,spin:k})} // the bag settles to a stop awaiting the stab (so you can see through the hole once the hand is out), then is pinned in place
    if(t<TS.HIT){if(opts.shake)game.quake=Math.max(game.quake,.16*ease(t,.25,TS.COCK));return}
    const E=surface(0,TS.Y),spark=n=>{const p=project(E),u=pxPerUnit(BR);for(let i=0;i<n;i++){const a=rnd(0,6.28),v=u*rnd(.9,2.6);FX.push({k:'dot',x:p[0],y:p[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-u*.5,r:u*rnd(.008,.018),t:0,life:rnd(.18,.42),fill:['#fff','#a9dcff','#4fa8ff'][i%3]})}};
    if(!TS.hit){ // piercing through: the bag barely has time to swing away
      TS.hit=true;const l=tsLine(),x=project(add(l.M,mul(l.f,BR*1.1))),v=pxPerUnit(BR);// the hole (mark) goes straight through to the back rather than slanting with the arm: the eye is level with the bag, so a hole slanting upward would show its floor as if seen from above
      for(let i=0;i<34;i++)FX.push({k:'dot',sand:true,x:x[0],y:x[1],vx:-v*rnd(.8,4.2),vy:v*rnd(-1.9,.5),r:v*rnd(.008,.020),t:0,life:rnd(.35,.75),fill:['#e9c587','#cf9f5c','#f6dfae'][i%3]}); // sand spurts out behind the bag
      soloHit(0,TS.Y,.11,[0,.03,-1],.42,{at:E,fatal:true,effect:'pierce',mark:{kind:'hole',r:TS.R,dir:[0,0,-1]}});const p=project(E);stars.push({x:p[0],y:p[1],r:pxPerUnit(BR)*1.05,rot:rnd(0,6.28),n:burstNo(),t:0,life:.24,tint:[.36,.78,1]});spark(16);
      game.flash=1;game.stop=.12;quake(.95,12);hitSound('straight',2.4,0);if(live())tsBoom();vibrate([110,30,620]);
    }
    if(t<TS.END-.25)grip.wound({glow:1.4});
    if(t<TS.PULL){if((TS.tap-=raw)<=0){TS.tap=.07;spark(3);tapHit(0,TS.Y,.03,[rnd(-.5,.5),0,rnd(-.6,.2)],.10,{at:E,effect:'shock'});if(opts.shake)game.quake=Math.max(game.quake,.30)}} // the bag jerks with the electric current
    else if(!TS.pull){TS.pull=true;game.kzTo=0;grip.wound({leak:TS.END-TS.PULL+2.6});if(live())tsPull()} // start pulling out, sand trickles after
    else if(t<TS.END){if((TS.tap-=raw)<=0){TS.tap=.11;tapHit(0,TS.Y,.02,[rnd(-.15,.15),0,.9],.09,{at:E,effect:'shock'})}} // the hand drags the bag along a little
    else if(!TS.out){TS.out=true;defeat({pierce:true})}
    if(t>=TS.END+TS.OUT){for(const h of hands)h.pose=clonePose({...h.pose,pos:add(idlePose(h,game.time).pos,[0,-1.2,.1])});freeHands();endFinisher()}
  },
  sun(){const t=fin.t;return{from:[.45,.15,-.88],c:[.10,.34,1.15],air:[.070,.115,.290],k:ease(t,0,.24)*(1-ease(t,TS.END-.40,TS.END+.24))}}, // blue haze behind
  lamp(){const t=fin.t,p=tsPose(),on=t<TS.HIT?ease(t,.22,TS.TIP):1;return{at:[...add(p.pos,mul(p.f,t<TS.HIT?.35:-.45)),.55*on*(1-ease(t,TS.PULL+.45,TS.END+.05))],c:[.10,.45,1]}}, // the lightning on the hand
  drawBack(){tsPass(0)},
  drawMid(){tsPass(1)},
  draw3D(o){
    const H=TS.hand,t=fin.t;if(!H)return;const p=tsPose(),M=gloveMat({s:1,squash:0,pose:p}),w=handAt(M,WRIST),k=ease(t,TS.COCK,TS.GO),el=add(w,mix3([.32,-.60,.52],mul(p.f,-.85),k)),l=add(p.pos,mul(p.f,.10)),fl=Math.floor(t*24)%3?1:.62;
    gl.uniform4f(o.uGlow,l[0]-.10,l[1]+.10,l[2]+.24,ease(t,.22,TS.TIP)*(1-ease(t,TS.PULL+.45,TS.END+.05))*.75*fl); // lightning light on the hand: the sleeve gets more blue, the skin less red so it turns green-blue instead of burning to white
    bareArm(o,M,el,add(el,mul(norm(sub(el,w)),4.2)),TS_SKIN,[.08,.40,1],WRIST,CUFF,FIST_WRIST_R);gl.uniform3fv(o.uGlowC,TS_SKIN);drawHand(o,H,M);gl.uniform4f(o.uGlow,0,0,0,0);
  },
  drawFront(){tsPass(2)},
  progs:[tsP],
  warm(){fin.t=TS.TIP+.2}
});

