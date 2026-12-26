// WebGL A/B render: same camera, real GLB, one clip at a time.
// Usage: CHROMIUM_PATH=/path/chromium node rendu_comparatif_glb.mjs tissu|visage|main OUT.png BEFORE.glb:Idle_11:0.16 AFTER.glb:Idle_11:0.16
import {createServer} from 'node:http';
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../jeux-src');
const require=createRequire(path.join(root,'package.json'));const {chromium}=require('playwright');
const [mode,output,...items]=process.argv.slice(2);
if(!['tissu','visage','main'].includes(mode)||(items.length<1||items.length>2))throw Error('Usage: mode OUT one or two GLB:clip:fraction');
const html=`<html><meta charset="utf-8"><body style="margin:0;background:#f7ecda"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type=module>
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const loader=new GLTFLoader(),R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); R.setSize(480*${items.length},480);R.setScissorTest(true);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;document.body.append(R.domElement);
const pm=new T.PMREMGenerator(R),env=pm.fromScene(new RoomEnvironment(),.04).texture; const specs=${JSON.stringify(items)},mode=${JSON.stringify(mode)};
function find(o,part){let found=null;o.traverse(x=>{if(x.isBone&&x.name.endsWith(part))found=x});return found}
function pos(o){return o.getWorldPosition(new T.Vector3())}
for(const [i,spec] of specs.entries()){
 const [file,an='Idle_11',fraction='0.16']=spec.split(':');const o=await loader.loadAsync('/model/'+i); const s=new T.Scene();s.background=new T.Color('#ebe0ca');s.environment=env;s.environmentIntensity=.85;s.add(new T.HemisphereLight('#fff7ef','#c9adb2',1.45));const l=new T.DirectionalLight('#fff0df',1.4);l.position.set(2.5,2.4,4);s.add(l);const rim=new T.DirectionalLight('#d8e6ff',1.0);rim.position.set(-2,2,-3);s.add(rim);s.add(o.scene);
 const a=o.animations.find(x=>x.name===an);if(!a)throw Error("Animation absente "+an);const m=new T.AnimationMixer(o.scene);m.clipAction(a).play();m.setTime(a.duration*Number(fraction));o.scene.updateMatrixWorld(true);o.scene.traverse(x=>{x.frustumCulled=false;if(x.isSkinnedMesh)x.computeBoundingBox()});
 let target,dir,scale;
 if(mode==='tissu'){
   const spine=find(o.scene,'Spine2');if(!spine)throw Error('Spine2 absent');
   target=pos(spine).add(new T.Vector3(0,-.05,.10));dir=new T.Vector3(.34,.10,1).normalize();scale=.62;
 }else if(mode==='main'){
   const wrist=find(o.scene,'RightHand'),mid=find(o.scene,'RightHandMiddle1'),pink=find(o.scene,'RightHandPinky1'),index=find(o.scene,'RightHandIndex1');if(!wrist||!mid||!pink||!index)throw Error('Main absente');
   const w=pos(wrist),mi=pos(mid),f=mi.clone().sub(w).normalize(),cross=pos(index).sub(pos(pink)).normalize();
   let normal=f.clone().cross(cross).normalize();if(normal.z<0)normal.multiplyScalar(-1);
   target=w.clone().addScaledVector(f,.12);dir=normal.clone().addScaledVector(f,-.20).add(new T.Vector3(0,.15,.10)).normalize();scale=.34;
 }else{
   const head=o.scene.getObjectByName('Tete'); const b=new T.Box3().setFromObject(head||o.scene,true),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());target=center.clone().add(new T.Vector3(0,-size.y*.12,0));dir=new T.Vector3(.35,.03,1).normalize();scale=Math.max(size.y*1.35,size.x*1.42);
 }
 const c=new T.OrthographicCamera(-scale/2,scale/2,scale/2,-scale/2,.01,30);c.position.copy(target).addScaledVector(dir,1.3);c.lookAt(target);
 R.setViewport(i*480,0,480,480);R.setScissor(i*480,0,480,480);R.render(s,c);
 console.log('rendu',i,mode,an,a.duration,target.toArray(),o.animations.length);
 m.stopAllAction();m.uncacheRoot(o.scene);const disposed=new Set();
 o.scene.traverse(x=>{if(x.geometry)x.geometry.dispose();const mats=Array.isArray(x.material)?x.material:x.material?[x.material]:[];for(const mat of mats){if(disposed.has(mat))continue;disposed.add(mat);for(const v of Object.values(mat))if(v?.isTexture&&v!==env)v.dispose();mat.dispose()}});
 s.remove(o.scene);R.renderLists.dispose();
}
window.rendered=R.domElement.toDataURL('image/png');window.done=true;
</script></body></html>`;
const s=createServer((q,r)=>{if(q.url==='/')return r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);let f=q.url.startsWith('/model/')?items[Number(q.url.split('/')[2])].split(':')[0]:path.join(root,'node_modules',q.url);if(!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'application/octet-stream'}).end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--in-process-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try {
 const p=await browser.newPage({viewport:{width:480*items.length,height:480}});p.on('pageerror',e=>console.error(e));p.on('console',m=>console.log(m.text()));await p.goto('http://127.0.0.1:'+s.address().port);await p.waitForFunction('window.done',null,{timeout:180000});
 let data=await p.evaluate(()=>window.rendered);fs.writeFileSync(output,Buffer.from(data.split(',')[1],'base64'));
} finally{await browser.close();s.close();}
