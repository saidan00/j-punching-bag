// Blueprints of the Fire Swordsman, one sheet for each phase (data-phase on the body). Redraw: node docs/bosses/swordsman/source/draw.mjs
import {add,cross,dot,frame,len,mat,mul,norm,plates,sub,type Item,type V} from '../../shared/plate.ts';import {HAT,PARTS} from './body.bake.ts';import {COLORS} from './colors.ts';
const plate=plates(COLORS,PARTS),X:V=[1,0,0],Y:V=[0,1,0],Z:V=[0,0,1];
/* ── Standing as in the game (STAND in src/bosses/swordsman/body.ts), only upright: the sword across the body, the wrists stiff.
   The hat sits a little higher than there (.06): the player looks up at it, these views look straight ahead, and the rim must hide as much of the eyes in both ── */
const HEAD:V=[0,1.10,.03],HATY=1.180,roof=(q:number)=>HAT.H*(1-q/HAT.R)-.040*Math.sin(Math.PI*Math.min(1,q/HAT.R));
// a lock of fire at p, pointing along d, l long, w wide
const fire=(p:V,d:V,l:number,w:number,g:number,side:V=[1,0,0]):Item=>{const y=norm(d),x=norm(sub(side,mul(y,dot(side,y))));return['flame',mat(mul(x,w),mul(y,l),mul(cross(x,y),w),p),g]};
const rim=(a:number,q:number):V=>[Math.sin(a)*q,HATY+roof(q)-.01,.0+Math.cos(a)*q];
const HATPART:Item[]=[['hat',mat(X,Y,Z,[0,HATY,0])],fire(rim(.66,.66),[.34,1,-.1],.20,.23,0),fire(rim(1.00,.55),[.38,1,-.1],.26,.29,0),fire(rim(1.36,.68),[.46,1,-.1],.18,.21,0)];
const tailAt=(p:V,d:V,k:number):Item=>{const x=norm(d),y=norm(sub(Y,mul(x,dot(Y,x))));return['tail',mat(mul(x,k),mul(y,k),mul(cross(x,y),k),p)]};
const D1=norm([.80,.27,-.50]),D2=norm([.80,-.24,-.56]),P1:V=[.15,.81,-.14],P2:V=[.09,.75,-.18];
const SCARF:Item[]=[tailAt(P1,D1,1),tailAt(P2,D2,.80),fire(add(P1,add(mul(D1,.99),[0,-.04,0])),[.8,.50,-.3],.18,.24,0),fire(add(P2,add(mul(D2,.80),[0,-.05,0])),[.7,.35,-.5],.15,.20,0)];
const body=(g:number):Item[]=>{const o:Item[]=[['torso',mat(X,Y,Z,[0,0,0]),g],['skirt',mat(X,Y,Z,[0,-.42,0]),g],['knot',mat(X,Y,Z,[0,0,0]),g]];
  for(const s of[-1,1]){const L1=.56,L2=.66,Sh:V=[s*.43,.545,0],F:V=s<0?[-.44,-.20,.66]:[.52,-.10,.44],d=sub(F,Sh),l=Math.min(len(d),L1+L2-.01),z=norm(d),c=(L1*L1+l*l-L2*L2)/(2*L1*l);let po:V=[s*.75,-.75,-.60];po=norm(sub(po,mul(z,dot(po,z))));
    const E=add(Sh,add(mul(z,L1*c),mul(po,L1*Math.sqrt(1-c*c)))),U=frame(sub(E,Sh),[0,1,.01]),W=norm(sub(F,E)),S=frame(W,norm(sub(Y,mul(po,.30))));
    o.push(['up',mat(U[0]!,U[1]!,U[2]!,Sh)],['sleeve',mat(S[0]!,S[1]!,S[2]!,E),g]);
    if(s<0){let t:V=[.88,.50,.10];t=norm(sub(t,mul(W,dot(t,W))));const x=mul(t,-1),y=cross(x,W);o.push(['fore',mat(x,y,W,E),g]); // the mesh is a left hand: mirrored here. It only rolls around the forearm, so the blade stands square to it, edge over the knuckles
      const bx=mul(W,-1);o.push(['sword',mat(bx,t,cross(bx,t),add(E,add(mul(W,.715),mul(y,-.01)))),g]);}
    else{let x:V=[.15,.1,-1];x=norm(sub(x,mul(W,dot(x,W))));o.push(['fore',mat(x,cross(W,x),W,E),g]);}}
  const y=norm([.40,-.66,-.58]),x=norm(sub(mul(y,dot([0,1,0],y)),[0,1,0]));o.push(['sheath',mat(x,y,cross(x,y),[.279,-.261,.146]),g]); // the sheath bends toward its own +x: down
  return o};
const face:Item[]=[['head',mat(X,Y,Z,HEAD)],['wrap',mat(X,Y,Z,HEAD)]],ONE=[...body(0),...face,...HATPART,...SCARF];
// angle from straight up, length, width, how far it leans back, where on the head
const hair=([[0,.60,.52,.30,.05],[.42,.50,.46,.30,.03],[-.42,.48,.46,.30,.03],[.86,.38,.40,.35,0],[-.86,.40,.40,.35,0],[.16,.58,.50,.85,-.06],[.66,.46,.44,.80,-.07],[-.60,.48,.44,.80,-.07],[-.05,.50,.46,1.6,-.13],[.62,.40,.40,1.5,-.12],[-.62,.40,.40,1.5,-.12],[0,.36,.38,3.2,-.165]]as number[][]).map(([a,l,w,b,z]:any,i)=>{const r=Math.sqrt(1-z*z/.045);
  return fire([Math.sin(a)*.150*r,1.10+.030+Math.cos(a)*.185*r,.03+z],[Math.sin(a),Math.cos(a),-b],l,w,1,[i%2?-1:1,0,0])});
const COAL:Item[]=[['coal',mat(X,Y,Z,HEAD),1],...hair],TWO=[...body(1),...COAL],TOPY=1.87;
/* ── The sheet: 2400 x 1980, the four views at one scale and on one floor line, close-ups below ── */
const SECOND=document.body.dataset.phase==='2',K=214,W=2400,TOP=212,top=1.97,FLOOR=-3.02,Yp=(y:number)=>TOP+(top-y)*K,CW=620,CHh=Math.ceil((top-FLOOR)*K)+24,DPR=2;
const sheet=document.querySelector<HTMLElement>('#bp')!,svg=document.querySelector<SVGSVGElement>('#ink')!;let s='';
const T=(x:number,y:number,t:string,z=22,a='start',o='')=>{s+=`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" ${o}>${t}</text>`},L=(x1:number,y1:number,x2:number,y2:number,o='')=>{s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${o}/>`};
const view=(x:number,y:number,w:number,h:number,yaw:number,k:number,cx:number,cy:number,l:Item[])=>{const c=document.createElement('canvas');c.width=w*DPR;c.height=h*DPR;c.style.cssText=`left:${x-w/2}px;top:${y}px;width:${w}px;height:${h}px`;sheet.insertBefore(c,svg);plate(c,yaw,k*DPR,cx,cy,l)};
const VIEWS=[{yaw:0,x:470,n:'FRONT',d:'what the player sees'},{yaw:Math.PI,x:1120,n:'BACK',d:SECOND?'coat split down the spine':'flame badge, knot of the sash'},{yaw:Math.PI/2,x:1620,n:'ITS LEFT SIDE',d:'the side of the sheath'},{yaw:-Math.PI/2,x:2100,n:'ITS RIGHT SIDE',d:'the side of the sword'}];
L(60,Yp(FLOOR),W-60,Yp(FLOOR),'class="floor"');
for(const[y,n]of[SECOND?[TOPY,'Hair']:[HATY+HAT.H+.04,'Hat'],[1.14,'Eyes'],[.66,'Shoulders'],[-.37,'Sash'],[FLOOR,'Floor']]as[number,string][]){if(y>FLOOR)L(216,Yp(y),W-60,Yp(y),'class="guide"');T(204,Yp(y)+(y===FLOOR?-10:7),n,20,'end')}
for(const v of VIEWS){view(v.x,TOP-12,CW,CHh,v.yaw,K,0,top+12/K-CHh/2/K,SECOND?TWO:ONE);L(v.x,TOP-30,v.x,Yp(FLOOR)+26,'class="axis"');T(v.x,Yp(FLOOR)+60,v.n,28,'middle','class="b"');T(v.x,Yp(FLOOR)+90,v.d,20,'middle','class="q"')}
{const A=Yp(SECOND?TOPY:HATY+HAT.H+.04),B=Yp(FLOOR);L(92,A,92,B,'class="dim" marker-start="url(#ar)" marker-end="url(#ar)"');s+=`<text transform="translate(83 ${(A+B)/2}) rotate(-90)" font-size="20" text-anchor="middle" class="halo">height ${((SECOND?TOPY:HATY+HAT.H+.04)-FLOOR).toFixed(2)}</text>`}
/* close-ups */
const y0=1436,bx=1800,by=y0+262,swatches=(l:[string,string][])=>{T(bx,y0+4,'COLORS AND MATERIALS',26,'start','class="b"');l.forEach(([c,t],i)=>{const x=bx+(i%2)*280,y=y0+28+(i>>1)*50;s+=`<rect x="${x}" y="${y}" width="36" height="36" rx="4" fill="${c}" stroke="#e8f1ff" stroke-width="1.5"/>`;T(x+48,y+25,t,18.5)})},
  list=(l:string[])=>l.forEach((t,i)=>{const y=y0+50+i*50;s+=`<circle cx="1100" cy="${y-7}" r="15" class="tag"/>`;T(1100,y,String(i+1),19,'middle','class="tagt"');T(1126,y,t,20)});
if(SECOND)second();else first();
function first(){const HK=236,HH=440,HW=520,HC=1.13,CL=[...face,...HATPART,...SCARF],HV=[{yaw:0,x:350,n:'Front'},{yaw:-.70,x:850,n:'Three quarters'}];
T(60,y0+4,'HAT AND FACE CLOTH',26,'start','class="b"');for(const v of HV){view(v.x,y0+14,HW,HH,v.yaw,HK,.26,HC,CL);T(v.x,y0+HH+40,v.n,20,'middle','class="q"')}
const num=(n:number,p:V,tx:number,ty:number,v=HV[0]!)=>{const x=v.x+(p[0]!*Math.cos(v.yaw)-p[2]!*Math.sin(v.yaw)-.26)*HK,y=y0+14+HH/2-(p[1]!-HC)*HK;s+=`<path d="M${x} ${y}L${tx} ${ty}" class="lead"/><circle cx="${x}" cy="${y}" r="4.5"/><circle cx="${tx}" cy="${ty}" r="15" class="tag"/>`;T(tx,ty+7,String(n),19,'middle','class="tagt"')};
num(1,[-.34,1.39,0],110,1560);num(2,[.62,1.26,0],575,1530);num(3,[-.09,1.135,0],110,1745);num(4,[-.06,.97,0],110,1800);num(5,[.56,.93,0],590,1840);
list(['Straw hat, rim hides the top of the eyes','Small steady fire, leaning in a light wind','Only the eyes show in the shade','Straw cloth over nose and mouth','Scarf ends show which way it moves']);
T(1560,y0+4,'PHASE 2',26,'start','class="b"');view(1635,y0+14,270,478,0,92,0,-.52,TWO);
T(1086,y0+330,'PHASE 2: the hat and the scarf burn away.',20,'start','class="b2"');T(1086,y0+362,'Under them: a head of coal, hair of',20);T(1086,y0+392,'lightning, the coat torn open.',20);
T(1086,y0+436,'THE SWORD: old steel, worn by many fights.',20,'start','class="b2"');T(1086,y0+468,'Nicks, scratches, guard of brown iron.',20);
swatches([['#332c42','Coat, skirt: woven'],['#544a68','Top panel, gloves'],['#d0b88e','Straw: hat, cloth'],['#927956','Straw, shaded'],['#a3adc8','Worn steel: blade'],['#1c1826','Coal; sheath: matte wood'],['#ff8024','Glow, fire'],['#8460ff','Glow, lightning']]);}
function second(){const HK=318,HH=440,HC=1.24,HV=[{yaw:0,x:250,w:380,n:'Front'},{yaw:-.70,x:610,w:340,n:'Three quarters'},{yaw:Math.PI/2,x:910,w:340,n:'Its left side'}];
T(60,y0+4,'HEAD OF COAL, HAIR OF LIGHTNING',26,'start','class="b"');for(const v of HV){view(v.x,y0+14,v.w,HH,v.yaw,HK,0,HC,COAL);T(v.x,y0+HH+40,v.n,20,'middle','class="q"')}
const num=(n:number,p:V,tx:number,ty:number,v=HV[0]!)=>{const x=v.x+(p[0]!*Math.cos(v.yaw)-p[2]!*Math.sin(v.yaw))*HK,y=y0+14+HH/2-(p[1]!-HC)*HK;s+=`<path d="M${x} ${y}L${tx} ${ty}" class="lead"/><circle cx="${x}" cy="${y}" r="4.5"/><circle cx="${tx}" cy="${ty}" r="15" class="tag"/>`;T(tx,ty+7,String(n),19,'middle','class="tagt"')};
num(1,[-.10,1.50,0],84,1540);num(2,[.03,1.28,0],425,1580);num(3,[-.10,1.14,0],84,1690);num(4,[.04,.98,0],425,1760);num(5,[-.20,.80,0],84,1800);
list(['Lightning, a moving effect in the game','Crack down the brow','Eyes, brighter than in phase 1','Smooth plate, narrows to the chin','What is left of the collar']);
T(1086,y0+330,'The coat is torn open, front and back.',20,'start','class="b2"');T(1086,y0+362,'Every orange light has turned violet.',20);T(1086,y0+392,'Sword and sheath stay the same.',20);
T(1560,y0+4,'PHASE 1',26,'start','class="b"');view(1635,y0+14,270,478,0,92,0,-.52,ONE);
swatches([['#332c42','Coat, skirt'],['#544a68','Torn edges, gloves'],['#1c1826','Coal; sheath: matte wood'],['#a3adc8','Worn steel: blade'],['#583ab0','Lightning, back layer'],['#8460ff','Glow, lightning'],['#baa4ff','Glow, middle'],['#f3eeff','Glow, core']]);}
s+=`<rect x="${bx}" y="${by}" width="${W-60-bx}" height="186" class="box"/><path d="M${bx} ${by+98}H${W-60}M${bx+290} ${by+98}V${by+186}" class="box"/>`;
T(bx+26,by+46,'FIRE SWORDSMAN',32,'start','class="b"');T(bx+26,by+80,SECOND?'Boss 3, phase 2: what was under the hat':'Boss 3, the wanderer in the hat',22);
([['Projection','Orthographic, game units'],['Status','Body built, no attacks']]as[string,string][]).forEach(([a,b],i)=>{const x=bx+22+i*290,y=by+130;T(x,y,a,18,'start','class="q"');T(x,y+32,b,20)});
svg.insertAdjacentHTML('beforeend',s);document.body.dataset.ready='1';
