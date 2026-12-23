// Moteur commun des jeux 3D de Renardeau (three.js, embarqué dans l'application : aucun accès à Internet).
// Modèles : uniquement les fichiers officiels du projet (renardeau.glb et ses animations, objets fournis,
// animaux et objets animés du propriétaire dans animaux.js).
// Chaque jeu est un module de jeux/<id>.js : `export default { id, async creer(api) { …; return (dt) => {…}; } }`.
import * as THREE from 'three';
import { creerCompagnons } from './animaux.js';
import { envoyer, charger, normaliser, vieRenardeau, varier } from './commun.js';
import { animerBouche, poserBouche } from './bouche.js';
import { creerGestes } from './gestes.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);

// ---------- scène commune
const renderer = new THREE.WebGLRenderer({ canvas: $('#scene'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe6ff');
scene.fog = new THREE.Fog('#bfe6ff', 22, 60);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
scene.add(new THREE.HemisphereLight('#ffffff', '#9fd08a', 1.5));
const soleil = new THREE.DirectionalLight('#fff3d6', 2.2);
soleil.position.set(4, 9, 6);
soleil.castShadow = true;
soleil.shadow.mapSize.set(1024, 1024);
Object.assign(soleil.shadow.camera, { left: -8, right: 8, top: 10, bottom: -6, near: 1, far: 30 });
scene.add(soleil);

let cadres = null;
function cadrer(c = cadres) {
  if (!(cadres = c)) return;
  const [pos, cible] = innerWidth < innerHeight ? c.debout : c.couche;
  camera.position.set(...pos);
  camera.lookAt(...cible);
}
function taille() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < innerHeight ? 62 : 52;
  camera.updateProjectionMatrix();
  cadrer();
}
addEventListener('resize', taille);

const modeles = {};
/** Charge des objets officiels (assets/3d/objets/<nom>.glb) ; `taille` = plus grande dimension, en mètres. */
async function chargerObjets(noms, taille = 0.8) {
  await Promise.all(noms.map(async (n) => {
    const g = await charger(`/3d/objets/${n}.glb`);
    const t = new THREE.Box3().setFromObject(g.scene).getSize(new THREE.Vector3());
    modeles[n] = normaliser(g.scene, taille * (t.y / Math.max(t.x, t.y, t.z)));
    modeles[n].userData.nom = n;
  }));
}
/** Copie d'un objet chargé (géométrie et textures partagées). Posé sur y = 0, centré. */
const copie = (nom) => { const o = modeles[nom].clone(true); o.userData.nom = nom; return o; };

// ---------- compagnons : animaux (souris, poule, poussin…) et objets animés (fraise, train, nuage…)
const touchables = new Map();
const animaux = creerCompagnons({ THREE, scene, charger, normaliser, touchable: (o, f) => touchables.set(o, f) });

// ---------- Renardeau : ses animations d'origine et les gestes ajoutés (gestes.js)
const renard = { groupe: null, mixer: null, vie: null, gestes: null, actions: {}, courante: null, demande: null };
async function chargerRenardeau() {
  const g = await charger('/3d/renardeau.glb');
  renard.groupe = normaliser(g.scene, 1.7);
  renard.mixer = new THREE.AnimationMixer(g.scene);
  renard.vie = vieRenardeau(g.scene);
  for (const clip of g.animations) renard.actions[clip.name] = renard.mixer.clipAction(clip);
  renard.gestes = creerGestes(g.scene, g.animations.find((c) => c.name === 'Idle_11'));
  const regler = await poserBouche(g.scene);
  if (regler) renard.vie.levres = animerBouche(regler);
  scene.add(renard.groupe);
}
/** Joue une animation d'origine ou un geste ajouté ; un bravo ou un encouragement est varié au hasard. `boucle: false` la joue une fois, puis enchaîne sur `puis`. */
function jouer(nom, { boucle = true, puis = null } = {}) {
  if (renard.demande === nom) return;
  const demande = nom;
  nom = varier(nom);
  if (!Object.hasOwn(renard.actions, nom)) {
    const clip = renard.gestes?.clip(nom);
    if (clip) renard.actions[nom] = renard.mixer.clipAction(clip);
  }
  const a = renard.actions[nom];
  if (!a || renard.courante === a) return;
  renard.demande = demande;
  a.reset();
  a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
  a.clampWhenFinished = !boucle;
  a.play();
  if (renard.courante) renard.courante.crossFadeTo(a, 0.22, false);
  renard.courante = a;
  clearTimeout(jouer.minuterie);
  if (puis) jouer.minuterie = setTimeout(() => jouer(puis), a.getClip().duration * 1000 - 150);
}

// ---------- décor : herbe, chemin à trois couloirs, sapins dessinés en code
const COULOIRS = [-1.35, 0, 1.35];
const decor = [];
function foret(avecChemin = true) {
  const herbe = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshLambertMaterial({ color: '#8fd16a' }));
  herbe.rotation.x = -Math.PI / 2;
  herbe.receiveShadow = true;
  scene.add(herbe);
  if (avecChemin) {
    const chemin = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 140), new THREE.MeshLambertMaterial({ color: '#f1d9a7' }));
    chemin.rotation.x = -Math.PI / 2;
    chemin.position.y = 0.01;
    chemin.receiveShadow = true;
    scene.add(chemin);
    for (const x of [-0.68, 0.68]) {
      for (let i = 0; i < 24; i++) {
        const trait = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 1.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }));
        trait.rotation.x = -Math.PI / 2;
        trait.position.set(x, 0.02, -i * 3 + 6);
        scene.add(trait);
        decor.push({ o: trait, pas: 72 });
      }
    }
  } else {
    scene.fog = null;
  }
  const tronc = new THREE.CylinderGeometry(0.16, 0.22, 1, 8);
  const feuille = new THREE.ConeGeometry(0.9, 1.6, 9);
  const verts = ['#2e8b57', '#3aa565', '#1f5b45'];
  for (let i = 0; i < 26; i++) {
    const a = new THREE.Group();
    const t = new THREE.Mesh(tronc, new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
    t.position.y = 0.5;
    a.add(t);
    for (let k = 0; k < 3; k++) {
      const f = new THREE.Mesh(feuille, new THREE.MeshLambertMaterial({ color: verts[(i + k) % 3] }));
      f.position.y = 1.4 + k * 0.7;
      f.scale.setScalar(1 - k * 0.22);
      f.castShadow = true;
      a.add(f);
    }
    const cote = i % 2 ? 1 : -1;
    a.position.set(cote * (3.6 + ((i * 37) % 50) / 10), 0, -i * 2.8 + 6);
    a.scale.setScalar(0.9 + ((i * 13) % 7) / 10);
    scene.add(a);
    decor.push({ o: a, pas: 72.8 });
  }
}
/** Fait défiler le décor vers la caméra (jeux de course). */
function defiler(dz) {
  for (const d of decor) {
    d.o.position.z += dz;
    if (d.o.position.z > 8) d.o.position.z -= d.pas;
  }
}

// ---------- état, interface
const etat = { score: 0, vies: null, fini: false, enPause: true, temps: 0 };
/** La jauge se met sous la question quand les deux sont affichées, sinon à sa place habituelle. */
function placerJauge() {
  const q = $('#question'), j = $('#jauge');
  if (!j || j.hidden) return;
  j.style.top = q && !q.hidden ? `${q.getBoundingClientRect().bottom + 8}px` : '';
}

const hud = {
  /** Score affiché en haut à gauche (⭐ n). */
  score(n) { etat.score = n; $('#score').textContent = `⭐ ${n}`; },
  /** Cœurs en haut à droite ; `null` les cache. */
  vies(n) { etat.vies = n; $('#vies').hidden = n === null; $('#vies').textContent = n > 0 ? '🧡'.repeat(n) : ''; },
  /** Barre orange du haut, de 1 (pleine) à 0 (vide) : temps restant ou avancement. */
  temps(ratio) { $('#temps').style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`; },
  /** Petite consigne sous la barre du haut. */
  consigne(t) { $('#consigne').textContent = t; },
  /** Grand cartouche blanc (question, phrase à lire) ; `null` le cache. */
  question(t) { $('#question').hidden = t === null; if (t !== null) $('#question').textContent = t; placerJauge(); },
  /** Jauge violette avec un texte (« La machine apprend : 3 / 12 ») ; `null` la cache. */
  jauge(texte, ratio = 0) { $('#jauge').hidden = texte === null; if (texte !== null) { $('#jauge span').textContent = texte; $('#jauge i').style.width = `${ratio * 100}%`; placerJauge(); } },
  /** Message qui rebondit au milieu de l'écran (« Bravo ! »). Vert par défaut, rouge '#C0392B' pour une erreur. */
  bandeau(texte, couleur = '#1F5B45', duree = 1100) {
    const b = $('#bandeau');
    b.textContent = texte;
    b.style.background = couleur;
    b.classList.remove('visible');
    void b.offsetWidth;
    b.classList.add('visible');
    clearTimeout(hud.t);
    hud.t = setTimeout(() => b.classList.remove('visible'), duree);
  },
};

/**
 * Remplace les gros boutons du bas. Chaque bouton : { html, classe?, action, touche? }.
 * classe : 'vert' | 'rouge' | 'bleu' | 'violet' | 'encre' (orange par défaut), plus 'texte' pour un mot au lieu d'un symbole.
 * `[]` enlève les boutons (jeux où l'on touche les objets).
 */
let touches = {};
function boutons(liste) {
  const bas = $('#bas');
  bas.innerHTML = '';
  touches = {};
  bas.hidden = liste.length === 0;
  bas.classList.toggle('serre', liste.length > 3);
  return liste.map((b) => {
    const el = document.createElement('button');
    el.className = `gros ${b.classe || ''}`;
    el.innerHTML = b.html;
    const faire = () => { if (!etat.enPause && !etat.fini) b.action(); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); faire(); el.classList.add('appuye'); setTimeout(() => el.classList.remove('appuye'), 140); });
    if (b.touche) touches[b.touche] = faire;
    bas.appendChild(el);
    ajusterTexte(el);
    return el;
  });
}

/** Réduit le texte d'un bouton jusqu'à ce qu'il tienne entier (jamais sous 14 px), une fois la mise en page faite. */
function ajusterTexte(el) {
  requestAnimationFrame(() => {
    let taille = parseFloat(getComputedStyle(el).fontSize);
    while (taille > 14 && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
      taille -= 2;
      el.style.fontSize = `${taille}px`;
    }
  });
}
addEventListener('keydown', (e) => touches[e.key]?.());

// toucher un objet 3D (lancer de rayon) et glisser le doigt
let surGlisser = null;
const rayon = new THREE.Raycaster();
let depart = null;
$('#scene').addEventListener('pointerdown', (e) => { depart = [e.clientX, e.clientY]; });
$('#scene').addEventListener('pointerup', (e) => {
  if (!depart || etat.enPause || etat.fini) return;
  const dx = e.clientX - depart[0], dy = e.clientY - depart[1];
  depart = null;
  if (Math.hypot(dx, dy) > 30) { surGlisser?.(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'gauche' : 'droite') : (dy < 0 ? 'haut' : 'bas')); return; }
  rayon.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  const cibles = [...touchables.keys()].filter((o) => o.visible);
  // zone de toucher généreuse pour les petits doigts : boîte englobante agrandie de chaque objet
  let mieux = null, dMin = Infinity;
  for (const o of cibles) {
    const boite = new THREE.Box3().setFromObject(o).expandByScalar(0.18);
    const p = rayon.ray.intersectBox(boite, new THREE.Vector3());
    if (p) { const d = p.distanceTo(camera.position); if (d < dMin) { dMin = d; mieux = o; } }
  }
  if (mieux) touchables.get(mieux)(mieux);
});

// animations « façon GSAP » (interpolations) et minuteries, sur le temps du jeu (en pause avec lui)
const EASES = {
  lineaire: (t) => t,
  sortie: (t) => 1 - (1 - t) ** 3,
  entreeSortie: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  rebond: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  elastique: (t) => (t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
};
const tweens = [];
/** tween(objet.position, { y: 2 }, 0.4, 'rebond') → Promise résolue à la fin. Marche aussi sur scale, rotation. */
function tween(cible, vers, duree = 0.4, ease = 'sortie') {
  return new Promise((ok) => {
    const de = {};
    for (const k in vers) de[k] = cible[k];
    tweens.push({ cible, de, vers, duree, t: 0, ease: EASES[ease] || EASES.sortie, ok });
  });
}
const minuteries = [];
/** Appelle `fn` après `s` secondes de jeu. */
const apres = (s, fn) => { minuteries.push({ t: s, fn }); };
/** `await attendre(0.5)` : pause en secondes de jeu. */
const attendre = (s) => new Promise((ok) => apres(s, ok));
function majAnimations(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const w = tweens[i];
    w.t += dt / w.duree;
    const k = w.ease(Math.min(1, w.t));
    for (const p in w.vers) w.cible[p] = w.de[p] + (w.vers[p] - w.de[p]) * k;
    if (w.t >= 1) { tweens.splice(i, 1); w.ok(); }
  }
  for (let i = minuteries.length - 1; i >= 0; i--) {
    const m = minuteries[i];
    m.t -= dt;
    if (m.t <= 0) { minuteries.splice(i, 1); m.fn(); }
  }
}

const etincelles = [];
/** Gerbe d'étincelles à une position (or par défaut, rouge pour une erreur). */
function etinceler(pos, couleur = '#F2B33D') {
  const g = new THREE.SphereGeometry(0.07, 6, 6);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: couleur, transparent: true }));
    m.position.copy(pos);
    const a = (i / 10) * Math.PI * 2;
    scene.add(m);
    etincelles.push({ m, v: new THREE.Vector3(Math.cos(a) * 2.4, 2.5 + (i % 3), Math.sin(a) * 1.2), t: 0 });
  }
}
function majEtincelles(dt) {
  for (let i = etincelles.length - 1; i >= 0; i--) {
    const e = etincelles[i];
    e.t += dt;
    e.v.y -= 9 * dt;
    e.m.position.addScaledVector(e.v, dt);
    e.m.material.opacity = 1 - e.t / 0.7;
    if (e.t > 0.7) { scene.remove(e.m); etincelles.splice(i, 1); }
  }
}

/** Tout ce qu'un jeu peut utiliser. */
export const api = {
  THREE, scene, camera, etat, hud, COULOIRS,
  /** cadrer({ debout: [[x,y,z], [cibleX,cibleY,cibleZ]], couche: [[…],[…]] }) : caméra pour téléphone debout / couché. */
  cadrer,
  /** foret(true) : herbe + chemin à 3 couloirs + sapins ; foret(false) : clairière sans chemin ni brouillard. */
  foret, defiler,
  chargerObjets, copie,
  /** Renardeau : api.renard.groupe (THREE.Group, 1,7 m, regarde vers +z = la caméra). */
  renard, jouer,
  /**
   * Animal compagnon : `const ami = await api.animal('vache', { taille: 0.9, position: [x, 0, z], tourne: 0 })`.
   * Il joue Repos ; `ami?.reagir(juste)` joue Bravo ou Oups une fois. `null` si le modèle ne charge pas.
   */
  animal: animaux.animal,
  /**
   * Objet animé compagnon : `const ami = await api.objet('fraise', { taille: 0.7, position: [x, 0, z] })`.
   * Même comportement que api.animal (Repos, reagir, jouer, toucher) ; `null` si le modèle ne charge pas.
   */
  objet: animaux.objet,
  boutons,
  /** touchable(objet3D, (objet) => …) : l'enfant peut toucher cet objet ; intouchable(objet) l'enlève. */
  touchable: (o, f) => touchables.set(o, f),
  intouchable: (o) => touchables.delete(o),
  /** glisser((sens) => …) : sens = 'gauche' | 'droite' | 'haut' | 'bas'. */
  glisser: (f) => { surGlisser = f; },
  tween, apres, attendre, etinceler,
  /** Renardeau dit la phrase si elle est enregistrée (sinon « réussi » ou « pas tout à fait ») : toujours l'écrire aussi à l'écran. */
  dire: (texte) => envoyer('dire', { texte }),
  /**
   * Fait entendre un enregistrement en anglais (assets/voix/<nom>.mp3, par exemple 'en-cat').
   * `texte` (l'anglais écrit) est lu par la voix anglaise du téléphone si l'enregistrement manque.
   * Joué même sans lecture automatique : c'est le contenu du jeu. Aucun micro : l'enfant écoute seulement.
   */
  ecouter: (nom, texte = '') => envoyer('clip', { nom, texte }),
  /** Fin de partie : 1 à 3 étoiles et une phrase courte (« Tu as trouvé 7 intrus ! »). */
  terminer(etoiles, phrase) {
    if (etat.fini) return;
    etat.fini = true;
    setTimeout(() => envoyer('fin', { jeu: api.id, score: etat.score, etoiles, phrase }), 1500);
  },
  /** Données de l'application (questions du livre pour « portes »). */
  config: {},
  hasard: (n) => Math.floor(Math.random() * n),
  melanger: (t) => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
};

export async function lancer(jeux) {
  const id = params.get('jeu') || 'course';
  api.id = id;
  try {
    const jeu = jeux.find((j) => j.id === id);
    if (!jeu) throw new Error(`jeu inconnu : ${id}`);
    taille();
    hud.score(0);
    hud.vies(null);
    hud.question(null);
    hud.jauge(null);
    api.config = await fetch('/config.json').then((r) => r.json()).catch(() => ({}));
    await chargerRenardeau();
    const maj = await jeu.creer(api);
    $('#chargement').remove();
    envoyer('pret', { jeu: id });
    const horloge = new THREE.Clock();
    const compte = $('#compte');
    for (const c of ['3', '2', '1', 'Partez !']) {
      compte.textContent = c;
      compte.classList.remove('pop'); void compte.offsetWidth; compte.classList.add('pop');
      renderer.render(scene, camera);
      await new Promise((r) => setTimeout(r, params.has('vite') ? 30 : 750));
    }
    compte.remove();
    etat.enPause = false;
    horloge.getDelta();
    document.addEventListener('visibilitychange', () => { etat.enPause = document.hidden; horloge.getDelta(); });
    renderer.setAnimationLoop(() => {
      // ?vite (tests) : le temps du jeu avance 4 fois plus vite
      const dt = Math.min(horloge.getDelta(), 0.05) * (params.has('vite') ? 4 : 1);
      if (etat.enPause) return;
      etat.temps += dt;
      renard.vie.avant();
      renard.mixer.update(dt);
      renard.vie.apres(dt, renard.courante?.getClip().name, false, renard.courante?.time);
      animaux.maj(dt);
      majAnimations(dt);
      if (!etat.fini && maj) maj(dt);
      majEtincelles(dt);
      renderer.render(scene, camera);
    });
  } catch (e) {
    const c = $('#chargement');
    if (c) c.textContent = 'Oups, le jeu ne se lance pas sur cet appareil.';
    envoyer('erreur', { message: String(e && e.stack || e) });
  }
}
