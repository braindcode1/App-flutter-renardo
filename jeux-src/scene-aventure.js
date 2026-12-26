// « Riko et les six éléments » : le grand monde de l'application. L'enfant dirige Renardeau (modèle officiel
// assets/3d/renardeau.glb, jamais modifié) dans la forêt de l'Arbre-Livre et cinq mondes. Pilotée par
// lib/ecrans/aventure.dart ; les lieux viennent de aventure-plan.js, le décor de aventure-decor.js.
//
// Commandes (Flutter → page) : window.aventure.maj(donnees), .son(actif), .pause(oui).
//   donnees = { monde, prenom, etoiles, cristaux: ['terre'…], eclats: ['terre-3'…], enigmes: ['terre'…], amis: ['lapin'…],
//     papier: ['terre'…] (véhicules en papier fabriqués), seuil: 10, mesJeux: [{ id, titre }],
//     jeux: [{ id, titre, salle, etoiles, num|manque quand il est fermé }] (tous les jeux de l'application),
//     sac: { pieces, depense (étoiles dépensées), karts, kart, artefacts, coupes, vu, piste: { r, theme, poses } },
//     mondes: { terre: { faites, total, villages: [{ id, nom, modele, animal, couleur, faites, total,
//       pierres: [{ num, titre, metal|null, guide }], jeu: { id, titre } | null }], questions: [{ lecon, q, phrase, vrai }] } } }
// Messages (page → Flutter, canal « Renardeau ») : pret, monde { id }, pierre { num }, jeu { id }, maison, atelier { monde },
//   reponse { lecon, question, juste }, ami { id }, eclat { id }, enigme { id }, cristal { id }, sac { sac }, erreur { message }.
import { CHEFS } from './aventure-vilains.js';
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { envoyer, charger, normaliser, creerRendu, piloteRenardeau, boucleImages, animateur, creerAnimateur, ombreDouce, REPOS } from './commun.js';
import { planifier, pierresDuVillage, graine, melanger, EPREUVES, MELANGES, ELEMENTS } from './aventure-plan.js';
import * as D from './aventure-decor.js';
import * as M from './aventure-matieres.js';
import * as K from './aventure-kart.js';
import { VEHICULES, creerVehicule, casque } from './vehicules.js';
import { pisteAnneau, pisteLibre, emplacements, reparer } from './aventure-piste.js';
import { creerJeu } from './aventure-jeu.js';
import { creerCinema } from './aventure-cinema.js';
import { creerMenus } from './aventure-menus.js';
import { creerGuide } from './aventure-guide.js';
import { creerMissions } from './aventure-missions.js';
import { creerEpreuvesPouvoirs } from './aventure-pouvoirs.js';
import { positionGrand, repriseGrand } from './aventure-position.js';
import { creerTuto } from './aventure-tuto.js';
import { creerReglages } from './aventure-reglages.js';
import { creerAmis } from './aventure-amis.js';
import { creerGrand, planGrand } from './aventure-grand-scene.js';
import { creerPorte, piedsDePorte, VOISIN, TEINTES as LUEURS } from './aventure-portes.js';
import NEUFS from './grand-neufs.js';
import { creerGourmand, LIEUX_GOURMANDS } from './aventure-gourmand.js';
import { FAMILLE, habiller, membre } from './famille.js';
import { reveiller, pauseMusique } from './aventure-musique.js';
import { sons, debloquer, regler, dire, voix as enregistrement } from './circuit-sons.js';

const $ = (s) => document.querySelector(s);
const FRUITS = ['fraise', 'carotte', 'citrouille', 'melon', 'orange', 'banane', 'poireau', 'citron'];
const GARDIENS = { terre: 'ours', feu: 'lion', eau: 'tortue', vent: 'chouette', air: 'faon' };
const NOMS = { terre: 'Terre', feu: 'Feu', eau: 'Eau', vent: 'Air', air: 'Éther', harmonie: 'Amour', arbre: 'Arbre-Livre', ile: 'Mon île', famille: 'Ma famille', grand: 'Le Grand Monde', gourmand: 'Pays Gourmand' };
const PAPIER = { terre: ['ton kart', 'Le grand prix des karts'], feu: ['ton petit train', 'Le petit train à vapeur'], eau: ['ton bateau', 'La caravelle en papier'], vent: ['ton avion', "L'avion du tour du monde"], air: ['ta fusée', 'La fusée des tables'] };
/** En mètres par seconde. Avec les meilleures baskets et le sprint, il reste juste derrière le plus lent des karts (11). */
const VITESSE = { pas: 1.6, trot: 3.8, course: 7.6, sprint: 1.15 };
/** De 0 à 1, le même mouvement quel que soit le nombre d'images par seconde. */
const doux = (vite, dt) => 1 - Math.exp(-vite * dt);

let g3d, reglages = null, amis = null;
let renderer, scene, camera, soleil, ambiance, pilote, renard, ombre;
let donnees = null, monde = null; // { id, plan, groupe, objets, passerelles, majs, mixers }
let temps = 0, enPause = false, parle = false, coeurs = 3, transition = false;
const { animer, maj: majAnimations } = creerAnimateur();
const joueur = { x: 0, z: 0, y: 0, cap: Math.PI, vitesse: 0, geste: 0, saut: null, vehicule: null };
const cam = { lacet: 0, hauteur: 0.36, distance: 7.4, libre: 0, cible: new THREE.Vector3(), but: new THREE.Vector3() };
const kart = { actif: false, id: null, objet: null, anim: null, v: 11, t: 2.5, turbo: 0, etoile: 0, roule: 0, penche: 0, fichier: null };
let finPieces = 0, jeu = null, menus = null, cinema = null, tuto = null, missions = null, guide = null, pouvoirs = null, grand = null, gourmand = null, modeleEtoile = null;
const manche = { id: null, x: 0, y: 0, ox: 0, oy: 0, R: 56, morte: 0.1, pleine: 0.86 }, touches = new Set();
const gabarits = new Map(), equipe = [];
let proche = null; // l'objet à portée du bouton

async function gabarit(chemin) {
  if (!gabarits.has(chemin)) gabarits.set(chemin, charger(`/3d/${chemin}.glb`).catch((e) => { console.warn(chemin, e); return null; }));
  return gabarits.get(chemin);
}
/** De combien tourner chaque objet fabriqué pour que son avant regarde vers +z. */
const AVANT = Object.fromEntries([...['foret', 'feu', 'eau', 'vent', 'nuage'].map((k) => `kart-${k}`), 'tunnel-tronc'].map((k) => [k, Math.PI / 2]));
async function modele(chemin, taille, emprise = false) {
  const x = await gabarit(chemin);
  if (!x) return null;
  const copie = cloner(x.scene); copie.rotation.y += AVANT[chemin.split('/').pop()] || 0; const objet = normaliser(copie, taille, emprise);
  const bouge = x.animations.length > 0; objet.traverse((m) => { if (m.isMesh) { m.receiveShadow = true; if (!bouge && !m.isSkinnedMesh) m.frustumCulled = true; } });
  if (bouge) { const t = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3()); acteurs.push({ objet, copie, h: t.y / 2, r: t.length() * 0.65 + 2.5 }); }
  return { objet, anim: bouge ? animateur(copie, x.animations) : null };
}

/** Les modèles animés : trois.js ne sait pas s'ils sont dans l'image ; on le vérifie ici, avec de la marge pour leur ombre. */
let acteurs = []; const champ3d = new THREE.Frustum(), vueCam = new THREE.Matrix4(), bulle3d = new THREE.Sphere();
function trierActeurs() {
  camera.updateMatrixWorld(); champ3d.setFromProjectionMatrix(vueCam.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const a of acteurs) { if (!a.objet.parent) { a.copie.visible = true; continue; } a.objet.getWorldPosition(bulle3d.center); bulle3d.center.y += a.h; bulle3d.radius = a.r; a.copie.visible = champ3d.intersectsSphere(bulle3d); }
}
/** Un objet sculpté du décor (immobile, caché quand il est derrière la caméra) ; rien si le fichier manque : le dessin simple prend sa place. */
async function sculpte(nom, haut) { const m = await modele(`aventure/${nom}`, haut); if (!m) return null; m.objet.traverse((x) => { x.frustumCulled = true; }); return m.objet; }
/** Les pièces, les panneaux et les vilains ne sont pas dans le film des contes : la caméra ne voit plus leur calque. */
const horsFilm = (o) => { o.traverse((m) => m.layers.set(1)); return o; };
const caches = (o, d) => { monde.lointains.push({ o, d }); return o; };

// ---------------------------------------------------------------- le monde

/** La hauteur où l'on marche : le sol, ou une passerelle dessus. */
function sol(x, z) {
  let y = monde.plan.hauteur(x, z);
  for (const p of monde.passerelles) if (p.h) { if (Math.hypot(x - p.x, z - p.z) < p.r) y = Math.max(y, p.h(x, z)); } else if (p.y !== null && Math.hypot(x - p.x, z - p.z) < p.r && p.y > y) y = p.y;
  return y;
}
const auSec = (x, z) => sol(x, z) > monde.plan.mer + 0.35;
const poser = (o, x, z, ry = 0, dy = 0) => { o.position.set(x, monde.plan.hauteur(x, z) + dy, z); o.rotation.y = ry; monde.groupe.add(o); if (o.userData.maj) monde.majs.push(o.userData.maj); return o; };
/** Un objet avec lequel on peut agir quand on est à moins de `r` mètres. */
const objet = (x, z, r, texte, action, plus = {}) => { const o = { x, z, r, texte, action, ...plus }; monde.objets.push(o); return o; };
const mur = (x, z, r) => monde.murs.push([x, z, r]);

/** Les rochers et les falaises faits avec Blender (tool/blender/), avec leur hauteur en mètres. */
const ROCHERS = [['rocher-1', 1.32], ['rocher-2', 1.2], ['rocher-3', 1.11], ['rocher-4', 1.2], ['rocher-5', 1.2]], FALAISES = [['falaise-1', 6.1], ['falaise-2', 8.2], ['falaise-3', 5]], GRANDE = ['falaise-grande', 17.9];
const TEINTES = { arbre: '#c9cfb8', terre: '#c9cfb8', feu: '#e0683c', eau: '#dfe6e2', vent: '#e8cf9c', air: '#f3dfe6', harmonie: '#dcd6cf' }, teintes = new Map();
/** La pierre prend la lumière de son monde (rouge au Feu, sable au Vent). */
function teinter(o, id) { o.traverse((m) => { if (!m.isMesh) return; const k = `${m.material.uuid}${id}`; if (!teintes.has(k)) { const t = m.material.clone(); t.color.set(TEINTES[id] || '#d5d5cc'); t.side = THREE.FrontSide; teintes.set(k, t); teintes.set(`${t.uuid}${id}`, t); } m.material = teintes.get(k); }); return o; }
/** Les arbres faits avec Blender : fichiers, hauteur au naturel et hauteur dans le jeu (mètres). Le pied reste à l'origine. */
const ARBRES = { arbre: [['feuillu-1', 'feuillu-2'], 6, 5], sapin: [['sapin'], 8, 5.8], palmier: [['palmier'], 6, 5], cerisier: [['cerisier'], 5, 4.6], buisson: [['buisson-1', 'buisson-2'], 1.2, 1.1] };
async function arbres(nom) {
  if (!ARBRES[nom]) return []; const [noms, naturel, haut] = ARBRES[nom];
  return (await Promise.all(noms.map((n) => gabarit(`aventure/${n}`)))).filter(Boolean).map((g) => { const o = cloner(g.scene), t = new THREE.Group(); o.scale.multiplyScalar(haut / naturel); t.add(o); o.traverse((m) => { if (m.isMesh && !m.material.userData.vent) { M.auVent(m.material, nom === 'buisson' ? 0.04 : 0.12); m.material.userData.vent = true; } }); return t; });
}
/** Sous les îles volantes : la roche et ses cristaux, à la place du cône dessiné. */
const ILES = [['ile-1', 10], ['ile-2', 7], ['ile-3', 4]];
async function dessousDesIles(plan) {
  const modeles = await Promise.all(ILES.map(([n]) => gabarit(`aventure/${n}`))); if (monde.plan !== plan || modeles.some((m) => !m)) return;
  const cones = []; monde.groupe.traverse((m) => { if (m.name === 'dessous') cones.push(m); }); const lieux = [[], [], []];
  for (const c of cones) { const R = c.userData.rayon, k = R > 8 ? 0 : R > 4.6 ? 1 : 2, e = (R + 1.1) / ILES[k][1]; lieux[k].push([c.position.x, plan.base - 0.85 + 0.3 * e, c.position.z, c.rotation.y, e]); c.removeFromParent(); }
  modeles.forEach((g, k) => { if (!lieux[k].length) return; const o = cloner(g.scene); o.traverse((m) => { if (!m.isMesh) return; if (m.material.name === 'cristal') Object.assign(m.material, { emissive: new THREE.Color('#ffffff'), emissiveMap: m.material.map, emissiveIntensity: 0.55 }); else m.material.color.set('#e9e0f4'); }); monde.groupe.add(D.semer(o, lieux[k])); });
}
/** Le volcan au loin ; sa lave descend lentement. */
async function volcan(plan) {
  const g = await gabarit('aventure/volcan'); if (!g || monde.plan !== plan) return false; const v = cloner(g.scene); v.position.set(-6, plan.mer, -104);
  v.traverse((m) => { if (!m.isMesh || m.material.name !== 'lave') return; const { map, emissiveMap } = m.material; m.material.emissiveIntensity = 1.3; monde.majs.push((t) => { for (const x of [map, emissiveMap]) if (x) x.offset.y = -t * 0.02 % 1; }); });
  monde.groupe.add(v); return true;
}
/** Des falaises dans la mer tout autour, et une arche de pierre au-dessus de la route des karts. */
async function falaises(plan) {
  if (plan.flottant || plan.monde === 'arbre' && !plan.ile) return; const r = graine(plan.rayon * 5 + plan.monde.length), libres = [0.42, 0.9, 1.45, 2.35, 2.8, 3.75, 4.35, 5.05, 5.75];
  const modeles = await Promise.all(FALAISES.map(([n, h]) => sculpte(n, h))), arche = plan.anneau ? await sculpte('arche-1', 10.6) : null; if (monde.plan !== plan) return;
  modeles.forEach((o, k) => { if (!o) return; const l = libres.filter((_, i) => i % 3 === k).map((a) => { const t = a + (r() - 0.5) * 0.16, d = plan.rayon + 24 + r() * 16; return [Math.sin(t) * d, plan.mer - 1.2, Math.cos(t) * d, t + (r() - 0.5) * 0.8, 1.7 + r() * 1.5]; }).filter(([x, , z]) => plan.ilots.every((i) => Math.hypot(i.x - x, i.z - z) > 22)); if (l.length) monde.groupe.add(D.semer(teinter(o, plan.monde), l)); });
  const grande = await sculpte(...GRANDE); if (monde.plan !== plan) return; // deux grandes falaises, face à l'île
  if (grande) monde.groupe.add(D.semer(teinter(grande, plan.monde), [0.62, 5.4].map((t) => [Math.sin(t) * (plan.rayon + 34), plan.mer - 1, Math.cos(t) * (plan.rayon + 34), t + Math.PI, 1])));
  if (arche) { const p = monde.piste.sur(monde.piste.L * 0.27), y = Math.min(...[-7, 7].map((c) => { const q = monde.piste.sur(monde.piste.L * 0.27, c); return Math.max(plan.mer - 1.3, plan.hauteur(q.x, q.z)); })); teinter(arche, plan.monde); arche.position.set(p.x, y, p.z); arche.rotation.y = p.cap; monde.groupe.add(arche); for (const c of [-7.2, 7.2]) { const q = monde.piste.sur(monde.piste.L * 0.27, c); mur(q.x, q.z, 2.6); } }
}
async function semerDecor(plan, style) {
  const r = graine(plan.rayon * 31 + plan.monde.length + (plan.ile ? 7 : 0)), libre = (marge, village = 0) => {
    for (let k = 0; k < (plan.flottant ? 160 : 30); k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (plan.rayon - 3), x = Math.cos(a) * d, z = Math.sin(a) * d, y = plan.hauteur(x, z);
      if (y > plan.mer + 0.9 && plan.auChemin(x, z) > marge && (plan.flottant ? plan.plats.every((p) => { const k = Math.hypot(x - p.x, z - p.z); return k > p.r + 2 || (k > p.r - 2.2 && k < p.r + 0.7); }) : plan.plats.every((p) => Math.hypot(x - p.x, z - p.z) > p.r + 1.6 + village)) && Math.hypot(x, z) > (plan.monde === 'arbre' && !plan.ile ? 9 : 0) && (!plan.anneau || Math.abs(Math.hypot(x, z) - plan.anneau) > marge + 1.2)) return [x, y, z];
    }
    return null;
  };
  // [plante ou modèle, combien, grandeur, rayon à contourner]
  const bois = {
    arbre: [['arbre', 44, 1.35, 1], ['sapin', 30, 1.15, 0.8], ['buisson', 34, 1.2, 0], ['fougere', 44, 0.9, 0], ['rocher', 12, 0.8, 1]],
    terre: [['arbre', 64, 1.35, 1], ['sapin', 48, 1.2, 0.8], ['buisson', 54, 1.25, 0], ['fougere', 60, 0.9, 0], ['rocher', 26, 0.95, 1]],
    feu: [['roche', 60, 1.05, 1.1], ['rocher', 30, 0.8, 1]],
    eau: [['palmier', 52, 1.15, 0.5], ['corail', 40, 1.1, 0.5], ['buisson', 40, 1.1, 0], ['fougere', 40, 0.9, 0], ['rocher', 22, 0.85, 1]],
    vent: [['arbre', 14, 1.1, 1], ['sapin', 26, 1.05, 0.8], ['buisson', 26, 1, 0], ['rocher', 36, 1, 1]],
    air: [['cerisier', 34, 0.95, 0.6], ['buisson', 22, 0.8, 0]], harmonie: [['cerisier', 26, 1.25, 1], ['arbre', 12, 1.25, 1], ['buisson', 24, 1, 0], ['fougere', 20, 0.9, 0]],
  }[plan.monde];
  await Promise.all(bois.map(async ([nom, n, taille, rayon]) => {
    const bois3d = await arbres(nom), fabrique = M.PLANTES[nom] || D.PLANTES[nom], m = bois3d.length ? { objet: bois3d[0] } : fabrique ? { objet: await fabrique() } : await modele(`carte/${nom}`, taille);
    if (!m || monde.plan !== plan) return;
    const lieux = [];
    for (let i = 0; i < n; i++) { const p = libre(['arbre', 'cerisier', 'sapin'].includes(nom) ? 4.6 : rayon ? 3.4 : 2.7, ['arbre', 'cerisier', 'sapin'].includes(nom) ? 3.2 : 0); if (!p) continue; const e = (0.75 + r() * 0.6) * (fabrique ? taille : 1); lieux.push([p[0], p[1] - 0.05, p[2], r() * 6.3, e]); if (rayon) mur(p[0], p[2], fabrique ? rayon * e * 0.42 : rayon * e * 0.62); if (['arbre', 'cerisier', 'sapin'].includes(nom)) monde.feuillages.push([p[0], p[2], e * (nom === 'sapin' ? 1.7 : 2.1)]); }
    if (!lieux.length) return;
    if (bois3d.length) return bois3d.forEach((o, k) => { const l = lieux.filter((_, i) => i % bois3d.length === k); if (!l.length) return; const s = D.semer(o, l); if (nom === 'buisson') s.traverse((x) => { x.castShadow = false; }); monde.groupe.add(s); });
    const pierres = nom === 'rocher' ? (await Promise.all(ROCHERS.map(([n, h]) => sculpte(n, h)))).filter(Boolean) : []; if (monde.plan !== plan) return;
    if (!pierres.length) return monde.groupe.add(D.semer(m.objet, lieux));
    pierres.forEach((o, k) => { const l = lieux.filter((_, i) => i % pierres.length === k).map(([x, y, z, a, e]) => [x, y - 0.12, z, a, e * 0.72]); if (l.length) monde.groupe.add(D.semer(teinter(o, plan.monde), l)); });
  }));
  await falaises(plan); if (plan.flottant) await dessousDesIles(plan); if (monde.plan !== plan) return;
  // des nuages, et ce qui fait l'âme de chaque monde
  const n = await modele('carte/nuage', 7, true);
  if (n) monde.groupe.add(D.semer(n.objet, Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2 + r(), d = 62 + r() * 60; return [Math.cos(a) * d, plan.base + (plan.flottant ? r() * 34 - 8 : 17 + r() * 20), Math.sin(a) * d, r() * 6, 1.4 + r() * 2]; })));
  if (plan.monde === 'feu') {
    if (!await volcan(plan)) {
      const v = new THREE.Group(); v.add(D.forme('cone', '#6b2c22', [0, 17, 0], [31, 46, 31], { plat: true }), D.forme('tube', '#ff7a1f', [0, 34.5, 0], [6.5, 5, 6.5], { lueur: 1.4 }));
      for (let i = 0; i < 5; i++) v.add(D.forme('cube', '#ff6a1f', [Math.cos(i * 1.3) * 14, 18, Math.sin(i * 1.3) * 14 + 3], [1.5, 31, 0.8], { lueur: 1.1, r: [Math.sin(i * 1.3) * 0.58, 0, -Math.cos(i * 1.3) * 0.58] }));
      v.position.set(-6, -8, -104); v.traverse((m) => { m.castShadow = false; }); monde.groupe.add(v);
    } if (monde.plan !== plan) return;
    const braises = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 360 }, (_, i) => (i % 3 === 1 ? r() * 18 : (r() - 0.5) * 100)), 3)), new THREE.PointsMaterial({ color: '#ffb35a', size: 0.22, transparent: true, opacity: 0.85 }));
    monde.groupe.add(braises); monde.majs.push((t, dt) => { const p = braises.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) + dt * (0.6 + (i % 5) * 0.2)) % 18); p.needsUpdate = true; });
  }
  if (plan.monde === 'eau' || plan.monde === 'terre' || plan.monde === 'arbre') for (let i = 0; i < (plan.monde === 'eau' ? 34 : 12); i++) { // nénuphars sur l'eau
    const a = r() * Math.PI * 2, d = plan.monde === 'eau' ? Math.sqrt(r()) * plan.rayon : plan.rayon + 4 + r() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (plan.hauteur(x, z) < plan.mer - 0.7) { const f = D.ENIGMES.eau.pas(); f.scale.setScalar(0.5 + r() * 0.7); f.position.set(x, plan.mer + 0.1, z); f.rotation.y = r() * 6; monde.groupe.add(f); }
  }
  if (plan.monde === 'vent') for (let i = 0; i < 8; i++) { const p = libre(5); if (!p) continue; const g = await sculpte('moulin', 8.5 + r() * 3); if (monde.plan !== plan) return; if (g) { poser(g, p[0], p[2], r() * 0.9 - 0.45, -0.1); caches(g, 90); mur(p[0], p[2], 2.4); continue; } const m = D.ENIGMES.vent.objet(); m.scale.setScalar(2 + r()); m.position.set(...p); m.rotation.y = r() * 6; m.userData.eveil(0.12); monde.groupe.add(m); monde.majs.push(m.userData.maj); mur(p[0], p[2], 2); }
  if (plan.monde === 'air' || plan.monde === 'vent' || plan.monde === 'harmonie') { // montgolfières au loin
    const ballon = await sculpte('montgolfiere', 11); if (monde.plan !== plan) return;
    for (let i = 0; i < 5; i++) { const b = new THREE.Group(); if (ballon) { const g = cloner(ballon); g.rotation.y = i * 1.7; b.add(g); } else b.add(D.forme('boule', ['#e0564a', '#ffc53d', '#3aa7a0', '#5b8def', '#b07ce0'][i], [0, 5, 0], [3, 3.4, 3]), D.forme('boule', '#fff4dc', [0, 5, 0], [3.05, 1, 3.05]), D.forme('cube', '#9a6a3c', [0, 0.4, 0], [1.3, 1, 1.3])); const a = i * 1.35 + 3.6, x = Math.cos(a) * 66, z = Math.sin(a) * 66 - 10, y = plan.base + 9 + i * 3; b.position.set(x, y, z); monde.groupe.add(b); monde.majs.push((t) => { b.position.y = y + Math.sin(t * 0.5 + i) * 1.3; }); }
  }
}

function village(plan, style, v, lieu) {
  const travaux = [];
  travaux.push((async () => {
    if (NEUFS.includes(`maison-m-${v.id}`)) { const m = await sculpte(`maison-m-${v.id}`, plan.grand ? 7.6 : 6); if (m && monde.plan === plan) poser(m, lieu.x, lieu.z - 3.6, 0, -0.1); return; }
    const m = await modele(v.modele.startsWith('ile-') ? `circuit/${v.modele}` : `carte/${v.modele}`, v.modele.startsWith('ile-') ? 7.6 : 6, v.modele.startsWith('ile-'));
    if (m && monde.plan === plan) { const u = D.aplatir(m.objet); poser(u || m.objet, lieu.x, lieu.z - 3.6, 0, -0.05); if (!u && m.anim) monde.mixers.push(m.anim.mixer); }
  })());
  mur(lieu.x, lieu.z - 3.6, plan.grand ? 3.5 : 2.9);
  const enseigne = texte(v.nom, v.faites >= v.total ? 'tout est rallumé !' : `${v.faites} sur ${v.total}`, v.couleur); horsFilm(enseigne); enseigne.position.set(lieu.x, plan.hauteur(lieu.x, lieu.z) + 6.6, lieu.z - 2.6); monde.groupe.add(enseigne);
  travaux.push(sculpte('pierre-runes', 2.45).then((taille) => { if (monde.plan === plan) pierresDuVillage(lieu, v.pierres.length).forEach((q, i) => {
    const p = v.pierres[i], o = D.pierre(p.metal, p.guide, v.couleur, taille && cloner(taille)); if (!p.guide) caches(o, 48); poser(o, q.x, q.z, Math.atan2(q.x - lieu.x, q.z - lieu.z)); mur(q.x, q.z, 0.75);
    objet(q.x, q.z, 2.3, [p.metal ? 'Refaire' : 'Apprendre', p.titre], () => { geste('Agree_Gesture'); sons.eclat(); setTimeout(() => envoyer('pierre', { num: p.num }), 450); }, { icone: 'livre', type: 'pierre', guide: p.guide, metal: p.metal });
  }); }));
  const siens = donnees.jeux.filter((j) => j.salle === v.id).length;
  if (v.jeu || siens) {
    const x = lieu.x + (lieu.cote > 0 ? -5.6 : 5.6), z = lieu.z - 3; poser(D.porteJeu(v.couleur), x, z, lieu.cote > 0 ? 0.5 : -0.5);
    objet(x, z, 2.3, ['Jouer', siens > 1 ? `${siens} jeux : ${v.nom}` : v.jeu?.titre || v.nom], () => { if (siens > 1 || !v.jeu) return menus.jeux(v.id); sons.turbo(); setTimeout(() => envoyer('jeu', { id: v.jeu.id }), 350); }, { icone: 'jeu', type: 'jeu' });
  }
  if (v.animal && !equipe.some((a) => a.id === v.animal)) travaux.push(animal(v.animal, lieu.x + (lieu.cote > 0 ? -3.4 : 3.4), lieu.z + 0.6, v.nom));
  return Promise.all(travaux);
}

/** Un animal de la forêt : on lui parle, et il rejoint l'équipe (deux amis à la fois). */
async function animal(id, x, z, village) {
  const plan = monde.plan, m = await modele(`animaux/${id}`, id === 'tortue' ? 1 : 1.25);
  if (!m || monde.plan !== plan) return;
  poser(m.objet, x, z, 0); if (m.anim) monde.mixers.push(m.anim.mixer);
  const ami = { id, objet: m.objet, anim: m.anim, x, z }, loin = { o: m.objet, m: m.anim?.mixer, d: 30 }; monde.lointains.push(loin);
  const o = objet(x, z, 2.2, ['Parler', nomAnimal(id)], async () => {
    m.anim?.jouer('Coucou'); sons.clic(); regarder(o);
    const choix = await dialogue(nomAnimal(id), `Bienvenue au village${village ? ` : ${village}` : ''} ! Les pierres qui brillent sont des leçons. Je viens avec toi ?`, ['Oui, viens !', 'Plus tard']);
    if (choix !== 0) return;
    m.anim?.jouer('Danse'); retirer(o); monde.lointains.splice(monde.lointains.indexOf(loin), 1); rejoindre(ami); envoyer('ami', { id });
  }, { icone: 'parler', type: 'ami' });
}
const nomAnimal = (id) => ({ ecureuil: "L'écureuil", herisson: 'Le hérisson', chouette: 'La chouette', ours: "L'ours", souris: 'La souris', tortue: 'La tortue', vache: 'La vache', poule: 'La poule' }[id] || `Le ${id}`);
const retirer = (o) => { const i = monde.objets.indexOf(o); if (i >= 0) monde.objets.splice(i, 1); };
function rejoindre(ami) { if (equipe.length >= 2) { const a = equipe.shift(); a.objet.parent?.remove(a.objet); } equipe.push(ami); majHud(); }

/** Trois objets à réveiller, et un passage apparaît jusqu'à l'îlot au trésor. */
function enigme(plan) {
  const e = plan.monde, E = D.ENIGMES[e], ilot = plan.ilots.find((i) => i.type === 'enigme'), fait = donnees.enigmes.includes(e);
  const dir = [ilot.x - ilot.quai[0], ilot.z - ilot.quai[1]], l = Math.hypot(...dir), pas = [];
  for (let s = 3.2; s < l - ilot.rayon + 1; s += 2.05) { const p = { x: ilot.quai[0] + dir[0] * s / l, z: ilot.quai[1] + dir[1] * s / l, r: 1.55, y: fait ? plan.base : null, o: E.pas() }; p.o.position.set(p.x, fait ? plan.base : plan.mer - 4, p.z); p.o.rotation.y = Math.atan2(dir[0], dir[1]); p.o.visible = fait; monde.groupe.add(p.o); monde.passerelles.push(p); pas.push(p); }
  tresor(plan, ilot, `${e}-tresor1`);
  let faits = 0;
  const cote = [-dir[1] / l, dir[0] / l];
  [[-3, 0], [0, -3.6], [3, 0]].forEach(([a, b]) => {
    const x = ilot.quai[0] + cote[0] * a + dir[0] / l * b, z = ilot.quai[1] + cote[1] * a + dir[1] / l * b, o = E.objet(); poser(o, x, z, Math.PI / 2 * (dir[0] > 0 ? -1 : 1)); mur(x, z, 0.75);
    if (fait) { o.userData.eveil(1); return; }
    const c = objet(x, z, 2.2, [E.action, E.consigne], async () => {
      retirer(c); regarder(c); geste('Hop_with_Arms_Raised'); sons.eclat(); eclabousser(x, plan.hauteur(x, z) + 1.6, z, D.COULEURS[e]);
      await animer(0.8, (k) => o.userData.eveil(k));
      if (++faits < 3) { bandeau(E.consigne, `${faits} sur 3`); return; }
      sons.fanfare(); bandeau(E.fini, 'Un trésor t\'attend de l\'autre côté'); if (!donnees.enigmes.includes(e)) donnees.enigmes.push(e); envoyer('enigme', { id: e }); garder(true);
      for (const p of pas) { p.o.visible = true; void animer(0.7, (k) => { p.o.position.y = plan.mer - 4 + (plan.base - plan.mer + 4) * (1 - (1 - k) ** 3); if (k === 1) p.y = plan.base; }); await new Promise((r) => setTimeout(r, 160)); }
    }, { icone: e, type: 'enigme' });
  });
}

function tresor(plan, ilot, id) {
  void modele('carte/coffre-tresor', 1.5).then((m) => {
    if (!m || monde.plan !== plan) return;
    poser(m.objet, ilot.x, ilot.z, Math.atan2(ilot.quai[0] - ilot.x, ilot.quai[1] - ilot.z)); mur(ilot.x, ilot.z, 0.9);
    if (m.anim) monde.mixers.push(m.anim.mixer);
    if (donnees.eclats.includes(id)) return;
    const o = objet(ilot.x, ilot.z, 2.6, ['Ouvrir', 'Le coffre au trésor'], () => { retirer(o); sons.fanfare(); geste('Victory_Cheer'); eclabousser(ilot.x, plan.base + 1.6, ilot.z, '#ffd84a', 40); gagnerEclat(id); bandeau('Un trésor !', 'Un grand éclat de lumière'); }, { icone: 'coffre', type: 'tresor' });
  });
}

/** L'objet en papier fabriqué à la maison sert de véhicule jusqu'au deuxième îlot. */
async function quai(plan) {
  const e = plan.monde, ilot = plan.ilots.find((i) => i.type === 'papier'), a = donnees.papier.includes(e), [nom, titre] = PAPIER[e];
  tresor(plan, ilot, `${e}-tresor2`);
  let v;
  if (e === 'terre') v = (await modele('circuit/kart-renardeau', 2.4, true))?.objet; else if (e === 'feu') v = (await modele('objets-anim/train', 1.7))?.objet; else v = D.VEHICULES[e]();
  if (!v || monde.plan !== plan) return;
  const dir = [ilot.x - ilot.quai[0], ilot.z - ilot.quai[1]], l = Math.hypot(...dir), cap = Math.atan2(dir[0], dir[1]);
  const lieu = (s) => [ilot.quai[0] + dir[0] * s / l, ilot.quai[1] + dir[1] * s / l], bord = [3.1, l - ilot.rayon + 0.4], yv = e === 'eau' ? plan.mer + 0.1 : plan.base;
  v.position.set(lieu(bord[0])[0], yv, lieu(bord[0])[1]); v.rotation.y = cap; monde.groupe.add(v);
  if (!a) { v.traverse((m) => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false }); m.castShadow = false; } }); }
  let coteIlot = false;
  const quais = [lieu(0.6), lieu(l - ilot.rayon + 2.4)];
  const o = objet(...quais[0], 2.6, a ? ['Monter', nom] : ['Fabriquer', titre], async () => {
    if (!a) { const c = await dialogue('Le passeur de papier', `Pour traverser, il te faut ${nom} en papier ! Gagne « ${titre} », fabrique-le à la maison, puis touche « Je l'ai fabriqué ».`, ["Voir l'atelier", 'Plus tard']); if (c === 0) envoyer('atelier', { monde: e }); return; }
    const de = coteIlot ? bord[1] : bord[0], vers = coteIlot ? bord[0] : bord[1]; coteIlot = !coteIlot;
    joueur.vehicule = v; v.rotation.y = cap + (coteIlot ? 0 : Math.PI); joueur.cap = v.rotation.y; sons.turbo();
    await animer(3.4, (k) => { const s = k * k * (3 - 2 * k), [x, z] = lieu(de + (vers - de) * s); v.position.set(x, yv + (e === 'vent' || e === 'air' ? Math.sin(k * Math.PI) * 5 : Math.sin(k * 18) * 0.06), z); joueur.x = x; joueur.z = z; joueur.y = v.position.y + (e === 'air' ? 1 : 0.55); });
    joueur.vehicule = null; [joueur.x, joueur.z] = quais[coteIlot ? 1 : 0]; joueur.y = sol(joueur.x, joueur.z); [o.x, o.z] = quais[coteIlot ? 1 : 0]; [equipe[0], equipe[1]].forEach((x) => { if (x) { x.x = joueur.x; x.z = joueur.z; } });
  }, { icone: 'papier', type: 'papier' });
}

/** Les Brumeux : des questions oubliées. Une bonne réponse les change en lucioles. */
function brumes(plan, questions) {
  const r = graine(Math.floor(Date.now() / 3.6e6) + plan.rayon), C = plan.chemins;
  questions.slice(0, 5).forEach((q, i) => {
    const [a, b] = C[(i * 2 + 2) % C.length], t = 0.35 + r() * 0.3, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const x = a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / d * 1.1, z = a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / d * 1.1, m = D.brumeux(); poser(m, x, z);
    const y = m.position.y; let vivant = true;
    monde.majs.push((h) => { if (vivant) { m.position.y = y + Math.sin(h * 1.7 + i) * 0.14; m.rotation.y = Math.atan2(joueur.x - x, joueur.z - z); } });
    const o = objet(x, z, 2.7, ['Aider', 'Un Brumeux a oublié quelque chose'], async () => {
      regarder(o); sons.clic();
      const rep = await dialogue('Un Brumeux te demande', q.phrase, ["C'est vrai", "C'est faux"], true);
      const juste = (rep === 0) === q.vrai; envoyer('reponse', { lecon: q.lecon, question: q.q, juste });
      if (juste) {
        retirer(o); vivant = false; sons.fanfare(); geste('Victory_Cheer'); eclabousser(x, y + 1.2, z, '#ffe27a', 36); bandeau('Il se souvient !', 'Le Brumeux devient une luciole');
        const de = m.userData.matiere.color.clone(), or = new THREE.Color('#ffe27a');
        await animer(1.6, (k) => { m.userData.matiere.color.lerpColors(de, or, k); m.userData.matiere.emissive.set('#ffd23d'); m.userData.matiere.emissiveIntensity = k * 1.2; m.scale.setScalar(1 - k * 0.82); m.position.y = y + k * 5; });
        m.visible = false; if (coeurs < 3) { coeurs++; majHud(); }
      } else {
        geste('Confused_Scratch'); coeurs--; majHud(true); sons.verrou();
        await dialogue('Riko', `Presque ! La bonne réponse : ${q.vrai ? "c'est vrai" : "c'est faux"}. On apprend en se trompant.`, ["D'accord"]);
        if (coeurs <= 0) await repos();
      }
    }, { icone: 'brume', type: 'brume' });
  });
}
async function repos() {
  await dialogue('Riko', "Je suis un peu fatigué. Une petite pause sous un arbre, et on repart ! Tu n'as rien perdu.", ['On se repose']);
  await fondu(true); coeurs = 3; majHud(); [joueur.x, joueur.z] = monde.plan.place; await fondu(false);
}

async function leTemple(plan) {
  const corps = await sculpte(`temple-${plan.monde}`, 15); if (monde.plan !== plan) return;
  const e = plan.monde, [x, z] = plan.temple, fini = donnees.cristaux.includes(e), dm = donnees.mondes[e], ouvert = dm.faites >= donnees.seuil;
  poser(D.temple(e, D.STYLES[e], fini ? 'fini' : ouvert ? 'ouvert' : 'ferme', corps), x, z); mur(x, z, corps ? 5.2 : 5.6);
  // le gardien : un grand animal, endormi tant que le temple n'est pas rallumé
  const g = await modele(`animaux/${GARDIENS[e]}`, 3.4);
  if (g && monde.plan === plan) {
    poser(g.objet, x + 7.6, z + 3.4, -0.4); mur(x + 7.6, z + 3.4, 1.6);
    if (fini) { if (g.anim) { monde.mixers.push(g.anim.mixer); const danse = () => { if (monde?.plan === plan) { g.anim.jouer('Danse'); setTimeout(danse, 9000); } }; danse(); } } else { g.objet.rotation.z = 0.2; g.objet.position.y -= 0.25; monde.majs.push((t) => { g.objet.scale.setScalar(1 + Math.sin(t * 1.3) * 0.014); }); }
  }
  const o = objet(x, z + 7.4, 3.2, fini ? ['Voir', 'Le temple est rallumé'] : ouvert ? ['Entrer', `Le temple : ${NOMS[e]}`] : ['Regarder', `Il faut ${donnees.seuil} pierres`], async () => {
    if (fini) { bandeau('Le temple brille', 'Son gardien danse de joie'); return; }
    if (!ouvert) { const reste = donnees.seuil - dm.faites; sons.verrou(); await dialogue('Le temple est endormi', `Rallume encore ${reste} pierre${reste > 1 ? 's' : ''} de ce monde pour ouvrir la porte. Tu en as déjà ${dm.faites}.`, ["J'y vais"]); return; }
    if (await epreuve(e, dm.questions)) { retirer(o); await cristalGagne(e, x, z); }
  }, { icone: e, type: 'temple' });
}
/** L'épreuve : un mélange de deux éléments, puis jusqu'à trois questions du monde. */
async function epreuve(e, questions) {
  const attendu = EPREUVES[e], [mot, but] = MELANGES[attendu];
  await dialogue("L'épreuve du mélange", `${but} Choisis deux éléments à mélanger.`, ['Je mélange']);
  for (;;) {
    const c = await melange(but); if (!c) return false;
    const m = melanger(...c);
    if ([...c].sort((x, y) => x.localeCompare(y)).join('+') === attendu) { sons.fanfare(); await dialogue('Bravo !', `${NOMS[c[0]]} et ${NOMS[c[1]]} font ${mot}. La porte s'ouvre !`, ['Continuer']); break; }
    sons.verrou(); await dialogue('Joli mélange', `${NOMS[c[0]]} et ${NOMS[c[1]]} font ${m[0]}. Mais ici, il faut autre chose. Essaie encore !`, ['Je réessaie']);
  }
  for (const [i, q] of questions.slice(0, 3).entries()) {
    for (;;) { const r = await dialogue(`Le gardien demande (${i + 1} sur ${Math.min(3, questions.length)})`, q.phrase, ["C'est vrai", "C'est faux"], true); const juste = (r === 0) === q.vrai; envoyer('reponse', { lecon: q.lecon, question: q.q, juste }); if (juste) { sons.piece(); break; } sons.verrou(); await dialogue('Presque !', "Relis bien la phrase, et choisis encore.", ["D'accord"]); }
  }
  return true;
}
async function cristalGagne(e, x, z) {
  donnees.cristaux.push(e); envoyer('cristal', { id: e }); garder(true); parle = true; majInterface();
  const c = D.cristal(D.COULEURS[e], 2.4), y = sol(joueur.x, joueur.z); c.position.set(x, y + 9, z + 5); monde.groupe.add(c); sons.fanfare(); geste('Victory_Cheer');
  await animer(2.4, (k) => { c.rotation.y = k * 12; c.position.set(x + (joueur.x - x) * k, y + 9 - 5.6 * k, z + 5 + (joueur.z - z - 5) * k); });
  eclabousser(joueur.x, y + 3, joueur.z, D.COULEURS[e], 60); parle = false; majHud();
  await dialogue(`Le cristal ${CRISTAL[e]}`, donnees.cristaux.length >= 5 ? "Les cinq lumières sont réunies ! Il en manque une, la plus douce : l'Amour. Son jardin s'est ouvert." : `Tu as rallumé une lumière de l'Arbre-Livre ! Encore ${5 - donnees.cristaux.length} à trouver. Le gardien est réveillé.`, ['Hourra !']);
  await aller(donnees.cristaux.length >= 5 ? 'harmonie' : 'arbre');
}

/** La sixième lumière : l'Amour. Elle ne se gagne pas dans une épreuve, elle réunit les cinq autres. */
async function lumiereAmour() {
  parle = true; majInterface(); const y = sol(joueur.x, joueur.z), rond = ELEMENTS.map((e) => { const c = D.cristal(D.COULEURS[e], 1.3); monde.groupe.add(c); return c; });
  geste('Victory_Cheer'); sons.fanfare();
  await animer(3, (k) => rond.forEach((c, i) => { const a = i / 5 * Math.PI * 2 + k * 9, l = 3.4 * (1 - k * k); c.position.set(joueur.x + Math.cos(a) * l, y + 1 + k * 3.2, joueur.z + Math.sin(a) * l); c.rotation.y = a; }));
  for (const c of rond) monde.groupe.remove(c); for (const e of [...ELEMENTS, 'harmonie']) eclabousser(joueur.x, y + 3.6, joueur.z, D.COULEURS[e], 26);
  parle = false; await dialogue("L'Amour, le sixième élément", 'La Terre, le Feu, l\'Eau, l\'Air et l\'Éther se réunissent. L\'Amour ne bat personne : il relie, et même le Grand Brumeux sourit. Tout ce que tu as appris vit dans l\'Arbre-Livre : c\'est la connaissance.', ['Hourra !']);
  donnees.cristaux.push('harmonie'); envoyer('cristal', { id: 'harmonie' }); garder(true); majHud();
  if (!donnees.eclats.includes('harmonie-roi')) { gagnerPieces(CHEFS.harmonie.pieces); gagnerEclat('harmonie-roi'); } // l'Amour console aussi le Grand Brumeux
  void aller('harmonie', true);
}

async function forets(plan) {
  const [corps] = await Promise.all([sculpte('arbre-livre', 21)]); if (monde.plan !== plan) return;
  const arbre = D.arbreLivre(donnees.cristaux, corps); poser(arbre, 0, 0, corps ? -0.12 : 0, corps ? -0.35 : 0); mur(0, 0, corps ? 6 : 3.5);
  objet(0, corps ? 7 : 4.6, 2.6, ['Entrer', "La maison dans l'arbre"], () => { sons.clic(); envoyer('maison'); }, { icone: 'maison', type: 'maison' });
  // six portes rondes en demi-cercle devant l'arbre : les cinq mondes, et le jardin de l'Amour quand tout est rallumé
  [...ELEMENTS, 'harmonie'].forEach((e, i) => {
    const a = [-1.95, -1.32, -0.72, 0.72, 1.32, 1.95][i], x = Math.sin(a) * 13.5, z = Math.cos(a) * 11.5 + 1.5;
    porte(e, x, z, Math.atan2(-x * 0.7, 19 - z), 0.68, 'Partir');
  });
  const kg = await modele('circuit/stand-jeu', 4.6, true); if (kg && monde.plan === plan) { poser(D.aplatir(kg.objet) || kg.objet, 11.6, 17.6, -1); mur(11.6, 17.6, 1.9); objet(9.7, 18.6, 2.8, ['Ouvrir', 'Le garage des karts'], garage, { icone: 'kart', type: 'garage' }); const e = texte('Le garage', 'des karts', '#d5271f'); e.position.set(11.6, plan.base + 4.6, 17.6); e.scale.multiplyScalar(0.7); monde.groupe.add(horsFilm(e)); }
  await gourmand.porte(plan); // la cantine, au bord du chemin
  if (donnees.jeux.length) { // la porte de tous les jeux, face au garage
    poser(D.porteJeu('#7754bc'), -6.6, 23.6, 1.45).scale.setScalar(1.35); for (const c of [-1.3, 1.3]) mur(-6.6 + Math.cos(1.45) * c, 23.6 - Math.sin(1.45) * c, 0.35); objet(-5.6, 23.6, 2.5, ['Jouer', 'Tous les jeux'], () => menus.jeux(), { icone: 'jeu', type: 'jeu' });
    const e = texte('Tous les jeux', `${donnees.jeux.filter((j) => !j.num && !j.manque).length} ouverts sur ${donnees.jeux.length}`, '#7754bc'); e.position.set(-6.6, plan.base + 5.5, 23.6); e.scale.multiplyScalar(0.7); monde.groupe.add(horsFilm(e));
  }
  if (!equipe.some((a) => a.id === 'luciole')) void (async () => { // Luciole invite au village de la famille
    const g = await gabarit('aventure/famille'); if (!g || monde.plan !== plan) return; const c = cloner(g.scene); c.updateMatrixWorld(true); const o = habiller(normaliser(c, 1.7), 'soeur'); poser(o, -3.4, 11.8, 0.4); mur(-3.4, 11.8, 0.4); const mx = new THREE.AnimationMixer(o); mx.clipAction(g.animations.find((a) => a.name === 'Wave_One_Hand')).play(); monde.mixers.push(mx);
    objet(-3, 12.3, 2.1, ['Suivre', 'Luciole, ta petite sœur'], async () => { sons.clic(); if (await dialogue('Luciole', 'Tout le monde est à la maison ! Tu viens ? Mémé a fait des crêpes.', ['On y va !', 'Plus tard']) === 0) void aller('famille'); }, { icone: 'coeur', type: 'ami' });
  })();
  await Promise.all([['ecureuil', -4.6, 15], ['herisson', 5.6, 8.5], ['lapin', -5.4, 7.5]].filter(([id]) => !equipe.some((a) => a.id === id)).map(([id, x, z]) => animal(id, x, z, '')));
}
const D_NOM = (e) => ({ terre: 'Le monde de la Terre', feu: 'Le monde du Feu', eau: "Le monde de l'Eau", vent: "Le monde de l'Air", air: "Le monde de l'Éther", harmonie: "Le jardin de l'Amour", gourmand: 'Le pays Gourmand' }[e]);
const CRISTAL = { terre: 'de la Terre', feu: 'du Feu', eau: "de l'Eau", vent: "de l'Air", air: "de l'Éther" };
async function jardin(plan) {
  const corps = await sculpte('arbre-livre', 21); if (monde.plan !== plan) return;
  let a, large = 1.6; if (corps) { a = new THREE.Group(); const arbre = D.arbreLivre(ELEMENTS, corps); arbre.scale.setScalar(0.72); a.add(arbre); a.userData.maj = arbre.userData.maj; large = 4.2; const lum = M.lueur?.('#ffe9a8', 13); if (lum) { lum.position.y = 9; a.add(lum); } } else { a = new THREE.Group(); a.add(D.forme('tube', '#a9754a', [0, 3, 0], [1.1, 6.4, 1.1])); ELEMENTS.forEach((e, i) => { const t = i / 5 * Math.PI * 2; a.add(D.forme('boule', D.COULEURS[e], [Math.cos(t) * 2.5, 7.4, Math.sin(t) * 2.5], 2.5, { lueur: 0.35 })); }); }
  poser(a, 0, 0, 0, corps ? -0.25 : 0); mur(0, 0, large);
  await Promise.all(['ours', 'lion', 'chouette', 'tortue', 'lapin', 'ecureuil', 'herisson', 'faon', 'castor', 'blaireau', 'canard', 'souris', 'loup'].map(async (id, i, l) => { const m = await modele(`animaux/${id}`, 1.4), t = i / l.length * Math.PI * 2; if (!m || monde.plan !== plan) return; const x = Math.cos(t) * 7.5, z = Math.sin(t) * 7.5; poser(m.objet, x, z, Math.atan2(x, z)); if (m.anim) { monde.mixers.push(m.anim.mixer); const fete = () => { if (monde?.plan === plan) { m.anim.jouer(['Danse', 'Saut', 'Bravo'][(i + Math.floor(temps)) % 3]); setTimeout(fete, 3500 + i * 330); } }; setTimeout(fete, i * 200); } }));
  objet(0, corps ? 5.6 : 3.4, 3, [donnees.cristaux.includes('harmonie') ? 'Fêter' : 'Allumer', "L'Amour"], async () => { if (!donnees.cristaux.includes('harmonie')) return lumiereAmour(); geste('Bubble_Dance'); sons.fanfare(); for (const e of ELEMENTS) eclabousser((Math.random() - 0.5) * 8, plan.base + 5, (Math.random() - 0.5) * 8, D.COULEURS[e], 24); bandeau('Bravo !', 'La connaissance relie tous les éléments'); }, { icone: 'coeur', type: 'fete' });
}

/** Des éclats de lumière à ramasser, et des Végéfruités qui rechargent les cœurs. */
async function ramasser(plan) {
  const r = graine(plan.rayon + 77), et = await modele('objets/etoile', 0.75), lieux = [];
  for (let i = 0; i < 12; i++) { const [a, b] = plan.chemins[i % plan.chemins.length], t = 0.15 + ((i * 0.37 + r() * 0.2) % 0.75), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = i % 2 ? 1.5 : -1.5; lieux.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * c, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * c]); }
  if (et) lieux.forEach(([x, z], i) => { const id = `${plan.ile ? 'ile' : plan.gourmand ? 'gourmand' : plan.monde}-${i}`; if (donnees.eclats.includes(id)) return; const o = cloner(et.objet), y = plan.hauteur(x, z) + 0.75; o.position.set(x, y, z); monde.groupe.add(horsFilm(o)); monde.lointains.push({ o, d: 45 }); monde.aPrendre.push({ x, z, prendre() { monde.groupe.remove(o); sons.piece(); eclabousser(x, y, z, '#ffd84a', 12); gagnerEclat(id); } }); monde.majs.push((t) => { o.rotation.y = t * 2 + i; o.position.y = y + Math.sin(t * 2 + i) * 0.1; }); });
  if (plan.ile || plan.monde === 'arbre' || plan.monde === 'harmonie') return;
  await Promise.all(plan.lieux.slice(0, 4).map(async (l, i) => { const nom = FRUITS[(i + plan.monde.length * 2) % FRUITS.length], m = await modele(`objets-anim/${nom}`, 0.95), x = l.x + (l.cote > 0 ? 7 : -7) * (plan.gourmand ? 1.45 : 1), z = l.z + 2.6; if (!m || monde.plan !== plan || !auSec(x, z)) return; poser(m.objet, x, z); if (m.anim) monde.mixers.push(m.anim.mixer); monde.lointains.push({ o: m.objet, m: m.anim?.mixer, d: 32 }); const o = objet(x, z, 1.9, ['Goûter', `Un Végéfruité : ${nom}`], () => { retirer(o); m.anim?.jouer('Bravo'); coeurs = 3; majHud(true); sons.piece(); geste('Agree_Gesture'); bandeau('Miam !', 'Tes cœurs sont rechargés'); setTimeout(() => monde.groupe.remove(m.objet), 1800); }, { icone: 'coeur', type: 'fruit' }); }));
}
function gagnerEclat(id) { if (donnees.eclats.includes(id)) return; donnees.eclats.push(id); envoyer('eclat', { id }); garder(true); majHud(true); }

/** Le village de la famille : chacun à sa place, une rangée par génération. On les rencontre tous, puis on range l'arbre généalogique. */
const PLACES_FAMILLE = { meme: [0, -1.2], papi: [-1.7, 2.2], mamie: [1.7, 2.2], papa: [-6.4, 4.4], maman: [-4.4, 4.9], tonton: [4.4, 4.9], tata: [6.4, 4.4], soeur: [-6.6, 8.6], bebe: [-5.2, 9.1], tilleul: [4.6, 9.2], prunelle: [6.2, 8.7], myrtille: [7.6, 8] };
async function village2(plan) {
  const [g, maison, fontaine] = await Promise.all([gabarit('aventure/famille'), sculpte('maison-citrouille', 9), sculpte('fontaine', 3.4)]); if (monde.plan !== plan) return; monde.gens = {};
  if (maison) { poser(maison, 0, -9.5, 0, -0.05); mur(0, -9.5, 4); } if (fontaine) { poser(fontaine, 9, 0, 0, -0.05); mur(9, 0, 2); }
  const enseigne = texte('Chez les Riko', 'quatre générations', '#c43d5e'); enseigne.position.set(0, plan.base + 10.4, -8.5); monde.groupe.add(horsFilm(enseigne));
  if (g) for (const [id, [x, z]] of Object.entries(PLACES_FAMILLE)) {
    const m = membre(id), c = cloner(g.scene); c.updateMatrixWorld(true); const o = habiller(normaliser(c, 1.7), id), cap = Math.atan2(-x * 0.35, 14 - z); o.traverse((q) => { if (q.isMesh) q.receiveShadow = true; }); poser(o, x, z, cap); mur(x, z, 0.45);
    const mx = new THREE.AnimationMixer(o), A = (n) => mx.clipAction(g.animations.find((a) => a.name === n)), repos = A('Idle_11'); repos.play(); repos.time = Math.abs(x * 0.7 + z) % 3; monde.mixers.push(mx); monde.gens[id] = { x, z, t: m.t };
    let salue = 0; const geste2 = (n) => { const a = A(n); a.reset().setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; a.play(); repos.crossFadeTo(a, 0.25, false); setTimeout(() => { repos.reset().play(); a.crossFadeTo(repos, 0.3, false); }, Math.max(700, a.getClip().duration * 1000 - 350)); };
    monde.majs.push((t) => { if (m.dos) o.userData.colonne.rotation.x += m.dos; if (t > salue && !cinema.actif() && Math.hypot(x - joueur.x, z - joueur.z) < 4) { salue = t + 25; geste2('Wave_One_Hand'); } });
    objet(x + Math.sin(cap) * 0.6, z + Math.cos(cap) * 0.6, 2.4, ['Parler', m.nom], async () => { regarder({ x, z }); sons.clic(); geste2('Talk_with_Hands_Open'); await dialogue(`${m.nom}, ${m.role} de Riko`, m.mot, ['Merci !']); if (!donnees.famille.includes(id)) { donnees.famille.push(id); garder(); const reste = Object.keys(PLACES_FAMILLE).filter((k) => !donnees.famille.includes(k)).length; if (reste) { gagnerPieces(3); bandeau('Un portrait de plus !', `Encore ${reste} à rencontrer`); } else { gagnerPieces(20); sons.fanfare(); if (!donnees.eclats.includes('famille')) gagnerEclat('famille'); bandeau('Toute la famille !', "L'arbre généalogique t'attend"); } } }, { icone: 'parler', type: 'ami' });
  }
  poser(D.etabli(), -9, 1, 0.8); mur(-9, 1, 0.9); objet(-8.4, 2, 2.8, ['Ranger', "L'arbre de la famille"], () => menus.arbre(), { icone: 'coeur', type: 'atelier' });
}

/** Le monde se prépare sans être montré, puis tout part d'un coup vers la carte graphique : plus rien à compiler pendant la partie. */
let prepare = false;
async function construire(id, restaurer = false) { prepare = true; try { await batir(id, restaurer); await prechauffer(); } finally { prepare = false; mesure.n = mesure.t = 0; } }
async function prechauffer() {
  const remis = [], images = new Set(), temoin = eclabousser(joueur.x, joueur.y - 30, joueur.z, '#ffffff', 1);
  scene.traverse((m) => {
    if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.castShadow) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); m.updateWorldMatrix(true, false); if (m.geometry.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() < 0.28) m.castShadow = false; } // l'ombre d'un œil ou d'un bouton ne se voit pas
    remis.push([m, m.visible, m.frustumCulled]); m.visible = true; m.frustumCulled = false;
    for (const x of [m.material].flat()) if (x) for (const v of Object.values(x)) if (v?.isTexture && v.image) images.add(v);
  });
  try {
    for (const t of images) renderer.initTexture(t);
    await renderer.compileAsync(scene, camera); renderer.setViewport(0, 0, 2, 2); renderer.render(scene, camera);
  } catch (e) { console.warn('préparation', e); } finally {
    for (const [m, v, f] of remis) { m.visible = v; m.frustumCulled = f; } temoin.t = 9; cadrer();
  }
}
async function batir(id, restaurer = false) {
  if (id === 'gourmand') await gourmand.preparer();
  const ile = id === 'ile' ? reparer(donnees.piste) : null, plan = id === 'grand' ? planGrand(donnees.mondes) : planifier(id, id === 'gourmand' ? LIEUX_GOURMANDS : (donnees.mondes[id]?.villages || []).map((v) => v.id), ile && { theme: ile.theme, piste: pisteLibre(ile.r), places: emplacements(ile.r) }), peau = plan.monde, style = D.STYLES[peau];
  if (monde) { // l'ancien monde rend toute sa mémoire (ce qui sert encore sera renvoyé à la carte graphique)
    scene.remove(monde.groupe); for (const a of equipe) monde.groupe.remove(a.objet);
    monde.groupe.traverse((m) => { if (m.isInstancedMesh) m.dispose(); m.geometry?.dispose(); m.skeleton?.dispose(); if (m.isSprite && m.material.map?.isCanvasTexture) m.material.map.dispose(); m.material?.uniforms?.fond?.value?.dispose(); });
    acteurs = acteurs.filter((a) => { let q = a.objet; while (q.parent) q = q.parent; return q === scene || equipe.some((e) => e.objet === a.objet); });
  }
  monde = { id, plan, piste: plan.piste || (plan.anneau ? pisteAnneau(plan.anneau) : null), groupe: new THREE.Group(), objets: [], murs: [], passerelles: [], feuillages: [], couverts: [], gens: null, majs: [], mixers: [], aPrendre: [], lointains: [], suivis: 0 };
  scene.add(monde.groupe);
  document.body.classList.toggle('gourmand', id === 'gourmand');
  document.body.classList.remove('gourmand-proche');
  grand?.fermer(); ambiance.intensity = 0.95; soleil.intensity = 3.1;
  scene.fog = new THREE.Fog(style.brume, plan.grand ? 80 : 38, plan.grand ? 238 : 165); soleil.color.set(style.soleil); ambiance.color.set(style.bas).lerp(new THREE.Color('#ffffff'), 0.55); cam.distance = id === 'arbre' ? 10.5 : id === 'harmonie' ? 10 : id === 'gourmand' ? 10.1 : 8.4; cam.recul = cam.distance; cam.hauteur = id === 'arbre' ? 0.3 : id === 'gourmand' ? 0.32 : 0.38; ambiance.groundColor.set(style.herbe[1]);
  const [voute, sol2] = await Promise.all([M.ciel(peau), M.matiereSol(peau)]);
  monde.ciel = voute; scene.environment?.dispose?.(); scene.environment = M.lumiereDuCiel(renderer, voute).texture; scene.environmentIntensity = 0.55;
  monde.groupe.add(monde.ciel); if (!plan.grand) monde.groupe.add(D.terrain(plan, style, sol2), M.mer(plan, style));
  const pre = plan.grand ? null : { arbre: [1500, [['touffe-herbe', 0.8, 0.85, 0.7], ['touffe-fleurs', 0.2, 0.75, 0.75]]], terre: [2600, [['touffe-herbe', 0.8, 0.9, 0.75], ['touffe-fleurs', 0.2, 0.8, 0.8]]], feu: [420, [['touffe-or', 1, 0.8, 0.7]]], eau: [1500, [['touffe-herbe', 0.8, 0.8, 0.65], ['touffe-fleurs', 0.2, 0.75, 0.75]]], vent: [2800, [['touffe-or', 0.88, 1, 0.95], ['touffe-fleurs', 0.12, 0.8, 0.8]]], harmonie: [1700, [['touffe-herbe', 0.55, 0.8, 0.6], ['touffe-fleurs', 0.45, 0.9, 0.9]]] }[peau];
  if (pre) { const p = await M.prairie(plan, ...pre); monde.groupe.add(p); for (const o of p.children) { const c = o.boundingSphere.center; monde.lointains.push({ o, d: 46, x: c.x, z: c.z }); } }
  const seuil = (plan.portes || []).find((p) => p.id === venu); venu = null; // on ressort devant la porte du monde que l'on quitte
  [joueur.x, joueur.z] = seuil ? [seuil.x + Math.sin(seuil.cap) * 8.5, seuil.z + Math.cos(seuil.cap) * 8.5] : plan.depart; joueur.y = sol(joueur.x, joueur.z); joueur.cap = seuil ? seuil.cap : plan.cap ?? Math.PI; joueur.saut = null; joueur.vehicule = null; cam.lacet = joueur.cap - Math.PI; cam.libre = 0;
  const reprise = restaurer && repriseGrand(plan, donnees.position, id); if (reprise) { joueur.x = reprise.x; joueur.z = reprise.z; joueur.cap = reprise.cap; joueur.y = sol(reprise.x, reprise.z); cam.lacet = reprise.cap - Math.PI; }
  for (const [i, a] of equipe.entries()) { a.x = joueur.x + (i ? 1.4 : -1.4); a.z = joueur.z + 1.4; monde.groupe.add(a.objet); if (a.anim) monde.mixers.push(a.anim.mixer); }
  if (plan.grand) { await Promise.all([grand.batir(plan), route(plan)]); majHud(); fondPlan = null; return; }
  const travaux = [semerDecor(plan, style), ramasser(plan), route(plan), depart(plan), lanternes(plan)];
  travaux.push(jeu.peupler(plan), jeu.fleurs(plan)); if (id === 'arbre') travaux.push(forets(plan)); else if (id === 'famille') travaux.push(village2(plan)); else if (id === 'gourmand') travaux.push(gourmand.batir(plan)); else if (id === 'ile') { travaux.push(jeu.decorer(plan, ile)); { const q = plan.piste.sur(14, 4.4); poser(D.etabli(), q.x, q.z, q.cap + Math.PI * 0.75); mur(q.x, q.z, 0.8); objet(q.x, q.z, 3, ['Construire', 'Ma piste et mes décors'], () => menus.atelier(), { icone: 'outil', type: 'atelier' }); } } else if (id === 'harmonie') travaux.push(jardin(plan), ...(donnees.mondes.harmonie?.villages || []).map((v, i) => village(plan, style, v, plan.lieux[i])));
  else {
    const dm = donnees.mondes[id];
    dm.villages.forEach((v, i) => travaux.push(village(plan, style, v, plan.lieux[i])));
    enigme(plan); travaux.push(quai(plan), leTemple(plan)); brumes(plan, dm.questions);
  }
  plan.seuils.forEach((s, i) => porte(i ? VOISIN[id] : 'grand', s.x, s.z, s.cap, id === 'arbre' ? 0.95 : 0.8, id === 'arbre' ? 'Partir' : 'Traverser'));
  await Promise.all(travaux);
  await pouvoirs?.poser(plan);
  majHud(); dessinerPlan();
}
const placerDepart = () => { [joueur.x, joueur.z] = monde.plan.depart; joueur.y = sol(joueur.x, joueur.z); joueur.cap = Math.PI; cam.lacet = 0; };
const nomDe = (id) => ({ grand: 'Le Grand Monde', arbre: "La forêt de l'Arbre-Livre", famille: 'Le village de la famille', ile: 'Mon île' }[id] || D_NOM(id));
/** Une grande porte ronde vers un autre monde. On la passe à pied ou en kart, ou avec le bouton. */
function porte(id, x, z, cap, echelle = 1, verbe = 'Traverser') {
  const ferme = id === 'harmonie' && donnees.cristaux.length < 5, o = creerPorte(id, { ouverte: !ferme, allumees: donnees.cristaux }), nom = nomDe(id), animee = o.userData.maj;
  o.userData.maj = null; poser(o, x, z, cap, -0.04).scale.setScalar(echelle); monde.majs.push((t, dt) => animee(t, dt, Math.hypot(x - joueur.x, z - joueur.z))); piedsDePorte(mur, x, z, cap, echelle);
  const e = texte(nom, ferme ? 'dort encore' : id === 'grand' ? '36 km de routes' : 'par la porte ronde', LUEURS[id]); e.position.set(x, monde.plan.hauteur(x, z) + 9.3 * echelle, z); e.scale.multiplyScalar(0.72 * Math.max(0.8, echelle)); monde.groupe.add(horsFilm(e));
  const passer = () => { o.userData.passer(); void aller(id); };
  objet(x, z, 2.6 * Math.max(0.85, echelle), ferme ? ['Regarder', "Le jardin de l'Amour dort"] : [verbe, nom], () => (ferme ? dialogue("Le jardin de l'Amour", "Cette porte s'ouvrira quand les cinq lumières brilleront dans l'arbre.", ["D'accord"]) : passer()), { icone: id === 'harmonie' || id === 'famille' ? 'coeur' : id === 'grand' ? 'kart' : id === 'arbre' || id === 'ile' ? 'maison' : id, type: 'arche', monde: id, passe: !ferme });
  return o;
}
let venu = null; // le monde d'où l'on arrive : on ressort devant sa porte
async function aller(id, refaire = false) {
  if (transition || (id === monde.id && !refaire)) return;
  if (id === 'harmonie' && donnees.cristaux.length < 5) { bandeau("Le jardin de l'Amour", 'Il faut les cinq cristaux'); return; }
  garder(true); transition = true; if (jeu.enCourse()) jeu.finirCourse(null); fermerCarte(); sons.portail(); await fondu(true, refaire ? null : id); venu = refaire ? null : monde.id; donnees.monde = id;
  try { await construire(id); } catch (e) { console.error(e); envoyer('erreur', { message: String(e?.message || e) }); }
  envoyer('monde', { id }); await fondu(false, id); transition = false; if (id === 'grand') { donnees.position = positionGrand(monde.plan, joueur); garder(true); } bandeau(monde.plan.nom, conseil()); jeu.ecouter(); sons.ambiance(id); await raconter(id); if (id !== 'arbre' && !donnees.vu) menus.regles();
}
/** La forêt n'est que le début : quand on sait jouer, Riko propose de passer la grande porte (une seule fois). */
async function inviter() {
  if (monde.id !== 'arbre' || donnees.contes.includes('grand') || donnees.contes.includes('porte')) return false; donnees.contes.push('porte'); garder(); if (kart.actif) quitterKart();
  if ((await dialogue('Riko', "Tu vois la grande porte ronde ? Derrière, il y a un seul grand monde : tous les pays y sont reliés par des routes. On y va ?", ['On traverse !', 'Plus tard'])) !== 0) return false;
  void aller('grand'); return true;
}
/** Le conte du monde : tout seul la première fois, puis quand on veut depuis le menu. */
async function raconter(id, encore = false) {
  if (id === 'grand') { if (!cinema || jeu.enCourse()) return; if (kart.actif) quitterKart(); return grand.intro(encore); }
  if (!cinema || jeu.enCourse() || (!encore && donnees.contes.includes(id))) { if (cinema && !encore) void accueillir(id); return; }
  if (kart.actif) quitterKart(); voixDite?.stop(); renard.visible = false; await cinema.jouer(id === 'gourmand' ? gourmand.film : id); renard.visible = true; if (!donnees.contes.includes(id)) { donnees.contes.push(id); garder(true); } if (id === 'arbre' && !donnees.tuto) { await tuto.lancer(); if (await inviter()) return; } bandeau(monde.plan.nom, conseil());
}
/** Ce qu'il faut faire maintenant, en une phrase. */
function conseil() {
  const id = monde.id;
  if (id === 'arbre') return donnees.cristaux.length ? `${donnees.cristaux.length} lumière${donnees.cristaux.length > 1 ? 's' : ''} sur 6 rallumée${donnees.cristaux.length > 1 ? 's' : ''}` : 'Choisis une porte pour partir';
  if (id === 'grand') { const s = grand.suite(); return s ? `Prochaine page : ${s.m.t}` : 'Prends ton kart et explore !'; }
  if (id === 'ile') return Object.keys(reparer(donnees.piste).poses).length ? 'Ta piste, tes décors, tes jeux' : 'Touche « Construire » pour la décorer';
  if (id === 'famille') { const n = Object.keys(PLACES_FAMILLE).length - donnees.famille.length; return n > 0 ? `Encore ${n} personne${n > 1 ? 's' : ''} à rencontrer` : "Range l'arbre de la famille"; }
  if (id === 'gourmand') return gourmand.conseil();
  if (id === 'harmonie') return donnees.cristaux.includes('harmonie') ? "Tous tes amis t'attendent" : 'Allume la sixième lumière, au pied de l\'arbre';
  const d = donnees.mondes[id];
  if (donnees.cristaux.includes(id)) return 'Le temple est rallumé, continue les villages !';
  return d.faites >= donnees.seuil ? 'Le temple est ouvert, au nord !' : `${d.faites} pierre${d.faites > 1 ? 's' : ''} sur ${donnees.seuil} pour ouvrir le temple`;
}

// ---------------------------------------------------------------- effets

const etincelles = [];
let rond = null;
function etincelle() { // un point lumineux, plutôt qu'un carré
  if (rond) return rond; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#ffffffee'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); rond = new THREE.CanvasTexture(c); return rond;
}
const repos3d = []; // les gerbes finies resservent : rien à créer pendant la course
function eclabousser(x, y, z, couleur, n = 24) {
  n = Math.min(n, 64); let e = repos3d.pop();
  if (!e) { const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(192), 3).setUsage(THREE.DynamicDrawUsage)), new THREE.PointsMaterial({ map: etincelle(), size: 0.34, transparent: true, depthWrite: false })); p.frustumCulled = false; e = { p, v: new Float32Array(192) }; }
  const a = e.p.geometry.attributes.position; e.t = 0; e.n = n; e.p.material.color.set(couleur); e.p.material.opacity = 1; e.p.geometry.setDrawRange(0, n);
  for (let i = 0; i < n; i++) { a.setXYZ(i, x, y, z); e.v[i * 3] = (Math.random() - 0.5) * 5; e.v[i * 3 + 1] = 1.5 + Math.random() * 4; e.v[i * 3 + 2] = (Math.random() - 0.5) * 5; }
  a.needsUpdate = true; scene.add(e.p); etincelles.push(e); return e;
}
function majEtincelles(dt) {
  for (let i = etincelles.length - 1; i >= 0; i--) { const e = etincelles[i], a = e.p.geometry.attributes.position; e.t += dt; for (let k = 0; k < e.n * 3; k += 3) { e.v[k + 1] -= 6 * dt; for (let c = 0; c < 3; c++) a.array[k + c] += e.v[k + c] * dt; } a.needsUpdate = true; e.p.material.opacity = Math.max(0, 1 - e.t / 1.3); if (e.t > 1.3) { scene.remove(e.p); etincelles.splice(i, 1); repos3d.push(e); } }
}
function texte(titre, sous, couleur) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = couleur; x.beginPath(); x.roundRect(6, 6, 500, 148, 44); x.fill(); x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center';
  let t = 62; do { x.font = `800 ${t}px Baloo2, sans-serif`; t -= 3; } while (x.measureText(titre).width > 440); x.fillText(titre, 256, 82); x.font = '800 36px Baloo2, sans-serif'; x.fillText(sous, 256, 128);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, fog: false })); s.scale.set(5.4, 1.69, 1); return s;
}

// ---------------------------------------------------------------- Renardeau et la caméra

function geste(nom) { pilote.jouer(nom, { boucle: false }); joueur.geste = 1.1; }
const regarder = (o) => { joueur.cap = Math.atan2(o.x - joueur.x, o.z - joueur.z); };
const angleVers = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

/** Au volant : il tourne en douceur, ralentit dans l'herbe, fonce sur les plaques turbo. */
function conduire(dt, force, mx, my) {
  const volant = reglages?.volant(dt) ?? null, frein = volant !== null && my > 0.45; if (frein) force = 0; // téléphone penché : le rond ne sert plus qu'à avancer et à freiner
  kart.turbo = Math.max(0, kart.turbo - dt); kart.etoile = Math.max(0, kart.etoile - dt);
  const route = monde.plan.auChemin(joueur.x, joueur.z) < 2.6 || kart.turbo > 0 || kart.etoile > 0, max = Math.max(kart.v * (monde.plan.vite || 1), kart.vehicule && !monde.plan.grand ? 6.5 : 0) * (kart.turbo > 0 ? 1.65 : kart.etoile > 0 ? 1.3 : 1) * (route ? 1 : 0.62), but = force < 0.12 ? 0 : (kart.etourdi > 0 ? 0.2 : 1) * max * Math.max(0.45, force);
  joueur.vitesse += (but - joueur.vitesse) * Math.min(1, dt * (but > joueur.vitesse ? (kart.turbo > 0 ? 5 : 1.5) : frein ? 5 : 2.2));
  let d = 0; // le braquage est progressif : pousser un peu de côté tourne un peu
  if (volant !== null) { d = -THREE.MathUtils.clamp(volant + mx * 0.9, -1, 1); joueur.cap += d * kart.t * 0.85 * Math.min(1, joueur.vitesse / 4) * dt; }
  else if (force >= 0.12) { d = Math.atan2(mx, my) + cam.lacet - joueur.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); joueur.cap += THREE.MathUtils.clamp(d / 0.4, -1, 1) * kart.t * (joueur.vitesse < 3 ? 1.7 : 1) * dt; }
  kart.penche += ((Math.max(-1, Math.min(1, d * 1.4)) * Math.min(1, joueur.vitesse / 8)) - kart.penche) * Math.min(1, dt * 6);
  if (!kart.vehicule || kart.vehicule.ch) sons.moteur(joueur.vitesse, { pousse: but > joueur.vitesse + 0.3, herbe: !route, derape: Math.abs(kart.penche) > 0.6 && joueur.vitesse > 6 });
  if (joueur.vitesse > 3 && (kart.roule += dt) > 0.09) { kart.roule = 0; const c = kart.etoile > 0 ? ['#ff6b6b', '#ffe35c', '#7fe08a', '#5cb8ff', '#b48cff'][Math.floor(temps * 12) % 5] : kart.turbo > 0 ? '#ffb02e' : D.STYLES[monde.plan.monde].chemin; if (route ? kart.turbo > 0 || kart.etoile > 0 || Math.abs(kart.penche) > 0.45 : true) eclabousser(joueur.x - Math.sin(joueur.cap) * 1.2, joueur.y + 0.25, joueur.z - Math.cos(joueur.cap) * 1.2, c, 5); }
}
async function prendreKart(id = donnees.kart || 'renardeau') {
  const w = VEHICULES.find((x) => x.id === id), k = w || K.KARTS.find((x) => x.id === id) || K.KARTS[0]; if (w) k.fichier = `vehicule:${w.id}`;
  if (kart.fichier !== k.fichier) {
    const m = w ? { objet: creerVehicule(w.id), anim: null } : (await modele(k.fichier, 2.7, true)) || (await modele(K.KARTS[0].fichier, 2.7, true)); if (!m) return;
    if (kart.objet) scene.remove(kart.objet); m.objet.visible = false; Object.assign(kart, { objet: m.objet, anim: m.anim, fichier: k.fichier, h: new THREE.Box3().setFromObject(m.objet).getSize(new THREE.Vector3()).y }); scene.add(m.objet);
  }
  Object.assign(kart, { actif: true, id: k.id, v: w ? w.v : K.vitesseDe(k, donnees.moteurs[k.id] || 0), t: k.t, turbo: 0, etoile: 0, vehicule: w || null }); coiffer(!!w?.casque); kart.objet.visible = true; joueur.geste = 0; joueur.vitesse = 0; kart.anim?.jouer('Repos'); if (!w || w.ch) { sons.demarrage(); setTimeout(() => { if (kart.actif) sons.klaxon(); }, 900); } else sons.piece(); $('#kart').classList.add('ici');
  eclabousser(joueur.x, joueur.y + 0.8, joueur.z, '#ffffff', 26); for (const a of equipe) a.objet.visible = false; jeu.majBoutons(); reglages.caler(); reglages.appliquer();
}
function quitterKart() { if (!kart.actif) return; kart.actif = false; coiffer(false); reglages.appliquer(); kart.objet.visible = false; joueur.vitesse = 0; sons.moteur(0); $('#kart').classList.remove('ici'); eclabousser(joueur.x, joueur.y + 0.8, joueur.z, '#ffffff', 20); for (const a of equipe) { a.x = joueur.x; a.z = joueur.z; a.objet.visible = true; } jeu.majBoutons(); if (jeu.enCourse()) jeu.finirCourse(null); }

/** Assis dans le kart : les jambes pliées, les mains vers le volant (par-dessus l'animation, sans changer le modèle). */
const squelettes = new WeakMap();
function osDe(corps) {
  let OS = squelettes.get(corps);
  if (!OS) {
    OS = {};
    squelettes.set(corps, OS);
    corps.traverse((o) => {
      if (o.isBone) OS[o.name.replace(/^mixamorig/, '')] = o;
    });
  }
  return OS;
}
let chapeau = null;
/** Le casque suit la tête : obligatoire en trottinette, à vélo et à moto. */
function coiffer(oui) {
  if (!oui) { if (chapeau) chapeau.visible = false; return; } if (!chapeau) { const os = osDe(g3d).Head; if (!os) return; renard.updateMatrixWorld(true); const e = os.getWorldScale(new THREE.Vector3()).x, r = renard.scale.x; chapeau = new THREE.Group(); const c = casque(CASQUE.r); c.position.set(0, CASQUE.y, CASQUE.z); chapeau.add(c); chapeau.scale.setScalar(r / e); os.add(chapeau); chapeau.quaternion.copy(os.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(renard.getWorldQuaternion(new THREE.Quaternion()))); } chapeau.visible = true;
}
const CASQUE = { r: 0.33, y: 0.2, z: 0.02 };
function asseoir(corps = g3d, w = corps === g3d ? kart.vehicule : null) {
  const OS = osDe(corps);
  const plier = (n, x, y = 0, z = 0) => OS[n]?.rotateX(x).rotateY(y).rotateZ(z);
  if (w && w.pose !== 'assis') { // debout sur la trottinette, à cheval sur le vélo ou la moto : les mains vont au guidon
    const T = kart.objet?.userData.tour || 0; for (const [c, m] of [['Left', 1], ['Right', -1]]) {
      if (w.pose === 'debout') { plier(`${c}UpLeg`, m * 0.16); plier(`${c}Leg`, 0.12); } else if (w.pose === 'velo') { const a = Math.cos(T + (m > 0 ? 0 : Math.PI)); plier(`${c}UpLeg`, -0.95 - a * 0.36, 0, m * 0.06); plier(`${c}Leg`, 1.15 + a * 0.38); } else { plier(`${c}UpLeg`, -1.05, 0, m * 0.34); plier(`${c}Leg`, 1.2); }
      plier(`${c}Arm`, 0.75, 0, m * -0.35); plier(`${c}ForeArm`, 0.2, 0, m * 0.5);
    } return;
  }
  for (const [c, m] of [['Left', 1], ['Right', -1]]) { plier(`${c}UpLeg`, -1.35, 0, m * 0.12); plier(`${c}Leg`, 1.25); plier(`${c}Arm`, 0.75, 0, m * -0.35); plier(`${c}ForeArm`, 0.2, 0, m * 0.5); }
}

// ---------------------------------------------------------------- pièces, turbos, boîtes surprises

let geoPiece = null;
function pieceOr() {
  if (geoPiece) return geoPiece;
  const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, l = i % 2 ? 0.145 : 0.32; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * l, -Math.sin(a) * l); }
  const et = new THREE.ExtrudeGeometry(e, { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1), t = new THREE.TorusGeometry(0.42, 0.07, 6, 20), c = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20).rotateX(Math.PI / 2);
  geoPiece = D.fusionner([et, t, c]); const N = geoPiece.attributes.position.count, k = et.toNonIndexed ? (et.index ? et.toNonIndexed() : et).attributes.position.count : 0, a = new THREE.Color('#ffeaa0'), b = new THREE.Color('#ffb412'), v = new Float32Array(N * 3); for (let i = 0; i < N; i++) (i < k ? a : b).toArray(v, i * 3); geoPiece.setAttribute('color', new THREE.BufferAttribute(v, 3)); return geoPiece; // l'étoile est plus claire que la pièce
}
/** Des lanternes le long des chemins et sur les places. */
async function lanternes(plan) {
  const l = await sculpte('lanterne', 1.9); if (!l || monde.plan !== plan) return;
  l.traverse((m) => { if (m.isMesh) { m.material.emissiveMap = m.material.map; m.material.emissive.set('#ffb347'); m.material.emissiveIntensity = 0.5; } });
  for (const [a, b] of plan.chemins) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let s = 7, k = 0; s < d - 5; s += 13, k++) { const c = k % 2 ? 2.5 : -2.5, x = a[0] + (b[0] - a[0]) * s / d - (b[1] - a[1]) / d * c, z = a[1] + (b[1] - a[1]) * s / d + (b[0] - a[0]) / d * c; if (!auSec(x, z) || plan.auChemin(x, z) < 1.7 || (plan.anneau && Math.abs(Math.hypot(x, z) - plan.anneau) < 4) || monde.murs.some(([mx, mz, r]) => Math.hypot(mx - x, mz - z) < r + 1.2)) continue; caches(poser(cloner(l), x, z, 0, -0.05), 46); mur(x, z, 0.4); } }
}
async function route(plan) {
  const o = plan.objets || K.objetsDeRoute(plan, monde.piste), n = o.pieces.length, m = new THREE.InstancedMesh(pieceOr(), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.25, emissive: '#b06a10', emissiveIntensity: 0.4, envMapIntensity: 1.5 }), Math.max(1, n));
  m.frustumCulled = false; monde.groupe.add(horsFilm(m)); const P = o.pieces.map(([x, z]) => ({ x, z, y: plan.hauteur(x, z) + 0.75, prise: -99 })), ob = new THREE.Object3D();
  monde.majs.push((t) => { // seules les pièces proches tournent
    const portee = jeu.aimant() ? 6 : kart.actif ? 1.75 : 1.15;
    let vues = 0; P.forEach((p, i) => { const d = Math.hypot(p.x - joueur.x, p.z - joueur.z), la = t - p.prise > 45; if (la && d < portee && Math.abs(p.y - joueur.y) < 2.4 && !transition) { p.prise = t; gagnerPieces(1); eclabousser(p.x, p.y, p.z, '#ffd84a', 7); } if (d > 55 || t - p.prise <= 45) return; ob.position.set(p.x, p.y + Math.sin(t * 3 + i) * 0.07, p.z); ob.rotation.y = t * 3.2 + i * 0.5; ob.updateMatrix(); m.setMatrixAt(vues++, ob.matrix); }); m.count = vues; m.instanceMatrix.needsUpdate = true;
  });
  const [tu, bo] = await Promise.all([modele('aventure/piste-turbo', 2.6, true).then((x) => x || modele('circuit/plaque-turbo', 2.6, true)), modele('aventure/boite-surprise', 1.3).then((x) => x || modele('circuit/boite-surprise', 1.2))]);
  if (monde.plan !== plan) return;
  // les tremplins : le kart s'envole, et retombe un peu plus loin sur la piste
  const tr = monde.piste && await sculpte('piste-tremplin', 1.75); if (monde.plan !== plan) return;
  if (tr) for (const f of o.tremplins) { const p = monde.piste.sur(f), x = cloner(tr); poser(x, p.x, p.z, p.cap, 0); let pret = 0; monde.majs.push((t) => { if (!kart.actif || joueur.saut || t < pret || joueur.vitesse < 5) return; const l = monde.piste.lire(joueur.x, joueur.z), d = l.s - f; if (Math.abs(d) > 1.5 || Math.abs(l.ecart) > 3.2 || Math.cos(joueur.cap - p.cap) < 0.6) return; pret = t + 2; const but = monde.piste.sur(l.s + 8 + joueur.vitesse * 0.5, l.ecart * 0.7), dist = Math.hypot(but.x - joueur.x, but.z - joueur.z); joueur.saut = { x0: joueur.x, z0: joueur.z, y0: joueur.y, x1: but.x, z1: but.z, y1: sol(but.x, but.z), t: 0, duree: dist / Math.max(9, joueur.vitesse), h: 2 + joueur.vitesse * 0.09 }; joueur.cap = but.cap; sons.turbo(); eclabousser(joueur.x, joueur.y + 0.6, joueur.z, '#fff4dc', 18); if (!jeu.enCourse()) bandeau('Quel saut !', 'Le tremplin t\'envoie dans les airs'); }); }
  if (tu) for (const p of o.turbos) { const x = cloner(tu.objet); poser(x, p.x, p.z, p.cap, plan.grand ? 0.1 : 0.03); if (plan.grand) caches(x, 150); let pret = 0; monde.majs.push((t) => { if (kart.actif && t > pret && Math.hypot(p.x - joueur.x, p.z - joueur.z) < 1.9) { pret = t + 1.5; kart.turbo = 1.5; sons.turbo(); } }); }
  if (bo) for (const p of o.boites) { const x = cloner(bo.objet); poser(x, p.x, p.z, 0, 0.45); if (plan.grand) { x.visible = false; const g = new THREE.Group(); monde.groupe.remove(x); g.add(x); monde.groupe.add(g); monde.lointains.push({ o: g, d: 120, x: p.x, z: p.z }); } const y = x.position.y; let libre = 0; monde.majs.push((t) => { x.visible = t > libre; x.rotation.y = t * 1.3; x.position.y = y + Math.sin(t * 2 + p.x) * 0.12; if (x.visible && Math.hypot(p.x - joueur.x, p.z - joueur.z) < (kart.actif ? 1.5 : 1.2) && !transition) { libre = t + 7; jeu.surprise(p.x, y + 0.6, p.z); } }); }
}
function gagnerPieces(n) { donnees.pieces += n; sons.piece(); $('#pieces b').textContent = donnees.pieces; const p = $('#pieces'); p.classList.remove('bouge'); void p.offsetWidth; p.classList.add('bouge'); garder(); }
/** Range dans le sac les crédits et les objets gagnés avec les devoirs (lib/data/devoirs.dart), une seule fois chacun. Un objet déjà à lui est remplacé par son prix. Renvoie la phrase à montrer. */
function rangerCadeaux() { const a = rangerDevoirs(), b = offrirTout(); return b || a; }
/** La carte suprême (lib/widgets/fin_du_jeu.dart) offre tous les karts, les artefacts et l'équipement, une seule fois. */
function offrirTout() {
  if (!donnees.fin) return ''; let neuf = false; const moteurs = donnees.moteurs || (donnees.moteurs = {});
  for (const k of K.KARTS) { if (!donnees.karts.includes(k.id)) { donnees.karts.push(k.id); neuf = true; } if ((moteurs[k.id] || 0) < 3) { moteurs[k.id] = 3; neuf = true; } }
  for (const x of ARTEFACTS) if (!donnees.artefacts.includes(x.id)) { donnees.artefacts.push(x.id); neuf = true; }
  for (const e of ['baskets', 'ressorts']) if (donnees[e] < 3) { donnees[e] = 3; neuf = true; }
  if (neuf) garder(); return neuf ? 'Tout est débloqué ! Les karts, les chaussures et les artefacts sont à toi.' : '';
}
function rangerDevoirs() {
  const neufs = (donnees.cadeaux || []).filter((c) => c.n > donnees.devoirs); if (!neufs.length) return ''; let pieces = 0; const objets = [];
  for (const c of neufs) {
    pieces += c.pieces; if (!c.sorte) continue; const liste = { kart: donnees.karts, artefact: donnees.artefacts }[c.sorte];
    if (liste ? !liste.includes(c.cle) : donnees[c.sorte] < 3) { if (liste) liste.push(c.cle); else donnees[c.sorte] += 1; objets.push(c.nom); } else pieces += c.prix;
  }
  donnees.pieces += pieces; donnees.devoirs = Math.max(...neufs.map((c) => c.n)); garder(); return `+ ${pieces} pièces${objets.length ? ` et ${objets.join(', ')}` : ''}`;
}
// Les petites actions sont regroupées ; les récompenses, changements de page
// et suspensions envoient le sac immédiatement. Le délai ne doit jamais perdre
// une mission ou une découverte si l'enfant ferme l'aventure.
let dernierCheckpoint = 0;
function memoriserPosition() {
  if (!monde?.plan?.grand || prepare || transition || cinema?.actif() || jeu?.enCourse() || globalThis.__film) return false;
  const p = positionGrand(monde.plan, joueur, monde.id); if (!p) return false;
  const a = donnees.position;
  if (a && a.monde === p.monde && Math.hypot(a.x - p.x, a.z - p.z) < 1 && Math.abs(a.cap - p.cap) < 0.25) return false;
  donnees.position = p; return true;
}
function flush() { if (memoriserPosition() || finPieces) garder(true); }
function garder(immediat = false) {
  if (!donnees) return;
  memoriserPosition();
  clearTimeout(finPieces); finPieces = 0;
  const envoi = () => { finPieces = 0; envoyer('sac', { sac: Object.fromEntries(['pieces', 'depense', 'karts', 'kart', 'artefacts', 'coupes', 'contes', 'vu', 'piste', 'famille', 'moteurs', 'baskets', 'ressorts', 'tuto', 'devoirs', 'missions', 'position'].filter((k) => donnees[k] != null).map((k) => [k, donnees[k]])) }); };
  if (immediat) envoi(); else finPieces = setTimeout(envoi, 900);
}
const etoiles = () => Math.max(0, (donnees.etoiles || 0) + donnees.eclats.length - donnees.depense);

// ---------------------------------------------------------------- la ligne de départ (la course est dans aventure-jeu.js)

async function depart(plan) {
  if (!monde.piste) return;
  const p = monde.piste.sur(0), beau = await sculpte('piste-depart', 7.66), m = beau ? null : await modele('circuit/ligne-depart', 7.4, true); if (monde.plan !== plan) return;
  if (beau) { poser(beau, p.x, p.z, p.cap, -0.125); for (const c of [-4.3, 4.3]) mur(p.x + Math.cos(p.cap) * c, p.z - Math.sin(p.cap) * c, 0.8); }
  if (m) { // son socle est enfoncé : la piste affleure le sol
    const u = D.aplatir(m.objet) || m.objet; u.updateMatrixWorld(true); const haut = new THREE.Raycaster(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, -1, 0)).intersectObject(u, true)[0]?.point.y ?? 0; poser(u, p.x, p.z, p.cap, 0.04 - haut);
  }
  objet(p.x, p.z, 3.4, ['Faire la course', 'contre trois amis'], () => menus.courses(), { icone: 'kart', type: 'course' });
}

// ---------------------------------------------------------------- le garage

function garage() {
  if (parle || transition) return; parle = true; majInterface(); sons.clic(); const l = $('#karts'), dit = (t) => { $('#mot').textContent = t; };
  const payer = (prix) => { if (donnees.pieces < prix) { sons.verrou(); dit(`Il te manque ${prix - donnees.pieces} pièces. Ramasse-les sur les routes !`); return false; } donnees.pieces -= prix; $('#pieces b').textContent = donnees.pieces; sons.achat(); garder(); return true; };
  const crans = (n) => [0, 1, 2].map((i) => `<s class="${i < n ? 'plein' : ''}"></s>`).join('');
  const dessiner = () => {
    l.replaceChildren(); $('#bourse').textContent = donnees.pieces;
    for (const [id, e] of Object.entries(K.EQUIPEMENT)) { // courir plus vite, sauter plus haut
      const n = donnees[id], b = document.createElement('button'); b.className = 'equip'; b.dataset.e = id; b.innerHTML = `<div class="rond">${svg(id)}</div><span><b>${e.nom}</b><small>${e.mots[Math.min(n, 2)]}</small><i class="crans">${crans(n)}</i></span><em>${n > 2 ? 'au maximum' : `${e.prix[n]} pièces`}</em>`;
      b.onclick = () => { if (n > 2) return; if (payer(e.prix[n])) { donnees[id] = n + 1; garder(); dit(`${e.nom} : niveau ${n + 1} !`); dessiner(); } }; l.append(b);
    }
    for (const k of K.KARTS) {
      const a = k.prix === 0 || donnees.karts.includes(k.id), ici = (donnees.kart || 'renardeau') === k.id, n = donnees.moteurs[k.id] || 0, b = document.createElement('div'); b.className = `kart ${ici ? 'ici' : a ? '' : 'ferme'}`;
      b.innerHTML = `<img src="/aventure/kart-${k.id}.webp" alt=""><span><b>${k.nom}</b><i><u style="width:${Math.min(100, (K.vitesseDe(k, n) - 9) * 14.5)}%"></u></i><small>${K.chevaux(k, n)} chevaux</small></span><p><button class="prendre">${ici ? 'choisi' : a ? 'prendre' : `${k.prix} pièces`}</button>${a && n < 3 ? `<button class="moteur">+${K.MOTEUR.ch} ch · ${K.MOTEUR.prix[n]} ●</button>` : a ? '<small>moteur au maximum</small>' : ''}</p>`;
      b.querySelector('.prendre').onclick = () => { if (!a) { if (!payer(k.prix)) return; donnees.karts.push(k.id); dit(`${k.nom} est à toi !`); } else sons.piece(); donnees.kart = k.id; garder(); dessiner(); if (kart.actif) void prendreKart(); };
      const m = b.querySelector('.moteur'); if (m) m.onclick = () => { if (!payer(K.MOTEUR.prix[n])) return; donnees.moteurs[k.id] = n + 1; garder(); dit(`Moteur renforcé : ${K.chevaux(k, n + 1)} chevaux !`); dessiner(); if (kart.actif && kart.id === k.id) void prendreKart(); };
      l.append(b);
    }
  };
  dit('Plus un moteur a de chevaux, plus le kart va vite. Les pièces se gagnent sur les routes et dans les courses.'); dessiner(); $('#garage').classList.add('la');
}
function fermerGarage() { $('#garage').classList.remove('la'); parle = false; majInterface(); }

/** L'ouverture du jeu : la chanson de L'école de Riko, avec ses paroles (tool/serie/episodes/generique.mjs), au-dessus de la forêt. */
const PAROLES = [[4, "Une feuille tombe, un nom s'envole !", 'macro2'], [8.06, "Vite, on court, tous à l'école !", 'eleve'], [12.02, 'Dans la forêt, y a un secret,', 'large'], [15.88, 'Viens, Lina ! Viens, Noé !', 'eleve'], [19.4, "La Terre, le Feu, l'Eau et l'Air,", 'survol'], [23.1, "L'Éther, l'Amour et la Lumière !", 'monte'], [28, "L'école de Riko, hé ! ho !", 'eleve'], [31.48, 'Sept éléments, sept grands cadeaux !', 'large2'], [35.48, 'On cherche, on tombe, on rit encore,', 'macro2'], [38.3, "Et ce qu'on sait nous rend plus forts !", 'monte'], [41.93, 'Une princesse à délivrer !', 'ciel']];
const OUVERTURE = { titre: 'Riko et les six éléments', sous: "L'école de Riko présente", musique: 'ouverture', attend: true, eleve: true, debut: PAROLES[0][0], plans: PAROLES.map(([a, t, plan], i) => ({ p: plan, t: `♪ ${t} ♪`, d: (PAROLES[i + 1]?.[0] ?? 46) - a })) };

let foulee = 0;
function bouger(dt) {
  if (joueur.vehicule && !joueur.vehicule.userData.conduire) return;
  joueur.geste = Math.max(0, joueur.geste - dt);
  let mx = manche.x, my = manche.y;
  if (touches.size) { mx = (touches.has('ArrowRight') ? 1 : 0) - (touches.has('ArrowLeft') ? 1 : 0); my = (touches.has('ArrowDown') ? 1 : 0) - (touches.has('ArrowUp') ? 1 : 0); }
  let force = Math.min(1, Math.hypot(mx, my));
  if (force > 0.3 && !parle) joueur.geste = 0; // dès qu'on pousse le rond, il repart : un geste ne bloque jamais
  if (parle || transition || joueur.geste > 0) force = 0;
  if (joueur.vehicule) { joueur.geste = 0; if (pilote.courante !== REPOS && !parle) pilote.jouer(REPOS); return joueur.vehicule.userData.conduire(dt, mx, my, force, cam.lacet); } // le bateau et la montgolfière du Grand Monde
  const max = (VITESSE.course + donnees.baskets * K.EQUIPEMENT.baskets.gain) * (joueur.elan > 0.9 ? VITESSE.sprint : 1), but = force <= 0 ? 0 : force < 0.45 ? VITESSE.pas + (VITESSE.trot - VITESSE.pas) * force / 0.45 : VITESSE.trot + (max - VITESSE.trot) * Math.min(1, (force - 0.45) / 0.45); joueur.elan = force > 0.92 && !kart.actif && joueur.vitesse > 3 ? (joueur.elan || 0) + dt : 0; // à fond un moment : il sprinte
  if (joueur.elan > 0.9 && Math.floor(temps * 7) !== Math.floor((temps - dt) * 7)) eclabousser(joueur.x, joueur.y + 0.1, joueur.z, '#fff4dc', 3);
  if (kart.actif) conduire(dt, force, mx, my); else joueur.vitesse += (but - joueur.vitesse) * doux(but > joueur.vitesse ? 11 : 14, dt);
  if (force > 0 && !kart.actif) joueur.cap = angleVers(joueur.cap, Math.atan2(mx, my) + cam.lacet, doux(17, dt));
  if (joueur.saut) { // il saute tout seul une marche ou un petit vide
    const s = joueur.saut; s.t += dt / s.duree; const k = Math.min(1, s.t); joueur.x = s.x0 + (s.x1 - s.x0) * k; joueur.z = s.z0 + (s.z1 - s.z0) * k; joueur.y = s.y0 + (s.y1 - s.y0) * k + Math.sin(k * Math.PI) * s.h; if (k >= 1) joueur.saut = null;
  } else if (joueur.vitesse > 0.15) {
    const dx = Math.sin(joueur.cap), dz = Math.cos(joueur.cap), pas = joueur.vitesse * dt;
    const libre = (x, z) => { const y = sol(x, z); return y > monde.plan.mer + 0.35 && y - joueur.y < (kart.actif ? 0.6 : 0.42) && joueur.y - y < (kart.actif ? 0.9 : 0.6); };
    const essai = (ax, az) => { const x = joueur.x + ax * pas, z = joueur.z + az * pas; if (!libre(x, z)) return false; joueur.x = x; joueur.z = z; return true; };
    if (!essai(dx, dz)) {
      let saute = false;
      for (let d = 0.9; d <= (kart.actif && joueur.vitesse > 7 ? 6.5 : 3) && !saute; d += 0.35) { const x = joueur.x + dx * d, z = joueur.z + dz * d, y = sol(x, z); if (y > monde.plan.mer + 0.35 && y - joueur.y < 1.5 && joueur.y - y < 3.2 && Math.abs(y - sol(x + dx * 0.3, z + dz * 0.3)) < 0.5) { joueur.saut = { x0: joueur.x, z0: joueur.z, y0: joueur.y, x1: x, z1: z, y1: y, t: 0, duree: 0.34 + d * 0.09, h: 0.7 + Math.max(0, y - joueur.y) * 0.5 }; saute = true; } }
      if (!saute) { essai(dx, 0) || essai(0, dz); if (kart.actif) joueur.vitesse *= 1 - Math.min(0.9, dt * 3); } // il glisse le long du bord
    }
    for (const [x, z, r] of monde.murs) { const ex = joueur.x - x, ez = joueur.z - z, d = Math.hypot(ex, ez), m = r + (kart.actif ? 0.9 : 0.35); if (d < m && d > 0.001) { const nx = x + ex / d * m, nz = z + ez / d * m; if (auSec(nx, nz)) { joueur.x = nx; joueur.z = nz; } } }
  }
  if (!joueur.saut) joueur.y += (sol(joueur.x, joueur.z) - joueur.y) * doux(20, dt);
  if (kart.actif) { if (pilote.courante !== REPOS) pilote.jouer(REPOS); }
  else if (joueur.air > 0.02) { /* en l'air : il garde sa pose de saut */ }
  else if (joueur.geste <= 0) { const n = joueur.vitesse > 3.6 ? 'Running' : joueur.vitesse > 0.4 ? 'Walking' : REPOS; if (pilote.courante !== n && !(n === REPOS && parle)) pilote.jouer(n, { boucle: true }); if (n !== REPOS && pilote.actions[n]) pilote.actions[n].timeScale = THREE.MathUtils.clamp(joueur.vitesse / (n === 'Running' ? 5.6 : 2.5), 0.75, 1.6); } // ses pas suivent sa vitesse
  if (!kart.actif && joueur.air < 0.02 && !joueur.saut && joueur.vitesse > 0.5) { foulee += joueur.vitesse * dt; if (foulee > (joueur.vitesse > 3.6 ? 1.35 : 0.72)) { foulee = 0; sons.pas(monde.plan.auChemin(joueur.x, joueur.z) < 2 ? monde.id : 'herbe', joueur.vitesse > 3.6); } }
  if (!parle) for (let i = monde.aPrendre.length - 1; i >= 0; i--) { const a = monde.aPrendre[i]; if (Math.hypot(a.x - joueur.x, a.z - joueur.z) < 1.1) { monde.aPrendre.splice(i, 1); a.prendre(); } }
}
function suivre(dt) {
  if (kart.actif) return;
  equipe.forEach((a, i) => {
    const c = i ? 1 : -1, bx = joueur.x - Math.sin(joueur.cap) * 1.7 + Math.cos(joueur.cap) * c * 1.25, bz = joueur.z - Math.cos(joueur.cap) * 1.7 - Math.sin(joueur.cap) * c * 1.25;
    const d = Math.hypot(bx - a.x, bz - a.z), k = doux(d > 3 ? 7 : 3.4, dt);
    a.objet.visible = !joueur.vehicule;
    if (d > 0.35) { const nx = a.x + (bx - a.x) * k, nz = a.z + (bz - a.z) * k; a.objet.rotation.y = angleVers(a.objet.rotation.y, Math.atan2(bx - a.x, bz - a.z), Math.min(1, dt * 8)); if (auSec(nx, nz) || d > 7) { a.x = nx; a.z = nz; } }
    a.objet.position.set(a.x, Math.max(sol(a.x, a.z), monde.plan.mer) + (d > 0.6 ? Math.abs(Math.sin(temps * 10 + i)) * 0.22 : 0), a.z);
  });
}
/** Sa tête ne cache pas la route quand on regarde par ses yeux. */
function voirTete(oui) {
  const t = osDe(g3d).Head;
  if (t) t.scale.setScalar(oui ? 1 : 0.001);
}
/** La vue du conducteur : la caméra est à la place de ses yeux ; on voit ses bras et le capot. */
function conducteur(dt) {
  if (!cam.libre) cam.lacet = angleVers(cam.lacet, joueur.cap - Math.PI, doux(16, dt));
  const a = joueur.cap,
    debout = innerHeight > innerWidth,
    champ = (debout ? 80 : 62) + Math.min(10, Math.max(0, joueur.vitesse - 6) * 0.6);
  if (Math.abs(champ - camera.fov) > 0.05) {
    camera.fov += (champ - camera.fov) * Math.min(1, dt * 5);
    camera.updateProjectionMatrix();
  }
  const y = kart.objet.position.y + YEUX.y;
  cam.haut = cam.haut === undefined || Math.abs(y - cam.haut) > 1.5 ? y : cam.haut + (y - cam.haut) * doux(18, dt); // les bosses sont adoucies
  camera.position.set(joueur.x - Math.sin(a) * YEUX.z, cam.haut, joueur.z - Math.cos(a) * YEUX.z);
  camera.lookAt(
    cam.but.set(camera.position.x - Math.sin(cam.lacet) * 6, cam.haut - 0.95 - (cam.hauteur - 0.36) * 4, camera.position.z - Math.cos(cam.lacet) * 6),
  );
  camera.rotateZ(kart.penche * 0.05);
  cam.cible.set(joueur.x, joueur.y + 1.45, joueur.z);
  monde.ciel.position.set(camera.position.x, 0, camera.position.z);
  eclairer(joueur);
}
const YEUX = { y: 1.5, z: 0.12 };
function filmer(dt) {
  cam.libre = Math.max(0, cam.libre - dt);
  const yeux = kart.actif && reglages.valeurs.vue && !joueur.vehicule;
  if (yeux !== !!cam.yeux) { cam.yeux = yeux; cam.haut = undefined; voirTete(!yeux); if (!yeux) { cam.lacet = joueur.cap - Math.PI; camera.position.set(joueur.x + Math.sin(cam.lacet) * 6, joueur.y + 3.4, joueur.z + Math.cos(cam.lacet) * 6); } }
  if (yeux) return conducteur(dt);
  if (!cam.libre && joueur.vitesse > 1 && !joueur.vehicule && kart.actif) cam.lacet = angleVers(cam.lacet, joueur.cap - Math.PI, doux(2.6, dt));
  else if (!cam.libre && joueur.vitesse > 1 && !joueur.vehicule) { const arriere = Math.abs(Math.sin((joueur.cap - Math.PI - cam.lacet) / 2)) > 0.93; if (!arriere) cam.lacet = angleVers(cam.lacet, joueur.cap - Math.PI, doux(0.95, dt)); }
  if (joueur.vehicule) cam.lacet = angleVers(cam.lacet, joueur.cap - Math.PI, Math.min(1, dt * 1.2));
  const debout = innerHeight > innerWidth, dessous = monde.couverts.some(([x, z, r]) => Math.hypot(x - joueur.x, z - joueur.z) < r); cam.bas = (cam.bas || 0) + ((dessous ? 1 : 0) - (cam.bas || 0)) * Math.min(1, dt * 5); const h = cam.hauteur + (0.1 - cam.hauteur) * cam.bas + (joueur.vehicule?.userData.hauteur ? joueur.vehicule.userData.hauteur - 0.38 : 0); // sous un tunnel, la caméra descend et se rapproche
  // un arbre ou un mur entre la caméra et lui : la caméra se rapproche
  let d = (kart.actif ? 8.6 + (kart.vehicule?.recul || 0) + Math.min(2, joueur.vitesse * 0.1) : joueur.vehicule?.userData.recul || cam.distance) * (debout ? 1 : 0.85);
  const champ = (debout ? 58 : 46) + (monde.id === 'gourmand' && !kart.actif && !joueur.vehicule ? 6 : 0) + (kart.actif ? Math.min(17, Math.max(0, joueur.vitesse - 6) * 0.95) : 0); if (Math.abs(champ - camera.fov) > 0.05) { camera.fov += (champ - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  d += (3.9 - d) * cam.bas;
  if (cam.bas < 0.3 && !joueur.vehicule && !grand?.dedans()) for (const [mx, mz, mr] of monde.murs) { const ex = mx - joueur.x, ez = mz - joueur.z, le = ex * Math.sin(cam.lacet) + ez * Math.cos(cam.lacet), cote = Math.abs(ex * Math.cos(cam.lacet) - ez * Math.sin(cam.lacet)), large = mr + 0.5; if (le > 0.8 && le < d + large && cote < large) d = Math.max(3.1, Math.min(d, le - large * 0.75)); }
  if (!joueur.vehicule) for (const [fx, fz, fr] of monde.feuillages) { const ex = fx - joueur.x, ez = fz - joueur.z, le = ex * Math.sin(cam.lacet) + ez * Math.cos(cam.lacet), cote = Math.abs(ex * Math.cos(cam.lacet) - ez * Math.sin(cam.lacet)); if (le > 0 && le < d + fr && cote < fr) d = Math.max(3.4, Math.min(d, le - Math.sqrt(Math.max(0, fr * fr - cote * cote)))); }
  // elle s'approche en douceur, et attend un peu avant de reculer : plus de va-et-vient en longeant les arbres
  cam.recul ??= d; if (d < cam.recul - 0.05) cam.attend = 0.7; else cam.attend = Math.max(0, (cam.attend || 0) - dt); if (d < cam.recul || !cam.attend) cam.recul += (d - cam.recul) * doux(d < cam.recul ? 6 : 1.6, dt); d = cam.recul;
  const x = joueur.x + Math.sin(cam.lacet) * Math.cos(h) * d, z = joueur.z + Math.cos(cam.lacet) * Math.cos(h) * d;
  // Au Pays Gourmand, cadrer aussi la pierre et sa photo près de l'enfant.
  // Une rotation manuelle ou un déplacement en kart garde la caméra habituelle.
  const focus = monde.id === 'gourmand' && proche?.gourmand && !kart.actif && !joueur.vehicule && !cam.libre && cam.bas < 0.3 ? proche : null;
  cam.cible.lerp(cam.but.set(
    joueur.x + (focus ? (focus.x - joueur.x) * 0.38 : 0),
    joueur.y + 1.45 + joueur.air * 0.35 + (focus ? 0.45 : 0) + (kart.actif ? kart.vehicule?.haut || 0 : 0),
    joueur.z + (focus ? (focus.z - joueur.z) * 0.38 : 0)), doux(12, dt));
  const y = Math.max(cam.cible.y + Math.sin(h) * d + 0.25, sol(x, z) + 0.9);
  camera.position.lerp(cam.but.set(x, y, z), doux(10, dt)); camera.lookAt(cam.cible);
  monde.ciel.position.set(camera.position.x, 0, camera.position.z);
  eclairer(joueur);
}
const versSoleil = new THREE.Vector3(-11, 19, 9), droiteS = new THREE.Vector3(0, 1, 0).cross(versSoleil).normalize(), hautS = versSoleil.clone().cross(droiteS).normalize(), posS = new THREE.Vector3();
/** Le soleil suit le joueur par pas d'un point d'ombre exactement : le bord des ombres ne scintille plus. */
function eclairer({ x, y, z }) {
  posS.set(x, y, z); const pas = 32 / 1024; for (const axe of [droiteS, hautS]) { const d = posS.dot(axe); posS.addScaledVector(axe, Math.round(d / pas) * pas - d); }
  soleil.position.copy(posS).add(versSoleil); soleil.target.position.copy(posS); soleil.target.updateMatrixWorld(); }

// ---------------------------------------------------------------- interface (HTML par-dessus la scène)

const ICONES = {
  baskets: '<path d="M4 33V17l9 4 6-7 5 7 15 6c4 2 5 5 5 9H4z" fill="#fff"/><path d="M4 38h40v4H4z" fill="#ffd23d"/><path d="M20 19l4 4M25 21l4 4" stroke="#23324a" stroke-width="2.500"/>',
  ressorts: '<path d="M12 6h24v6H12zM12 36h24v6H12z" fill="#fff"/><path d="M14 14l20 5-20 5 20 5-20 5" stroke="#ffd23d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  conte: '<path d="M5 12h38v26H5z" fill="#fff"/><path d="M20 18v14l12-7z" fill="#b0416b"/><path d="M5 12l6-7h6l-6 7zM19 12l6-7h6l-6 7zM33 12l6-7h4v5l-2 2z" fill="#fff"/>',
  outil: '<path d="M31 6a11 11 0 0 0-10 15L6 36l6 6 15-15a11 11 0 0 0 14-14l-7 7-6-1-1-6 7-7a11 11 0 0 0-3 0z" fill="#fff"/>',
  kart: '<circle cx="12" cy="36" r="7" fill="#fff"/><circle cx="37" cy="36" r="7" fill="#fff"/><path d="M4 31c0-6 5-8 11-8l4-9h8l2 9h9c5 0 7 3 7 8h-3a8 8 0 0 0-14 2H20a8 8 0 0 0-15-2z" fill="#fff"/><path d="M29 13l7-3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  porte: '<circle cx="24" cy="23" r="14" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="11 3.700"/><circle cx="24" cy="23" r="6" fill="#fff"/><path d="M8 42h32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  gourmand: '<path d="M13 6v13c0 4 2 6 5 6v17M9 6v11M18 6v11" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M33 42V27c-5-2-7-6-7-11 0-6 3-10 7-10s7 4 7 10c0 5-2 9-7 11z" fill="#fff" stroke="#fff" stroke-width="2"/>',
  livre: '<path d="M4 10c7-3 13-2 20 2 7-4 13-5 20-2v27c-7-3-13-2-20 2-7-4-13-5-20-2z" fill="#fff"/><path d="M24 12v27" stroke="#c9d3e2" stroke-width="3"/>',
  jeu: '<path d="M14 14h20c8 0 11 6 11 13s-3 9-7 9-5-5-9-5H19c-4 0-5 5-9 5s-7-2-7-9 3-13 11-13z" fill="#fff"/><path d="M15 19v8M11 23h8" stroke="#23324a" stroke-width="3"/><circle cx="32" cy="21" r="2.500" fill="#23324a"/><circle cx="36" cy="26" r="2.500" fill="#23324a"/>',
  parler: '<path d="M8 8h32a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H24l-10 9v-9H8a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z" fill="#fff"/>',
  brume: '<path d="M13 37a9 9 0 0 1-1-18 12 12 0 0 1 23-2 10 10 0 0 1 0 20z" fill="#fff"/><circle cx="19" cy="27" r="2.600" fill="#23324a"/><circle cx="29" cy="27" r="2.600" fill="#23324a"/>',
  coffre: '<path d="M6 21c0-9 5-12 18-12s18 3 18 12v2H6z" fill="#fff"/><path d="M6 26h36v14H6z" fill="#fff"/><rect x="20" y="22" width="8" height="10" rx="2" fill="#e8a51a"/>',
  papier: '<path d="M4 24 44 7 32 41l-9-11z" fill="#fff"/><path d="M44 7 23 30v10" stroke="#23324a" stroke-width="2.500" fill="none"/>',
  maison: '<path d="M24 5 4 23h6v19h10V30h8v12h10V23h6z" fill="#fff"/>', coeur: '<path d="M24 42C8 30 4 22 4 16a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 6-4 14-20 26z" fill="#fff"/>',
  etoile: '<path d="m24 4 6 13 14 1.600-10.400 9.600L36.500 42 24 35 11.500 42l2.900-13.800L4 18.600 18 17z" fill="#fff"/>',
  terre: '<path d="M4 38 17 15l8 12 6-9 13 20z" fill="#fff"/>', feu: '<path d="M25 4c3 9 13 13 13 25a14 14 0 0 1-28 0c0-7 4-10 6-15 2 3 3 5 5 6 2-5 3-9 4-16z" fill="#fff"/>',
  eau: '<path d="M24 4c7 11 14 18 14 26a14 14 0 0 1-28 0C10 22 17 15 24 4z" fill="#fff"/>', air: '<g fill="#fff"><path d="M24 5l4.500 13.500L42 23l-13.500 4.500L24 41l-4.500-13.500L6 23l13.500-4.500z"/><path d="M39 5l1.600 4.400L45 11l-4.400 1.600L39 17l-1.600-4.400L33 11l4.400-1.600z"/><path d="M9 33l1.300 3.700L14 38l-3.700 1.300L9 43l-1.300-3.700L4 38l3.700-1.300z"/></g>',
  vent: '<g fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"><path d="M4 18h24a6 6 0 1 0-6-6"/><path d="M4 27h34a6 6 0 1 1-6 6"/><path d="M4 36h16a5 5 0 1 1-5 5"/></g>',
};
const svg = (n) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONES[n] || ICONES.etoile}</svg>`;
const ecrire = (n, t) => { n.textContent = t; return n; };
let finBandeau = 0;
function bandeau(titre, sous) { ecrire($('#titre'), titre); ecrire($('#sous'), sous); $('#bandeau').classList.add('la'); finBandeau = temps + (monde?.id === 'gourmand' ? 2.8 : 4.2); }
/** Demande à l'application si cette phrase est enregistrée (assets/voix/index.json) ; elle répond par `aventure.voix`. Sinon la phrase se lit. Seule la première ligne est dite. */
let phraseDite = '', voixDite = null;
function parler(phrase) {
  voixDite?.stop();
  voixDite = null;
  phraseDite = String(phrase).split('\n')[0];
  if (phraseDite) envoyer('dit', { texte: phraseDite });
}
/** En arrivant dans un monde déjà raconté, Riko présente un de ses villages, chaque fois un autre. */
let tourAccueil = 0;
async function accueillir(id) {
  const v = donnees.mondes[id]?.villages;
  if (!v?.length || jeu.enCourse()) return;
  const x = v[tourAccueil++ % v.length].id,
    b = (await enregistrement(`presente-${x}`)) || (await enregistrement(`salle-${x}`));
  if (b && monde.id === id && !parle && !transition && !cinema.actif()) {
    voixDite?.stop();
    voixDite = dire(b);
  }
}
/** Une question ou une phrase, avec un ou deux gros boutons ; renvoie le numéro du bouton. */
/** `question` : true pour vrai ou faux (vert et rouge), 'choix' pour des réponses de la même couleur, l'une sous l'autre. */
function dialogue(qui, phrase, boutons, question = '') {
  parle = true; majInterface(); parler(phrase); const p = $('#parole'); ecrire($('#qui'), qui); ecrire($('#phrase'), phrase); p.classList.toggle('question', !!question); p.classList.toggle('choix', question === 'choix' || boutons.length > 3); const b = $('#choix'); b.replaceChildren();
  p.classList.add('la'); if (joueur.geste <= 0 && !question) pilote.jouer('Listening_Gesture', { boucle: true });
  return new Promise((ok) => boutons.forEach((t, i) => { const x = ecrire(document.createElement('button'), t); x.className = question === 'choix' ? 'egal' : i && !question ? 'second' : question && i ? 'faux' : ''; x.onclick = () => { sons.clic(); parler(''); p.classList.remove('la'); parle = false; majInterface(); pilote.jouer(REPOS); ok(i); }; b.append(x); }));
}
/** La roue des éléments : on en choisit deux. */
function melange(but) {
  parle = true; majInterface(); const p = $('#melange'), l = $('#roue'); ecrire($('#but'), but); l.replaceChildren(); let pris = []; p.classList.add('la');
  return new Promise((ok) => {
    const fin = (r) => { p.classList.remove('la'); parle = false; majInterface(); ok(r); };
    ELEMENTS.forEach((e) => { const b = document.createElement('button'); b.style.background = D.COULEURS[e]; b.innerHTML = `${svg(e)}<span>${NOMS[e]}</span>`; b.dataset.e = e; b.onclick = () => { sons.piece(); if (pris.includes(e)) pris = pris.filter((x) => x !== e); else pris.push(e); for (const x of l.children) x.classList.toggle('pris', pris.includes(x.dataset.e)); if (pris.length === 2) setTimeout(() => fin(pris), 450); }; l.append(b); });
    $('#quitter').onclick = () => fin(null);
  });
}
function majHud(secousse) {
  $('#coeurs').innerHTML = [0, 1, 2].map((i) => `<svg viewBox="0 0 48 48"><path d="M24 42C8 30 4 22 4 16a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 6-4 14-20 26z" fill="${i < coeurs ? '#ff5470' : '#5b6880'}" stroke="#fff" stroke-width="3"/></svg>`).join('') + `<b>${etoiles()}</b><svg viewBox="0 0 48 48"><path d="m24 4 6 13 14 1.600-10.400 9.600L36.500 42 24 35 11.500 42l2.900-13.800L4 18.600 18 17z" fill="#ffc53d"/></svg>`;
  if (secousse) { $('#coeurs').classList.remove('bouge'); void $('#coeurs').offsetWidth; $('#coeurs').classList.add('bouge'); }
  $('#pieces b').textContent = donnees.pieces;
  $('#cristaux').innerHTML = [...ELEMENTS, 'harmonie'].map((e) => `<i style="background:${donnees.cristaux.includes(e) ? D.COULEURS[e] : '#0004'}"></i>`).join('');
}
function majInterface() { document.body.classList.toggle('parle', parle); }
function majBouton() {
  let m = null; if (!parle && !transition && !joueur.vehicule && !joueur.saut) for (const o of monde.objets) { if (jeu.enCourse()) break; const d = Math.hypot(o.x - joueur.x, o.z - joueur.z); if (d < o.r && (!m || d < m.d)) m = { o, d }; }
  if (!parle && !transition && joueur.vehicule?.userData.sortie) { const o = joueur.vehicule.userData.sortie(); if (o) m = { o, d: 0 }; }
  if (m?.o.passe && m.d < (kart.actif ? 1.7 : 0.95) && joueur.vitesse > (kart.actif ? 3 : 1) && !jeu.enCourse() && !tuto.actif()) { m.o.action(); return; } // on passe les portes en marchant ou en roulant (pas pendant la leçon de jeu)
  if ((m?.o || null) === proche) return;
  proche = m?.o || null; document.body.classList.toggle('gourmand-proche', monde.id === 'gourmand' && !!proche?.gourmand); const b = $('#agir'); b.classList.toggle('la', !!proche); $('#aide').classList.toggle('la', !!proche);
  if (proche) { b.innerHTML = svg(proche.icone); b.style.background = D.COULEURS[proche.icone] || { livre: '#2864b7', jeu: '#7754bc', brume: '#5b6f9c', coffre: '#b97a00', papier: '#0e8f96', coeur: '#e0446a', kart: '#d5271f', outil: '#0e8f96' }[proche.icone] || '#e8731a'; b.setAttribute('aria-label', proche.texte.join(' : ')); ecrire($('#verbe'), proche.texte[0]); ecrire($('#quoi'), proche.texte[1]); }
}
let vuCompteur = '';
/** Le tableau de bord du kart : la vitesse, et les chevaux du moteur. */
function compteur() { const t = kart.actif ? `${Math.round(joueur.vitesse * (monde.plan.grand ? 3.6 : 7))}|${kart.vehicule ? kart.vehicule.ch : K.chevaux(K.KARTS.find((k) => k.id === kart.id) || K.KARTS[0], donnees.moteurs[kart.id] || 0)}` : ''; if (t === vuCompteur) return; vuCompteur = t; const c = $('#compteur'); c.classList.toggle('la', !!t); if (t) { const [v, ch] = t.split('|'); c.innerHTML = `<b>${v}</b><span>km/h</span><em>${+ch ? `${ch} chevaux` : 'à la force des jambes'}</em>`; c.style.setProperty('--v', `${Math.min(1, v / 165) * 270}deg`); } }
let fondPlan = null;
function dessinerPlan() {
  const c = document.createElement('canvas'); c.width = c.height = 132; const x = c.getContext('2d'), p = monde.plan, l = p.rayon + 24, s = D.STYLES[monde.plan.monde], k = 132 / (2 * l), im = x.createImageData(132, 132), a = new THREE.Color(s.herbe[0]).convertLinearToSRGB(), e = new THREE.Color(s.mer).convertLinearToSRGB(), ch = new THREE.Color(s.chemin).convertLinearToSRGB();
  for (let j = 0; j < 132; j++) for (let i = 0; i < 132; i++) { const wx = i / k - l, wz = j / k - l, t = p.auChemin(wx, wz) < 2 && p.hauteur(wx, wz) > p.mer ? ch : p.hauteur(wx, wz) > p.mer + 0.2 ? a : e, q = (j * 132 + i) * 4; im.data[q] = t.r * 255; im.data[q + 1] = t.g * 255; im.data[q + 2] = t.b * 255; im.data[q + 3] = 255; }
  x.putImageData(im, 0, 0); fondPlan = { c, k, l };
}
function majPlan() {
  if (monde.plan.grand) return grand.mini($('#plan').getContext('2d')); const x = $('#plan').getContext('2d'), { c, k, l } = fondPlan, P = (a, b) => [(a + l) * k, (b + l) * k]; x.drawImage(c, 0, 0);
  for (const o of monde.objets) { if (o.cacheCarte) continue; const t = { pierre: o.guide ? '#ffe600' : o.metal ? '#ffffff' : '#c7ccd6', jeu: '#b48cff', temple: '#ff5a4a', arche: '#ffffff', course: '#ff3b30', garage: '#ff3b30', brume: '#5b6f9c', tresor: '#ffb300', mission: '#ffd23d', pouvoir: D.COULEURS[o.icone] || '#ffcf5a' }[o.type]; if (!t) continue; const [a, b] = P(o.x, o.z); x.fillStyle = t; x.beginPath(); x.arc(a, b, o.type === 'temple' || o.type === 'mission' || o.type === 'pouvoir' ? 5 : o.guide ? 4.5 : 2.6, 0, 7); x.fill(); }
  const [a, b] = P(joueur.x, joueur.z); x.save(); x.translate(a, b); x.rotate(-joueur.cap + Math.PI); x.fillStyle = '#e8731a'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 6); x.lineTo(0, 3); x.lineTo(-6, 6); x.closePath(); x.fill(); x.stroke(); x.restore();
}
/** Le voile entre deux scènes ; avec le nom d'un monde, c'est le tunnel de lumière de sa porte. */
const fondu = (oui, vers = null) => new Promise((ok) => { const v = $('#voile'); if (oui) { v.classList.toggle('tunnel', !!vers); if (vers) v.style.setProperty('--c', LUEURS[vers]); } v.classList.toggle('la', oui); setTimeout(ok, oui ? 420 : 300); });
// la place de chaque île dans l'image /aventure/carte.webp, en % (tool/blender/carte_mondes.py) : le bouton est posé sur sa rive, devant
const CARTE = [['terre', 24.5, 23.5], ['feu', 50, 20.5], ['air', 75.5, 25], ['arbre', 50, 45], ['eau', 21.5, 47], ['vent', 78.5, 47], ['gourmand', 27, 69], ['harmonie', 51, 65.5], ['ile', 77, 69], ['famille', 27, 87], ['grand', 69.5, 86]];
function ouvrirCarte() {
  if (parle || transition) return; parle = true; majInterface(); sons.clic(); const l = $('#lieux'); l.replaceChildren();
  for (const [e, x, y] of CARTE) {
    if (e === 'harmonie' && donnees.cristaux.length < 5) continue;
    const b = document.createElement('button'), d = donnees.mondes[e]; b.style.cssText = `left:${x}%;top:${y}%`; b.innerHTML = `<i style="background:${D.COULEURS[e] || '#e8731a'}">${svg(e === 'gourmand' ? 'gourmand' : e === 'famille' ? 'coeur' : e === 'grand' ? 'kart' : e === 'arbre' || e === 'ile' ? 'maison' : e === 'harmonie' ? 'coeur' : e)}</i><b>${NOMS[e]}</b>${d ? `<small>${donnees.cristaux.includes(e) ? 'rallumé !' : `${d.faites} sur ${d.total}`}</small>` : ''}`;
    if (e === monde.id) b.classList.add('ici'); b.onclick = () => { if (e === monde.id) fermerCarte(); else void aller(e); }; l.append(b);
  }
  $('#carte').classList.add('la');
}
function fermerCarte() { if ($('#carte').classList.contains('la')) { $('#carte').classList.remove('la'); parle = false; majInterface(); } }

const placerManche = () => { const c = manche.R + 14; $('#manche').style.cssText = `left:0;right:auto;top:0;bottom:auto;width:${c * 2}px;height:${c * 2}px;transform:translate3d(${manche.ox - c}px,${manche.oy - c}px,0)`; };
/** Le rond grandit avec l'écran : une petite main et une tablette ont chacune le leur. */
const taillerManche = () => { manche.R = THREE.MathUtils.clamp(Math.min(innerWidth, innerHeight) * 0.155, 52, 84); };
/** Le doigt pousse le rond : au-delà du bord, le rond suit le doigt (changer de sens est immédiat, on ne perd jamais la commande). */
function pousser(px, py) {
  let dx = px - manche.ox, dy = py - manche.oy, d = Math.hypot(dx, dy);
  if (d > manche.R) { const k = (d - manche.R) / d; manche.ox += dx * k; manche.oy += dy * k; dx -= dx * k; dy -= dy * k; d = manche.R; placerManche(); }
  const f = THREE.MathUtils.clamp((d / manche.R - manche.morte) / (manche.pleine - manche.morte), 0, 1); // rien au tout début, à fond un peu avant le bord
  if (f >= 1 && !manche.plein) reglages.toc(); manche.plein = f >= 1; $('#manche').style.setProperty('--a', `${Math.atan2(dx, -dy)}rad`); $('#manche').classList.toggle('pousse', f > 0);
  manche.x = d ? dx / d * f : 0; manche.y = d ? dy / d * f : 0; $('#boule').style.transform = `translate3d(${dx}px,${dy}px,0)`; $('#manche').classList.toggle('fond', f >= 1);
}
function lacherManche() { Object.assign(manche, { id: null, x: 0, y: 0, plein: false }); $('#boule').style.transform = ''; const b = $('#manche'); b.style.cssText = ''; b.classList.remove('tenu', 'fond', 'pousse'); }

function commandes() {
  const zone = $('#scene'), base = $('#manche'); let glisse = null;
  zone.addEventListener('pointerdown', (e) => {
    debloquer(); reveiller(); zone.setPointerCapture(e.pointerId);
    const cote = reglages.valeurs.gauche ? innerWidth - e.clientX : e.clientX; if (cote < innerWidth * 0.55 && e.clientY > innerHeight * 0.3 && manche.id === null) { reglages.toc(); taillerManche(); Object.assign(manche, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); base.classList.add('tenu'); placerManche(); } else glisse = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId === manche.id) pousser(e.clientX, e.clientY); else if (glisse?.id === e.pointerId) { cam.lacet -= (e.clientX - glisse.x) * 0.0075; cam.hauteur = THREE.MathUtils.clamp(cam.hauteur + (e.clientY - glisse.y) * 0.004, 0.12, 1.05); cam.libre = 3.5; glisse.x = e.clientX; glisse.y = e.clientY; }
  });
  const fin = (e) => { if (e.pointerId === manche.id) lacherManche(); if (glisse?.id === e.pointerId) glisse = null; };
  zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin); zone.addEventListener('lostpointercapture', fin); addEventListener('blur', lacherManche);
  document.addEventListener('pointerdown', () => { debloquer(); reveiller(); }, { capture: true });
  $('#agir').onclick = () => { debloquer(); if (proche && !parle && !transition) { const o = proche; joueur.vitesse = 0; proche = null; document.body.classList.remove('gourmand-proche'); $('#agir').classList.remove('la'); $('#aide').classList.remove('la'); o.action(); } };
  $('#aide').onclick = () => { if (monde?.id === 'gourmand') $('#agir').click(); };
  $('#kart').onclick = () => { debloquer(); if (parle || transition || joueur.vehicule || grand?.dedans()) return; if (kart.actif) quitterKart(); else void prendreKart(); };
  $('#pouvoirs').onclick = () => { debloquer(); reveiller(); void pouvoirs?.carnet(); };
  $('#sortir').onclick = fermerGarage; $('#menu').onclick = () => { debloquer(); reveiller(); menus.menu(); };
  for (const [n, f] of [['#sauter', () => { jeu.bouton(); }], ['#lancer', () => jeu.lancerBoule()]]) $(n).addEventListener('pointerdown', (e) => { e.preventDefault(); debloquer(); f(); });
  $('#amis').onclick = () => { debloquer(); menus.amis(); };
  $('#plan').onclick = () => (monde.plan.grand ? grand.carte() : ouvrirCarte()); $('#fermer').onclick = fermerCarte;
  addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow')) touches.add(e.key); else if (e.key === ' ') { if (!e.repeat) jeu.bouton(); } else if (e.key === 'Enter') $('#agir').onclick(); else if (e.key === 'x') jeu.lancerBoule(); }); addEventListener('keyup', (e) => { touches.delete(e.key); if (e.key === ' ') jeu.lacher(); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => jeu.lacher());
}

// ---------------------------------------------------------------- démarrage

function cadrer() { const w = innerWidth, h = Math.max(1, innerHeight); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 58 : 46; camera.updateProjectionMatrix(); }
const ASSISE = { y: 0.02, z: 0.28 };
/** Dans le kart, tous ont le même corps : sinon celui qui a de longues oreilles ou des feuilles s'enfonce dans le siège. */
const TETE = 1.039; let assis = 1;
function mesurerTete() { renard.updateMatrixWorld(true); g3d.traverse((o) => { if (o.isBone && /Head$/.test(o.name)) assis = THREE.MathUtils.clamp(TETE / Math.max(0.1, o.getWorldPosition(new THREE.Vector3()).y - renard.position.y), 1, 1.3); }); }
/** Si le téléphone peine, l'image s'allège toute seule, par petits crans : un peu moins de points, puis plus d'ombres portées.
 *  Rien n'est recompilé (sinon l'image se figerait), et un cran qui n'a rien apporté est rendu. */
const FINESSES = [2, 1.7, 1.5, 1.3, 1.15, 1, 0.85], mesure = { t: 0, n: 0, cran: 2, haut: 0, bon: 0, avant: 0, vain: 0, ombres: true, fige: false };
const finesse = () => Math.min(devicePixelRatio, FINESSES[mesure.cran]);
function ombresPortees(oui) { mesure.ombres = oui; soleil.shadow.autoUpdate = oui; soleil.shadow.intensity = oui ? 1 : 0; ombre.visible = !oui; }
function alleger(dt) {
  mesure.t += dt; if (++mesure.n < 30 || mesure.t < 1.2) return; const m = mesure.t / mesure.n; mesure.t = mesure.n = 0; if (temps < 3) return;
  const regler3 = (c) => { const a = finesse(); mesure.cran = c; if (finesse() !== a) renderer.setPixelRatio(finesse()); };
  if (m > 0.0205 && !mesure.fige) {
    mesure.bon = 0; mesure.vain = mesure.avant && m > mesure.avant * 0.94 ? mesure.vain + 1 : 0; mesure.avant = m;
    if (mesure.vain >= 3) { mesure.fige = true; regler3(Math.max(mesure.haut, mesure.cran - 2)); return; } // ce n'est pas l'image qui coûte : inutile de la rendre plus floue
    if (mesure.cran >= 4 && mesure.ombres) ombresPortees(false); else if (mesure.cran < FINESSES.length - 1) { mesure.haut = mesure.cran + 1; regler3(mesure.cran + 1); }
  } else if (m < 0.0178 && mesure.cran > mesure.haut && ++mesure.bon > 4) { mesure.bon = 0; mesure.avant = 0; regler3(mesure.cran - 1); }
}

function image(dt) {
  if (!monde?.ciel || enPause || prepare || (reglages.ouvert() && !cinema.actif())) return;
  // une image lente est découpée en petits pas : il avance toujours à la même vitesse, sans traverser un mur
  const n = Math.max(1, Math.ceil(dt / 0.034)), p = dt / n; for (let i = 0; i < n; i++) { temps += p; bouger(p); suivre(p); jeu.maj(p, temps); }
  M.vent.value = temps; amis.maj(dt); majAnimations(dt); tuto.maj(dt, temps); missions.maj(dt, temps); gourmand.majMission(); compteur();
  renard.scale.setScalar(kart.actif ? assis : 1);
  if (kart.actif) { renard.visible = true; const tourne = kart.etourdi > 0 ? kart.etourdi / 1.3 * Math.PI * 4 : 0, o = kart.objet, a = Math.sin(joueur.cap), b = Math.cos(joueur.cap), A = kart.vehicule?.assise || ASSISE, ax = A.x || 0; o.position.set(joueur.x, joueur.y + Math.sin(temps * 34) * 0.012 * Math.min(1, joueur.vitesse), joueur.z); o.rotation.set(0, joueur.cap + kart.penche * 0.22 + tourne, -kart.penche * 0.07); renard.position.set(joueur.x - a * A.z + b * ax, o.position.y + A.y, joueur.z - b * A.z - a * ax); renard.rotation.z = 0; if (kart.vehicule) { o.userData.vit?.(dt, joueur.vitesse, kart.penche * 1.6); renard.rotation.z = o.userData.pente || 0; } renard.rotation.y = joueur.cap + kart.penche * 0.22 + tourne; kart.anim?.mixer.update(dt); }
  else { renard.position.set(joueur.x, joueur.y + joueur.air, joueur.z); renard.visible = joueur.choc <= 0 || Math.floor(temps * 12) % 2 === 0; renard.rotation.y = angleVers(renard.rotation.y, joueur.cap, doux(24, dt)); renard.rotation.z = 0; } ombre.position.set(joueur.x, sol(joueur.x, joueur.z) + 0.04, joueur.z);
  pilote.maj(dt); if (kart.actif) { asseoir(); if (cam.yeux) voirTete(false); } for (const m of monde.mixers) if (!m.loin) m.update(dt); for (const f of monde.majs) f(temps, dt); majEtincelles(dt); if (cinema.actif()) camera.layers.disable(1); else camera.layers.enable(1); if (cinema.actif()) { renard.visible = cinema.eleve(); cinema.filmer(dt, camera, temps); monde.ciel.position.set(camera.position.x, 0, camera.position.z); } else filmer(dt); majBouton();
  $('#pouvoirs').hidden = jeu.enCourse() || tuto.actif() || cinema.actif();
  if (++monde.suivis % 8 === 0 && (fondPlan || monde.plan.grand)) majPlan();
  // les personnages et les objets animés lointains se reposent
  if (monde.suivis % 20 === 0) { const f = cinema.foyer() || joueur; for (const l of monde.lointains) { const v = Math.hypot((l.x ?? l.o.position.x) - f.x, (l.z ?? l.o.position.z) - f.z) < l.d; l.o.visible = v; if (l.m) l.m.loin = !v; } }
  if (finBandeau && temps > finBandeau) { finBandeau = 0; $('#bandeau').classList.remove('la'); }
  if (temps - dernierCheckpoint >= 10) { dernierCheckpoint = temps; if (memoriserPosition()) garder(true); }
  if (globalThis.__film) return; // tournage (outils/film-aventure.cjs) : c'est lui qui demande les images
  trierActeurs(); alleger(dt); renderer.render(scene, camera);
}

let demarre = false;
let prete = false;
window.aventure = {
  /** Les données de l'enfant. La première fois : le monde se construit. Ensuite (retour d'une leçon) : il se met à jour. */
  async maj(d) {
    const avant = donnees; donnees = { eclats: [], enigmes: [], amis: [], papier: [], cristaux: [], pieces: 0, depense: 0, karts: [], kart: 'renardeau', artefacts: [], coupes: [], contes: [], famille: [], moteurs: {}, baskets: 0, ressorts: 0, devoirs: 0, missions: [], tuto: false, vu: false, piste: null, mesJeux: [], jeux: [], seuil: 10, ...d, ...d.sac };
    if (avant) for (const k of ['pieces', 'depense', 'karts', 'kart', 'artefacts', 'coupes', 'contes', 'vu', 'piste', 'famille', 'moteurs', 'baskets', 'ressorts', 'tuto', 'devoirs', 'missions', 'position']) donnees[k] = avant[k]; // la scène a toujours le sac le plus récent
    if (!avant) reglages.lire(d.reglages); const recu = rangerCadeaux(); missions?.choisir();
    if (!demarre) { demarre = true; const { ouverture, lieu } = d; await construire(lieu ? 'grand' : donnees.monde || 'arbre', true); await fondu(false); $('#attente').classList.add('fini'); jeu.majBoutons(); prete = true;
      if (lieu && grand.maison(lieu)) { sons.ambiance(monde.id); return void await grand.vie().entrer(grand.maison(lieu)); } // la page « La salle IA » mène droit dans la maison
      if (ouverture) await cinema.jouer(OUVERTURE); sons.ambiance(monde.id); if (monde.id === 'arbre' && donnees.tuto && donnees.contes.includes('arbre') && await inviter()) return; if (donnees.contes.includes(monde.id)) { bandeau(recu ? 'Bravo pour tes devoirs !' : monde.plan.nom, recu || conseil()); void accueillir(monde.id); } else await raconter(monde.id); return; }
    if (!prete) return; // le monde se construit encore : les données sont déjà à jour
    if (recu) { sons.fanfare(); bandeau('Bravo pour tes devoirs !', recu); }
    const id = monde.id, m = donnees.mondes[id], a = avant?.mondes[id]; if (id === 'grand') { grand.agrandir(); const f = Object.values(donnees.mondes).reduce((t, x) => t + x.faites, 0), g = Object.values(avant?.mondes || {}).reduce((t, x) => t + x.faites, 0); if (f !== g) grand.rafraichir(); if (f > g) { geste('Victory_Cheer'); sons.fanfare(); bandeau('Une pierre rallumée !', conseil()); } } donnees.monde = id;
    if (id === 'gourmand') { if (JSON.stringify(donnees.gourmand) !== JSON.stringify(avant?.gourmand)) { const ou = { x: joueur.x, z: joueur.z, cap: joueur.cap, lacet: cam.lacet }, plus = (donnees.gourmand?.cuisinees || 0) > (avant?.gourmand?.cuisinees || 0); await construire(id); if (auSec(ou.x, ou.z)) { Object.assign(joueur, { x: ou.x, z: ou.z, cap: ou.cap, y: sol(ou.x, ou.z) }); cam.lacet = ou.lacet; } if (plus) { geste('Victory_Cheer'); sons.fanfare(); eclabousser(joueur.x, joueur.y + 2, joueur.z, '#ffd84a', 40); bandeau('Une recette de plus !', conseil()); } } else majHud(); return; }
    if (m && a && JSON.stringify([m.villages, donnees.papier]) !== JSON.stringify([a.villages, avant.papier])) { const ou = { x: joueur.x, z: joueur.z, cap: joueur.cap, lacet: cam.lacet }; await construire(id); if (auSec(ou.x, ou.z)) { Object.assign(joueur, { x: ou.x, z: ou.z, cap: ou.cap, y: sol(ou.x, ou.z) }); cam.lacet = ou.lacet; } if (m.faites > a.faites) { geste('Victory_Cheer'); sons.fanfare(); eclabousser(joueur.x, joueur.y + 2, joueur.z, '#ffd84a', 40); bandeau('Une pierre rallumée !', conseil()); } } else majHud();
  },
  son(actif) { regler(!!actif); reveiller(); },
  /** L'enregistrement de la phrase affichée (réponse au message `dit`). */
  async voix(nom, texte) { const b = await enregistrement(nom); if (b && parle && texte === phraseDite) voixDite = dire(b); },
  /** Ce que font les amis reliés (aventure-amis.js). */
  amis(m) { amis?.recevoir(m); },
  flush,
  pause(oui) { if (oui) flush(); enPause = !!oui; if (manche.id !== null) lacherManche(); touches.clear(); pauseMusique(oui); if (oui) { sons.moteur(0); sons.ambiance(null); voixDite?.stop(); } else if (monde) sons.ambiance(monde.id); },
  /** Pour les essais automatiques. */
  etat() { return { ...jeu?.etat(), monde: monde?.id, kart: kart.actif, vitesse: joueur.vitesse, pieces: donnees?.pieces, x: joueur.x, z: joueur.z, y: joueur.y, coeurs, parle, transition, proche: proche?.texte, objets: monde?.objets.map((o) => ({ type: o.type, x: o.x, z: o.z, texte: o.texte })), equipe: equipe.map((a) => a.id), passages: monde?.passerelles.filter((p) => p.y !== null).length, dessins: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
  placer(x, z, cap = Math.PI) { Object.assign(joueur, { x, z, cap, y: sol(x, z), saut: null }); cam.lacet = cap - Math.PI; cam.cible.set(x, joueur.y + 1.4, z); camera.position.set(x + Math.sin(cam.lacet) * 7, joueur.y + 4, z + Math.cos(cam.lacet) * 7); cam.libre = 0; joueur.vitesse = 0; },
  poids() { // ce que la caméra voit vraiment : [triangles, dessins, dont ceux qui font une ombre] par sorte d'objet
    const c = {}, f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    scene.traverseVisible((m) => { if (!m.isMesh && !m.isPoints && !m.isSprite) return; const vu = !m.frustumCulled || f.intersectsObject(m), g = m.geometry, n = (g.index?.count ?? g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1), noms = []; for (let q = m; q && noms.length < 3; q = q.parent) if (q.name) noms.push(q.name); const k = `${m.type}|${m.material.name || m.material.type}|${noms.join('<')}|${m.frustumCulled ? '' : 'toujours'}`, x = (c[k] ??= [0, 0, 0, 0]); if (vu) { x[0] += Math.round(n); x[1]++; } if (m.castShadow) { x[2] += Math.round(n); x[3]++; } });
    return Object.entries(c).sort((a, b) => b[1][1] + b[1][3] - a[1][1] - a[1][3]).map(([k, v]) => `${k} ${v.join(' ')}`);
  },
  cap: () => cam.lacet + Math.PI,
  glisser(dx, dz) { joueur.x += dx; joueur.z += dz; },
  tomber(h) { joueur.air = h; joueur.vy = -0.5; },
  raconter: (id) => raconter(id, true), missions: () => missions, guide: () => guide,
  essaiDialogue: (...a) => dialogue(...a), capJoueur: () => joueur.cap,
  aller, garage, reglages: () => reglages, lesAmis: () => amis, camera: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z, fov: camera.fov, yeux: !!cam.yeux }), manche: () => ({ ...manche }),
  prendreKart, quitterKart, lancerCourse: (o) => jeu.lancerCourse(o), course: () => jeu.etat().course, jeu: () => jeu, menus: () => menus, cinema: () => cinema, tuto: () => tuto, piste: () => monde.piste, grand: () => grand, plan: () => monde.plan,
};

async function demarrer() {
  renderer = creerRendu($('#scene')); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(finesse()); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(58, 1, 0.1, 420);
  ambiance = new THREE.HemisphereLight('#ffffff', '#7a8a5a', 0.95); soleil = new THREE.DirectionalLight('#ffffff', 3.1); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.05;
  scene.add(ambiance, soleil, soleil.target);
  await document.fonts?.load('800 40px Baloo2').catch(() => {});
  const g = await charger('/3d/renardeau.glb'); g3d = g.scene; renard = normaliser(g.scene, 1.7); mesurerTete(); pilote = piloteRenardeau(g, { fondu: 0.22 }); pilote.jouer(REPOS); ombre = ombreDouce(1.5, 1.3); ombre.visible = false; scene.add(renard, ombre);
  const S = {
    asseoir, pres: (n) => { const a = amis.liste().find((x) => x.n === n); if (!a || a.monde !== monde.id) return; for (let k = 0; k < 16; k++) { const t = k * Math.PI / 4, r = 2.4 + Math.floor(k / 8) * 1.6, x = a.x + Math.sin(t) * r, z = a.z + Math.cos(t) * r; if (auSec(x, z) && !monde.murs.some(([mx, mz, mr]) => Math.hypot(mx - x, mz - z) < mr + 0.6)) { window.aventure.placer(x, z, Math.atan2(a.x - x, a.z - z)); return; } } }, lacher: () => { lacherManche(); touches.clear(); }, get amis() { return amis; }, get reglages() { return reglages; },
    D, animer, sons, retirer, quitterKart, get missions() { return missions; }, get cinema() { return cinema; }, get tuto() { return tuto; },
    lumieres: { ambiance, soleil }, joueur, kart, scene, modele, sculpte, poser, objet, mur, caches, sol, auSec, eclabousser, bandeau, dialogue, gagnerPieces, horsFilm, gagnerEclat, garder, envoyer, prendreKart, fondu, aller, porte, garage, svg, etoiles, carte: () => (monde.plan.grand ? grand.carte() : ouvrirCarte()), carteDesMondes: ouvrirCarte, get grand() { return grand; }, get menus() { return menus; }, village, texte, arbres, camera: () => camera, transitionEnCours: () => transition, nomMonde: nomDe,
    recadrer: () => { cam.lacet = joueur.cap - Math.PI; cam.libre = 0; cam.cible.set(joueur.x, joueur.y + 1.45, joueur.z); camera.position.set(joueur.x + Math.sin(cam.lacet) * 8, joueur.y + 4, joueur.z + Math.cos(cam.lacet) * 8); },
    menage: () => { acteurs = acteurs.filter((a) => { let q = a.objet; while (q.parent) q = q.parent; return q === scene || equipe.some((e) => e.objet === a.objet); }); }, panneau: D.panneau, couleur: (e) => D.COULEURS[e] || '#e8731a',
    get monde() { return monde; }, get donnees() { return donnees; }, get jeu() { return jeu; }, repeindre: D.repeindre, parure: D.parure, etoile: () => modeleEtoile && cloner(modeleEtoile), lacet: () => cam.lacet, regarde: () => cam.libre > 0, equipe: () => equipe, parleAvec: () => parle, ecureuil: () => { const o = monde.objets.find((x) => x.type === 'ami'); if (o) eclabousser(o.x, sol(o.x, o.z) + 2, o.z, '#ffd84a', 30); }, occupe: () => parle || transition, parle: (o) => { parle = o; majInterface(); }, transition: (o) => { transition = o; },
    modeleRenardeau: () => renard, animations: () => g.animations, geste: (n) => { if (n && !kart.actif) geste(n); }, sauteAnime: () => { joueur.geste = 0; pilote.jouer('Hop_with_Arms_Raised', { boucle: false }); },
    derriere: () => { cam.lacet = joueur.cap - Math.PI; cam.libre = 0; }, soigner: () => { coeurs = 3; majHud(true); }, perdreCoeur: () => { coeurs--; majHud(true); if (coeurs <= 0) void repos(); },
  };
  Object.assign(S, { eclairer, raconter, tutoriel: () => { if (kart.actif) quitterKart(); placerDepart(); return tuto.lancer(); }, nom: (id) => (id === 'arbre' ? "dans la forêt de l'Arbre-Livre" : id === 'ile' ? 'sur ton île' : id === 'grand' ? 'dans le Grand Monde' : id === 'harmonie' ? "dans le jardin de l'Amour" : D_NOM(id).replace('Le', 'dans le')) }); reglages = creerReglages(S); amis = creerAmis(S); jeu = creerJeu(S); menus = creerMenus(S); cinema = creerCinema(S); tuto = creerTuto(S); S.guide = guide = creerGuide(S); missions = creerMissions(S); grand = creerGrand(S); gourmand = creerGourmand(S); pouvoirs = creerEpreuvesPouvoirs(S); void modele('objets/etoile', 0.75).then((x) => { modeleEtoile = x?.objet; }); $('#passer').onclick = () => { debloquer(); cinema.passer(); };
  cadrer(); addEventListener('resize', cadrer); commandes();
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  addEventListener('pagehide', flush); if (globalThis.__film) window.aventure.pas = (dt, garder) => { image(dt); if (!garder) return null; renderer.render(scene, camera); return $('#scene').toDataURL('image/jpeg', 0.93); }; else boucleImages(renderer, image, 0.1);
  envoyer('pret');
}
demarrer().catch((e) => { console.error(e); envoyer('erreur', { message: String(e?.message || e) }); });
