// Les portraits des 28 élèves (assets/eleves/<id>.webp, 360 × 840, fond transparent), avec leur tenue de départ.
// node tool/enfants/portraits.cjs <dossier des GLB habillés> (test/habiller_test.dart les écrit avec ELEVES=<dossier>)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '../..'), D = process.argv[2], S = process.env.SORTIE || path.join(R, 'assets/eleves'), esbuild = require(R + '/jeux-src/node_modules/esbuild');
const src = `import * as THREE from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';import {normaliser} from './commun.js';
const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(720,1680);const air=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
window.portrait=async(id,clip='Wave_One_Hand',t=1.1)=>{const g=await new GLTFLoader().loadAsync('/'+id+'.glb'),s=new THREE.Scene();s.environment=air;s.environmentIntensity=.35;s.add(new THREE.HemisphereLight('#ffffff','#c8b79a',1.5));const d=new THREE.DirectionalLight('#fff6e8',1.7);d.position.set(1.5,3,4);s.add(d);
g.scene.updateMatrixWorld(true);const G=normaliser(g.scene,1.7);s.add(G);const x=new THREE.AnimationMixer(g.scene);x.clipAction(g.animations.find(q=>q.name===clip)).play();x.setTime(t);g.scene.traverse(o=>{o.frustumCulled=false;const m=o.morphTargetDictionary;if(m&&'rire' in m)o.morphTargetInfluences[m.rire]=.5;});
const c=new THREE.OrthographicCamera(-.48,.41,1.0383,-1.0383,.1,50);c.position.set(.5,1.05,5);c.lookAt(0,.9,0);r.render(s,c);return r.domElement.toDataURL('image/png');};`;
const js = esbuild.buildSync({ stdin: { contents: src, resolveDir: R + '/jeux-src' }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
const srv = http.createServer((q, r) => { if (q.url.endsWith('.glb')) return r.end(fs.readFileSync(path.join(D, path.basename(q.url)))); r.setHeader('content-type', q.url === '/p.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/p.js' ? js : '<body><script src="/p.js"></script>'); }).listen(0, async () => {
  fs.mkdirSync(S, { recursive: true });
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await nav.newPage();
  p.on('pageerror', (e) => console.log(String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  for (const f of fs.readdirSync(D).filter((f) => f.endsWith('.glb'))) { const id = f.slice(0, -4), png = path.join(D, id + '.png'); fs.writeFileSync(png, Buffer.from((await p.evaluate(([i, c, t]) => window.portrait(i, c, t), [id, process.env.GESTE, process.env.INSTANT && Number(process.env.INSTANT)].map((v) => v || undefined))).split(',')[1], 'base64')); execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).resize((360,840),Image.LANCZOS).save(sys.argv[2],quality=88)', png, path.join(S, id + '.webp')]); }
  await nav.close(); srv.close();
});
