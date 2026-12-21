// Décor de la carte « Mon école » dessiné en code (formes douces three.js) : c'est le REPLI de chaque modèle de
// assets/3d/carte/ qui manque ou ne se charge pas. Uniquement des objets et des bâtiments : aucun personnage ni
// animal n'est jamais dessiné en code (les élèves de repli sont les animaux et objets animés officiels).
// Chaque fabrique renvoie un groupe posé sur y = 0, qui regarde vers +z. `userData.maj(t, dt)` anime l'objet.
import * as THREE from 'three';

const materiaux = new Map();
/** Matériau doux partagé par couleur. */
export function mat(couleur, { emissif = null, transparent = false, opacite = 1 } = {}) {
  const cle = `${couleur}|${emissif}|${opacite}`;
  if (!materiaux.has(cle)) {
    materiaux.set(cle, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.85, metalness: 0, emissive: emissif || '#000000', emissiveIntensity: emissif ? 0.9 : 0, transparent: transparent || opacite < 1, opacity: opacite }));
  }
  return materiaux.get(cle);
}

const geometries = new Map();
const geo = (cle, fabrique) => { if (!geometries.has(cle)) geometries.set(cle, fabrique()); return geometries.get(cle); };

export function maille(g, materiau, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(g, typeof materiau === 'string' ? mat(materiau) : materiau);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export const boite = (l, h, p, c, x = 0, y = 0, z = 0) => maille(geo(`b${l},${h},${p}`, () => new THREE.BoxGeometry(l, h, p)), c, x, y, z);
export const cyl = (rh, rb, h, c, x = 0, y = 0, z = 0, seg = 14) => maille(geo(`c${rh},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rh, rb, h, seg)), c, x, y, z);
export const boule = (r, c, x = 0, y = 0, z = 0) => maille(geo(`s${r}`, () => new THREE.SphereGeometry(r, 18, 14)), c, x, y, z);
const cone = (r, h, c, x = 0, y = 0, z = 0, seg = 12) => maille(geo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), c, x, y, z);
export const grouper = (...enfants) => { const g = new THREE.Group(); if (enfants.length) g.add(...enfants); return g; };

/** Texture dessinée sur un canvas : `dessin(ctx, l, h)`. */
export function textureCanvas(l, h, dessin) {
  const c = document.createElement('canvas');
  c.width = l;
  c.height = h;
  dessin(c.getContext('2d'), l, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const FLEURS = ['#F2B33D', '#E8731A', '#C0392B', '#7754BC', '#FFFFFF', '#F37EB2'];

function etoileForme(r1, r2, branches = 5) {
  const f = new THREE.Shape();
  for (let i = 0; i <= branches * 2; i++) {
    const a = (i / (branches * 2)) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? r2 : r1;
    f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  return f;
}
const etoile = (r, c) => maille(geo(`e${r}`, () => new THREE.ExtrudeGeometry(etoileForme(r, r * 0.45), { depth: r * 0.35, bevelEnabled: true, bevelSize: r * 0.08, bevelThickness: r * 0.08, bevelSegments: 2 }).center()), mat(c, { emissif: '#8a5a00' }));

/** Fabriques du décor, par nom de modèle (assets/3d/carte/<nom>.glb). */
export const DECOR = {
  'arbre-rond': (h = Math.random()) => grouper(
    cyl(0.16, 0.24, 1.3, '#8a5a33', 0, 0.65, 0),
    boule(1.05, h > 0.5 ? '#3fae5a' : '#4cb860', 0, 2.0, 0),
    boule(0.72, '#5fca70', 0.48, 2.55, 0.22),
    boule(0.66, '#2e9452', -0.5, 1.7, -0.18),
  ),
  sapin: () => grouper(cyl(0.14, 0.2, 0.8, '#7a4b2a', 0, 0.4, 0), cone(1.0, 1.5, '#1f7a4d', 0, 1.35, 0), cone(0.78, 1.25, '#2a8f5b', 0, 2.1, 0), cone(0.5, 0.95, '#38a76a', 0, 2.75, 0)),
  buisson: () => grouper(boule(0.45, '#3c9e57', 0, 0.38, 0), boule(0.36, '#4fb866', 0.38, 0.32, 0.1), boule(0.32, '#2f8c4c', -0.36, 0.28, 0.05)),
  fleurs: () => {
    const g = grouper();
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4, r = 0.15 + (i % 3) * 0.12, x = Math.cos(a) * r, z = Math.sin(a) * r;
      g.add(cyl(0.02, 0.02, 0.34, '#3f9a4f', x, 0.17, z, 5), boule(0.09, FLEURS[i % FLEURS.length], x, 0.38, z));
    }
    return g;
  },
  rocher: () => {
    const m = maille(geo('rocher', () => new THREE.DodecahedronGeometry(0.42, 0)), '#9aa3ad', 0, 0.26, 0);
    m.scale.set(1.25, 0.7, 1);
    return grouper(m, boule(0.18, '#b4bcc4', 0.42, 0.12, 0.1));
  },
  banc: () => grouper(
    boite(1.6, 0.1, 0.45, '#C9864B', 0, 0.45, 0), boite(1.6, 0.36, 0.08, '#B87638', 0, 0.75, -0.2),
    boite(0.1, 0.45, 0.4, '#5b4636', -0.65, 0.22, 0), boite(0.1, 0.45, 0.4, '#5b4636', 0.65, 0.22, 0),
  ),
  lampadaire: () => grouper(cyl(0.06, 0.09, 2.6, '#2f3d52', 0, 1.3, 0), boule(0.24, '#fff1c4', 0, 2.75, 0), cyl(0.28, 0.2, 0.12, '#2f3d52', 0, 2.98, 0)),
  fontaine: () => {
    const eau = mat('#7fd3f7', { opacite: 0.85 });
    const jet = maille(geo('jet', () => new THREE.ConeGeometry(0.28, 0.9, 12, 1, true)), mat('#bfeaff', { opacite: 0.6 }), 0, 1.55, 0);
    jet.rotation.x = Math.PI;
    const g = grouper(
      cyl(1.15, 1.25, 0.45, '#d9d2c5', 0, 0.22, 0, 24), maille(geo('eauF', () => new THREE.CylinderGeometry(1.0, 1.0, 0.08, 24)), eau, 0, 0.42, 0),
      cyl(0.16, 0.22, 0.9, '#cfc6b6', 0, 0.8, 0), cyl(0.55, 0.3, 0.18, '#d9d2c5', 0, 1.22, 0, 20), boule(0.18, '#bfeaff', 0, 1.45, 0), jet,
    );
    g.userData.maj = (t) => { jet.scale.set(1 + Math.sin(t * 5) * 0.08, 1 + Math.sin(t * 7) * 0.12, 1 + Math.sin(t * 5) * 0.08); };
    return g;
  },
  'panneau-indicateur': () => {
    const fl1 = boite(1.1, 0.32, 0.06, '#E8731A', 0.4, 1.75, 0), fl2 = boite(1.0, 0.3, 0.06, '#2E8B57', -0.35, 1.3, 0);
    return grouper(cyl(0.06, 0.07, 2.1, '#8a5a33', 0, 1.05, 0), fl1, fl2);
  },
  cloture: () => grouper(
    boite(0.12, 0.8, 0.12, '#f4ead8', -0.9, 0.4, 0), boite(0.12, 0.8, 0.12, '#f4ead8', 0, 0.4, 0), boite(0.12, 0.8, 0.12, '#f4ead8', 0.9, 0.4, 0),
    boite(2, 0.1, 0.06, '#f4ead8', 0, 0.58, 0), boite(2, 0.1, 0.06, '#f4ead8', 0, 0.3, 0),
  ),
  balancoire: () => {
    const siege = grouper(boite(0.5, 0.06, 0.3, '#C0392B', 0, -1.35, 0), cyl(0.015, 0.015, 1.35, '#56606b', -0.22, -0.68, 0, 4), cyl(0.015, 0.015, 1.35, '#56606b', 0.22, -0.68, 0, 4));
    siege.position.y = 1.95;
    const pied = (x, s) => { const p = cyl(0.05, 0.05, 2.2, '#2864B7', x, 1.0, s * 0.45, 8); p.rotation.x = s * 0.42; return p; };
    const g = grouper(pied(-0.8, 1), pied(-0.8, -1), pied(0.8, 1), pied(0.8, -1), siege);
    const barre = cyl(0.05, 0.05, 1.75, '#2864B7', 0, 2.0, 0, 8);
    barre.rotation.z = Math.PI / 2;
    g.add(barre);
    g.userData.maj = (t) => { siege.rotation.x = Math.sin(t * 1.8) * 0.45; };
    return g;
  },
  toboggan: () => {
    const pente = boite(0.6, 0.06, 2.4, '#F2B33D', 0, 0.85, 0.8);
    pente.rotation.x = 0.62;
    return grouper(
      boite(0.7, 0.08, 0.7, '#2E8B57', 0, 1.5, -0.6), boite(0.07, 1.5, 0.07, '#2E8B57', -0.3, 0.75, -0.9), boite(0.07, 1.5, 0.07, '#2E8B57', 0.3, 0.75, -0.9),
      boite(0.07, 1.5, 0.07, '#2E8B57', -0.3, 0.75, -0.3), boite(0.07, 1.5, 0.07, '#2E8B57', 0.3, 0.75, -0.3),
      boite(0.6, 0.05, 0.08, '#7754BC', 0, 0.45, -0.95), boite(0.6, 0.05, 0.08, '#7754BC', 0, 0.9, -0.95), pente,
    );
  },
  'bac-a-sable': () => grouper(
    boite(1.8, 0.25, 0.14, '#C9864B', 0, 0.12, 0.83), boite(1.8, 0.25, 0.14, '#C9864B', 0, 0.12, -0.83),
    boite(0.14, 0.25, 1.8, '#C9864B', 0.83, 0.12, 0), boite(0.14, 0.25, 1.8, '#C9864B', -0.83, 0.12, 0),
    boite(1.55, 0.14, 1.55, '#F1DDA6', 0, 0.07, 0), cyl(0.12, 0.09, 0.22, '#C0392B', 0.35, 0.25, 0.2, 10), cone(0.2, 0.25, '#E8C77F', -0.3, 0.26, -0.2),
  ),
  nuage: () => {
    const blanc = mat('#ffffff', { opacite: 0.92 });
    const g = grouper();
    for (const [x, y, z, r] of [[0, 0, 0, 1], [0.9, -0.15, 0.1, 0.75], [-0.95, -0.2, 0, 0.7], [0.3, 0.35, -0.2, 0.7]]) {
      const b = maille(geo(`s${r}`, () => new THREE.SphereGeometry(r, 18, 14)), blanc, x, y, z);
      b.castShadow = false;
      g.add(b);
    }
    g.scale.set(1.3, 0.8, 1);
    return g;
  },
  'drapeau-arrivee': () => {
    const tissu = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8, 8, 1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: textureCanvas(64, 48, (g) => {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? '#23324A' : '#ffffff'; g.fillRect(i * 8, j * 8, 8, 8); }
    }) }));
    tissu.position.set(0.62, 2.9, 0);
    tissu.castShadow = true;
    const base = tissu.geometry.attributes.position.array.slice();
    const g = grouper(cyl(0.05, 0.06, 3.4, '#56606b', 0, 1.7, 0, 8), boule(0.09, '#F2B33D', 0, 3.42, 0), tissu);
    g.userData.maj = (t) => {
      const p = tissu.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) p.array[i * 3 + 2] = Math.sin(base[i * 3] * 4 + t * 4) * 0.08 * (base[i * 3] + 0.6);
      p.needsUpdate = true;
    };
    return g;
  },
  'coffre-tresor': () => {
    const couvercle = maille(geo('couvercle', () => new THREE.CylinderGeometry(0.35, 0.35, 1.0, 16, 1, false, 0, Math.PI)), '#9a5b2c', 0, 0.62, 0);
    couvercle.rotation.z = Math.PI / 2;
    return grouper(boite(1.0, 0.6, 0.7, '#a8652f', 0, 0.3, 0), couvercle, boite(1.04, 0.1, 0.74, '#F2B33D', 0, 0.58, 0), boite(0.16, 0.2, 0.06, '#F2B33D', 0, 0.5, 0.37), boule(0.12, '#ffe58a', 0.2, 0.75, 0.1));
  },
  'etoile-geante': () => {
    const e = etoile(0.8, '#F2B33D');
    e.position.y = 1.6;
    const g = grouper(e);
    g.userData.maj = (t) => { e.rotation.y = t * 1.2; e.position.y = 1.6 + Math.sin(t * 2) * 0.15; };
    return g;
  },
  podium: () => grouper(boite(1.0, 1.0, 1.0, '#F2B33D', 0, 0.5, 0), boite(1.0, 0.7, 1.0, '#c4cad3', -1.0, 0.35, 0), boite(1.0, 0.5, 1.0, '#d48a4c', 1.0, 0.25, 0)),
  estrade: () => grouper(boite(2.6, 0.4, 1.8, '#C9864B', 0, 0.2, 0), boite(2.4, 0.06, 1.6, '#e0a467', 0, 0.42, 0), boite(1.0, 0.2, 0.4, '#B87638', 0, 0.1, 1.1)),
  pont: () => {
    const g = grouper();
    for (let i = 0; i < 9; i++) {
      const z = -1.6 + i * 0.4;
      g.add(boite(1.9, 0.1, 0.36, i % 2 ? '#C9864B' : '#B87638', 0, 0.15 + Math.cos((z / 1.6) * (Math.PI / 2)) * 0.35, z));
    }
    for (const x of [-0.95, 0.95]) {
      for (const z of [-1.5, 0, 1.5]) g.add(boite(0.1, 0.6, 0.1, '#8a5a33', x, 0.45 + (z ? 0 : 0.35), z));
      const rampe = boite(0.08, 0.08, 3.3, '#8a5a33', x, 0.95, 0);
      g.add(rampe);
    }
    return g;
  },
};

// ---------- bâtiments de classe dessinés en code : une maison d'école, toit à la couleur de la matière,
// et un petit signe sur le toit selon le modèle demandé (salle-ia, salle-monde…)
const CREME = '#FFF4E0';
const SIGNES = {
  'salle-ia': (c) => grouper(cyl(0.05, 0.05, 1.0, '#56606b', 0, 0.5, 0, 6), boule(0.18, c, 0, 1.05, 0), boule(0.1, '#bfeaff', 0.0, 1.05, 0.15)),
  'salle-citoyennete': (c) => grouper(cyl(0.6, 0.7, 0.3, CREME, 0, 0.15, 0), maille(geo('dome', () => new THREE.SphereGeometry(0.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), c, 0, 0.3, 0), cyl(0.03, 0.03, 0.7, '#56606b', 0, 1.1, 0, 6)),
  'salle-monde': () => {
    const globe = maille(geo('globe', () => new THREE.SphereGeometry(0.62, 24, 16)), new THREE.MeshStandardMaterial({ roughness: 0.7, map: textureCanvas(128, 64, (g) => {
      g.fillStyle = '#4aa8e8'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#5fbf6a';
      for (const [x, y, r] of [[22, 22, 12], [40, 40, 9], [70, 20, 14], [86, 42, 8], [108, 28, 10]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, Math.PI * 2); g.fill(); }
    }) }), 0, 0.85, 0);
    const g = grouper(cyl(0.08, 0.2, 0.3, '#B7791F', 0, 0.15, 0), globe);
    g.userData.maj = (t) => { globe.rotation.y = t * 0.6; };
    return g;
  },
  'salle-temps': (c) => {
    const aiguille = boite(0.04, 0.32, 0.03, '#23324A', 0, 0.12, 0.33);
    const pivot = grouper(aiguille);
    pivot.position.y = 0.8;
    const g = grouper(boite(0.9, 1.3, 0.9, CREME, 0, 0.65, 0), cyl(0.36, 0.36, 0.06, '#ffffff', 0, 0.8, 0.46, 20), cone(0.72, 0.6, c, 0, 1.6, 0, 4), pivot);
    g.children[1].rotation.x = Math.PI / 2;
    g.children[2].rotation.y = Math.PI / 4;
    pivot.position.z = 0.16;
    g.userData.maj = (t) => { pivot.rotation.z = -t * 0.8; };
    return g;
  },
  'salle-histoire': (c) => {
    const g = grouper(cyl(0.55, 0.6, 1.2, '#d8cbb4', 0, 0.6, 0, 16));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(boite(0.24, 0.26, 0.24, '#d8cbb4', Math.cos(a) * 0.46, 1.32, Math.sin(a) * 0.46)); }
    g.add(cyl(0.02, 0.02, 0.6, '#56606b', 0, 1.6, 0, 5), boite(0.4, 0.24, 0.02, c, 0.2, 1.75, 0));
    return g;
  },
  'salle-anglais': (c) => grouper(cyl(0.3, 0.42, 0.7, CREME, 0, 0.35, 0, 8), maille(geo('cloche', () => new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)), '#F2B33D', 0, 0.75, 0), cone(0.45, 0.6, c, 0, 1.3, 0, 8)),
  'salle-francais': () => {
    const page = (s) => { const p = boite(0.7, 0.04, 0.9, '#ffffff', s * 0.36, 0.3, 0); p.rotation.z = -s * 0.35; return p; };
    return grouper(page(1), page(-1), boite(0.08, 0.1, 0.92, '#C0392B', 0, 0.2, 0));
  },
  'salle-maths': (c) => grouper(boite(0.7, 0.18, 0.18, c, -0.45, 0.6, 0), boite(0.18, 0.7, 0.18, c, -0.45, 0.6, 0), boite(0.7, 0.16, 0.16, '#F2B33D', 0.5, 0.6, 0)),
  'salle-geometrie': (c) => grouper(boite(0.5, 0.5, 0.5, c, -0.55, 0.25, 0), boule(0.3, '#F2B33D', 0.1, 0.3, 0.1), cone(0.36, 0.7, '#2E8B57', 0.65, 0.35, 0, 4)),
};

/** Façade : le petit mot de la matière (embleme) peint sur une plaque. */
function plaque(texte, couleur) {
  const t = textureCanvas(256, 96, (g, l, h) => {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(4, 4, l - 8, h - 8, 26); g.fill();
    g.lineWidth = 8; g.strokeStyle = couleur; g.stroke();
    g.fillStyle = couleur;
    g.font = `800 ${texte.length > 6 ? 44 : 56}px Baloo2, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texte, l / 2, h / 2 + 4);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.68), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
}

/**
 * Bâtiment de classe dessiné en code (repli de salle-*.glb), environ 5 m de large et 4,2 m de haut, porte vers +z.
 * Renvoie { groupe, jouer(nom), maj(t, dt) } ; animations : Repos, Ouverture (la porte s'ouvre), Fete (il sautille),
 * Verrou (un cadenas, purement visuel).
 */
export function batiment({ couleur, modele, embleme }) {
  const fonce = new THREE.Color(couleur).multiplyScalar(0.72).getStyle();
  const g = grouper(
    boite(5.0, 0.3, 4.4, '#d6cfc2', 0, 0.15, 0),
    boite(4.4, 2.5, 3.6, CREME, 0, 1.55, 0),
    boite(4.5, 0.18, 3.7, couleur, 0, 0.42, 0),
  );
  // toit à deux pentes
  const forme = new THREE.Shape([new THREE.Vector2(-2.6, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(0, 1.5)]);
  const toit = maille(geo('toit', () => new THREE.ExtrudeGeometry(forme, { depth: 4.1, bevelEnabled: false }).translate(0, 0, -2.05)), couleur, 0, 2.8, 0);
  g.add(toit, boite(0.4, 0.9, 0.4, fonce, 1.3, 3.7, -0.6));
  // fenêtres
  for (const x of [-1.45, 1.45]) g.add(boite(0.9, 0.85, 0.08, '#ffffff', x, 1.75, 1.81), boite(0.72, 0.68, 0.1, '#9fd8f5', x, 1.75, 1.82), boite(0.06, 0.68, 0.12, '#ffffff', x, 1.75, 1.83));
  // porte sur charnière (pour l'animation Ouverture)
  const porte = grouper(boite(0.95, 1.6, 0.1, fonce, 0.475, 0.8, 0), boule(0.06, '#F2B33D', 0.8, 0.8, 0.07));
  porte.position.set(-0.475, 0.3, 1.83);
  g.add(boite(1.15, 1.75, 0.06, '#ffffff', 0, 1.15, 1.8), porte);
  const p = plaque(embleme || '', couleur);
  p.position.set(0, 3.45, 2.06);
  g.add(p);
  const signe = (SIGNES[modele] || (() => { const e = etoile(0.35, '#F2B33D'); e.position.y = 0.5; return grouper(cyl(0.03, 0.03, 0.5, '#56606b', 0, 0.25, 0, 5), e); }))(couleur);
  signe.position.set(0, 4.25, 0);
  g.add(signe);
  const cadenas = grouper(boite(0.5, 0.42, 0.18, '#F2B33D', 0, 0, 0), maille(geo('anse', () => new THREE.TorusGeometry(0.17, 0.05, 8, 16, Math.PI)), '#9aa3ad', 0, 0.2, 0));
  cadenas.position.set(0, 1.3, 2.0);
  cadenas.visible = false;
  g.add(cadenas);

  let etat = 'Repos', depuis = 0;
  return {
    groupe: g,
    jouer(nom) { etat = nom; depuis = 0; cadenas.visible = nom === 'Verrou'; },
    maj(t, dt) {
      depuis += dt;
      signe.userData.maj?.(t, dt);
      // porte : ouverte pendant 4 s après « Ouverture », sinon fermée
      const ouverte = (etat === 'Ouverture' || etat === 'Fete') && depuis < 4;
      porte.rotation.y += ((ouverte ? -1.7 : 0) - porte.rotation.y) * Math.min(1, dt * 6);
      // petit rebond à l'ouverture, sautillement pendant la fête
      let sy = 1;
      if (etat === 'Ouverture' && depuis < 0.8) sy = 1 + Math.sin(depuis * 16) * 0.05 * (1 - depuis / 0.8);
      if (etat === 'Fete' && depuis < 2.4) sy = 1 + Math.abs(Math.sin(depuis * 8)) * 0.07;
      g.scale.set(2 - sy, sy, 2 - sy);
      if (etat === 'Fete') signe.rotation.y = depuis < 2.4 ? depuis * 6 : 0;
      if (etat === 'Verrou') cadenas.rotation.z = Math.sin(t * 2) * 0.1;
    },
  };
}

/** Le même panneau vu de loin (toutes les classes à l'écran) : le titre en gros et la barre des leçons, en bas de la texture. */
function dessinerPetitPanneau(g, l, h, s) {
  const police = (n) => { g.font = `800 ${n}px Baloo2, sans-serif`; };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // le titre, coupé en deux lignes s'il est long
  police(74);
  let lignes = [s.titre];
  const mots = s.titre.split(' ');
  if (g.measureText(s.titre).width > l - 60 && mots.length > 1) {
    const large = (i) => Math.max(g.measureText(mots.slice(0, i).join(' ')).width, g.measureText(mots.slice(i).join(' ')).width);
    const coupe = mots.slice(1).map((_, i) => i + 1).reduce((a, b) => (large(b) < large(a) ? b : a));
    lignes = [mots.slice(0, coupe).join(' '), mots.slice(coupe).join(' ')];
  }
  let taille = lignes.length > 1 ? 62 : 78;
  do { police(taille); taille -= 4; } while (Math.max(...lignes.map((x) => g.measureText(x).width)) > l - 52 && taille > 30);
  taille += 4;
  const titre = lignes.length * taille * 0.98 + 18, y = h - titre - 58;
  g.fillStyle = s.finie ? '#F2B33D' : '#ffffff';
  g.beginPath(); g.roundRect(4, y - 8, l - 8, titre + 62, 34); g.fill();
  g.fillStyle = s.couleur;
  g.beginPath(); g.roundRect(12, y, l - 24, titre, 27); g.fill();
  g.fillStyle = '#ffffff';
  lignes.forEach((x, i) => g.fillText(x, l / 2, y + 9 + taille * 0.98 * (i + 0.5) + 4));
  // la barre des leçons faites
  const yb = y + titre + 10, lb = l - 48, k = s.total ? s.faites / s.total : 0;
  g.fillStyle = '#E6DCCB';
  g.beginPath(); g.roundRect(24, yb, lb, 30, 15); g.fill();
  if (k > 0) { g.fillStyle = '#2E8B57'; g.beginPath(); g.roundRect(24, yb, Math.max(30, lb * k), 30, 15); g.fill(); }
}

/** Panneau flottant au-dessus d'une salle : titre, barre des leçons, étoiles et note (texture canvas) ; `loin` : version simple. */
export function dessinerPanneau(g, l, h, s, loin = false) {
  g.clearRect(0, 0, l, h);
  if (loin) { dessinerPetitPanneau(g, l, h, s); return; }
  const bord = s.finie ? '#F2B33D' : s.couleur;
  g.save();
  g.shadowColor = 'rgba(35,50,74,0.28)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 6;
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(10, 10, l - 20, h - 30, 34); g.fill();
  g.restore();
  g.lineWidth = s.finie ? 12 : 6;
  g.strokeStyle = bord;
  g.beginPath(); g.roundRect(10, 10, l - 20, h - 30, 34); g.stroke();
  // bandeau du titre
  g.fillStyle = s.couleur;
  g.beginPath(); g.roundRect(22, 22, l - 44, 84, 24); g.fill();
  g.fillStyle = '#ffffff';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let taille = 58;
  do { g.font = `800 ${taille}px Baloo2, sans-serif`; taille -= 4; } while (g.measureText(s.titre).width > l - 80 && taille > 26);
  g.fillText(s.titre, l / 2, 68);
  // barre des leçons faites
  const x0 = 36, y0 = 124, lb = l - 72;
  g.fillStyle = '#F1E9DC';
  g.beginPath(); g.roundRect(x0, y0, lb, 34, 17); g.fill();
  const k = s.total ? s.faites / s.total : 0;
  if (k > 0) { g.fillStyle = s.finie ? '#F2B33D' : '#2E8B57'; g.beginPath(); g.roundRect(x0, y0, Math.max(34, lb * k), 34, 17); g.fill(); }
  g.fillStyle = '#23324A';
  g.font = '800 30px Baloo2, sans-serif';
  g.fillText(`${s.faites}/${s.total} leçons`, l / 2, y0 + 18);
  // étoiles et note
  g.font = '800 40px Baloo2, sans-serif';
  g.textAlign = 'left';
  g.fillStyle = '#F2B33D';
  g.fillText('★', 36, 200);
  g.fillStyle = '#23324A';
  g.fillText(`${s.etoiles}`, 80, 202);
  g.textAlign = 'right';
  g.fillStyle = s.note ? '#1F5B45' : '#7754BC';
  g.font = `800 ${s.note ? 40 : 32}px Baloo2, sans-serif`;
  g.fillText(s.note ? `Note ${s.note}` : 'à découvrir', l - 36, 202);
  if (s.finie) {
    g.textAlign = 'center';
    g.fillStyle = '#F2B33D';
    g.font = '800 30px Baloo2, sans-serif';
    g.fillText('★ Bravo ! ★', l / 2, h - 10);
  }
}

/** Confettis qui retombent autour de `position` (fête d'une salle terminée). Renvoie `maj(dt)` → false à la fin. */
export function confettis(parent, position) {
  const morceaux = [];
  const couleurs = ['#E8731A', '#2E8B57', '#2864B7', '#7754BC', '#C0392B', '#F2B33D'];
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(geo('confetti', () => new THREE.PlaneGeometry(0.18, 0.12)), new THREE.MeshBasicMaterial({ color: couleurs[i % 6], side: THREE.DoubleSide }));
    m.position.copy(position);
    const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 3;
    m.userData.v = new THREE.Vector3(Math.cos(a) * v * 0.5, 5 + Math.random() * 4, Math.sin(a) * v * 0.5);
    parent.add(m);
    morceaux.push(m);
  }
  let t = 0;
  return (dt) => {
    t += dt;
    for (const m of morceaux) {
      m.userData.v.y -= 9 * dt;
      m.userData.v.multiplyScalar(0.985);
      m.position.addScaledVector(m.userData.v, dt);
      m.rotation.x += dt * 7;
      m.rotation.y += dt * 5;
    }
    if (t > 2.6) { for (const m of morceaux) { parent.remove(m); m.material.dispose(); } return false; }
    return true;
  };
}
