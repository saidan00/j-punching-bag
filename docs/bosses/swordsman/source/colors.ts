// How the Fire Swordsman is painted in its drawings, used by the blueprints (blueprint.ts) and the sheets of its moves (checked-cut.ts).
// uGlow: 0 fire, 1 lightning (phase 2). Only for the sword: 2 blue tell, 3 red tell, 4 the line of fire is out; 6, 7 and 5 are the same in phase 2; 9 yellow tell, in both. Only for the open hand: 8 yellow tell
export const COLORS=`
#define COAT C(51.,44.,66.)
#define COAT2 C(84.,74.,104.)
#define DARK C(28.,24.,38.)
#define STRAW C(208.,184.,142.)
#define STRAW2 C(146.,121.,86.)
#define RUST C(150.,62.,30.)
#define STEEL C(163.,173.,200.)
#define STEEL2 C(92.,100.,128.)
#define IRON C(84.,66.,60.)
#define PI 3.14159265
float ln(float d,float w){return smoothstep(w,w*.45,abs(d));}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float tri(float v){return abs(fract(v)-.5)*2.;}
vec3 hot(float k){return uGlow==1?(k>.66?C(243.,238.,255.):k>.33?C(186.,164.,255.):C(132.,96.,255.)):(k>.66?C(255.,241.,214.):k>.33?C(255.,190.,108.):C(255.,128.,36.));}
float eye(vec2 q){float X=abs(q.x);float k=(X-.032)/.122;return k>0.&&k<1.&&q.y>.006+.030*k&&q.y<.018+.062*k&&q.y<.050+.9*(1.-k)*.12?1.:0.;}
float crack(vec2 p){float d=min(seg(p,vec2(0.,.60),vec2(-.05,.40)),seg(p,vec2(-.05,.40),vec2(.05,.24)));d=min(d,seg(p,vec2(.05,.24),vec2(-.03,.04)));d=min(d,seg(p,vec2(-.03,.04),vec2(.03,-.20)));
  d=min(d,min(seg(p,vec2(-.05,.40),vec2(-.20,.48)),seg(p,vec2(.05,.24),vec2(.20,.32))));return min(d,seg(p,vec2(-.03,.04),vec2(-.15,-.04)));}
// Fire on the skirt. g: angle around it, v: height above the hem. Each tongue: angle, height, half width, sway (its sign says which way the tip curls)
const vec4 TONGUE[17]=vec4[17](vec4(-3.00,.52,.085,1.),vec4(-2.62,.84,.105,-1.),vec4(-2.27,.40,.070,1.),vec4(-1.93,.62,.085,1.),vec4(-1.60,.92,.105,-1.),vec4(-1.25,.44,.070,-1.),vec4(-.93,.98,.110,1.),vec4(-.55,.56,.080,-1.),vec4(-.25,.36,.065,1.),vec4(.06,.62,.080,1.),vec4(.34,.42,.065,-1.),vec4(.68,1.04,.110,1.),vec4(1.07,.60,.085,-1.),vec4(1.40,.42,.070,-1.),vec4(1.74,.86,.105,1.),vec4(2.12,.48,.075,-1.),vec4(2.48,.68,.090,1.));
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float tongues(float g,float v,float s){float d=v-.20*s;for(int i=0;i<17;i++){vec4 T=TONGUE[i];float h=T.y*s,t=v/h,q=clamp(t,0.,1.),x=mod(g-T.x+PI,2.*PI)-PI;
  x=x*.64-T.w*(.060*sin(q*5.6-.6)*smoothstep(0.,.35,q)*(.4+h)+.055*pow(q,6.));float w=T.z*s*(1.25*exp(-q*6.)+.62*pow(1.-q,.62)*(.72+.28*sin(q*6.-.9)));
  d=sm(d,max(abs(x)-w,(v-h)*.5),.085*s);}return d;}
float lumps(float g,float v){float d=v-.045;for(int i=0;i<22;i++){float f=float(i),c=-PI+(f+.5+.28*sin(f*2.7))*.2856,h=.10+.075*sin(f*4.1+1.),r=.030+.010*sin(f*1.9),x=(mod(g-c+PI,2.*PI)-PI)*.66-.022*sin(v*17.+f*2.);d=sm(d,length(vec2(x,max(0.,v-h)))-r*(v>h?1.25:1.+.25*v/h),.035);}return d;}
vec3 paint(vec3 p,vec3 n,out float e){e=0.;vec3 a=COAT;float X=abs(p.x);bool two=uGlow==1;
  if(uPart==0){ // coat, sash
    if(p.z>.0){float u=p.x-mix(.11,-.15,(p.y+.30)/1.02),w=p.x-mix(-.11,.15,(p.y+.30)/1.02); // u: edge of the panel on top
      if(two){float h=.045+.16*smoothstep(-.30,.62,p.y)+.022*tri(p.y*6.+.2)-.016*tri(p.y*13.);a=X<h?DARK:COAT;if(abs(X-h-.02)<.02)a=COAT2;float k=crack(p.xy);if(X<h+.01&&k<.019){a=hot(k<.008?1.:0.);e=1.;}}
      else{a=u<0.?COAT2:w>0.?COAT:DARK;if(abs(u)<.030)a=STRAW;else if(u>0.&&abs(w)<.030)a=STRAW2;}
    }else{a=mix(a,COAT2,ln(p.x,.008));vec2 q=p.xy-vec2(0.,.30);float r=length(q);if(r<.150){a=r>.128?STRAW2:DARK; // flame badge on the back
      vec2 f=q-vec2(0.,-.085);for(int i=-1;i<=1;i++){float j=float(i),t=f.y/(i==0?.200:.125),c=f.x-j*(.030+.040*t)-.016*sin(t*5.);if(t>0.&&t<1.&&abs(c)<(i==0?.040:.030)*pow(sin(PI*pow(t*.95+.05,.5)),.9))a=two?COAT2:STRAW;}}
      if(two){float h=.040+.100*smoothstep(-.26,.10,p.y)*smoothstep(.56,.16,p.y)+.022*tri(p.y*7.)-.02*tri(p.y*11.+.3);h*=step(p.y,.60);if(X<h){a=DARK;float k=crack(vec2(p.x*1.7,p.y));if(k<.022){a=hot(k<.009?1.:0.);e=1.;}}else if(X<h+.020)a=COAT2;}}
    if(p.y<-.280){a=mix(two?COAT2:STRAW2,two?DARK:STRAW,ln(p.y+.37,.020));}
  }else if(uPart==1){ // skirt: pleats, hem that smoulders
    float g=atan(p.x,p.z/.86),an=g/PI*9.,v=p.y+2.60;a=tri(an/2.)>.5?COAT:COAT*.80;
    float d=tongues(g,v,1.),d2=tongues(g,v+.10,.66),k=lumps(g,v);
    if(d<0.){a=two?C(88.,58.,176.):C(178.,66.,30.);if(d>-.016){a=hot(0.);e=1.;}}if(d2<0.){a=hot(0.);e=1.;}if(k<0.){a=DARK;e=0.;}
    float t=clamp(-p.y/2.60,0.,1.),R=mix(.285,.70,pow(t,.86))+.034*(tri(an/2.)-.5)*clamp(-p.y*1.6,0.,1.);if(length(vec2(p.x,p.z/.86))<R-.025){a=DARK;e=0.;} // inside
  }else if(uPart==2){a=two?COAT2:STRAW;if(p.y<-.45){a=two?COAT:STRAW2;a=mix(a,two?COAT2:STRAW,ln(p.y+.90,.03));}
  }else if(uPart==3){a=DARK;if(p.z>.05&&eye(p.xy)>.5){e=1.;a=hot(abs(X-.09)<.03?1.:.5);}
  }else if(uPart==4){a=STRAW;float q=length(p.xz);if(p.y<-.215&&(p.z<.06||p.y<-.235))a=p.y<-.325?STRAW2:STRAW*.86;else if(p.z>0.)a=mix(a,STRAW2,max(ln(X-.02-.9*(p.y+.20),.008)*step(p.y,-.06),ln(p.y+.05+.25*X,.007)));
  }else if(uPart==5){ // straw hat
    float q=length(p.xz),an=atan(p.x,p.z),c=.45*(1.-q/.76)-.040*sin(PI*clamp(q/.76,0.,1.));bool under=p.y<c-.006&&q<.745;
    a=under?STRAW2*.62:STRAW;float rib=ln((fract(an/PI*8.)-.5)*q*.39,.0065)*step(.07,q),rg=max(max(ln(q-.24,.008),ln(q-.43,.008)),ln(q-.62,.008));a=mix(a,under?DARK:STRAW2,max(rib,rg));if(!under&&(q>.725||q<.055))a=STRAW2;
    float b=length((p-vec3(.63,.02,.40))*vec3(1.,.5,1.))-.185;if(b<.155)a=mix(a,STRAW2*.72,.85);if(b<.085)a=DARK;if(b<.030){e=1.;a=hot(b<.012?.5:0.);}
  }else if(uPart==6){a=STRAW;float t=p.x/1.12,cy=.085*sin(t*5.2)+.05*t,v=(p.y-cy)/(.095+.045*t);a=mix(a,STRAW2,ln(abs(v)-.55,.07));float k=1.12-.11*tri(v+.2)-p.x;if(k<.26)a=STRAW2*.7;if(k<.13)a=DARK;if(k<.045){e=1.;a=hot(0.);}
  }else if(uPart==7){e=1.;a=hot(n.z*1.02-.95*p.y-.06);
  }else if(uPart==8)a=COAT;
  else if(uPart==9||uPart==15||uPart==16){a=COAT2;if(p.z<.545){a=two?COAT2*1.3:STRAW;a=mix(a,two?COAT:STRAW2,ln(fract(p.z*13.+p.x*1.4)-.5,.16));}
  }else if(uPart==10){a=COAT*1.1;if(p.z>.345)a=two?COAT2*1.15:STRAW2;if(p.z>.385)a=COAT2;
  }else if(uPart==14){a=COAT2;if(p.z<.545){a=two?COAT2*1.3:STRAW;a=mix(a,two?COAT:STRAW2,ln(fract(p.z*13.+p.x*1.4)-.5,.16));}if(uGlow==8&&p.z>.5){e=1.;a=C(255.,226.,140.);}
  }else if((uPart==11||uPart>16)&&p.y>.25&&(uGlow==2||uGlow==3||uGlow>5)){e=1.;a=uGlow==9?C(255.,226.,140.):uGlow==2||uGlow==6?C(190.,218.,255.):C(255.,128.,116.);}else if((uPart==11||uPart>16)){float c=.11*pow(clamp((p.y-.2)/1.85,0.,1.),2.); // blade: the cutting edge is -x
    if(p.y>.285){float u=p.x-c,nick=0.;for(int i=1;i<7;i+=2){float f=float(i),y=.46+.215*f+.07*sin(f*5.3);nick=max(nick,(1.-abs(p.y-y)/.030)*.030);}// old steel: three of the game's seven nicks, or the ink lines turn them into beads, dull patches, a few long scratches
      a=STEEL*.90;if(u>.012)a=STEEL2*.95;a*=1.-.10*smoothstep(.1,.5,sin(p.y*9.+u*40.)*sin(p.y*23.+1.));float w=p.y*1.3+u*3.;a*=1.-.13*step(abs(fract(w*3.)-.5),.022)*step(.35,fract(floor(w*3.)*.618));if(u<-.046+nick)a=STEEL2*.45;else if(u<-.026&&uGlow!=4&&uGlow!=5){e=1.;a=hot(0.);}}
    else if(p.y>.228)a=uGlow==1||uGlow>4?IRON*.9:C(122.,84.,54.);else if(p.y>.18)a=IRON;else if(p.y<-.18)a=IRON;else a=mix(COAT*.9,uGlow==1||uGlow>4?COAT2:STRAW2*.85,ln(tri(p.y*7.)-.25-.5*abs(sin(atan(p.x,p.z))),.16));
  }else if(uPart==12){a=DARK*1.25;if(p.y<.075||p.y>1.66)a=uGlow==1?C(58.,46.,44.):C(96.,70.,50.);if(abs(p.y-.16)<.034)a=two?COAT2:STRAW2;
  }else{a=DARK*1.15;if(p.y<-.040+.30*X&&p.z>.015&&.775*X-.632*p.y<.235&&p.y>-.275&&p.z>.16-.5*X)a=COAT2;if(length(p.xz)>.185&&p.y<-.14&&!(p.z>.05&&p.y>-.25))a=COAT;if(p.y>-.14||p.z>.05)if(p.z>.05&&p.y>-.045+.30*X&&eye(p.xy)>.5){e=1.;a=hot(abs(X-.09)<.03?1.:.5);}
    else if(p.z>0.&&p.y>.07&&min(seg(p.xy,vec2(.02,.25),vec2(.05,.16)),seg(p.xy,vec2(.05,.16),vec2(.015,.09)))<.009){e=1.;a=hot(.5);}}
  return a;}`;
