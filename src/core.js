import * as THREE from 'three';
import {mulberry} from './chars.js';

// ===== CORE: renderer, quality, helpers =====
export const $=id=>document.getElementById(id);
export const PI=Math.PI,TAU=PI*2;
export const QUAL={low:{pr:.75,shadow:0,refl:0,bloom:1,snow:4000,peds:10,cars:14,aa:0},med:{pr:1,shadow:1024,refl:0,bloom:1,snow:8000,peds:16,cars:20,aa:2},high:{pr:1.25,shadow:2048,refl:1,bloom:1,snow:13000,peds:22,cars:26,aa:4}};
export let store={};try{store=JSON.parse(localStorage.getItem('slaybells')||'{}')}catch(e){}
export const saveStore=()=>{try{localStorage.setItem('slaybells',JSON.stringify(store))}catch(e){}};
export const TOUCH=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches;
export let qName=store.q||(TOUCH?'low':'med'),Q=QUAL[qName];
export const canvas=$('c');
export const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.enabled=true;renderer.info.autoReset=false;
export const scene=new THREE.Scene();export const FOGC=new THREE.Color(0x2a3346);scene.fog=new THREE.FogExp2(FOGC.clone(),.0052);
export const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.12,1500);
export const rnd=mulberry(20261225);export const R=(a,b)=>a+(b-a)*rnd(),RI=(a,b)=>Math.floor(R(a,b+1)),pick=a=>a[Math.floor(rnd()*a.length)];
export const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
export const UT={time:{value:0},wind:{value:new THREE.Vector2(1,.3)},storm:{value:0}};
// geometry builder: merges static meshes per (cell, material)
export class GB{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 quad(a,b,c,d,n,uv,col=[1,1,1]){const s=this.p.length/3;for(const q of[a,b,c,d]){this.p.push(...q);this.n.push(...n);this.c.push(...col)}this.u.push(...(uv||[0,0,1,0,1,1,0,1]));this.i.push(s,s+1,s+2,s,s+2,s+3)}
 // axis box; faces string subset of 'nsewtb'
 box(x0,y0,z0,x1,y1,z1,col=[1,1,1],faces='nsewt',uvs=1){const w=(x1-x0)*uvs,d=(z1-z0)*uvs,h=(y1-y0)*uvs;
  if(faces.includes('s'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[0,0,w,0,w,h,0,h],col);
  if(faces.includes('n'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],[0,0,w,0,w,h,0,h],col);
  if(faces.includes('e'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],[0,0,d,0,d,h,0,h],col);
  if(faces.includes('w'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[0,0,d,0,d,h,0,h],col);
  if(faces.includes('t'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[0,0,w,0,w,d,0,d],col);
  if(faces.includes('b'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],[0,0,w,0,w,d,0,d],col)}
 geo(g,m,col){const s=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,v=V3(0,0,0),nm=new THREE.Matrix3().getNormalMatrix(m);for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.u.push(U?U.getX(k):0,U?U.getY(k):0);this.c.push(...(col||[1,1,1]))}if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(s+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(s+k)}
 build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
export const mat4=(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0)=>new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V3(sx,sy,sz));
export const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
export const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const tex=(c,srgb=true,rep=true)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
// other modules cannot assign to an imported binding, so they use these
export function setQuality(v){Q=v}
export function setQualityName(v){qName=v}
