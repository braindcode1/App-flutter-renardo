// Six gestes de chaque professeur et de chaque élève, détourés (900 × 1200) : <id>-<geste>.webp
// node poses.cjs <dossier des GLB> <sortie>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '../..'), D = process.argv[2], S = process.argv[3], esbuild = require(R + '/jeux-src/node_modules/esbuild');
const src = `import * as THREE from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {normaliser} from './commun.js';
const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(1350,1800);
window.portrait=async(id,clip='Wave_One_Hand',t=1.1)=>{const g=await new GLTFLoader().loadAsync('/'+id+'.glb'),s=new THREE.Scene();s.add(new THREE.HemisphereLight('#ffffff','#c8b79a',2));const d=new THREE.DirectionalLight('#fff6e8',1.7);d.position.set(1.5,3,4);s.add(d);
g.scene.updateMatrixWorld(true);const G=normaliser(g.scene,1.7);s.add(G);const x=new THREE.AnimationMixer(g.scene);x.clipAction(g.animations.find(q=>q.name===clip)).play();x.setTime(t);g.scene.traverse(o=>{o.frustumCulled=false;const m=o.morphTargetDictionary;if(m&&'rire' in m)o.morphTargetInfluences[m.rire]=.5;});
const c=new THREE.OrthographicCamera(-.84,.84,1.12,-1.12,.1,50);c.position.set(.5,1.05,5);c.lookAt(0,.9,0);r.render(s,c);return r.domElement.toDataURL('image/png');};`;
const js = esbuild.buildSync({ stdin: { contents: src, resolveDir: R + '/jeux-src' }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
const srv = http.createServer((q, r) => { if (q.url.endsWith('.glb')) return r.end(fs.readFileSync(path.join(D, path.basename(q.url)))); r.setHeader('content-type', q.url === '/p.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/p.js' ? js : '<body><script src="/p.js"></script>'); }).listen(0, async () => {
  fs.mkdirSync(S, { recursive: true });
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await nav.newPage();
  p.on('pageerror', (e) => console.log(String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  const G = { salut: ['Wave_One_Hand', 1.1], explique: ['Talk_with_Hands_Open', 1.4], montre: ['Talk_with_Right_Hand_Open', 1.2], moi: ['Motivational_Cheer', 1.2], victoire: ['Hop_with_Arms_Raised', 1.3], reflechit: ['Confused_Scratch', 1.5] };
  for (const f of fs.readdirSync(D).filter((f) => f.endsWith('.glb') && (!process.argv[4] || process.argv[4].split(',').includes(f.slice(0, -4))))) for (const [g, [c, t]] of Object.entries(G)) { const id = f.slice(0, -4), png = path.join(S, id + '.png'); fs.writeFileSync(png, Buffer.from((await p.evaluate(([i, c, t]) => window.portrait(i, c, t), [id, c, t])).split(',')[1], 'base64')); execFileSync('python3', ['-c', "import sys;from PIL import Image;i=Image.open(sys.argv[1]).resize((900,1200),Image.LANCZOS);b=i.getbbox();print(sys.argv[2][-28:],b) if b[0]<3 or b[1]<3 or b[2]>897 or b[3]>1197 else 0;i.save(sys.argv[2],quality=86)", png, path.join(S, id + '-' + g + '.webp')], { stdio: ['ignore', 'inherit', 'inherit'] }); fs.unlinkSync(png); }
  await nav.close(); srv.close();
});
