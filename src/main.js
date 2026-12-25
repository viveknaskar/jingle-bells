import {angDiff, charMat, clamp, loadClips} from './chars.js';
import {$, Q, TOUCH, UT, camera, renderer, scene, setQualityName} from './core.js';
import {groundH, pushOut} from './map.js';
import {MAT, buildMaterials, roadMat, walkMat, waterMat} from './materials.js';
import {buildWorld, coneMat} from './world.js';
import {VEH, _eu, buildFleet, buildSleigh, drawFleet, poseSleigh, sleigh} from './vehicles.js';
import {_v1, applyQ, bloomP, buildFX, composer, dynScale, frameN, fxUpdate, gradeP, lightsUpdate, render, setDynScale} from './fx.js';
import {audioUpdate} from './audio.js';
import {DYN, PROPS, buildCarFX, fleetFX, propsUpdate, vehProps} from './real.js';
import {G, GOONS, NIGHT, P, PEDS, STOPS, buildGame, camUpdate, carDrive, cutUpdate, flyUpdate, footUpdate, goonUpdate, heat, heatUpdate, inp, keys, pedUpdate, place, policeAI, pressed, shotsUpdate, sleighCall, sleighDrive, spawnTraffic, startStop, survival, timersUpdate, trafficAI, vehVeh, weather, worldUpdate} from './game.js';
import {bubble, buildMap, endGame, hudUpdate, setState, startGame, syncOpt, touchSetup} from './ui.js';

// ===== MAIN LOOP =====
let last=0,fpsA=60,fpsT=0;
function step(dt0){const dt=dt0*G.slow;timersUpdate(dt0);worldUpdate(dt);G.t+=dt;G.shake=Math.max(0,G.shake-dt0*1.6);G.hurt=Math.max(0,G.hurt-dt0*1.8);gradeP.uniforms.hurt.value=G.hurt*.7+(G.hp<25?.25:0);
 const f=P.veh||P;
 if(G.state=='play'||G.state=='cut'){if(G.state=='play'){G.clock+=dt;if(G.clock>=NIGHT){endGame(false);return}survival(dt);heatUpdate(dt)}weather(dt);
  if(sleigh.call)sleighCall(dt);
  if(P.veh){const v=P.veh,I=G.state=='play'&&P.down<=0?inp():{f:0,r:0};if(v.isSleigh){sleighDrive(v,dt,I);P.ch.set('sit',1);P.ch.play('idle',.1);P.ch.g.visible=true}else{carDrive(v,dt,I);P.ch.g.visible=false}P.x=v.x;P.y=v.y;P.z=v.z;P.h=v.h}
  else{footUpdate(dt);if(sleigh.y>0&&!sleigh.call){sleigh.y=Math.max(groundH(sleigh.x,sleigh.z,sleigh.y),sleigh.y-6*dt)}}
  for(let i=VEH.length-1;i>=0;i--){const v=VEH[i];if(v.mode=='traffic'){trafficAI(v,dt);if(v.stuck>25&&Math.hypot(v.x-camera.position.x,v.z-camera.position.z)>80)VEH.splice(i,1)}else if(v.mode=='police')policeAI(v,dt)}
  vehVeh(dt);const nT=VEH.filter(v=>v.mode=='traffic').length;if(nT<Q.cars&&frameN%20==0)spawnTraffic(false);
  PEDS.forEach((n,i)=>pedUpdate(n,i,dt));for(const g of GOONS)goonUpdate(g,dt);shotsUpdate(dt);
  if(G.leftover){const n=G.leftover;if(n.fly){if(flyUpdate(n,dt)){n.fly=null;n.ch.play('run',.2);bubble(n,'I\'m telling my mom!');n.run=6}}else{n.run-=dt;const a=Math.atan2(n.x-P.x,n.z-P.z);n.h+=angDiff(a,n.h)*dt*5;const q={x:n.x+Math.sin(n.h)*5*dt,z:n.z+Math.cos(n.h)*5*dt};pushOut(q,.4,n.y+.3);n.x=q.x;n.z=q.z;n.y+=(groundH(n.x,n.z,n.y)-n.y)*Math.min(1,dt*10);if(n.run<0){n.ch.g.visible=false;G.leftover=null}}if(n.ch.g.visible){place(n);n.ch.update(dt)}}
  if(G.cut)cutUpdate(dt);poseSleigh(dt);P.ch.update(dt);
  if(P.veh?.isSleigh){_v1.set(0,.93,-.28).applyEuler(_eu.set(sleigh.pitch,sleigh.h,sleigh.roll,'YXZ'));P.ch.g.position.set(sleigh.x+_v1.x,sleigh.y+_v1.y-.76,sleigh.z+_v1.z);P.ch.g.rotation.set(sleigh.pitch,sleigh.h,sleigh.roll,'YXZ')}else P.ch.g.rotation.set(0,P.h,0);
  if(G.state=='play'||G.state=='over')camUpdate(dt0);hudUpdate(dt0)
 }else if(G.state=='title'||G.state=='over'){titleCam(dt0);for(const v of VEH)if(v.mode=='traffic')trafficAI(v,dt);poseSleigh(dt);P.ch.update(dt)}
 if(P.veh&&P.veh.y<1.6)vehProps(P.veh);for(const v of VEH)if(v!==P.veh&&(v.mode=='police'||v.mode=='idle'&&Math.hypot(v.vx||0,v.vz||0)>1))vehProps(v);propsUpdate(dt);fleetFX(dt);drawFleet();fxUpdate(dt);lightsUpdate(dt0,G.state=='title'||G.state=='over'?camera.position.x+Math.sin(tcY)*14:f.x,G.state=='title'||G.state=='over'?camera.position.z+Math.cos(tcY)*14:f.z);
 let near_=1e9;for(const v of VEH)if(v.mode=='police')near_=Math.min(near_,Math.hypot(v.x-f.x,v.z-f.z));audioUpdate(dt0,{alt:clamp((P.y||0)/60),spd:clamp(Math.hypot(f.vx||0,f.vz||0)/35),car:!!P.veh&&!P.veh.isSleigh&&G.state=='play',thr:inp().f>0?1:0,sleigh:P.veh===sleigh,siren:G.stars?clamp(1.1-near_/130):0});for(const k in pressed)delete pressed[k]}
let tcT=0,tcY=0;function titleCam(dt){tcT+=dt;// slow street-level drift with the tree behind
 const t=tcT*.05;const pt=innerWidth<innerHeight;camera.position.set(257+Math.sin(t)*1.2,2.1+Math.sin(t*.7)*.25,343.4+Math.cos(t)*.8);const look=pt?[268,2.6,333]:[263.6,3.3,333.6];tcY=Math.atan2(look[0]-camera.position.x,look[2]-camera.position.z);camera.up.set(0,1,0);camera.lookAt(...look);camera.fov=innerWidth<innerHeight?70:50;camera.updateProjectionMatrix()}
function frame(t){requestAnimationFrame(frame);if(window.HOLD)return;const raw=Math.min(.25,(t-last)/1000||.016);last=t;if(document.hidden)return;if(G.state!='pause'){let d=Math.min(raw,.1);if(d>.045){step(d/2);step(d/2)}else step(d)}else hudUpdate(0);render(raw);
 fpsA+=((1/Math.max(raw,.001))-fpsA)*.04;fpsT+=raw;if(fpsT>4&&G.state!='pause'){fpsT=0;if(fpsA<27&&dynScale>.5){setDynScale(Math.max(.5,dynScale*.84));applyQ()}}}
async function boot(){const bar=(t,p)=>{$('lt').textContent=t;$('lb').style.transform=`scaleX(${p})`;return new Promise(r=>setTimeout(r,30))};
 try{syncOpt();if(TOUCH)touchSetup();await bar('Loading fonts',.05);try{await Promise.race([Promise.all([document.fonts.load('700 40px Oswald'),document.fonts.load('500 40px Oswald')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 await bar('Painting brownstones',.15);await Promise.all([loadClips(),buildMaterials()]);await bar('Building New York',.4);buildWorld();await bar('Parking the taxis',.6);buildFleet();buildCarFX();buildSleigh();await bar('Waking the reindeer',.72);buildFX();await bar('Checking the list twice',.82);buildGame();buildMap();await bar('Making it snow',.94);poseSleigh(0);P.ch.play('idle');P.ch.g.position.set(P.x,P.y,P.z);P.ch.g.rotation.y=P.h;setState('title');step(.016);render(.016);
 $('loading').hidden=true;$('title').hidden=false;window.READY=1;requestAnimationFrame(frame)}catch(e){console.error(e);$('lt').textContent='Could not start the 3D engine: '+e.message+'. Try a recent Chrome, Edge, Safari or Firefox with hardware acceleration on.'}}
window.GAME={get PROPS(){return PROPS},get DYN(){return DYN},get bloomP(){return bloomP},get composer(){return composer},MAT,get mats(){return{roadMat,walkMat,waterMat,coneMat,charMat}},G,P,STOPS,VEH,GOONS,PEDS,sleigh:()=>sleigh,camera,step,render,startGame,startStop,keys,scene,renderer,heat,UT,applyQ,setQ:q=>{setQualityName(q);applyQ()},endGame};
boot();
