// Les chansons des fêtes : Riko, quatre profs et trois copains chantent et dansent sur la scène de l'école, au passage de
// classe, et à Noël (Riko en Père Noël, les profs en lutins, sous la neige).
// Page assets/jeux/choeur.html, ouverte par lib/widgets/choeur.dart.
//
// Adresse : ?copains=<id,id,id>&danse=<0 à 5>&metal=<0 à 2>&couleur=<hex sans dièse>[&noel]
// Commandes (Flutter → page) : window.choeur.chanter(debut, chanson), .taire(), .coffre(etat).
//   debut : l'instant (Date.now()) où la chanson a commencé ; chanson : { battements, fin, lignes: [[s, qui, texte]…], bouche }.
// Messages (page → Flutter) : pret, erreur.
// Chaque classe a sa danse (danse), chaque métal sa lumière et ses confettis (metal) : 18 spectacles.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { animerBouche, poserBouche } from './bouche.js';
import { boucleImages, charger, creerRendu, envoyer, normaliser, ombreDouce, piloteRenardeau, qualiteAuto, REPOS } from './commun.js';
import { battementDe, lignesDe, partDeChant, pas, placeDeRonde } from './choeur-danses.js';
import { costumer } from './choeur-costumes.js';

const Q = new URLSearchParams(location.search), { min, max, sin, cos, PI, floor, random } = Math;
const danse = min(5, max(0, Number(Q.get('danse')) || 0)), metal = min(2, max(0, Number(Q.get('metal')) || 0));
const couleur = new THREE.Color(`#${/^[0-9a-f]{6}$/i.test(Q.get('couleur') || '') ? Q.get('couleur') : 'e8731a'}`);
const noel = Q.has('noel');
const METAUX = noel ? ['#ffffff', '#ffffff', '#ffffff'] : ['#e09a55', '#dfe7f0', '#ffcf4a'];
const profs = ['ours', 'loup', 'petitpois', 'orange'], copains = (Q.get('copains') || 'lina,noe,awa').split(',').filter((x) => /^[a-z]+$/.test(x)).slice(0, 3);

const MARCHE = 0.52;
/** La troupe : Riko devant au milieu, les copains autour de lui, les profs derrière, sur la marche. */
const troupe = [
  { id: 'riko', role: 'r', x: 0, z: 0.75, h: 1.55 },
  ...copains.map((id, i) => ({ id, role: 'c', x: [-1.25, 1.25, -2.3][i], z: [0.35, 0.35, -0.1][i], h: 1.42 })),
  ...profs.map((id, i) => ({ id, role: 'p', rang: i, x: [-1.62, -0.55, 0.55, 1.62][i], z: -1.05, y: MARCHE, h: 1.66 })),
];
if (copains.length === 3) { troupe[1].x = -0.98; troupe[2].x = 0.98; troupe[3].x = 1.68; troupe[3].z = 0.1; }

let renderer, scene, camera, soleil, coffre, confettis;
let chanson = null, debut = 0, ligne = -1, battement = -1, etatCoffre = 'cache', ouverture = 0;
const oeil = new THREE.Vector3(0, 1.6, 8), vise = new THREE.Vector3(0, 1, 0), visee = vise.clone(), projecteurs = [];

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const poser = (geo, m, x, y, z, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

function sapin(x, z, h) {
  const g = new THREE.Group(), vert = mat('#1f7a45', { roughness: 0.9 }), neige = mat('#ffffff', { roughness: 0.95 }); g.position.set(x, 0, z); g.scale.setScalar(h); scene.add(g);
  poser(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 10), mat('#6b4423'), 0, 0.12, 0, g);
  for (const [y, r, k] of [[0.42, 0.46, 0.5], [0.72, 0.36, 0.44], [0.98, 0.24, 0.36]]) { poser(new THREE.ConeGeometry(r, k, 24), vert, 0, y, 0, g); poser(new THREE.ConeGeometry(r * 0.62, k * 0.55, 24), neige, 0, y + k * 0.235, 0, g); }
  const boules = ['#d3202c', '#ffcf4a', '#ffffff']; for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.28 + (i / 14) * 0.62, r = 0.45 - (i / 14) * 0.27; poser(new THREE.SphereGeometry(0.036, 12, 10), mat(boules[i % 3], { metalness: 0.4, roughness: 0.25 }), cos(a) * r, y, sin(a) * r, g); }
  const e = poser(new THREE.OctahedronGeometry(0.09), mat('#ffcf4a', { emissive: '#ffb400', emissiveIntensity: 0.6 }), 0, 1.22, 0, g); e.scale.z = 0.5;
}
function paquet(x, z, l, c, ruban) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = x * 1.7; scene.add(g); poser(new THREE.BoxGeometry(l, l, l), mat(c, { roughness: 0.6 }), 0, l / 2, 0, g); const m = mat(ruban, { roughness: 0.4 }); poser(new THREE.BoxGeometry(l * 1.02, l * 1.02, l * 0.18), m, 0, l / 2, 0, g); poser(new THREE.BoxGeometry(l * 0.18, l * 1.02, l * 1.02), m, 0, l / 2, 0, g); for (const s of [-1, 1]) { const n = poser(new THREE.TorusGeometry(l * 0.16, l * 0.05, 8, 16), m, s * l * 0.15, l * 1.1, 0, g); n.rotation.z = s * 0.6; } }

function decor() {
  // la scène : deux marches rondes au liseré du métal
  const bois = mat(noel ? '#ffffff' : '#7a4527', { roughness: 0.55 }), tapis = mat(couleur.clone().multiplyScalar(0.62), { roughness: 0.95 }), lisere = mat(METAUX[metal], { metalness: 0.75, roughness: 0.28, emissive: METAUX[metal], emissiveIntensity: 0.12 });
  poser(new THREE.CylinderGeometry(3.7, 3.85, 0.3, 64), bois, 0, -0.15, 0);
  poser(new THREE.CylinderGeometry(3.45, 3.45, 0.02, 64), tapis, 0, 0.008, 0);
  const bord = poser(new THREE.TorusGeometry(3.72, 0.06, 12, 96), lisere, 0, 0, 0); bord.rotation.x = PI / 2;
  poser(new THREE.BoxGeometry(5.2, MARCHE, 1.1), bois, 0, MARCHE / 2, -1.1); poser(new THREE.BoxGeometry(5.28, 0.05, 0.05), lisere, 0, MARCHE, -0.54); poser(new THREE.BoxGeometry(5.1, 0.02, 1), tapis, 0, MARCHE + 0.01, -1.1);
  // une étoile au sol
  const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.42 : 0.95, a = i * PI / 5 + PI / 2; e[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); }
  const etoile = poser(new THREE.ShapeGeometry(e), new THREE.MeshStandardMaterial({ color: METAUX[metal], metalness: 0.4, roughness: 0.4 }), 0, 0.022, 0.75); etoile.rotation.x = -PI / 2; etoile.castShadow = false;
  if (noel) { sapin(-1.25, -2.6, 3.3); sapin(1.25, -2.6, 3.3); sapin(-2.75, -1.6, 2.3); sapin(2.75, -1.6, 2.3); sapin(-3.1, 0.2, 1.1); sapin(3.1, 0.2, 1.1); paquet(-1.75, 1.35, 0.4, '#d3202c', '#ffffff'); paquet(-1.3, 1.85, 0.28, '#ffffff', '#d3202c'); paquet(1.75, 1.4, 0.38, '#ffffff', '#d3202c'); paquet(1.3, 1.9, 0.27, '#1f7a45', '#ffcf4a'); }
  // les projecteurs : un cône de lumière par métal gagné, et deux de plus
  for (let i = 0; i < 2 + metal * 2; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(1, 7, 32, 1, true).translate(0, -3.5, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? METAUX[metal] : couleur, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    c.position.set((i - (1 + metal * 2) / 2) * (5.6 / (2 + metal * 2)), 6.4, -2.1); scene.add(c); projecteurs.push(c);
  }
}

/** Le coffre-cadeau, au-dessus de la troupe ; il descend, tremble, puis s'ouvre. */
function faireCoffre() {
  coffre = new THREE.Group(); const bleu = mat(noel ? '#c3202c' : '#2748c9', { roughness: 0.45 }), or = mat('#f3b52f', { metalness: 0.8, roughness: 0.25, emissive: '#8a5a00', emissiveIntensity: 0.25 });
  poser(new THREE.BoxGeometry(1.1, 0.55, 0.72), bleu, 0, 0.275, 0, coffre); for (const x of [-0.5, 0.5]) poser(new THREE.BoxGeometry(0.12, 0.57, 0.76), or, x, 0.275, 0, coffre); poser(new THREE.BoxGeometry(1.14, 0.08, 0.76), or, 0, 0.53, 0, coffre);
  const c = (coffre.userData.couvercle = new THREE.Group()); c.position.set(0, 0.56, -0.36); coffre.add(c);
  const rond = poser(new THREE.CylinderGeometry(0.36, 0.36, 1.1, 28, 1, false, 0, PI), bleu, 0, 0, 0.36, c); rond.rotation.z = PI / 2; for (const x of [-0.5, 0.5]) { const b = poser(new THREE.CylinderGeometry(0.385, 0.385, 0.12, 28, 1, false, 0, PI), or, x, 0, 0.36, c); b.rotation.z = PI / 2; }
  poser(new THREE.BoxGeometry(0.2, 0.24, 0.06), or, 0, -0.02, 0.74, c);
  const lueur = (coffre.userData.lueur = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 32, 1, true).translate(0, 0.95, 0), new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))); lueur.rotation.x = PI; lueur.position.y = 2.4; coffre.add(lueur);
  coffre.visible = false; scene.add(coffre);
}

/** Les confettis : plus il y a d'étoiles, plus il y en a. */
function faireConfettis() {
  const n = noel ? 260 : [90, 170, 280][metal], m = new THREE.InstancedMesh(noel ? new THREE.CircleGeometry(0.035, 8) : new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), teintes = noel ? ['#ffffff'] : [METAUX[metal], couleur, '#ffffff', '#ff7a59', '#57b04f', '#4aa3ff'];
  confettis = { m, grains: Array.from({ length: n }, (_, i) => { m.setColorAt(i, new THREE.Color(teintes[i % teintes.length])); return { x: (random() - 0.5) * 8, y: random() * 6, z: (random() - 0.5) * 4 - 0.3, v: 0.5 + random() * 0.8, a: random() * 6, w: 1 + random() * 3 }; }) };
  m.frustumCulled = false; m.visible = false; scene.add(m);
}

async function amener(p) {
  const gltf = await charger(`/3d/renardeau.glb?perso=${p.id}`), corps = normaliser(gltf.scene, p.h); if (noel) costumer(gltf.scene, p);
  p.groupe = new THREE.Group(); p.groupe.add(corps, ombreDouce(1.05, 0.85)); p.groupe.position.set(p.x, (p.y || 0) + 0.02, p.z); scene.add(p.groupe);
  const bouche = await poserBouche(gltf.scene).catch(() => null); p.pilote = piloteRenardeau(gltf, { vivant: true });
  if (bouche) p.pilote.levres = animerBouche(bouche);
  p.pilote.lancer(REPOS, true);
}

const JOIE = ['Hourra', 'LeverLesBras', 'Applaudir', 'Hop_with_Arms_Raised'];
const geste = (p, nom, boucle = false) => p.pilote.lancer(nom, boucle);

/** Une nouvelle phrase commence : ceux qui la chantent ouvrent la bouche, les autres les accompagnent. */
function nouvelleLigne(i, t) {
  const l = chanson.lignes[i], suite = chanson.lignes[i + 1]?.[0] ?? chanson.fin, duree = max(0.4, suite - t), texte = l[2];
  const prof = partDeChant(chanson.lignes, i);
  for (const [k, p] of troupe.entries()) {
    const chante = l[1] === 't' || (l[1] === 'p' ? p.role === 'p' && p.rang === prof : p.role === l[1]);
    p.chante = chante;
    if (chante) p.pilote.dire(duree, { piste: chanson.bouche, debut }); else p.pilote.dire(0, {});
    if (l[1] === 'x') geste(p, ['Bubble_Dance', 'Tourner', 'Hourra', 'Applaudir'][(k + i) % 4]);
    else if (/lève les bras|Ouvre-la|joyeux Noël/.test(texte)) geste(p, 'LeverLesBras');
    else if (/[Bb]ravo/.test(texte)) geste(p, 'Applaudir');
    else if (l[1] === 't') { if (/pas de plus|vacances|danse/.test(texte)) geste(p, k % 2 ? 'Bubble_Dance' : 'Hourra'); }
    else if (chante) geste(p, ['Talk_with_Hands_Open', 'Talk_with_Left_Hand_Raised', 'Talk_with_Right_Hand_Open'][i % 3]);
    else geste(p, i % 2 ? 'Applaudir' : REPOS, !(i % 2));
  }
  // la caméra : de près pour un couplet, de loin pour le refrain
  const large = innerWidth / max(1, innerHeight), loin = max(6, 4.9 / large);
  if (l[1] === 'r' && etatCoffre === 'cache') { oeil.set(0.5 * (i % 2 ? 1 : -1), 1.35, max(3.4, 2.4 / large)); vise.set(0, 0.95, 0.7); }
  else if (l[1] === 'p') { const p = troupe.find((x) => x.role === 'p' && x.rang === prof); oeil.set(p.x * 0.85, 2.45, 1.35); vise.set(p.x, 1.5, -1); }
  else if (l[1] === 'c') { oeil.set(i % 2 ? 1.2 : -1.2, 1.4, max(4.2, 3.3 / large)); vise.set(0, 0.95, 0.3); }
  else if (/voici mon cadeau|carte de Riko/.test(texte)) { oeil.set(0, 1.5, max(3.6, 2.6 / large)); vise.set(0, 1.6, 0); }
  else { oeil.set((i % 3 - 1) * (large < 0.8 ? 0.45 : 1.3), 1.9 + (i % 2) * 0.5, loin); vise.set(0, etatCoffre === 'cache' ? 1.15 : 1.5, 0); }
}

window.choeur = {
  chanter(d, c) { chanson = c; debut = d; ligne = -1; confettis.m.visible = true; },
  taire() { chanson = null; confettis.m.visible = false; for (const p of troupe) { p.pilote?.dire(0, {}); p.pilote?.lancer(REPOS, true); } },
  /** cache, ferme (il descend et tremble) ou ouvert. */
  coffre(e) { etatCoffre = e; coffre.visible = e !== 'cache'; if (e === 'ferme') { ouverture = 0; coffre.position.y = 5; } if (e === 'ouvert') for (const p of troupe) geste(p, JOIE[floor(random() * JOIE.length)]); },
  etat: () => ({ ligne, chante: troupe.filter((p) => p.chante).map((p) => p.id), coffre: etatCoffre, ouverture }),
};

function tailler() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / max(1, innerHeight); camera.fov = camera.aspect < 0.8 ? 46 : 36; camera.updateProjectionMatrix(); if (!chanson) { const large = innerWidth / max(1, innerHeight); oeil.set(0, 1.9, max(6, 4.9 / large)); vise.set(0, 1.1, 0); } }

const o3 = new THREE.Object3D();
function image(dt) {
  const t = chanson ? (Date.now() - debut) / 1000 : performance.now() / 1000, temps = chanson ? battementDe(chanson.battements, t) : t * 1.2;
  if (chanson) { const i = lignesDe(chanson.lignes, t); if (i !== ligne && i >= 0) { ligne = i; nouvelleLigne(i, t); } }
  const refrain = chanson && ligne >= 0 && 'tx'.includes(chanson.lignes[ligne][1]), b = floor(temps);
  if (b !== battement) { battement = b; // la musique seule : une nouvelle danse tous les huit temps
    if (chanson && ligne >= 0 && chanson.lignes[ligne][1] === 'x' && b % 8 === 0) for (const [k, p] of troupe.entries()) if (p.pilote) geste(p, ['Bubble_Dance', 'Hourra', 'Tourner', 'Applaudir', 'LeverLesBras'][(k + b / 8) % 5]);
  }
  for (const [k, p] of troupe.entries()) {
    if (!p.pilote) continue;
    p.pilote.maj(dt);
    const d = pas(danse, k, temps, chanson ? (refrain ? 1 : p.chante ? 0.6 : 0.35) : 0.12), r = danse === 4 && refrain && p.role === 'c' ? placeDeRonde(k, copains.length, temps) : null;
    const x = r ? r.x : p.x + d.x, z = r ? r.z : p.z + d.z, vif = min(1, dt * 9);
    p.groupe.position.x += (x - p.groupe.position.x) * vif; p.groupe.position.z += (z - p.groupe.position.z) * vif; p.groupe.position.y = (p.y || 0) + 0.02 + d.y;
    p.groupe.rotation.y += ((r ? r.cap : d.tour) - p.groupe.rotation.y) * (d.net ? 1 : vif); p.groupe.rotation.z = d.penche;
  }
  for (const [i, c] of projecteurs.entries()) { c.rotation.z = sin(temps * PI / 8 + i * 1.3) * 0.32; c.material.opacity = (chanson ? 0.05 + 0.05 * (1 - (temps - b)) : 0.05) * (refrain ? 1.3 : 1); }
  if (coffre.visible) {
    const haut = 2.75; coffre.position.y += (haut - coffre.position.y) * min(1, dt * 3.2); const ouvert = etatCoffre === 'ouvert'; ouverture += ((ouvert ? 1 : 0) - ouverture) * min(1, dt * 6);
    coffre.position.x = 0; coffre.position.z = -0.9; coffre.rotation.z = ouvert ? 0 : sin(temps * PI * 4) * 0.05; coffre.rotation.y = sin(temps * PI / 8) * 0.25; coffre.userData.couvercle.rotation.x = -1.9 * ouverture; coffre.userData.lueur.material.opacity = 0.5 * ouverture; coffre.scale.setScalar(1 + 0.12 * ouverture);
  }
  if (confettis.m.visible) {
    const force = refrain ? 1 : 0.35;
    confettis.grains.forEach((g, i) => { g.y -= g.v * dt * 1.4; if (g.y < -0.1) g.y = 5.5 + random(); g.a += g.w * dt; o3.position.set(g.x + sin(g.a) * 0.25, g.y, g.z); o3.rotation.set(g.a, g.a * 0.7, 0); o3.scale.setScalar(i / confettis.grains.length < force ? 1 : 0); o3.updateMatrix(); confettis.m.setMatrixAt(i, o3.matrix); });
    confettis.m.instanceMatrix.needsUpdate = true;
  }
  const d = min(1, dt * 2.6); camera.position.lerp(oeil, d); visee.lerp(vise, d); camera.lookAt(visee); renderer.render(scene, camera);
}

async function partir() {
  renderer = creerRendu(document.querySelector('#scene'), { alpha: true, exposition: 1.1 }); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.4;
  scene.add(new THREE.HemisphereLight('#fff6e6', '#b98a6a', 1)); soleil = new THREE.DirectionalLight('#fff0d8', 2.1); soleil.position.set(3, 8, 6); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); soleil.shadow.bias = -0.0008; soleil.shadow.normalBias = 0.03; scene.add(soleil);
  decor(); faireCoffre(); faireConfettis();
  // un par un : la mémoire du téléphone respire ; Riko d'abord, et un prof qui manque n'arrête pas la fête
  await amener(troupe[0]);
  for (const p of troupe.slice(1)) await amener(p).catch(() => { p.pilote = null; });
  for (const p of [...troupe]) if (!p.pilote) troupe.splice(troupe.indexOf(p), 1);
  tailler(); camera.position.copy(oeil); visee.copy(vise); addEventListener('resize', tailler);
  boucleImages(renderer, image, 0.05, qualiteAuto(renderer, soleil)); envoyer('pret');
}
partir().catch((e) => envoyer('erreur', { message: String(e?.message || e) }));
