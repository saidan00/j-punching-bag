/* ───── What the Guardian is made of ─────
   Everything on the armor is painted here by position on each part: rims, engraved lines, rivets, the face of the drum, the cracks of phase 2. Measures follow the shapes in body.bake.ts.
   Only the bird is a picture: one drawing, src/data/lac-bird.svg, used by the game and by the blueprint alike */
import {LIGHT,NOISE,gl} from '../../engine/webgl.ts';
import {HOLE_FS} from '../shared/hole.ts';
import LAC from '../../data/lac-bird.svg?raw';
/** In the order the shader knows them */
export const PARTS=['torso','helm','crest','pad','up','fore','shield','skirt','liner','inner','core','ball','halfL','halfR','claw'] as const;
export const PAINT=LIGHT+NOISE+HOLE_FS+`
in vec3 vW,vN,vL,vQ; in float vA,vK; uniform vec3 uCam,uLampC,uBack,uSide; uniform int uPart; uniform vec4 uK,uLamp,uLit,uCore; uniform sampler2D uBird; uniform vec4 uTell,uWear; uniform int uPiece; // uTell: color of the tell on this part and how strong; uWear: cracks as its posture is about to break (0 to 1), how worn the shield is (0 to 1), rings of the drum lit by punches that bounced off (0 to 2); uPiece: which piece of the broken shield this is, -1 all of it. uK: how bright the storm is, white flash on a hit, phase 2 (0 to 1), clock; uLamp: the finisher's lamp; uCore: where the core is, how much light it throws on the armor
#define S(r,g,b) pow(vec3(r,g,b)/255.,vec3(2.2))
const vec3 VIO=vec3(.25,.115,1.),PALE=vec3(.80,.70,1.);
vec3 IRON,IRON2,BR,BR2,BR3,PAT; float px=.004; // px: size of a pixel on the part, lines never get thinner
float n3(vec3 p){return(vn(p.xy)+vn(p.yz+7.)+vn(p.zx+13.))/3.;}
float ln(float d,float w){return smoothstep(w+px,min(w*.45,w-px*.5),abs(d));}
float on(float d){return smoothstep(px,-px,d);} // inside where d is negative
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
struct M{vec3 a;float r,m,e,h;}; // color, roughness, metal, glow, height of the relief
void tint(inout M s,vec3 c,float k,float h){s.a=mix(s.a,c,k);s.h+=h*k;}
float star(vec2 q,float n,float A,float B){float w=3.14159265/n,a=abs(mod(atan(q.x,q.y)+w,2.*w)-w),r=length(q);vec2 p=r*vec2(sin(a),cos(a)),u=vec2(0,A),v=B*vec2(sin(w),cos(w)),d=normalize(v-u);return dot(p-u,vec2(-d.y,d.x));} // below zero inside
float tri(float v){return abs(fract(v)-.5)*2.;}
float torn(float y){return -.055+.085*tri(y*2.3+.2)+.040*tri(y*6.1);} // the line the drum bursts along, crack() in body.bake.ts
void leak(inout M s,float k){float z=max(uK.z,uWear.x),w=.011*z;if(w>0.){s.e=max(s.e,smoothstep(w*1.9+px,w*.5,k)*1.25*z+.22*exp(-k*34.)*z);s.h*=smoothstep(w,w*2.,k);}}
void crack(inout M s,vec2 p,vec2 a,vec2 b,vec2 c,vec2 d){leak(s,min(min(seg(p,a,b),seg(p,b,c)),seg(p,c,d)));}
/* The shield breaks into six pieces around its middle; the same jagged lines open bit by bit as the boss loses health */
float shard(vec2 p){float r=length(p),a=atan(p.x,p.y)/6.2831853*6.+.34*(tri(r*3.1+.2)-.5)+.16*(tri(r*8.3)-.5);return a;}
void wear(inout M s,vec2 p){ // p: on the shield, its rim is at .6
  float r=length(p),a=shard(p),i=floor(a+.5),k=abs(a-i)*r*1.047,t=clamp(uWear.y*7.-1.-mod(i*5.+12.,6.),0.,1.); if(t<=0.||r<.10)return; // one line after the other, each from the rim inward
  float w=(.004+.007*uWear.y)*smoothstep(.62-.56*t,.66-.50*t,r)*t; if(w<=0.)return;
  float g=smoothstep(w+px,w*.4,k); s.a=mix(s.a,vec3(.006,.004,.012),g); s.h-=.006*smoothstep(w*3.,w,k); s.e=max(s.e,g*.30); tint(s,BR2,smoothstep(w*2.6+px,w*1.6,k)*(1.-g)*.6,0.);}
void drum(inout M s,vec2 q){float r=length(q),a=atan(q.x,q.y),keep=px;px*=93.;s.a=BR; // q in the units of the drawing: the rim is at 56
  tint(s,BR3,smoothstep(51.,52.,r),0.);tint(s,BR2,smoothstep(41.5,40.5,r),.001);
  float k=fract(a/6.2831853*36.+r*.06)-.5;px=.05;tint(s,BR3,ln(k,.20)*smoothstep(43.5,44.2,r)*smoothstep(51.,50.3,r),-.005);px=keep*93.;tint(s,PAT,ln(r-42.,1.1),-.006);
  tint(s,PAT,ln(r-24.,.9)+ln(r-39.5,.7),-.005);tint(s,BR3,ln(r-21.7,.7),-.005);if(uWear.z>0.){s.e=max(s.e,max(ln(r-24.,2.6)*min(uWear.z,1.),ln(r-40.8,3.)*clamp(uWear.z-1.,0.,1.))*1.2);}
  float A=mod(a,1.04719755)-.5235988;vec2 p=vec2(A*31.9/30.6,(r-31.9)/11.6);if(abs(p.x)<.5&&abs(p.y)<.5)tint(s,BR3,textureLod(uBird,p+.5,log2(max(px*1200./32.,1.))).r,.006); // six Lac birds along the ring, heads counterclockwise
  px=.05;tint(s,BR3,ln(fract(a/6.2831853*48.)-.5,.22)*smoothstep(1.6,1.,abs(r-19.4)),-.003);px=keep*93.;
  tint(s,BR3,on(-star(q,12.,17.8,7.))*on(r-18.2),-.005);tint(s,BR2,smoothstep(6.6,6.,r),.004);px=keep;}
void half2(inout M s,vec2 q,float w){float r=length(q); // one half of the burst drum, q unrolled from the bend
  if(w>.02&&r<.575)drum(s,q*56./.60);else if(r>.55)s.a=BR;else s.a=IRON*.9;
  if(r<.56&&w>-.045){crack(s,q,vec2(.02,.10),vec2(.17,.17),vec2(.22,.30),vec2(.37,.34));crack(s,q,vec2(.03,-.12),vec2(.15,-.22),vec2(.14,-.34),vec2(.25,-.45));crack(s,q,vec2(-.03,.02),vec2(-.18,-.05),vec2(-.25,-.20),vec2(-.40,-.22));crack(s,q,vec2(-.02,.22),vec2(-.14,.28),vec2(-.16,.40),vec2(-.27,.46));}
  float k=abs(q.x-torn(q.y));s.e=max(s.e,step(r,.66)*(smoothstep(.026,.008,k)*.80+.22*exp(-k*22.)));}
M paint(vec3 p,vec3 n){M s=M(IRON,.40,.45,0.,0.);float X=abs(p.x),q;
  if(uPart==0){
    float yb=p.y+.045+.05*exp(-p.x*p.x*9.),t=clamp((p.y+.12)/.72,0.,1.),pw=mix(.24,.37,t);
    if(p.z>0.&&X<pw+.005&&p.y>.03){s.a=IRON2;tint(s,BR2,ln(min(pw-X,.60+.06*cos(p.x*5.)-p.y)-.035,.010),.004); // chest plate
      float k=length(p.xy-vec2(0,.33));tint(s,BR2,ln(k-.235,.010),.004);tint(s,PAT,ln(k-.212,.006),-.003);
      tint(s,BR2,ln(X-.235-.9*abs(abs(p.y-.33)-.17),.011)*step(.26,k)*step(k,.40)*step(.07,abs(p.y-.33)),.004);}
    else if(p.z<=0.){vec2 u=p.xy-vec2(0,.40);float k=length(u);
      if(k<.205){s.a=BR;tint(s,BR3,ln(k-.185,.010),-.004);tint(s,PAT,ln(k-.165,.006),-.003);tint(s,BR3,on(-star(u,8.,.145,.055))*on(k-.15),-.006);tint(s,BR2,smoothstep(.045,.040,k),.004);} // bronze sun
      else{if(X<.055&&p.y<.62)s.a=BR;for(int i=0;i<3;i++){float v=p.y-.03-float(i)*.065-.25*X;s.e=max(s.e,smoothstep(.0125+px,.0125-px,abs(v))*step(abs(X-.18),.084)*.8);} // thunder vents
        tint(s,BR2,ln(X-.36-.12*t,.009)*step(.04,p.y),.004);}}
    if(p.z>0.)tint(s,PAT,ln(X-.43-.10*t,.010)*step(.06,p.y),-.004);
    if(abs(yb)<.068&&length(n.xz)>.2){s=M(BR,.34,.8,0.,0.);tint(s,PAT,ln(yb,.011),-.006);tint(s,BR3,ln(abs(yb)-.048,.006),-.004);float a=atan(p.x,p.z);tint(s,BR3,ln(fract(a*7.)-.5,.14)*step(.016,abs(yb))*step(abs(yb),.042),-.003);} // belt
    if(p.y>.60&&length(p.xz)<.315){s=M(BR,.34,.8,0.,0.);tint(s,PAT,ln(p.y-.685,.010),-.004);} // collar
    float k=length(p.xy-vec2(0,.33));if(p.z>.3){if(abs(k-.152)<.036){s.a=BR2;s.h=0.;}
      if(k<.121){float R=.074+.020*uK.z;s=M(vec3(.004,.003,.010),.9,0.,0.,0.);tint(s,BR,ln(k-.108,.006),0.);s.e=smoothstep(R+.006,R-.004,k)*(1.05+.35*smoothstep(R,0.,k)+.16*(vn(p.xy*26.+uK.w*vec2(.5,-.8))-.5))+.35*exp(-max(k-R,0.)*60.);}} // core
  }else if(uPart==1){float v=-.005+.22*X;
    bool jaw=p.z>.02&&p.y<v-.02;if(jaw)s.a=IRON2;
    if(p.y>v+.03||p.z<.02){if(X<.034&&p.y>-.17)s.a=BR2;tint(s,PAT,ln(X-.14-.10*(p.y-.1),.008)*step(.10,p.y),-.004);tint(s,BR2,ln(p.y-v-.050,.011)*step(0.,p.z),.004);}
    if(jaw){tint(s,BR2,ln(p.y-v+.052,.008),.003);for(int i=-2;i<=2;i++){float f=float(i);s.e=max(s.e,smoothstep(.0125+px,.0125-px,abs(p.x-f*.062))*step(abs(p.y+.225-abs(f)*.012),.058)*.42);}} // breathing slots
    if(p.z>.05&&abs(p.y-v)<.036&&X<.238){float d=max(abs(p.y-v)-.030,X-.228);s=M(vec3(.004,.003,.010),.9,0.,smoothstep(.004,-.006,d)*(1.18+.12*(1.-X*4.)),0.);} // visor
    q=length(p.xz);if(p.z<.06&&p.y<-.10&&q>.29){s.a=IRON2;s.e=0.;tint(s,BR,ln(p.y+.262,.010)+ln(p.y+.372,.010),.003);}
  }else if(uPart==2){s.a=BR;s.r=.34;vec2 c=vec2(p.x,p.y-.32);float a=atan(c.x,c.y),l=length(c),i=clamp(floor(a/.49+.5),-2.,2.),b=i*.49;vec2 u=vec2(l*sin(a-b),l*cos(a-b)); // feathers
    if(abs(i)<.5)s.a=mix(BR,BR2,.8);tint(s,BR3,ln(fract(u.y*22.+abs(u.x)*14.)-.5,.16)*smoothstep(.012,.02,abs(u.x))*step(.10,u.y),-.004);tint(s,BR2,ln(u.x,.008),.003);
    float g=length(u-vec2(0,.325-abs(i)*.02));tint(s,BR3,on(g-.042),.002);tint(s,PAT*1.15,on(g-.030),.006);if(l<.09)s.a=BR;
  }else if(uPart==3){q=length(p.xy);if(p.z>=-.035){s.a=BR;tint(s,BR3,ln(q-.305,.012),-.004);tint(s,BR2,ln(q-.215,.026),0.);tint(s,BR2,smoothstep(.318,.325,q),0.); // drum on the shoulder
      float a=atan(p.x,p.y);tint(s,BR3,ln(fract(a/6.2831853*24.)-.5,.18)*step(.245,q)*step(q,.288),-.004);tint(s,PAT,ln(q-.172,.008),-.004);tint(s,BR3,ln(fract(a/6.2831853*12.)-.5,.14)*step(.09,q)*step(q,.158),-.003);tint(s,PAT*1.1,on(q-.068),.002);
      s.e=on(q-.072)*uK.z;}
  }else if(uPart==4){if(p.z>.365)s.a=BR;tint(s,BR2,ln(p.z-.30,.009),.003);tint(s,PAT,ln(p.z-.275,.006),-.003);
  }else if(uPart==5||uPart==14){float z=p.z;s.a=IRON2;
    if(z>.545){s.a=mix(BR3,BR,smoothstep(.25,.75,vA));s.r=.38;if(uPart==5){tint(s,BR3,ln(p.y-.075,.007)*step(z,.70),-.004);tint(s,BR2,smoothstep(.055,.075,p.y)*smoothstep(.72,.76,z)*.7,0.);}} // fist, or the open hand
    else if(z>.455||z<.20)s.a=BR;else if(abs(z-.325)<.026)s.a=BR2;tint(s,PAT,ln(z-.395,.013),-.005);
  }else if(uPart==6){q=length(p.xy);
    if(q<.575&&p.z>.02)drum(s,p.xy*56./.60);else if(q>.55){s.a=BR;tint(s,BR3,ln(fract(atan(p.x,p.y)/6.2831853*60.)-.5,.17)*step(.57,q)*step(0.,p.z),-.004);}
    else{s.a=IRON*.9;if(min(X,abs(p.y))<.036&&p.z<-.03||abs(q-.50)<.022)s.a=BR;tint(s,PAT,ln(q-.30,.008),-.004);}
    wear(s,p.xy);
  }else if(uPart==7){float t=clamp(-p.y/1.70,0.,1.),A=abs(atan(p.x,p.z/.84)),f=mix(.50,.36,t),c; // skirt
    if(A<f||A>3.14159265-f){c=(A<f?A:3.14159265-A)/f;s.a=BR3;s.r=.5;tint(s,BR,smoothstep(.80,.84,c),.003);float y=mod(-p.y-.20,.88)+.20;
      tint(s,PAT,ln(y-.42,.013)+ln(y-.86,.013),-.005);vec2 u=vec2(c*f*mix(.36,.77,t),0);tint(s,BR,ln(u.x+abs(p.y+.64)*.8-.11,.010),.003);
      u.y=p.y+1.22;float k=length(u);tint(s,BR2,on(star(u,8.,.125,.045)),.005);tint(s,BR,ln(k-.155,.008),.003);}
    else{float w=(3.14159265-2.*f)/3.;c=abs(fract((A-f)/w)-.5)*2.;float hem=-p.y-1.63+.13*c,y=mod(-p.y-.06,.44)+.06;
      tint(s,BR,on(-hem-.055),.003);tint(s,PAT,ln(hem+.085,.010),-.004);float low=step(hem,-.15);tint(s,BR,ln(y-.50+.05*c,.013)*low*step(.3,-p.y),.005);tint(s,PAT,ln(y-.28,.012)*step(c,.55)*low,-.005);}
  }else if(uPart==8){s=M(S(16.,13.,34.),.9,0.,.10,0.);
  }else if(uPart<12){s=M(S(30.,18.,70.),.8,0.,0.,0.); // the storm itself: waist, neck, arms
    if(uPart==9){float a=atan(p.x,p.z)*1.9,w=uK.w*.35,z=.075*(tri(a+.05*sin(w*2.))*2.-1.)+.05*(vn(vec2(a*5.,w*3.))-.5);z=smoothstep(.040,.012,abs(p.y+.255+z))+.6*smoothstep(.030,.006,abs(p.y+.245-z*.8+.03*sin(a*6.+w)));s.e=.34+.10*vn(p.xy*9.-vec2(0,w*2.))+z;}
    else if(uPart==11)s.e=.55+.2*vn(p.xy*14.-vec2(0,uK.w));
    else s.e=.48+.34*vn(vec2(atan(p.x,p.y)*1.5,p.z*6.-uK.w*1.3));
    s.e+=.10*uK.z;
  }else half2(s,vec2(atan(p.x,p.z+.50)*.50,p.y),length(vec2(p.x,p.z+.50))-.50);
  if(uK.z>0.||uWear.x>0.){ // phase 2, or its posture about to break: thunder leaks through cracks
    if(uPart==0&&p.z>0.&&abs(p.y+.05)>.07){crack(s,p.xy,vec2(.14,.21),vec2(.25,.14),vec2(.21,.06),vec2(.30,.01));crack(s,p.xy,vec2(-.13,.20),vec2(-.20,.13),vec2(-.15,.07),vec2(-.22,.02));crack(s,p.xy,vec2(.17,.43),vec2(.28,.47),vec2(.27,.57),vec2(.40,.63));crack(s,p.xy,vec2(-.18,.39),vec2(-.30,.45),vec2(-.36,.39),vec2(-.48,.47));}
    if(uPart==0&&p.z<-.05&&p.y>.03){crack(s,p.xy,vec2(-.12,.58),vec2(-.02,.45),vec2(.06,.44),vec2(.13,.25));crack(s,p.xy,vec2(-.17,.47),vec2(-.28,.52),vec2(-.33,.43),vec2(-.47,.48));crack(s,p.xy,vec2(.19,.36),vec2(.30,.40),vec2(.36,.30),vec2(.48,.33));crack(s,p.xy,vec2(-.13,.26),vec2(-.10,.16),vec2(-.20,.10),vec2(-.16,.04));}
    if(uPart==1&&p.y>.05){if(p.z>0.)crack(s,p.xy,vec2(.07,.33),vec2(.05,.23),vec2(.14,.17),vec2(.10,.08));else crack(s,p.xy,vec2(-.06,.31),vec2(-.13,.20),vec2(-.06,.13),vec2(-.15,.06));}
    if(uPart==7){float a=atan(p.x,p.z/.84);for(int i=0;i<6;i++){float f=float(i),c=i<3?.80+.77*f:-.82-.77*(f-3.),m=mod(f,2.)*2.-1.;vec2 u=vec2((a-c)*mix(.36,.75,-p.y/1.70)*m,p.y+.13*sin(f*2.3));if(abs(u.x)<.20){crack(s,u,vec2(.02,-.28),vec2(-.06,-.52),vec2(.05,-.72),vec2(-.02,-.98));crack(s,u,vec2(-.02,-.98),vec2(.07,-1.14),vec2(.02,-1.30),vec2(.08,-1.44));}}}}
  if(s.a.r>s.a.b*1.5){s.m=.8;s.r-=.06;s.a=mix(s.a,PAT*.8,.5*smoothstep(.62,.30,vA)*smoothstep(.35,.7,n3(p*17.)));} // bronze; old and green where hands never reach
  s.r+=(n3(p*9.)-.5)*.16;s.h+=(n3(p*26.)-.5)*.0026*s.m;return s;}
vec3 holeBronze(vec3 c,float d,float a,vec3 v){ // the hole of a piercing finisher: bronze torn into pointed tongues that are bent back over the armor, lit like the rest of it. No wood and no wall, the armor is hollow
  vec2 w=vec2(cos(a),sin(a)); float k=(a/6.2831853+.5)*15.+.8*vn(w*3.),h=h1(mod(floor(k),15.)+5.),u=(fract(k)-.5)*2.+(h-.5)*.5*(1.-abs(fract(k)*2.-1.)),T=.014+(.040+.062*h)*(1.-abs(u)),f=clamp(d/T,0.,1.); // 15 tongues; u: across one, f: from the fold at the hole (0) to its tip (1)
  vec3 D=uHo[1].xyz,X=normalize(cross(vec3(0,1,0),D)),R=X*w.x+cross(D,X)*w.y,m=normalize(R*mix(-.9,.35,f)-D+cross(D,R)*(sign(u)*.50+(h-.5)*.7)); // a crease down the middle: two flat sides
  float worn=vn(w*22.+d*40.),edge=smoothstep(.012,.004,T-d); vec3 b=mix(BR3,BR,.60+.40*worn),rim=b*(diffuse(m)+ambient(m))*.72+env(reflect(-v,m),.30)*b*1.7+sunRim(m,v,.5)*.12;
  rim*=mix(.16,1.,smoothstep(0.,.45,f))*(.55+.45*smoothstep(1.,.70,abs(u))); rim=mix(rim,BR2*(diffuse(m)+ambient(m))*.9,edge*.75)+vec3(.1,.4,1.)*.07*min(uHo[1].w,1.); // dark in the fold and between two tongues, bare metal only along the torn edge
  c=mix(c,c*.6+mix(vec3(.13,.060,.012),vec3(.050,.018,.095),smoothstep(.09,.15,d)),exp(-pow((d-.13)/.05,2.))*.55); c*=1.-.80*smoothstep(T+.028,T,d); // steel gone straw and violet in the heat, and the shadow of the tongues
  return holeBurn(c,d,a,1.-smoothstep(T-.002,T+.002,d),rim,.25);}
void main(){
  if(uPiece>=0&&uPart==6&&int(mod(floor(shard(vL.xy))+12.,6.))!=uPiece)discard;
  float ha,hd=9.;if(uPart==0||uPart==9){hd=holeEdge(vQ,ha);if(hd<0.)discard;if(uPart==9)hd=9.;} // through the storm in its neck as well
  IRON=S(50.,56.,86.)*.50;IRON2=S(72.,81.,118.)*.50;BR=S(186.,118.,52.)*.50;BR2=S(226.,164.,92.)*.58;BR3=S(104.,68.,26.)*.50;PAT=S(70.,146.,136.)*.60; // the blueprint's colors, darker because the lamps here are stronger than its paper
  vec3 n=normalize(vN),v=normalize(uCam-vW),dx=dFdx(vW),dy=dFdy(vW); px=clamp(length(fwidth(vL))*.45,.0008,.02); M s=paint(vL,normalize(n));
  vec3 r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(s.h)*r1+dFdy(s.h)*r2); g*=min(1.,.5*abs(det)/(length(g)+1e-9)); n=normalize(abs(det)*n-g); // the relief, as slopes
  float ao=mix(.26,1.,vA)*(1.-.72*vK),rim=1.-max(dot(n,v),0.),fr=.05+.95*pow(rim,5.)*(1.-s.r*.75);
  vec3 c=s.a*(diffuse(n)+ambient(n))*ao*(1.-.45*s.m)+env(reflect(-v,n),s.r)*mix(vec3(fr),s.a*1.15+fr*.4,s.m)*ao+sunRim(n,v,s.r)*ao;
  if(uCore.w>0.&&s.e<.5){vec3 l=uCore.xyz-vW;float d=length(l);c+=VIO*(s.a+.02)*uCore.w*max(dot(n,l/d)*.8+.2,0.)*ao/(.10+2.6*d*d);}
  if(uLamp.w>0.){vec3 l=uLamp.xyz-vW;float d=length(l);c+=uLampC*uLamp.w*(.25+.75*max(dot(n,l/d),0.))*.5/(.35+2.*d*d);}
  if(uLit.w>0.)c+=uLit.rgb*uLit.w*exp(-max(vW.y+1.25,-.4)*.95)*(.05+.60*rim*rim)*ao;
  c+=vec3(.34,.36,1.)*pow(rim,3.)*.48*ao*(1.-.9*uSun.w); // a cold edge, so the dark body stands out from a dark arena
  if(uSide.r+uBack.b>0.){ // light of the arena from behind, see arenaSun() in arena.ts
    c+=uBack*pow(rim,2.4)*smoothstep(-.25,.80,n.y*.8-n.z*.3)*ao;
    for(int i=0;i<2;i++){float k=max(dot(n,i<1?vec3(-.90,-.12,-.42):vec3(.90,-.12,-.42)),0.);c+=uSide*(k*k*(s.a*2.2+.03)+pow(k,5.)*(s.m*s.a*2.+.10))*exp(-(vW.y+.35)*(vW.y+.35)*.34)*ao;}}
  float e=s.e*uK.x; c=mix(c,VIO*.20,min(e*1.3,1.)*.85)+VIO*e*1.25+PALE*pow(max(e-.78,0.),1.4)*2.6;
  float lit=uTell.w; if(uPart==5||uPart==14)lit*=smoothstep(.50,.62,vL.z); else if(uPart!=6&&uPart!=12&&uPart!=13)lit=0.; // a hand, the whole shield, or half the drum with its fist
  if(lit>0.){float l=smoothstep(.04,.75,pow(dot(c,vec3(.3,.6,.1)),.4545)); vec3 t=pow(uTell.rgb,vec3(1.7)); c=mix(c,t*(.16+1.05*l*l)+t*rim*rim*.8+vec3(l*l*l*.10),lit);} // in one color, the engraving still shows
  if(hd<.5)c=holeBronze(c,hd,ha,v);
  if(uGray>0.)c=mix(c,vec3(dot(c,vec3(.30,.55,.15))),min(uGray*1.3,1.)*(1.-lit)); // bronze is close to the yellow of a grab: while the scene is gray only the hands keep any color
  c=mix(c,vec3(2.4),uK.y*(.08+.92*rim*rim)); o=vec4(tone(c),1.); if(uGray>0.)o.rgb=mix(o.rgb,film(c),lit);
}`;
/* The bird as a mask, drawn once. Unit 8 is free, see "Texture units" in the guide */
let bird:WebGLTexture|null=null;
export function birdOn(at:WebGLUniformLocation){
  gl.activeTexture(gl.TEXTURE8);
  if(!bird){const c=document.createElement('canvas');c.width=1200;c.height=440;const x=c.getContext('2d')!,d=(id:string)=>new Path2D(LAC.match(new RegExp('id="'+id+'"[^>]* d="([^"]+)"'))![1]);x.fillRect(0,0,1200,440);x.scale(4,4);x.fillStyle='#fff';x.fill(d('ink'));x.fillStyle='#000';x.fill(d('cut'));
    bird=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,bird);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
  gl.bindTexture(gl.TEXTURE_2D,bird);gl.uniform1i(at,8);gl.activeTexture(gl.TEXTURE0)}
