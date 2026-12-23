// « Renardeau et les cinq éléments » : le grand monde de l'application. L'enfant dirige Renardeau (modèle officiel
// assets/3d/renardeau.glb, jamais modifié) dans la forêt de l'Arbre-Livre et cinq mondes. Pilotée par
// lib/ecrans/aventure.dart ; les lieux viennent de aventure-plan.js, le décor de aventure-decor.js.
//
// Commandes (Flutter → page) : window.aventure.maj(donnees), .son(actif), .pause(oui).
//   donnees = { monde, prenom, etoiles, cristaux: ['terre'…], eclats: ['terre-3'…], enigmes: ['terre'…], amis: ['lapin'…],
//     papier: ['terre'…] (véhicules en papier fabriqués), seuil: 10,
//     mondes: { terre: { faites, total, villages: [{ id, nom, modele, animal, couleur, faites, total,
//       pierres: [{ num, titre, metal|null, guide }], jeu: { id, titre } | null }], questions: [{ lecon, q, phrase, vrai }] } } }
// Messages (page → Flutter, canal « Renardeau ») : pret, monde { id }, pierre { num }, jeu { id }, maison, atelier { monde },
//   reponse { lecon, question, juste }, ami { id }, eclat { id }, enigme { id }, cristal { id }, erreur { message }.
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { envoyer, charger, normaliser, creerRendu, piloteRenardeau, boucleImages, animateur, creerAnimateur, ombreDouce, REPOS } from './commun.js';
import { planifier, pierresDuVillage, graine, melanger, EPREUVES, MELANGES, ELEMENTS } from './aventure-plan.js';
import * as D from './aventure-decor.js';
import { sons, debloquer, regler } from './circuit-sons.js';

const $ = (s) => document.querySelector(s);
const FRUITS = ['fraise', 'carotte', 'citrouille', 'melon', 'orange', 'banane', 'poireau', 'citron'];
const GARDIENS = { terre: 'ours', feu: 'lion', eau: 'tortue', vent: 'chouette', air: 'faon' };
const NOMS = { terre: 'Terre', feu: 'Feu', eau: 'Eau', vent: 'Vent', air: 'Air', harmonie: 'Harmonie', arbre: 'Arbre-Livre' };
const PAPIER = { terre: ['ton kart', 'Le grand prix des karts'], feu: ['ton petit train', 'Le petit train à vapeur'], eau: ['ton bateau', 'La caravelle en papier'], vent: ['ton avion', "L'avion du tour du monde"], air: ['ta fusée', 'La fusée des tables'] };
const VITESSE = { marche: 2.6, course: 5.4 };

let renderer, scene, camera, soleil, ambiance, pilote, renard, ombre;
let donnees = null, monde = null; // { id, plan, groupe, objets, passerelles, majs, mixers }
let temps = 0, enPause = false, parle = false, coeurs = 3, transition = false;
const { animer, maj: majAnimations } = creerAnimateur();
const joueur = { x: 0, z: 0, y: 0, cap: Math.PI, vitesse: 0, geste: 0, saut: null, vehicule: null };
const cam = { lacet: 0, hauteur: 0.36, distance: 7.4, libre: 0, cible: new THREE.Vector3() };
const manche = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, touches = new Set();
const gabarits = new Map(), equipe = [];
let proche = null; // l'objet à portée du bouton

async function gabarit(chemin) {
  if (!gabarits.has(chemin)) gabarits.set(chemin, charger(`/3d/${chemin}.glb`).catch((e) => { console.warn(chemin, e); return null; }));
  return gabarits.get(chemin);
}
async function modele(chemin, taille, emprise = false) {
  const x = await gabarit(chemin);
  if (!x) return null;
  const copie = cloner(x.scene), objet = normaliser(copie, taille, emprise);
  objet.traverse((m) => { if (m.isMesh) m.receiveShadow = true; });
  return { objet, anim: x.animations.length ? animateur(copie, x.animations) : null };
}

// ---------------------------------------------------------------- le monde

/** La hauteur où l'on marche : le sol, ou une passerelle dessus. */
function sol(x, z) {
  let y = monde.plan.hauteur(x, z);
  for (const p of monde.passerelles) if (p.y !== null && Math.hypot(x - p.x, z - p.z) < p.r && p.y > y) y = p.y;
  return y;
}
const auSec = (x, z) => sol(x, z) > monde.plan.mer + 0.35;
const poser = (o, x, z, ry = 0, dy = 0) => { o.position.set(x, monde.plan.hauteur(x, z) + dy, z); o.rotation.y = ry; monde.groupe.add(o); if (o.userData.maj) monde.majs.push(o.userData.maj); return o; };
/** Un objet avec lequel on peut agir quand on est à moins de `r` mètres. */
const objet = (x, z, r, texte, action, plus = {}) => { const o = { x, z, r, texte, action, ...plus }; monde.objets.push(o); return o; };
const mur = (x, z, r) => monde.murs.push([x, z, r]);

async function semerDecor(plan, style) {
  const r = graine(plan.rayon * 31 + plan.monde.length), libre = (marge) => {
    for (let k = 0; k < (plan.flottant ? 160 : 30); k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (plan.rayon - 3), x = Math.cos(a) * d, z = Math.sin(a) * d, y = plan.hauteur(x, z);
      if (y > plan.mer + 0.9 && plan.auChemin(x, z) > marge && (plan.flottant ? plan.plats.every((p) => { const k = Math.hypot(x - p.x, z - p.z); return k > p.r + 2 || (k > p.r - 2.2 && k < p.r + 0.7); }) : plan.plats.every((p) => Math.hypot(x - p.x, z - p.z) > p.r + 1.6)) && Math.hypot(x, z) > (plan.monde === 'arbre' ? 9 : 0)) return [x, y, z];
    }
    return null;
  };
  // [plante ou modèle, combien, grandeur, rayon à contourner]
  const bois = {
    arbre: [['arbre', 46, 1.35, 1], ['sapin', 26, 5.4, 1.1], ['buisson', 40, 1.2, 0], ['rocher', 12, 0.9, 0.8]],
    terre: [['arbre', 62, 1.3, 1], ['sapin', 44, 5.2, 1], ['buisson', 64, 1.2, 0], ['rocher', 26, 1.1, 0.9]],
    feu: [['roche', 78, 1.15, 1], ['rocher', 20, 0.9, 0.8], ['lampadaire', 12, 2.6, 0.3]],
    eau: [['palmier', 40, 1.15, 0.5], ['corail', 46, 1.1, 0.5], ['buisson', 44, 1.1, 0], ['rocher', 20, 0.9, 0.8]],
    vent: [['sapin', 24, 4.6, 0.9], ['buisson', 40, 1, 0], ['rocher', 34, 1.2, 1]],
    air: [['cerisier', 26, 0.95, 0.6], ['buisson', 22, 0.8, 0]], harmonie: [['cerisier', 26, 1.2, 1], ['arbre', 12, 1.2, 1], ['buisson', 26, 1, 0]],
  }[plan.monde];
  await Promise.all(bois.map(async ([nom, n, taille, rayon]) => {
    const m = D.PLANTES[nom] ? { objet: D.PLANTES[nom]() } : await modele(`carte/${nom}`, taille);
    if (!m) return;
    const lieux = [];
    for (let i = 0; i < n; i++) { const p = libre(rayon ? 3.4 : 2.7); if (!p) continue; const e = (0.75 + r() * 0.6) * (D.PLANTES[nom] ? taille : 1); lieux.push([p[0], p[1] - 0.05, p[2], r() * 6.3, e]); if (rayon) mur(p[0], p[2], D.PLANTES[nom] ? rayon * e * 0.5 : rayon * e * 0.62); }
    if (lieux.length) monde.groupe.add(D.semer(m.objet, lieux));
  }));
  // des nuages, et ce qui fait l'âme de chaque monde
  const n = await modele('carte/nuage', 7, true);
  if (n) monde.groupe.add(D.semer(n.objet, Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2 + r(), d = 62 + r() * 60; return [Math.cos(a) * d, plan.base + (plan.flottant ? r() * 34 - 8 : 17 + r() * 20), Math.sin(a) * d, r() * 6, 1.4 + r() * 2]; })));
  if (plan.monde === 'feu') {
    const v = new THREE.Group(); v.add(D.forme('cone', '#6b2c22', [0, 17, 0], [31, 46, 31], { plat: true }), D.forme('tube', '#ff7a1f', [0, 34.5, 0], [6.5, 5, 6.5], { lueur: 1.4 }));
    for (let i = 0; i < 5; i++) v.add(D.forme('cube', '#ff6a1f', [Math.cos(i * 1.3) * 14, 18, Math.sin(i * 1.3) * 14 + 3], [1.5, 31, 0.8], { lueur: 1.1, r: [Math.sin(i * 1.3) * 0.58, 0, -Math.cos(i * 1.3) * 0.58] }));
    v.position.set(-6, -8, -104); v.traverse((m) => { m.castShadow = false; }); monde.groupe.add(v);
    const braises = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 360 }, (_, i) => (i % 3 === 1 ? r() * 18 : (r() - 0.5) * 100)), 3)), new THREE.PointsMaterial({ color: '#ffb35a', size: 0.22, transparent: true, opacity: 0.85 }));
    monde.groupe.add(braises); monde.majs.push((t, dt) => { const p = braises.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) + dt * (0.6 + (i % 5) * 0.2)) % 18); p.needsUpdate = true; });
  }
  if (plan.monde === 'eau' || plan.monde === 'terre' || plan.monde === 'arbre') for (let i = 0; i < (plan.monde === 'eau' ? 34 : 12); i++) { // nénuphars sur l'eau
    const a = r() * Math.PI * 2, d = plan.monde === 'eau' ? Math.sqrt(r()) * plan.rayon : plan.rayon + 4 + r() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (plan.hauteur(x, z) < plan.mer - 0.7) { const f = D.ENIGMES.eau.pas(); f.scale.setScalar(0.5 + r() * 0.7); f.position.set(x, plan.mer + 0.1, z); f.rotation.y = r() * 6; monde.groupe.add(f); }
  }
  if (plan.monde === 'vent') for (let i = 0; i < 8; i++) { const p = libre(5); if (!p) continue; const m = D.ENIGMES.vent.objet(); m.scale.setScalar(2 + r()); m.position.set(...p); m.rotation.y = r() * 6; m.userData.eveil(0.12); monde.groupe.add(m); monde.majs.push(m.userData.maj); mur(p[0], p[2], 2); }
  if (plan.monde === 'air' || plan.monde === 'vent' || plan.monde === 'harmonie') { // montgolfières au loin
    for (let i = 0; i < 5; i++) { const b = new THREE.Group(); b.add(D.forme('boule', ['#e0564a', '#ffc53d', '#3aa7a0', '#5b8def', '#b07ce0'][i], [0, 5, 0], [3, 3.4, 3]), D.forme('boule', '#fff4dc', [0, 5, 0], [3.05, 1, 3.05]), D.forme('cube', '#9a6a3c', [0, 0.4, 0], [1.3, 1, 1.3])); const a = i * 1.35 + 3.6, x = Math.cos(a) * 66, z = Math.sin(a) * 66 - 10, y = plan.base + 9 + i * 3; b.position.set(x, y, z); monde.groupe.add(b); monde.majs.push((t) => { b.position.y = y + Math.sin(t * 0.5 + i) * 1.3; }); }
  }
}

function village(plan, style, v, lieu) {
  const travaux = [];
  travaux.push((async () => {
    const m = await modele(v.modele.startsWith('ile-') ? `circuit/${v.modele}` : `carte/${v.modele}`, v.modele.startsWith('ile-') ? 7.6 : 6, v.modele.startsWith('ile-'));
    if (m && monde.plan === plan) { const u = D.aplatir(m.objet); poser(u || m.objet, lieu.x, lieu.z - 3.6, 0, -0.05); if (!u && m.anim) monde.mixers.push(m.anim.mixer); }
  })());
  mur(lieu.x, lieu.z - 3.6, 3);
  const enseigne = texte(v.nom, v.faites >= v.total ? 'tout est rallumé !' : `${v.faites} sur ${v.total}`, v.couleur); enseigne.position.set(lieu.x, plan.hauteur(lieu.x, lieu.z) + 6.6, lieu.z - 2.6); monde.groupe.add(enseigne);
  pierresDuVillage(lieu, v.pierres.length).forEach((q, i) => {
    const p = v.pierres[i], o = D.pierre(p.metal, p.guide, v.couleur); poser(o, q.x, q.z, Math.atan2(q.x - lieu.x, q.z - lieu.z)); mur(q.x, q.z, 0.75);
    objet(q.x, q.z, 2.3, [p.metal ? 'Refaire' : 'Apprendre', p.titre], () => { geste('Agree_Gesture'); sons.eclat(); setTimeout(() => envoyer('pierre', { num: p.num }), 450); }, { icone: 'livre', type: 'pierre', guide: p.guide, metal: p.metal });
  });
  if (v.jeu) {
    const x = lieu.x + (lieu.cote > 0 ? -5.6 : 5.6), z = lieu.z - 3; poser(D.porteJeu(v.couleur), x, z, lieu.cote > 0 ? 0.5 : -0.5);
    objet(x, z, 2.3, ['Jouer', v.jeu.titre], () => { sons.turbo(); setTimeout(() => envoyer('jeu', { id: v.jeu.id }), 350); }, { icone: 'jeu', type: 'jeu' });
  }
  if (v.animal && !equipe.some((a) => a.id === v.animal)) travaux.push(animal(v.animal, lieu.x + (lieu.cote > 0 ? -3.4 : 3.4), lieu.z + 0.6, v.nom));
  return Promise.all(travaux);
}

/** Un animal de la forêt : on lui parle, et il rejoint l'équipe (deux amis à la fois). */
async function animal(id, x, z, village) {
  const plan = monde.plan, m = await modele(`animaux/${id}`, id === 'tortue' ? 1 : 1.25);
  if (!m || monde.plan !== plan) return;
  poser(m.objet, x, z, 0); if (m.anim) monde.mixers.push(m.anim.mixer);
  const ami = { id, objet: m.objet, anim: m.anim, x, z }, loin = { o: m.objet, m: m.anim?.mixer, d: 38 }; monde.lointains.push(loin);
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
      sons.fanfare(); bandeau(E.fini, 'Un trésor t\'attend de l\'autre côté'); envoyer('enigme', { id: e });
      for (const p of pas) { p.o.visible = true; animer(0.7, (k) => { p.o.position.y = plan.mer - 4 + (plan.base - plan.mer + 4) * (1 - (1 - k) ** 3); if (k === 1) p.y = plan.base; }); await new Promise((r) => setTimeout(r, 160)); }
    }, { icone: e, type: 'enigme' });
  });
}

function tresor(plan, ilot, id) {
  modele('carte/coffre-tresor', 1.5).then((m) => {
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
        await dialogue('Renardeau', `Presque ! La bonne réponse : ${q.vrai ? "c'est vrai" : "c'est faux"}. On apprend en se trompant.`, ["D'accord"]);
        if (coeurs <= 0) await repos();
      }
    }, { icone: 'brume', type: 'brume' });
  });
}
async function repos() {
  await dialogue('Renardeau', "Je suis un peu fatigué. Une petite pause sous un arbre, et on repart ! Tu n'as rien perdu.", ['On se repose']);
  await fondu(true); coeurs = 3; majHud(); [joueur.x, joueur.z] = monde.plan.place; await fondu(false);
}

async function leTemple(plan) {
  const e = plan.monde, [x, z] = plan.temple, fini = donnees.cristaux.includes(e), dm = donnees.mondes[e], ouvert = dm.faites >= donnees.seuil;
  poser(D.temple(e, D.STYLES[e], fini ? 'fini' : ouvert ? 'ouvert' : 'ferme'), x, z); mur(x, z, 5.6);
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
    if ([...c].sort().join('+') === attendu) { sons.fanfare(); await dialogue('Bravo !', `${NOMS[c[0]]} et ${NOMS[c[1]]} font ${mot}. La porte s'ouvre !`, ['Continuer']); break; }
    sons.verrou(); await dialogue('Joli mélange', `${NOMS[c[0]]} et ${NOMS[c[1]]} font ${m[0]}. Mais ici, il faut autre chose. Essaie encore !`, ['Je réessaie']);
  }
  for (const [i, q] of questions.slice(-3).entries()) {
    for (;;) { const r = await dialogue(`Le gardien demande (${i + 1} sur ${Math.min(3, questions.length)})`, q.phrase, ["C'est vrai", "C'est faux"], true); const juste = (r === 0) === q.vrai; envoyer('reponse', { lecon: q.lecon, question: q.q, juste }); if (juste) { sons.piece(); break; } sons.verrou(); await dialogue('Presque !', "Relis bien la phrase, et choisis encore.", ["D'accord"]); }
  }
  return true;
}
async function cristalGagne(e, x, z) {
  donnees.cristaux.push(e); envoyer('cristal', { id: e }); parle = true; majInterface();
  const c = D.cristal(D.COULEURS[e], 2.4), y = sol(joueur.x, joueur.z); c.position.set(x, y + 9, z + 5); monde.groupe.add(c); sons.fanfare(); geste('Victory_Cheer');
  await animer(2.4, (k) => { c.rotation.y = k * 12; c.position.set(x + (joueur.x - x) * k, y + 9 - 5.6 * k, z + 5 + (joueur.z - z - 5) * k); });
  eclabousser(joueur.x, y + 3, joueur.z, D.COULEURS[e], 60); parle = false; majHud();
  await dialogue(`Le cristal ${CRISTAL[e]}`, donnees.cristaux.length >= 5 ? "Les cinq lumières sont réunies ! Le jardin de l'Harmonie s'est ouvert." : `Tu as rallumé une lumière de l'Arbre-Livre ! Encore ${5 - donnees.cristaux.length} à trouver. Le gardien est réveillé.`, ['Hourra !']);
  await aller(donnees.cristaux.length >= 5 ? 'harmonie' : 'arbre');
}

async function forets(plan) {
  const arbre = D.arbreLivre(donnees.cristaux); poser(arbre, 0, 0); mur(0, 0, 3.5);
  objet(0, 4.6, 2.4, ['Entrer', "La maison dans l'arbre"], () => { sons.clic(); envoyer('maison'); }, { icone: 'maison', type: 'maison' });
  // six arches en demi-cercle devant l'arbre : les cinq mondes, et le jardin de l'Harmonie quand tout est rallumé
  const fini = donnees.cristaux.length >= 5;
  [...ELEMENTS, 'harmonie'].forEach((e, i) => {
    const a = [-1.95, -1.32, -0.72, 0.72, 1.32, 1.95][i], x = Math.sin(a) * 13.5, z = Math.cos(a) * 11.5 + 1.5, o = D.arche(e, donnees.cristaux.includes(e) || (e === 'harmonie' && fini));
    poser(o, x, z, Math.atan2(-x * 0.7, 19 - z)); for (const c of [-1.5, 1.5]) mur(x + Math.cos(o.rotation.y) * c, z - Math.sin(o.rotation.y) * c, 0.55);
    objet(x, z, 2.2, e === 'harmonie' && !fini ? ['Regarder', "Le jardin de l'Harmonie dort"] : ['Partir', D_NOM(e)], () => (e === 'harmonie' && !fini ? dialogue("Le jardin de l'Harmonie", "Cette arche s'ouvrira quand les cinq lumières brilleront dans l'arbre.", ["D'accord"]) : aller(e)), { icone: e === 'harmonie' ? 'etoile' : e, type: 'arche', monde: e });
  });
  await Promise.all([['ecureuil', -4.6, 15], ['herisson', 5, 14.5], ['lapin', -5.4, 7.5]].filter(([id]) => !equipe.some((a) => a.id === id)).map(([id, x, z]) => animal(id, x, z, '')));
}
const D_NOM = (e) => ({ terre: 'Le monde de la Terre', feu: 'Le monde du Feu', eau: "Le monde de l'Eau", vent: 'Le monde du Vent', air: "Le monde de l'Air", harmonie: "Le jardin de l'Harmonie" }[e]);
const CRISTAL = { terre: 'de la Terre', feu: 'du Feu', eau: "de l'Eau", vent: 'du Vent', air: "de l'Air" };
async function jardin(plan) {
  const a = new THREE.Group(); a.add(D.forme('tube', '#a9754a', [0, 3, 0], [1.1, 6.4, 1.1])); ELEMENTS.forEach((e, i) => { const t = i / 5 * Math.PI * 2; a.add(D.forme('boule', D.COULEURS[e], [Math.cos(t) * 2.5, 7.4, Math.sin(t) * 2.5], 2.5, { lueur: 0.35 })); }); a.add(D.forme('boule', '#ffe28a', [0, 9.2, 0], 2.3, { lueur: 0.7 })); poser(a, 0, 0); mur(0, 0, 1.6);
  await Promise.all(['ours', 'lion', 'chouette', 'tortue', 'lapin', 'ecureuil', 'herisson', 'faon', 'castor', 'blaireau', 'canard', 'souris', 'loup'].map(async (id, i, l) => { const m = await modele(`animaux/${id}`, 1.4), t = i / l.length * Math.PI * 2; if (!m || monde.plan !== plan) return; const x = Math.cos(t) * 7.5, z = Math.sin(t) * 7.5; poser(m.objet, x, z, Math.atan2(x, z)); if (m.anim) { monde.mixers.push(m.anim.mixer); const fete = () => { if (monde?.plan === plan) { m.anim.jouer(['Danse', 'Saut', 'Bravo'][(i + Math.floor(temps)) % 3]); setTimeout(fete, 3500 + i * 330); } }; setTimeout(fete, i * 200); } }));
  objet(0, 3.4, 3, ['Fêter', "L'Harmonie"], () => { geste('Bubble_Dance'); sons.fanfare(); for (const e of ELEMENTS) eclabousser((Math.random() - 0.5) * 8, plan.base + 5, (Math.random() - 0.5) * 8, D.COULEURS[e], 24); bandeau("L'Harmonie !", "Le monde n'oublie plus"); }, { icone: 'etoile', type: 'fete' });
}

/** Des éclats de lumière à ramasser, et des Végéfruités qui rechargent les cœurs. */
async function ramasser(plan) {
  const r = graine(plan.rayon + 77), et = await modele('objets/etoile', 0.75), lieux = [];
  for (let i = 0; i < 12; i++) { const [a, b] = plan.chemins[i % plan.chemins.length], t = 0.15 + ((i * 0.37 + r() * 0.2) % 0.75), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = i % 2 ? 1.5 : -1.5; lieux.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * c, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * c]); }
  if (et) lieux.forEach(([x, z], i) => { const id = `${plan.monde}-${i}`; if (donnees.eclats.includes(id)) return; const o = cloner(et.objet), y = plan.hauteur(x, z) + 0.75; o.position.set(x, y, z); monde.groupe.add(o); monde.lointains.push({ o, d: 45 }); monde.aPrendre.push({ x, z, prendre() { monde.groupe.remove(o); sons.piece(); eclabousser(x, y, z, '#ffd84a', 12); gagnerEclat(id); } }); monde.majs.push((t) => { o.rotation.y = t * 2 + i; o.position.y = y + Math.sin(t * 2 + i) * 0.1; }); });
  if (plan.monde === 'arbre' || plan.monde === 'harmonie') return;
  await Promise.all(plan.lieux.slice(0, 4).map(async (l, i) => { const nom = FRUITS[(i + plan.monde.length * 2) % FRUITS.length], m = await modele(`objets-anim/${nom}`, 0.95), x = l.x + (l.cote > 0 ? 7 : -7), z = l.z + 2.6; if (!m || monde.plan !== plan || !auSec(x, z)) return; poser(m.objet, x, z); if (m.anim) monde.mixers.push(m.anim.mixer); monde.lointains.push({ o: m.objet, m: m.anim?.mixer, d: 32 }); const o = objet(x, z, 1.9, ['Goûter', `Un Végéfruité : ${nom}`], () => { retirer(o); m.anim?.jouer('Bravo'); coeurs = 3; majHud(true); sons.piece(); geste('Agree_Gesture'); bandeau('Miam !', 'Tes cœurs sont rechargés'); setTimeout(() => monde.groupe.remove(m.objet), 1800); }, { icone: 'coeur', type: 'fruit' }); }));
}
function gagnerEclat(id) { donnees.eclats.push(id); envoyer('eclat', { id }); majHud(true); }

async function construire(id) {
  const plan = planifier(id, (donnees.mondes[id]?.villages || []).map((v) => v.id)), style = D.STYLES[id];
  if (monde) { scene.remove(monde.groupe); monde.groupe.traverse((m) => { if (m.isInstancedMesh) m.dispose(); }); }
  monde = { id, plan, groupe: new THREE.Group(), objets: [], murs: [], passerelles: [], majs: [], mixers: [], aPrendre: [], lointains: [], suivis: 0 };
  scene.add(monde.groupe);
  scene.fog = new THREE.Fog(style.brume, 45, 150); soleil.color.set(style.soleil); ambiance.color.set(style.bas).lerp(new THREE.Color('#ffffff'), 0.55); cam.distance = id === 'arbre' ? 10.5 : id === 'harmonie' ? 10 : 8.4; cam.recul = cam.distance; cam.hauteur = id === 'arbre' ? 0.3 : 0.38; ambiance.groundColor.set(style.herbe[1]);
  const eau = D.mer(plan, style); monde.majs.push(eau.userData.maj);
  monde.ciel = D.ciel(style, id === 'air'); monde.groupe.add(monde.ciel, D.terrain(plan, style), eau);
  if (!plan.flottant) monde.groupe.add(D.tapis(plan, style, id === 'feu' ? 420 : 1100));
  [joueur.x, joueur.z] = plan.depart; joueur.y = sol(joueur.x, joueur.z); joueur.cap = Math.PI; joueur.saut = null; joueur.vehicule = null; cam.lacet = 0; cam.libre = 0;
  for (const [i, a] of equipe.entries()) { a.x = joueur.x + (i ? 1.4 : -1.4); a.z = joueur.z + 1.4; monde.groupe.add(a.objet); if (a.anim) monde.mixers.push(a.anim.mixer); }
  const travaux = [semerDecor(plan, style), ramasser(plan)];
  if (id === 'arbre') travaux.push(forets(plan)); else if (id === 'harmonie') travaux.push(jardin(plan));
  else {
    const dm = donnees.mondes[id];
    dm.villages.forEach((v, i) => travaux.push(village(plan, style, v, plan.lieux[i])));
    enigme(plan); travaux.push(quai(plan), leTemple(plan)); brumes(plan, dm.questions);
    const retour = D.arche('terre', true), rx = -4.6, rz = plan.depart[1] - 0.5; poser(retour, rx, rz, 1.1); retour.children.at(-1).visible = false; for (const c of [-1.5, 1.5]) mur(rx + Math.cos(1.1) * c, rz - Math.sin(1.1) * c, 0.55); objet(rx, rz, 2, ['Rentrer', "La forêt de l'Arbre-Livre"], () => aller('arbre'), { icone: 'maison', type: 'arche' });
  }
  await Promise.all(travaux);
  majHud(); dessinerPlan();
}
async function aller(id) {
  if (transition) return;
  if (id === 'harmonie' && donnees.cristaux.length < 5) { bandeau("Le jardin de l'Harmonie", 'Il faut les cinq cristaux'); return; }
  transition = true; fermerCarte(); sons.turbo(); await fondu(true); donnees.monde = id;
  try { await construire(id); } catch (e) { console.error(e); envoyer('erreur', { message: String(e?.message || e) }); }
  envoyer('monde', { id }); await fondu(false); transition = false; bandeau(monde.plan.nom, conseil());
}
/** Ce qu'il faut faire maintenant, en une phrase. */
function conseil() {
  const id = monde.id;
  if (id === 'arbre') return donnees.cristaux.length ? `${donnees.cristaux.length} lumière${donnees.cristaux.length > 1 ? 's' : ''} sur 5 rallumée${donnees.cristaux.length > 1 ? 's' : ''}` : 'Choisis une arche pour partir';
  if (id === 'harmonie') return "Tous tes amis t'attendent";
  const d = donnees.mondes[id];
  if (donnees.cristaux.includes(id)) return 'Le temple est rallumé, continue les villages !';
  return d.faites >= donnees.seuil ? 'Le temple est ouvert, au nord !' : `${d.faites} pierre${d.faites > 1 ? 's' : ''} sur ${donnees.seuil} pour ouvrir le temple`;
}

// ---------------------------------------------------------------- effets

const etincelles = [];
function eclabousser(x, y, z, couleur, n = 24) {
  const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [x, y, z]).flat(), 3)), new THREE.PointsMaterial({ color: couleur, size: 0.28, transparent: true, depthWrite: false }));
  scene.add(p); etincelles.push({ p, t: 0, v: Array.from({ length: n }, () => [(Math.random() - 0.5) * 5, 1.5 + Math.random() * 4, (Math.random() - 0.5) * 5]) });
}
function majEtincelles(dt) {
  for (let i = etincelles.length - 1; i >= 0; i--) { const e = etincelles[i], a = e.p.geometry.attributes.position; e.t += dt; e.v.forEach((v, k) => { v[1] -= 6 * dt; a.setXYZ(k, a.getX(k) + v[0] * dt, a.getY(k) + v[1] * dt, a.getZ(k) + v[2] * dt); }); a.needsUpdate = true; e.p.material.opacity = Math.max(0, 1 - e.t / 1.3); if (e.t > 1.3) { scene.remove(e.p); e.p.geometry.dispose(); e.p.material.dispose(); etincelles.splice(i, 1); } }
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

function bouger(dt) {
  if (joueur.vehicule) return;
  joueur.geste = Math.max(0, joueur.geste - dt);
  let mx = manche.x, my = manche.y;
  if (touches.size) { mx = (touches.has('ArrowRight') ? 1 : 0) - (touches.has('ArrowLeft') ? 1 : 0); my = (touches.has('ArrowDown') ? 1 : 0) - (touches.has('ArrowUp') ? 1 : 0); }
  let force = Math.min(1, Math.hypot(mx, my));
  if (parle || transition || joueur.geste > 0) force = 0;
  const but = force < 0.12 ? 0 : force < 0.6 ? VITESSE.marche : VITESSE.course;
  joueur.vitesse += (but - joueur.vitesse) * Math.min(1, dt * 9);
  if (force >= 0.12) joueur.cap = angleVers(joueur.cap, Math.atan2(mx, my) + cam.lacet, Math.min(1, dt * 11));
  if (joueur.saut) { // il saute tout seul une marche ou un petit vide
    const s = joueur.saut; s.t += dt / s.duree; const k = Math.min(1, s.t); joueur.x = s.x0 + (s.x1 - s.x0) * k; joueur.z = s.z0 + (s.z1 - s.z0) * k; joueur.y = s.y0 + (s.y1 - s.y0) * k + Math.sin(k * Math.PI) * s.h; if (k >= 1) joueur.saut = null;
  } else if (joueur.vitesse > 0.15) {
    const dx = Math.sin(joueur.cap), dz = Math.cos(joueur.cap), pas = joueur.vitesse * dt;
    const libre = (x, z) => { const y = sol(x, z); return y > monde.plan.mer + 0.35 && y - joueur.y < 0.42 && joueur.y - y < 0.6; };
    const essai = (ax, az) => { const x = joueur.x + ax * pas, z = joueur.z + az * pas; if (!libre(x, z)) return false; joueur.x = x; joueur.z = z; return true; };
    if (!essai(dx, dz)) {
      let saute = false;
      for (let d = 0.9; d <= 3 && !saute; d += 0.35) { const x = joueur.x + dx * d, z = joueur.z + dz * d, y = sol(x, z); if (y > monde.plan.mer + 0.35 && y - joueur.y < 1.5 && joueur.y - y < 3.2 && Math.abs(y - sol(x + dx * 0.3, z + dz * 0.3)) < 0.5) { joueur.saut = { x0: joueur.x, z0: joueur.z, y0: joueur.y, x1: x, z1: z, y1: y, t: 0, duree: 0.34 + d * 0.09, h: 0.7 + Math.max(0, y - joueur.y) * 0.5 }; saute = true; } }
      if (!saute) essai(dx, 0) || essai(0, dz); // il glisse le long du bord
    }
    for (const [x, z, r] of monde.murs) { const ex = joueur.x - x, ez = joueur.z - z, d = Math.hypot(ex, ez), m = r + 0.35; if (d < m && d > 0.001) { const nx = x + ex / d * m, nz = z + ez / d * m; if (auSec(nx, nz)) { joueur.x = nx; joueur.z = nz; } } }
  }
  if (!joueur.saut) joueur.y += (sol(joueur.x, joueur.z) - joueur.y) * Math.min(1, dt * 16);
  if (joueur.geste <= 0) { const n = joueur.vitesse > 3.6 ? 'Running' : joueur.vitesse > 0.4 ? 'Walking' : REPOS; if (pilote.courante !== n && !(n === REPOS && parle)) pilote.jouer(n, { boucle: true }); }
  if (!parle) for (let i = monde.aPrendre.length - 1; i >= 0; i--) { const a = monde.aPrendre[i]; if (Math.hypot(a.x - joueur.x, a.z - joueur.z) < 1.1) { monde.aPrendre.splice(i, 1); a.prendre(); } }
}
function suivre(dt) {
  equipe.forEach((a, i) => {
    const c = i ? 1 : -1, bx = joueur.x - Math.sin(joueur.cap) * 1.7 + Math.cos(joueur.cap) * c * 1.25, bz = joueur.z - Math.cos(joueur.cap) * 1.7 - Math.sin(joueur.cap) * c * 1.25;
    const d = Math.hypot(bx - a.x, bz - a.z), k = Math.min(1, dt * (d > 5 ? 6 : 2.6));
    a.objet.visible = !joueur.vehicule;
    if (d > 0.35) { const nx = a.x + (bx - a.x) * k, nz = a.z + (bz - a.z) * k; a.objet.rotation.y = angleVers(a.objet.rotation.y, Math.atan2(bx - a.x, bz - a.z), Math.min(1, dt * 8)); if (auSec(nx, nz) || d > 7) { a.x = nx; a.z = nz; } }
    a.objet.position.set(a.x, Math.max(sol(a.x, a.z), monde.plan.mer) + (d > 0.6 ? Math.abs(Math.sin(temps * 10 + i)) * 0.22 : 0), a.z);
  });
}
function filmer(dt) {
  cam.libre = Math.max(0, cam.libre - dt);
  if (!cam.libre && joueur.vitesse > 1 && !joueur.vehicule) { const arriere = Math.abs(Math.sin((joueur.cap - Math.PI - cam.lacet) / 2)) > 0.93; if (!arriere) cam.lacet = angleVers(cam.lacet, joueur.cap - Math.PI, Math.min(1, dt * 0.85)); }
  if (joueur.vehicule) cam.lacet = angleVers(cam.lacet, joueur.cap - Math.PI, Math.min(1, dt * 1.2));
  const debout = innerHeight > innerWidth, h = cam.hauteur;
  // un arbre ou un mur entre la caméra et lui : la caméra se rapproche
  let d = cam.distance * (debout ? 1 : 0.85);
  for (const [mx, mz, mr] of monde.murs) { const ex = mx - joueur.x, ez = mz - joueur.z, le = ex * Math.sin(cam.lacet) + ez * Math.cos(cam.lacet), cote = Math.abs(ex * Math.cos(cam.lacet) - ez * Math.sin(cam.lacet)), large = mr * 1.5 + 0.7; if (le > 0.8 && le < d + large && cote < large) d = Math.max(3.1, Math.min(d, le - large * 0.75)); }
  cam.recul = (cam.recul ?? d) + (d - (cam.recul ?? d)) * Math.min(1, dt * (d < (cam.recul ?? d) ? 9 : 2)); d = cam.recul;
  const x = joueur.x + Math.sin(cam.lacet) * Math.cos(h) * d, z = joueur.z + Math.cos(cam.lacet) * Math.cos(h) * d;
  cam.cible.lerp(new THREE.Vector3(joueur.x, joueur.y + 1.45, joueur.z), Math.min(1, dt * 10));
  const y = Math.max(cam.cible.y + Math.sin(h) * d + 0.25, sol(x, z) + 0.9);
  camera.position.lerp(new THREE.Vector3(x, y, z), Math.min(1, dt * 9)); camera.lookAt(cam.cible);
  monde.ciel.position.set(camera.position.x, 0, camera.position.z);
  soleil.position.set(joueur.x - 11, joueur.y + 19, joueur.z + 9); soleil.target.position.set(joueur.x, joueur.y, joueur.z); soleil.target.updateMatrixWorld();
}

// ---------------------------------------------------------------- interface (HTML par-dessus la scène)

const ICONES = {
  livre: '<path d="M4 10c7-3 13-2 20 2 7-4 13-5 20-2v27c-7-3-13-2-20 2-7-4-13-5-20-2z" fill="#fff"/><path d="M24 12v27" stroke="#c9d3e2" stroke-width="3"/>',
  jeu: '<path d="M14 14h20c8 0 11 6 11 13s-3 9-7 9-5-5-9-5H19c-4 0-5 5-9 5s-7-2-7-9 3-13 11-13z" fill="#fff"/><path d="M15 19v8M11 23h8" stroke="#23324a" stroke-width="3"/><circle cx="32" cy="21" r="2.500" fill="#23324a"/><circle cx="36" cy="26" r="2.500" fill="#23324a"/>',
  parler: '<path d="M8 8h32a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H24l-10 9v-9H8a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z" fill="#fff"/>',
  brume: '<path d="M13 37a9 9 0 0 1-1-18 12 12 0 0 1 23-2 10 10 0 0 1 0 20z" fill="#fff"/><circle cx="19" cy="27" r="2.600" fill="#23324a"/><circle cx="29" cy="27" r="2.600" fill="#23324a"/>',
  coffre: '<path d="M6 21c0-9 5-12 18-12s18 3 18 12v2H6z" fill="#fff"/><path d="M6 26h36v14H6z" fill="#fff"/><rect x="20" y="22" width="8" height="10" rx="2" fill="#e8a51a"/>',
  papier: '<path d="M4 24 44 7 32 41l-9-11z" fill="#fff"/><path d="M44 7 23 30v10" stroke="#23324a" stroke-width="2.500" fill="none"/>',
  maison: '<path d="M24 5 4 23h6v19h10V30h8v12h10V23h6z" fill="#fff"/>', coeur: '<path d="M24 42C8 30 4 22 4 16a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 6-4 14-20 26z" fill="#fff"/>',
  etoile: '<path d="m24 4 6 13 14 1.600-10.400 9.600L36.500 42 24 35 11.500 42l2.900-13.800L4 18.600 18 17z" fill="#fff"/>',
  terre: '<path d="M4 38 17 15l8 12 6-9 13 20z" fill="#fff"/>', feu: '<path d="M25 4c3 9 13 13 13 25a14 14 0 0 1-28 0c0-7 4-10 6-15 2 3 3 5 5 6 2-5 3-9 4-16z" fill="#fff"/>',
  eau: '<path d="M24 4c7 11 14 18 14 26a14 14 0 0 1-28 0C10 22 17 15 24 4z" fill="#fff"/>', air: '<path d="M13 37a9 9 0 0 1 0-18 12 12 0 0 1 23-1 9.500 9.500 0 0 1-1 19z" fill="#fff"/>',
  vent: '<g fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"><path d="M4 18h24a6 6 0 1 0-6-6"/><path d="M4 27h34a6 6 0 1 1-6 6"/><path d="M4 36h16a5 5 0 1 1-5 5"/></g>',
};
const svg = (n) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONES[n] || ICONES.etoile}</svg>`;
const ecrire = (n, t) => { n.textContent = t; return n; };
let finBandeau = 0;
function bandeau(titre, sous) { ecrire($('#titre'), titre); ecrire($('#sous'), sous); $('#bandeau').classList.add('la'); finBandeau = temps + 4.2; }
/** Une question ou une phrase, avec un ou deux gros boutons ; renvoie le numéro du bouton. */
function dialogue(qui, phrase, boutons, question = false) {
  parle = true; majInterface(); const p = $('#parole'); ecrire($('#qui'), qui); ecrire($('#phrase'), phrase); p.classList.toggle('question', question); const b = $('#choix'); b.replaceChildren();
  p.classList.add('la'); if (joueur.geste <= 0 && !question) pilote.jouer('Listening_Gesture', { boucle: true });
  return new Promise((ok) => boutons.forEach((t, i) => { const x = ecrire(document.createElement('button'), t); x.className = i && !question ? 'second' : question && i ? 'faux' : ''; x.onclick = () => { sons.clic(); p.classList.remove('la'); parle = false; majInterface(); pilote.jouer(REPOS); ok(i); }; b.append(x); }));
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
  $('#coeurs').innerHTML = [0, 1, 2].map((i) => `<svg viewBox="0 0 48 48"><path d="M24 42C8 30 4 22 4 16a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 6-4 14-20 26z" fill="${i < coeurs ? '#ff5470' : '#5b6880'}" stroke="#fff" stroke-width="3"/></svg>`).join('') + `<b>${donnees.eclats.length}</b><svg viewBox="0 0 48 48"><path d="m24 4 6 13 14 1.600-10.400 9.600L36.500 42 24 35 11.500 42l2.900-13.800L4 18.600 18 17z" fill="#ffc53d"/></svg>`;
  if (secousse) { $('#coeurs').classList.remove('bouge'); void $('#coeurs').offsetWidth; $('#coeurs').classList.add('bouge'); }
  $('#cristaux').innerHTML = ELEMENTS.map((e) => `<i style="background:${donnees.cristaux.includes(e) ? D.COULEURS[e] : '#0004'}"></i>`).join('');
}
function majInterface() { document.body.classList.toggle('parle', parle); }
function majBouton() {
  let m = null; if (!parle && !transition && !joueur.vehicule && !joueur.saut) for (const o of monde.objets) { const d = Math.hypot(o.x - joueur.x, o.z - joueur.z); if (d < o.r && (!m || d < m.d)) m = { o, d }; }
  if ((m?.o || null) === proche) return;
  proche = m?.o || null; const b = $('#agir'); b.classList.toggle('la', !!proche); $('#aide').classList.toggle('la', !!proche);
  if (proche) { b.innerHTML = svg(proche.icone); b.style.background = D.COULEURS[proche.icone] || { livre: '#2864b7', jeu: '#7754bc', brume: '#5b6f9c', coffre: '#b97a00', papier: '#0e8f96', coeur: '#e0446a' }[proche.icone] || '#e8731a'; b.setAttribute('aria-label', proche.texte[0]); ecrire($('#verbe'), proche.texte[0]); ecrire($('#quoi'), proche.texte[1]); }
}
let fondPlan = null;
function dessinerPlan() {
  const c = document.createElement('canvas'); c.width = c.height = 132; const x = c.getContext('2d'), p = monde.plan, l = p.rayon + 24, s = D.STYLES[monde.id], k = 132 / (2 * l), im = x.createImageData(132, 132), a = new THREE.Color(s.herbe[0]).convertLinearToSRGB(), e = new THREE.Color(s.mer).convertLinearToSRGB(), ch = new THREE.Color(s.chemin).convertLinearToSRGB();
  for (let j = 0; j < 132; j++) for (let i = 0; i < 132; i++) { const wx = i / k - l, wz = j / k - l, t = p.auChemin(wx, wz) < 2 && p.hauteur(wx, wz) > p.mer ? ch : p.hauteur(wx, wz) > p.mer + 0.2 ? a : e, q = (j * 132 + i) * 4; im.data[q] = t.r * 255; im.data[q + 1] = t.g * 255; im.data[q + 2] = t.b * 255; im.data[q + 3] = 255; }
  x.putImageData(im, 0, 0); fondPlan = { c, k, l };
}
function majPlan() {
  const x = $('#plan').getContext('2d'), { c, k, l } = fondPlan, P = (a, b) => [(a + l) * k, (b + l) * k]; x.drawImage(c, 0, 0);
  for (const o of monde.objets) { const t = { pierre: o.guide ? '#ffe600' : o.metal ? '#ffffff' : '#c7ccd6', jeu: '#b48cff', temple: '#ff5a4a', arche: '#ffffff', brume: '#5b6f9c', tresor: '#ffb300' }[o.type]; if (!t) continue; const [a, b] = P(o.x, o.z); x.fillStyle = t; x.beginPath(); x.arc(a, b, o.type === 'temple' ? 5 : o.guide ? 4.5 : 2.6, 0, 7); x.fill(); }
  const [a, b] = P(joueur.x, joueur.z); x.save(); x.translate(a, b); x.rotate(-joueur.cap + Math.PI); x.fillStyle = '#e8731a'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 6); x.lineTo(0, 3); x.lineTo(-6, 6); x.closePath(); x.fill(); x.stroke(); x.restore();
}
const fondu = (oui) => new Promise((ok) => { $('#voile').classList.toggle('la', oui); setTimeout(ok, oui ? 420 : 300); });
function ouvrirCarte() {
  if (parle || transition) return; parle = true; majInterface(); sons.clic(); const l = $('#lieux'); l.replaceChildren();
  for (const [e, x, y] of [['arbre', 50, 37], ['terre', 13, 21], ['feu', 60, 17], ['eau', 15, 50], ['vent', 86, 50], ['air', 86, 25], ['harmonie', 50, 64]]) {
    if (e === 'harmonie' && donnees.cristaux.length < 5) continue;
    const b = document.createElement('button'), d = donnees.mondes[e]; b.style.cssText = `left:${x}%;top:${y}%`; b.innerHTML = `<i style="background:${D.COULEURS[e] || '#e8731a'}">${svg(e === 'arbre' ? 'maison' : e === 'harmonie' ? 'etoile' : e)}</i><b>${NOMS[e]}</b>${d ? `<small>${donnees.cristaux.includes(e) ? 'rallumé !' : `${d.faites} sur ${d.total}`}</small>` : ''}`;
    if (e === monde.id) b.classList.add('ici'); b.onclick = () => { if (e === monde.id) fermerCarte(); else aller(e); }; l.append(b);
  }
  $('#carte').classList.add('la');
}
function fermerCarte() { if ($('#carte').classList.contains('la')) { $('#carte').classList.remove('la'); parle = false; majInterface(); } }

function commandes() {
  const zone = $('#scene'), boule = $('#boule'), base = $('#manche'); let glisse = null;
  zone.addEventListener('pointerdown', (e) => {
    debloquer(); zone.setPointerCapture(e.pointerId);
    if (e.clientX < innerWidth * 0.55 && e.clientY > innerHeight * 0.42 && manche.id === null) { Object.assign(manche, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); base.style.cssText = `left:${e.clientX - 62}px;top:${e.clientY - 62}px;bottom:auto`; base.classList.add('tenu'); } else glisse = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId === manche.id) { const dx = e.clientX - manche.ox, dy = e.clientY - manche.oy, d = Math.hypot(dx, dy), k = d > 50 ? 50 / d : 1; manche.x = dx * k / 50; manche.y = dy * k / 50; boule.style.transform = `translate(${dx * k}px,${dy * k}px)`; } else if (glisse?.id === e.pointerId) { cam.lacet -= (e.clientX - glisse.x) * 0.0075; cam.hauteur = THREE.MathUtils.clamp(cam.hauteur + (e.clientY - glisse.y) * 0.004, 0.12, 1.05); cam.libre = 3.5; glisse.x = e.clientX; glisse.y = e.clientY; }
  });
  const fin = (e) => { if (e.pointerId === manche.id) { Object.assign(manche, { id: null, x: 0, y: 0 }); boule.style.transform = ''; base.style.cssText = ''; base.classList.remove('tenu'); } if (glisse?.id === e.pointerId) glisse = null; };
  zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin);
  $('#agir').onclick = () => { debloquer(); if (proche && !parle && !transition) { const o = proche; joueur.vitesse = 0; proche = null; $('#agir').classList.remove('la'); $('#aide').classList.remove('la'); o.action(); } };
  $('#plan').onclick = ouvrirCarte; $('#fermer').onclick = fermerCarte;
  addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow')) touches.add(e.key); else if (e.key === ' ' || e.key === 'Enter') $('#agir').onclick(); }); addEventListener('keyup', (e) => touches.delete(e.key));
}

// ---------------------------------------------------------------- démarrage

function cadrer() { const w = innerWidth, h = Math.max(1, innerHeight); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 58 : 46; camera.updateProjectionMatrix(); }
let lent = 0, qualite = 2;
/** Si le téléphone peine, l'image s'allège toute seule : moins de pixels, puis plus d'ombres. */
function alleger(dt) { lent = lent * 0.98 + (dt > 0.036 ? 1 : 0) * 0.02; if (lent > 0.55 && qualite > 0 && temps > 6) { qualite--; lent = 0; if (qualite === 1) renderer.setPixelRatio(Math.min(devicePixelRatio, 1.15)); else { renderer.shadowMap.enabled = false; soleil.castShadow = false; ombre.visible = true; scene.traverse((m) => { if (m.material) m.material.needsUpdate = true; }); } cadrer(); } }

function image(dt) {
  if (!monde || enPause) return;
  temps += dt; majAnimations(dt); bouger(dt); suivre(dt);
  renard.position.set(joueur.x, joueur.y, joueur.z); renard.rotation.y = angleVers(renard.rotation.y, joueur.cap, Math.min(1, dt * 14)); ombre.position.set(joueur.x, sol(joueur.x, joueur.z) + 0.04, joueur.z);
  pilote.maj(dt); for (const m of monde.mixers) if (!m.loin) m.update(dt); for (const f of monde.majs) f(temps, dt); majEtincelles(dt); filmer(dt); majBouton();
  if (++monde.suivis % 6 === 0 && fondPlan) majPlan();
  // les personnages et les objets animés lointains se reposent
  if (monde.suivis % 20 === 0) for (const l of monde.lointains) { const v = Math.hypot(l.o.position.x - joueur.x, l.o.position.z - joueur.z) < l.d; l.o.visible = v; if (l.m) l.m.loin = !v; }
  if (finBandeau && temps > finBandeau) { finBandeau = 0; $('#bandeau').classList.remove('la'); }
  alleger(dt); renderer.render(scene, camera);
}

let demarre = false;
window.aventure = {
  /** Les données de l'enfant. La première fois : le monde se construit. Ensuite (retour d'une leçon) : il se met à jour. */
  async maj(d) {
    const avant = donnees; donnees = { eclats: [], enigmes: [], amis: [], papier: [], cristaux: [], seuil: 10, ...d };
    if (!demarre) { demarre = true; await construire(donnees.monde || 'arbre'); await fondu(false); $('#attente').classList.add('fini'); bandeau(monde.plan.nom, conseil()); return; }
    const id = monde.id, m = donnees.mondes[id], a = avant?.mondes[id]; donnees.monde = id;
    if (m && a && JSON.stringify([m.villages, donnees.papier]) !== JSON.stringify([a.villages, avant.papier])) { const ou = { x: joueur.x, z: joueur.z, cap: joueur.cap, lacet: cam.lacet }; await construire(id); if (auSec(ou.x, ou.z)) { Object.assign(joueur, { x: ou.x, z: ou.z, cap: ou.cap, y: sol(ou.x, ou.z) }); cam.lacet = ou.lacet; } if (m.faites > a.faites) { geste('Victory_Cheer'); sons.fanfare(); eclabousser(joueur.x, joueur.y + 2, joueur.z, '#ffd84a', 40); bandeau('Une pierre rallumée !', conseil()); } } else majHud();
  },
  son(actif) { regler(!!actif); },
  pause(oui) { enPause = !!oui; },
  /** Pour les essais automatiques. */
  etat() { return { monde: monde?.id, x: joueur.x, z: joueur.z, y: joueur.y, coeurs, parle, transition, proche: proche?.texte, objets: monde?.objets.map((o) => ({ type: o.type, x: o.x, z: o.z, texte: o.texte })), equipe: equipe.map((a) => a.id), passages: monde?.passerelles.filter((p) => p.y !== null).length, dessins: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
  placer(x, z, cap = Math.PI) { Object.assign(joueur, { x, z, cap, y: sol(x, z), saut: null }); cam.lacet = cap - Math.PI; cam.cible.set(x, joueur.y + 1.4, z); camera.position.set(x + Math.sin(cam.lacet) * 7, joueur.y + 4, z + Math.cos(cam.lacet) * 7); cam.libre = 0; joueur.vitesse = 0; },
  aller,
};

async function demarrer() {
  renderer = creerRendu($('#scene')); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(58, 1, 0.1, 420);
  ambiance = new THREE.HemisphereLight('#ffffff', '#7a9a5a', 1.9); soleil = new THREE.DirectionalLight('#ffffff', 2.6); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 }); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.05;
  scene.add(ambiance, soleil, soleil.target);
  await document.fonts?.load('800 40px Baloo2').catch(() => {});
  const g = await charger('/3d/renardeau.glb'); renard = normaliser(g.scene, 1.7); pilote = piloteRenardeau(g, { fondu: 0.22 }); pilote.jouer(REPOS); ombre = ombreDouce(1.5, 1.3); ombre.visible = false; scene.add(renard, ombre);
  cadrer(); addEventListener('resize', cadrer); commandes(); boucleImages(renderer, image); envoyer('pret');
}
demarrer().catch((e) => { console.error(e); envoyer('erreur', { message: String(e?.message || e) }); });
