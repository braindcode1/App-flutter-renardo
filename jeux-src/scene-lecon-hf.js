// Renardeau 3D pour une composition HyperFrames (dépôt PrendsTaPart/video) : outil de fabrication des vidéos de leçons,
// rien n'est embarqué dans l'application. Construit par `npm run build:lecon-hf` → renardeau-lecon.js.
//
// HyperFrames rend les images dans le désordre, sur plusieurs processus : la scène doit donner la même image pour un
// même instant, d'où qu'on vienne. Au chargement, on joue donc toute la leçon une fois, image par image (gestes,
// parole, bouche, clignements, avec le temps et le hasard figés), et on enregistre la pose de chaque os et de chaque
// forme du visage ; ensuite, chaque image (événement `hf-seek` de HyperFrames) n'a plus qu'à reposer la pose enregistrée.
//
// Page : <canvas id="scene3d">, window.LECON = la timeline de la leçon (jeux-src/outils/lecon-video-preparer.mjs),
// fichiers assets/3d/renardeau.glb, assets/3d/bouche.json et, facultatifs, assets/objets/<nom>.glb.
import * as THREE from 'three';
import { charger, normaliser, ombreDouce, piloteRenardeau } from './commun.js';
import { animerBouche, poserBouche } from './bouche.js';

const IPS = 30;
window.THREE = THREE; // HyperFrames attend la fin des chargements de three.js avant la première image
window.__hfTimelinesBuilding = true; // … et la fin de notre préparation

let maintenant = 0;
const ORIGINE = 1.7e12;
Date.now = () => ORIGINE + maintenant * 1000;
let graine = 34;
Math.random = () => {
  graine = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sortDos = (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
const douce = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const presence = (t, debut, fin, entree = 0.5, sortie = 0.35) => (t < debut || t > fin + sortie ? 0 : t < debut + entree ? sortDos(borne((t - debut) / entree)) : t > fin ? 1 - douce(borne((t - fin) / sortie)) : 1);
const sansPonctuation = (m) => m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9']/g, '');

function quand(s, au) {
  if (au == null) return s.debut;
  if (typeof au === 'number') return s.debut + au;
  const [mot, rang = '1'] = au.split('@');
  let n = Number(rang);
  for (const [texte, debut] of s.mots) if (sansPonctuation(texte).startsWith(sansPonctuation(mot)) && --n === 0) return s.debut + debut;
  return s.debut;
}

async function preparer() {
  // HyperFrames peut exécuter les scripts dans un autre ordre : on attend les données (10 s au plus).
  for (let i = 0; !window.LECON && i < 200; i++) await new Promise((r) => setTimeout(r, 50));
  if (!window.LECON) throw new Error('window.LECON absent');
  const donnees = window.LECON, scenes = donnees.scenes;
  const finScene = (i) => (i + 1 < scenes.length ? scenes[i + 1].debut - 0.45 : donnees.total);
  const toile = document.getElementById('scene3d');
  const renderer = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(toile.width, toile.height, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, toile.width / toile.height, 0.1, 50);
  camera.position.set(0.05, 1.12, 5.1);
  camera.lookAt(0.05, 0.86, 0);
  scene.add(new THREE.HemisphereLight('#ffffff', '#ffe2c4', 1.6));
  const principale = new THREE.DirectionalLight('#fff4e0', 2.0);
  principale.position.set(2.5, 5, 4);
  principale.castShadow = true;
  principale.shadow.mapSize.set(1024, 1024);
  principale.shadow.radius = 6;
  principale.shadow.bias = -0.0005;
  Object.assign(principale.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1, near: 0.5, far: 15 });
  scene.add(principale);
  const contre = new THREE.DirectionalLight('#ffd9a8', 0.9);
  contre.position.set(-3, 3, -4);
  scene.add(contre);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.18 }));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol, ombreDouce());

  const gltf = await charger('assets/3d/renardeau.glb');
  const groupe = normaliser(gltf.scene, 1.7);
  groupe.rotation.y = -0.22;
  scene.add(groupe);
  const regler = await poserBouche(gltf.scene, 'assets/3d/bouche.json');
  const pilote = piloteRenardeau(gltf, { vivant: false });
  if (regler) pilote.levres = animerBouche(regler);
  pilote.lancer('Idle_11', true);

  // objets animés de la leçon : leur pose ne dépend que du temps (animation Repos), pas besoin de l'enregistrer
  const objets = [];
  for (const nom of new Set(scenes.map((s) => s.objet).filter(Boolean))) {
    try {
      const g = await charger(`assets/objets/${nom}.glb`);
      const o = normaliser(g.scene, 0.62);
      o.position.set(0.98, 0, 0.25);
      o.rotation.y = -0.5;
      o.visible = false;
      scene.add(o);
      const mixer = new THREE.AnimationMixer(g.scene);
      const repos = g.animations.find((a) => a.name === 'Repos') || g.animations[0];
      if (repos) mixer.clipAction(repos).play();
      objets.push({ nom, o, mixer });
    } catch { /* objet absent */ }
  }

  // le programme de Renardeau, comme dans la version image par image (scene-lecon.js)
  const actions = [];
  const ajouter = (t, faire) => actions.push({ t, faire });
  if (scenes[0].entree === 'coucou') ajouter(0.05, () => pilote.lancer('Wave_One_Hand', false));
  scenes.forEach((s, i) => {
    ajouter(s.debut - 0.5, () => pilote.regarder(-0.75, -0.05, 1.3));
    ajouter(s.debut, () => { pilote.presenter(s.presenter || null); pilote.parler(s.duree, [], i > 0, { piste: s.bouche, debut: Date.now() }); });
    for (const g of s.gestes || []) ajouter(quand(s, g.au) - 0.15, () => pilote.lancer(g.geste, false));
  });
  ajouter(donnees.total - 1.9, () => pilote.lancer('Wave_One_Hand', false));
  actions.sort((a, b) => a.t - b.t);

  // une fois toute la leçon : la pose de chaque os et de chaque forme du visage, image par image
  const noeuds = [], visages = [];
  gltf.scene.traverse((o) => { if (o.isBone || o === gltf.scene) noeuds.push(o); if (o.morphTargetInfluences?.length) visages.push(o); });
  // chaque morceau du visage se montre ou se cache image par image (sinon il garderait l'état de la dernière image) ; les paupières
  // restent toujours cachées : elles ont la couleur du renard, pas celle du prof
  const parImage = noeuds.length * 7 + visages.reduce((n, m) => n + m.morphTargetInfluences.length + 1, 0);
  const n = Math.ceil(donnees.total * IPS) + 1;
  const poses = new Float32Array(n * parImage);
  let prochaine = 0;
  for (let i = 0; i < n; i++) {
    const t = i / IPS;
    const dt = i ? 1 / IPS : 0;
    maintenant = t;
    while (prochaine < actions.length && actions[prochaine].t <= t) actions[prochaine++].faire();
    pilote.maj(dt);
    let k = i * parImage;
    for (const o of noeuds) { poses.set([o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w], k); k += 7; }
    for (const m of visages) { poses.set(m.morphTargetInfluences, k); k += m.morphTargetInfluences.length; poses[k++] = m.visible && m.name !== 'paupieres' ? 1 : 0; }
  }

  function rendre(temps) {
    const t = borne(Number(temps) || 0, 0, donnees.total);
    const i = Math.min(n - 1, Math.round(t * IPS));
    let k = i * parImage;
    for (const o of noeuds) { o.position.set(poses[k], poses[k + 1], poses[k + 2]); o.quaternion.set(poses[k + 3], poses[k + 4], poses[k + 5], poses[k + 6]); k += 7; }
    for (const m of visages) { for (let j = 0; j < m.morphTargetInfluences.length; j++) m.morphTargetInfluences[j] = poses[k + j]; k += m.morphTargetInfluences.length; m.visible = poses[k++] > 0; }
    const courante = scenes.findIndex((s, j) => t < finScene(j));
    for (const { nom, o, mixer } of objets) {
      const s = scenes[courante];
      const p = s && s.objet === nom ? presence(t, s.debut - 0.2, finScene(courante) - 0.5, 0.7, 0.45) : 0;
      o.visible = p > 0.001;
      o.scale.setScalar(Math.max(0.001, p));
      o.position.y = Math.abs(Math.sin(t * 2.2)) * 0.02;
      mixer.setTime(s ? t - s.debut : t);
    }
    renderer.render(scene, camera);
  }
  window.addEventListener('hf-seek', (e) => rendre(e.detail?.time));
  rendre(window.__hfThreeTime || 0);
  window.__renardeau = { rendre, images: n, objets: objets.map((o) => o.nom) };
}

preparer().catch((e) => console.error('Renardeau 3D :', e)).finally(() => {
  window.__hfTimelinesBuilding = false;
  window.dispatchEvent(new Event('hf-timelines-built'));
});
