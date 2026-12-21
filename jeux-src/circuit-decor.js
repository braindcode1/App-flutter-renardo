// Décor du circuit dessiné en code (formes douces three.js) : c'est le REPLI de chaque modèle de
// assets/3d/circuit/<nom>.glb tant qu'il n'existe pas. Uniquement des décors et le véhicule : jamais de personnage
// ni d'animal dessiné en code (Renardeau est toujours le modèle officiel).
import * as THREE from 'three';

export const CHARTE = { orange: '#E8731A', vert: '#2E8B57', bleu: '#2864B7', violet: '#7754BC', rouge: '#C0392B', or: '#F2B33D', sapin: '#1F5B45', encre: '#23324A', creme: '#FFF8EC' };

const materiaux = new Map();
/** Matériau doux, partagé par couleur. */
export function mat(couleur, { emissif = null, opacite = 1, rugosite = 0.72 } = {}) {
  const cle = `${couleur}|${emissif}|${opacite}|${rugosite}`;
  if (!materiaux.has(cle)) {
    materiaux.set(cle, new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0.05, emissive: emissif || '#000000', emissiveIntensity: emissif ? 0.6 : 0, transparent: opacite < 1, opacity: opacite }));
  }
  return materiaux.get(cle);
}

/** Texture dessinée sur une toile (texte, rayures, affiche de repli). */
export function toile(l, h, dessiner) {
  const c = document.createElement('canvas');
  c.width = l;
  c.height = h;
  dessiner(c.getContext('2d'), l, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const maille = (geo, couleur, options) => {
  const m = new THREE.Mesh(geo, typeof couleur === 'string' ? mat(couleur, options) : couleur);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
const placer = (objet, x, y, z, ry = 0) => { objet.position.set(x, y, z); objet.rotation.y = ry; return objet; };
const groupe = (...enfants) => { const g = new THREE.Group(); g.add(...enfants); return g; };
const cylindre = (r1, r2, h, couleur, n = 12) => maille(new THREE.CylinderGeometry(r1, r2, h, n), couleur);
const boite = (l, h, p, couleur) => maille(new THREE.BoxGeometry(l, h, p), couleur);
const texMat = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.7, ...extra });

function pastille(ctx, x, y, l, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, l, h, r);
}

const lutin = (tex, largeur, hauteur) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set(largeur, hauteur, 1);
  s.renderOrder = 3;
  return s;
};

/** Étiquette (titre d'un stand) : texte blanc sur pastille colorée, toujours face à la caméra. */
export function etiquette(texte, couleur, largeur = 3.4) {
  const l = 640, h = 150;
  const tex = toile(l, h, (ctx) => {
    let taille = 58;
    ctx.font = `800 ${taille}px Baloo2, system-ui, sans-serif`;
    while (ctx.measureText(texte).width > l - 70 && taille > 30) { taille -= 2; ctx.font = `800 ${taille}px Baloo2, system-ui, sans-serif`; }
    ctx.fillStyle = 'rgba(35,50,74,.25)';
    pastille(ctx, 8, 18, l - 16, h - 22, 60);
    ctx.fill();
    ctx.fillStyle = couleur;
    pastille(ctx, 8, 8, l - 16, h - 26, 60);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, l / 2, h / 2 - 6);
  });
  return lutin(tex, largeur, (largeur * h) / l);
}

function etoile(ctx, cx, cy, r, plein) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = plein ? CHARTE.or : 'rgba(255,255,255,.85)';
  ctx.fill();
  ctx.lineWidth = r * 0.16;
  ctx.strokeStyle = plein ? '#b07a12' : '#8E97A6';
  ctx.stroke();
}

/** Les étoiles gagnées à un jeu (0 à 3), sur une pastille blanche. */
export function etoilesGagnees(n) {
  const tex = toile(300, 110, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    pastille(ctx, 6, 6, 288, 98, 48);
    ctx.fill();
    for (let i = 0; i < 3; i++) etoile(ctx, 60 + i * 90, 56, 36, i < n);
  });
  return lutin(tex, 1.6, 0.59);
}

/** Éclat d'étoile pour la séquence de présentation. */
export const texEclat = () => toile(64, 64, (ctx) => etoile(ctx, 32, 32, 28, true));

/** Affiche de repli (l'affiche du jeu manque) : dégradé de la couleur du jeu, Renardeau officiel 2D, titre. */
export function afficheRepli({ titre, couleur }, renardeau, taille = 512) {
  return toile(taille, taille, (ctx, l) => {
    const c = new THREE.Color(couleur);
    const g = ctx.createLinearGradient(0, 0, l, l);
    g.addColorStop(0, c.clone().lerp(new THREE.Color('#ffffff'), 0.45).getStyle());
    g.addColorStop(1, c.getStyle());
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, l, l);
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(l * 0.7, l * 0.3);
      ctx.arc(l * 0.7, l * 0.3, l, (i * Math.PI) / 6, (i * Math.PI) / 6 + Math.PI / 14);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) etoile(ctx, l * (0.62 + i * 0.12), l * 0.2 + (i % 2) * l * 0.06, l * 0.05, true);
    if (renardeau?.complete && renardeau.naturalWidth) {
      const h = l * 0.6, w = (h * renardeau.naturalWidth) / renardeau.naturalHeight;
      ctx.drawImage(renardeau, l * 0.04, l - h - l * 0.03, w, h);
    }
    ctx.font = `800 ${Math.round(l * 0.085)}px Baloo2, system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(35,50,74,.55)';
    ctx.lineWidth = l * 0.018;
    const lignes = [];
    let ligne = '';
    for (const m of titre.split(' ')) {
      const essai = ligne ? `${ligne} ${m}` : m;
      if (ctx.measureText(essai).width > l * 0.5 && ligne) { lignes.push(ligne); ligne = m; } else ligne = essai;
    }
    lignes.push(ligne);
    lignes.forEach((t, i) => {
      const y = l * 0.48 + i * l * 0.1;
      ctx.strokeText(t, l * 0.95, y);
      ctx.fillText(t, l * 0.95, y);
    });
  });
}

// ---------------------------------------------------------------- piste

let texPiste = null;
const texturePiste = () => toile(64, 256, (ctx, l, h) => {
  ctx.fillStyle = '#5b6474';
  ctx.fillRect(0, 0, l, h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 5, h);
  ctx.fillRect(l - 5, 0, 5, h);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillRect(l / 2 - 3, 0, 6, h * 0.5);
});

/** Ruban qui suit des points { x, y, z } : le repli des cases de piste (droite, virage, montée, pont, tunnel). */
export function ruban(points, largeur = 3, hauteur = 0.04, materiau = null) {
  if (!texPiste) { texPiste = texturePiste(); texPiste.wrapT = THREE.RepeatWrapping; }
  const pos = [], uv = [], index = [];
  let s = 0;
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l, nz = dx / l;
    if (i) s += Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z);
    pos.push(p.x + (nx * largeur) / 2, p.y + hauteur, p.z + (nz * largeur) / 2, p.x - (nx * largeur) / 2, p.y + hauteur, p.z - (nz * largeur) / 2);
    uv.push(0, s / 4, 1, s / 4);
    if (i) { const k = i * 2; index.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, materiau || texMat(texPiste, { roughness: 0.9, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}

let texBordure = null;
/** Bordure rouge et blanche le long d'un côté de la piste (repli de bordure-rouge-blanche). */
export function bordure(points, cote, largeur = 3) {
  if (!texBordure) {
    texBordure = toile(8, 64, (ctx) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 8, 64); ctx.fillStyle = CHARTE.rouge; ctx.fillRect(0, 0, 8, 32); });
    texBordure.wrapT = THREE.RepeatWrapping;
    texBordure.repeat.set(1, 3);
  }
  const decale = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    return { x: p.x + (-dz / l) * cote * (largeur / 2 + 0.25), y: p.y, z: p.z + (dx / l) * cote * (largeur / 2 + 0.25) };
  });
  return ruban(decale, 0.5, 0.09, texMat(texBordure, { side: THREE.DoubleSide }));
}

const damier = (n = 8) => toile(256, 64, (ctx) => {
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#23324A' : '#ffffff'; ctx.fillRect(i * (256 / n), j * 32, 256 / n, 32); }
});

function portique(couleur) {
  const g = new THREE.Group();
  for (const x of [-1.9, 1.9]) g.add(placer(cylindre(0.14, 0.18, 3.6, couleur), x, 1.8, 0));
  g.add(placer(boite(4.2, 0.6, 0.3, couleur), 0, 3.5, 0));
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.8), texMat(damier()));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = 0.07;
  g.add(sol);
  return g;
}

// ---------------------------------------------------------------- fabriques (une par modèle attendu)

function ligneDepart() {
  const g = portique(CHARTE.encre);
  g.userData.feux = [0, 1, 2].map((i) => {
    const f = maille(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: '#552222', roughness: 0.4 }));
    f.position.set(-0.7 + i * 0.7, 3.5, 0.2);
    g.add(f);
    return f;
  });
  return g;
}

function ligneArrivee() {
  const g = portique(CHARTE.rouge);
  const banniere = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.55), texMat(damier(12), { side: THREE.DoubleSide }));
  banniere.position.set(0, 3.5, 0.17);
  g.add(banniere);
  return g;
}

function plaqueTurbo() {
  const tex = toile(128, 256, (ctx, l) => {
    ctx.fillStyle = CHARTE.orange;
    ctx.fillRect(0, 0, l, 256);
    ctx.fillStyle = CHARTE.or;
    for (let i = 0; i < 3; i++) {
      const y = 40 + i * 70;
      ctx.beginPath();
      ctx.moveTo(14, y + 40); ctx.lineTo(l / 2, y); ctx.lineTo(l - 14, y + 40); ctx.lineTo(l - 14, y + 64); ctx.lineTo(l / 2, y + 24); ctx.lineTo(14, y + 64);
      ctx.fill();
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), texMat(tex, { emissive: CHARTE.orange, emissiveIntensity: 0.35 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.08;
  return groupe(m);
}

function boiteSurprise() {
  const tex = toile(128, 128, (ctx, l) => {
    const g = ctx.createLinearGradient(0, 0, l, l);
    g.addColorStop(0, '#ffd66b'); g.addColorStop(0.5, '#ff9fd0'); g.addColorStop(1, '#8fd3ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, l, l);
    ctx.font = '800 92px Baloo2, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = CHARTE.encre;
    ctx.lineWidth = 6;
    ctx.strokeText('?', l / 2, l / 2 + 6);
    ctx.fillText('?', l / 2, l / 2 + 6);
  });
  const m = maille(new THREE.BoxGeometry(0.9, 0.9, 0.9), texMat(tex, { transparent: true, opacity: 0.92, roughness: 0.3 }));
  m.position.y = 0.45;
  return groupe(m);
}

function formeEtoile(r = 0.4) {
  const f = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.48 : r;
    if (i) f.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else f.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const geo = new THREE.ExtrudeGeometry(f, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
  geo.center();
  return geo;
}

function pieceEtoile() {
  const m = maille(formeEtoile(), CHARTE.or, { emissif: '#a86b00', rugosite: 0.3 });
  m.position.y = 0.5;
  return groupe(m);
}

function ballonGeant(couleur = CHARTE.rouge) {
  const tex = toile(128, 64, (ctx) => { for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff' : couleur; ctx.fillRect(i * 16, 0, 16, 64); } });
  const enveloppe = maille(new THREE.SphereGeometry(1.2, 24, 18), texMat(tex, { roughness: 0.5 }));
  enveloppe.scale.y = 1.15;
  enveloppe.position.y = 3.2;
  const g = groupe(enveloppe, placer(cylindre(0.32, 0.26, 0.4, '#a0703c'), 0, 1.4, 0));
  for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) g.add(placer(cylindre(0.015, 0.015, 1.2, '#6b4a2a', 4), x, 2.0, z));
  return g;
}

const COULEURS = [CHARTE.orange, CHARTE.bleu, CHARTE.vert, CHARTE.violet, CHARTE.rouge, CHARTE.or];

function fanion(couleur, x, y, z) {
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), mat(couleur));
  f.rotation.x = Math.PI;
  f.position.set(x, y - 0.25, z);
  f.userData.flotte = x * 1.7;
  return f;
}

function tribune() {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    g.add(placer(boite(5.6, 0.45, 0.8, '#e7e2d8'), 0, 0.22 + i * 0.45, -i * 0.8));
    for (let k = 0; k < 9; k++) g.add(placer(boite(0.42, 0.3, 0.4, COULEURS[(k + i) % COULEURS.length]), -2.4 + k * 0.6, 0.6 + i * 0.45, -i * 0.8 - 0.1));
  }
  const toit = boite(6, 0.14, 3.6, CHARTE.rouge);
  toit.position.set(0, 3.4, -1.3);
  toit.rotation.x = 0.12;
  g.add(toit);
  for (const x of [-2.8, 2.8]) g.add(placer(cylindre(0.08, 0.08, 3.4, '#fff', 8), x, 1.7, 0.3));
  for (let k = 0; k < 6; k++) g.add(fanion(COULEURS[k], -2.5 + k, 3.6, 0.4));
  return g;
}

/** Guirlande de fanions entre deux poteaux (au départ et à l'entrée de chaque île). */
export function guirlande(largeur = 6, hauteur = 3.2) {
  const g = new THREE.Group();
  for (const x of [-largeur / 2, largeur / 2]) g.add(placer(cylindre(0.07, 0.09, hauteur, '#fff', 8), x, hauteur / 2, 0));
  const n = Math.round(largeur / 0.55);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    g.add(fanion(COULEURS[i % COULEURS.length], -largeur / 2 + largeur * t, hauteur - Math.sin(Math.PI * t) * 0.5, 0));
  }
  return g;
}

function drapeauControle() {
  const drap = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), texMat(damier(6), { side: THREE.DoubleSide }));
  drap.position.set(0.58, 2.2, 0);
  drap.userData.flotte = 0;
  return groupe(placer(cylindre(0.05, 0.06, 2.6, '#fff', 8), 0, 1.3, 0), drap);
}

function cones() {
  const g = new THREE.Group();
  for (const [x, z] of [[0, 0], [0.6, 0.3], [-0.5, 0.4]]) {
    g.add(placer(maille(new THREE.ConeGeometry(0.22, 0.7, 16), CHARTE.orange), x, 0.37, z));
    g.add(placer(cylindre(0.17, 0.19, 0.08, '#fff', 16), x, 0.42, z));
    g.add(placer(boite(0.5, 0.05, 0.5, CHARTE.orange), x, 0.03, z));
  }
  return g;
}

function pneusEmpiles() {
  const g = new THREE.Group();
  const geo = new THREE.TorusGeometry(0.32, 0.15, 10, 20);
  [[0, 0], [0.75, 0], [0.37, 0.62]].forEach(([x, z], k) => {
    for (let i = 0; i < (k === 2 ? 2 : 3); i++) {
      const p = maille(geo, i % 2 === 0 && k === 1 ? CHARTE.rouge : '#2a2f3a');
      p.rotation.x = Math.PI / 2;
      p.position.set(x, 0.15 + i * 0.3, z);
      g.add(p);
    }
  });
  return g;
}

function panneauFleche() {
  const tex = toile(256, 128, (ctx, l, h) => {
    ctx.fillStyle = CHARTE.or;
    pastille(ctx, 0, 0, l, h, 26);
    ctx.fill();
    ctx.fillStyle = CHARTE.encre;
    for (let i = 0; i < 2; i++) {
      const x = 50 + i * 90;
      ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x + 60, h / 2); ctx.lineTo(x, h - 20); ctx.lineTo(x + 22, h / 2); ctx.fill();
    }
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), texMat(tex, { side: THREE.DoubleSide }));
  p.position.y = 1.3;
  return groupe(placer(cylindre(0.05, 0.05, 1.0, '#fff', 8), -0.5, 0.5, 0), placer(cylindre(0.05, 0.05, 1.0, '#fff', 8), 0.5, 0.5, 0), p);
}

function medaille(couleur) {
  const disque = maille(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 28), couleur, { rugosite: 0.25 });
  disque.rotation.x = Math.PI / 2;
  disque.position.y = 0.36;
  const e = maille(formeEtoile(0.14), '#fff8d8', { rugosite: 0.4 });
  e.scale.z = 0.4;
  e.position.set(0, 0.36, 0.05);
  return groupe(disque, placer(boite(0.2, 0.34, 0.03, CHARTE.bleu), 0, 0.66, 0), e);
}

function coupe() {
  const pts = [[0, 0], [0.45, 0], [0.45, 0.12], [0.14, 0.2], [0.1, 0.6], [0.2, 0.7], [0.55, 1.0], [0.62, 1.45], [0.56, 1.46], [0.48, 1.05], [0, 0.85]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = groupe(placer(maille(new THREE.LatheGeometry(pts, 28), CHARTE.or, { rugosite: 0.25, emissif: '#5a3c00' }), 0, 0.5, 0), placer(boite(1.2, 0.5, 1.2, CHARTE.encre), 0, 0.25, 0));
  for (const s of [-1, 1]) {
    const anse = maille(new THREE.TorusGeometry(0.22, 0.05, 8, 16, Math.PI), CHARTE.or, { rugosite: 0.25 });
    anse.position.set(s * 0.6, 1.65, 0);
    anse.rotation.z = -s * Math.PI / 2;
    g.add(anse);
  }
  return g;
}

/** Stand d'un jeu : estrade, poteaux, panneau (ancre « Affiche »), auvent rayé ; matériau « Accent » = couleur du jeu. */
function standJeu() {
  const accent = new THREE.MeshStandardMaterial({ color: CHARTE.orange, roughness: 0.6 });
  accent.name = 'Accent';
  const g = new THREE.Group();
  g.add(placer(cylindre(1.75, 1.85, 0.28, '#f4ead8', 28), 0, 0.14, 0));
  g.add(placer(maille(new THREE.CylinderGeometry(1.6, 1.6, 0.06, 28), accent), 0, 0.31, 0));
  for (const x of [-1.42, 1.42]) g.add(placer(cylindre(0.09, 0.11, 3.3, '#fff', 10), x, 1.85, -0.15));
  g.add(placer(maille(new THREE.BoxGeometry(2.86, 2.86, 0.14), accent), 0, 2.0, -0.2));
  const rayures = toile(256, 64, (ctx) => { for (let i = 0; i < 8; i += 2) { ctx.fillStyle = '#fff'; ctx.fillRect(i * 32, 0, 32, 64); } });
  const geoAuvent = new THREE.CylinderGeometry(0.55, 0.55, 3.3, 20, 1, false, 0, Math.PI);
  const auvent = new THREE.Mesh(geoAuvent, accent);
  auvent.rotation.z = Math.PI / 2;
  auvent.position.set(0, 3.55, -0.1);
  const blanc = new THREE.Mesh(geoAuvent, texMat(rayures, { transparent: true }));
  blanc.scale.setScalar(1.01);
  auvent.add(blanc);
  auvent.castShadow = true;
  g.add(auvent);
  const affiche = new THREE.Object3D();
  affiche.name = 'Affiche';
  affiche.position.set(0, 2.0, -0.12);
  affiche.scale.setScalar(2.6);
  g.add(affiche);
  return g;
}

/** Kart dessiné en code (repli de kart-renardeau) : ancre « Siege » pour asseoir Renardeau. */
function kartRenardeau() {
  const g = new THREE.Group();
  g.add(placer(maille(new THREE.BoxGeometry(1.25, 0.5, 2.0), CHARTE.orange, { rugosite: 0.4 }), 0, 0.48, 0));
  const nez = maille(new THREE.CapsuleGeometry(0.42, 0.7, 6, 16), CHARTE.orange, { rugosite: 0.4 });
  nez.rotation.x = Math.PI / 2;
  nez.scale.set(1.25, 1, 0.8);
  nez.position.set(0, 0.45, 0.85);
  g.add(nez, placer(boite(1.36, 0.18, 0.5, CHARTE.creme), 0, 0.28, 1.25));
  // flancs hauts : cachent les jambes de Renardeau assis
  for (const s of [-1, 1]) g.add(placer(boite(0.16, 0.55, 1.4, CHARTE.creme), s * 0.6, 0.88, -0.25));
  g.add(placer(boite(1.2, 0.8, 0.16, CHARTE.creme), 0, 0.95, -0.95));
  g.add(placer(boite(1.5, 0.08, 0.4, CHARTE.encre), 0, 1.45, -1.05));
  for (const s of [-1, 1]) g.add(placer(boite(0.06, 0.4, 0.2, CHARTE.encre), s * 0.5, 1.25, -1.05));
  const volant = maille(new THREE.TorusGeometry(0.17, 0.04, 8, 20), CHARTE.encre);
  volant.position.set(0, 0.98, 0.32);
  volant.rotation.x = -0.9;
  g.add(volant);
  const geoRoue = new THREE.CylinderGeometry(0.3, 0.3, 0.28, 20);
  g.userData.roues = [[-0.72, 0.7], [0.72, 0.7], [-0.72, -0.65], [0.72, -0.65]].map(([x, z]) => {
    const r = maille(geoRoue, '#2a2f3a');
    r.rotation.z = Math.PI / 2;
    r.position.set(x, 0.3, z);
    r.add(cylindre(0.14, 0.14, 0.3, CHARTE.or));
    g.add(r);
    return r;
  });
  const e = maille(formeEtoile(0.2), CHARTE.or, { emissif: '#7a4c00' });
  e.position.set(0, 0.62, 1.3);
  e.scale.z = 0.5;
  g.add(e);
  const siege = new THREE.Object3D();
  siege.name = 'Siege';
  siege.position.set(0, 0.6, -0.3);
  g.add(siege);
  return g;
}

// ---------------------------------------------------------------- repères des îles (repli de ile-<nom>)

const arbre = (x, z, h = 1.6, couleur = '#4fae5b') => groupe(
  placer(cylindre(0.12, 0.16, h * 0.45, '#8a5a33', 8), x, h * 0.22, z),
  placer(maille(new THREE.ConeGeometry(h * 0.38, h * 0.7, 10), couleur), x, h * 0.72, z),
  placer(maille(new THREE.ConeGeometry(h * 0.28, h * 0.5, 10), couleur), x, h * 1.05, z),
);
const maison = (x, z, couleur, toit = CHARTE.rouge, h = 1.2) => groupe(
  placer(boite(1.1, h, 1.0, couleur), x, h / 2, z),
  placer(maille(new THREE.ConeGeometry(0.85, 0.7, 4), toit), x, h + 0.35, z, Math.PI / 4),
  placer(boite(0.3, 0.5, 0.05, CHARTE.encre), x, 0.25, z + 0.52),
);
const tour = (x, z, h, couleur, toit) => groupe(
  placer(cylindre(0.55, 0.62, h, couleur, 14), x, h / 2, z),
  placer(maille(new THREE.ConeGeometry(0.75, 1.1, 14), toit), x, h + 0.55, z),
);
let texHorloge = null;
function cadran(r, x, y, z) {
  texHorloge ||= toile(128, 128, (ctx, l) => {
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(l / 2, l / 2, l / 2 - 4, 0, 7); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = CHARTE.encre; ctx.stroke();
    ctx.fillStyle = CHARTE.encre;
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; ctx.fillRect(l / 2 + Math.cos(a) * l * 0.38 - 3, l / 2 + Math.sin(a) * l * 0.38 - 3, 6, 6); }
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(l / 2, l / 2); ctx.lineTo(l / 2, l * 0.2); ctx.moveTo(l / 2, l / 2); ctx.lineTo(l * 0.72, l / 2); ctx.stroke();
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), texMat(texHorloge));
  m.position.set(x, y, z);
  return m;
}

const REPERES = {
  foret() {
    const g = new THREE.Group();
    [[0, 0, 2.4], [-1.6, 0.8, 1.8], [1.5, 0.6, 2], [-0.6, -1.5, 1.7], [1.2, -1.4, 1.5], [-2.2, -0.9, 1.4]].forEach(([x, z, h], i) => g.add(arbre(x, z, h, i % 2 ? '#3f9a55' : '#62b85c')));
    g.add(placer(cylindre(0.16, 0.2, 0.5, '#fff6e5', 10), 0.6, 0.25, 1.6), placer(maille(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), CHARTE.rouge), 0.6, 0.48, 1.6));
    return g;
  },
  ville() {
    const drapeau = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), texMat(toile(48, 32, (c) => { ['#2864B7', '#fff', '#C0392B'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 16, 0, 16, 32); }); }), { side: THREE.DoubleSide }));
    drapeau.position.set(0.92, 3.45, -0.9);
    drapeau.userData.flotte = 1;
    return groupe(
      maison(-1.6, 0.6, '#ffe2b8'), maison(1.6, 0.8, '#cfe8ff', CHARTE.bleu), maison(-1.2, -1.4, '#e3f6d8', CHARTE.vert, 1.5),
      placer(boite(2.0, 1.8, 1.4, '#fff4e2'), 0.6, 0.9, -0.9),
      placer(maille(new THREE.ConeGeometry(1.3, 0.7, 4), CHARTE.bleu), 0.6, 2.15, -0.9, Math.PI / 4),
      placer(cylindre(0.04, 0.04, 1.3, '#fff', 6), 0.6, 3.0, -0.9),
      drapeau,
    );
  },
  monde() {
    const tex = toile(256, 128, (ctx, l, h) => {
      ctx.fillStyle = '#5fb4ea'; ctx.fillRect(0, 0, l, h);
      ctx.fillStyle = '#7cc56f';
      for (const [x, y, rx, ry] of [[50, 40, 30, 22], [70, 85, 16, 26], [130, 40, 28, 18], [140, 80, 20, 24], [200, 50, 34, 20], [215, 95, 16, 12]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.3, 0, 7); ctx.fill(); }
    });
    const globe = maille(new THREE.SphereGeometry(1.2, 32, 20), texMat(tex, { roughness: 0.5 }));
    globe.position.y = 2.1;
    globe.userData.tourne = 0.4;
    const anneau = maille(new THREE.TorusGeometry(1.4, 0.06, 8, 40), CHARTE.or);
    anneau.position.y = 2.1;
    anneau.rotation.y = Math.PI / 2;
    return groupe(globe, anneau, placer(cylindre(0.15, 0.6, 0.8, CHARTE.encre, 16), 0, 0.4, 0), arbre(-1.8, 1.0, 1.4), arbre(1.9, -0.8, 1.6));
  },
  temps() {
    const g = new THREE.Group();
    const verre = new THREE.MeshStandardMaterial({ color: '#dff3ff', transparent: true, opacity: 0.5, roughness: 0.1 });
    for (const s of [1, -1]) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.1, 20), verre);
      c.rotation.x = s > 0 ? Math.PI : 0;
      c.position.y = 1.55 + s * 0.55;
      g.add(c);
    }
    g.add(placer(maille(new THREE.ConeGeometry(0.5, 0.55, 20), CHARTE.or), 0, 0.85, 0));
    for (const y of [0.2, 2.9]) g.add(placer(cylindre(0.85, 0.85, 0.2, '#8a5a33', 20), 0, y, 0));
    for (const a of [0, 2.1, 4.2]) g.add(placer(cylindre(0.06, 0.06, 2.7, '#8a5a33', 6), Math.cos(a) * 0.75, 1.55, Math.sin(a) * 0.75));
    g.add(placer(boite(1.0, 2.6, 0.6, CHARTE.sapin), 2.0, 1.3, -0.6), cadran(0.38, 2.0, 2.2, -0.29));
    return g;
  },
  chateau() {
    const pierre = '#d8cbb3';
    const g = groupe(placer(boite(3.0, 1.6, 2.2, pierre), 0, 0.8, 0), placer(boite(0.7, 0.9, 0.1, '#6b4a2a'), 0, 0.45, 1.12), tour(0, -0.4, 3.4, pierre, CHARTE.rouge));
    for (const [x, z] of [[-1.5, 1.1], [1.5, 1.1], [-1.5, -1.1], [1.5, -1.1]]) g.add(tour(x, z, 2.4, pierre, CHARTE.bleu));
    for (let i = 0; i < 6; i++) g.add(placer(boite(0.3, 0.3, 0.3, pierre), -1.0 + i * 0.4, 1.75, 1.1));
    return g;
  },
  'londres-imaginaire'() {
    // une ville anglaise inventée : tour à horloge, cabine rouge et maisons
    const toitC = placer(maille(new THREE.CylinderGeometry(0.34, 0.34, 0.6, 12, 1, false, 0, Math.PI), CHARTE.rouge), 1.6, 1.42, 0.8);
    toitC.rotation.z = Math.PI / 2;
    return groupe(
      placer(boite(1.0, 3.6, 1.0, '#e2c48f'), 0, 1.8, 0),
      placer(maille(new THREE.ConeGeometry(0.8, 1.4, 4), CHARTE.sapin), 0, 4.3, 0, Math.PI / 4),
      cadran(0.34, 0, 3.1, 0.51),
      placer(boite(0.6, 1.4, 0.6, CHARTE.rouge), 1.6, 0.7, 0.8), toitC,
      maison(-1.7, 0.4, '#ffe1e1', CHARTE.encre, 1.4), maison(-1.5, -1.4, '#e8f0ff', CHARTE.violet, 1.1),
    );
  },
  bibliotheque() {
    const g = new THREE.Group();
    [CHARTE.rouge, CHARTE.bleu, CHARTE.vert, CHARTE.violet, CHARTE.orange].forEach((c, i) => {
      const livre = placer(boite(1.9 - i * 0.12, 0.38, 1.4 - i * 0.05, c), Math.sin(i) * 0.15, 0.19 + i * 0.4, 0, i * 0.18);
      livre.add(placer(boite(1.8 - i * 0.12, 0.3, 0.05, '#fffaf0'), 0, 0, 0.68 - i * 0.025));
      g.add(livre);
    });
    const crayon = cylindre(0.13, 0.13, 2.2, CHARTE.or, 6);
    crayon.position.set(1.7, 1.1, 0.6);
    crayon.rotation.z = 0.25;
    const mine = maille(new THREE.ConeGeometry(0.13, 0.35, 6), '#f2d6b0');
    mine.position.y = -1.27;
    mine.rotation.x = Math.PI;
    crayon.add(mine);
    g.add(crayon);
    return g;
  },
  geometrie() {
    return groupe(
      placer(boite(1.1, 1.1, 1.1, CHARTE.bleu), -1.2, 0.55, 0.5, 0.4),
      placer(maille(new THREE.SphereGeometry(0.65, 24, 16), CHARTE.rouge), 1.2, 0.65, 0.7),
      placer(maille(new THREE.ConeGeometry(0.6, 1.5, 24), CHARTE.or), 0.2, 0.75, -0.9),
      placer(maille(new THREE.ConeGeometry(0.8, 1.2, 4), CHARTE.vert), -1.4, 0.6, -1.2, 0.3),
      placer(cylindre(0.45, 0.45, 1.3, CHARTE.violet, 24), 1.6, 0.65, -1.0),
    );
  },
  atelier() {
    const roue = (r, couleur, x, y, vitesse) => {
      const w = groupe(cylindre(r, r, 0.3, couleur, 24));
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        w.add(placer(boite(0.26, 0.3, 0.3, couleur), Math.cos(a) * r, 0, Math.sin(a) * r, -a));
      }
      w.rotation.x = Math.PI / 2;
      w.position.set(x, y, 0);
      w.userData.engrenage = vitesse;
      return w;
    };
    const g = groupe(roue(0.9, CHARTE.or, -0.5, 1.3, 0.6), roue(0.6, CHARTE.bleu, 0.95, 1.9, -0.9));
    for (const [x, z] of [[1.4, 1.0], [-1.6, 1.1], [-1.5, -1.2]]) g.add(placer(boite(0.9, 0.9, 0.9, '#c99a5b'), x, 0.45, z, 0.3));
    for (const [x, c] of [[0.3, CHARTE.rouge], [0.8, CHARTE.vert]]) g.add(placer(cylindre(0.22, 0.22, 0.4, c, 14), x, 0.2, 1.4));
    return g;
  },
};

/** Nuage doux (quelques sphères). */
export function nuage() {
  const g = new THREE.Group();
  const m = mat('#ffffff', { rugosite: 1 });
  for (const [x, y, z, r] of [[0, 0, 0, 1.1], [1.1, -0.2, 0.2, 0.8], [-1.1, -0.25, 0.1, 0.75], [0.4, 0.5, -0.2, 0.8], [-0.5, 0.35, 0.3, 0.7]]) {
    g.add(placer(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m), x, y, z));
  }
  return g;
}

/** Cadenas (jeu pas encore ouvert). */
export function cadenas() {
  const anse = maille(new THREE.TorusGeometry(0.3, 0.08, 10, 20, Math.PI), '#cfd6e0', { rugosite: 0.3 });
  anse.position.y = 0.38;
  const trou = cylindre(0.08, 0.08, 0.32, CHARTE.encre, 10);
  trou.rotation.x = Math.PI / 2;
  return groupe(maille(new THREE.BoxGeometry(0.9, 0.75, 0.3), CHARTE.or, { rugosite: 0.35 }), anse, trou);
}

/** Les fabriques de repli, par nom de modèle attendu (assets/3d/circuit/<nom>.glb). */
export const FABRIQUES = {
  'ligne-depart': ligneDepart,
  'ligne-arrivee': ligneArrivee,
  'plaque-turbo': plaqueTurbo,
  'boite-surprise': boiteSurprise,
  'piece-etoile': pieceEtoile,
  'ballon-geant': ballonGeant,
  tribune,
  'drapeau-controle': drapeauControle,
  cones,
  'pneus-empiles': pneusEmpiles,
  'panneau-fleche': panneauFleche,
  'stand-jeu': standJeu,
  'medaille-or': () => medaille(CHARTE.or),
  'medaille-argent': () => medaille('#cfd6e0'),
  'medaille-bronze': () => medaille('#c98a52'),
  coupe,
  'kart-renardeau': kartRenardeau,
  ...Object.fromEntries(Object.entries(REPERES).map(([nom, f]) => [`ile-${nom}`, f])),
};

/** Couleurs du sol des îles (bord = falaise). */
export const SOLS = {
  foret: ['#8fd16a', '#5e9a44'], ville: ['#d9e7a8', '#a5b06a'], monde: ['#9fdc8a', '#5f9e58'], temps: ['#cfe3a1', '#93a663'],
  chateau: ['#b9d98a', '#7d9c55'], 'londres-imaginaire': ['#a8d6a0', '#6c9b67'], bibliotheque: ['#f1dca6', '#c3a463'],
  geometrie: ['#bfe3e0', '#7fb0ab'], atelier: ['#e8cfa6', '#b69567'],
};
