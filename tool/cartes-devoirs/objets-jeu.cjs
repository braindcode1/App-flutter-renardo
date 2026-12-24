// Photos des objets du jeu des 5 éléments pour leurs cartes : NODE_PATH=/opt/node22/lib/node_modules node objets-jeu.cjs <dossier>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../..'), S = process.argv[2], esbuild = require(R + '/jeux-src/node_modules/esbuild');
const L = { foret: 'kart-foret', feu: 'kart-feu', eau: 'kart-eau', vent: 'kart-vent', nuage: 'kart-nuage' };
for (const n of ['arc-ballons', 'fontaine', 'tribune', 'tunnel-tronc', 'maison-citrouille', 'carrousel', 'phare', 'dragon-bois', 'fusee-jeu', 'grande-roue', 'chateau', 'boite-surprise', 'montgolfiere', 'moulin', 'pierre-runes', 'arbre-livre', 'lanterne']) L[n] = n;
const src = `import * as THREE from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(832,832);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;const env=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
window.photo=async(f)=>{const g=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/m/'+f)).scene,s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;
const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),d=x.createLinearGradient(0,0,0,512);d.addColorStop(0,'#58b7f2');d.addColorStop(.6,'#d6f1ff');x.fillStyle=d;x.fillRect(0,0,512,512);x.fillStyle='#ffffffcc';for(const [a,b,t] of [[90,120,30],[125,108,38],[165,124,28],[380,80,26],[412,68,34],[450,84,24]]){x.beginPath();x.arc(a,b,t,0,7);x.fill();}s.background=new THREE.CanvasTexture(c);s.background.colorSpace=THREE.SRGBColorSpace;
const b=new THREE.Box3().setFromObject(g),q=b.getSize(new THREE.Vector3()),m=b.getCenter(new THREE.Vector3()),k=2/Math.max(q.x,q.y,q.z);g.scale.setScalar(k);g.position.set(-m.x*k,-b.min.y*k,-m.z*k);g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});s.add(g);
const sol=new THREE.Mesh(new THREE.CircleGeometry(14,64),new THREE.MeshStandardMaterial({color:'#79c65a',roughness:1}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;s.add(sol);s.fog=new THREE.Fog('#d6f1ff',7,17);
const l=new THREE.DirectionalLight('#fff1d6',2.6);l.position.set(3,5,4);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=6;for(const [n,v] of [['left',-3],['right',3],['top',3],['bottom',-3]])l.shadow.camera[n]=v;s.add(l,new THREE.HemisphereLight('#fff','#8fbf6a',.9));
const h=q.y*k,cam=new THREE.PerspectiveCamera(30,1,.1,60);cam.position.set(2.2,1.05+h*.35,4.7);cam.lookAt(0,h*.5,0);const R=Math.hypot(q.x,q.y,q.z)*k/2;const v=cam.position.clone().sub(new THREE.Vector3(0,h*.5,0)).setLength(R/Math.sin(Math.PI/12)*.93);cam.position.copy(v.add(new THREE.Vector3(0,h*.5,0)));cam.position.y=Math.max(cam.position.y,.4);cam.lookAt(0,h*.5,0);r.render(s,cam);return r.domElement.toDataURL('image/png')};window.pret=1;`;
fs.writeFileSync(R + '/jeux-src/_photo.js', src);
(async () => {
  const b = await esbuild.build({ entryPoints: [R + '/jeux-src/_photo.js'], bundle: true, write: false, format: 'iife' }); fs.unlinkSync(R + '/jeux-src/_photo.js');
  const srv = http.createServer((q, r) => { if (q.url.startsWith('/m/')) return r.end(fs.readFileSync(R + '/assets/3d/aventure/' + path.basename(q.url))); r.setHeader('content-type', 'text/html'); r.end('<body><script src="/s"></script>'.replace(' src="/s">', '>' + b.outputFiles[0].text.replace(/<\/script/g, '<\\/script'))); }).listen(0);
  const n = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await n.newPage(); p.on('pageerror', (e) => console.log(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.pret');
  for (const [id, f] of Object.entries(L)) fs.writeFileSync(`${S}/jeu-${id}.png`, Buffer.from((await p.evaluate((f) => window.photo(f + '.glb'), f)).split(',')[1], 'base64'));
  await n.close(); srv.close();
})();
