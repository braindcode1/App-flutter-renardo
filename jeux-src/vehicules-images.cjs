// Les images des véhicules pour la page de la route : node vehicules-images.cjs → assets/jeux/images/route-<id>.webp
const esbuild = require('esbuild'), { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const code = esbuild.buildSync({ bundle: true, write: false, format: 'iife', loader: { '.json': 'json' }, stdin: { resolveDir: __dirname, contents: `
    import * as THREE from 'three'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'; import { garerVehicule } from './vehicules.js';
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(1280, 960); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; document.body.append(r.domElement);
    const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
    window.photo = (id) => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.75; const k = new THREE.DirectionalLight('#fff4e0', 2.6); k.position.set(4, 7, 5); s.add(k); const v = garerVehicule(id, '#ffb52e'); s.add(v);
      const b = new THREE.Box3().setFromObject(v), c = b.getCenter(new THREE.Vector3()), R = b.getBoundingSphere(new THREE.Sphere()).radius, cam = new THREE.PerspectiveCamera(24, 4 / 3, 0.1, 200), d = R / Math.sin(12 * Math.PI / 180) * 1.02; cam.position.copy(c).add(new THREE.Vector3(id === 'velo' || id === 'moto' || id === 'trottinette' ? 0.95 : 0.8, 0.3, 0.75).normalize().multiplyScalar(d)); cam.lookAt(c); r.render(s, cam); return r.domElement.toDataURL('image/png'); };` } }).outputFiles[0].text;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.setContent('<body></body>'); await p.addScriptTag({ content: code });
  for (const id of ['trottinette', 'velo', 'moto', 'voiture', 'camion']) { const png = path.join(require('os').tmpdir(), `${id}.png`); fs.writeFileSync(png, Buffer.from((await p.evaluate((i) => window.photo(i), id)).split(',')[1], 'base64'));
    execFileSync('python3', ['-c', `from PIL import Image\nim=Image.open(${JSON.stringify(png)});im=im.crop(im.getbbox());im.thumbnail((420,320));im.save(${JSON.stringify(path.join(__dirname, '..', 'assets', 'jeux', 'images', `route-${id}.webp`))},quality=86,method=6)`]); }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
