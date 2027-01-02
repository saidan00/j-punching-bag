// Draws a boss as a flat technical picture: real shapes, flat colors, ink lines. Made for the blueprints of boss 3 and later; those of boss 1 and 2 still carry their own copy
export type V=number[];export const add=(a:V,b:V)=>a.map((v,i)=>v+b[i]),sub=(a:V,b:V)=>a.map((v,i)=>v-b[i]),mul=(a:V,k:number)=>a.map(v=>v*k),dot=(a:V,b:V)=>a.reduce((s,v,i)=>s+v*b[i],0),len=(a:V)=>Math.sqrt(dot(a,a)),norm=(a:V)=>mul(a,1/len(a)),cross=(a:V,b:V)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const mat=(x:V,y:V,z:V,p:V)=>new Float32Array([...x,0,...y,0,...z,0,...p,1]);
export const frame=(z:V,up:V)=>{z=norm(z);const x=norm(cross(up,z));return[x,cross(z,x),z]};
export type Mesh={P:ArrayLike<number>,N:ArrayLike<number>,A:ArrayLike<number>,I:ArrayLike<number>};export type Item=[string,Float32Array,number?]; // part, where it stands, which glow
const VS=`#version 300 es
in vec3 aP,aN;in float aA;uniform mat4 uVP,uL;out vec3 vW,vN,vL,vLN,vH;out float vA;void main(){vec4 w=uL*vec4(aP,1);vL=aP;vLN=aN;vW=w.xyz;vN=mat3(uL)*aN;vA=aA;vH=vec3(0);gl_Position=uVP*w;}`;
const BVS=`#version 300 es
in vec2 aP;out vec2 vP;void main(){vP=aP*.5+.5;gl_Position=vec4(aP,0,1);}`,LFS=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform sampler2D uA,uB;uniform vec2 uPx;uniform float uW,uFill;
void main(){vec2 t=uPx;vec4 a=texture(uA,vP),b=texture(uB,vP);float big=0.,mid=0.,thin=0.,det=0.;
  for(int i=0;i<16;i++){float g=float(i)*.3926991;vec2 d=vec2(cos(g),sin(g));vec4 A=texture(uA,vP+d*t*uW*2.3);if((A.a>0.)!=(a.a>0.))big=1.;}
  for(int i=0;i<8;i++){float g=float(i)*.3926991;vec2 d=vec2(cos(g),sin(g))*t*uW;vec4 A=texture(uA,vP+d*1.25),C=texture(uA,vP-d*1.25),B=texture(uB,vP+d*1.25),D=texture(uB,vP-d*1.25);
    if(a.a>0.&&A.a>0.&&C.a>0.){if(abs(B.w+D.w-2.*b.w)>.030)mid=1.;if(abs(A.a-C.a)>.02)thin=1.;if(dot(normalize(B.xyz),normalize(D.xyz))<.72)thin=1.;vec3 q=abs(texture(uA,vP+d*.7).rgb-texture(uA,vP-d*.7).rgb);if(max(q.r,max(q.g,q.b))>.11)det=1.;}}
  float l=max(max(big,mid*.95),max(thin*.72,det*.50));vec3 f=a.rgb;float vi=max(step(.995,f.r),step(.995,f.b));f*=mix(.74+.26*max(dot(normalize(b.xyz+1e-5),normalize(vec3(-.45,.6,.65))),0.),1.,vi);
  vec3 c=mix(f,vec3(.93,.97,1.),l);float al=max(l,a.a>0.?uFill:0.);o=vec4(c*al,al);}`;
/* colors: GLSL with "vec3 paint(vec3 p,vec3 n,out float e)": p on the part, n facing the viewer, e above .5 for things that glow. It may read uPart (order of parts) and uGlow. A glowing color has red at 1 or blue at 1 */
export function plates(colors:string,parts:Record<string,()=>Mesh>){
const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})!;
const FS=`#version 300 es
precision highp float;in vec3 vW,vN,vL,vLN,vH;in float vA;layout(location=0) out vec4 o;layout(location=1) out vec4 o1;uniform int uPart,uGlow;uniform mat3 uR;
#define C(r,g,b) (vec3(r,g,b)/255.)
${colors}
void main(){float e;vec3 n=normalize(vN)*uR,c=paint(vL,n,e);o=vec4(c,float(uPart+1)/32.);o1=vec4(n,dot(vW,uR[2]));if(e>.5)o1.xyz=vec3(0,0,1);}`;
const prog=(v:string,f:string)=>{const p=gl.createProgram()!;for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]as[number,string][]){const h=gl.createShader(t)!;gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h)!);gl.attachShader(p,h)}['aP','aN','aA'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return{p,u:(n:string)=>gl.getUniformLocation(p,n)}};
const P=prog(VS,FS),LP=prog(BVS,LFS),NAMES=Object.keys(parts),mesh:Record<string,{v:WebGLVertexArrayObject,n:number}>={};
for(const k of NAMES){const r=parts[k]!(),d={P:new Float32Array(r.P),N:new Float32Array(r.N),A:new Float32Array(r.A),I:new Uint32Array(r.I)},v=gl.createVertexArray()!;gl.bindVertexArray(v);([[d.P,3],[d.N,3],[d.A,1]]as[Float32Array,number][]).forEach(([a,n],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d.I,gl.STATIC_DRAW);mesh[k]={v,n:d.I.length}}
const quad=gl.createVertexArray()!;gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.getExtension('EXT_color_buffer_float');
/* Orthographic view: px per unit k, screen centre (cx,cy) in units. With eye it is what the player sees instead: a camera eye.z in front of the boss, half as high as eye.tan per unit of distance, nothing nearer than about half a unit unless near says so; yaw, k, cx and cy then do nothing */
return function plate(to:HTMLCanvasElement,yaw:number,k:number,cx:number,cy:number,list:Item[],eye?:{z:number;tan:number;near?:number}){if(eye)yaw=0;const far=18,n=eye?.near,za=n?(far+n)/(far-n):1.1,zb=n?2*far*n/(far-n):1.1;const S=2,w=to.width*S,h=to.height*S;cv.width=w;cv.height=h;
  const x=[Math.cos(yaw),0,-Math.sin(yaw)],y=[0,1,0],z=[Math.sin(yaw),0,Math.cos(yaw)],sx=2*k/to.width,sy=2*k/to.height,E=eye&&1/eye.tan,VP=new Float32Array(E?[E*to.height/to.width,0,0,0,0,E,0,0,0,0,-za,-1,0,0,za*eye!.z-zb,eye!.z]:[x[0]*sx,y[0]*sy,-z[0]/4,0,x[1]*sx,y[1]*sy,-z[1]/4,0,x[2]*sx,y[2]*sy,-z[2]/4,0,-cx*sx,-cy*sy,0,1]);
  const T=[gl.RGBA8,gl.RGBA16F].map(f=>{const t=gl.createTexture()!;gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);return t});
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);T.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P.p);gl.uniformMatrix4fv(P.u('uVP'),false,VP);gl.uniformMatrix3fv(P.u('uR'),false,[...x,...y,...z]);
  for(const[n,m,glow=0]of list){gl.uniform1i(P.u('uGlow'),glow);gl.uniform1i(P.u('uPart'),NAMES.indexOf(n));gl.uniformMatrix4fv(P.u('uL'),false,m);gl.bindVertexArray(mesh[n].v);gl.drawElements(gl.TRIANGLES,mesh[n].n,gl.UNSIGNED_INT,0)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(LP.p);T.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE0);gl.uniform1i(LP.u('uA'),0);gl.uniform1i(LP.u('uB'),1);gl.uniform2f(LP.u('uPx'),1/w,1/h);gl.uniform1f(LP.u('uW'),S*.85);gl.uniform1f(LP.u('uFill'),eye?1:.90);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);
  const c=to.getContext('2d')!;c.imageSmoothingQuality='high';c.drawImage(cv,0,0,to.width,to.height);T.forEach(t=>gl.deleteTexture(t));gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(rb)}
}
