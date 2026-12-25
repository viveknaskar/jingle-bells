import {clamp} from './chars.js';

// ===== MAP LAYOUT: x = east, z = south. 6 x 8 blocks, river in row 5 =====
export const LX=[0,84,168,252,336,420,504],LZ=[0,84,168,252,336,420,560,644,728];
export const NX=6,NZ=8,RIV=5,RIVZ0=431,RIVZ1=549;
export const isPark=(i,j)=>(i==2||i==3)&&(j==1||j==2);
export const roadV=(i,j)=>!(i==3&&(j==1||j==2))&&!(j==RIV&&i!=3)&&j>=0&&j<NZ;
export const roadH=(i,j)=>!(j==2&&(i==2||i==3))&&i>=0&&i<NX;
export const district=(x,z)=>{if(z>=RIVZ1)return x<250?'Brooklyn Heights':'Bushwick';if(z>RIVZ0)return'East River Bridge';if(z<78)return'Harlem';if(z<252){if(x>168&&x<336)return'Central Park';return x<168?'Upper West Side':'Upper East Side'}if(z<336)return'Midtown';return x<250?'Greenwich Village':'East Village'};
// collision hash
export const CELL=21,GRID=new Map();export const gk=(a,b)=>a*1000+b;
export function addCol(o){for(let a=Math.floor(o.x0/CELL);a<=Math.floor(o.x1/CELL);a++)for(let b=Math.floor(o.z0/CELL);b<=Math.floor(o.z1/CELL);b++){const k=gk(a,b);if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(o)}return o}
export const colsAt=(x,z)=>GRID.get(gk(Math.floor(x/CELL),Math.floor(z/CELL)))||[];
const RAMPS=[];const rampHash=new Map();
export function addRamp(r){RAMPS.push(r);for(let a=Math.floor(r.x0/CELL);a<=Math.floor(r.x1/CELL);a++)for(let b=Math.floor(r.z0/CELL);b<=Math.floor(r.z1/CELL);b++){const k=gk(a,b);if(!rampHash.has(k))rampHash.set(k,[]);rampHash.get(k).push(r)}}
export const inBlock=(x,z)=>{if(z>RIVZ0&&z<RIVZ1)return false;for(let i=0;i<NX;i++)if(x>LX[i]+7&&x<LX[i+1]-7){for(let j=0;j<NZ;j++){if(z>LZ[j]+7&&z<LZ[j+1]-7)return true}if(x>168&&x<336&&z>84+7&&z<252-7)return true;return false}if(x>LX[2]+7&&x<LX[4]-7&&z>LZ[1]+7&&z<LZ[3]-7)return true;return x<-7||x>511||z<-7||z>735};
const onBridge=(x,z)=>z>RIVZ0&&z<RIVZ1&&Math.abs(x-252)<9.2;
// terrain height; y lets roofs count as ground when you are above them
export function groundH(x,z,y=0){let h;if(x<-17||x>521||z<-17||z>745)h=-4;else if(z>RIVZ0&&z<RIVZ1)h=onBridge(x,z)?0:-4;else h=inBlock(x,z)?.16:0;
 for(const r of rampHash.get(gk(Math.floor(x/CELL),Math.floor(z/CELL)))||[])if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1){const d=r.ax=='z'?(r.s>0?z-r.z0:r.z1-z):(r.s>0?x-r.x0:r.x1-x);h=Math.max(h,.16+r.h*clamp((r.len-d)/(r.len-r.land)))}
 for(const c of colsAt(x,z))if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1&&y>c.h-.7)h=Math.max(h,c.h);return h}
export function pushOut(p,rad,y){let hit=null;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){for(const c of colsAt(p.x+a*rad,p.z+b*rad)){if(y>c.h-.6)continue;const nx=clamp(p.x,c.x0,c.x1),nz=clamp(p.z,c.z0,c.z1);let dx=p.x-nx,dz=p.z-nz;const d=Math.hypot(dx,dz);if(d>=rad)continue;if(d>1e-5){p.x=nx+dx/d*rad;p.z=nz+dz/d*rad;hit={x:dx/d,z:dz/d}}else{const L=p.x-c.x0,Rr=c.x1-p.x,N=p.z-c.z0,S=c.z1-p.z,m=Math.min(L,Rr,N,S);if(m==L){p.x=c.x0-rad;hit={x:-1,z:0}}else if(m==Rr){p.x=c.x1+rad;hit={x:1,z:0}}else if(m==N){p.z=c.z0-rad;hit={x:0,z:-1}}else{p.z=c.z1+rad;hit={x:0,z:1}}}}}return hit}
export function rayBlocked(o,t,pad=.25){// returns fraction 0..1 of first hit along o->t
 let best=1;const dx=t.x-o.x,dy=t.y-o.y,dz=t.z-o.z,seen=new Set();for(let s=0;s<=1.001;s+=.1){for(const c of colsAt(o.x+dx*s,o.z+dz*s)){if(seen.has(c)||c.thin)continue;seen.add(c);let a=0,b=1,ok=true;for(const[p,d,lo,hi]of[[o.x,dx,c.x0-pad,c.x1+pad],[o.y,dy,-5,c.h+pad],[o.z,dz,c.z0-pad,c.z1+pad]]){if(Math.abs(d)<1e-6){if(p<lo||p>hi){ok=false;break}}else{let t0=(lo-p)/d,t1=(hi-p)/d;if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);b=Math.min(b,t1);if(a>b){ok=false;break}}}if(ok&&a<best)best=a}}return best}
// road graph: BFS between intersections
const nid=(i,j)=>j*(NX+1)+i;export const nbr=(i,j)=>{const o=[];if(roadV(i,j)&&j<NZ)o.push([i,j+1]);if(j>0&&roadV(i,j-1))o.push([i,j-1]);if(roadH(i,j)&&i<NX)o.push([i+1,j]);if(i>0&&roadH(i-1,j))o.push([i-1,j]);return o};
export function nearNode(x,z){let b=null,bd=1e9;for(let i=0;i<=NX;i++)for(let j=0;j<=NZ;j++){if(i==3&&j==2)continue;const d=Math.abs(LX[i]-x)+Math.abs(LZ[j]-z);if(d<bd){bd=d;b=[i,j]}}return b}
export function route(a,b){const prev={},st=nid(...a),en=nid(...b);const q=[a];prev[st]=null;while(q.length){const n=q.shift();if(nid(...n)==en)break;for(const m of nbr(...n))if(!(nid(...m)in prev)){prev[nid(...m)]=n;q.push(m)}}const o=[];let c=b;while(c){o.unshift(c);c=prev[nid(...c)]}return o}
