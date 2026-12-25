import * as THREE from 'three';

// ===== CHARACTERS: procedural clothed bodies skinned to a clean skeleton =====
const BN=['Hips','Spine','Spine1','Spine2','Neck','Head','LShoulder','LArm','LForeArm','LHand','RShoulder','RArm','RForeArm','RHand','LUpLeg','LLeg','LFoot','LToe','RUpLeg','RLeg','RFoot','RToe'];
const BP=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,16,0,18,19,20];
const BJ=[[0,1.03,0],[0,1.14,0],[0,1.26,-.01],[0,1.39,-.02],[0,1.535,-.035],[0,1.585,-.03],[.068,1.5,-.03],[.205,1.475,-.03],[.44,1.475,-.03],[.68,1.475,-.03],[-.068,1.5,-.03],[-.205,1.475,-.03],[-.44,1.475,-.03],[-.68,1.475,-.03],[.1,1.0,0],[.1,.565,.01],[.1,.12,-.02],[.11,.03,.12],[-.1,1.0,0],[-.1,.565,.01],[-.1,.12,-.02],[-.11,.03,.12]];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const angDiff=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
export function noise3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z);const h=(a,b,c)=>hash3(X+a,Y+b,Z+c);
 return lerp(lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v),w)*2-1}
// material presets: [roughness, folds, fine]
export const M={cloth:[.92,1,.5],fur:[1,.15,3],skin:[.55,0,.06],leather:[.38,.5,.12],metal:[.22,0,0],hair:[.65,.1,1.4],silk:[.42,.9,.05],eye:[.08,0,0],puff:[.6,.6,.1]};
const _c=new THREE.Color();const rgb=h=>{_c.set(h);return[_c.r,_c.g,_c.b]};
function wTorso(x,y,z){const K=[1.03,1.14,1.27,1.41,1.55];let w=[];
 if(y<K[0]){const k=sstep(y,1.03,.8)*.8,l=sstep(x,-.12,.12);return[[0,1-k],[14,k*l],[18,k*(1-l)]]}
 if(y>=K[4])w=[[4,1]];else for(let i=0;i<4;i++)if(y<K[i+1]){const t=(y-K[i])/(K[i+1]-K[i]);w=[[i,1-t],[i+1,t]];break}
 const ax=Math.abs(x);if(y>1.3&&ax>.1){const s=sstep(ax,.1,.21)*sstep(y,1.3,1.42);w=w.map(([b,v])=>[b,v*(1-s)]);w.push([x>0?6:10,s*.45],[x>0?7:11,s*.55])}return w}
function wArm(x){const o=x>0?6:10,a=Math.abs(x);const A=sstep(a,.11,.27),F=sstep(a,.385,.495),H=sstep(a,.655,.7);
 return[[o,1-A],[o+1,A*(1-F)],[o+2,F*(1-H)],[o+3,H]]}
function wLeg(x,y){const o=x>0?14:18;const U=sstep(y,1.06,.93),L=sstep(y,.635,.495),F=sstep(y,.16,.09);return[[0,1-U],[o,U*(1-L)],[o+1,L*(1-F)],[o+2,F]]}
export class Body{constructor(){this.p=[];this.c=[];this.m=[];this.si=[];this.sw=[];this.i=[]}
 v(p,c,m,w){this.p.push(p[0],p[1],p[2]);this.c.push(c[0],c[1],c[2]);this.m.push(m[0],m[1],m[2]);w=w.filter(e=>e[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;w.forEach(e=>s+=e[1]);for(let k=0;k<4;k++){this.si.push(w[k]?w[k][0]:0);this.sw.push(w[k]?w[k][1]/s:0)}return this.p.length/3-1}
 // rings: {c,a,b,b2,e}; u,v axes; col/mat/wt may be functions of point
 loft(R,u,v,{n=20,col,mat=M.cloth,wt,cap0=true,cap1=true,disp,warp=0}={}){const g=(f,...a)=>typeof f=='function'?f(...a):f;const S=this.p.length/3;
  const ax=[0,1,2].map(k=>R[R.length-1].c[k]-R[0].c[k]);const cr=[v[1]*ax[2]-v[2]*ax[1],v[2]*ax[0]-v[0]*ax[2],v[0]*ax[1]-v[1]*ax[0]];const flip=cr[0]*u[0]+cr[1]*u[1]+cr[2]*u[2]<0;
  const tri=(a,b,c)=>flip?this.i.push(a,c,b):this.i.push(a,b,c);
  R.forEach((r,ri)=>{const e=2/(r.e||2);for(let j=0;j<n;j++){const t0=j/n*Math.PI*2,t=t0+warp*Math.cos(t0),C=Math.cos(t),s=Math.sin(t);const cu=Math.sign(C)*Math.pow(Math.abs(C),e)*r.a,cv=Math.sign(s)*Math.pow(Math.abs(s),e)*(s>0?r.b:(r.b2??r.b));
    let p=[0,1,2].map(k=>r.c[k]+u[k]*cu+v[k]*cv);if(disp)p=disp(p,t,ri);this.v(p,g(r.col??col,p,t),g(r.mat??mat,p,t),wt(p[0],p[1],p[2]))}});
  for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=S+i*n+j,b=S+i*n+(j+1)%n;tri(a,b,a+n);tri(b,b+n,a+n)}
  const cap=(ri,f)=>{const r=R[ri],q=this.v(r.c,g(r.col??col,r.c,0),g(r.mat??mat,r.c,0),wt(...r.c));for(let j=0;j<n;j++){const a=S+ri*n+j,b=S+ri*n+(j+1)%n;f?tri(q,b,a):tri(q,a,b)}};if(cap0)cap(0,true);if(cap1)cap(R.length-1,false)}
 ball(c,r,col,mat,wt,n=12,disp){const R=[];const m=Math.max(6,n*.7|0);for(let i=0;i<=m;i++){const t=i/m*Math.PI,s=Math.max(.01,Math.sin(t));R.push({c:[c[0],c[1]-Math.cos(t)*r[1],c[2]],a:r[0]*s,b:r[2]*s})}this.loft(R,[1,0,0],[0,0,1],{n,col,mat,wt,disp})}
 box(c,s,col,mat,wt){this.loft([{c:[c[0],c[1]-s[1],c[2]],a:s[0],b:s[2],e:9},{c:[c[0],c[1]+s[1],c[2]],a:s[0],b:s[2],e:9}],[1,0,0],[0,0,1],{n:16,col,mat,wt})}
 build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aMat',new THREE.Float32BufferAttribute(this.m,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(this.sw,4));g.setIndex(this.i);g.computeVertexNormals();return g}}
const HW=()=>[[5,1]];
export const smooth=(R,k=3)=>{const O=[],cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);for(let i=0;i<R.length-1;i++){const P=[R[Math.max(0,i-1)],R[i],R[i+1],R[Math.min(R.length-1,i+2)]];for(let j=0;j<k;j++){const t=j/k,f=g=>cr(g(P[0]),g(P[1]),g(P[2]),g(P[3]),t);O.push({...R[i],c:[0,1,2].map(q=>f(r=>r.c[q])),a:f(r=>r.a),b:f(r=>r.b),b2:f(r=>r.b2??r.b)})}}O.push(R[R.length-1]);return O};
export function makeBody(o){const B=new Body(),X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
 const top=rgb(o.top),pants=rgb(o.pants),boots=rgb(o.boots||0x1a1512),skin=rgb(o.skin),trim=o.trim!=null?rgb(o.trim):null,hair=rgb(o.hair??0x2a1d14),glove=o.glove!=null?rgb(o.glove):skin;
 const bl=o.belly||0,w=o.wide||1,hem=o.hem??.93,tm=o.tmat||M.cloth,pf=o.puff||0,fem=o.fem?1:0;
 // torso
 const prof=[[hem,.2+(1.0-Math.min(1,hem))*.16,.145+bl*.35,.15],[hem+.04,.2+(1.0-Math.min(1,hem))*.12,.15+bl*.45,.15],[.98,.185+fem*.012,.14+bl*.6,.145],[1.06,.178+bl*.22,.135+bl*.95,.135],[1.14,.17-fem*.018+bl*.25,.13+bl,.125],[1.22,.172-fem*.014+bl*.2,.13+bl*.85,.125],[1.3,.182+bl*.08,.135+bl*.5+fem*.03,.13],[1.38,.19,.13+bl*.2+fem*.02,.13],[1.44,.185,.115,.12],[1.49,.15,.095,.105],[1.53,.095,.075,.085],[1.565,.075,.07,.075]].filter((r,i)=>i<2||r[0]>hem+.05);
 const opened=o.shirt!=null?rgb(o.shirt):null,ty=o.tie!=null?rgb(o.tie):null;
 const tcol=(p,t)=>{const fr=Math.sin(t)>0;const ax=Math.abs(p[0]);if(opened&&fr&&p[1]>1.12&&ax<(p[1]-1.1)*.2+.012)return ty&&ax<.024?ty:opened;if(o.stripe&&p[1]>1.24&&p[1]<1.32)return rgb(o.stripe);return top};
 B.loft(smooth(prof.map(([y,a,b,b2])=>({c:[0,y,-.01],a:a*w+pf,b:b+pf,b2:b2+pf,e:2.35}))),X,Z,{n:52,col:tcol,mat:(p,t)=>{const c=tcol(p,t);return c===top?tm:M.cloth},wt:wTorso,disp:pf?(p)=>{const k=1+.045*Math.abs(Math.sin(p[1]*38));return[p[0]*k,p[1],p[2]*k]}:null});
 if(trim){const f=(y,a,b,b2,h)=>B.loft([0,.3,.7,1].map((q,i)=>({c:[0,y-h/2+q*h,-.01],a:a+(i%3?.028:.004),b:b+(i%3?.028:.004),b2:b2+(i%3?.028:.004),e:2.35})),X,Z,{n:44,col:trim,mat:M.fur,wt:wTorso});
  f(hem+.02,prof[0][1]*w+pf,prof[0][2]+pf,prof[0][3]+pf,.085);
  // placket
  const zAt=y=>{for(let i=0;i<prof.length-1;i++)if(y<=prof[i+1][0]){const t=(y-prof[i][0])/(prof[i+1][0]-prof[i][0]);return lerp(prof[i][2],prof[i+1][2],t)-.01+pf}return .06};
  const R=[];for(let y=hem+.03;y<1.5;y+=.03)R.push({c:[0,y,zAt(y)-.004],a:.034,b:.024});B.loft(R,X,Z,{n:12,col:trim,mat:M.fur,wt:wTorso});
  B.loft([[1.475,.13,.1],[1.5,.135,.108],[1.54,.118,.1],[1.565,.09,.08]].map(r=>({c:[0,r[0],-.012],a:r[1],b:r[2]})),X,Z,{n:28,col:trim,mat:M.fur,wt:wTorso})}
 if(o.belt){const y=1.1,a=.178*w+bl*.235+pf,b=.134+bl*.985+pf,k=rgb(0x0b0a0a);B.loft([-.036,-.03,.03,.036].map((d,i)=>({c:[0,y+d,-.01],a:a+(i%3?.017:.004),b:b+(i%3?.017:.004),b2:.14+pf+(i%3?.012:0),e:2.35})),X,Z,{n:44,col:k,mat:M.leather,wt:wTorso});
  const g=rgb(0xd9a53a),zz=b+.006;B.box([0,y+.036,zz],[.05,.008,.012],g,M.metal,wTorso);B.box([0,y-.036,zz],[.05,.008,.012],g,M.metal,wTorso);B.box([.044,y,zz],[.008,.04,.012],g,M.metal,wTorso);B.box([-.044,y,zz],[.008,.04,.012],g,M.metal,wTorso)}
 // collar / scarf
 if(o.scarf!=null)B.loft([[1.47,.12,.1],[1.5,.128,.115],[1.55,.11,.105],[1.585,.09,.09]].map(r=>({c:[0,r[0],-.015],a:r[1],b:r[2]})),X,Z,{n:24,col:rgb(o.scarf),mat:M.fur,wt:wTorso});
 else if(!trim)B.loft([[1.49,.125,.092],[1.53,.112,.09],[1.565,.098,.082],[1.55,.082,.07]].map(r=>({c:[0,r[0],-.022],a:r[1]*(o.furcol?1.25:1),b:r[2]*(o.furcol?1.3:1)})),X,Z,{n:24,col:o.furcol?rgb(o.furcol):opened||top,mat:o.furcol?M.fur:tm,wt:wTorso});
 if(o.chain){const n=22;for(let i=0;i<=n;i++){const t=i/n*Math.PI,x=Math.cos(t)*.085,y=1.5-Math.sin(t)*.17,z=.105+Math.sin(t)*.035+bl*.3*Math.sin(t);B.ball([x,y,z],[.011,.011,.011],rgb(0xe8b33c),M.metal,wTorso,6)}B.ball([0,1.32,.15+bl*.33],[.03,.03,.01],rgb(0xf0c04c),M.metal,wTorso,10)}
 for(const s of[1,-1]){const sx=v=>v*s;
  // sleeve
  const aw=o.arm||1;const A=[[.09,.05,.08],[.14,.07,.085],[.19,.078,.08],[.26,.069,.07],[.34,.062,.062],[.4,.058,.058],[.44,.057,.057],[.5,.056,.055],[.58,.05,.05],[.655,.045,.045]];
  B.loft(smooth(A.map(([x,a,b])=>({c:[sx(x),1.475-(x<.2?(.2-x)*.35:0),-.03],a:(a+pf*.8)*aw,b:(b+pf*.8)*aw}))),Y,Z,{n:18,col:top,mat:tm,wt:(x)=>wArm(x),disp:pf?p=>{const k=1+.09*Math.abs(Math.sin(p[0]*42));return[p[0],1.475+(p[1]-1.475)*k,-.03+(p[2]+.03)*k]}:null});
  if(trim)B.loft([[.6,.052],[.61,.078],[.655,.08],[.668,.05]].map(([x,a])=>({c:[sx(x),1.475,-.03],a,b:a})),Y,Z,{n:18,col:trim,mat:M.fur,wt:()=>[[s>0?8:12,1]]});
  // hand
  const hw=()=>[[s>0?9:13,1]],hm=o.glove!=null?M.leather:M.skin,gz=o.glove!=null?1.18:1;
  B.loft([[.64,.026,.03],[.68,.024,.034],[.72,.021,.044],[.765,.018,.045],[.785,.012,.04]].map(([x,a,b])=>({c:[sx(x),1.475,-.03],a:a*gz,b:b*gz})),Y,Z,{n:14,col:glove,mat:hm,wt:hw});
  for(let f=0;f<4;f++){const z=-.062+f*.0215,l=[.062,.078,.084,.075][f];B.loft([0,.35,.7,1].map((q,i)=>({c:[sx(.772+l*q*.88),1.475-q*q*.05,z],a:(.0105-q*.002)*gz*(i==3?.6:1),b:(.0105-q*.002)*gz*(i==3?.6:1)})),Y,Z,{n:8,col:glove,mat:hm,wt:hw})}
  B.loft([[0,.014],[.5,.0125],[1,.007]].map(([q,a])=>({c:[sx(.7+q*.06),1.468-q*.02,.012+q*.03],a:a*gz,b:a*gz})),Y,Z,{n:8,col:glove,mat:hm,wt:hw});
  // leg
  const lw=o.leg||1;const L=[[1.04,.095,.11],[.98,.1,.112],[.9,.096,.1],[.78,.084,.09],[.66,.07,.077],[.58,.064,.071],[.5,.062,.069],[.38,.06,.068],[.24,.056,.062],[.12,.06,.066],[.075,.058,.065]];
  const sk=o.skirt?skin:pants;B.loft(smooth(L.map(([y,a,b])=>{const k=(o.bootH||0)>.2&&y<.45?.78:lw;return{c:[sx(.1),y,y<.3?-.015:0],a:a*k,b:b*k}}),2),X,Z,{n:18,col:sk,mat:o.skirt?M.skin:(o.pmat||M.cloth),wt:(x,y)=>wLeg(s*.1,y)});
  // boots
  const bh=o.bootH||.16;const bw=(x,y,z)=>{const t=sstep(z,.07,.13)*(y<.12?1:0);const o2=s>0?16:20;const l=sstep(y,.1,.17);return[[o2-1,l],[o2,(1-l)*(1-t)],[o2+1,(1-l)*t]]};
  if(bh>.2){B.loft([[.06,.055],[.12,.062],[bh*.6,.074],[bh,.08],[bh+.004,.066]].map(([y,a])=>({c:[sx(.1),y,-.018],a:a*1.02,b:a*1.1})),X,Z,{n:18,col:boots,mat:M.leather,wt:(x,y)=>bw(x,Math.max(y,.17),0)});
   if(trim)B.loft([[bh-.03,.078],[bh-.02,.1],[bh+.03,.1],[bh+.04,.075]].map(([y,a])=>({c:[sx(.1),y,-.018],a,b:a*1.05})),X,Z,{n:18,col:trim,mat:M.fur,wt:()=>[[s>0?15:19,1]]})}
  const F=[[-.105,.03,.05,.05],[-.09,.043,.07,.066],[-.03,.05,.078,.075],[.03,.048,.06,.056],[.09,.052,.046,.044],[.14,.049,.04,.038],[.175,.036,.034,.032],[.19,.018,.026,.02]];
  B.loft(F.map(([z,a,yc,b])=>({c:[sx(.105),yc-.008,z],a,b,b2:Math.min(b,yc-.006),e:2.4})),X,Y,{n:18,col:(p)=>p[1]<.018?rgb(0x0a0909):boots,mat:M.leather,wt:bw})}
 // neck + head
 B.loft([[1.47,.066,.062],[1.52,.058,.06],[1.57,.055,.06],[1.62,.055,.062]].map(r=>({c:[0,r[0],-.03],a:r[1],b:r[2]})),X,Z,{n:20,col:skin,mat:M.skin,wt:(x,y)=>[[3,sstep(y,1.52,1.47)],[4,.6],[5,sstep(y,1.54,1.6)]]});
 const hs=o.headS||1,HC=[0,1.672,-.012],G=(x,y,z,cx,cy,s,sy)=>Math.exp(-((x-cx)**2)/(2*s*s)-((y-cy)**2)/(2*(sy||s)**2));const ch=o.chub||0;
 const face=(p)=>{let x=p[0],y=p[1]-HC[1],z=p[2]-HC[2];const f=sstep(z,-.01,.05);// jaw taper
  const j=sstep(y,.0,-.11);x*=1-j*(.3-ch*.24-(fem?-.06:0));z*=1-j*.1;if(y<-.05)z+=j*.012*f;const ax=Math.abs(x);
  z+=f*(.030*G(x,y,0,0,-.022,.0105,.018)+.016*G(x,y,0,0,.004,.0085,.02)+.006*G(ax,y,0,.012,-.03,.006)+(fem?.004:.009)*G(ax,y,0,.03,.033,.024,.009)-.0155*G(ax,y,0,.033,.008,.0155,.0115)+(.007+ch*.012)*G(ax,y,0,.045,-.026,.02)+.0065*G(x,y,0,0,-.057,.019,.0055)+.007*G(x,y,0,0,-.069,.016,.006)-.0045*G(x,y,0,0,-.0632,.024,.002)-.004*G(x,y,0,0,-.083,.02,.006)+(.011-fem*.004)*G(x,y,0,0,-.103,.02,.014));
  x+=Math.sign(x)*ch*.02*G(0,y,0,0,-.045,.03)*sstep(z,-.05,.05);return[x*hs,HC[1]+y*hs,HC[2]+z*hs]};
 const lip=rgb(o.lip||(fem?0xa8433f:0x9a5a4a)),brow=rgb(o.brow??o.hair??0x2a1d14);
 const fcol=(p)=>{const x=p[0]/hs,y=(p[1]-HC[1])/hs,z=(p[2]-HC[2]),ax=Math.abs(x);let c=skin.slice();const mix=(d,t)=>{c=c.map((v,i)=>lerp(v,d[i],clamp(t)))};if(z>.03){
   mix([skin[0]*1.05,skin[1]*.62,skin[2]*.55],.42*G(ax,y,0,.05,-.03,.018)+.4*G(x,y,0,0,-.024,.014)*(o.redNose?1.8:.7));mix(lip,1.25*G(x,y,0,0,-.063,.02,.0075));mix([lip[0]*.25,lip[1]*.2,lip[2]*.2],.9*G(x,y,0,0,-.0632,.02,.0016));
   mix([skin[0]*.45,skin[1]*.36,skin[2]*.34],.65*G(ax,y,0,.033,.007,.017,.011));const by=.036-(ax-.032)**2*8;mix(brow,1.7*sstep(ax,.009,.016)*sstep(ax,.056,.046)*Math.exp(-((y-by)**2)/(2*.0042**2)));
   if(o.stubble)mix(brow,.42*sstep(y,-.035,-.06)+.3*G(x,y,0,0,-.047,.025,.006))}
  return c};
 {const R=[];const m=54;for(let i=0;i<=m;i++){const t=i/m*Math.PI,s=Math.max(.02,Math.sin(t));R.push({c:[0,HC[1]-Math.cos(t)*.118,HC[2]],a:.074*Math.pow(s,.8),b:.088*Math.pow(s,.8),b2:.1*Math.pow(s,.8)})}B.loft(R,X,Z,{n:76,warp:.62,mat:M.skin,wt:HW,disp:p=>face(p),col:p=>fcol(p)})}
 const at=(x,y,z)=>[x*hs,HC[1]+y*hs,HC[2]+z*hs];
 for(const s of[1,-1]){B.ball(at(.033*s,.007,.0665),[.0128*hs,.0128*hs,.0128*hs],(p)=>{const d=Math.hypot(p[0]-.0325*s*hs,p[1]-(HC[1]+.007*hs));return p[2]<HC[2]+.066?[.8,.78,.75]:d<.0028?[.01,.01,.01]:d<.0062?rgb(o.eye||0x4a3020):[.86,.84,.82]},M.eye,HW,26);
  // lids + ears
  B.ball(at(.033*s,.0152,.0655),[.0158*hs,.0062*hs,.0142*hs],[skin[0]*.8,skin[1]*.72,skin[2]*.7],M.skin,HW,14);
  B.ball(at(.077*s,0,-.012),[.009*hs,.03*hs,.018*hs],skin,M.skin,HW,12)}
 const shell=(off,keep,col,mat,dsp)=>{const R=[],m=30;for(let i=0;i<=m;i++){const t=i/m*Math.PI,s=Math.max(.02,Math.sin(t));R.push({c:[0,HC[1]-Math.cos(t)*(.118+off),HC[2]],a:.074*Math.pow(s,.8)+off,b:.088*Math.pow(s,.8)+off,b2:.1*Math.pow(s,.8)+off})}
  B.loft(R,X,Z,{n:44,col,mat,wt:HW,disp:p=>{const y=(p[1]-HC[1]),z=p[2]-HC[2];const k=keep(p[0],y,z);const q=face([p[0],p[1],p[2]]);const c=[0,HC[1],HC[2]-.01];const sc=k?1:.82;let r=[0,1,2].map(i=>c[i]+(q[i]-c[i])*sc);return dsp&&k?dsp(r):r}})};
 const hl=(x,y,z)=>y>.05+(z>0?z*.45:0)-(z<0?-z*1.1:0)-(z<-.02?.05:0);
 if(o.hairS=='short'||o.hairS=='slick')shell(o.hairS=='slick'?.007:.012,hl,hair,o.hairS=='slick'?[.25,0,1]:M.hair,o.hairS=='slick'?null:p=>p.map((v,i)=>v+.004*noise3(p[0]*60+i*9,p[1]*60,p[2]*60)));
 if(o.hairS=='long')shell(.016,(x,y,z)=>hl(x,y,z)||(z<.025&&Math.abs(x)>.045)||z<-.03,hair,M.hair,p=>[p[0]*(1+(p[1]<1.64?.12:0)),p[1]-(p[1]<1.62?.07:0),p[2]-(p[1]<1.62?.012:0)]);
 if(o.hairS=='afro')B.ball(at(0,.062,-.045),[.122,.112,.118],hair,M.hair,HW,24,p=>p.map((v,i)=>v+.006*noise3(p[0]*45+i*9,p[1]*45,p[2]*45)));
 if(o.hat=='beanie'){const c=rgb(o.hatc);shell(.016,(x,y,z)=>y>.045,c,M.fur);B.loft([[.035,.0],[.038,.013],[.07,.014],[.074,0]].map(([y,e])=>({c:at(0,y,-.008),a:(.087+e)*hs,b:(.095+e)*hs,b2:(.104+e)*hs})),X,Z,{n:32,col:c.map(v=>v*.8),mat:M.fur,wt:HW});if(o.pom)B.ball(at(0,.145,-.02),[.034,.034,.034],[.9,.9,.9],M.fur,HW,12)}
 if(o.hat=='fedora'){const c=rgb(o.hatc);B.loft([[.052,.155,.18],[.058,.158,.183],[.062,.1,.112],[.09,.096,.108],[.13,.088,.1],[.165,.078,.09],[.172,.04,.06]].map(r=>({c:at(0,r[0],-.012),a:r[1],b:r[2]})),X,Z,{n:36,col:p=>{const y=p[1]-HC[1];return y>.066&&y<.088?[.02,.02,.02]:c},mat:M.cloth,wt:HW})}
 if(o.hat=='cap'){const c=rgb(o.hatc);shell(.012,(x,y,z)=>y>.045,c,M.cloth);B.loft([[.06,.07,.01],[.1,.078,.008],[.14,.066,.007],[.165,.03,.005]].map(([z,a,b])=>({c:at(0,.052-(z-.06)*.18,z),a,b})),X,Y,{n:20,col:c,mat:M.cloth,wt:HW})}
 if(o.shades||o.specs){const k=o.shades?[.012,.012,.015]:rgb(0xc9a24a);for(const s of[1,-1]){if(o.shades)B.box(at(.034*s,.007,.098),[.024,.0165,.006],k,[.05,0,0],HW);else{const n=20;for(let i=0;i<n;i++){const t=i/n*6.283;B.ball(at(.033*s+Math.cos(t)*.019,-.002+Math.sin(t)*.0155,.106),[.003,.003,.003],k,M.metal,HW,5)}}B.box(at(.077*s,.012,.045),[.002,.003,.06],k,M.metal,HW)}B.box(at(0,.009,.107),[.011,.0025,.0025],k,M.metal,HW)}
 if(o.goatee)B.ball(at(0,-.1,.075),[.022,.026,.018],hair,M.hair,HW,14);
 if(o.tache)for(const s of[1,-1])B.ball(at(.018*s,-.046,.092),[.022,.0085,.011],hair,M.hair,HW,12,p=>[p[0],p[1]-Math.abs(p[0])*.28,p[2]]);
 if(o.mask)shell(.008,(x,y,z)=>y<-.012&&z>-.07,rgb(o.mask),M.cloth);
 if(o.santa){const wh=[.93,.92,.9];
  // beard: layered lofted volume with strand noise
  const bw=(x,y)=>[[5,sstep(y,1.38,1.55)*.75+.25],[3,(1-sstep(y,1.38,1.55))*.75]];
  const R=[];const Q=[[1.318,.012,.012,.17],[1.34,.045,.035,.165],[1.38,.075,.05,.15],[1.43,.095,.062,.125],[1.48,.105,.07,.1],[1.53,.108,.076,.075],[1.575,.104,.078,.056],[1.61,.098,.072,.05],[1.64,.09,.058,.05]];
  for(const[y,a,b,z]of Q)R.push({c:[0,y,z-.02],a,b,b2:b*1.1});
  B.loft(R,X,Z,{n:64,col:p=>{const s=.86+.14*noise3(p[0]*70,p[1]*9,3);return wh.map(v=>v*s)},mat:M.fur,wt:bw,disp:(p,t)=>{const k=.0085*Math.sin(t*19+p[1]*26)+.006*Math.sin(t*37-p[1]*41);const r=Math.hypot(p[0],p[2]-.06)||1;return[p[0]+p[0]/r*k,p[1]-.012*Math.abs(Math.sin(t*9.5)),p[2]+Math.max(0,p[2]-.06)/r*k]}});
  // sideburn + hair back
  for(const s of[1,-1])B.ball(at(.078*s,-.02,.01),[.022,.062,.045],wh,M.fur,HW,16);
  B.ball([0,1.61,-.075],[.092,.085,.055],wh,M.fur,HW,20);
  for(const s of[1,-1])B.ball(at(.026*s,-.047,.1),[.036,.0135,.017],[1,.99,.97],M.fur,HW,18,p=>[p[0],p[1]-Math.pow(Math.abs(p[0]),1.4)*.55,p[2]-Math.abs(p[0])*.28]);
  for(const s of[1,-1])B.ball(at(.034*s,.039,.088),[.021,.0075,.0085],wh,M.fur,HW,12,p=>[p[0],p[1]-Math.abs(Math.abs(p[0])-.03)*.18,p[2]]);
  // hat with fold
  const red=top;const H=[[1.725,.093,.104,0,-.012],[1.76,.096,.106,0,-.014],[1.8,.088,.097,.004,-.022],[1.845,.074,.08,.016,-.04],[1.88,.058,.06,.042,-.062],[1.895,.045,.046,.078,-.085],[1.88,.036,.036,.112,-.1],[1.84,.028,.028,.138,-.108],[1.79,.02,.02,.15,-.11]];
  B.loft(smooth(H.map(([y,a,b,x,z])=>({c:[x,y,z],a,b}))),X,Z,{n:30,col:red,mat:M.cloth,wt:HW});
  B.loft([[1.695,.09,.102],[1.705,.108,.12],[1.725,.113,.125],[1.748,.108,.12],[1.756,.09,.1]].map(r=>({c:[0,r[0],-.01],a:r[1],b:r[2]})),X,Z,{n:44,col:wh,mat:M.fur,wt:HW,disp:(p,t)=>[p[0]*(1+.02*Math.sin(t*13)),p[1],p[2]*(1+.02*Math.sin(t*17))]});
  B.ball([.152,1.765,-.112],[.034,.034,.034],wh,M.fur,HW,18)}
 return B.build()}
export const charMat=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.75});m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aMat;varying vec3 vMat3;varying vec3 vBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMat3=aMat;vBind=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vMat3;varying vec3 vBind;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hgt(vec3 p){vec3 q=p+.05*n3(p*9.);return vMat3.y*(.011*n3(q*vec3(13.,17.,13.))+.004*n3(q*34.))+vMat3.z*.0011*n3(p*vec3(260.,200.,260.));}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=vMat3.x;')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=(vMat3.x<.3&&vMat3.x>.2&&vMat3.y+vMat3.z==0.)?.9:0.;')
 .replace('#include <color_fragment>',`#include <color_fragment>
 {float f=n3(vBind*vec3(300.,260.,300.));diffuseColor.rgb*=1.-min(.32,vMat3.z*.11)*f;diffuseColor.rgb*=1.-vMat3.y*.18*n3(vBind*vec3(13.,17.,13.));}`)
 .replace('#include <normal_fragment_maps>',`{float h=hgt(vBind);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1)*faceDirection;vec3 gr=sign(dt)*(dFdx(h)*R1+dFdy(h)*R2);float fade=1.-smoothstep(3.,14.,vViewPosition.z);normal=normalize(abs(dt)*normal-gr*fade);}`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float fr=pow(1.-saturate(dot(normalize(vNormal),normalize(vViewPosition))),3.);totalEmissiveRadiance+=diffuseColor.rgb*fr*.10*min(1.,vMat3.x);}`)};return m})();
const CLIPS={};
export async function loadClips(){const res=await fetch(new URL('../data/anim.json',import.meta.url));if(!res.ok)throw new Error('could not load data/anim.json');const ANIM=await res.json();
for(const[k,c]of Object.entries(ANIM.clips)){const s=atob(c.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const d=new Int16Array(u.buffer),st=3+22*4,times=[];const n=c.n;for(let i=0;i<=n;i++)times.push(i/n*c.d);
 const hp=[];const mx=k=='idle'||k=='agree'||k=='shake'||k=='walkf'?1:0;for(let i=0;i<=n;i++){const f=(i%n)*st;const y=d[f+1]/1e4;hp.push(d[f]/1e4-(k=='walkf'?0:d[0]/1e4),1.03+(mx?y-1.03:y+.005)-.0,(d[f+2]-d[2])/1e4*.6)}
 const tr=[new THREE.VectorKeyframeTrack('Hips.position',times,hp)];
 BN.forEach((b,bi)=>{const v=[];for(let i=0;i<=n;i++){const f=(i%n)*st+3+bi*4;for(let q=0;q<4;q++)v.push(d[f+q]/32000)}tr.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,v))});CLIPS[k]=new THREE.AnimationClip(k,c.d,tr)}}
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),D2R=Math.PI/180;const QE=(x,y,z,o='XYZ')=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*D2R,y*D2R,z*D2R,o));
// procedural poses (bind = T pose, facing +z)
const POSES={
 give:{RArm:QE(0,62,38,'YZX'),RForeArm:QE(0,30,0),LArm:QE(0,-62,-38,'YZX'),LForeArm:QE(0,-30,0),Spine1:QE(6,0,0)},
 wind:{RArm:QE(0,-42,-4,'YZX'),RForeArm:QE(0,38,0),LArm:QE(0,-40,-55,'YZX'),LForeArm:QE(0,-60,0),Spine:QE(0,-22,0),Spine1:QE(0,-24,0),Head:QE(0,34,0)},
 hit:{RArm:QE(0,112,2,'YZX'),RForeArm:QE(0,24,0),LArm:QE(0,10,-62,'YZX'),LForeArm:QE(0,-30,0),Spine:QE(5,28,0),Spine1:QE(5,26,0),Head:QE(0,-30,0)},
 list:{LArm:QE(0,-52,-42,'YZX'),LForeArm:QE(0,-62,0),RArm:QE(0,48,46,'YZX'),RForeArm:QE(0,78,0),Head:QE(18,0,0)},
 joy:{RArm:QE(0,20,-62,'YZX'),LArm:QE(0,-20,62,'YZX'),RForeArm:QE(0,20,-22),LForeArm:QE(0,-20,22),Head:QE(-12,0,0)},
 cross:{RArm:QE(0,52,58,'YZX'),RForeArm:QE(0,92,18),LArm:QE(0,-48,-62,'YZX'),LForeArm:QE(0,-95,-14),Head:QE(-6,0,0)},
 fly:{RArm:QE(0,-30,-30,'YZX'),LArm:QE(0,30,30,'YZX'),RUpLeg:QE(-40,0,-14),LUpLeg:QE(-10,0,14),RLeg:QE(50,0,0),LLeg:QE(20,0,0),Head:QE(-20,0,0),Spine1:QE(-14,0,0)},
 sit:{RUpLeg:QE(-88,0,-6),LUpLeg:QE(-88,0,6),RLeg:QE(82,0,0),LLeg:QE(82,0,0),RArm:QE(0,72,30,'YZX'),LArm:QE(0,-72,-30,'YZX'),RForeArm:QE(0,20,0),LForeArm:QE(0,-20,0),Spine:QE(-4,0,0),RFoot:QE(0,0,0),LFoot:QE(0,0,0),Hips:QE(0,0,0),Spine1:QE(0,0,0),Spine2:QE(0,0,0)},
 throwA:{RArm:QE(0,-30,-50,'YZX'),RForeArm:QE(0,70,0),LArm:QE(0,-70,-10,'YZX'),Spine1:QE(-8,-26,0)},
 throwB:{RArm:QE(0,96,24,'YZX'),RForeArm:QE(0,8,0),LArm:QE(0,-10,-60,'YZX'),Spine1:QE(14,24,0)},
 jump:{RUpLeg:QE(-46,0,0),RLeg:QE(62,0,0),LUpLeg:QE(-8,0,0),LLeg:QE(34,0,0),RArm:QE(0,10,16,'YZX'),LArm:QE(0,-10,-16,'YZX')},
 slide:{Hips:QE(0,0,0),Spine:QE(-26,0,0),Spine1:QE(-10,0,0),RUpLeg:QE(-88,0,-8),LUpLeg:QE(-74,0,8),RLeg:QE(18,0,0),LLeg:QE(38,0,0),RArm:QE(0,-58,52,'YZX'),LArm:QE(0,40,-20,'YZX'),RForeArm:QE(0,10,0),LForeArm:QE(0,-24,0),Head:QE(20,0,0)},
 vault:{Spine:QE(26,0,0),Spine1:QE(14,0,0),RArm:QE(0,58,74,'YZX'),RForeArm:QE(0,4,0),LArm:QE(0,20,-8,'YZX'),LForeArm:QE(0,-40,0),RUpLeg:QE(-92,0,-34),LUpLeg:QE(-70,0,-20),RLeg:QE(84,0,0),LLeg:QE(70,0,0),Head:QE(-22,0,0)},
 flinch:{RArm:QE(0,58,-12,'YZX'),RForeArm:QE(0,92,0),LArm:QE(0,-46,-26,'YZX'),LForeArm:QE(0,-86,0),Spine:QE(8,0,0),Spine1:QE(-10,16,8),Head:QE(8,24,0),RUpLeg:QE(-24,0,0),RLeg:QE(36,0,0)},
 dive:{RArm:QE(0,30,-84,'YZX'),LArm:QE(0,-30,84,'YZX'),RForeArm:QE(0,14,0),LForeArm:QE(0,-14,0),RUpLeg:QE(14,0,0),LUpLeg:QE(-18,0,0),RLeg:QE(26,0,0),LLeg:QE(48,0,0),Head:QE(-34,0,0)},
 punch:{RArm:QE(0,88,4,'YZX'),RForeArm:QE(0,0,0),LArm:QE(0,-50,-50,'YZX'),LForeArm:QE(0,-90,0),Spine1:QE(6,24,0)}
};
export class Char{constructor(geo,scale=1){this.g=new THREE.Group();this.bones=BN.map((n,i)=>{const b=new THREE.Bone();b.name=n;const p=BJ[i],q=BP[i]>=0?BJ[BP[i]]:[0,0,0];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return b});BP.forEach((p,i)=>{if(p>=0)this.bones[p].add(this.bones[i])});
  this.root=new THREE.Group();this.root.add(this.bones[0]);this.g.add(this.root);this.mesh=new THREE.SkinnedMesh(geo,charMat);this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.root.add(this.mesh);this.root.updateMatrixWorld(true);this.mesh.bind(new THREE.Skeleton(this.bones));this.mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.7);this.root.scale.setScalar(scale);
  this.by={};this.bones.forEach(b=>this.by[b.name]=b);this.mx=new THREE.AnimationMixer(this.root);this.act={};this.cur=null;this.pose={};this.t=Math.random()*9}
 play(n,f=.2,spd=1){if(this.cur!==n){const a=this.act[n]||(this.act[n]=this.mx.clipAction(CLIPS[n]));a.reset();a.time=n=='idle'||n=='guard'?Math.random()*2:0;a.enabled=true;a.setEffectiveWeight(1);if(this.cur){a.crossFadeFrom(this.act[this.cur],f,false)}a.play();this.cur=n}this.act[n].timeScale=spd}
 set(p,w,rate=99){this.pose[p]=this.pose[p]||{w:0,t:0,r:rate};this.pose[p].t=w;this.pose[p].r=rate;if(rate>=99)this.pose[p].w=w}
 clear(rate=8){for(const k in this.pose){this.pose[k].t=0;this.pose[k].r=rate}}
 update(dt){this.mx.update(dt);for(const k in this.pose){const o=this.pose[k];o.w+=clamp(o.t-o.w,-o.r*dt,o.r*dt);if(o.w>.001){const P=POSES[k];for(const b in P)this.by[b].quaternion.slerp(P[b],sstep(o.w,0,1))}}
  // head tracks points of interest
  this.ly=lerp(this.ly||0,this.look??0,Math.min(1,dt*5));if(Math.abs(this.ly)>.01){this.by.Neck.quaternion.multiply(_q.setFromEuler(_e.set(0,this.ly*.4,0)));this.by.Head.quaternion.multiply(_q.setFromEuler(_e.set(0,this.ly*.55,0)))}}}
