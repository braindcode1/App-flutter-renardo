import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const L=1080,H=1920; let r,s,cam,tout={},soleil,salle;
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const boite=(x,y,z,m,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x,y,z),m);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;s.add(o);return o;};
window.monter=async(persos,classe=true)=>{
  await document.fonts.ready; await document.fonts.load('800 40px B');
  r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(window.ECH||1);r.setSize(L,H);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.02;document.body.style.margin=0;document.body.append(r.domElement);
  s=new THREE.Scene();s.background=new THREE.Color('#fbeed8');const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.62;
  soleil=new THREE.DirectionalLight('#fff1dc',2.1);soleil.position.set(2.2,4.6,4.4);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);soleil.shadow.radius=6;soleil.shadow.normalBias=.012;Object.assign(soleil.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.2,near:.5,far:14});s.add(soleil);
  const dos=new THREE.DirectionalLight('#bcd7ff',1.1);dos.position.set(-2.5,2.4,-2);s.add(dos);const fond=new THREE.PointLight('#fff1dc',9,7,1.6);fond.position.set(0,2.9,2.6);s.add(fond);
  const mat=(c,k={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...k});
  {
    const sol=toile(1024,1024,g=>{g.fillStyle='#d9a066';g.fillRect(0,0,1024,1024);for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.fillStyle=`hsl(${29+((i*7+j*3)%5)},${52+((i*3+j*5)%7)}%,${60+((i*5+j*11)%9)}%)`;g.fillRect(i*64+1,j*256+(i%2)*128-128+1,62,254);if(j===3)g.fillRect(i*64+1,1024+(i%2)*128-128+1,62,254);}});sol.wrapS=sol.wrapT=THREE.RepeatWrapping;sol.repeat.set(3,3);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(12,12),mat('#fff',{map:sol,roughness:.6}));p.rotation.x=-Math.PI/2;p.position.z=1.5;p.receiveShadow=true;s.add(p);
    boite(12,5,.1,mat('#fbe6c4'),0,2.5,-2.05);boite(12,.62,.06,mat('#7fc4b2'),0,.31,-1.98);boite(12,.05,.09,mat('#fffaf0'),0,.64,-1.97);
    const tab=toile(1536,1152,g=>{g.fillStyle='#22604a';g.fillRect(0,0,1536,1152);for(let i=0;i<70;i++){g.fillStyle=`rgba(255,255,255,${.010+.010*(i%3)})`;g.beginPath();g.ellipse((i*397)%1536,(i*211)%1152,150,34,i,0,7);g.fill();}});
    boite(2.32,1.86,.07,mat('#c98a4b',{roughness:.6}),0,2.34,-1.97);const t=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.74),mat('#fff',{map:tab,roughness:.95}));t.position.set(0,2.34,-1.925);s.add(t);boite(1.3,.04,.12,mat('#c98a4b'),0,1.4,-1.9);boite(.12,.03,.04,mat('#fff'),-.3,1.435,-1.88);boite(.09,.03,.04,mat('#ffdf7a'),-.12,1.435,-1.88);boite(.18,.05,.07,mat('#4a6fb0'),.3,1.445,-1.88);
    for(const x of[-2.35,2.35]){boite(1.3,1.35,.08,mat('#fffaf0'),x,1.95,-1.97);const v=new THREE.Mesh(new THREE.PlaneGeometry(1.14,1.19),new THREE.MeshBasicMaterial({map:toile(256,256,g=>{const d=g.createLinearGradient(0,0,0,256);d.addColorStop(0,'#8fd0ff');d.addColorStop(1,'#e6f7ff');g.fillStyle=d;g.fillRect(0,0,256,256);g.fillStyle='#fff';for(const[a,b,c]of[[70,80,24],[96,74,30],[126,84,22],[180,130,18],[200,124,24]]){g.beginPath();g.arc(a,b,c,0,7);g.fill();}g.fillStyle='#8ccf7a';g.beginPath();g.ellipse(80,262,140,50,0,0,7);g.ellipse(220,268,110,56,0,0,7);g.fill();})}));v.position.set(x,1.95,-1.925);s.add(v);boite(.04,1.19,.04,mat('#fffaf0'),x,1.95,-1.92);boite(1.14,.04,.04,mat('#fffaf0'),x,1.95,-1.92);}
    // mur du fond, vu depuis le tableau : dessins, étagères
    boite(12,5,.1,mat('#fdeccb'),0,2.5,4.75);boite(12,.62,.06,mat('#7fc4b2'),0,.31,4.68);const C=['#e2574c','#f2b632','#3f8f5f','#3f74c7','#8e4fb0','#f08a3c'];
    for(let i=0;i<10;i++){const x=-2.4+(i%5)*1.2,y=1.55+Math.floor(i/5)*.75;const d=new THREE.Mesh(new THREE.PlaneGeometry(.82,.6),mat('#fff',{map:toile(328,240,g=>{g.fillStyle='#fffdf6';g.fillRect(0,0,328,240);g.fillStyle=C[i%6];g.beginPath();if(i%3===0)g.arc(164,110,62,0,7);else if(i%3===1){g.moveTo(164,40);g.lineTo(250,180);g.lineTo(78,180);}else g.ellipse(164,120,90,46,0,0,7);g.fill();g.fillStyle=C[(i+2)%6];g.fillRect(20,196,288,18);g.beginPath();g.arc(270,54,24,0,7);g.fill();})}));d.position.set(x,y,4.68);d.rotation.y=Math.PI;s.add(d);}
    for(const x of[-2.2,2.2]){boite(1.5,.05,.34,mat('#c98a4b'),x,.78,4.5);for(let i=0;i<14;i++)boite(.07,.22,.2,mat(C[i%6]),x-.6+i*.09,.915,4.5);}
    for(const x of[-3.4,3.4])boite(.1,5,7,mat('#fbe6c4'),x,2.5,1.4);
  }
  // 24 tables et chaises : 6 colonnes, 4 rangs, allée au milieu
  salle=new THREE.Group();const vraie=s;s=salle;const bois=mat('#e2b27a',{roughness:.55}),pied=mat('#8d99a6',{metalness:.3,roughness:.5});
  window.PLACES=[];for(let k=0;k<4;k++)for(const x of[-.5,.5,-1.22,1.22,-1.94,1.94]){const z=.35+k*.98;PLACES.push([x,z]);boite(.6,.035,.36,bois,x,.52,z-.4);for(const a of[-1,1])for(const b of[-1,1])boite(.025,.5,.025,pied,x+a*.27,.25,z-.4+b*.15);
    const c=mat(['#4a90d9','#e2574c','#3f9f6f','#f2b632'][(k+Math.round(x*2+9))%4],{roughness:.5});boite(.36,.03,.32,c,x,.3,z);boite(.36,.2,.03,c,x,.47,z+.2);for(const a of[-1,1])for(const b of[-1,1])boite(.022,.3,.022,pied,x+a*.15,.15,z+b*.13);
    boite(.2,.012,.15,mat('#fffdf6'),x-.08,.545,z-.42);boite(.016,.016,.15,mat('#e2574c'),x+.12,.547,z-.42);}
  s=vraie;s.add(salle);
  await Promise.all(persos.map(async id=>{const g=await new GLTFLoader().loadAsync(`/${id.replace('~','leger/')}.glb`),p=new THREE.Group();p.add(g.scene);p.visible=false;s.add(p);const f={};g.scene.traverse(o=>{o.frustumCulled=false;if(o.isMesh){o.castShadow=o.receiveShadow=true;const m=o.material;if(m.map){m.map.anisotropy=8;}if(m.name==='Cheveux'){m.roughness=.5;}if(m.name==='Reflet')o.castShadow=false;if(m.name==='Oeil'||m.name==='Reflet')o.receiveShadow=false;if(o.morphTargetDictionary)for(const k in o.morphTargetDictionary)(f[k]??=[]).push([o.morphTargetInfluences,o.morphTargetDictionary[k]]);}});const m=new THREE.AnimationMixer(g.scene);tout[id]={p,m,g,f,h:[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%97,7)/20};}));
  cam=new THREE.PerspectiveCamera(30,L/H,.05,40);
};
/** Les mains : les doigts se plient au repos, s'ouvrent quand la main monte, et bougent chacun à leur rythme.
 *  q.main = 'ouverte' | 'pointe' | 'pouce' | 'repos' force la pose (sinon elle suit le geste). */
const DOIGTS=['Index','Middle','Ring','Pinky'],V3=()=>new THREE.Vector3(),tourne=(b,axe,a)=>{const p=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.premultiply(p.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axe,a)).multiply(p));b.updateMatrixWorld(true);};
const mains=(o,q,t,T)=>{const w=2*Math.PI/T,onde=(v,f)=>Math.sin(w*Math.max(1,Math.round(v/w))*t+f);
  if(!o.b){o.b={};o.g.scene.traverse(x=>{if(x.isBone)o.b[x.name.replace(/^mixamorig:?/,'')]=x;});}
  const B=o.b;if(!B.LeftHandIndex1)return;o.p.updateMatrixWorld(true);const avant=new THREE.Vector3(0,0,1).applyQuaternion(o.p.quaternion);
  for(const[c,sg]of[['Left',1],['Right',-1]]){
    const bras=B[c+'Arm'],av=B[c+'ForeArm'],m=B[c+'Hand'],pe=bras.getWorldPosition(V3()),pc=av.getWorldPosition(V3());let pm=m.getWorldPosition(V3());
    // le salut : le bras s'écarte de la tête, l'avant-bras balance franchement
    if(q.salue&&pm.y>pe.y-.02){tourne(bras,avant,-sg*.12);tourne(av,avant,-sg*(.62+.24*Math.sin(t*8.2)));tourne(m,avant,-sg*.16*Math.sin(t*8.2-.7));pm=m.getWorldPosition(V3());}
    const long=pc.distanceTo(pm)||1,leve=doux(((pm.y-pc.y)/long+.45)/1.1);
    const I=B[c+'HandIndex1'].getWorldPosition(V3()),P=B[c+'HandPinky1'].getWorldPosition(V3()),tr=I.sub(P).normalize(),dir=B[c+'HandMiddle2'].getWorldPosition(V3()).sub(B[c+'HandMiddle1'].getWorldPosition(V3())).normalize(),paume=V3().crossVectors(dir,tr).normalize().multiplyScalar(sg);
    const pose=q.main&&(!q.cote||q.cote===c)?q.main:null,ouvert=pose==='ouverte'||q.salue&&leve>.5?1:pose==='repos'?0:leve;
    DOIGTS.forEach((d,i)=>{const n=.07*onde(2.1,i*.75+o.h+sg)+.04*onde(3.7,i*1.3);let a=(.30+i*.075)*(1-ouvert)+(.02+i*.02)*ouvert+n*(1-.5*ouvert);if(pose==='pointe')a=i?1.25:-.05;if(pose==='pouce')a=1.3;
      const e=(1.5-i)*(.045+.075*ouvert)*(pose==='pointe'||pose==='pouce'?0:1);tourne(B[c+'Hand'+d+'1'],paume,-sg*e*SENS_E);tourne(B[c+'Hand'+d+'1'],tr,sg*a*SENS);const k=B[c+'Hand'+d+'2'];tourne(k,tr,sg*a*1.15*SENS);});
    tourne(B[c+'HandThumb1'],tr,sg*(pose==='pointe'?.5:.12*(1-ouvert)+.03*onde(1.7,o.h))*SENS);
  }
};
const SENS=-1,SENS_E=1;
const doux=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
/** Une image : persos = [{id,clip,t0,pos:[x,z],tourne,parle}], t = temps dans le plan. */
window.image=(t,T,persos,c,classe)=>{salle.visible=!!classe;
  for(const k in tout)tout[k].p.visible=false;
  for(const q of persos){const o=tout[q.id];o.p.visible=true;const x=q.pos,v=q.va,e=t/T;o.p.position.set(x[0]+(v?v[0]*e:0),0,x[1]+(v?v[1]*e:0));o.p.rotation.y=q.tourne||0;o.p.scale.setScalar(q.echelle||1);o.p.position.y=q.assis?-.2:0;if(q.vient){const[dx,dz,ta]=q.vient,k=Math.min(1,t/ta),g=1-k+(k>.8?0:0),cap=Math.atan2(-dx,-dz),z=doux((t-ta+.25)/.55);o.p.position.x=x[0]+dx*g;o.p.position.z=x[1]+dz*g;o.p.rotation.y=cap+((q.tourne||0)-cap)*z;}
    if(q.suite){let D=0;const S=q.suite.map(([n,d,t0])=>{const a=o.m.clipAction(o.g.animations.find(a=>a.name===n));const r=[a,D,d,t0||0];D+=d;return r;});if(o.clip!=='suite'){o.m.stopAllAction();S.forEach(([a])=>a.reset().play());o.clip='suite';}const F=.45,tt=q.seul?t:t%D;for(const[a,deb,d,t0]of S){let u=tt-deb;if(!q.seul){if(u<-F/2-1e-6)u+=D;if(u>D-F/2)u-=D;}const p=(q.seul&&!deb?1:doux((u+F/2)/F))*(q.seul&&deb+d>=D-1e-6?1:doux((d+F/2-u)/F));if(p<=0&&q.seul){a.enabled=true;a.setEffectiveWeight(0);continue;}a.enabled=true;a.setEffectiveWeight(p);a.paused=false;a.time=0;a.time=(((t0+u)%a.getClip().duration)+a.getClip().duration)%a.getClip().duration;}o.m.update(0);}else{o.S=0;if(o.clip!==q.clip){o.m.stopAllAction();const a=o.g.animations.find(a=>a.name===q.clip);o.a=o.m.clipAction(a);o.a.reset().play();o.clip=q.clip;}
    o.a.setEffectiveWeight(1);o.m.setTime(((q.t0||0)+t*(q.vite||1))%o.a.getClip().duration);}
    if(q.assis){o.os??=Object.fromEntries(['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'].map(n=>{let b;o.g.scene.traverse(x=>{if(x.isBone&&x.name.endsWith(n)&&x.name.replace(/.*mixamorig:?/,'')===n)b=x;});return[n,b];}));o.p.updateMatrixWorld(true);const X=new THREE.Vector3(1,0,0).applyQuaternion(o.p.quaternion);for(const[n,a]of[['LeftUpLeg',-1.45],['RightUpLeg',-1.45],['LeftLeg',1.45],['RightLeg',1.45]]){const b=o.os[n],q0=b.parent.getWorldQuaternion(new THREE.Quaternion()),R=new THREE.Quaternion().setFromAxisAngle(X,a);b.quaternion.premultiply(q0.clone().invert().multiply(R).multiply(q0));b.updateMatrixWorld(true);}}
    mains(o,q.mains?{...q,...(q.mains.find(m=>t>=m.de&&t<m.a)||{})}:q,t,T);
    const met=(k,x)=>(o.f[k]||[]).forEach(([i,j])=>{i[j]=x;}), b=((t+o.h*.6)%(T/Math.max(1,Math.round(T/2.9)))), cl=b<.07?doux(b/.07):b<.10?1:b<.24?1-doux((b-.10)/.14):0;met('clignement',cl);
    let P=0;if(q.parle&&t>q.parle[0]&&t<q.parle[1]){const u=(t-q.parle[0]);P=doux((t-q.parle[0])/.12)*doux((q.parle[1]-t)/.15);const a=Math.max(0,Math.sin(u*17))*(.55+.45*Math.sin(u*5.3+1)),i=Math.floor(u*17/(2*Math.PI))%3;met('ouverte',P*a*(i===0?1:.25));met('ronde',P*a*(i===1?.9:0));met('large',P*(a*(i===2?.9:0)+.12));}else for(const k of['ouverte','ronde','large'])met(k,0);
    met('rire',q.rire?doux(t/.35)*(q.rire===true?.85:q.rire):0);}
  const e=doux(t/T),m=(a,b)=>a.map((x,i)=>x+(b[i]-x)*e),de=m(c.de,c.a||c.de),vers=m(c.vers,c.vers2||c.vers);cam.fov=c.fov||30;cam.updateProjectionMatrix();cam.position.set(...de);cam.lookAt(...vers);r.render(s,cam);
};
