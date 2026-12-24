// Carte « Mon école » : un village scolaire en 2.5D (vue isométrique, caméra orthographique à 35°), piloté par
// l'application Flutter. Une salle de classe par matière, placée automatiquement le long d'un chemin en serpentin :
// la carte s'agrandit toute seule quand on ajoute des matières (aucune salle n'est écrite en dur ici). La vue
// d'ensemble montre toujours toutes les classes à la fois ; la caméra s'approche quand Renardeau en présente une.
//
// Commandes (Flutter → page) : window.carte.maj(salles) (données des salles, à chaque changement de progression),
// .choisir(id) (Renardeau marche jusqu'à la salle et la présente), .parler(secondes, { bouche, debut }) (il parle, ses
// lèvres suivent la piste de l'enregistrement), .gros() (gros plan sur lui), .ensemble() (toutes les classes).
// Messages (page → Flutter, canal « Renardeau ») : pret { modeles, replis }, salle { id } (l'enfant a touché une
// salle), arrivee { id } (Renardeau est devant la salle), animation { nom }, erreur { message }.
//
// Modèles : Renardeau officiel (/3d/renardeau.glb, jamais modifié) ; décor, salles et élèves dans /3d/carte/<nom>.glb
// (liste des fichiers présents : /3d/carte/liste.json). Chaque modèle absent ou illisible est remplacé
// automatiquement : décor et bâtiments dessinés en code (carte-decor.js), élèves remplacés par les animaux et objets
// animés officiels. La carte est donc complète même sans aucun fichier dans assets/3d/carte/.
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { envoyer, charger, normaliser, creerRendu, ombreDouce, piloteRenardeau, boucleImages, qualiteAuto } from './commun.js';
import { animerBouche, poserBouche } from './bouche.js';
import { creerCompagnons } from './animaux.js';
import { DECOR, batiment, dessinerPanneau, confettis, textureCanvas, mat } from './carte-decor.js';

// ---------- plan : cases de 2 m ; trois salles par rangée (six en paysage) ; les rangées s'éloignent de la caméra
const C = 2;
const PAS = 4; // écart entre deux salles d'une rangée (en cases)
const ECART = 5; // écart entre deux rangées (en cases)
const parRangee = () => (innerWidth > innerHeight * 1.1 ? 6 : 3);
const LACET = THREE.MathUtils.degToRad(4);
const HAUSSE = THREE.MathUtils.degToRad(46);
const HAUTEUR_RENARD = 2.3;
const TUILES = ['tuile-herbe', 'tuile-chemin', 'tuile-chemin-virage', 'tuile-chemin-croisement', 'tuile-eau'];
// Échelle des modèles de assets/3d/carte/ (faits pour des tuiles de 2 unités) : le décor est agrandi, les salles
// davantage (leurs portes de 0,6 deviennent 1,8 m, à la taille de Renardeau et des élèves).
const ECHELLE_DECOR = 1.7;
const ECHELLES = { banc: 1.15, cloture: 1.05, pont: 1.4, nuage: 2.5, 'etoile-geante': 2, 'bac-a-sable': 1.2, toboggan: 1.5 };
const ECHELLE_SALLE = 2.5;
const ECHELLE_ELEVE = 1.15; // le banc a la même échelle : l'animation « Assis » est calée sur lui
const ELEVES = ['eleve-1', 'eleve-2', 'eleve-3', 'eleve-4', 'eleve-5', 'eleve-6'];
/** Repli des élèves : animaux et objets animés officiels du propriétaire, jamais un personnage dessiné en code. */
const ELEVES_REPLI = [['animal', 'poussin'], ['animal', 'canard'], ['objet', 'robot'], ['animal', 'souris'], ['objet', 'cartable'], ['animal', 'mouton']];

const $ = (s) => document.querySelector(s);
let renderer, scene, camera, soleil, compagnons, pilote, renard;
const presents = new Set(); // modèles de /3d/carte/ disponibles
const gabarits = new Map(); // nom → { scene, animations } (modèles chargés et mis à l'échelle)
const replis = new Set();
let monde = null; // tout ce qui dépend du plan (reconstruit si la liste des salles change)
let plan = null;
let salles = [];
const animes = []; // objets animés en code : userData.maj(t, dt)
const melangeurs = [];
const effets = [];
let temps = 0;

// ---------- hasard reproductible : la carte est toujours la même pour les mêmes salles
function graine(n) {
  let a = n >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- chargement des modèles de la carte, avec repli
async function chargerModeles() {
  try {
    const r = await fetch('/3d/carte/liste.json');
    if (r.ok) for (const n of await r.json()) presents.add(String(n));
  } catch { /* pas de liste : tout est dessiné en code */ }
  const decor = [...TUILES, ...Object.keys(DECOR)];
  await Promise.all(decor.filter((n) => presents.has(n)).map(async (nom) => {
    try {
      const g = await charger(`/3d/carte/${nom}.glb`);
      gabarits.set(nom, { scene: mettreALEchelle(nom, g.scene), animations: g.animations });
    } catch (e) {
      console.warn(`carte : ${nom} remplacé par le décor dessiné en code`, e);
    }
  }));
  for (const n of decor) if (!gabarits.has(n)) replis.add(n);
}

/** Met un modèle de la carte à son échelle (tuiles : 2 m, telles quelles), origine au sol conservée. */
function mettreALEchelle(nom, objet) {
  const g = new THREE.Group();
  g.add(objet);
  return echelleFixe(g, TUILES.includes(nom) ? C / 2 : ECHELLES[nom] || ECHELLE_DECOR);
}

/** Échelle uniforme `k` pour un groupe de normaliser() ou mettreALEchelle() : le modèle garde son origine (centre
 *  du sol à y = 0, porte des salles et visage des élèves vers +z), comme dans le générateur outils/carte-3d.mjs. */
function echelleFixe(groupe, k) {
  const o = groupe.children[0];
  o.scale.setScalar(k);
  o.position.set(0, 0, 0);
  return groupe;
}

/** Une copie d'un élément de décor : le modèle s'il est là (animé s'il a des animations), sinon le dessin en code. */
function poser(nom, x, z, { tourne = 0, echelle = 1, y = 0, parent = monde } = {}) {
  let o;
  const gab = gabarits.get(nom);
  if (gab) {
    o = cloner(gab.scene);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    if (gab.animations.length) {
      const mx = new THREE.AnimationMixer(o);
      const clip = gab.animations.find((a) => a.name === 'Repos') || gab.animations[0];
      mx.clipAction(clip).play();
      melangeurs.push(mx);
    }
  } else {
    o = DECOR[nom]();
    if (o.userData.maj) animes.push(o);
  }
  o.position.set(x, y, z);
  o.rotation.y = tourne;
  o.scale.multiplyScalar(echelle);
  parent.add(o);
  return o;
}

// ---------- plan de l'école, calculé à partir du nombre de salles
function calculerPlan(n) {
  const par = parRangee();
  const rangs = Math.max(1, Math.ceil(n / par));
  const colonnes = Array.from({ length: par }, (_, k) => (k - (par - 1) / 2) * PAS);
  const BORD = colonnes[par - 1] + 2; // le chemin d'une rangée va de x = -BORD à +BORD (en cases)
  const pts = [[-BORD, 4], [-BORD, 0]];
  const places = [], vides = [];
  for (let r = 0; r < rangs; r++) {
    const z = -r * ECART;
    const fin = r % 2 ? -BORD : BORD;
    pts.push([fin, z], [fin, r < rangs - 1 ? z - ECART : z - 2]);
    const cols = r % 2 ? [...colonnes].reverse() : colonnes;
    for (let k = 0; k < par; k++) (places.length < n ? places : vides).push({ x: cols[k], z, rang: r });
  }
  const zDernier = -(rangs - 1) * ECART;
  return { par, colonnes, BORD, rangs, pts, places, vides, riviere: 2, xMin: -BORD - 3, xMax: BORD + 3, zMax: 5, zMin: zDernier - 7, arrivee: pts.at(-1) };
}

/** Chemin principal en mètres, avec ses longueurs cumulées (pour marcher dessus). */
function polyligne(pts) {
  const v = pts.map(([x, z]) => new THREE.Vector3(x * C, 0, z * C));
  const l = [0];
  for (let i = 1; i < v.length; i++) l.push(l[i - 1] + v[i].distanceTo(v[i - 1]));
  const point = (s) => {
    s = THREE.MathUtils.clamp(s, 0, l[l.length - 1]);
    let i = 1;
    while (i < l.length - 1 && l[i] < s) i++;
    const k = (s - l[i - 1]) / Math.max(l[i] - l[i - 1], 1e-6);
    return v[i - 1].clone().lerp(v[i], k);
  };
  /** Abscisse du point du chemin le plus proche de `p`. */
  const abscisse = (p) => {
    let best = 0, d = Infinity;
    for (let i = 1; i < v.length; i++) {
      const seg = v[i].clone().sub(v[i - 1]);
      const k = THREE.MathUtils.clamp(p.clone().sub(v[i - 1]).dot(seg) / seg.lengthSq(), 0, 1);
      const q = v[i - 1].clone().addScaledVector(seg, k);
      if (q.distanceTo(p) < d) { d = q.distanceTo(p); best = l[i - 1] + k * (l[i] - l[i - 1]); }
    }
    return best;
  };
  /** Points à suivre pour aller de l'abscisse a à b (sommets du chemin compris). */
  const entre = (a, b) => {
    const r = [point(a)];
    if (b > a) { for (let i = 0; i < l.length; i++) if (l[i] > a && l[i] < b) r.push(v[i].clone()); } else { for (let i = l.length - 1; i >= 0; i--) if (l[i] < a && l[i] > b) r.push(v[i].clone()); }
    r.push(point(b));
    return r;
  };
  return { v, longueur: l[l.length - 1], point, abscisse, entre };
}

/** Cases du chemin (avec leurs voisines) : chemin principal et petites allées jusqu'aux portes. */
function casesChemin(p) {
  const cases = new Map();
  const cle = (x, z) => `${x},${z}`;
  const relier = (a, b) => {
    for (const [c, d] of [[a, b], [b, a]]) {
      const e = cases.get(cle(...c)) || { x: c[0], z: c[1], vers: new Set() };
      e.vers.add(`${Math.sign(d[0] - c[0])},${Math.sign(d[1] - c[1])}`);
      cases.set(cle(...c), e);
    }
  };
  for (let i = 1; i < p.pts.length; i++) {
    let [x, z] = p.pts[i - 1];
    const [x1, z1] = p.pts[i];
    while (x !== x1 || z !== z1) {
      const nx = x + Math.sign(x1 - x), nz = z + (x === x1 ? Math.sign(z1 - z) : 0);
      relier([x, z], [nx, nz]);
      [x, z] = [nx, nz];
    }
  }
  for (const s of p.places) relier([s.x, s.z], [s.x, s.z - 1]);
  return cases;
}

// ---------- construction du monde
function construire() {
  if (monde) {
    scene.remove(monde);
    animes.length = 0;
    melangeurs.length = 0;
  }
  monde = new THREE.Group();
  scene.add(monde);
  plan = calculerPlan(salles.length);
  plan.chemin = polyligne(plan.pts);
  const hasard = graine(salles.length * 7919 + 17);
  const cases = casesChemin(plan);
  const occupe = new Set([...cases.keys()]);
  const prendre = (x, z) => occupe.add(`${Math.round(x)},${Math.round(z)}`);
  const libre = (x, z) => !occupe.has(`${Math.round(x)},${Math.round(z)}`);
  for (let x = plan.xMin - 1; x <= plan.xMax + 1; x++) occupe.add(`${x},${plan.riviere}`);

  sol(cases);
  // salles : emplacement (case du chemin), porte, bâtiment
  plan.salles = salles.map((s, i) => {
    const place = plan.places[i];
    for (let dx = -1; dx <= 1; dx++) for (let dz = 1; dz <= 4; dz++) prendre(place.x + dx, place.z - dz);
    const centre = new THREE.Vector3(place.x * C, 0, place.z * C - 4.6);
    const porte = new THREE.Vector3(place.x * C, 0, place.z * C - 2.0);
    return { ...place, id: s.id, centre, porte, s: plan.chemin.abscisse(new THREE.Vector3(place.x * C, 0, place.z * C)) };
  });
  plan.salles.forEach((p, i) => creerSalle(p, salles[i]));

  // entrée : panneau, estrade, clôture le long du bord avant
  poser('panneau-indicateur', -plan.BORD * C + 2.2, 7.4, { tourne: 0.2 });
  poser('estrade', 0, 7.6);
  for (let x = plan.xMin; x <= plan.xMax; x++) if (Math.abs(x + plan.BORD) > 1) poser('cloture', x * C, plan.zMax * C + 0.6);
  for (const x of [-plan.BORD + 1, -1, 0, 1]) prendre(x, 4);

  // arrivée : drapeau, podium, coffre et étoile géante
  const [ax, az] = plan.arrivee;
  const cote = Math.sign(ax) || 1;
  poser('drapeau-arrivee', ax * C + cote * 1.2, az * C - 0.8);
  poser('podium', ax * C - cote * 0.4, az * C - 3.4);
  poser('etoile-geante', ax * C - cote * 0.4, az * C - 3.4, { y: 1.2 });
  poser('coffre-tresor', ax * C + cote * 2.4, az * C - 2.6, { tourne: -cote * 0.5 });
  for (let dz = 0; dz <= 3; dz++) for (let dx = -2; dx <= 2; dx++) prendre(ax + dx, az - dz);

  // places vides de la dernière rangée : fontaine, aire de jeux ou jardin, à tour de rôle
  plan.vides.forEach(({ x, z }, i) => {
    const px = x * C, pz = z * C;
    [
      () => { poser('fontaine', px, pz - 4.4); poser('fleurs', px - 2, pz - 3); poser('fleurs', px + 2, pz - 3); },
      () => { poser('balancoire', px - 1.5, pz - 4.4, { tourne: 0.1 }); poser('toboggan', px + 1.6, pz - 5, { tourne: Math.PI / 2 }); },
      () => { poser('arbre-rond', px, pz - 5.2); poser('bac-a-sable', px, pz - 2.8); },
    ][i % 3]();
    for (let dz = 1; dz <= 4; dz++) for (let dx = -1; dx <= 1; dx++) prendre(x + dx, z - dz);
  });
  plan.bancs = [];
  for (let r = 0; r < plan.rangs; r++) {
    const z = -r * ECART * C;
    // bancs face à l'enfant entre deux salles, de l'autre côté du chemin
    for (let k = r % 2; k < plan.par - 1; k += 2) {
      const x = ((plan.colonnes[k] + plan.colonnes[k + 1]) / 2) * C;
      const banc = poser('banc', x, z + 1.7);
      prendre(x / C, -r * ECART + 1);
      plan.bancs.push({ pos: banc.position.clone().add(new THREE.Vector3(0, 0, 0.05)), s: plan.chemin.abscisse(new THREE.Vector3(x, 0, z)), pris: false });
    }
    // lampadaires aux virages
    for (const x of [-plan.BORD - 1, plan.BORD + 1]) { poser('lampadaire', x * C - Math.sign(x) * 0.6, z + 1.2); prendre(x, -r * ECART + 1); }
  }
  // fleurs et buissons de chaque côté des portes
  for (const p of plan.salles) {
    poser('fleurs', p.x * C - 2.6, p.z * C - 1.7);
    poser('buisson', p.x * C + 2.6, p.z * C - 1.8);
  }
  // arbres tout autour de l'école, puis quelques fleurs, buissons et rochers dans les cases libres
  for (let z = plan.zMin; z <= plan.zMax; z++) {
    for (let x = plan.xMin; x <= plan.xMax; x++) {
      if (!libre(x, z)) continue;
      const tour = x <= plan.xMin + 1 || x >= plan.xMax - 1 || z <= plan.zMin + 1 || z >= plan.zMax;
      const h = hasard();
      const jx = (hasard() - 0.5) * 0.9, jz = (hasard() - 0.5) * 0.9;
      if (tour && h < 0.75) poser(h < 0.4 ? 'sapin' : 'arbre-rond', x * C + jx, z * C + jz, { echelle: 0.85 + hasard() * 0.35 });
      else if (!tour && h < 0.18) poser('fleurs', x * C + jx, z * C + jz);
      else if (!tour && h < 0.26) poser('buisson', x * C + jx, z * C + jz, { echelle: 0.8 + hasard() * 0.4 });
      else if (h < 0.3) poser('rocher', x * C + jx, z * C + jz, { tourne: hasard() * 6 });
      prendre(x, z);
    }
  }
  // rochers au bord de l'eau
  for (let x = plan.xMin; x <= plan.xMax; x += 3) if (hasard() < 0.6) poser('rocher', x * C + hasard(), plan.riviere * C + 1.3, { echelle: 0.7 });
  // nuages qui passent lentement
  plan.nuages = [];
  for (let i = 0; i < 4; i++) {
    const n = poser('nuage', (hasard() - 0.5) * 40, plan.zMin * C + hasard() * (plan.zMax - plan.zMin) * C, { y: 14 + hasard() * 3, echelle: 0.8 + hasard() * 0.6 });
    // nuages légers et un peu transparents : ils ne cachent jamais vraiment les salles
    n.traverse((m) => {
      if (!m.isMesh) return;
      m.castShadow = false;
      m.material = m.material.clone();
      Object.assign(m.material, { transparent: true, opacity: 0.3, depthWrite: false });
    });
    n.userData.vitesse = 0.5 + hasard() * 0.5;
    plan.nuages.push(n);
  }
}

/** Sol : île d'herbe en tuiles, chemin, rivière et pont, cascades aux deux bords. */
function sol(cases) {
  const largeur = (plan.xMax - plan.xMin + 1) * C, profondeur = (plan.zMax - plan.zMin + 1) * C;
  const cx = ((plan.xMin + plan.xMax) / 2) * C, cz = ((plan.zMin + plan.zMax) / 2) * C;
  const herbe = textureCanvas(128, 128, (g) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#8fd16a' : '#86c962'; g.fillRect(i * 64, j * 64, 64, 64); }
    for (let k = 0; k < 160; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(31,91,69,0.10)'; g.fillRect((k * 37) % 128, (k * 53) % 128, 3, 2); }
  });
  herbe.wrapS = herbe.wrapT = THREE.RepeatWrapping;
  herbe.repeat.set(largeur / (2 * C), profondeur / (2 * C));
  const terre = mat('#b9825a');
  const dessus = new THREE.MeshStandardMaterial({ map: herbe, roughness: 0.95 });
  const ile = new THREE.Mesh(new THREE.BoxGeometry(largeur, 1.6, profondeur), [terre, terre, dessus, terre, terre, terre]);
  // avec les tuiles modélisées, l'île passe juste dessous
  const dessous = gabarits.has('tuile-herbe') ? -0.21 : 0;
  ile.position.set(cx, -0.8 + dessous, cz);
  ile.receiveShadow = true;
  monde.add(ile);
  const sous = new THREE.Mesh(new THREE.BoxGeometry(largeur - 1, 0.8, profondeur - 1), mat('#8e6142'));
  sous.position.set(cx, -1.9 + dessous, cz);
  monde.add(sous);

  const herbeCases = [], eau = [], chemins = { droit: [], virage: [], croisement: [] };
  const m4 = (x, z, r = 0, y = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x * C, y, z * C), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r), new THREE.Vector3(1, 1, 1));
  for (let z = plan.zMin; z <= plan.zMax; z++) {
    for (let x = plan.xMin; x <= plan.xMax; x++) {
      const c = cases.get(`${x},${z}`);
      if (z === plan.riviere) { eau.push(m4(x, z)); if (c) poser('pont', x * C, z * C, { tourne: c.vers.has('1,0') || c.vers.has('-1,0') ? Math.PI / 2 : 0 }); } else if (c) chemins[typeChemin(c)[0]].push(m4(x, z, typeChemin(c)[1], 0.004));
      else herbeCases.push(m4(x, z));
    }
  }
  if (gabarits.has('tuile-herbe')) instancier('tuile-herbe', herbeCases);
  const tousChemins = gabarits.has('tuile-chemin') && gabarits.has('tuile-chemin-virage') && gabarits.has('tuile-chemin-croisement');
  if (tousChemins) {
    instancier('tuile-chemin', chemins.droit);
    instancier('tuile-chemin-virage', chemins.virage);
    instancier('tuile-chemin-croisement', chemins.croisement);
  } else {
    cheminDessine(cases);
  }
  riviere(largeur, cx, eau);
}

/** Tuile de chemin et rotation. Convention des modèles : « tuile-chemin » va d'avant en arrière (axe z), le
 *  virage relie l'avant (+z) et la droite (+x), le croisement a quatre sorties. */
function typeChemin(c) {
  const v = c.vers;
  if (v.size >= 3) return ['croisement', 0];
  const n = v.has('0,-1'), s = v.has('0,1'), e = v.has('1,0'), o = v.has('-1,0');
  if ((n || s) && !(e || o)) return ['droit', 0];
  if ((e || o) && !(n || s)) return ['droit', Math.PI / 2];
  if (s && e) return ['virage', 0];
  if (e && n) return ['virage', Math.PI / 2];
  if (n && o) return ['virage', Math.PI];
  return ['virage', -Math.PI / 2];
}

/** Répète un modèle de tuile sur toutes les cases données, en une seule fois (InstancedMesh). */
function instancier(nom, matrices) {
  if (!matrices.length) return;
  const racine = gabarits.get(nom).scene;
  racine.updateMatrixWorld(true);
  const m = new THREE.Matrix4();
  racine.traverse((o) => {
    if (!o.isMesh) return;
    const im = new THREE.InstancedMesh(o.geometry, o.material, matrices.length);
    matrices.forEach((t, i) => im.setMatrixAt(i, m.multiplyMatrices(t, o.matrixWorld)));
    im.receiveShadow = true;
    monde.add(im);
  });
}

/** Chemin de sable dessiné : un bord plus foncé, des disques aux virages pour des coins arrondis. */
function cheminDessine(cases) {
  const ruban = (largeur, couleur, y) => {
    const m = mat(couleur);
    for (const c of cases.values()) {
      if (c.z === plan.riviere) continue;
      const disque = new THREE.Mesh(new THREE.CircleGeometry(largeur / 2, 20), m);
      disque.rotation.x = -Math.PI / 2;
      disque.position.set(c.x * C, y, c.z * C);
      disque.receiveShadow = true;
      monde.add(disque);
      for (const d of c.vers) {
        const [dx, dz] = d.split(',').map(Number);
        if (dx < 0 || dz < 0) continue; // chaque liaison une seule fois
        const bande = new THREE.Mesh(new THREE.PlaneGeometry(dx ? C : largeur, dz ? C : largeur), m);
        bande.rotation.x = -Math.PI / 2;
        bande.position.set(c.x * C + dx, y, c.z * C + dz);
        bande.receiveShadow = true;
        monde.add(bande);
      }
    }
  };
  ruban(2.0, '#d9b98a', 0.012);
  ruban(1.6, '#f3e2bd', 0.022);
}

/** Rivière : eau qui coule (texture animée), berges de sable, une cascade de chaque côté de l'île. */
function riviere(largeur, cx, cases) {
  const tex = textureCanvas(128, 64, (g) => {
    g.fillStyle = '#5ec3ef'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { g.beginPath(); const y = 6 + i * 10; g.moveTo((i * 23) % 128, y); g.bezierCurveTo(30 + i * 9, y - 4, 60, y + 4, 90 + i * 5, y); g.stroke(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(largeur / 6, 1);
  const z = plan.riviere * C;
  if (gabarits.has('tuile-eau')) instancier('tuile-eau', cases);
  else {
    const eau = new THREE.Mesh(new THREE.PlaneGeometry(largeur, 1.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.05 }));
    eau.rotation.x = -Math.PI / 2;
    eau.position.set(cx, 0.03, z);
    eau.receiveShadow = true;
    monde.add(eau);
    for (const dz of [-1.05, 1.05]) {
      const berge = new THREE.Mesh(new THREE.PlaneGeometry(largeur, 0.3), mat('#e9d7a8'));
      berge.rotation.x = -Math.PI / 2;
      berge.position.set(cx, 0.025, z + dz);
      monde.add(berge);
    }
  }
  const chute = tex.clone();
  chute.wrapS = chute.wrapT = THREE.RepeatWrapping;
  chute.rotation = Math.PI / 2;
  chute.needsUpdate = true;
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.2), new THREE.MeshStandardMaterial({ map: chute, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    c.rotation.y = Math.PI / 2;
    c.position.set(cx + s * (largeur / 2 + 0.03), -1.5, z);
    monde.add(c);
  }
  animes.push({ userData: { maj: (t) => { tex.offset.x = t * 0.04; chute.offset.y = t * 0.5; } } });
}

// ---------- salles de classe : bâtiment (modèle salle-*.glb ou dessin), panneau flottant, zone à toucher
const batiments = new Map();
async function creerSalle(place, s) {
  const b = { place, s, panneau: null, objet: null };
  batiments.set(s.id, b);
  const zone = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5, 5.2), new THREE.MeshBasicMaterial({ visible: false }));
  zone.position.copy(place.centre).setY(2.5);
  zone.userData.salle = s.id;
  monde.add(zone);
  b.panneau = panneau(s);
  b.panneau.position.copy(place.centre).setY(6.1);
  b.panneau.userData.salle = s.id;
  monde.add(b.panneau);
  const parent = monde;
  let objet = null;
  if (presents.has(s.modele)) {
    const ami = await compagnons.modele(s.modele, { position: place.centre.toArray() });
    if (ami) {
      echelleFixe(ami.groupe, ECHELLE_SALLE);
      ami.groupe.traverse((m) => {
        if (m.isMesh && /accent/i.test(m.material?.name || '')) { m.material = m.material.clone(); m.material.color.set(s.couleur); }
      });
      objet = { groupe: ami.groupe, jouer: (nom) => ami.jouer(nom), maj: () => {} };
    }
  }
  if (!objet) {
    replis.add(s.modele);
    objet = batiment(s);
    objet.groupe.position.copy(place.centre);
  }
  if (parent !== monde) { scene.remove(objet.groupe); return; } // la carte a été reconstruite entre-temps
  monde.add(objet.groupe);
  b.objet = objet;
  objet.jouer('Repos');
  // panneau juste au-dessus du toit, zone à toucher à la taille du bâtiment
  const boite = new THREE.Box3().setFromObject(objet.groupe);
  const t = boite.getSize(new THREE.Vector3());
  b.panneau.position.y = boite.max.y + 0.4;
  zone.scale.set(Math.max(1, t.x / 5.6), Math.max(1, t.y / 5), Math.max(1, t.z / 5.2));
  zone.position.y = t.y / 2;
}

let vueLoin = true; // vue d'ensemble : panneaux simplifiés, en gros caractères
function panneau(s) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  sp.center.set(0.5, 0);
  sp.renderOrder = 10;
  let donnees = s;
  sp.userData.dessiner = (d = donnees) => { donnees = d; sp.userData.loin = vueLoin; dessinerPanneau(c.getContext('2d'), c.width, c.height, d, vueLoin); tex.needsUpdate = true; };
  sp.userData.dessiner(s);
  return sp;
}

/** Hauteur du sol sous un marcheur : il monte sur le pont quand le chemin traverse la rivière. */
function hauteurSol(p) {
  const dz = Math.abs(p.z - plan.riviere * C);
  return dz < 1.6 ? 0.55 * Math.cos(((dz / 1.6) * Math.PI) / 2) : 0;
}

// ---------- Renardeau sur la carte : il marche le long du chemin jusqu'à une salle et la présente
const deplacement = { points: [], vitesse: 1.6, salle: null };
let parleFin = 0, levres = null; // fin de la parole demandée pendant la marche, et sa piste labiale
let ici = { s: 0, salle: null };

function allerA(id, { instantane = false } = {}) {
  const p = plan?.salles.find((x) => x.id === id);
  if (!p || !renard) return;
  if (ici.salle === id && !deplacement.points.length && !instantane) { void arrivee(id); return; } // il y est déjà
  const pos = renard.position.clone().setY(0);
  const points = [];
  if (ici.salle) points.push(plan.chemin.point(ici.s));
  points.push(...plan.chemin.entre(ici.s, p.s).slice(ici.salle ? 1 : 0), p.porte.clone());
  if (instantane) {
    renard.position.copy(p.porte);
    renard.rotation.y = LACET;
    ici = { s: p.s, salle: id };
    deplacement.points = [];
    pilote.enchainer(['Wave_One_Hand']);
    return;
  }
  let long = 0, prec = pos;
  for (const q of points) { long += q.distanceTo(prec); prec = q; }
  const court = long > 14;
  deplacement.vitesse = court ? Math.max(4, long / 3.5) : Math.max(1.6, long / 3.5);
  deplacement.points = points;
  deplacement.salle = id;
  ici = { s: p.s, salle: id };
  suivre = true;
  if (long < 0.1) { void arrivee(id); return; }
  pilote.jouer(court ? 'Running' : 'Walking');
}

function majRenard(dt) {
  if (!deplacement.points.length) return;
  let reste = deplacement.vitesse * dt;
  while (reste > 0 && deplacement.points.length) {
    const cible = deplacement.points[0];
    const d = cible.clone().sub(renard.position).setY(0);
    const l = d.length();
    if (l > 0.01) {
      const voulu = Math.atan2(d.x, d.z);
      let ecart = voulu - renard.rotation.y;
      ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart));
      renard.rotation.y += ecart * Math.min(1, dt * 10);
    }
    if (l <= reste) { renard.position.x = cible.x; renard.position.z = cible.z; deplacement.points.shift(); reste -= l; } else { renard.position.addScaledVector(d, reste / l); reste = 0; }
  }
  renard.position.y = hauteurSol(renard.position);
  if (!deplacement.points.length) void arrivee(deplacement.salle);
}

async function arrivee(id) {
  const b = batiments.get(id);
  const s = salles.find((x) => x.id === id);
  envoyer('arrivee', { id });
  b?.objet?.jouer('Ouverture');
  // il se tourne vers l'enfant
  const depart = renard.rotation.y;
  const fin = LACET + Math.round((depart - LACET) / (Math.PI * 2)) * Math.PI * 2;
  effets.push(((t) => (dt) => { t += dt; renard.rotation.y = THREE.MathUtils.lerp(depart, fin, Math.min(1, t / 0.4)); return t < 0.4; })(0));
  const gestes = ['Wave_One_Hand', ...(s?.finie ? ['Victory_Cheer'] : [])];
  if (parleFin - temps > 0.3) pilote.parler(parleFin - temps, gestes, false, levres);
  else pilote.enchainer(gestes);
  parleFin = 0;
  if (s?.finie) feter(id);
  for (const e of eleves) if (e.ami && e.ami.groupe.position.distanceTo(renard.position) < 7) e.ami.jouer(s?.finie ? 'Bravo' : 'Coucou');
}

function feter(id) {
  const b = batiments.get(id);
  if (!b) return;
  b.objet?.jouer('Fete');
  effets.push(confettis(monde, b.place.centre.clone().setY(4.5)));
}

// ---------- élèves qui se promènent, s'assoient sur les bancs et saluent
const eleves = [];
async function creerEleves() {
  const liste = await Promise.all(ELEVES.map(async (nom, i) => {
    let ami = presents.has(nom) ? await compagnons.modele(nom) : null;
    if (ami) echelleFixe(ami.groupe, ECHELLE_ELEVE);
    if (!ami) {
      replis.add(nom);
      const [genre, repli] = ELEVES_REPLI[i];
      ami = await compagnons[genre](repli, { taille: genre === 'animal' ? 0.75 : 0.7 });
    }
    return ami;
  }));
  liste.forEach((ami, i) => {
    if (!ami) return;
    ami.groupe.add(ombreDouce(0.9, 0.7));
    eleves.push({ ami, s: 0, cible: 0, attente: 1 + i, decal: ((i % 3) - 1) * 0.45, mode: 'pause', banc: null, k: 0, marche: ami.anims.includes('Marche'), phase: i });
  });
  placerEleves();
}

function placerEleves() {
  if (!plan) return;
  eleves.forEach((e, i) => {
    e.s = (plan.chemin.longueur * (i + 0.5)) / eleves.length;
    e.cible = e.s;
    e.mode = 'pause';
    e.banc = null;
    poserSurChemin(e);
  });
}

function poserSurChemin(e) {
  const p = plan.chemin.point(e.s);
  const devant = plan.chemin.point(e.s + (e.cible >= e.s ? 0.3 : -0.3)).sub(p);
  const cote = new THREE.Vector3(-devant.z, 0, devant.x).normalize();
  if (devant.lengthSq() > 1e-6) e.ami.groupe.rotation.y = Math.atan2(devant.x, devant.z);
  const saut = e.mode === 'marche' && !e.marche ? Math.abs(Math.sin(temps * 9 + e.phase)) * 0.12 : 0;
  e.ami.groupe.position.copy(p).addScaledVector(cote, e.decal);
  e.ami.groupe.position.y = saut + hauteurSol(e.ami.groupe.position);
  e.ami.groupe.rotation.z = e.mode === 'marche' && !e.marche ? Math.sin(temps * 9 + e.phase) * 0.08 : 0;
}

function majEleves(dt) {
  if (!plan) return;
  for (const e of eleves) {
    if (e.mode === 'marche') {
      const pas = 0.95 * dt;
      e.s += Math.sign(e.cible - e.s) * Math.min(pas, Math.abs(e.cible - e.s));
      poserSurChemin(e);
      if (Math.abs(e.cible - e.s) < 0.01) {
        if (e.banc) { e.mode = 'assis'; e.k = 0; e.attente = 6 + Math.random() * 6; e.ami.jouer('Assis'); } else { e.mode = 'pause'; e.attente = 2 + Math.random() * 4; e.ami.jouer(choisirGeste(e)); }
      }
    } else if (e.mode === 'assis') {
      // il quitte le chemin pour s'asseoir sur le banc, puis revient
      e.k = Math.min(1, e.k + dt * 1.5);
      e.attente -= dt;
      const depart = plan.chemin.point(e.s);
      e.ami.groupe.position.lerpVectors(depart, e.banc.pos, Math.min(e.k, Math.max(0, e.attente)));
      e.ami.groupe.position.y = e.marche ? 0 : 0.42 * Math.min(e.k, Math.max(0, e.attente));
      e.ami.groupe.rotation.y = 0;
      if (e.attente <= -1) { e.banc.pris = false; e.banc = null; e.mode = 'pause'; e.attente = 0.5; e.ami.jouer('Repos'); }
    } else {
      e.attente -= dt;
      if (e.attente <= 0) {
        const libres = plan.bancs.filter((b) => !b.pris);
        if (libres.length && Math.random() < 0.3) {
          e.banc = libres[Math.floor(Math.random() * libres.length)];
          e.banc.pris = true;
          e.cible = e.banc.s;
        } else {
          e.cible = THREE.MathUtils.clamp(e.s + (Math.random() - 0.5) * 16, 0, plan.chemin.longueur);
        }
        e.mode = 'marche';
        e.ami.jouer(e.marche ? 'Marche' : 'Repos');
      }
    }
  }
}

function choisirGeste(e) {
  if (renard && e.ami.groupe.position.distanceTo(renard.position) < 4) return 'Coucou';
  const gestes = e.ami.anims.includes('Saute') ? ['Repos', 'Saute', 'Leve-la-main', 'Coucou', 'Bravo'] : ['Repos', 'Saut', 'Danse', 'Coucou'];
  return gestes[Math.floor(Math.random() * gestes.length)];
}

// ---------- caméra isométrique : glisser pour se déplacer, pincer pour zoomer, toucher une salle
const cible = new THREE.Vector3();
const cibleVoulue = new THREE.Vector3();
let zoom = 1, suivre = false;
let zoomEnsemble = 0.7, ensemble = true; // la vue où toutes les classes tiennent à l'écran, et si on y est
const ZOOM_MAX = 2.6, HAUT_PRIS = 92; // pixels cachés en haut par l'en-tête de l'application
const zoomPres = () => Math.max(1.8, zoomEnsemble * 1.5);
const droite = new THREE.Vector3(Math.cos(LACET), 0, -Math.sin(LACET));
const loin = new THREE.Vector3(-Math.sin(LACET), 0, -Math.cos(LACET)); // vers le haut de l'écran
const visee = new THREE.Vector3(Math.sin(LACET) * Math.cos(HAUSSE), Math.sin(HAUSSE), Math.cos(LACET) * Math.cos(HAUSSE));

function cadrer() {
  const w = innerWidth, h = Math.max(innerHeight, 1);
  renderer.setSize(w, h, false);
  const court = 10; // demi-largeur du petit côté de l'écran, en mètres, au zoom 1
  const [lx, ly] = w < h ? [court, (court * h) / w] : [(court * w) / h, court];
  Object.assign(camera, { left: -lx, right: lx, top: ly, bottom: -ly });
  camera.updateProjectionMatrix();
  if (plan) { calculerEnsemble(); if (ensemble) voirEnsemble(); }
}

/** Le zoom et le centre qui montrent toutes les classes et leurs panneaux, sous l'en-tête. */
const centreEnsemble = new THREE.Vector3();
function calculerEnsemble() {
  const versHaut = new THREE.Vector3(-Math.sin(LACET) * Math.sin(HAUSSE), Math.cos(HAUSSE), -Math.cos(LACET) * Math.sin(HAUSSE));
  let g = Infinity, d = -Infinity, b = Infinity, h = -Infinity;
  const voir = (x, y, z) => {
    const p = new THREE.Vector3(x, y, z), u = p.dot(droite), v = p.dot(versHaut);
    g = Math.min(g, u); d = Math.max(d, u); b = Math.min(b, v); h = Math.max(h, v);
  };
  for (const s of plan.salles) for (const c of [-4, 4]) { voir(s.centre.x + c, 5.4, s.centre.z); voir(s.centre.x + c, 0, s.centre.z + 6); }
  const part = 1 - (HAUT_PRIS + 8) / Math.max(innerHeight, 200); // hauteur vraiment libre
  zoomEnsemble = Math.min((camera.right - camera.left) / (d - g), ((camera.top - camera.bottom) * part) / (h - b));
  // le milieu des classes, un peu sous le milieu de l'écran (l'en-tête est en haut), ramené au sol
  const v = (b + h) / 2 + ((camera.top - camera.bottom) * (1 - part)) / 2 / zoomEnsemble;
  centreEnsemble.copy(droite).multiplyScalar((g + d) / 2).addScaledVector(loin, v / Math.sin(HAUSSE));
}

/** Toutes les classes à l'écran. */
function voirEnsemble() {
  ensemble = true;
  suivre = false;
  zoom = zoomEnsemble;
  cibleVoulue.copy(centreEnsemble);
}
/** La caméra s'approche. */
function approcher(z = zoomPres()) {
  ensemble = false;
  zoom = z;
}
const hauteurVue = () => (camera.top - camera.bottom) / zoom;

function borner(v) {
  if (!plan) return v;
  // on garde toujours l'école à l'écran (pas de grand vide autour de l'île)
  v.x = THREE.MathUtils.clamp(v.x, -plan.BORD * C, plan.BORD * C);
  v.z = THREE.MathUtils.clamp(v.z, plan.zMin * C + 4, plan.zMax * C);
  return v;
}

/** Centre la vue sur un point du sol ; `haut` : part de l'écran au-dessus du centre où le point doit apparaître. */
function viser(p, haut = 0) {
  cibleVoulue.copy(p).addScaledVector(loin, -(hauteurVue() * haut) / Math.sin(HAUSSE));
  borner(cibleVoulue.setY(0));
}

function majCamera(dt) {
  // en portrait : le panneau de la classe reste sous l'en-tête, et Renardeau au-dessus de la feuille ou du bandeau
  if (suivre && renard && deplacement.points.length) viser(renard.position, innerWidth < innerHeight ? -0.05 : 0.06);
  cible.lerp(cibleVoulue, 1 - Math.exp(-dt * 4));
  camera.zoom += (zoom - camera.zoom) * (1 - Math.exp(-dt * 8));
  camera.updateProjectionMatrix();
  camera.position.copy(cible).addScaledVector(visee, 60);
  camera.lookAt(cible);
  soleil.position.copy(cible).add(new THREE.Vector3(10, 22, 14));
  soleil.target.position.copy(cible);
  // panneaux : taille presque constante à l'écran, lisibles à tous les zooms
  const k = THREE.MathUtils.clamp(1.2 / camera.zoom, 0.75, 1.36);
  vueLoin = camera.zoom < (zoomEnsemble + zoomPres()) / 2;
  for (const b of batiments.values()) if (b.panneau.userData.loin !== vueLoin) b.panneau.userData.dessiner();
  const presentee = suivre && !ensemble ? batiments.get(ici.salle)?.place.centre : null;
  for (const b of batiments.values()) {
    b.panneau.scale.set(5.4 * k, 2.7 * k, 1);
    b.panneau.visible = !presentee || !devant(b.place.centre, presentee);
  }
}

/** La classe `a` est juste devant la classe `b` : son panneau cacherait Renardeau à la porte de `b`. */
const devant = (a, b) => a.z - b.z > 1 && a.z - b.z < ECART * C * 1.5 && Math.abs(a.x - b.x) < PAS * C * 0.6;

/** Tout dézoomé : la vue d'ensemble se recentre, les classes ne sortent jamais de l'écran. */
function retourEnsemble() { if (zoom < zoomEnsemble * 1.08) voirEnsemble(); }

function gestes() {
  const doigts = new Map();
  let pince = 0, zoomDepart = zoom, appui = null;
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    appui = doigts.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now(), bouge: false } : null;
    if (doigts.size === 2) { const [a, b] = [...doigts.values()]; pince = Math.hypot(a.x - b.x, a.y - b.y); zoomDepart = zoom; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const d = doigts.get(e.pointerId);
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    if (doigts.size === 2) {
      const [a, b] = [...doigts.values()];
      zoom = THREE.MathUtils.clamp((zoomDepart * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(pince, 1), zoomEnsemble, ZOOM_MAX);
      ensemble = false;
      return;
    }
    if (appui && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 10) appui.bouge = true;
    if (appui?.bouge) {
      suivre = ensemble = false;
      const parPixel = hauteurVue() / Math.max(innerHeight, 1);
      cibleVoulue.addScaledVector(droite, -dx * parPixel).addScaledVector(loin, (dy * parPixel) / Math.sin(HAUSSE));
      borner(cibleVoulue);
      cible.copy(cibleVoulue);
    }
  });
  const lacher = (e) => {
    doigts.delete(e.pointerId);
    if (appui && !appui.bouge && performance.now() - appui.t < 600 && e.type === 'pointerup') toucher(e.clientX, e.clientY);
    appui = null;
    retourEnsemble();
  };
  canvas.addEventListener('pointerup', lacher);
  canvas.addEventListener('pointercancel', lacher);
  canvas.addEventListener('wheel', (e) => { zoom = THREE.MathUtils.clamp(zoom * (e.deltaY < 0 ? 1.1 : 0.9), zoomEnsemble, ZOOM_MAX); ensemble = false; retourEnsemble(); }, { passive: true });
}

const rayon = new THREE.Raycaster();
function toucher(x, y) {
  if (!monde) return;
  rayon.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
  const touche = rayon.intersectObjects(monde.children, false).find((i) => i.object.userData.salle);
  if (!touche) return;
  const id = touche.object.userData.salle;
  envoyer('salle', { id });
  choisir(id);
}

function choisir(id) {
  const p = plan?.salles.find((x) => x.id === id);
  if (!p) return;
  approcher();
  viser(p.centre, innerWidth < innerHeight ? 0.07 : 0.08); // la feuille de la salle s'ouvre en bas de l'écran
  allerA(id);
}

/** Reconstruit le village (nouvelle classe, écran tourné) ; Renardeau reste devant la même salle. */
function refaire() {
  batiments.clear();
  construire();
  placerEleves();
  calculerEnsemble();
  if (ensemble) voirEnsemble();
  if (!renard || premiere) return;
  if (plan.salles.some((s) => s.id === ici.salle)) allerA(ici.salle, { instantane: true });
  else ici = { s: 0, salle: null };
}

// ---------- commandes de l'application
const enAttente = [];
const differer = (fn) => (...a) => { if (!pilote) enAttente.push(() => fn(...a)); else fn(...a); };
let premiere = true;
window.carte = {
  /** Données des salles (dans l'ordre du chemin) : id, titre, couleur, modele, embleme, faites, total, etoiles,
   *  etoilesMax, note (texte ou null), niveau, niveaux, jeuxOuverts, jeuxTotal, finie. */
  maj: differer((liste) => {
    if (!Array.isArray(liste)) return;
    const avant = new Map(salles.map((s) => [s.id, s]));
    const memes = liste.length === salles.length && liste.every((s, i) => s.id === salles[i].id && s.modele === salles[i].modele);
    salles = liste;
    if (!memes) {
      refaire();
      if (premiere) {
        // à l'ouverture : la classe en cours, Renardeau devant sa porte qui fait coucou
        const enCours = salles.find((s) => !s.finie) || salles[salles.length - 1];
        if (enCours) allerA(enCours.id, { instantane: true });
        voirEnsemble();
        cible.copy(cibleVoulue);
        camera.zoom = zoom;
        premiere = false;
      }
      return;
    }
    for (const s of salles) {
      const b = batiments.get(s.id);
      if (!b) continue;
      b.s = s;
      b.panneau.userData.dessiner(s);
      if (s.finie && avant.get(s.id) && !avant.get(s.id).finie) feter(s.id);
    }
  }),
  /** Position à l'écran (pixels) du milieu d'une salle, ou null (pour les tests). */
  ou(id) {
    const b = batiments.get(id);
    if (!b) return null;
    const p = b.place.centre.clone().setY(1.5).project(camera);
    return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight };
  },
  /** Renardeau marche jusqu'à la salle et la présente. */
  choisir: differer((id) => choisir(id)),
  /** Renardeau parle pendant `secondes` (dès qu'il est arrivé), puis fait coucou. Ses lèvres suivent `bouche`, la
   *  piste labiale de l'enregistrement commencé à l'instant `debut` (Date.now()). */
  parler: differer((secondes, { bouche = null, debut = null } = {}) => {
    const s = Math.max(0, Number(secondes) || 0);
    levres = { piste: bouche, debut };
    if (deplacement.points.length) parleFin = temps + s;
    else pilote.parler(s, ['Wave_One_Hand', ...(salles.find((x) => x.id === ici.salle)?.finie ? ['Victory_Cheer'] : [])], true, levres);
  }),
  /** Le geste par lequel il montre ce dont il parle ; null : aucun. */
  presenter: differer((geste) => pilote.presenter(geste)),
  /** Gros plan sur Renardeau. */
  gros: differer(() => { approcher(3.6); viser(renard.position.clone().setY(0), -0.12); }),
  /** Toutes les classes à l'écran. */
  ensemble: differer(() => voirEnsemble()),
};

// ---------- démarrage
function preparerScene() {
  renderer = creerRendu($('#scene'), { exposition: 1.1 });
  scene = new THREE.Scene();
  scene.background = textureCanvas(4, 256, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 256);
    d.addColorStop(0, '#9fd8ff');
    d.addColorStop(0.6, '#d8f0ff');
    d.addColorStop(1, '#fff4e2');
    g.fillStyle = d;
    g.fillRect(0, 0, 4, 256);
  });
  camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 200);
  camera.zoom = zoom;
  scene.add(new THREE.HemisphereLight('#ffffff', '#b7d99a', 1.5));
  soleil = new THREE.DirectionalLight('#fff1d6', 2.3);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  soleil.shadow.radius = 4;
  soleil.shadow.bias = -0.0006;
  Object.assign(soleil.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 80 });
  scene.add(soleil, soleil.target);
  cadrer();
  addEventListener('resize', () => {
    cadrer();
    if (plan && plan.par !== parRangee()) refaire(); // l'écran a tourné : le village se range autrement
  });
  compagnons = creerCompagnons({ THREE, scene, charger, normaliser, touchable: () => {} });
}

const VITE = new URLSearchParams(location.search).has('vite') ? 4 : 1; // tests : temps accéléré

function image(dt) {
  dt *= VITE;
  temps += dt;
  pilote.maj(dt);
  compagnons.maj(dt);
  for (const m of melangeurs) m.update(dt);
  for (const o of animes) o.userData.maj(temps, dt);
  for (const b of batiments.values()) b.objet?.maj(temps, dt);
  for (let i = effets.length - 1; i >= 0; i--) if (!effets[i](dt)) effets.splice(i, 1);
  for (const n of plan?.nuages || []) { n.position.x += n.userData.vitesse * dt; if (n.position.x > 26) n.position.x = -26; }
  majRenard(dt);
  majEleves(dt);
  majCamera(dt);
  renderer.render(scene, camera);
}

async function demarrer() {
  try {
    preparerScene();
    await Promise.race([document.fonts?.load('800 40px Baloo2'), new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {});
    const [gltf] = await Promise.all([charger('/3d/renardeau.glb'), chargerModeles()]);
    renard = normaliser(gltf.scene, HAUTEUR_RENARD);
    renard.add(ombreDouce(1.2, 0.9));
    scene.add(renard);
    pilote = piloteRenardeau(gltf);
    const regler = await poserBouche(gltf.scene); // la bouche mobile ; sans elle, la carte marche comme avant
    if (regler) pilote.levres = animerBouche(regler);
    pilote.lancer('Idle_11', true);
    await creerEleves();
    gestes();
    boucleImages(renderer, image, 0.05, qualiteAuto(renderer, soleil));
    while (enAttente.length) enAttente.shift()();
    envoyer('pret', { modeles: [...gabarits.keys(), ...[...presents].filter((n) => !replis.has(n) && !gabarits.has(n))], replis: [...replis] });
  } catch (e) {
    envoyer('erreur', { message: String((e && e.stack) || e) });
  }
}

void demarrer();
