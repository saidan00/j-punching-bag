/* ───── The Guardian's arena: a temple yard on a rainy night ─────
   One pass over the screen in place of the gym background. The still parts are pictures (arena-art.ts) standing at their real distance, so they shift against each other when the player steps aside; the sky, the rain, the mist, the wet floor and its reflections are worked out here.
   Phase 1 is jade and amber, apart from the blue-black armor. In phase 2 sky, mist and every lamp turn violet with the storm.
   Nothing here may flash, only the three tells do: light in the clouds swells slowly, and there is no lightning */
import {REDUCED} from '../../core/base.ts';
import {later} from '../../engine/bake.ts';
import {BG_VS,NOISE,bgVAO,gl,glc as canvas,program} from '../../engine/webgl.ts';
import {view} from '../../engine/view.ts';
import {game as shared} from '../../scenes/game.ts';
import {mix3} from '../../core/math.ts';
import {stage} from '../../target/target.ts';
import {FAR,PROPS,paintFar,paintProps} from './arena-art.ts';
import {birdOn} from './paint.ts';
import type {Program} from '../../target/types.ts';
const glc=canvas as HTMLCanvasElement,game=shared as unknown as {flash:number;wave:number;heat:number};
const f=(v:number)=>v.toFixed(4),[PW,PH]=PROPS.size;
/** A call that draws one pair of props. x, z: where it stands; lod: how blurred; fog: how far it sinks into the mist */
const put=(name:'drum'|'lantern'|'banner',x:number,z:number,fog:number)=>{const p=PROPS[name];return`prop(c,ro,d,${f(x)},${f(z)},vec4(${f(p.x+p.w/2)},${f(p.w/2-2)},${f(p.foot)},${f(p.k)}),lod,${f(fog)},${name==='banner'?'1.':'0.'});`};
const ARENA=`#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes,uDark; uniform vec4 uV,uS; uniform mat3 uAx; uniform vec3 uO,uFx; uniform float uGray; uniform sampler2D uFar,uLight,uProp,uN,uBird;
// uV: half the view across and up, how far the picture is moved right and up; uS: clock, phase 2 (0 to 1), pixels for one unit at distance 1, rain; uFx: hit flash, shock wave, heat; uDark: as in the gym shader
${NOISE}
const float FL=-2.40; // the floor, where the hem of the armor ends
float T,P2; vec3 MIST,DEEP,PALE,LAMP;
float ns(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return textureLod(uN,(i+k+.5)/256.,0.).r;}
vec3 back(vec3 ro,vec3 d,float lod){ // everything behind the yard
  vec2 a=d.xy/-d.z; float up=max(a.y,0.);
  vec2 q=vec2(a.x,1.)*(.62/(up+.20))*vec2(1.5,1.); q.x-=T*.045; q.y+=T*.018; // a low ceiling of clouds drawing overhead
  float w=ns(q*1.3+4.),n=ns(q*1.6+w*1.5)*.50+ns(q*3.7+w*2.1+9.)*.30+ns(q*8.3+21.)*.20;
  vec2 e=(a-vec2(.03,.33))*vec2(1.,1.7); float eye=exp(-dot(e,e)*7.),swell=.88+.12*sin(T*.55+w*5.);
  vec3 c=mix(DEEP,PALE,smoothstep(.30,.80,n)*(.34+.66*eye)*swell); c+=PALE*eye*.20+MIST*.30*exp(-up*6.);
  if(P2>0.){float v=abs(ns(q*2.3+w*2.6-T*.05)-.5),m=smoothstep(.42,.75,n+.18*eye);c+=P2*m*(vec3(.50,.30,1.)*exp(-v*26.)*.55+vec3(.85,.75,1.)*smoothstep(.022,.0,v)*.30)*swell*(.35+.65*eye);} // thunder crawling inside the clouds, steady
  vec3 p=ro+d*((-35.-ro.z)/d.z); vec2 b=p.xy/40.*1000.,uv=vec2(b.x/2000.+.5,(b.y-(${f(FAR.y0)}))/${f(FAR.y1-FAR.y0)}); uv.x=1.-abs(1.-abs(uv.x));
  float mist=ns(vec2(b.x*.010-T*.16,b.y*.030+T*.03))*.6+ns(vec2(b.x*.024+T*.10,b.y*.06))*.4;
  if(uv.y<1.&&uv.y>0.){vec4 t=textureLod(uFar,uv,lod); t.rgb*=mix(vec3(1.02,.84,1.08),vec3(1.20,.52,1.06),P2); c=c*(1.-t.a)+mix(t.rgb,MIST*t.a,.10+.16*smoothstep(300.,420.,abs(b.x)));
    float l=textureLod(uLight,uv,lod>0.?lod+1.3:0.).r; c=mix(c,LAMP*(.55+.50*l),min(l*1.15,1.));}
  float m=smoothstep(150.,-50.,b.y)*(.20+.85*mist); c=mix(c,MIST,clamp(m,0.,.86));
  return c+mix(MIST,vec3(.30,.27,.52),.35*(1.-P2))*.34*exp(-dot(a*vec2(2.6,2.1)-vec2(0,.25),a*vec2(2.6,2.1)-vec2(0,.25))*3.); // brighter air right behind the boss, so its outline stands out
}
void prop(inout vec3 c,vec3 ro,vec3 d,float x,float z,vec4 B,float lod,float fog,float cloth){ // B: middle, half width and foot in the picture, pixels for one unit
  float t=(z-ro.z)/d.z; vec3 p=ro+d*t; float h=p.y-FL,X=abs(p.x)-x; if(h<0.||h*B.w>B.z-1.)return;
  if(cloth>0.){float k=smoothstep(7.4,3.,h)*smoothstep(.82,.2,X);X+=k*uS.w*(.07*sin(h*1.9+T*2.1+step(0.,p.x)*1.7)+.05*sin(h*3.7+T*3.3));}
  if(abs(X)*B.w>B.y)return;
  vec4 s=textureLod(uProp,vec2(B.x+X*B.w,${f(PH)}-B.z+h*B.w)/vec2(${f(PW)},${f(PH)}),lod+log2(max(B.w*-z/uS.z*1.35,1.)));
  float warm=smoothstep(.42,.62,s.r-s.b); // the lit window of a lantern, not bronze
  s.rgb=mix(s.rgb*mix(vec3(1.02,.88,1.06),vec3(1.16,.70,1.22),P2),LAMP*s.r,warm*s.a);
  c=c*(1.-s.a)+mix(s.rgb,MIST*s.a,fog*(1.-warm)*(.65+.35*smoothstep(1.6,0.,h)));
}
void props(inout vec3 c,vec3 ro,vec3 d,float lod){
  {vec3 p=ro+d*((-12.-ro.z)/d.z);vec2 g=vec2(abs(p.x)-5.25,p.y-FL-2.03); // light of the stone lanterns in the wet air; on the floor it is drawn out into a long streak
    c+=lod>0.?LAMP*(.95*exp(-g.x*g.x*9.-abs(g.y)*.75)+.16*exp(-g.x*g.x*.5-abs(g.y)*.5)):LAMP*(.34*exp(-dot(g,g)*1.3)+.10*exp(-dot(g,g)*.18));}
  ${put('lantern',5.25,-12,.30)}
  ${put('banner',6.35,-8,.20)}
  ${put('drum',5.35,-6,.10)}
}
float line(float d,float w,float px){return clamp((w-abs(d))/px+.5,0.,1.)*min(1.,w*2./px);} // never thinner than a pixel, only fainter
vec3 yard(vec3 ro,vec3 d){
  float t=(FL-ro.y)/d.y; vec3 p=ro+d*t; float far=-p.z+5.,px=t/uS.z*1.2,pz=px*t/max(ro.y-FL,.1); // px, pz: size of a pixel across and along the floor
  vec2 g=p.xz/1.35; g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g),k=abs(fract(g)-.5)*1.35; float h=h2(id),fd=smoothstep(.9,.25,pz);
  float seam=max(line(k.x-.675,.022,px),line(k.y-.675,.022,pz)),rough=ns(p.xz*2.3)*.6+ns(p.xz*7.)*.4;
  vec3 c=mix(vec3(.062,.104,.155),vec3(.112,.165,.225),mix(.5,h,fd)*.65+rough*.35); c=mix(c,vec3(.025,.055,.075),seam*.85);
  const float RING=1.15; vec2 q=(p.xz-vec2(0,-.07))/RING; float r=length(q),a=atan(q.x,q.y),ink=0.,pr=mix(px,pz,abs(q.y)/max(r,.01))/RING,pa=mix(pz,px,abs(q.y)/max(r,.01))/RING; // the face of a drum carved into the stone. Its middle is the axis of the boss (BACK in body.ts); RING: its size, as large as fits between the two drums
  if(r<6.3){ink=line(r-6.05,.045,pr)+line(r-5.75,.025,pr)+line(r-4.85,.025,pr)+line(r-3.0,.03,pr)+line(r-2.7,.02,pr);
    ink+=line((fract(a*60./6.2831853)-.5)*6.2831853/60.*r,.10,pa)*step(abs(r-5.3),.36);
    float w=3.14159265/12.,s=abs(mod(a+w,2.*w)-w); ink+=clamp((mix(2.35,.75,s/w)-r)/pr+.5,0.,1.)*.8;
    float A=mod(a,.78539816)-.39269908; vec2 b=vec2(A*3.92/3.05,(r-3.92)/1.16); if(abs(b.x)<.5&&abs(b.y)<.5)ink+=textureLod(uBird,b+.5,log2(max(max(pa*1200./3.05,pr*440./1.16),1.))).r*.9;} // eight Lac birds
  c=mix(c,vec3(.20,.40,.40)*mix(vec3(1.),vec3(1.1,.62,1.6),P2),min(ink,1.)*.42);
  float pool=smoothstep(.44,.70,ns(p.xz*.42+3.)*.7+ns(p.xz*1.3)*.3),wet=max(pool,.62+.25*rough-.3*seam); vec2 rip=vec2(0);
  if(far<19.)for(int i=0;i<2;i++){vec2 s=p.xz*(i<1?1.25:1.9)+float(i)*7.3,j=floor(s),u=fract(s)-.5; float z=h2(j+.5),age=fract(T*.85+z*7.),n=floor(T*.85+z*7.); u-=(vec2(h2(j+n),h2(j-n))-.5)*.5; float l=length(u),R=age*.42; rip+=u/max(l,.01)*smoothstep(.055,0.,abs(l-R))*(1.-age)*smoothstep(19.,8.,far);} // rings of the drops
  float fr=.07+.93*pow(1.-min(-d.y,1.),5.); vec3 ro2=vec3(ro.x,2.*FL-ro.y,ro.z),d2=normalize(vec3(d.x,-d.y,d.z)+vec3((rough-.5)*.016+rip.x*.030,(ns(p.xz*vec2(1.3,1.7))-.5)*.05*(1.-.7*pool)*fd+rip.y*.03,0.));
  float lod=3.2-1.4*pool; vec3 m=back(ro2,d2,lod); props(m,ro2,d2,lod);
  c=c*mix(vec3(1.),vec3(1.05,.78,1.30),P2)*(1.-.35*pool)+m*wet*(fr*1.15+.10)+PALE*length(rip)*.16;
  c+=LAMP*.11*exp(-pow((p.x)/7.,2.))*smoothstep(-10.,-33.,p.z);
  c+=mix(vec3(.150,.085,.330),vec3(.300,.140,.560),P2)*(.35+.65*wet)*(exp(-dot(p.xz,p.xz)*.085)+.35*exp(-p.x*p.x*1.6-max(-p.z,0.)*.16)); // the storm inside the boss shines on the wet stone
  return mix(c,MIST,(1.-exp(-max(far-9.,0.)*.030))*(.72+.45*ns(p.xz*.20+vec2(-T*.22,0.))));
}
float rain(vec2 p,float n,float v,float sd){ // one sheet of falling drops
  p.x+=p.y*.085; p*=vec2(n,n*.085); float i=floor(p.x),h=h1(i+sd); p.y+=T*v*(.85+.3*h)+h*17.; float j=floor(p.y),k=h2(vec2(i,j)+sd),y=fract(p.y),x=abs(fract(p.x)-.5-.3*(k-.5));
  return step(.45,k)*smoothstep(.10,.0,x)*smoothstep(0.,.10,y)*smoothstep(.15+.55*k,.10,y);
}
void main(){
  T=uS.x; P2=uS.y; MIST=mix(vec3(.180,.295,.395),vec3(.245,.135,.395),P2); DEEP=mix(vec3(.030,.058,.108),vec3(.060,.020,.110),P2); PALE=mix(vec3(.290,.440,.575),vec3(.500,.250,.800),P2); LAMP=mix(vec3(1.,.55,.23),vec3(.66,.38,1.),P2);
  vec2 u=gl_FragCoord.xy/uRes*2.-1.; vec3 d=normalize(uAx*vec3((u-uV.zw)*uV.xy,-1.)),c; d.z=min(d.z,-.05);
  // The floor ends where the temple stands. That line lies lower in the view the higher the eyes are: 2.40 when standing, far less when the player lies on the floor (throw.ts), and a fixed line would leave drums and lanterns hanging in the air
  c=d.y<-.0605*clamp((uO.y-FL)/2.40,.01,1.)&&(FL-uO.y)/d.y<(-35.-uO.z)/d.z?yard(uO,d):back(uO,d,0.); props(c,uO,d,0.);
  vec2 s=(gl_FragCoord.xy-uRes*.5)/max(uRes.y,uRes.x*.6); c+=mix(PALE,vec3(1.),.35)*uS.w*(rain(s,46.,4.6,3.)*.20+rain(s*1.03+.3,82.,5.4,17.)*.13+rain(s+.7,140.,6.2,41.)*.08);
  float r=length(u*vec2(.85,.75)); c*=1.-.42*smoothstep(.62,1.35,r);
  c*=1.-.55*uFx.z; // a finisher is playing: the yard goes dark and keeps its colors. The gym turns red here, but red would wipe out jade and violet, and leave the boss lit by a light that is not there
  float m=length((gl_FragCoord.xy-uRes*.5)/min(uRes.x,uRes.y)); c=mix(c,vec3(1.,.62,.36),uFx.x*.28*smoothstep(1.,0.,m)); c*=1.-.82*uDark.y;
  if(uFx.y>0.)c=mix(c,vec3(1.),smoothstep(.13,0.,abs(m-uFx.y*1.7))*(1.-uFx.y));
  if(uGray>0.)c=mix(c,vec3(dot(c,vec3(.30,.55,.15))*.80),uGray);
  o=vec4(c,1.)*uDark.x;
}`;
export const arenaP=program(BG_VS,ARENA);

/* The pictures. Units 9 to 12, see "Texture units" in docs/code/effects.md */
const tex:WebGLTexture[]=[];
function keep(i:number,c:HTMLCanvasElement,one=false){
  const t=tex[i]=gl.createTexture();gl.activeTexture(gl.TEXTURE9+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,one?gl.R8:gl.RGBA,one?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);
}
later('guardian',()=>{const[a,b]=paintFar();keep(0,a);keep(1,b,true)});
later('guardian',()=>keep(2,paintProps()));
later('guardian',()=>{const n=256,D=new Uint8Array(n*n);for(let i=0;i<D.length;i++)D[i]=Math.random()*256;gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,tex[3]=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,D);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);gl.activeTexture(gl.TEXTURE0)});

/* The light of the arena. One plan for everything that stands in it, so the boss belongs to the picture behind it. From strong to weak:
   1. the storm sky, high up and a little in front: cold, lets face and hands be read (arenaSun)
   2. the bright clouds behind the temple: a cold edge on crest, helmet and shoulders (BACK, in paint.ts)
   3. the two stone lanterns, behind it on both sides: a warm edge on its flanks (SIDE, in paint.ts)
   4. its own core: violet on its chest, and on the wet floor around it (yard() above) */
export const arenaSun=(two:number)=>({from:[-.50,.82,.28],c:mix3([.44,.60,.74],[.56,.42,.86],two),air:mix3([.085,.130,.180],[.120,.080,.215],two),k:.64*stage.dark,skin:1.1}); // k: a third of the gym lamps stays, they draw the crisp highlights on metal. skin: times k, so bare hands follow for 70%; at 100% they turn pink in phase 2
export const arenaEdges=(two:number)=>({back:mix3([.30,.58,.82],[.50,.24,1.00],two),side:mix3([2.10,.66,.13],[.80,.20,1.60],two)});

/** Draws the arena over the whole screen. Depth is set up by render(). two: 0 phase 1, 1 phase 2 */
export function drawArena(clock:number,two:number){
  const u=(arenaP as unknown as Program).u;gl.bindVertexArray(bgVAO);gl.useProgram(arenaP.p);
  tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE9+i);gl.bindTexture(gl.TEXTURE_2D,t)});birdOn(u.uBird!);
  gl.uniform1i(u.uFar!,9);gl.uniform1i(u.uLight!,10);gl.uniform1i(u.uProp!,11);gl.uniform1i(u.uN!,12);
  const S=glc.height*view.k/(2*view.tan);gl.uniform2f(u.uRes!,glc.width,glc.height);gl.uniform4f(u.uV!,view.tan*view.aR,view.tan/view.k,view.side,1-view.k);gl.uniform4f(u.uS!,clock%4096,two,S,REDUCED?.35:1);
  gl.uniformMatrix3fv(u.uAx!,false,(view.axes as unknown as number[][]).flat());gl.uniform3fv(u.uO!,view.cam);gl.uniform3f(u.uFx!,REDUCED?0:game.flash,REDUCED?0:game.wave,game.heat);gl.uniform2f(u.uDark!,stage.dark,stage.dark*stage.blink);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
