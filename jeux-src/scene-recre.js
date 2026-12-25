// La cour de récré : l'avatar de l'enfant et un copain d'école, pour discuter (jeu=cour) ou jouer (foot, basket, billes,
// pingpong, tennis). Page assets/jeux/recre.html, ouverte par lib/ecrans/recre.dart et lib/ecrans/avatar.dart.
//
// Adresse : ?jeu=…&mode=solo|deux|ligne&cote=0|1&a=<perso>&b=<perso>&na=<nom>&nb=<nom>[&va=<voix>&vb=<voix>][&tb=<tenue du copain>][&vite]
// Commandes (Flutter → page) : window.recre.dire(qui, geste[, mot]), .levres(qui, piste, debut), .recevoir(message), .photo(), .inviter(b, nb).
// Messages (page → Flutter) : pret, envoi { m } (à porter à l'autre téléphone), fin { points }, photo { image }, encore.
// Le joueur 0 est du côté de +z, le joueur 1 de l'autre ; dans une partie à deux téléphones, chacun voit la cour de son côté,
// et décide seul de ses propres coups. Les règles sont dans recre-regles.js.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { animerBouche, poserBouche } from './bouche.js';
import { envoyer, charger, normaliser, creerRendu, ombreDouce, creerAnimateur, piloteRenardeau, boucleImages, qualiteAuto, REPOS } from './commun.js';
import { creerVoix } from './recre-voix.js';
import { arrete, balle, billesDepart, BUT, CERCLE, dedans, MANCHES, POINTS, rouler, sortie, TERRAINS, trajet } from './recre-regles.js';

const Q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), { min, max, abs, sin, PI, random } = Math;
const jeu = Q.get('jeu') || 'cour', mode = Q.get('mode') || 'solo', moi = mode === 'ligne' ? Number(Q.get('cote')) || 0 : 0;
const vite = Q.has('vite') ? 4 : 1, noms = [Q.get('na') || 'Moi', Q.get('nb') || 'Copain'];
const ici = (i) => mode === 'deux' || i === moi; // ce joueur touche cet écran
const ordi = (i) => mode === 'solo' && i === 1;
const borne = (v, a, b) => max(a, min(b, v));

let renderer, scene, camera, soleil, regles = null, points = [0, 0], fini = false, sommeil = 0;
const perso = [null, null], anim = creerAnimateur(), attendre = (s) => anim.animer(s, () => {});
const vise = new THREE.Vector3(), oeil = new THREE.Vector3(), visee = new THREE.Vector3();

// ---------- petits sons fabriqués sur place
let audio = null;
const contexte = () => (audio ||= new AudioContext());
function son(f, d = 0.09, type = 'sine', vol = 0.12, vers = f) {
  try {
    const t = contexte().currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(vers, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch { /* sans son */ }
}
// ---------- l'arbitre, les joueurs et les copains (recre-voix.js)
const voix = creerVoix({ contexte, noms: [Q.get('va'), Q.get('vb')], levres: (i, piste, debut, sec) => perso[i]?.pilote.dire(sec, { piste, debut }), muet: jeu === 'cour' || Q.has('vite') });
let accueil = false;
/** L'arbitre ouvre la partie ; si le son attend un premier appui, il parle à ce moment-là. */
function accueillir() { if (contexte().state !== 'running') { accueil = true; return; } accueil = false; void voix.cour(); void voix.suite([['arbitre', jeu]]); }
const bravo = () => [523, 659, 784].forEach((f, i) => setTimeout(() => son(f, 0.18, 'triangle', 0.12), i * 90));

// ---------- décor
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const poser = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const boite = (l, h, p, c, x, y, z, parent) => poser(new THREE.BoxGeometry(l, h, p), mat(c), x, y, z, parent);
const barre = (a, b, r, m, parent = scene) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = poser(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), m, 0, 0, 0, parent); o.position.copy(A).lerp(B, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o; };
const trait = (l, p, x, z, c = 0xffffff, y = 0.012) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(l, p), new THREE.MeshBasicMaterial({ color: c })); o.rotation.x = -PI / 2; o.position.set(x, y, z); scene.add(o); return o; };
const image = (l, h, dessin) => { const c = document.createElement('canvas'); c.width = l; c.height = h; dessin(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

function cour() {
  scene.background = new THREE.Color('#bfe6ff'); scene.fog = new THREE.Fog('#cfeaf7', 24, 60);
  const sol = image(512, 512, (g) => { g.fillStyle = '#8fcf6a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = `hsla(${95 + random() * 20},48%,${50 + random() * 16}%,.35)`; g.fillRect(random() * 512, random() * 512, 3, 7); } });
  sol.wrapS = sol.wrapT = THREE.RepeatWrapping; sol.repeat.set(16, 16);
  const herbe = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: sol, roughness: 1 })); herbe.rotation.x = -PI / 2; herbe.position.y = -0.01; herbe.receiveShadow = true; scene.add(herbe);
  // l'école, des deux côtés : chaque joueur en voit une façade
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 1.5, 0, s * 19); e.rotation.y = s > 0 ? PI : 0; scene.add(e);
    boite(17, 4.6, 4, 0xf6d9a8, 0, 2.3, 0, e); boite(17.6, 0.5, 4.6, 0xc65a34, 0, 4.8, 0, e); boite(4, 6, 4.8, 0xf2c98a, 0, 3, 0.1, e);
    const toit = poser(new THREE.ConeGeometry(3.4, 1.8, 4), mat(0xc65a34), 0, 6.9, 0.1, e); toit.rotation.y = PI / 4;
    for (let i = -3; i <= 3; i++) if (i) for (const y of [1.3, 3.2]) { boite(1.5, 1.2, 0.1, 0xffffff, i * 2.15, y, 2.02, e); boite(1.26, 0.96, 0.12, 0x7fc4e8, i * 2.15, y, 2.04, e); }
    boite(1.7, 2.4, 0.12, 0x2f78c4, 0, 1.2, 2.5, e);
    const nom = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ transparent: true, map: image(720, 180, (g) => { g.fillStyle = '#23324a'; g.font = '800 104px Baloo2,sans-serif'; g.textAlign = 'center'; g.fillText("L'école de Riko", 360, 126); }) })); nom.position.set(0, 4.2, 2.52); e.add(nom);
  }
  const tronc = mat(0x7a5232), vert = [0x3f9a4b, 0x57b04f, 0x2e8b57].map((c) => mat(c)), boule = new THREE.IcosahedronGeometry(1, 2);
  for (const [i, [x, z]] of [[-8, -10], [9, -11], [-10, 3], [10, 5], [-9, 12], [8.5, 13], [-11.5, -4], [11.5, -4]].entries()) {
    poser(new THREE.CylinderGeometry(0.2, 0.28, 2, 8), tronc, x, 1, z);
    for (const [a, b, c, r] of [[0, 2.9, 0, 1.4], [0.8, 2.4, 0.3, 0.95], [-0.8, 2.5, -0.2, 1]]) poser(boule, vert[i % 3], x + a, b, z + c).scale.setScalar(r);
  }
  const bois = mat(0xe8a55b), blanc = mat(0xffffff);
  for (const x of [-7.4, 7.4]) { for (let z = -9; z <= 9; z += 1.5) poser(new THREE.BoxGeometry(0.12, 0.9, 0.12), blanc, x, 0.45, z); boite(0.08, 0.1, 18, 0xffffff, x, 0.7, 0); boite(0.08, 0.1, 18, 0xffffff, x, 0.35, 0); }
  for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(s * 6.1, 0, s * 2); b.rotation.y = -s * PI / 2; scene.add(b); poser(new THREE.BoxGeometry(2.2, 0.1, 0.5), bois, 0, 0.5, 0, b); poser(new THREE.BoxGeometry(2.2, 0.4, 0.08), bois, 0, 0.85, -0.24, b); for (const x of [-0.9, 0.9]) boite(0.1, 0.5, 0.4, 0x51607a, x, 0.25, 0, b); }
}

const goudron = (l, p, c = 0xd98a5a) => { const o = poser(new THREE.PlaneGeometry(l, p), mat(c, { roughness: 1 }), 0, 0.002, 0); o.rotation.x = -PI / 2; o.castShadow = false; return o; };

function ballon(genre, r) {
  const t = image(512, 256, (g) => {
    if (genre === 'foot') { g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#23324a'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(i * 85 + (j % 2) * 42 + 20 * sin(k * 1.257), 32 + j * 64 - 20 * Math.cos(k * 1.257)); g.fill(); } }
    else if (genre === 'basket') { g.fillStyle = '#e8731a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#5a2c10'; g.lineWidth = 7; for (const x of [64, 192, 320, 448]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke(); }
    else { g.fillStyle = genre === 'tennis' ? '#d8f04a' : '#ffffff'; g.fillRect(0, 0, 512, 256); if (genre === 'tennis') { g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, 128 + 70 * sin(x / 40.7)); g.stroke(); } }
  });
  return poser(new THREE.SphereGeometry(r, 28, 18), new THREE.MeshStandardMaterial({ map: t, roughness: genre === 'pingpong' ? 0.4 : 0.75 }));
}

// ---------- les personnages
async function amener(i, id, tenue = '') {
  const gltf = await charger(`/3d/renardeau.glb?perso=${encodeURIComponent(id)}${tenue ? `&tenue=${encodeURIComponent(tenue)}` : ''}`);
  if (perso[i]) scene.remove(perso[i].groupe);
  const groupe = new THREE.Group(), corps = normaliser(gltf.scene, 1.7), ombre = ombreDouce(1.1, 0.9);
  groupe.add(corps, ombre); groupe.rotation.y = i ? 0 : PI; scene.add(groupe);
  const bouche = await poserBouche(gltf.scene).catch(() => null), pilote = piloteRenardeau(gltf, { vivant: true });
  if (bouche) pilote.levres = animerBouche(bouche);
  pilote.lancer(REPOS, true);
  const mainDroite = gltf.scene.getObjectByName('mixamorigRightHand') || gltf.scene.getObjectByName('RightHand');
  return (perso[i] = { id, groupe, corps, pilote, mainDroite });
}
const geste = (i, nom) => perso[i]?.pilote.jouer(nom, { boucle: false });
function raquette(i, genre) {
  const p = perso[i], g = new THREE.Group(), rouge = mat(i ? 0x2f78c4 : 0xd5402b, { roughness: 0.6 }), manche = mat(0xc99255);
  if (genre === 'pingpong') { const t = poser(new THREE.CylinderGeometry(0.1, 0.1, 0.022, 28), rouge, 0, 0.17, 0, g); t.rotation.x = PI / 2; poser(new THREE.CylinderGeometry(0.016, 0.018, 0.13, 10), manche, 0, 0.02, 0, g); }
  else {
    poser(new THREE.TorusGeometry(0.14, 0.014, 8, 32), rouge, 0, 0.42, 0, g).scale.y = 1.25; poser(new THREE.CylinderGeometry(0.018, 0.02, 0.27, 10), manche, 0, 0.1, 0, g);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.14, 28), new THREE.MeshBasicMaterial({ side: 2, transparent: true, map: image(128, 128, (c) => { c.strokeStyle = '#ffffffdd'; c.lineWidth = 2; for (let k = 4; k < 128; k += 11) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 128); c.moveTo(0, k); c.lineTo(128, k); c.stroke(); } }) })); f.position.y = 0.42; f.scale.y = 1.25; g.add(f);
  }
  const s = new THREE.Vector3(); p.mainDroite.updateWorldMatrix(true, false); p.mainDroite.getWorldScale(s); g.scale.setScalar(1 / s.x); g.position.y = 0.07 / s.x; g.rotation.x = 0.5; p.mainDroite.add(g);
}

// ---------- l'écran : score, consigne, annonce
const texte = (t = '') => { $('#consigne').textContent = t; };
let effacer = 0;
function annoncer(t) { const a = $('#annonce'); a.textContent = t; a.classList.add('la'); clearTimeout(effacer); effacer = setTimeout(() => a.classList.remove('la'), 1100 / vite); }
function afficher(tour = null) { [...$('#score').children].forEach((d, i) => { d.children[0].textContent = noms[i]; d.children[1].textContent = points[i]; d.classList.toggle('joue', tour === i); }); }
function boutons(liste = []) { $('#bas').replaceChildren(...liste.map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { debloquer(); f(); }; return b; })); }
function debloquer() { if (audio?.state === 'suspended') void audio.resume().then(() => { if (accueil && !fini) accueillir(); }); }
// deux téléphones n'avancent pas exactement ensemble : chaque coup porte le numéro de sa manche, et attend son tour s'il arrive tôt
let partie = 0; const attente = [], cle = () => partie * 1000 + regles.manche();
const emettre = (m) => { if (mode === 'ligne') envoyer('envoi', { m: { ...m, c: cle() } }); };
function lireCoups() { while (attente.length && !fini && attente[0].c <= cle()) { const m = attente.shift(); if (m.c === cle()) regles.recu(m); } }
function point(i) { points[i]++; bravo(); geste(i, random() < 0.5 ? 'Hourra' : 'JaiGagne'); geste(1 - i, 'Applaudir'); afficher(); }
let encoreAttendu = false; // l'autre a déjà demandé une nouvelle partie
function terminer() {
  fini = true; boutons(); texte(); $('#jauge').hidden = true;
  const [a, b] = points, g = a === b ? null : a > b ? 0 : 1;
  $('#fin h1').textContent = g === null ? 'Égalité !' : mode !== 'deux' && g === moi ? 'Gagné, bravo !' : `${noms[g]} gagne !`;
  $('#fin p').textContent = `${a} à ${b}. ${g === null ? 'Vous êtes aussi forts !' : mode === 'solo' && g === 1 ? 'Bien joué quand même. On recommence ?' : 'Belle partie !'}`;
  $('#fin').hidden = false; if (g !== null) { geste(g, 'Bubble_Dance'); geste(1 - g, 'Applaudir'); } else geste(0, 'TapeLa'), geste(1, 'TapeLa');
  void voix.foule('ouais', 0.6); void voix.suite(g === null ? [['arbitre', 'nul'], [1, 'egalite']] : [['arbitre', 'fin'], [g, 'gagne'], [1 - g, 'bravo']]);
  envoyer('fin', { points }); if (encoreAttendu) rejouer(true);
}
function rejouer(deLui = false) { if (!fini) return; partie++; if (!deLui) emettre({ k: 'encore' }); fini = false; encoreAttendu = false; points = [0, 0]; $('#fin').hidden = true; afficher(); regles.debut(); accueillir(); envoyer('encore'); }

/** L'endroit touché, sur un plan (par défaut le sol). */
const rayon = new THREE.Raycaster(), plan = new THREE.Plane();
function touche(e, normale = [0, 1, 0], d = 0) { rayon.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera); return rayon.ray.intersectPlane(plan.set(new THREE.Vector3(...normale), -d), new THREE.Vector3()); }
function regarder(ox, oy, oz, x, y, z, sec = false) { oeil.set(ox, oy, oz); vise.set(x, y, z); if (sec) { camera.position.copy(oeil); visee.copy(vise); } }

// ---------- le foot : cinq tirs au but chacun
function foot() {
  const b = ballon('foot', 0.13), cible = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 28), new THREE.MeshBasicMaterial({ color: 0xffcf3f, side: 2 })); cible.visible = false; scene.add(cible);
  const blanc = mat(0xffffff, { roughness: 0.4 }), { large: L, haut: H, z: Z } = BUT;
  for (const x of [-L, L]) { barre([x, 0, Z], [x, H, Z], 0.05, blanc); barre([x, 0, Z - 1], [x, H, Z], 0.025, blanc); } barre([-L, H, Z], [L, H, Z], 0.05, blanc);
  const filet = image(256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 3; for (let k = 0; k <= 256; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } });
  const toile = new THREE.Mesh(new THREE.PlaneGeometry(2 * L, Math.hypot(H, 1)), new THREE.MeshBasicMaterial({ map: filet, transparent: true, opacity: 0.75, side: 2 })); toile.position.set(0, H / 2, Z - 0.5); toile.rotation.x = Math.atan2(1, H); scene.add(toile);
  trait(9, 0.08, 0, Z); trait(0.08, 5, -4.5, Z + 2.5); trait(0.08, 5, 4.5, Z + 2.5); trait(9, 0.08, 0, Z + 5); const pt = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); pt.rotation.x = -PI / 2; pt.position.y = 0.013; scene.add(pt);
  let n = 0, tir = null, plonge = null, etape = '', vol = 0;
  const tireur = () => n % 2, gardien = () => 1 - n % 2;
  const vueGardien = () => mode !== 'deux' && gardien() === moi;
  function manche() {
    tir = plonge = null; vol = 0; etape = 'choix'; cible.visible = false; b.position.set(0, 0.13, 0);
    const T = perso[tireur()], G = perso[gardien()];
    T.groupe.position.set(-0.42, 0, 0.75); T.groupe.rotation.set(0, PI - 0.25, 0); G.groupe.position.set(0, 0, Z + 0.25); G.groupe.rotation.set(0, 0, 0); T.pilote.lancer(REPOS, true); G.pilote.lancer(REPOS, true);
    if (vueGardien()) regarder(0, 3.7, Z - 3.6, 0, 0.35, -1.6); else regarder(0.6, 2.35, 5.3, 0, 0.75, Z);
    toile.visible = !vueGardien(); afficher(tireur());
    if (n === 2 * MANCHES - 2) voix.dire('arbitre', 'derniere'); else if (n) voix.dire(gardien(), 'tire', { chance: 0.35 });
    if (mode === 'deux') { texte(`${noms[gardien()]}, choisis ton côté en secret !`); boutons([['Gauche', -1.5], ['Milieu', 0], ['Droite', 1.5]].map(([t, x]) => [t, () => { plonger(x); boutons(); texte(`${noms[tireur()]}, touche le but pour tirer !`); }])); }
    else if (ici(tireur())) texte('Touche le but, là où tu veux tirer !');
    else if (ordi(tireur())) { texte('Prépare-toi à plonger !'); attendre(1.7).then(() => { if (etape !== 'choix') return; texte('Touche le côté où va le ballon !'); tirer((random() - 0.5) * 4, 0.25 + random() * 1.35); }); }
    else texte('Gardien, touche le côté où tu vas plonger !');
  }
  function tirer(x, y) { if (tir) return; tir = { x, y }; if (ordi(gardien())) plonge = random() < 0.42 ? borne(x + (random() - 0.5) * 0.8, -1.9, 1.9) : random() < 0.5 ? 0 : -Math.sign(x) * 1.5; partir(); }
  function plonger(x) { if (plonge === null) plonge = borne(x, -1.9, 1.9); partir(); }
  function partir() { // solo, l'enfant dans le but : le ballon part, il réagit pendant le vol
    if (etape !== 'choix' || !tir || (plonge === null && !(mode === 'solo' && gardien() === 0))) return;
    etape = 'elan'; if (ici(tireur()) && mode !== 'deux') { cible.visible = true; cible.position.set(tir.x, tir.y, Z + 0.05); } if (!ordi(tireur())) texte();
    geste(tireur(), 'TirAuBut'); attendre(0.62).then(() => { etape = 'vol'; son(130, 0.12, 'triangle', 0.3, 60); });
  }
  function arrivee() {
    const sauve = plonge !== null && arrete(tir.x, tir.y, plonge); etape = 'fin'; cible.visible = false; texte();
    if (sauve) { void voix.foule('oh'); void voix.suite([[gardien(), 'arret'], ['arbitre', 'arret', 0.5], [tireur(), ['presque', 'rate'], 0.4]]); annoncer('Arrêté !'); son(220, 0.2, 'square', 0.06, 110); geste(gardien(), 'Fort'); const d = b.position.clone(); anim.animer(0.7, (k) => b.position.set(d.x + d.x * k, max(0.13, d.y + 0.9 * sin(k * PI) - d.y * k), d.z + 2.6 * k)); }
    else { void voix.foule('ouais'); void voix.suite([[tireur(), ['but', 'but-2']], ['arbitre', 'but', 0.5], [gardien(), ['joli', 'bien-joue'], 0.35]]); annoncer('But !'); point(tireur()); const d = b.position.clone(); anim.animer(0.5, (k) => b.position.set(d.x, max(0.13, d.y * (1 - k * k)), d.z - 0.6 * k)); }
    attendre(2.3).then(() => { if (++n >= 2 * MANCHES) terminer(); else manche(); });
  }
  return {
    debut() { n = 0; manche(); },
    maj(dt) {
      const G = perso[gardien()].groupe;
      if (etape === 'vol') {
        vol += dt / (mode === 'solo' && gardien() === 0 ? 1.25 : 0.62); const k = min(1, vol);
        b.position.set(tir.x * k, 0.13 + (tir.y - 0.13) * k + 0.35 * sin(k * PI), (Z + 0.1) * k); b.rotation.x -= dt * 14;
        if (k >= 1) arrivee();
      }
      if (etape === 'vol' || etape === 'fin') { const c = plonge ?? 0; G.position.x += (c - G.position.x) * min(1, dt * 7); const s = borne((c - G.position.x) * 1.1 + c * 0.28, -1.1, 1.1); G.rotation.z += (-s - G.rotation.z) * min(1, dt * 8); G.position.y = 0; if (vueGardien()) oeil.x = vise.x = G.position.x * 0.75; }
    },
    appui(e) {
      if (vueGardien()) { if (etape === 'choix' && mode === 'solo') return; const p = touche(e, [0, 0, 1], Z); if (p && plonge === null && etape !== 'fin') { plonger(p.x); emettre({ k: 'plonge', x: p.x }); if (mode === 'ligne' && !tir) texte('Et maintenant, le tir…'); } return; }
      if (etape !== 'choix' || !ici(tireur()) || (mode === 'deux' && plonge === null)) return;
      const p = touche(e, [0, 0, 1], Z); if (!p || abs(p.x) > L + 0.4 || p.y > H + 0.5) return;
      const m = { k: 'tir', x: borne(p.x, -2.15, 2.15), y: borne(p.y, 0.2, 1.75) }; tirer(m.x, m.y); emettre(m); if (mode === 'ligne' && plonge === null) texte(`${noms[gardien()]} choisit son côté…`);
    },
    recu(m) { if (m.k === 'tir' && tireur() !== moi) tirer(borne(m.x, -2.15, 2.15), borne(m.y, 0.2, 1.75)); if (m.k === 'plonge' && gardien() !== moi) plonger(m.x); },
    manche: () => n, etat: () => ({ n, etape, tireur: tireur() }),
  };
}

// ---------- le basket : cinq lancers chacun
function basket() {
  goudron(8, 11, 0xd07a4a); trait(3, 0.07, 0, -0.4); trait(0.07, 4.2, -1.5, -2.5); trait(0.07, 4.2, 1.5, -2.5); trait(8, 0.07, 0, -4.6);
  const Z = -3.9, H = 2.75, gris = mat(0x51607a, { roughness: 0.5 }); barre([0, 0, Z - 0.8], [0, 3.1, Z - 0.8], 0.08, gris); barre([0, 3, Z - 0.8], [0, 3.1, Z - 0.35], 0.05, gris);
  boite(1.7, 1.15, 0.06, 0xffffff, 0, 3.3, Z - 0.32); for (const [l, h, x, y] of [[0.62, 0.04, 0, 3.42], [0.62, 0.04, 0, 3.0], [0.04, 0.44, -0.3, 3.21], [0.04, 0.44, 0.3, 3.21]]) boite(l, h, 0.02, 0xe0572b, x, y, Z - 0.28);
  const cercle = poser(new THREE.TorusGeometry(0.27, 0.022, 10, 36), mat(0xe0572b, { roughness: 0.4 }), 0, H, Z); cercle.rotation.x = PI / 2;
  const filet = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.17, 0.4, 20, 4, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.8 })); filet.position.set(0, H - 0.21, Z); scene.add(filet);
  const b = ballon('basket', 0.15), aiguille = $('#jauge i');
  let n = 0, t = 0, etape = '', p0 = new THREE.Vector3();
  const qui = () => n % 2, vitesse = () => 0.62 + Math.floor(n / 2) * 0.1, p = () => { const u = (t * vitesse()) % 2; return u < 1 ? u : 2 - u; };
  function manche() {
    const i = qui(), x = [0, -0.9, 0.9, -0.5, 0.5][Math.floor(n / 2) % 5]; etape = 'vise'; t = 0;
    perso[i].groupe.position.set(x, 0, 0.3); perso[i].groupe.rotation.set(0, PI + Math.atan2(x, 4.2), 0); perso[1 - i].groupe.position.set(x > 0 ? -2 : 2, 0, -1.2); perso[1 - i].groupe.rotation.set(0, x > 0 ? 1.1 : -1.1, 0);
    perso[i].pilote.lancer(REPOS, true); p0.set(x + 0.26, 1.12, -0.1); b.position.copy(p0); regarder(x * 0.5 + 0.9, 2.1, 4.4, 0, 1.9, Z); afficher(i); $('#jauge').hidden = !ici(i);
    if (n === 2 * MANCHES - 2) voix.dire('arbitre', 'derniere'); else if (n) voix.dire(i, ['vise', 'a-moi'], { chance: 0.35 });
    if (ici(i)) { texte(mode === 'deux' ? `À ${noms[i]} ! Lance quand la barre est dans le vert.` : 'Lance quand la barre est dans le vert !'); boutons([['Je lance !', () => { if (etape !== 'vise') return; const f = p(); lancer(f); emettre({ k: 'lance', p: f }); }]]); }
    else { boutons(); texte(`${noms[i]} se concentre…`); if (ordi(i)) attendre(1.5).then(() => lancer(borne(0.5 + (random() + random() - 1) * 0.24, 0, 1))); }
  }
  function lancer(f) {
    if (etape !== 'vise') return; etape = 'vol'; $('#jauge').hidden = true; boutons(); texte(); geste(qui(), 'Hop_with_Arms_Raised'); son(300, 0.15, 'sine', 0.1, 520);
    const ok = dedans(f), trop = f - 0.5, z = ok ? Z : Z + (trop < 0 ? borne(-trop * 3.4, 0.36, 1.5) : -borne(trop, 0.16, 0.2)), y = ok ? H + 0.05 : trop < 0 ? H - 0.1 : H + 0.45, a = b.position.clone();
    anim.animer(1.05, (k) => { b.position.set(a.x * (1 - k), a.y + (y - a.y) * k + 1.5 * 4 * k * (1 - k) * 0.55, a.z + (z - a.z) * k); b.rotation.x -= 0.14; }).then(() => {
      const d = b.position.clone();
      if (ok) { void voix.foule('ouais'); void voix.suite([[qui(), ['panier', 'panier-2']], ['arbitre', 'panier', 0.4], [1 - qui(), ['joli', 'bien-joue'], 0.35]]); annoncer('Panier !'); son(900, 0.18, 'triangle', 0.08, 400); point(qui()); filet.scale.y = 1.25; anim.animer(0.3, (k) => { filet.scale.y = 1.25 - 0.25 * k; }); }
      else { void voix.foule('oh', 0.35); void voix.suite([[qui(), trop < 0 ? 'court' : 'fort'], ['arbitre', 'rate', 0.3]]); annoncer(trop < 0 ? 'Trop court !' : 'Trop fort !'); son(160, 0.14, 'square', 0.06, 90); }
      return anim.animer(0.75, (k) => b.position.set(d.x, d.y + (0.15 - d.y) * k * k, d.z + (ok ? 0.1 : trop < 0 ? 0.3 : 1.6) * k));
    }).then(() => { son(110, 0.1, 'triangle', 0.2, 70); return attendre(0.9); }).then(() => { if (++n >= 2 * MANCHES) terminer(); else manche(); });
  }
  return { debut() { n = 0; manche(); }, maj(dt) { if (etape !== 'vise') return; t += dt; aiguille.style.top = `${(1 - p()) * 100}%`; b.position.y = p0.y + 0.03 * sin(t * 5); }, appui() {}, recu(m) { if (m.k === 'lance' && qui() !== moi) lancer(borne(m.p, 0, 1)); }, manche: () => n, etat: () => ({ n, etape, p: p() }) };
}

// ---------- les billes : on tire son calot pour sortir les billes du cercle
function billes() {
  goudron(7, 8, 0xe2c590); const rond = new THREE.Mesh(new THREE.RingGeometry(CERCLE.R - 0.025, CERCLE.R + 0.025, 72), new THREE.MeshBasicMaterial({ color: 0xffffff })); rond.rotation.x = -PI / 2; rond.position.y = 0.012; scene.add(rond);
  const couleurs = [0xe0572b, 0x2f78c4, 0x2e8b57, 0xe9b01e, 0x8e4fb0, 0xe86a92, 0x36a8a0];
  const verre = (c, r) => poser(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshPhysicalMaterial({ roughness: 0.08, clearcoat: 1, map: image(128, 64, (g) => { const k = `#${c.toString(16).padStart(6, '0')}`; g.fillStyle = k; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#ffffffcc'; g.lineWidth = 9; for (const y of [14, 40]) { g.beginPath(); for (let x = 0; x <= 128; x += 4) g.lineTo(x, y + 9 * sin(x / 20.4)); g.stroke(); } }) }), 0, r, 0);
  const vues = couleurs.map((c) => verre(c, CERCLE.r)), calots = [verre(0xf4f1e8, CERCLE.C), verre(0x51607a, CERCLE.C)], fleche = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xe8731a, side: 2 })); fleche.frustumCulled = false; scene.add(fleche);
  let tour = 0, etape = '', tas = [], reste = 0, prise = null;
  const S = (i) => (i ? -1 : 1), calot = () => tas[7], restent = () => tas.slice(0, 7).filter((b) => b.la).length;
  function viser(vx, vz) { const v = Math.hypot(vx, vz), c = calot(); fleche.visible = v > 0.3; if (!fleche.visible) return; const nx = vx / v, nz = vz / v, l = 0.25 + v * 0.17, q = (a, d) => [c.x + nx * a - nz * d, 0.02, c.z + nz * a + nx * d]; fleche.geometry.setAttribute('position', new THREE.Float32BufferAttribute([...q(0.16, 0.035), ...q(0.16, -0.035), ...q(l, 0.035), ...q(l, 0.035), ...q(0.16, -0.035), ...q(l, -0.035), ...q(l, 0.1), ...q(l, -0.1), ...q(l + 0.17, 0)], 3)); fleche.material.color.setHSL(0.09 - 0.09 * v / CERCLE.vmax, 0.9, 0.5); }
  function manche() {
    const i = tour % 2; etape = 'vise'; prise = null; fleche.visible = false; tas[7] = { x: 0, z: S(i) * CERCLE.depart, vx: 0, vz: 0, r: CERCLE.C, m: 2.4, la: true }; calots.forEach((c, k) => { c.visible = k === i; });
    for (const k of [0, 1]) { perso[k].groupe.position.set(k === i ? S(i) * 0.85 : S(k) * 1.15, 0, S(k) * (k === i ? 2.45 : 3.3)); perso[k].groupe.rotation.set(0, k ? 0 : PI, 0); perso[k].pilote.lancer(REPOS, true); }
    const s = S(mode === 'deux' ? i : moi); regarder(0, 4.3, s * 3.9, 0, 0, s * 0.35); afficher(i);
    if (ici(i)) texte(mode === 'deux' ? `À ${noms[i]} ! Tire ta grosse bille en arrière, puis lâche.` : 'Tire ta grosse bille en arrière, puis lâche !');
    else { texte(`${noms[i]} vise…`); if (ordi(i)) attendre(1.4).then(() => { const b = tas.slice(0, 7).filter((x) => x.la), c = b[Math.floor(random() * b.length)], dx = c.x + (random() - 0.5) * 0.3, dz = c.z - calot().z, l = Math.hypot(dx, dz), v = 3.4 + random() * 1.6; tirer(dx / l * v, dz / l * v); }); }
  }
  function tirer(vx, vz) { if (etape !== 'vise') return; Object.assign(calot(), { vx, vz }); etape = 'roule'; reste = 0; fleche.visible = false; texte(); son(700, 0.05, 'triangle', 0.15); }
  function arret() {
    const i = tour % 2, g = tas.slice(0, 7).filter((b) => b.la && sortie(b)); etape = 'compte'; for (const b of g) { b.la = false; points[i]++; } afficher(i);
    if (g.length) { void voix.foule('ouais', 0.4); void voix.suite([[i, g.length > 1 ? 'billes' : 'bille'], [1 - i, ['joli', 'bien-joue'], 0.4]]); bravo(); annoncer(g.length > 1 ? `${g.length} billes !` : 'Une bille !'); geste(i, 'JaiGagne'); geste(1 - i, 'Applaudir'); } else { void voix.suite([[i, ['rate', 'presque']], ['arbitre', 'rate', 0.25]]); annoncer('Raté !'); }
    attendre(g.length ? 2 : 1.2).then(() => { tour++; if (!restent() || tour >= 20) terminer(); else manche(); });
  }
  return {
    debut() { tour = 0; tas = billesDepart(); vues.forEach((v) => { v.visible = true; }); manche(); },
    maj(dt) {
      if (etape === 'roule') { reste += dt; let bouge = true; while (reste > 0 && bouge) { const v = tas.map((b) => b.vx); bouge = rouler(tas); reste -= 1 / 240; if (tas.some((b, k) => abs(b.vx - v[k]) > 0.35)) son(1500 + random() * 500, 0.04, 'triangle', 0.1); } if (!bouge) arret(); }
      tas.forEach((b, k) => { const o = k < 7 ? vues[k] : calots[tour % 2]; if (k < 7 && !b.la) { o.visible = false; return; } o.position.set(b.x, b.r, b.z); o.rotation.x += b.vz * dt / b.r; o.rotation.z -= b.vx * dt / b.r; });
    },
    appui(e) { if (etape === 'vise' && ici(tour % 2)) { const p = touche(e); if (p) prise = p; } },
    bouge(e) { if (prise) { const p = touche(e); if (p) { const f = min(1, CERCLE.vmax / max(0.01, Math.hypot(prise.x - p.x, prise.z - p.z) * 3.4)) * 3.4; prise.v = [(prise.x - p.x) * f, (prise.z - p.z) * f]; viser(...prise.v); } } },
    lache() { const v = prise?.v; prise = null; fleche.visible = false; if (v && Math.hypot(...v) > 0.6) { tirer(...v); emettre({ k: 'bille', x: v[0], z: v[1] }); } },
    recu(m) { if (m.k === 'bille' && tour % 2 !== moi) { const l = max(1, Math.hypot(m.x, m.z) / CERCLE.vmax); tirer(m.x / l, m.z / l); } },
    manche: () => tour, etat: () => ({ tour, etape, restent: restent() }),
  };
}

// ---------- le ping-pong et le tennis : on suit la balle du doigt, la raquette frappe toute seule
function echanges(genre) {
  const t = TERRAINS[genre], b = ballon(genre, t.balle), loin = genre === 'tennis';
  if (loin) { goudron(8.4, 17, 0x3f86c9); goudron(2 * t.l, 2 * t.L, 0x2f6fb0).position.y = 0.006; for (const x of [-t.l, t.l]) trait(0.07, 2 * t.L, x, 0); for (const z of [-t.L, t.L]) trait(2 * t.l, 0.07, 0, z); for (const z of [-3, 3]) trait(2 * t.l, 0.05, 0, z); trait(0.05, 6, 0, 0); }
  else {
    goudron(7, 9, 0x9ab7c9); boite(2 * t.l, 0.06, 2 * t.L, 0x1f6f8b, 0, t.y - 0.03, 0); for (const x of [-t.l + 0.02, 0, t.l - 0.02]) trait(x ? 0.035 : 0.015, 2 * t.L, x, 0, 0xffffff, t.y + 0.002); for (const z of [-t.L + 0.02, t.L - 0.02]) trait(2 * t.l, 0.035, 0, z, 0xffffff, t.y + 0.002);
    for (const x of [-0.65, 0.65]) for (const z of [-1.1, 1.1]) boite(0.07, t.y - 0.06, 0.07, 0x51607a, x, (t.y - 0.06) / 2, z);
  }
  const filet = image(256, 64, (g) => { g.strokeStyle = '#fffd'; g.lineWidth = 2; for (let k = 0; k <= 256; k += 9) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 64); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 7); });
  const F = new THREE.Mesh(new THREE.PlaneGeometry(2 * t.l + (loin ? 0.6 : 0.25), t.filet), new THREE.MeshBasicMaterial({ map: filet, transparent: true, side: 2 })); F.position.y = t.y + t.filet / 2; scene.add(F); for (const s of [-1, 1]) barre([s * (t.l + (loin ? 0.3 : 0.12)), t.y, 0], [s * (t.l + (loin ? 0.3 : 0.12)), t.y + t.filet, 0], loin ? 0.04 : 0.015, mat(0x51607a));
  const ombre = ombreDouce(t.balle * 5, t.balle * 5), marque = new THREE.Mesh(new THREE.RingGeometry(t.portee * 0.5, t.portee * 0.62, 32), new THREE.MeshBasicMaterial({ color: 0xffcf3f, transparent: true, opacity: 0.9 })); marque.rotation.x = -PI / 2; marque.position.y = 0.02; scene.add(ombre, marque);
  const S = (i) => (i ? -1 : 1), x = [0, 0], cible = [0, 0], elan = [0, 0]; let sert = 0, vol = null, etape = '', echange = 0, dit = 0, rate = 0, nm = 0;
  raquette(0, genre); raquette(1, genre);
  const duree = () => t.temps[1] + (t.temps[0] - t.temps[1]) * Math.exp(-echange / 7);
  function manche() {
    etape = 'service'; vol = null; echange = 0; nm++; const s = S(moi); regarder(0, loin ? 5.2 : mode === 'deux' ? 4.3 : 3.75, s * (loin ? 12.2 : 3.95), 0, loin ? 0.2 : 0.75, loin ? -s * 0.6 : -s * 0.05); afficher(sert); perso.forEach((p) => p.pilote.lancer(REPOS, true));
    if (ici(sert)) texte(`${mode === 'deux' ? noms[sert] + ', ' : ''}touche l'écran pour servir !`.replace(/^./, (c) => c.toUpperCase()));
    else { texte(`${noms[sert]} va servir…`); const e = nm; if (ordi(sert)) attendre(1.1).then(() => { if (e === nm) servir(); }); }
  }
  function servir() { if (etape !== 'service') return; etape = 'elan'; voix.dire(sert, 'sers', { chance: 0.45, patience: 200 }); geste(sert, 'CoupDeRaquette'); attendre(0.62).then(() => { if (etape === 'elan') frapper(sert, null); }); }
  /** Le joueur `i` renvoie la balle : elle rebondira en `xb`, du côté où glisse le doigt. */
  function frapper(i, xa) {
    const depart = xa ?? x[i] + S(i) * t.portee * 0.35, xb = borne(ordi(i) ? (random() - 0.5) * 1.5 * t.l : borne(elan[i], -1, 1) * t.l * 0.72 + (random() - 0.5) * t.l * 0.5, -t.l * 0.8, t.l * 0.8), m = { k: 'frappe', a: depart, b: xb, T: duree() };
    envol(i, m.a, m.b, m.T); emettre(m);
  }
  function envol(i, xa, xb, T) { if (echange === 0) texte(ici(1 - i) && mode === 'solo' ? 'Glisse ton doigt pour suivre la balle !' : ''); etape = 'jeu'; echange++; if (echange === 6) { void voix.foule('allez', 0.4); voix.dire('arbitre', 'echange'); } vol = { i, xa, xb, T, u: 0, rebond: false, swing: false, k: trajet(t, i, xa, xb).k, xc: trajet(t, i, xa, xb).xc }; rate = ordi(1 - i) ? (random() < 0.12 + echange * 0.012 ? (random() < 0.5 ? -1 : 1) * t.portee * 1.7 : 0) : 0; son(loin ? 340 : 900, 0.06, 'triangle', 0.2, loin ? 180 : 700); }
  function perdu(i) { if (etape !== 'jeu') return; etape = 'point'; sert = 1 - i; void voix.foule('ouais', 0.4);
    if (points[1 - i] + 1 < POINTS) void voix.suite([[1 - i, ['point', 'ouiii']], points[1 - i] + 1 === POINTS - 1 ? ['arbitre', 'balle-de-match'] : [i, ['joli', 'presque', 'drole'], 0.4]]);
    annoncer(mode !== 'deux' && i !== moi ? 'Point pour toi !' : `Point : ${noms[1 - i]}`); point(1 - i); marque.visible = false; attendre(2).then(() => { if (points[1 - i] >= POINTS) terminer(); else manche(); }); }
  return {
    debut() { sert = nm = 0; x[0] = x[1] = cible[0] = cible[1] = 0; manche(); },
    maj(dt) {
      for (const i of [0, 1]) {
        if (ordi(i)) cible[i] = vol && vol.i !== i ? vol.xc - S(i) * t.portee * 0.35 + rate : cible[i] * (1 - dt);
        const d = cible[i] - x[i], v = ordi(i) ? (loin ? 4.4 : 2.6) : 14; x[i] += borne(d, -v * dt, v * dt) * (ordi(i) ? 1 : min(1, dt * 18 + 0.25)); elan[i] *= 1 - min(1, dt * 3.5);
        const g = perso[i].groupe; g.position.set(x[i], 0, S(i) * t.Z); g.rotation.set(0, i ? 0 : PI, borne(-d * 0.25 * S(i) * S(i), -0.18, 0.18));
      }
      if (loin && mode !== 'deux') oeil.x = vise.x = x[moi] * 0.6; // sur un téléphone, le court est plus large que l'écran : la caméra suit le joueur
      if (etape === 'service' || etape === 'elan') { b.position.set(x[sert] + S(sert) * t.portee * 0.35, t.frappe + 0.04 * sin(performance.now() / 180), S(sert) * t.Z * 0.96 - S(sert) * 0.1); marque.visible = false; }
      if (vol) {
        vol.u += dt / vol.T; const p = balle(t, vol.i, vol.xa, vol.xb, min(vol.u, 1)), r = 1 - vol.i; b.position.set(p.x, p.y, p.z); if (vol.u > 1) { b.position.z -= S(vol.i) * (vol.u - 1) * t.Z; b.position.y = max(t.balle, p.y - (vol.u - 1) * 2); }
        // le bras part un peu avant : la raquette arrive avec la balle
        if (!vol.swing && (1 - vol.u) * vol.T < 0.66) { vol.swing = true; geste(r, 'CoupDeRaquette'); }
        if (!vol.rebond && vol.u > vol.k) { vol.rebond = true; son(loin ? 170 : 1200, 0.04, 'sine', 0.15); }
        marque.visible = ici(r) && etape === 'jeu'; marque.position.set(vol.xc - S(r) * t.portee * 0.35, 0.02, S(r) * t.Z);
        if (etape === 'jeu' && vol.u >= 1) { // celui qui reçoit décide, sur son téléphone, s'il a touché la balle
          if (mode === 'ligne' && r !== moi) { /* sa réponse arrive */ }
          else if (abs(x[r] + S(r) * t.portee * 0.35 - vol.xc) <= t.portee) frapper(r, vol.xc);
          else { emettre({ k: 'rate' }); perdu(r); }
        }
      }
      ombre.position.set(b.position.x, abs(b.position.x) < t.l && abs(b.position.z) < t.L ? t.y + 0.006 : 0.006, b.position.z);
      if (mode === 'ligne' && (dit += dt) > 0.1) { dit = 0; emettre({ k: 'x', x: +x[moi].toFixed(3) }); }
    },
    appui(e) { const i = mode === 'deux' ? (e.clientY < innerHeight * 0.45 ? 1 : 0) : moi; this.doigts.set(e.pointerId, i); suivre(i, e); if (sert === i) servir(); },
    doigts: new Map(),
    bouge(e) { const i = this.doigts.get(e.pointerId); if (i !== undefined) suivre(i, e); },
    lache(e) { this.doigts.delete(e.pointerId); },
    recu(m) { const lui = 1 - moi; if (m.k === 'x') cible[lui] = borne(m.x, -t.marge, t.marge); if (m.k === 'frappe' && etape !== 'point' && (vol ? vol.i === moi : sert === lui)) envol(lui, borne(m.a, -t.marge * 1.6, t.marge * 1.6), borne(m.b, -t.l, t.l), borne(m.T, t.temps[1], t.temps[0])); if (m.k === 'rate' && vol?.i === moi) perdu(lui); },
    manche: () => nm, etat: () => ({ etape, sert, x: [...x], vol: vol && { i: vol.i, u: vol.u, xc: vol.xc }, echange }),
  };
  function suivre(i, e) { const p = touche(e, [0, 0, 1], S(i) * t.Z * 0.8); if (!p) return; const v = borne((p.x - (loin && mode !== 'deux' ? camera.position.x : 0)) * 1.15, -t.marge, t.marge); elan[i] = borne(elan[i] + (v - cible[i]) * (loin ? 0.9 : 2), -1, 1); cible[i] = v; }
}

// ---------- la cour, pour discuter
function discuter() {
  goudron(6, 5, 0xe6c79a).rotation.z = 0.02;
  const placer = (sec) => { const deux = !!perso[1]; perso[0].groupe.position.set(deux ? -0.62 : 0, 0, 0); perso[0].groupe.rotation.y = deux ? 0.35 : 0; if (deux) { perso[1].groupe.position.set(0.62, 0, 0); perso[1].groupe.rotation.y = -0.35; } const large = innerWidth / innerHeight; regarder(0, 1.45, max(3.4, (deux ? 2.75 : 2.1) / large), 0, 0.92, 0, sec); };
  return { debut() { placer(true); }, placer, maj() {}, appui(e) { rayon.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera); for (const p of perso) if (p && rayon.intersectObject(p.corps, true).length) { p.pilote.toucher(); break; } }, recu() {}, manche: () => 0, etat: () => ({ copain: perso[1]?.id }) };
}

const JEUX = { foot, basket, billes, pingpong: () => echanges('pingpong'), tennis: () => echanges('tennis'), cour: discuter };
window.recre = {
  /** `qui` (0 : l'avatar, 1 : le copain) fait le geste de son mot ; `mot` : et le dit (dans une partie). */
  dire(qui, nom, mot = '') { perso[qui]?.pilote.jouer(nom, { boucle: false }); if (mot) voix.mot(qui, mot); },
  /** La voix enregistrée du mot commence : ses lèvres suivent la piste. */
  levres(qui, bouche, debut) { perso[qui]?.pilote.dire((bouche?.length ?? 40) / 20, { piste: bouche, debut }); },
  /** Un coup venu de l'autre téléphone. */
  recevoir(m) { if (!m || !regles) return; if (m.k === 'encore') { if (Math.floor(m.c / 1000) > partie) { encoreAttendu = !fini; rejouer(true); } } else if (Number.isFinite(m.c) && attente.length < 200) { attente.push(m); lireCoups(); } },
  /** Un nouveau copain entre dans la cour ; null : il s'en va. */
  async inviter(b, nb = '') { if (perso[1]) { scene.remove(perso[1].groupe); perso[1] = null; } if (b) { noms[1] = nb; await amener(1, b); perso[1].groupe.position.set(3, 0, 0); } regles.placer(); if (b) geste(1, 'Saluer'); envoyer('copain', { id: b }); },
  /** La photo de l'avatar, sur fond transparent, pour sa carte. */
  photo() {
    const cache = scene.children.filter((o) => o.isMesh || o.isGroup).filter((o) => o !== perso[0].groupe && o.visible), f = scene.background, p = perso[0].groupe, q = p.rotation.y, x = p.position.x; cache.forEach((o) => { o.visible = false; }); scene.background = null; p.rotation.y = 0; p.position.x = 0;
    const c = new THREE.PerspectiveCamera(26, 3 / 4, 0.1, 50); c.position.set(0, 1.05, 4.6); c.lookAt(0, 0.86, 0); renderer.setPixelRatio(1); renderer.setSize(660, 880, false); renderer.render(scene, c); const image64 = renderer.domElement.toDataURL('image/png');
    cache.forEach((o) => { o.visible = true; }); scene.background = f; p.rotation.y = q; p.position.x = x; tailler(); envoyer('photo', { image: image64 });
  },
  etat: () => ({ points: [...points], fini, ...regles.etat() }),
};

function tailler() { renderer.setPixelRatio(min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / max(1, innerHeight); camera.fov = camera.aspect < 0.7 ? 50 : 40; camera.updateProjectionMatrix(); if (jeu === 'cour') regles?.placer(true); }

async function partir() {
  renderer = creerRendu($('#scene'), { alpha: true }); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(50, 1, 0.1, 90);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight('#ffffff', '#cfe3a8', 1.1)); soleil = new THREE.DirectionalLight('#fff4e0', 2); soleil.position.set(5, 11, 4); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9 }); soleil.shadow.bias = -0.0008; soleil.shadow.normalBias = 0.03; scene.add(soleil);
  await document.fonts?.load('800 20px Baloo2').catch(() => {});
  cour(); await Promise.all([amener(0, Q.get('a') || '', Q.get('ta') || ''), ...(Q.get('b') ? [amener(1, Q.get('b'), Q.get('tb') || '')] : [])]);
  regles = (JEUX[jeu] || discuter)(); $('#score').hidden = jeu === 'cour'; $('#fin button').onclick = () => rejouer(); tailler(); regles.debut(); camera.position.copy(oeil); visee.copy(vise);
  const toile = $('#scene'); toile.addEventListener('pointerdown', (e) => { debloquer(); if (!fini) regles.appui(e); }); toile.addEventListener('pointermove', (e) => { if (!fini) regles.bouge?.(e); }); for (const f of ['pointerup', 'pointercancel']) toile.addEventListener(f, (e) => regles.lache?.(e));
  addEventListener('resize', tailler);
  const qualite = qualiteAuto(renderer, soleil);
  boucleImages(renderer, (dt) => {
    for (let k = 0; k < vite; k++) { anim.maj(dt); if (!fini) regles.maj(dt); lireCoups(); for (const p of perso) p?.pilote.maj(dt); }
    const d = min(1, dt * 4.5 * vite); camera.position.lerp(oeil, d); visee.lerp(vise, d); camera.lookAt(visee); renderer.render(scene, camera);
  }, 0.05, qualite);
  // l'application passe derrière : la cour se tait
  document.addEventListener('visibilitychange', () => { if (!audio) return; if (document.hidden) void audio.suspend(); else void audio.resume(); });
  envoyer('pret');
  if (jeu !== 'cour' && !Q.has('vite')) { accueillir(); voix.preparer([[0, ['but', 'panier', 'point', 'rate', 'ouiii']], [1, ['but', 'panier', 'point', 'arret', 'ouiii']]]); }
}
partir().catch((e) => envoyer('erreur', { message: String(e?.message || e) }));
