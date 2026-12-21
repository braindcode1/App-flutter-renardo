// Scène « Renardeau » : le modèle 3D officiel (assets/3d/renardeau.glb, jamais modifié) en grand, piloté par
// l'application Flutter. Ce n'est pas un jeu : une seule page, chargée une fois, qui enchaîne les animations
// d'origine en fondu sans jamais recharger le modèle.
//
// Commandes (Flutter → page, par runJavaScript) : window.renardeau.jouer(nom, { boucle }), .parler(secondes),
// .reagir(juste), .fond({ couleur, image }).
// Messages (page → Flutter, canal « Renardeau ») : pret, animation { nom }, erreur { message }.
// Paramètres d'adresse : ?cadre=plein (écran entier, place pour les boutons) | boite (encadré) ; &entree (il arrive
// en marchant puis fait coucou).
import * as THREE from 'three';
import { envoyer, charger, normaliser, creerRendu, ombreDouce, creerAnimateur, piloteRenardeau, boucleImages, REPOS } from './commun.js';

const HAUTEUR = 1.7;

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const plein = params.get('cadre') === 'plein';

let renderer, scene, camera, groupe, pilote;
let entreeFinie = !params.has('entree');
const enAttente = []; // commandes reçues pendant le chargement ou l'entrée
let temps = 0;
const { animer, maj: majAnimations } = creerAnimateur();

// ---------- commandes reçues de l'application
function differer(fn) {
  return (...args) => {
    if (!pilote || !entreeFinie) enAttente.push(() => fn(...args));
    else fn(...args);
  };
}

const commandes = {
  /** Joue une animation d'origine ; `boucle` par défaut : vrai pour le repos, la marche, l'écoute et la parole. */
  jouer: differer((nom, options) => pilote.jouer(nom, options)),
  /** Parle pendant `secondes` (les trois gestes de parole au hasard), puis revient au repos. Un geste en cours finit d'abord. */
  parler: differer((secondes) => pilote.parler(secondes)),
  /** Réaction à une réponse : bravo (Victory_Cheer) ou encouragement (Motivational_Cheer), une seule fois. */
  reagir: differer((juste) => pilote.reagir(juste)),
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
  const largeur = 1.0; // bras écartés et queue : assez large pour les gestes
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
  majAnimations(dt);
  respirer(temps);
  renderer.render(scene, camera);
}

async function demarrer() {
  try {
    preparerScene();
    const gltf = await charger('/3d/renardeau.glb');
    groupe = normaliser(gltf.scene, HAUTEUR);
    scene.add(groupe);
    pilote = piloteRenardeau(gltf);
    boucleImages(renderer, image);
    if (entreeFinie) {
      pilote.lancer(REPOS, true);
      while (enAttente.length) enAttente.shift()();
    } else {
      void entrer();
    }
    envoyer('pret', { animations: Object.keys(pilote.actions) });
  } catch (e) {
    envoyer('erreur', { message: String((e && e.stack) || e) });
  }
}

void demarrer();
