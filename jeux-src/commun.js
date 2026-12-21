// Outils partagés par le moteur des jeux (moteur.js), la scène de Renardeau (scene-renardeau.js) et le circuit des
// jeux (scene-circuit.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Message vers l'application Flutter (canal « Renardeau ») ; gardé aussi dans window.__messages pour les tests. */
export const envoyer = (type, data = {}) => {
  const msg = JSON.stringify({ type, ...data });
  if (window.Renardeau) window.Renardeau.postMessage(msg);
  (window.__messages ||= []).push(msg);
};

const chargeur = new GLTFLoader();
/** Charge un modèle .glb servi par l'application (aucune requête hors du téléphone). */
export const charger = (url) => new Promise((ok, ko) => chargeur.load(url, ok, undefined, ko));

/**
 * Met un modèle à la hauteur voulue, posé sur le sol (y = 0) et centré, dans un groupe neuf. `emprise` vrai : `hauteur`
 * est alors la plus grande largeur au sol (cases de piste, îles, stands).
 */
export function normaliser(objet, hauteur, emprise = false) {
  const t = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3());
  objet.scale.multiplyScalar(hauteur / Math.max(emprise ? Math.max(t.x, t.z) : t.y, 0.001));
  const b = new THREE.Box3().setFromObject(objet);
  const c = b.getCenter(new THREE.Vector3());
  objet.position.x -= c.x;
  objet.position.z -= c.z;
  objet.position.y -= b.min.y;
  const groupe = new THREE.Group();
  groupe.add(objet);
  objet.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  return groupe;
}

/** Rendu WebGL commun aux scènes pilotées par l'application : sRGB, tons doux, ombres adoucies. */
export function creerRendu(canvas, { alpha = false, exposition = 1.05 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  if (alpha) renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposition;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

/** Tache d'ombre ronde et floue posée au sol (sous un personnage), `largeur` × `profondeur` mètres. */
export function ombreDouce(largeur = 1.5, profondeur = 1.1) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(35,50,74,0.45)');
  d.addColorStop(1, 'rgba(35,50,74,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, profondeur), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.002;
  return m;
}

/** Petites animations codées : `animer(durée, (k de 0 à 1) => …)` → Promise résolue à la fin ; `maj(dt)` à chaque image. */
export function creerAnimateur() {
  const liste = [];
  return {
    animer: (duree, fn) => new Promise((ok) => liste.push({ duree, t: 0, fn, ok })),
    maj(dt) {
      for (let i = liste.length - 1; i >= 0; i--) {
        const a = liste[i];
        a.t += dt;
        a.fn(Math.min(1, a.t / a.duree));
        if (a.t >= a.duree) { liste.splice(i, 1); a.ok(); }
      }
    },
  };
}

export const REPOS = 'Idle_11';
export const PAROLES = ['Talk_with_Hands_Open', 'Talk_with_Left_Hand_Raised', 'Talk_with_Right_Hand_Open'];
/** Animations de Renardeau jouées en boucle ; toutes les autres sont jouées une fois, puis la suite s'enchaîne. */
export const BOUCLES = new Set([REPOS, 'Walking', 'Running', 'Listening_Gesture', ...PAROLES]);

/**
 * Pilote des animations d'origine du modèle officiel de Renardeau (gltf chargé, jamais modifié) : fondus, parole
 * pendant un temps donné (les trois gestes au hasard), gestes enchaînés, retour au repos. Chaque animation lancée
 * est signalée à l'application (message « animation »). Appeler `maj(dt)` à chaque image.
 */
export function piloteRenardeau(gltf, { fondu = 0.35 } = {}) {
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const actions = {};
  for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);
  if (!actions[REPOS]) throw new Error(`animation ${REPOS} absente`);
  let courante = null, derniereParole = '', parleJusqua = 0, temps = 0;
  const file = []; // gestes à jouer une fois, après la parole

  function lancer(nom, boucle) {
    const a = actions[nom];
    if (!a) return false;
    if (a === courante && boucle) return true;
    a.reset();
    a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = !boucle;
    a.setEffectiveWeight(1);
    a.play();
    if (courante && courante !== a) courante.crossFadeTo(a, fondu, false);
    courante = a;
    envoyer('animation', { nom });
    return true;
  }
  function parlerEncore() {
    const choix = PAROLES.filter((p) => p !== derniereParole);
    derniereParole = choix[Math.floor(Math.random() * choix.length)];
    lancer(derniereParole, false);
  }
  /** Après la parole : le prochain geste en attente, sinon le repos. */
  const apresParole = () => { while (file.length) if (lancer(file.shift(), false)) return; lancer(REPOS, true); };
  /** Ce qui suit une animation jouée une fois : la parole si elle continue, sinon la suite. */
  mixer.addEventListener('finished', (e) => { if (e.action === courante) (temps < parleJusqua ? parlerEncore() : apresParole()); });
  const enBoucle = () => courante && courante.loop === THREE.LoopRepeat;

  return {
    actions,
    lancer,
    /** Joue une animation ; `boucle` par défaut : vrai pour le repos, la marche, l'écoute et la parole. */
    jouer(nom, { boucle } = {}) { parleJusqua = 0; file.length = 0; lancer(nom, boucle ?? BOUCLES.has(nom)); },
    /** Parle pendant `secondes`, puis joue les gestes de `puis` (une fois chacun) et revient au repos. Un geste en
     *  cours finit d'abord, sauf avec `maintenant`. */
    parler(secondes, puis = [], maintenant = false) {
      parleJusqua = temps + Math.max(0, Number(secondes) || 0);
      file.length = 0;
      file.push(...puis);
      if (parleJusqua <= temps) { if (enBoucle()) apresParole(); } else if (maintenant || enBoucle()) parlerEncore();
    },
    /** Gestes joués une fois chacun, dans l'ordre, puis retour au repos. */
    enchainer(noms) { parleJusqua = 0; file.length = 0; file.push(...noms); apresParole(); },
    /** Réaction : bravo (Victory_Cheer) ou encouragement (Motivational_Cheer), une seule fois. */
    reagir(juste) { lancer(juste ? 'Victory_Cheer' : 'Motivational_Cheer', false); },
    get courante() { return courante?.getClip().name; },
    maj(dt) {
      temps += dt;
      mixer.update(dt);
      // fin du temps de parole : la suite en fondu, sans attendre la fin du geste
      if (parleJusqua && temps >= parleJusqua && PAROLES.includes(courante?.getClip().name)) {
        parleJusqua = 0;
        apresParole();
      }
    },
  };
}

/** Lance la boucle d'images : `image(dt)` (dt en secondes, au plus 0,05) ; tout s'arrête quand la page est cachée. */
export function boucleImages(renderer, image) {
  const horloge = new THREE.Clock();
  const tic = () => image(Math.min(horloge.getDelta(), 0.05));
  renderer.setAnimationLoop(tic);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) renderer.setAnimationLoop(null);
    else { horloge.getDelta(); renderer.setAnimationLoop(tic); }
  });
}

/**
 * Animations intégrées d'un modèle : `repos` en boucle, toutes les autres une fois puis retour en fondu à `repos`.
 * Renvoie { mixer, actions, jouer(nom, boucle?) } ; un nom inconnu est ignoré.
 */
export function animateur(racine, clips, repos = 'Repos', fondu = 0.3) {
  const mixer = new THREE.AnimationMixer(racine);
  const actions = Object.fromEntries(clips.map((c) => [c.name, mixer.clipAction(c)]));
  let courante = null;
  const jouer = (nom, boucle = nom === repos) => {
    const a = actions[nom];
    if (!a) return false;
    if (a === courante) { if (!boucle) a.reset(); return true; }
    a.reset();
    a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = true;
    a.play();
    if (courante) courante.crossFadeTo(a, fondu, false);
    courante = a;
    return true;
  };
  mixer.addEventListener('finished', (e) => { if (e.action === courante) jouer(repos); });
  jouer(repos);
  return { mixer, actions, jouer };
}
