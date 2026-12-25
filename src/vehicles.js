import * as THREE from 'three';
import {Body, M, charMat, clamp, lerp, smooth} from './chars.js';
import {GB, PI, TAU, V3, camera, scene} from './core.js';
import {_w1, carPaint} from './real.js';

// ===== VEHICLES =====
export const NW=()=>[[0,1]],PAINT=[.2,0,.0001],GLASSM=[.06,0,0];
export const bodyGeo=f=>{const B=new Body();f(B);const g=B.build();g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');return g};
const X_=[1,0,0],Y_=[0,1,0],Z_=[0,0,1];
export const VT={sedan:{L:4.7,W:.92,belt:.92,roof:1.44,cab:[-1.45,.95,-.85,.25]},suv:{L:5.0,W:.99,belt:1.08,roof:1.84,cab:[-2.2,.95,-1.95,.35]},van:{L:5.6,W:1.0,belt:1.15,roof:2.2,cab:[-2.55,1.9,-2.45,1.25]}};
function carGeos(t,extra){const v=VT[t],hl=v.L/2,W=v.W,b=v.belt;const wz=[hl-.88,-hl+.92];const white=[1,1,1],blk=[.012,.012,.014];
 const paint=bodyGeo(B=>{const st=[[-hl,.70,.13,.60],[-hl+.05,.84,.22,.62],[-hl+.25,.95,.27,.65],[-hl+.7,1,.285,.66],[-.6,1,.29,.665],[.6,1,.29,.66],[hl-1.0,1,.27,.64],[hl-.4,.96,.235,.61],[hl-.1,.86,.19,.57],[hl,.70,.12,.55]];const k=b/.955;
  B.loft(smooth(st.map(([z,w,h,y])=>({c:[0,y*k,z],a:W*w,b:h*k,b2:h*k,e:4.2})),2),X_,Y_,{n:36,col:white,mat:PAINT,wt:NW});
  const[c0,c1,r0,r1]=v.cab;B.loft([[v.roof-.07,.80,0],[v.roof-.02,.78,.0],[v.roof,.66,.12]].map(([y,w,i])=>({c:[0,y,(r0+r1)/2],a:W*w,b:(r1-r0)/2+.06-i,e:4.5})),X_,Z_,{n:32,col:white,mat:PAINT,wt:NW});
  for(const s of[1,-1]){const pil=(za,zb,w)=>B.loft([{c:[s*W*.93,b-.03,za],a:.035,b:w,e:5},{c:[s*W*.775,v.roof-.05,zb],a:.03,b:w,e:5}],X_,Z_,{n:10,col:white,mat:PAINT,wt:NW});pil(c1-.05,r1-.0,.05);pil(c0+.08,r0+.02,.1);pil((c0+c1)/2+.1,(r0+r1)/2+.05,.05);
   B.loft([{c:[s*(W+.02),b+.02,c1-.32],a:.02,b:.07},{c:[s*(W+.16),b+.09,c1-.34],a:.075,b:.05}],Y_,Z_,{n:10,col:white,mat:PAINT,wt:NW})}
  if(extra=='box')B.loft([{c:[0,1.0,-1.15],a:1.08,b:1.72,e:14},{c:[0,2.75,-1.15],a:1.08,b:1.72,e:14}],X_,Z_,{n:40,col:white,mat:PAINT,wt:NW})});
 const trim=bodyGeo(B=>{const[c0,c1,r0,r1]=v.cab;const gl=[.02,.028,.035];B.loft([[b-.06,.95,c0,c1],[b+.02,.93,c0+.03,c1-.03],[lerp(b,v.roof,.55),.86,lerp(c0,r0,.55),lerp(c1,r1,.55)],[v.roof-.04,.77,r0,r1]].map(([y,w,z0,z1])=>({c:[0,y,(z0+z1)/2],a:W*w,b:(z1-z0)/2,e:5})),X_,Z_,{n:36,col:gl,mat:GLASSM,wt:NW});
  for(const s of[1,-1])for(const z of wz){// arch + wheel
   B.loft([{c:[s*(W-.22),.36,z],a:.42,b:.42},{c:[s*(W+.012),.36,z],a:.42,b:.42}],Y_,Z_,{n:22,col:blk,mat:[.95,0,0.001],wt:NW});
   
   }
  // grille slats, plates, wipers, mirrors' glass, window trim
  for(let q=0;q<4;q++)B.box([0,.56*b/.95+q*.034,hl+.012],[W*.4,.005,.012],[.45,.46,.48],M.metal,NW);B.box([0,.44,hl+.03],[.26,.07,.012],[.75,.72,.5],[.5,0,.001],NW);for(const s of[1,-1]){B.box([s*W*.62,.42,hl-.0],[.09,.045,.03],[.5,.5,.48],[.1,0,0],NW);B.box([s*(W-.045),b+.012,(c0+c1)/2],[.012,.008,(c1-c0)/2-.1],[.5,.5,.52],M.metal,NW);B.loft([{c:[s*.1,b+.045,c1-.03],a:.007,b:.007},{c:[s*.1+.42,b+.075,c1-.1],a:.007,b:.007}],Y_,Z_,{n:6,col:blk,mat:[.6,0,.001],wt:NW})}
  B.box([0,.33,0],[W*.93,.1,hl-.15],blk,[.9,0,.001],NW);B.box([0,.4,hl-.04],[W*.72,.1,.06],blk,[.6,0,.001],NW);B.box([0,.62*b/.95,hl-.035],[W*.42,.075,.045],[.03,.03,.034],[.5,0,.01],NW);B.box([0,.4,-hl+.04],[W*.74,.1,.06],blk,[.6,0,.001],NW);B.box([0,.62,-hl+.0],[.27,.075,.02],[.75,.72,.5],[.5,0,.001],NW);
  for(const s of[1,-1])for(let k=0;k<2;k++)B.box([s*(W+.012),b-.14,-.25-k*1.0+.25],[.012,.014,.09],[.5,.5,.52],M.metal,NW);
  if(extra=='box'){B.box([1.09,1.9,-1.15],[.004,.35,1.2],[.6,.05,.05],[.6,0,.01],NW);B.box([-1.09,1.9,-1.15],[.004,.35,1.2],[.6,.05,.05],[.6,0,.01],NW)}
  // settled snow
  const sn=[.78,.83,.92];B.loft([{c:[0,(extra=='box'?2.76:v.roof)-.02,extra=='box'?-1.15:(r0+r1)/2],a:extra=='box'?1.0:W*.66,b:extra=='box'?1.6:(r1-r0)/2-.1,e:3},{c:[0,(extra=='box'?2.76:v.roof)+.05,extra=='box'?-1.15:(r0+r1)/2],a:extra=='box'?.9:W*.52,b:extra=='box'?1.45:(r1-r0)/2-.28,e:3}],X_,Z_,{n:24,col:sn,mat:[.95,.6,.6],wt:NW});
  if(extra=='police')B.box([0,v.roof+.06,-.3],[.55,.03,.12],blk,[.4,0,.001],NW);
  if(extra=='police'||extra=='taxi')for(const s of[1,-1])B.box([s*(W+.003),.62,.02],[.006,extra=='police'?.2:.05,extra=='police'?.95:1.4],extra=='police'?[.85,.85,.88]:[.02,.02,.02],[.3,0,.01],NW)});
 const glow=new GB();const lb=(x,y,z,sx,sy,sz,c)=>glow.box(x-sx,y-sy,z-sz,x+sx,y+sy,z+sz,c,'nsewtb');const ly=.66*b/.95;for(const s of[1,-1]){lb(s*W*.68,ly,hl-.07,.15,.055,.05,[7,6.4,5.2]);lb(s*W*.7,ly+.06,-hl+.045,.15,.05,.035,[3.4,.12,.08])}if(extra=='taxi')lb(0,v.roof+.13,-.3,.26,.09,.08,[3.6,2.6,.9]);
 return{paint,trim,glow:glow.build(),hl,W}}
export const KINDS={sedan:['sedan',''],taxi:['sedan','taxi'],suv:['suv',''],truck:['van','box'],police:['sedan','police']};
export const FLEET={},VEH=[];const glowMat=new THREE.MeshBasicMaterial({vertexColors:true});
const PAINTS=[[.03,.03,.035],[.5,.52,.55],[.12,.02,.025],[.02,.05,.12],[.62,.62,.6],[.05,.09,.07],[.2,.19,.18]];
export function buildFleet(){for(const k in KINDS){const g=carGeos(...KINDS[k]),N=k=='police'?6:40;const f=FLEET[k]={g,n:0,N,m:[new THREE.InstancedMesh(g.paint,carPaint(KINDS[k][0]),N),new THREE.InstancedMesh(g.trim,charMat,N),new THREE.InstancedMesh(g.glow,glowMat,N)]};f.m.forEach((m,i)=>{m.frustumCulled=false;m.castShadow=i<2;m.receiveShadow=i<2;m.layers.enable(1);m.count=0;scene.add(m)});f.m[0].setColorAt(0,new THREE.Color(1,1,1))}
 for(let i=0;i<2;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.22),new THREE.MeshBasicMaterial());m.layers.enable(1)}}
export function addVeh(kind,x,z,h,mode){const v={kind,x,z,y:0,h,v:0,vy:0,mode,col:kind=='taxi'?[.85,.5,.02]:kind=='police'?[.02,.04,.11]:kind=='truck'?[.7,.68,.62]:PAINTS[Math.floor(Math.random()*PAINTS.length)],roll:0,pitch:0,steer:0,hl:FLEET[kind].g.hl,W:FLEET[kind].g.W};VEH.push(v);return v}
export const _m=new THREE.Matrix4(),_p=V3(0,0,0),_s=V3(1,1,1),_qq=new THREE.Quaternion(),_eu=new THREE.Euler(0,0,0,'YXZ'),_col=new THREE.Color();
const copBars=[];
export function drawFleet(){for(const k in FLEET)FLEET[k].n=0;let ci=0;for(const v of VEH){const f=FLEET[v.kind];if(f.n>=f.N)continue;const d=Math.hypot(v.x-camera.position.x,v.z-camera.position.z);if(d>330)continue;_eu.set(v.bP||0,v.h,v.bR||0);_qq.setFromEuler(_eu);_p.set(v.x,v.y+(v.bY||0),v.z);_m.compose(_p,_qq,_s);f.m.forEach((m,i)=>m.setMatrixAt(f.n,i==2&&v.mode=='parked'?_w1.makeScale(0,0,0):_m));_col.setRGB(...v.col);f.m[0].setColorAt(f.n,_col);f.n++;
  if(v.kind=='police'&&v.mode=='police'){let b=copBars[ci];if(!b){b=new THREE.Group();for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.48,.1,.2),new THREE.MeshBasicMaterial());m.position.set(s*.28,1.55,-.3);m.layers.enable(1);b.add(m)}scene.add(b);copBars.push(b)}b.visible=true;b.position.set(v.x,v.y,v.z);b.rotation.y=v.h;const t=Math.floor(performance.now()/110)%4;b.children[0].material.color.setRGB(...(t<2?[12,.3,.3]:[.3,.02,.02]));b.children[1].material.color.setRGB(...(t>=2?[.4,.9,14]:[.02,.02,.3]));ci++}}
 for(;ci<copBars.length;ci++)copBars[ci].visible=false;for(const k in FLEET){const f=FLEET[k];for(const m of f.m){m.count=f.n;m.instanceMatrix.needsUpdate=true}if(f.m[0].instanceColor)f.m[0].instanceColor.needsUpdate=true}}
// ===== SLEIGH + REINDEER =====
export let sleigh;
export function buildSleigh(){const red=[.42,.012,.02],gold=[.8,.5,.13],G=new THREE.Group();
 const hull=bodyGeo(B=>{// tub: outer skin rising to a scrolled back and a curled dash
  const st=[[-1.45,.5,1.55,.62],[-1.35,.68,1.62,.55],[-1.1,.78,1.55,.45],[-.7,.83,1.3,.4],[-.2,.85,1.08,.38],[.4,.84,1.0,.38],[.9,.78,1.08,.42],[1.25,.68,1.3,.52],[1.45,.52,1.5,.7]];
  const pts=smooth(st.map(([z,w,t,b])=>({c:[0,0,z],a:w,b:t,b2:b})),3);const sheet=(k,col,mat,inner)=>{const S=B.p.length/3,n=22;pts.forEach(r=>{for(let j=0;j<=n;j++){const u=j/n*2-1,a=Math.abs(u);const y0=r.b2,y1=r.b;const x=Math.sign(u)*Math.min(1,Math.pow(a*1.75,.55))*r.a*(a>.5?1+.05*(a-.5):1)*k;const y=a<.35?y0+(inner?.06:0):y0+(inner?.06:0)+(y1-y0-(inner?.03:0))*((a-.35)/.65);B.v([x,y,r.c[2]*(inner?.95:1)],col,mat,[[0,1]])}});const m=n+1;for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){const p=S+i*m+j;inner?B.i.push(p,p+m,p+1,p+1,p+m,p+m+1):B.i.push(p,p+1,p+m,p+1,p+m+1,p+m)}};
  sheet(1,red,PAINT);sheet(.93,[.16,.02,.02],M.fur,true);
  // front and back walls
  for(const[z,w,t,b,s]of[[1.45,.52,1.5,.7,1],[-1.45,.5,1.55,.62,-1]])B.loft([{c:[0,b-.02,z],a:w*.9,b:.05,e:4},{c:[0,(t+b)/2,z+s*.05],a:w*.98,b:.05,e:4},{c:[0,t+.05,z+s*.14],a:w*.9,b:.05,e:4}],X_,Z_,{n:20,col:red,mat:PAINT,wt:NW});
  // gold rim
  for(const s of[1,-1]){const R=pts.map(r=>({c:[s*r.a*1.02,r.b,r.c[2]],a:.028,b:.028}));B.loft(R,X_,Y_,{n:8,col:gold,mat:M.metal,wt:NW});
   // scroll ornament
   for(let q=0;q<26;q++){const t=q/26*TAU*1.6,r=.05+q*.0085;B.ball([s*(.86),.72+Math.sin(t)*r*.8,-.1+Math.cos(t)*r*1.6],[.02,.018,.018],gold,M.metal,NW,6)}
   // runner
   const run=[];for(let q=0;q<=30;q++){const t=q/30;let z=-1.9+t*3.7,y=.05;if(t>.78){const a=(t-.78)/.22*PI*1.25;z=-1.9+.78*3.7+Math.sin(a)*.42;y=.05+(1-Math.cos(a))*.40}run.push({c:[s*.62,y,z],a:.032,b:.03})}B.loft(run,X_,run.length?Y_:Y_,{n:8,col:gold,mat:M.metal,wt:NW});
   for(const z of[-1.1,-.2,.7])B.loft([{c:[s*.62,.05,z-.08],a:.022,b:.022},{c:[s*.55,.45,z],a:.022,b:.022}],X_,Z_,{n:8,col:gold,mat:M.metal,wt:NW})}
  // bench
  B.loft([{c:[0,.55,-.35],a:.7,b:.3,e:5},{c:[0,.83,-.35],a:.7,b:.3,e:5},{c:[0,.88,-.35],a:.62,b:.26,e:5}],X_,Z_,{n:24,col:[.2,.03,.03],mat:M.leather,wt:NW});B.loft([{c:[0,.8,-.66],a:.68,b:.08,e:4},{c:[0,1.35,-.78],a:.62,b:.07,e:4}],X_,Z_,{n:20,col:[.2,.03,.03],mat:M.leather,wt:NW});
  // the sack + presents
  B.loft(smooth([[.55,.36,.2],[.7,.52,.26],[.88,.6,.3],[1.12,.62,.36],[1.3,.54,.36],[1.44,.32,.25],[1.5,.13,.12],[1.56,.19,.17],[1.63,.22,.19]].map(([y,a,b])=>({c:[0,y,-1.08],a,b})),3),X_,Z_,{n:36,col:[.2,.1,.045],mat:[.95,2.2,.8],wt:NW,disp:(p,t)=>[p[0]*(1+.05*Math.sin(t*5)),p[1],p[2]]});
  const gc=[[.05,.25,.1],[.5,.38,.1],[.08,.12,.35],[.5,.05,.08]];[[.5,1.34,-1.0,.13],[-.52,1.36,-1.05,.14],[.3,1.48,-1.1,.1],[-.24,1.5,-1.12,.1],[.62,1.2,-1.2,.11]].forEach(([x,y,z,s],i)=>{B.box([x,y,z],[s,s,s],gc[i%4],[.35,0,.01],NW);B.box([x,y,z],[s*1.02,s*1.02,s*.18],[.8,.7,.45],[.3,0,.01],NW)})});
 const hm=new THREE.Mesh(hull,charMat.clone());hm.material.onBeforeCompile=charMat.onBeforeCompile;hm.material.side=2;hm.castShadow=hm.receiveShadow=true;hm.layers.enable(1);G.add(hm);
 // lanterns
 const lg=new THREE.MeshBasicMaterial({color:new THREE.Color(9,5.4,2)});for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),lg);m.position.set(s*.6,1.42,1.5);m.layers.enable(1);G.add(m)}
 const lamp=new THREE.PointLight(0xffb060,11,14,1.8);lamp.position.set(0,2.0,2.2);G.add(lamp);lamp.layers.enable(1);
 // reindeer
 const br=[.075,.046,.031],cream=[.30,.25,.19],hoof=[.02,.016,.014];const fur=[.95,.35,1.2];
 const bodyG=bodyGeo(B=>{B.loft(smooth([[-.68,.07,.09,1.06],[-.62,.16,.18,1.05],[-.42,.205,.23,1.04],[-.1,.205,.225,1.02],[.22,.215,.245,1.02],[.45,.19,.235,1.07],[.6,.13,.18,1.14]].map(([z,a,b,y])=>({c:[0,y,z],a,b})),3),X_,Y_,{n:26,col:p=>p[1]<.86?cream:br,mat:fur,wt:NW});
  B.loft(smooth([[.42,1.12,.13,.17],[.62,1.32,.1,.135],[.78,1.52,.082,.11],[.86,1.68,.078,.095]].map(([z,y,a,b])=>({c:[0,y,z],a,b})),3),X_,[0,.6,-.8],{n:18,col:p=>p[2]>.72+.0*p[1]&&p[1]<1.5?cream:br,mat:fur,wt:NW});
  B.loft(smooth([[.72,1.74,.05,.06],[.8,1.75,.088,.1],[.92,1.73,.085,.095],[1.06,1.67,.06,.068],[1.18,1.62,.05,.052],[1.24,1.6,.03,.034]].map(([z,y,a,b])=>({c:[0,y,z],a,b})),3),X_,Y_,{n:20,col:p=>p[2]>1.17?[.02,.015,.015]:p[2]>1.08?cream:br,mat:fur,wt:NW});
  B.ball([0,1.12,-.72],[.05,.1,.05],cream,fur,NW,10);
  for(const s of[1,-1]){B.ball([s*.074,1.765,.95],[.016,.018,.018],[.01,.008,.006],M.eye,NW,10);B.ball([s*.13,1.8,.79],[.07,.03,.022],br,fur,NW,10);
   const an=[.3,.22,.14];const horn=(P,r)=>B.loft(smooth(P.map((p,i)=>({c:p,a:r*(1-i/P.length*.65),b:r*(1-i/P.length*.65)})),3),X_,Z_,{n:7,col:an,mat:[.6,.2,.3],wt:NW});
   horn([[s*.05,1.82,.82],[s*.16,2.0,.72],[s*.3,2.2,.62],[s*.32,2.45,.66],[s*.26,2.62,.78]],.022);horn([[s*.17,2.0,.72],[s*.15,2.08,.86],[s*.12,2.2,.98]],.016);horn([[s*.3,2.2,.62],[s*.42,2.32,.56],[s*.46,2.46,.55]],.015);horn([[s*.32,2.42,.66],[s*.4,2.54,.7],[s*.4,2.64,.76]],.013)}
  // harness
  B.loft([[.18,.226,.256],[.27,.226,.258]].map(([z,a,b])=>({c:[0,1.03,z],a,b})),X_,Y_,{n:26,col:[.35,.015,.02],mat:M.leather,wt:NW,cap0:false,cap1:false});for(let q=0;q<9;q++){const t=PI*.1+q/8*PI*.8;B.ball([Math.cos(t)*.245,1.03+Math.sin(t)*.275,.225],[.022,.022,.022],gold,M.metal,NW,8)}});
 const up=bodyGeo(B=>B.loft(smooth([[0,.085,.12],[-.15,.07,.1],[-.32,.045,.058],[-.42,.04,.046]].map(([y,a,b])=>({c:[0,y,0],a,b})),2),X_,Z_,{n:12,col:br,mat:fur,wt:NW}));
 const lo=bodyGeo(B=>B.loft(smooth([[0,.04,.045],[-.2,.027,.03],[-.4,.026,.03],[-.45,.036,.045],[-.53,.042,.055]].map(([y,a,b])=>({c:[0,y,y<-.42?.015:0],a,b})),2),X_,Z_,{n:10,col:p=>p[1]<-.44?hoof:p[1]<-.2?[.07,.04,.025]:br,mat:fur,wt:NW}));
 const mk=(g,n)=>{const m=new THREE.InstancedMesh(g,charMat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.layers.enable(1);G.add(m);return m};
 const deer={b:mk(bodyG,6),u:mk(up,24),l:mk(lo,24)};const nose=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(14,.6,.4)}));nose.layers.enable(1);G.add(nose);
 const reinM=new THREE.LineBasicMaterial({color:0x1c0d08}),rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6*2*3*2),3));const reins=new THREE.LineSegments(rg,reinM);reins.frustumCulled=false;G.add(reins);
 scene.add(G);sleigh={g:G,deer,nose,reins,lamp,x:0,y:0,z:0,h:0,v:0,vy:0,pitch:0,roll:0,ph:0,isSleigh:true,hl:1.9,W:.9,kind:'sleigh'}}
export const _a=new THREE.Matrix4(),_b=new THREE.Matrix4(),_c2=new THREE.Matrix4();
export function poseSleigh(dt){const s=sleigh;s.g.position.set(s.x,s.y,s.z);s.g.rotation.set(s.pitch,s.h,s.roll,'YXZ');const sp=Math.abs(s.v);s.ph+=dt*(sp>.4?4+sp*.32:0);const amp=clamp(sp/9),fly=s.y>1.5?1:0;let li=0;const rp=s.reins.geometry.attributes.position;let ri=0;
 for(let k=0;k<6;k++){const row=k>>1,side=k%2?1:-1,x=side*.52,z=2.9+row*1.95,ph=s.ph+k*1.13;const bob=Math.sin(ph*2)*.05*amp,pt=Math.sin(ph)*.09*amp;_a.compose(_p.set(x,bob,z),_qq.setFromEuler(_eu.set(pt,Math.sin(ph*.2+k)*.02,0)),_s);s.deer.b.setMatrixAt(k,_a);
  if(k==5){_b.makeTranslation(0,1.6,1.265);_b.premultiply(_a);s.nose.position.setFromMatrixPosition(_b)}
  for(let q=0;q<4;q++){const f=q<2,sx=q%2?.11:-.11;const pp=ph+(f?0:2.5)+(q%2?.5:0);let sw=Math.sin(pp)*.75*amp,kn=(f?-1:1)*0+Math.max(0,Math.cos(pp))*1.15*amp;if(fly){sw+=f?-.35:.35}_b.compose(_p.set(sx,.98,f?.38:-.45),_qq.setFromEuler(_eu.set(sw,0,0)),_s);_b.premultiply(_a);s.deer.u.setMatrixAt(li,_b);_c2.compose(_p.set(0,-.41,0),_qq.setFromEuler(_eu.set(kn*.95,0,0)),_s);_c2.premultiply(_b);s.deer.l.setMatrixAt(li,_c2);li++}
  rp.setXYZ(ri++,x+side*.2,1.12+bob,z+.2);if(row==0)rp.setXYZ(ri++,side*.3,1.25,1.35);else rp.setXYZ(ri++,x+side*.2,1.12,z-1.75);rp.setXYZ(ri++,x-side*.2,1.12+bob,z+.2);if(row==0)rp.setXYZ(ri++,side*.12,1.2,1.35);else rp.setXYZ(ri++,x-side*.2,1.12,z-1.75)}
 rp.needsUpdate=true;for(const m of[s.deer.b,s.deer.u,s.deer.l])m.instanceMatrix.needsUpdate=true}
