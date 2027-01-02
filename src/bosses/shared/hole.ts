/* ───── A hole run through a boss's torso ─────
   HOLE_FS goes into the fragment shader of the torso; q is the position in the torso's frame. uHo: [point on the axis, radius (0: no hole)], [axis direction, how much electricity still glows at the rim] */
import {add,cross,mul,norm} from '../../core/math.ts';
import {mesh} from '../../engine/webgl.ts';
import type {Mesh} from '../../target/types.ts';
export const HOLE_FS=`uniform vec4 uHo[2];
float holeR(float a){return 1.+.10*sin(a*3.+1.)+.07*sin(a*7.+2.6)+.045*sin(a*13.+.4);} // jagged edge, same formula as holeR() below
float holeEdge(vec3 q,out float a){ // how far outside the edge, negative inside; a: angle around the axis
  a=0.; if(uHo[0].w<=0.)return 9.;
  vec3 D=uHo[1].xyz,X=normalize(cross(vec3(0,1,0),D)); q-=uHo[0].xyz; q-=D*dot(q,D); a=atan(dot(q,cross(D,X)),dot(q,X)); return length(q)-uHo[0].w*holeR(a);
}
vec3 holeBurn(vec3 c,float d,float a,float lip,vec3 rim,float ember){ // the armor around the hole, d outside the edge: scorched, a torn lip, cracks of electricity radiating out that cool down. lip, rim: where that lip is and its color, it is what the body is made of; ember: how much keeps glowing in the char
  vec2 w=vec2(cos(a),sin(a)); float e=uHo[1].w,b=vn(w*9.+d*30.),z=0.;
  c=mix(c,mix(vec3(.004,.002,.0015),vec3(.030,.014,.006),smoothstep(.6,.85,b)),1.-smoothstep(.06,.12,d+.09*(vn(w*6.+d*14.)-.5)));
  for(int i=0;i<2;i++){ float f=float(i),N=9.+8.*f,k=(a/6.2831853+.5)*N+(vn(w*3.+d*9.+f*7.)-.5)+(abs(fract(d*13.+f*.4+vn(w*5.))-.5)-.25)*1.3,ln=(.32-.13*f)*(.45+.75*h1(mod(floor(k),N)+f*20.)),t=.007*(1.-d/ln)+.001;
    z=max(z,(1.-smoothstep(t,t+.005,abs(fract(k)-.5)/N*6.2831853*(d+uHo[0].w)))*step(d,ln)); }
  c=mix(c,vec3(.008,.004,.003),z*.8);
  c+=(vec3(.10,.50,1.)*z*1.7+vec3(.6,.85,1.)*z*max(e-.35,0.)+vec3(.03,.22,.9)*exp(-d*22.)*.6)*min(e,1.4)*(1.-lip);
  c=mix(c,rim,lip);
  return c+vec3(.9,.22,.02)*exp(-abs(d-.035)*70.)*smoothstep(.45,.8,b)*(1.-.5*min(e,1.))*.9*ember; // embers left in the char
}
vec3 holeBurn(vec3 c,float d,float a){ // in wood: a splintered lip
  vec2 w=vec2(cos(a),sin(a)); return holeBurn(c,d,a,1.-smoothstep(.018,.024,d-.045*pow(vn(w*13.+3.),3.)),mix(vec3(.16,.060,.015),vec3(.85,.52,.21),vn(w*31.+d*40.))+vec3(.1,.4,1.)*.35*min(uHo[1].w,1.),1.);
}
float holeSkin(vec3 q,vec3 c,vec3 r){vec2 u=(q.xy-c.xy)/r.xy; return r.z*sqrt(max(1.-dot(u,u),0.));}
vec3 holeWall(vec3 q,vec3 n,float a){ // the inside of the hole: splintered wood, the grain running along the axis, burnt black at both mouths
  vec3 P=vec3(abs(q.x),q.yz); vec2 w=vec2(cos(a),sin(a));
  float front=max(max(holeSkin(q,vec3(0,.44,0),vec3(.56,.40,.35)),holeSkin(q,vec3(0,-.20,0),vec3(.39,.52,.34))),.20+holeSkin(P,vec3(.20,.46,0),vec3(.24,.24,.20))),
    back=min(-holeSkin(q,vec3(0,.44,0),vec3(.56,.40,.39)),-holeSkin(q,vec3(0,-.20,0),vec3(.39,.52,.34))), // roughly where the two skins are
    in_=max(min(front-q.z,q.z-back),0.),s=vn(w*13.+vec2(q.z*2.,0.)),r=sin(a*23.+5.*vn(w*4.+q.z*3.)+q.z*5.);
  vec3 c=mix(vec3(.20,.080,.022),vec3(.72,.43,.17),s); c*=mix(.38,1.,smoothstep(-.75,.1,r)); c=mix(c,vec3(.95,.68,.34),smoothstep(.72,.9,vn(w*29.+q.z*1.5))); // growth rings and pale splinters
  c*=1.-.55*smoothstep(.04,.30,in_);
  c=mix(vec3(.014,.008,.006),c,smoothstep(.015,.075,in_-.05*vn(w*11.+7.)));
  return c*(diffuse(n)+ambient(n))*.95+(vec3(.03,.30,1.)*(.12+.9*exp(-in_*14.))+vec3(.4,.7,1.)*smoothstep(.75,.95,vn(w*19.+q.z*9.))*.6)*uHo[1].w;
}
`;
export interface Hole { r: number; p: number[]; d: number[]; glow: number }
export const holeR=(a:number)=>1+.10*Math.sin(a*3+1)+.07*Math.sin(a*7+2.6)+.045*Math.sin(a*13+.4);
/** The wall of the hole: a tube whose every line runs from the front skin to the back skin. sdf: the torso's distance function, marched along the axis from both ends */
export function holeMesh(sdf:(x:number,y:number,z:number)=>number,{p,d,r}:Hole):Mesh{
  const X=norm(cross([0,1,0],d)),Y=cross(d,X),COLS=64,ROWS=8,P:number[]=[],N:number[]=[],I:number[]=[],ends:number[][]=[],inside=(q:number[])=>sdf(q[0],q[1],q[2])<0;
  const skin=(o:number[],s:number)=>{for(let t=-1.2;t<1.2;t+=.04)if(inside(add(o,mul(d,s*t)))){let a=t-.04,b=t;for(let i=0;i<5;i++){const m=(a+b)/2;if(inside(add(o,mul(d,s*m))))b=m;else a=m}return s*b}return 0};
  for(let j=0;j<=COLS;j++){const a=j/COLS*2*Math.PI,n=add(mul(X,Math.cos(a)),mul(Y,Math.sin(a))),o=add(p,mul(n,r*1.015*holeR(a)));ends.push([skin(o,1),skin(o,-1),...o,...n])}
  for(let i=0;i<=ROWS;i++)for(const[t0,t1,x,y,z,nx,ny,nz]of ends){const t=t0+(t1-t0)*i/ROWS;P.push(x+d[0]*t,y+d[1]*t,z+d[2]*t);N.push(-nx,-ny,-nz)}
  for(let i=0;i<ROWS;i++)for(let j=0;j<COLS;j++){const a=i*(COLS+1)+j,b=a+COLS+1;I.push(a,b,a+1,b,b+1,a+1)}
  return mesh(P,N,I,undefined) as Mesh;
}
