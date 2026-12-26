// Le visage mobile de Renardeau. Le modèle officiel (renardeau.glb) a la bouche sculptée fermée et n'est jamais
// modifié : on pose dessus, une fois chargé, la pièce fabriquée par tool/bouche.py (/3d/bouche.json) — le museau
// ouvert le long du pli des lèvres, l'intérieur de la bouche, la langue, les sourcils et les paupières.
import * as THREE from 'three';
import { GESTES } from './gestes.js';
import { finirProfesseur, finirMuseauRiko } from './finition-profs.js';

const octets = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const reels = ({ max, b64 }) => Float32Array.from(new Int16Array(octets(b64).buffer), (v) => (v / 32767) * max);

function geometrie(p) {
  const g = new THREE.BufferGeometry();
  const att = (nom, taille, x) => x && g.setAttribute(nom, new THREE.BufferAttribute(reels(x), taille));
  att('position', 3, p.position);
  att('normal', 3, p.normal);
  att('tangent', 4, p.tangent);
  att('uv', 2, p.uv);
  att('color', 3, p.couleur);
  g.setAttribute('skinIndex', new THREE.BufferAttribute(octets(p.os), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint16Array(octets(p.poids).buffer), 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(p.index).buffer), 1));
  g.morphAttributes.position = Object.values(p.formes).map((f) => new THREE.BufferAttribute(reels(f), 3));
  g.morphTargetsRelative = true;
  return g;
}

/**
 * Les paupières sont peintes de la couleur de Renardeau : pour un autre personnage, on leur donne celle de sa peau autour des
 * yeux, lue dans son image (à défaut, elles restent comme elles sont). Leurs ombres peintes sont gardées.
 */
function teindrePaupieres(paupieres, front, image) {
  const T = 512, toile = Object.assign(document.createElement('canvas'), { width: T, height: T });
  const g = toile.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0, T, T);
  const px = g.getImageData(0, 0, T, T).data, uv = front.attributes.uv, couleur = paupieres.attributes.color;
  const mediane = (l) => l.sort((a, b) => a - b)[l.length >> 1];
  const peau = [[], [], []], c = new THREE.Color();
  for (let i = 0; i < uv.count; i++) {
    const x = Math.floor((uv.getX(i) - Math.floor(uv.getX(i))) * T), y = Math.floor((uv.getY(i) - Math.floor(uv.getY(i))) * T), k = (y * T + x) * 4;
    c.setRGB(px[k] / 255, px[k + 1] / 255, px[k + 2] / 255, THREE.SRGBColorSpace);
    peau[0].push(c.r); peau[1].push(c.g); peau[2].push(c.b);
  }
  const lum = (r, v, b) => 0.2126 * r + 0.7152 * v + 0.0722 * b;
  const clartes = Array.from({ length: couleur.count }, (_, i) => lum(couleur.getX(i), couleur.getY(i), couleur.getZ(i)));
  const [r, v, b] = peau.map(mediane), milieu = mediane([...clartes]) || 1;
  clartes.forEach((l, i) => { const o = Math.min(1.25, l / milieu); couleur.setXYZ(i, Math.min(1, r * o), Math.min(1, v * o), Math.min(1, b * o)); });
}

/** Les élèves (tool/enfants/enfants.py) ont déjà leurs lèvres et leurs paupières mobiles ; null pour les autres personnages. */
function visageEleve(racine) {
  const mailles = [];
  racine.traverse((m) => { if (m.isMesh && m.morphTargetDictionary) mailles.push(m); });
  if (!mailles.some((m) => 'clignement' in m.morphTargetDictionary)) return null;
  return (poids) => {
    const p = (f) => poids[f] || 0;
    const rire = .75 * Math.min(p('sourire'), p('ouvert'));
    const formes = { rire, ouverte: .85 * p('ouvert') - rire, ronde: .72*p('rond'), large: .8*p('etire'), sourire: .45 * p('sourire') * (1-rire), triste: p('triste')*.75, sourcils_haut:p('hausse'), sourcils_fronses:p('fronce'), regard_g:p('regardG'), regard_d:p('regardD'), regard_haut:p('regardH'), regard_bas:p('regardB'), clignement: Math.max(p('hautG'), p('hautD')) > 0.45 ? 1 : 0, clin_g: p('hautG') > .45 ? 1 : 0, clin_d: p('hautD') > .45 ? 1 : 0 }; // à demi fermée, la paupière passerait dans l'œil
    for (const m of mailles) for (const [f, i] of Object.entries(m.morphTargetDictionary)) m.morphTargetInfluences[i] = f === 'clignement' && 'clin_g' in m.morphTargetDictionary ? 0 : formes[f] || 0;
  };
}

/**
 * Pose le visage mobile sur le modèle chargé. Renvoie `regler({ ouvert, hausse, … })` (formes de tool/bouche.py, de
 * 0 à 1, 0 si absentes), ou null si la pièce manque ou ne va pas avec ce modèle : Renardeau garde alors sa bouche fermée d'origine.
 */
export async function poserBouche(racine, adresse = '/3d/bouche.json') {
  const eleve = visageEleve(racine);
  if (eleve) return eleve;
  let d;
  try {
    const r = await fetch(adresse);
    if (!r.ok) return null;
    d = await r.json();
  } catch {
    return null;
  }
  let corps = null;
  racine.traverse((m) => { if (m.isSkinnedMesh && m.geometry.attributes.position.count === d.source.sommets && m.geometry.index.count === d.source.indices) corps = m; });
  if (!corps) return null;

  // le corps, sans les triangles du museau (la géométrie d'origine est partagée : on ne change que la liste)
  const retirer = new Set(d.retirer);
  const avant = corps.geometry.index.array;
  const apres = new avant.constructor(avant.length - retirer.size * 3);
  for (let t = 0, k = 0; t < avant.length / 3; t++) {
    if (retirer.has(t)) continue;
    apres[k++] = avant[t * 3]; apres[k++] = avant[t * 3 + 1]; apres[k++] = avant[t * 3 + 2];
  }
  const g = new THREE.BufferGeometry();
  for (const [nom, a] of Object.entries(corps.geometry.attributes)) g.setAttribute(nom, a);
  g.setIndex(new THREE.BufferAttribute(apres, 1));
  corps.geometry = g;

  const mailles = Object.entries({
    visage: corps.material,
    interieur: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    langue: new THREE.MeshStandardMaterial({ color: '#e8707c', roughness: 0.55 }),
    front: corps.material,
    paupieres: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }),
  }).map(([nom, matiere]) => {
    const m = new THREE.SkinnedMesh(geometrie(d[nom]), matiere);
    m.name = nom;
    m.userData.formes = Object.keys(d[nom].formes);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = matiere === corps.material && corps.castShadow;
    m.position.copy(corps.position);
    m.quaternion.copy(corps.quaternion);
    m.scale.copy(corps.scale);
    corps.parent.add(m);
    m.bind(corps.skeleton, corps.bindMatrix);
    return m;
  });
  const [, interieur, langue, front, paupieres] = mailles;
  try { teindrePaupieres(paupieres.geometry, front.geometry, corps.material.map.image); } catch { /* sans image lisible : couleur d'origine */ }
  if (racine.userData.rikoProfHistorique) finirProfesseur(racine);
  else finirMuseauRiko(racine, mailles);
  return (poids) => {
    const p = (f) => poids[f] || 0;
    for (const m of mailles) m.userData.formes.forEach((f, i) => { m.morphTargetInfluences[i] = p(f); });
    // à peine entrouverte, les bords se touchent encore : on cache le dedans
    interieur.visible = langue.visible = p('ouvert') + p('rond') + p('etire') + p('langue') > 0.03;
    paupieres.visible = Math.max(p('hautG'), p('hautD'), p('basG'), p('basD')) > 0.02;
  };
}

const SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const PAR_SECONDE = 20;
/** Le visage pendant une animation d'origine (sourire léger sinon) ; celui des gestes ajoutés est dans gestes.js. */
const EXPRESSIONS = {
  Victory_Cheer: { sourire: 1, ouvert: 0.75, hausse: 0.5, basG: 0.3, basD: 0.3 },
  Motivational_Cheer: { sourire: 0.9, ouvert: 0.45, hausse: 0.4 },
  Hop_with_Arms_Raised: { sourire: 1, ouvert: 0.8, hausse: 0.6 },
  Bubble_Dance: { sourire: 1, ouvert: 0.35, basG: 0.5, basD: 0.5 },
  Clapping_Run: { sourire: 1, ouvert: 0.5 },
  Wave_One_Hand: { sourire: 0.9, ouvert: 0.3, hausse: 0.5 },
  Agree_Gesture: { sourire: 0.8, basG: 0.3, basD: 0.3 },
  Listening_Gesture: { sourire: 0.4, hausse: 0.6 },
  Confused_Scratch: { moue: 0.6, hausse: 0.2, fronce: 0.4, hautG: 0.2 },
};
const BOUCHE = ['ouvert', 'rond', 'etire', 'sourire', 'triste', 'moue', 'joues', 'langue'];
const YEUX = ['hausse', 'fronce', 'peine', 'hautG', 'hautD', 'basG', 'basD','regardG','regardD','regardH','regardB'];
const VISAGE = [...BOUCHE, ...YEUX];
const CLIN = 0.17; // durée d'un clignement, en secondes

/** Le visage voulu par l'animation `nom` à l'instant `t` de celle-ci. */
function visageDe(nom, t) {
  const v = GESTES[nom]?.visage ?? EXPRESSIONS[nom];
  return typeof v === 'function' ? v(t) : v || {};
}

/**
 * Les lèvres, les sourcils et les paupières de Renardeau. `parler(piste, debut)` : suit la piste labiale d'un enregistrement (tool/bouches.py)
 * commencé à l'instant `debut` (Date.now()) ; sans piste (silence), des syllabes inventées tant que la
 * parole dure. Le reste du temps : l'expression qui va avec l'animation en cours. Il cligne des yeux tout seul.
 * `maj` à chaque image.
 */
export function animerBouche(regler) {
  const etat = Object.fromEntries(VISAGE.map((f) => [f, 0]));
  const montre = { ...etat };
  let piste = null, debut = 0, t = 0, clin = 1.5, prochainRegard=1.1, xRegard=0, yRegard=0;

  /** Ouverture (0 à 1) et forme (-1 ronde, 1 étirée) de la piste à cet instant ; null : elle est finie. */
  function lire() {
    const i = ((Date.now() - debut) / 1000) * PAR_SECONDE;
    if (i >= piste.length) return null;
    if (i < 0) return [0, 0];
    const lu = (k) => { const v = SIGNES.indexOf(piste[Math.min(k, piste.length - 1)]); return [(v >> 3) / 7, (v & 7) / 3.5 - 1]; };
    const [a, b] = [lu(Math.floor(i)), lu(Math.floor(i) + 1)], k = i % 1;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  /** Des syllabes plausibles pour une voix qu'on ne peut pas suivre. */
  const inventer = () => [
    Math.abs(Math.sin(t * 11.5)) * (0.45 + 0.35 * Math.sin(t * 5.3 + 1)) * (Math.sin(t * 1.7) > -0.85 ? 1 : 0.1),
    Math.sin(t * 7.1) * 0.7,
  ];

  return {
    parler(p, d) { piste = p || null; debut = d; },
    taire() { piste = null; },
    /** `parle` : la parole demandée dure encore ; `nom` : animation en cours, à son instant `ou` ; `gaiete` de 0 à 1. */
    maj(dt, { parle, nom, ou = 0, gaiete }) {
      t += dt;
      let son = null;
      if (parle) son = piste ? lire() : inventer();
      const but = { sourire: 0.25 + gaiete * 0.5, ...visageDe(nom, ou) };
      // Fixations courtes et saccades douces, coordonnées entre les deux yeux.
      if(t>prochainRegard){prochainRegard=t+1.6+Math.random()*1.8;xRegard=(Math.random()-.5)*.8;yRegard=(Math.random()-.5)*.45;}
      const haut=/Ciel|MontrerEnHaut/.test(nom||''),bas=/Fouetter|Melanger|Ecrire|Planter|Ramasser|Nouer|Taper|ObserverLoupe/.test(nom||'');
      const x=xRegard,y=haut ? .65 : bas ? -.5 : yRegard;
      but.regardG=Math.max(0,x);but.regardD=Math.max(0,-x);but.regardH=Math.max(0,y);but.regardB=Math.max(0,-y);
      if (son) {
        for (const f of BOUCHE) but[f] = 0; // la voix prend la bouche, l'expression garde les yeux
        but.hausse = Math.max(but.hausse || 0, 0.25 + 0.25 * Math.sin(t * 1.9));
        const [o, f] = son;
        const present = Math.min(1, o * 3); // une bouche fermée (p, b, m) n'a pas de forme
        but.ouvert = Math.min(1, o * 1.15); // assez grand pour se voir sur un téléphone
        but.rond = Math.max(0, -f) * present * 0.9;
        but.etire = Math.max(0, f) * present * 0.7;
        but.sourire = (0.3 + gaiete * 0.4) * (1 - but.rond);
      }
      const vif = 1 - Math.exp(-dt * (son ? 28 : 9));
      const regard = 1 - Math.exp(-dt * 16);
      for (const f of BOUCHE) etat[f] += ((but[f] || 0) - etat[f]) * vif;
      for (const f of YEUX) etat[f] += ((but[f] || 0) - etat[f]) * regard;
      // clignement : bref, toutes les 2 à 5 secondes
      if (t > clin + CLIN) clin = t + 2 + Math.random() * 3;
      const ferme = t > clin ? Math.sin(((t - clin) / CLIN) * Math.PI) : 0;
      Object.assign(montre, etat);
      for (const f of ['hautG', 'hautD']) montre[f] = Math.max(etat[f], ferme * (1 - 0.6 * etat[f.replace('haut', 'bas')]));
      regler(montre);
    },
  };
}
