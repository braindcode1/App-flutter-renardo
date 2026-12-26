// Film silencieux à partir du VRAI GLB animé. Frames WebGL encodées en flux
// vers FFmpeg : aucun stockage d'images massives, aucun service externe.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {spawn} from 'node:child_process';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const [glb,output,...clips]=process.argv.slice(2);
if(!glb||!output||!clips.length)throw Error('Usage: filmer_glb.mjs modele.glb sortie.mp4 Coucou Parle_Explique Rire');
if(fs.existsSync(output))throw Error('Sortie déjà présente');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../jeux-src'),req=createRequire(path.join(root,'package.json'));const {chromium}=req('playwright');
const FPS=12,W=384,H=544,CH=492;let frames=0,killError=null;const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-r',String(FPS),'-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart','-an',output],{stdio:['pipe','ignore','pipe']});
encoder.stderr.on('data',d=>process.stderr.write(d));encoder.on('error',e=>killError=e);encoder.stdin.on('error',e=>killError=e);const exit=new Promise((res,rej)=>{encoder.on('error',rej);encoder.on('close',code=>code===0?res():rej(Error('FFmpeg '+code)))});
const html=`<meta charset=utf-8><style>body{margin:0}</style><script type=importmap>{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type=module>
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const W=${W},CH=${CH},H=${H},fps=${FPS};const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,CH);R.setPixelRatio(1);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.outputColorSpace=T.SRGBColorSpace;
const s=new T.Scene();s.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.06).texture;s.environmentIntensity=.78;s.background=new T.Color('#efe4cf');s.add(new T.HemisphereLight('#fff0d6','#b0aa9f',1.25));const l=new T.DirectionalLight('#fff0db',2.1);l.position.set(-2,3.8,4);s.add(l);const fill=new T.DirectionalLight('#e4efff',.75);fill.position.set(3,2,2);s.add(fill);const rim=new T.DirectionalLight('#fff0c8',1.0);rim.position.set(.9,3,-2);s.add(rim);
const g=await new GLTFLoader().loadAsync('/model.glb');s.add(g.scene);g.scene.traverse(x=>{if(x.isMesh)x.frustumCulled=false;});g.scene.updateMatrixWorld(true);
const bb=new T.Box3().setFromObject(g.scene,true),size=bb.getSize(new T.Vector3()),center=bb.getCenter(new T.Vector3());if(!(size.y>0&&size.x>0))throw Error('Aucun volume réel');
const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:'#e4d3b9',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=bb.min.y-.018;s.add(ground);
const ar=W/CH;const scale=Math.max(size.y*1.14,size.x/ar*1.28);const cam=new T.OrthographicCamera(-scale*ar/2,scale*ar/2,scale/2,-scale/2,.01,100);cam.position.copy(center).add(new T.Vector3(.20,.025,1).normalize().multiplyScalar(size.y*2.7));cam.lookAt(center);
const mixer=new T.AnimationMixer(g.scene),actions=new Map(g.animations.map(c=>[c.name,mixer.clipAction(c)]));const names=${JSON.stringify(clips)};const cap=document.createElement('canvas');cap.width=W;cap.height=H;document.body.appendChild(cap);const ctx=cap.getContext('2d');const nice=x=>x.replaceAll('_',' ');const plan=[];
window.film=async()=>{let idx=0;for(let i=0;i<names.length;i++){const name=names[i],a=actions.get(name);if(!a)throw Error('Clip absent '+name);const d=a.getClip().duration,n=Math.ceil(d*fps);mixer.stopAllAction();a.reset().setLoop(T.LoopOnce,1).play();a.clampWhenFinished=true;plan.push({clip:name,secondes:d,images:n});
for(let f=0;f<n;f++){const t=Math.min(d-.001,f/fps);mixer.setTime(t);g.scene.updateMatrixWorld(true);R.render(s,cam);ctx.fillStyle='#efe4cf';ctx.fillRect(0,0,W,H);ctx.drawImage(R.domElement,0,0);ctx.fillStyle='#324838';ctx.fillRect(0,CH,W,H-CH);ctx.fillStyle='#ffffff';ctx.font='bold 17px sans-serif';ctx.fillText(nice(name),16,CH+22);ctx.font='10px sans-serif';ctx.fillStyle='#dde9da';ctx.fillText('VRAI GLB · ANIMATION SQUELETTE + EXPRESSIONS',16,CH+39);const raw=await new Promise(r=>cap.toBlob(r,'image/png'));const r=await fetch('/frame/'+idx,{method:'POST',body:raw});if(!r.ok)throw Error('frame '+idx);idx++;}}
return {images:idx,plan,dimensions:[W,H],webgl:R.getContext().getError(),volume:size.toArray()};};window.ready=true;
</script>`;
const server=http.createServer((q,r)=>{
 if(q.url==='/')return r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html);
 if(q.url==='/model.glb'){r.writeHead(200,{'Content-Type':'model/gltf-binary'});return fs.createReadStream(glb).pipe(r);}
 if(q.url.startsWith('/three/')&&!q.url.includes('..')){const f=path.join(root,'node_modules',q.url);if(!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'Content-Type':'text/javascript'});return fs.createReadStream(f).pipe(r);}
 if(q.method==='POST'&&/^\/frame\/[0-9]+$/.test(q.url)){
   const n=Number(q.url.split('/')[2]);if(n!==frames||killError)return r.writeHead(409).end();
   const chunks=[];q.on('data',b=>chunks.push(b));q.on('end',()=>{if(killError)return r.writeHead(500).end();encoder.stdin.write(Buffer.concat(chunks),err=>{if(err)return r.writeHead(500).end();frames++;r.writeHead(200).end('ok')})});return;
 }r.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--in-process-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--renderer-process-limit=1']});const p=await b.newPage({viewport:{width:W,height:H}});let net=[];let errors=[];const origin='http://127.0.0.1:'+server.address().port;p.on('request',q=>!q.url().startsWith(origin)&&!q.url().startsWith('blob:')&&net.push(q.url()));p.on('pageerror',e=>errors.push(String(e)));
try{await p.goto(origin);await p.waitForFunction('window.ready===true',null,{timeout:85000});const r=await p.evaluate(()=>window.film());if(r.images!==frames||r.webgl||net.length||errors.length)throw Error(JSON.stringify({r,frames,net,errors}));encoder.stdin.end();await exit;console.log(JSON.stringify({...r,net,errors},null,2));}finally{await b.close();server.close();if(!encoder.stdin.destroyed)encoder.stdin.end();}
