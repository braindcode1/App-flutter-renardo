// Scène « Renardeau » : le modèle 3D officiel (assets/3d/renardeau.glb, jamais modifié) en grand, piloté par
// l'application Flutter. Ce n'est pas un jeu : une seule page, chargée une fois, qui enchaîne les animations
// d'origine et les gestes ajoutés (gestes.js) en fondu sans jamais recharger le modèle.
//
// Commandes (Flutter → page, par runJavaScript) : window.renardeau.jouer(nom, { boucle }), .parler(secondes, { bouche, debut }),
// .presenter(geste), .reagir(juste), .regarder(x, y), .toucher(), .fond({ couleur, image }), .habiller({ cheveux, pull, tenue, lunettes, porte }).
// .demo(nom) : la présentation animée autour de lui (demo.js).
// Messages (page → Flutter, canal « Renardeau ») : pret, animation { nom }, erreur { message }.
// Paramètres d'adresse : ?cadre=plein (écran entier, place pour les boutons) | boite (encadré) ; &entree (il arrive
// en marchant puis fait coucou).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { animerBouche, poserBouche } from './bouche.js';
import { demo } from './demo.js';
import { envoyer, charger, normaliser, creerRendu, ombreDouce, creerAnimateur, piloteRenardeau, boucleImages, qualiteAuto, BRAVOS, REPOS } from './commun.js';

const HAUTEUR = 1.7;

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const plein = params.get('cadre') === 'plein';

let renderer, scene, camera, groupe, pilote;
let entreeFinie = !params.has('entree');
const enAttente = []; // commandes reçues pendant le chargement ou l'entrée
let temps = 0;
let derniere = ''; // animation de l'image précédente
const { animer, maj: majAnimations } = creerAnimateur();

// ---------- commandes reçues de l'application
function differer(fn) {
  return (...args) => {
    if (!pilote || !entreeFinie) enAttente.push(() => fn(...args));
    else fn(...args);
  };
}

// la voix n'attend pas la scène : si elle a commencé pendant le chargement, il reprend la phrase où elle en est
let parole = null;
const parlerQuandPret = differer(() => {
  if (parole) pilote.parler((parole.fin - Date.now()) / 1000, [], false, { piste: parole.bouche, debut: parole.depart });
});

const commandes = {
  /** Joue une animation d'origine ou un geste ajouté ; `boucle` par défaut : vrai pour le repos, la marche, l'écoute et la parole. */
  jouer: differer((nom, options) => pilote.jouer(nom, options)),
  /** Parle pendant `secondes` (les trois gestes de parole au hasard), puis revient au repos. Un geste en cours finit d'abord.
   *  `bouche` : la piste labiale de l'enregistrement (tool/bouches.py), commencé à l'instant `debut` (Date.now()). */
  parler(secondes, { bouche = null, debut = null } = {}) {
    const depart = debut ?? Date.now();
    parole = { bouche, depart, fin: Date.now() + secondes * 1000 };
    parlerQuandPret();
  },
  /** Le geste pour montrer ce dont il parle (un écran, une image à côté de lui) ; null : aucun. */
  presenter: differer((geste) => pilote.presenter(geste)),
  /** Réaction à une réponse : bravo ou encouragement, une seule fois. */
  reagir: differer((juste) => pilote.reagir(juste)),
  habiller: differer(habiller),
  /** L'école en images autour de lui, à la première ouverture ; null : rien. */
  demo(nom = null) { void demo(nom); },
  /** Il suit le doigt : (x, y) de -1 à 1 depuis le centre de la scène, droite et haut positifs. */
  regarder(x, y) { if (pilote && entreeFinie) pilote.regarder(x, y); },
  /** L'enfant touche Renardeau : sa queue remue et il répond par un geste. */
  toucher() { if (pilote && entreeFinie) pilote.toucher(); },
  /** Fond : une couleur (#rrggbb) et/ou une image de la leçon (adresse locale /fond/…), floutée derrière Renardeau. */
  fond({ couleur = null, image = null } = {}) {
    document.body.style.background = couleur || 'transparent';
    const img = $('#image');
    img.hidden = !image;
    if (image && /^\/fond\/[a-z0-9/-]+\.webp$/.test(image)) img.style.backgroundImage = `url(${image})`;
  },
};
window.renardeau = commandes;

// ---------- cadrage : Renardeau en entier, le plus grand possible, en portrait comme en paysage
const cible = new THREE.Vector3();
const base = new THREE.Vector3();
function cadrer() {
  const w = innerWidth, h = Math.max(innerHeight, 1);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // part de la hauteur occupée par Renardeau ; en plein écran on garde de la place pour la barre du haut et les boutons
  const part = plein ? (w < h ? 0.6 : 0.72) : 0.9;
  const largeur = 1.08; // bras écartés et queue : assez large pour les gestes
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(HAUTEUR / part / 2 / tanV, largeur / 0.86 / 2 / (tanV * camera.aspect));
  const visible = 2 * dist * tanV;
  // en plein écran, il est un peu remonté (les boutons sont en bas)
  cible.set(0, HAUTEUR / 2 - (plein ? visible * 0.06 : 0), 0);
  base.set(0, cible.y + dist * 0.12, dist);
}

function respirer(t) {
  // légère respiration de la caméra : petit balancement lent, jamais gênant
  camera.position.set(base.x + Math.sin(t * 0.35) * 0.06, base.y + Math.sin(t * 0.7) * 0.015, base.z + Math.sin(t * 0.25) * 0.04);
  camera.lookAt(cible);
}

/** Pour les élèves : une lumière de studio qui se reflète dans les yeux, la peau et les tissus. */
function lumiereDouce() {
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  scene.traverse((o) => { if (o.isHemisphereLight) o.intensity = 1.05; });
}

function preparerScene() {
  renderer = creerRendu($('#scene'), { alpha: true });
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  // éclairage doux : ciel / sol, lumière principale chaude avec ombre, contre-jour léger pour détacher la silhouette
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
  cadrer();
  respirer(0);
  addEventListener('resize', cadrer);
}

// ---------- confettis du bravo (préparés une fois, cachés le reste du temps)
const NB_CONFETTIS = 48;
const confettis = { maillage: null, grains: [], age: Infinity };
const repere = new THREE.Object3D();
function preparerConfettis() {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.045, 0.028), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), NB_CONFETTIS);
  const teintes = ['#e8731a', '#ffd23f', '#2f9e6e', '#2b6cd4', '#7a4fc9', '#e8486b'].map((c) => new THREE.Color(c));
  for (let i = 0; i < NB_CONFETTIS; i++) m.setColorAt(i, teintes[i % teintes.length]);
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  confettis.maillage = m;
}
function lancerConfettis() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  confettis.age = 0;
  confettis.maillage.visible = true;
  confettis.grains = Array.from({ length: NB_CONFETTIS }, (_, i) => {
    const cote = i % 2 ? 1 : -1;
    return { x: cote * 0.42, y: 0.5, z: -0.25, vx: -cote * (Math.random() * 0.5 - 0.25), vy: 2.6 + Math.random() * 1.3, vz: Math.random() * 0.5 - 0.3, r: Math.random() * 6, vr: 4 + Math.random() * 7 };
  });
}
function majConfettis(dt) {
  const { maillage: m, grains } = confettis;
  if (!m.visible) return;
  confettis.age += dt;
  const taille = Math.min(1, Math.max(0, (3.2 - confettis.age) / 0.6));
  grains.forEach((g, i) => {
    g.vy = Math.max(g.vy - 4.2 * dt, -0.75); // ils retombent en planant
    g.x += (g.vx + Math.sin(g.r) * 0.12) * dt;
    g.y = Math.max(0.01, g.y + g.vy * dt);
    g.z += g.vz * dt;
    if (g.y > 0.01) g.r += g.vr * dt;
    repere.position.set(g.x, g.y, g.z);
    repere.rotation.set(g.r, g.r * 0.7, g.r * 0.4);
    repere.scale.setScalar(taille);
    repere.updateMatrix();
    m.setMatrixAt(i, repere.matrix);
  });
  m.instanceMatrix.needsUpdate = true;
  if (!taille) m.visible = false;
}

/** Petite entrée : il arrive en marchant depuis le côté, se tourne vers l'enfant, fait coucou. */
async function entrer() {
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const depart = -(base.z * tanV * camera.aspect + 0.8);
  groupe.position.x = depart;
  groupe.rotation.y = Math.PI / 2;
  pilote.lancer('Walking', true);
  const duree = Math.min(2.4, Math.abs(depart) / 1.1);
  await animer(duree, (k) => {
    groupe.position.x = depart * (1 - k);
    if (k > 0.75) groupe.rotation.y = (Math.PI / 2) * (1 - (k - 0.75) / 0.25);
  });
  groupe.position.x = 0;
  groupe.rotation.y = 0;
  pilote.lancer('Wave_One_Hand', false);
  entreeFinie = true;
  while (enAttente.length) enAttente.shift()();
}

function image(dt) {
  temps += dt;
  pilote.maj(dt);
  if (pilote.courante !== derniere) {
    derniere = pilote.courante;
    if (BRAVOS.has(derniere)) lancerConfettis();
  }
  majAnimations(dt);
  majConfettis(dt);
  respirer(temps);
  renderer.render(scene, camera);
}

let corps = null, essai = 0;
const matiere = (nom, faire) => corps.traverse((m) => { if (m.isMesh && m.material.name === nom) faire(m); });
const CHAPEAUX = new Set(['tete_casquette', 'tete_bonnet', 'tete_paille', 'tete_toque', 'tete_beret', 'tete_explorateur']);

/** Montre ce que l'élève porte (`<endroit>_<forme>`) parmi tous les accessoires reçus ; un chapeau couvre le dessus des cheveux. */
function montrer(lunettes, porte) {
  const chapeau = porte.some((p) => CHAPEAUX.has(p));
  // un chapeau de deux matières arrive en plusieurs morceaux (acc_tete_casquette, acc_tete_casquette_1…) : ils suivent tous leur nom de départ
  corps.traverse((o) => { if (o.name.startsWith('acc_')) o.visible = porte.includes(o.name.split('_').slice(1, 3).join('_')); });
  matiere('Lunettes', (m) => { m.visible = lunettes; });
  matiere('Accessoires', (m) => { m.visible = !chapeau; });
  matiere('Cheveux', ({ geometry: g }) => g.setDrawRange(0, chapeau && g.userData.sousChapeau ? g.userData.sousChapeau : Infinity));
}

/** Change la tenue d'un élève sans recharger la scène : couleurs des cheveux et du pull (#rrggbb), image de la tenue, lunettes,
 * accessoires (`porte` : { <endroit>_<forme>: couleur }). */
function habiller({ cheveux, pull, tenue, lunettes, porte = {} }) {
  matiere('Cheveux', (m) => m.material.color.set(cheveux));
  montrer(lunettes, Object.keys(porte));
  for (const [nom, couleur] of Object.entries(porte)) {
    corps.traverse((m) => { if (m.isMesh && m.name.startsWith(`acc_${nom}`) && new RegExp(`^Acc_(Peint_)?${nom.split('_')[0]}(_|$)`).test(m.material.name)) m.material.color.set(couleur); });
  }
  const moi = ++essai;
  new THREE.TextureLoader().load(tenue, (t) => {
    if (moi !== essai) { t.dispose(); return; } // une autre tenue a été choisie entre-temps
    matiere('Tissu', (m) => m.material.color.set(pull));
    matiere('Material_0', ({ material: m }) => {
      const avant = m.map;
      for (const k of ['flipY', 'colorSpace', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'channel']) t[k] = avant[k];
      m.map = t;
      m.needsUpdate = true;
      avant.dispose();
    });
  });
}

async function demarrer() {
  try {
    preparerScene();
    const demande = new URLSearchParams(location.search), perso = demande.get('perso'), lunettes = demande.get('lunettes');
    // un élève arrive avec tout le vestiaire : on montre ou on cache sans le recharger
    const gltf = await charger(`/3d/renardeau.glb${perso ? `?perso=${perso}${lunettes ? '&tout=1' : ''}` : ''}`);
    corps = gltf.scene;
    if (lunettes) lumiereDouce();
    if (lunettes) montrer(lunettes === '1', (demande.get('porte') || '').split(',').filter(Boolean));
    groupe = normaliser(gltf.scene, HAUTEUR);
    scene.add(groupe);
    preparerConfettis();
    const regler = await poserBouche(gltf.scene);
    pilote = piloteRenardeau(gltf, { vivant: true });
    if (regler) pilote.levres = animerBouche(regler);
    boucleImages(renderer, image, 0.05, qualiteAuto(renderer));
    if (entreeFinie) {
      pilote.lancer(REPOS, true);
      while (enAttente.length) enAttente.shift()();
    } else {
      void entrer();
    }
    envoyer('pret', { animations: Object.keys(pilote.actions), bouche: Boolean(regler) });
  } catch (e) {
    envoyer('erreur', { message: String((e && e.stack) || e) });
  }
}

void demarrer();
