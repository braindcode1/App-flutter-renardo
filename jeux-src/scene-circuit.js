// Scène « circuit des jeux » : la carte isométrique où Renardeau (modèle officiel assets/3d/renardeau.glb, jamais
// modifié) conduit son kart jusqu'au stand de chaque jeu. Chargée une fois dans une WebView persistante, pilotée par
// l'application Flutter (lib/ecrans/jeux.dart).
//
// Commandes (Flutter → page, par runJavaScript) : window.circuit.donnees(d), .choisir(id), .passer(), .fermer(),
// .son(actif), .centrer(id).
//   d = { iles: [{ id, nom }], stands: [{ id, titre, ile, couleur, ouvert, etoiles, record, animation, affiche, pose }],
//         modeles: ['kart-renardeau', …] (modèles présents dans assets/3d/circuit/), son: bool, dernier: id | null }
// Messages (page → Flutter, canal « Renardeau ») : pret, carte { stands, modeles }, stand { id, ouvert },
// fiche { id } (fin de la séquence de présentation, ou séquence passée d'un toucher), debloque { id }, erreur { message }.
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { envoyer, charger, normaliser, animateur, vieRenardeau, veiller, tempsLisse, qualiteAuto } from './commun.js';
import { planifier, surChemin, animationDuStand, COTE } from './circuit-plan.js';
import { FABRIQUES, SOLS, CHARTE, ruban, bordure, etiquette, etoilesGagnees, afficheRepli, texEclat, guirlande, nuage, cadenas, mat, toile } from './circuit-decor.js';
import { sons, debloquer, regler } from './circuit-sons.js';

const $ = (s) => document.querySelector(s);
const RENARD_H = 1.45;
const REPOS = 'Idle_11';
const DIR = new THREE.Vector3(0.42, 1.25, 1).normalize(); // direction de la caméra (vue isométrique)
const AZIMUT = Math.atan2(DIR.x, DIR.z);
const ELEVATION = Math.asin(DIR.y);
const ZOOM = { min: 0.7, max: 2.4 };
const HF = { duree: 2.6 }; // séquence de présentation (« hyperframe »), en secondes

/** Taille des modèles attendus : emprise au sol (e) ou hauteur (h), en mètres. */
const TAILLES = {
  'piste-droite': { e: COTE }, 'piste-virage': { e: COTE }, 'piste-montee': { e: COTE }, 'piste-pont': { e: COTE }, 'piste-tunnel': { e: COTE },
  'ligne-depart': { e: COTE }, 'ligne-arrivee': { e: COTE }, 'bordure-rouge-blanche': { e: COTE },
  'plaque-turbo': { e: 2.4 }, 'boite-surprise': { h: 0.9 }, 'piece-etoile': { h: 0.8 }, 'ballon-geant': { h: 4.4 }, tribune: { e: 6 },
  'drapeau-controle': { h: 2.6 }, cones: { h: 0.75 }, 'pneus-empiles': { h: 0.9 }, 'panneau-fleche': { h: 1.7 },
  'stand-jeu': { e: 3.6 }, 'medaille-or': { h: 0.8 }, 'medaille-argent': { h: 0.8 }, 'medaille-bronze': { h: 0.8 }, coupe: { h: 2.0 },
  'kart-renardeau': { e: 2.3 },
};
const tailleIle = { e: 6.5 };
/** Médaille selon les étoiles gagnées. */
const MEDAILLES = [null, 'medaille-bronze', 'medaille-argent', 'medaille-or'];

let renderer, scene, camera, lumiere;
const vue = { cible: new THREE.Vector3(), zoom: 1, largeur: 22 };
let renard = null; // { groupe, jouer, mixer, noms }
let kart = null; // { objet, siege, anim, roues }
let carte = null; // groupe de tout ce qui dépend des données
let plan = null;
let donnees = null;
const stands = new Map(); // id → { d, groupe, affiche, anim, … }
const modeles = new Map(); // nom → gltf chargé
let disponibles = new Set();
const anims = []; // mixers et animations du décor à mettre à jour
const animes = []; // objets animés en code : (t, dt) => void
const pistes = []; // pièces-étoiles, turbos et boîtes sur la piste : { s, type, objet, … }
let temps = 0;
let sKart = 0;
let trajet = null; // { de, a, t, duree, id }
let sequence = null; // séquence de présentation en cours ou finie (affiche visible)
let audioPret = false;
const enAttente = [];

// ---------------------------------------------------------------- modèles (GLB avec repli dessiné en code)

async function chargerModeles(noms) {
  await Promise.all(noms.filter((n) => !modeles.has(n)).map(async (n) => {
    try {
      modeles.set(n, await charger(`/3d/circuit/${n}.glb`));
    } catch (e) {
      console.warn(`modèle ${n} non chargé`, e);
    }
  }));
}

/**
 * Une copie du modèle `nom` à sa taille : le GLB s'il est là, sinon le repli dessiné en code. Renvoie
 * { objet, anim (animateur ou null), glb }. `null` si ni l'un ni l'autre n'existe (pièce de piste : ruban en code).
 */
function instance(nom) {
  const gltf = modeles.get(nom);
  const taille = TAILLES[nom] || (nom.startsWith('ile-') ? tailleIle : { h: 1 });
  if (gltf) {
    const copie = cloner(gltf.scene);
    const objet = normaliser(copie, taille.e ?? taille.h, taille.e !== undefined);
    const anim = gltf.animations.length ? animateur(copie, gltf.animations) : null;
    if (anim) anims.push(anim.mixer);
    return { objet, anim, glb: true };
  }
  const f = FABRIQUES[nom];
  if (!f) return null;
  const objet = f();
  objet.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { objet, anim: null, glb: false };
}

const poser = (objet, x, y, z, ry = 0) => { objet.position.set(x, y, z); objet.rotation.y = ry; carte.add(objet); return objet; };

// ---------------------------------------------------------------- caméra et gestes

function cadrer() {
  const w = innerWidth, h = Math.max(innerHeight, 1);
  renderer.setSize(w, h, false);
  vue.largeur = w < h ? 21 : 34;
  const demi = vue.largeur / 2 / vue.zoom;
  Object.assign(camera, { left: -demi, right: demi, top: demi * (h / w), bottom: -demi * (h / w) });
  camera.updateProjectionMatrix();
  camera.position.copy(vue.cible).addScaledVector(DIR, 80);
  camera.lookAt(vue.cible);
  lumiere.position.copy(vue.cible).add(new THREE.Vector3(-8, 22, 12));
  lumiere.target.position.copy(vue.cible);
  if (sequence) cadrerSequence();
}

function borner() {
  if (!plan) return;
  const b = plan.bornes;
  vue.cible.x = THREE.MathUtils.clamp(vue.cible.x, b.minX + 4, b.maxX - 4);
  vue.cible.z = THREE.MathUtils.clamp(vue.cible.z, b.minZ, b.maxZ);
  vue.zoom = THREE.MathUtils.clamp(vue.zoom, ZOOM.min, ZOOM.max);
}

const droite = new THREE.Vector3(Math.cos(AZIMUT), 0, -Math.sin(AZIMUT));
const avant = new THREE.Vector3(-Math.sin(AZIMUT), 0, -Math.cos(AZIMUT));
function deplacer(dx, dy) {
  const parPixel = (camera.right - camera.left) / innerWidth;
  vue.cible.addScaledVector(droite, -dx * parPixel).addScaledVector(avant, (dy * parPixel) / Math.sin(ELEVATION));
  borner();
  cadrer();
}

const pointeurs = new Map();
let geste = null; // { x, y, t, bouge, ecart }
function gestes() {
  const c = renderer.domElement;
  c.addEventListener('pointerdown', (e) => {
    if (debloquer()) premierToucher();
    pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointeurs.size === 1) geste = { x: e.clientX, y: e.clientY, t: performance.now(), bouge: 0 };
    if (pointeurs.size === 2) { geste = null; vue.pinch = { ecart: ecartPointeurs(), zoom: vue.zoom }; }
  });
  c.addEventListener('pointermove', (e) => {
    const p = pointeurs.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pointeurs.size === 2 && vue.pinch) {
      vue.zoom = vue.pinch.zoom * (ecartPointeurs() / Math.max(vue.pinch.ecart, 1));
      borner();
      cadrer();
    } else if (geste && !sequence && !trajet) {
      geste.bouge += Math.abs(dx) + Math.abs(dy);
      if (geste.bouge > 8) deplacer(dx, dy);
    }
  });
  const fin = (e) => {
    pointeurs.delete(e.pointerId);
    if (pointeurs.size < 2) vue.pinch = null;
    if (geste && geste.bouge <= 8 && performance.now() - geste.t < 600) toucher(e.clientX, e.clientY);
    geste = null;
  };
  c.addEventListener('pointerup', fin);
  c.addEventListener('pointercancel', (e) => { pointeurs.delete(e.pointerId); geste = null; });
  c.addEventListener('wheel', (e) => { vue.zoom *= e.deltaY < 0 ? 1.1 : 0.9; borner(); cadrer(); }, { passive: true });
}
const ecartPointeurs = () => { const [a, b] = [...pointeurs.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

const rayon = new THREE.Raycaster();
function toucher(x, y) {
  if (trajet || sequence?.enCours) { commandes.passer(); return; }
  if (sequence) return; // affiche ouverte : l'application montre la fiche
  rayon.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
  const cibles = [...stands.values()].map((s) => s.zone);
  const touche = rayon.intersectObjects(cibles, false)[0];
  if (touche) commandes.choisir(touche.object.userData.id);
}

// ---------------------------------------------------------------- Renardeau et son kart

async function chargerRenard() {
  const gltf = await charger('/3d/renardeau.glb');
  const groupe = normaliser(gltf.scene, RENARD_H);
  const vie = vieRenardeau(gltf.scene);
  const anim = animateur(gltf.scene, gltf.animations, REPOS, 0.25);
  const { mixer, jouer, actions } = anim;
  if (!actions[REPOS]) throw new Error('animation Idle_11 absente');
  renard = { groupe, mixer, jouer, noms: Object.keys(actions), etat: 'kart', maj(dt) { vie.avant(); mixer.update(dt); vie.apres(dt, anim.courante); } };
  scene.add(groupe);
}

function construireKart() {
  const k = instance('kart-renardeau');
  kart = { objet: k.objet, anim: k.anim, siege: k.objet.getObjectByName('Siege'), roues: k.objet.userData.roues || [] };
  scene.add(kart.objet);
}

/** Place le kart sur la piste (abscisse s) et Renardeau sur son siège (ou en course à côté s'il n'y a pas de siège). */
function placerKart(s, sens = 1) {
  const p = surChemin(plan.chemin, s);
  const cap = Math.atan2(p.dx * sens, p.dz * sens);
  kart.objet.position.set(p.x, p.y, p.z);
  kart.objet.rotation.y = cap;
  if (renard.etat !== 'kart') return;
  if (kart.siege) {
    kart.objet.updateMatrixWorld(true);
    const v = kart.siege.getWorldPosition(new THREE.Vector3());
    renard.groupe.position.set(v.x, v.y - 0.55, v.z);
  } else {
    renard.groupe.position.set(p.x - p.dz * 1.6, p.y, p.z + p.dx * 1.6);
  }
  renard.groupe.rotation.y = cap;
}

function rouler(dt) {
  if (!trajet) return;
  trajet.t = Math.min(trajet.duree, trajet.t + dt);
  const k = trajet.t / trajet.duree;
  const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  const avantS = sKart;
  sKart = trajet.de + (trajet.a - trajet.de) * e;
  const sens = Math.sign(trajet.a - trajet.de) || 1;
  placerKart(sKart, sens);
  const vitesse = Math.abs(sKart - avantS) / Math.max(dt, 1e-3);
  for (const r of kart.roues) r.rotation.x += vitesse * dt * 3;
  sons.moteur(vitesse);
  croiser(avantS, sKart);
  const p = kart.objet.position;
  vue.cible.lerp(new THREE.Vector3(p.x, 0, p.z), Math.min(1, dt * 5));
  borner();
  cadrer();
  if (trajet.t >= trajet.duree) {
    const id = trajet.id;
    trajet = null;
    sons.moteur(0);
    kart.anim?.jouer('Repos');
    lancerSequence(id);
  }
}

/** Le kart passe sur une pièce, un turbo ou une boîte surprise entre les abscisses a et b. */
function croiser(a, b) {
  const [min, max] = a < b ? [a, b] : [b, a];
  for (const p of pistes) {
    if (p.s < min || p.s > max || p.cache > temps) continue;
    if (p.type === 'piece') { sons.piece(); p.objet.visible = false; p.cache = temps + 6; }
    if (p.type === 'turbo') { sons.turbo(); kart.anim?.jouer('Turbo'); p.cache = temps + 1; }
    if (p.type === 'boite') { sons.piece(); p.anim?.jouer('Ouverture'); p.pop = temps; p.cache = temps + 4; }
    if (p.type === 'colline') { kart.anim?.jouer('Saut'); p.cache = temps + 1; }
  }
}

// ---------------------------------------------------------------- construction de la carte

const texRenardeau = new Map();
function imageRenardeau(pose, rappel) {
  if (!texRenardeau.has(pose)) {
    const img = new Image();
    img.src = /^[a-z-]+$/.test(pose) ? `/renardeau/renardeau-${pose}.webp` : '';
    texRenardeau.set(pose, { img, rappels: [] });
    img.onload = () => { for (const f of texRenardeau.get(pose).rappels) f(); };
  }
  const t = texRenardeau.get(pose);
  if (rappel && !t.img.complete) t.rappels.push(rappel);
  return t.img;
}

/** Texture de l'affiche d'un stand : l'affiche du jeu réduite (256 px) ou l'affiche de repli. */
function texAffiche(d, poser2) {
  const repli = () => poser2(afficheRepli(d, imageRenardeau(d.pose, repli), 256));
  repli();
  if (!d.affiche || !/^\/affiches\/affiche-[a-z0-9-]+\.webp$/.test(d.affiche)) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    c.getContext('2d').drawImage(img, 0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    poser2(t);
  };
  img.src = d.affiche;
}

function sol() {
  const eau = toile(256, 256, (ctx, l) => {
    ctx.fillStyle = '#69c3ee';
    ctx.fillRect(0, 0, l, l);
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const x = (i * 97) % l, y = (i * 53) % l;
      ctx.beginPath(); ctx.arc(x, y, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
  });
  eau.wrapS = eau.wrapT = THREE.RepeatWrapping;
  eau.repeat.set(30, 30);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: eau, roughness: 0.35 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = -0.85;
  m.receiveShadow = true;
  animes.push((t) => { eau.offset.set(t * 0.01, t * 0.006); });
  scene.add(m);
}

/** Sol d'une île : disques fusionnés (dessus, falaise, plage). */
function ile(zone) {
  const [haut, bord] = SOLS[zone.ile] || ['#c7e59b', '#8aa766'];
  for (const [rr, h, y, couleur] of [[1, 0.3, -0.15, haut], [1.04, 0.9, -0.6, bord], [1.14, 0.2, -0.86, '#f3e2b3']]) {
    const geos = zone.disques.map((d) => new THREE.CylinderGeometry(d.r * rr, d.r * rr, h, 28).translate(d.x, y, d.z));
    const m = new THREE.Mesh(mergeGeometries(geos), mat(couleur, { rugosite: 0.95 }));
    m.receiveShadow = true;
    carte.add(m);
  }
}

/** Points d'une case : bord d'entrée, points du chemin, bord de sortie. */
function pointsCase(c) {
  const bordY = (cote) => (c.type === 'montee' ? cote : c.type === 'descente' ? 1 - cote : 0) * 0.9;
  const pts = [{ x: c.x - (c.entree[0] * COTE) / 2, y: bordY(0), z: c.z - (c.entree[1] * COTE) / 2 }];
  for (let i = c.debut; i <= c.fin; i++) pts.push(plan.chemin[i]);
  pts.push({ x: c.x + (c.sortie[0] * COTE) / 2, y: bordY(1), z: c.z + (c.sortie[1] * COTE) / 2 });
  return pts.filter((p, i) => !i || Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z) > 0.05);
}

const PIECE_DE_PISTE = { depart: 'piste-droite', droite: 'piste-droite', arrivee: 'piste-droite', virage: 'piste-virage', montee: 'piste-montee', descente: 'piste-montee', pont: 'piste-pont', tunnel: 'piste-tunnel' };

function piste(c) {
  const glb = disponibles.has(PIECE_DE_PISTE[c.type]) && instance(PIECE_DE_PISTE[c.type]);
  if (glb) {
    const o = poser(glb.objet, c.x, 0, c.z, c.rot + (c.type === 'descente' ? Math.PI : 0));
    if (c.miroir) o.scale.x = -1;
    return;
  }
  const pts = pointsCase(c);
  carte.add(ruban(pts));
  if (c.type === 'virage') {
    const b = disponibles.has('bordure-rouge-blanche') && instance('bordure-rouge-blanche');
    if (b) poser(b.objet, c.x, 0, c.z, c.rot).scale.x = c.miroir ? -1 : 1;
    else carte.add(bordure(pts, 1), bordure(pts, -1));
  }
  if (c.type === 'pont') {
    carte.add(ruban(pts.map((p) => ({ ...p, y: -0.12 })), 3.6, 0, mat('#b98a4b')));
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const t = k / 2 - 0.5;
        const px = c.x + c.entree[0] * COTE * t * 0.9 - c.entree[1] * s * 1.75, pz = c.z + c.entree[1] * COTE * t * 0.9 + c.entree[0] * s * 1.75;
        poser(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8), mat('#8a5a33')), px, 0.3, pz);
      }
    }
  }
  if (c.type === 'montee' || c.type === 'descente') {
    const butte = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(SOLS[c.ile]?.[0] || '#a9d98a', { rugosite: 0.95 }));
    butte.scale.set(1, 0.38, 1);
    butte.position.set(c.x + (c.type === 'montee' ? c.sortie[0] : -c.entree[0]) * COTE / 2, -0.05, c.z + (c.type === 'montee' ? c.sortie[1] : -c.entree[1]) * COTE / 2);
    carte.add(butte);
  }
  if (c.type === 'tunnel') {
    const voute = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, COTE * 0.8, 20, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#9c8f7a', roughness: 0.95, side: THREE.DoubleSide }));
    voute.rotation.x = Math.PI / 2;
    voute.rotation.z = Math.PI / 2;
    const g = new THREE.Group();
    g.add(voute);
    const herbe = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#7cc46a', { rugosite: 1 }));
    herbe.scale.set(0.9, 0.35, 0.75);
    herbe.position.y = 1.9;
    g.add(herbe);
    poser(g, c.x, 0, c.z, c.rot);
  }
}

function standDe(d) {
  const st = instance('stand-jeu');
  const groupe = st.objet;
  const accent = new THREE.Color(d.couleur || CHARTE.orange);
  groupe.traverse((m) => {
    if (m.isMesh && m.material?.name === 'Accent') { m.material = m.material.clone(); m.material.color.copy(accent); }
  });
  // affiche : sur l'ancre « Affiche » du modèle, sinon au milieu du panneau
  groupe.updateMatrixWorld(true);
  const ancre = groupe.getObjectByName('Affiche');
  const pos = ancre ? groupe.worldToLocal(ancre.getWorldPosition(new THREE.Vector3())) : new THREE.Vector3(0, 2.0, -0.12);
  const panneau = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ toneMapped: false }));
  panneau.position.copy(pos).add(new THREE.Vector3(0, 0, 0.02));
  groupe.add(panneau);
  texAffiche(d, (t) => { panneau.material.map?.dispose(); panneau.material.map = t; panneau.material.needsUpdate = true; });
  const titre = etiquette(d.titre, d.couleur || CHARTE.orange);
  titre.position.set(0, 4.55, 0);
  groupe.add(titre);
  const zone = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5, 2.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  zone.position.y = 2.4;
  zone.userData.id = d.id;
  groupe.add(zone);
  return { d, groupe, panneau, zone, anim: st.anim, extras: new THREE.Group() };
}

/** Étoiles, médaille et cadenas d'un stand (refaits quand la progression change). */
function etatStand(s) {
  vivants = null;
  s.groupe.remove(s.extras);
  s.extras = new THREE.Group();
  s.groupe.add(s.extras);
  const { ouvert, etoiles } = s.d;
  s.panneau.material.color.set(ouvert ? '#ffffff' : '#8f96a3');
  if (ouvert) {
    const e = etoilesGagnees(etoiles || 0);
    e.position.set(0, 0.62, 1.55);
    s.extras.add(e);
    const nom = MEDAILLES[Math.min(3, etoiles || 0)];
    if (nom) {
      const m = instance(nom).objet;
      m.position.set(1.35, 0.3, 1.0);
      m.userData.tourne = 1.2;
      s.extras.add(m);
    }
  } else {
    const c = cadenas();
    c.position.set(0, 1.55, 0.25);
    s.extras.add(c);
    s.cadenas = c;
  }
}

function decor() {
  const cases = plan.cases;
  const depart = cases[0], arrivee = cases[cases.length - 1];
  // ligne de départ (feux), arrivée et coupe, tribune
  const ld = instance('ligne-depart');
  poser(ld.objet, depart.x, 0, depart.z, depart.rot + Math.PI / 2);
  feux = { objet: ld.objet, anim: ld.anim, lampes: ld.objet.userData.feux || [] };
  poser(instance('ligne-arrivee').objet, arrivee.x, 0, arrivee.z, arrivee.rot + Math.PI / 2);
  const coupe = poser(instance('coupe').objet, arrivee.x + arrivee.sortie[0] * 1.2, 0, arrivee.z - 3.4);
  animes.push((t) => { coupe.rotation.y = t * 0.6; });
  const trib = instance('tribune').objet;
  poser(trib, depart.x - 2.2, 0, depart.z - 5.6, AZIMUT * 0.4);
  plan.iles[0]?.disques.push({ x: depart.x - 2.2, z: depart.z - 5.4, r: 3.6 });
  const fanions = guirlande(3.8, 3.4);
  poser(fanions, depart.x + 1.9, 0, depart.z, Math.PI / 2);
  // repères et noms des îles, ballons, drapeaux de contrôle
  plan.iles.forEach((z, i) => {
    const cote = i % 2 ? -1 : 1;
    const x = cote * (COTE * 3.4), zz = z.centre.z + 1;
    z.disques.push({ x, z: zz, r: 4.3 }, { x: (x + cote * 10) / 2, z: zz, r: 2.6 });
    const repere = instance(`ile-${z.ile}`) || instance('ile-atelier');
    poser(repere.objet, x, 0, zz, AZIMUT * 0.5);
    const nom = (donnees.iles || []).find((il) => il.id === z.ile)?.nom;
    if (nom) poser(etiquette(nom, CHARTE.encre, 5), x, 6.2, zz);
    const ballon = instance('ballon-geant').objet;
    const bx = -cote * (COTE * 3.6), bz = zz - 3;
    poser(ballon, bx, 2, bz);
    const phase = i * 1.3;
    animes.push((t) => { ballon.position.y = 2.2 + Math.sin(t * 0.8 + phase) * 0.5; });
    const entree = cases[z.debut];
    if (i > 0 && entree) {
      poser(guirlande(3.8, 3.2), entree.x - entree.entree[0] * COTE * 0.45, 0, entree.z, Math.PI / 2);
      poser(instance('drapeau-controle').objet, entree.x - entree.entree[0] * 1.6, 0, entree.z + 1.85);
    }
  });
  // virages : pneus, cônes, panneaux ; piste : turbos, pièces-étoiles, boîtes surprises
  let n = 0;
  for (const c of cases) {
    if (c.type === 'virage') {
      const ox = c.x - (-c.entree[0] + c.sortie[0]) * 1.55, oz = c.z - (-c.entree[1] + c.sortie[1]) * 1.55;
      poser(instance(n % 2 ? 'cones' : 'pneus-empiles').objet, ox, 0, oz, n);
      if (n % 2 === 0) poser(instance('panneau-fleche').objet, ox + c.entree[0] * 1.2, 0, oz + c.entree[1] * 1.2, Math.atan2(-c.entree[0], -c.entree[1]) + Math.PI / 2);
      n++;
    }
    const s = plan.chemin[Math.round((c.debut + c.fin) / 2)].s;
    if (c.type === 'droite' && !c.liaison && c.i % 5 === 2) {
      poser(instance('plaque-turbo').objet, c.x, 0, c.z, c.rot);
      pistes.push({ s, type: 'turbo' });
    } else if (c.type === 'droite' && !c.liaison && c.i % 3 === 0) {
      for (const k of [-1, 0, 1]) {
        const p = instance('piece-etoile');
        const o = poser(p.objet, c.x + c.entree[0] * k * 1.1, 0.15, c.z + c.entree[1] * k * 1.1);
        const ph = k + c.i;
        animes.push((t) => { o.rotation.y = t * 2.4 + ph; o.position.y = 0.15 + Math.sin(t * 3 + ph) * 0.1; });
        pistes.push({ s: s + k * 1.1 * Math.sign(c.entree[0] || 1) * (c.entree[0] || 1), type: 'piece', objet: o, cache: 0 });
      }
    } else if (c.type === 'pont') {
      const b = instance('boite-surprise');
      const o = poser(b.objet, c.x, 1.3, c.z);
      const p = { s, type: 'boite', objet: o, anim: b.anim, pop: -9, cache: 0 };
      animes.push((t) => {
        o.rotation.y = t * 1.5;
        const k = (t - p.pop) / 0.5;
        o.scale.setScalar(k >= 0 && k < 1 ? 1 + Math.sin(k * Math.PI) * 0.6 : 1);
        o.position.y = 1.3 + Math.sin(t * 2 + c.i) * 0.15;
      });
      pistes.push(p);
    } else if (c.type === 'montee') {
      pistes.push({ s, type: 'colline' });
    }
  }
  // nuages
  const b = plan.bornes;
  for (let z = b.maxZ; z > b.minZ - 10; z -= 18) {
    const nu = nuage();
    const x0 = ((z * 7) % 30) - 15, v = 0.4 + ((-z * 3) % 5) / 10;
    poser(nu, x0, 9 + ((z * 13) % 3), z);
    nu.scale.setScalar(1.2 + ((-z) % 4) / 4);
    animes.push((t) => { nu.position.x = ((x0 + t * v + 40) % 80) - 40; });
  }
}

let feux = null;
function allumerFeux() {
  if (!feux) return;
  if (feux.anim) { feux.anim.jouer('Depart'); return; }
  const debut = temps;
  const lampes = feux.lampes;
  animes.push((t) => {
    const k = t - debut;
    if (k > 3) return;
    lampes.forEach((l, i) => {
      const vert = k >= 0.96;
      const allume = vert || k >= i * 0.32;
      l.material.color.set(vert ? '#2ecc71' : allume ? '#ff4b3a' : '#552222');
      l.material.emissive.set(vert ? '#2ecc71' : allume ? '#ff2a10' : '#000000');
      l.material.emissiveIntensity = allume ? 0.9 : 0;
    });
  });
}

function premierToucher() {
  audioPret = true;
  regler(donnees?.son ?? true);
  if (sKart < 1 && !trajet) { allumerFeux(); sons.depart(); }
}

function construire() {
  if (carte) {
    scene.remove(carte);
    carte.traverse((m) => { if (m.isMesh || m.isSprite) { m.geometry?.dispose(); } });
  }
  carte = new THREE.Group();
  vivants = null;
  scene.add(carte);
  stands.clear();
  animes.length = 0;
  pistes.length = 0;
  sol();
  plan = planifier(donnees.stands);
  for (const c of plan.cases) piste(c);
  decor();
  for (const z of plan.iles) ile(z);
  for (const p of plan.stands) {
    const s = standDe(p);
    poser(s.groupe, p.x, 0, p.z, AZIMUT);
    etatStand(s);
    stands.set(p.id, Object.assign(s, { plan: p }));
  }
  if (kart) scene.remove(kart.objet);
  construireKart();
  const dernier = plan.stands.find((p) => p.id === donnees.dernier);
  sKart = dernier ? dernier.s : 0.5;
  renard.etat = 'kart';
  scene.add(renard.groupe);
  renard.jouer(REPOS);
  placerKart(sKart);
  vue.cible.set(-3, 0, kart.objet.position.z - 17);
  borner();
  cadrer();
}

/** Mise à jour sans tout reconstruire : mêmes jeux dans le même ordre, seuls les états changent. */
function mettreAJour(d) {
  for (const nouveau of d.stands) {
    const s = stands.get(nouveau.id);
    const avant = s.d;
    s.d = { ...avant, ...nouveau };
    if (avant.ouvert === nouveau.ouvert && avant.etoiles === nouveau.etoiles) continue;
    etatStand(s);
    if (!avant.ouvert && nouveau.ouvert) {
      s.anim?.jouer('Debloque');
      eclater(s.groupe.position, 18);
      if (audioPret) sons.fanfare();
      envoyer('debloque', { id: nouveau.id });
    }
  }
}

// ---------------------------------------------------------------- éclats d'étoiles

const eclats = [];
let texE = null;
function eclater(position, n = 12, cible = scene, taille = 0.6) {
  texE ||= texEclat();
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texE, transparent: true, depthWrite: false }));
    s.position.copy(position).add(new THREE.Vector3(0, cible === scene ? 3 : 0, 0));
    const a = (i / n) * Math.PI * 2;
    s.userData = { v: new THREE.Vector3(Math.cos(a), Math.sin(a) * (cible === scene ? 0.3 : 1) + (cible === scene ? 1.2 : 0), cible === scene ? Math.sin(a) : 0).multiplyScalar(cible === scene ? 4 : taille * 1.8), vie: 0, taille };
    s.scale.setScalar(taille);
    cible.add(s);
    eclats.push(s);
  }
}
function majEclats(dt) {
  for (let i = eclats.length - 1; i >= 0; i--) {
    const s = eclats[i];
    s.userData.vie += dt;
    s.position.addScaledVector(s.userData.v, dt);
    s.userData.v.multiplyScalar(0.96);
    s.material.opacity = Math.max(0, 1 - s.userData.vie / 1.2);
    s.material.rotation += dt * 4;
    if (s.userData.vie > 1.2) { s.parent?.remove(s); s.material.dispose(); eclats.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- séquence de présentation (« hyperframe »)
// Images-clés (s) : 0 → 0,8 la caméra plonge vers le stand pendant que Renardeau descend du kart ; 0,55 → 0,95 le
// fond se teinte ; 0,6 → 1,3 l'affiche grandit jusqu'au plein écran (parallaxe : fond, affiche, éclats) ; 0,95 Renardeau
// passe devant l'affiche (coin bas gauche, laissé libre) et joue l'animation du jeu ; 1,1 le titre rebondit ;
// 2,6 fin → message « fiche ». Un toucher saute à la fin.

const hf = { scene: new THREE.Scene(), camera: new THREE.OrthographicCamera(-1, 1, 1, -1, -20, 20) };
hf.scene.add(new THREE.HemisphereLight('#ffffff', '#ffe2c4', 2.2));
const hfLumiere = new THREE.DirectionalLight('#fff4e0', 2.0);
hfLumiere.position.set(2, 4, 6);
hf.scene.add(hfLumiere);
hf.fond = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false }));
hf.derriere = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false }));
hf.affiche = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
hf.fond.position.z = -5;
hf.derriere.position.z = -4;
hf.affiche.position.z = -3;
hf.scene.add(hf.fond, hf.derriere, hf.affiche);

const lisse = (k) => k * k * (3 - 2 * k);
const ressort = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; // easeOutBack
const fenetre = (t, a, b) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);

function cadrerSequence() {
  const a = innerWidth / Math.max(innerHeight, 1);
  Object.assign(hf.camera, { left: -a, right: a, top: 1, bottom: -1 });
  hf.camera.updateProjectionMatrix();
  hf.fond.scale.set(2 * a + 0.2, 2.2, 1);
  hf.taille = Math.min(2 * a * 0.92, 1.5);
}

function lancerSequence(id) {
  const s = stands.get(id);
  if (!s) return;
  cadrerSequence();
  // départ de l'affiche : là où se trouve le panneau à l'écran
  const p = s.panneau.getWorldPosition(new THREE.Vector3()).project(camera);
  const a = innerWidth / innerHeight;
  const tailleEcran = (2.6 / (camera.top - camera.bottom)) * 2;
  sequence = {
    id, s, t: 0, enCours: true, renardDevant: false, titre: false, eclat: false,
    zoom0: vue.zoom, cible0: vue.cible.clone(), depart: new THREE.Vector3(p.x * a, p.y, 0), taille0: tailleEcran,
    pied: renard.groupe.position.clone(),
    devant: new THREE.Vector3().lerpVectors(s.groupe.position, kart.objet.position, 0.45),
  };
  const coul = new THREE.Color(s.d.couleur || CHARTE.orange);
  hf.fond.material.color.copy(coul).lerp(new THREE.Color(CHARTE.encre), 0.35);
  hf.derriere.material.map = s.panneau.material.map;
  hf.affiche.material.map = s.panneau.material.map;
  hf.affiche.material.color.set(s.d.ouvert ? '#ffffff' : '#a9afba');
  hf.derriere.material.needsUpdate = hf.affiche.material.needsUpdate = true;
  // affiche en grand : l'image d'origine si elle existe
  if (s.d.affiche) {
    const img = new Image();
    img.onload = () => {
      if (sequence?.id !== id) return;
      const t = new THREE.Texture(img);
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      hf.affiche.material.map = t;
      hf.affiche.material.needsUpdate = true;
    };
    img.src = s.d.affiche;
  } else {
    hf.affiche.material.map = afficheRepli(s.d, null, 512); // Renardeau 3D se pose devant
    hf.affiche.material.needsUpdate = true;
  }
  renard.etat = 'pied';
  renard.jouer('Hop_with_Arms_Raised', false);
  s.anim?.jouer(s.d.ouvert ? 'Selection' : 'Verrou');
  if (!s.d.ouvert) sons.verrou();
  $('#titre').textContent = s.d.titre;
  $('#titre').style.setProperty('--couleur', s.d.couleur || CHARTE.orange);
  $('#passer').hidden = false;
}

function majSequence(dt) {
  const q = sequence;
  if (!q) return;
  if (q.enCours) q.t = Math.min(HF.duree, q.t + dt);
  const t = q.t;
  // 1. travelling : la caméra plonge vers le stand
  const k1 = lisse(fenetre(t, 0, 0.8));
  vue.zoom = q.zoom0 + (Math.min(ZOOM.max, q.zoom0 * 2) - q.zoom0) * k1;
  vue.cible.lerpVectors(q.cible0, q.s.groupe.position, k1);
  cadrer();
  // 2. Renardeau saute du kart devant le stand
  if (!q.renardDevant) {
    const k = lisse(fenetre(t, 0, 0.5));
    renard.groupe.position.lerpVectors(q.pied, q.devant, k);
    renard.groupe.position.y = q.pied.y * (1 - k) + Math.sin(k * Math.PI) * 1.2;
    renard.groupe.rotation.y = AZIMUT;
  }
  // 3. fond teinté, affiche qui grandit (ressort), parallaxe
  hf.fond.material.opacity = 0.88 * lisse(fenetre(t, 0.55, 0.95));
  const k3 = fenetre(t, 0.6, 1.3);
  const e3 = k3 < 1 ? ressort(k3) : 1;
  const taille = q.taille0 + (hf.taille - q.taille0) * e3;
  const centre = new THREE.Vector3(0, 0.1, 0);
  const derive = Math.sin(temps * 0.9) * 0.025;
  hf.affiche.visible = t >= 0.6;
  hf.affiche.position.set(q.depart.x + (centre.x - q.depart.x) * e3 + derive, q.depart.y + (centre.y - q.depart.y) * e3 + derive * 0.4, -3);
  hf.affiche.scale.set(taille, taille, 1);
  hf.affiche.rotation.z = (1 - Math.min(1, e3)) * 0.25;
  hf.derriere.material.opacity = 0.16 * lisse(fenetre(t, 0.9, 1.4));
  hf.derriere.scale.set(taille * 1.7, taille * 1.7, 1);
  hf.derriere.position.set(-derive * 2, 0.1 - derive, -4);
  // 4. éclats d'étoiles et titre qui rebondit
  if (t >= 0.9 && !q.eclat) {
    q.eclat = true;
    eclater(new THREE.Vector3(0, 0.1, 1), 16, hf.scene, 0.12);
    sons.eclat();
  }
  if (t >= 1.1 && !q.titre) { q.titre = true; $('#titre').hidden = false; }
  // 5. Renardeau passe devant l'affiche et joue l'animation du jeu
  if (t >= 0.95 && !q.renardDevant) {
    q.renardDevant = true;
    hf.scene.add(renard.groupe);
    renard.jouer(animationDuStand(q.s.d.ouvert ? q.s.d : { animation: 'Confused_Scratch' }, renard.noms), false);
  }
  if (q.renardDevant) {
    const h = hf.taille * 0.52;
    const pop = ressort(fenetre(t, 0.95, 1.25));
    renard.groupe.scale.setScalar((h / RENARD_H) * Math.max(0.01, pop));
    renard.groupe.position.set(hf.affiche.position.x - hf.taille * 0.3, hf.affiche.position.y - hf.taille * 0.5 + 0.01, 2);
    renard.groupe.rotation.y = 0.35;
  }
  if (q.enCours && t >= HF.duree) {
    q.enCours = false;
    $('#passer').hidden = true;
    envoyer('fiche', { id: q.id });
  }
}

function finirSequence() {
  if (!sequence) return;
  const s = sequence.s;
  sequence = null;
  $('#titre').hidden = true;
  $('#passer').hidden = true;
  hf.fond.material.opacity = 0;
  scene.add(renard.groupe);
  renard.groupe.scale.setScalar(1);
  renard.etat = 'kart';
  renard.jouer(REPOS);
  sKart = s.plan.s;
  placerKart(sKart);
  vue.zoom = 1;
  borner();
  cadrer();
}

// ---------------------------------------------------------------- commandes reçues de l'application

const differer = (fn) => (...args) => { if (!renard) enAttente.push(() => fn(...args)); else fn(...args); };

const commandes = {
  /** Les jeux, leurs îles et leur progression ; reconstruit la carte si la liste des jeux a changé. */
  donnees: differer((d) => { void recevoirDonnees(d); }),
  /** Choisit un jeu : le kart y roule, puis la séquence de présentation, puis le message « fiche ». */
  choisir: differer((id) => {
    const s = stands.get(id);
    if (!s || trajet || sequence) return;
    envoyer('stand', { id, ouvert: !!s.d.ouvert });
    if (audioPret) sons.clic();
    if (renard.etat !== 'kart') finirSequence();
    const distance = Math.abs(s.plan.s - sKart);
    trajet = { de: sKart, a: s.plan.s, t: 0, duree: THREE.MathUtils.clamp(distance / 16, 0.35, 2.2), id };
    kart.anim?.jouer('Roule', true);
  }),
  /** Saute la fin du trajet et de la séquence : la fiche s'ouvre tout de suite. */
  passer() {
    if (trajet) {
      const id = trajet.id;
      sKart = trajet.a;
      trajet = null;
      sons.moteur(0);
      placerKart(sKart);
      lancerSequence(id);
    }
    if (sequence?.enCours) { sequence.t = HF.duree; majSequence(0); }
  },
  /** La fiche est fermée : l'affiche disparaît, Renardeau remonte dans son kart. */
  fermer: differer(() => finirSequence()),
  /** Son activé ou coupé (préférence de l'application). */
  son(actif) {
    if (donnees) donnees.son = !!actif;
    regler(!!actif);
  },
  /** Centre la carte sur un stand. */
  centrer: differer((id) => {
    const s = stands.get(id);
    if (!s) return;
    vue.cible.copy(s.groupe.position);
    borner();
    cadrer();
  }),
  /** Pour les tests : position à l'écran (px) du panneau d'un stand. */
  ecran(id) {
    const s = stands.get(id);
    if (!s) return null;
    const p = s.panneau.getWorldPosition(new THREE.Vector3()).project(camera);
    return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight };
  },
};
window.circuit = commandes;

async function recevoirDonnees(d) {
  try {
    const memes = donnees && donnees.stands.length === d.stands.length && donnees.stands.every((s, i) => s.id === d.stands[i].id && s.ile === d.stands[i].ile);
    donnees = d;
    regler(d.son ?? true);
    if (memes) { mettreAJour(d); return; }
    disponibles = new Set((d.modeles || []).filter((n) => /^[a-z0-9-]+$/.test(n)));
    await chargerModeles([...disponibles]);
    await document.fonts.load('800 40px Baloo2').catch(() => {});
    construire();
    envoyer('carte', { stands: stands.size, modeles: [...modeles.keys()] });
  } catch (e) {
    envoyer('erreur', { message: String((e && e.stack) || e) });
  }
}

// ---------------------------------------------------------------- boucle

let vivants = null; // ce qui bouge tout seul dans la carte (fanions, médailles, engrenages) : cherché une fois, pas à chaque image
let pas = null, qualite = null;
function boucle(t) {
  const dt = pas(t);
  qualite(t);
  temps += dt;
  renard?.maj(dt);
  for (const m of anims) m.update(dt);
  for (const f of animes) f(temps, dt);
  if (carte) {
    rouler(dt);
    majSequence(dt);
    if (renard.etat === 'kart' && !trajet) placerKart(sKart);
    // petit balancement des fanions
    if (!vivants) { vivants = []; carte.traverse((o) => { const u = o.userData; if (u.flotte !== undefined || u.tourne || u.engrenage) vivants.push(o); }); }
    for (const o of vivants) {
      const u = o.userData;
      if (u.flotte !== undefined) o.rotation.z = Math.sin(temps * 3 + u.flotte) * 0.15;
      if (u.tourne) o.rotation.y = temps * u.tourne;
      if (u.engrenage) o.rotation.y = temps * u.engrenage;
    }
  }
  majEclats(dt);
  renderer.clear();
  renderer.render(scene, camera);
  if (sequence) {
    renderer.clearDepth();
    renderer.render(hf.scene, hf.camera);
  }
}

async function demarrer() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('#scene'), antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor('#69c3ee');
    renderer.autoClear = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 300);
    scene.add(new THREE.HemisphereLight('#ffffff', '#cfe9c8', 1.7));
    lumiere = new THREE.DirectionalLight('#fff3dc', 2.1);
    lumiere.castShadow = true;
    lumiere.shadow.mapSize.set(1024, 1024);
    Object.assign(lumiere.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 });
    lumiere.shadow.bias = -0.0008;
    scene.add(lumiere, lumiere.target);
    qualite = qualiteAuto(renderer, lumiere);
    cadrer();
    addEventListener('resize', cadrer);
    gestes();
    await chargerRenard();
    veiller(() => { pas = tempsLisse(); renderer.setAnimationLoop(boucle); }, () => { renderer.setAnimationLoop(null); sons.moteur(0); });
    envoyer('pret', { animations: renard.noms });
    while (enAttente.length) enAttente.shift()();
  } catch (e) {
    envoyer('erreur', { message: String((e && e.stack) || e) });
  }
}

void demarrer();
