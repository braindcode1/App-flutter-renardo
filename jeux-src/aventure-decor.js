// Décor des mondes de l'aventure : terrain, ciel, eau, arbres, temples… Tout est dessiné en code avec des formes simples
// (jamais un personnage ni un animal), en plus des modèles officiels du décor (assets/3d/carte/).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { graine } from './aventure-plan.js';
import { matiere, lueur } from './aventure-matieres.js';

/** Les couleurs de chaque monde. */
export const STYLES = {
  arbre: { haut: '#5db7f0', bas: '#dcc9a0', brume: '#dcc9a0', herbe: ['#6fbf4b', '#4f9e3c'], chemin: '#e2c089', roche: '#8d8573', mer: '#3f9ed6', soleil: '#fff0cf', element: '#3f8f3a' },
  terre: { haut: '#4fa9ec', bas: '#cfd6cf', brume: '#cfd6cf', herbe: ['#79c24a', '#4d9a3a'], chemin: '#dcb47c', roche: '#8a7a63', mer: '#3b9bd8', soleil: '#fff2d6', element: '#3f8f3a' },
  feu: { haut: '#7a3f7e', bas: '#e58a3c', brume: '#e58a3c', herbe: ['#c9653a', '#a3452c'], chemin: '#efb27c', roche: '#7c3527', mer: '#ff6a1f', soleil: '#ffd0a0', element: '#d9481c' },
  eau: { haut: '#3fa6ea', bas: '#cfd8d2', brume: '#cfd8d2', herbe: ['#7fd08a', '#4fb08a'], chemin: '#f3e0b0', roche: '#6f93a8', mer: '#1fb3cf', soleil: '#fffbe6', element: '#1b77c9' },
  vent: { haut: '#58aef0', bas: '#dfae74', brume: '#dfae74', herbe: ['#e0c455', '#c3a13c'], chemin: '#f2dcab', roche: '#a5835a', mer: '#eaf4ff', soleil: '#fff0c4', element: '#12908a' },
  air: { haut: '#3b3a86', bas: '#dd8f96', brume: '#dd8f96', herbe: ['#8fd3a0', '#66b58f'], chemin: '#f7e6c4', roche: '#8b7fb0', mer: '#f6d9ec', soleil: '#ffe0d0', element: '#7b52d6' },
  harmonie: { haut: '#6b8df0', bas: '#f0bd84', brume: '#f0bd84', herbe: ['#8fd35f', '#5fb95a'], chemin: '#f6dfae', roche: '#a08a78', mer: '#ffeef2', soleil: '#fff0d0', element: '#e0446a' },
};
export const COULEURS = { ile: '#2e8b57', terre: '#3f8f3a', feu: '#d9481c', eau: '#1b77c9', vent: '#12908a', air: '#7b52d6', harmonie: '#e0446a', gourmand: '#e07a1f' };

const mats = new Map();
/** Une matière mate partagée par couleur. */
export function mat(couleur, { lueur = 0, plat = false } = {}) {
  const k = `${couleur}|${lueur}|${plat}`;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.85, flatShading: plat, emissive: lueur ? couleur : '#000000', emissiveIntensity: lueur }));
  return mats.get(k);
}
export const maille = (geo, couleur, o) => { const m = new THREE.Mesh(geo, typeof couleur === 'string' ? mat(couleur, o) : couleur); m.castShadow = true; m.receiveShadow = true; return m; };
const g = {
  boule: new THREE.IcosahedronGeometry(1, 2), caillou: new THREE.DodecahedronGeometry(1, 0), tube: new THREE.CylinderGeometry(1, 1, 1, 14), cone: new THREE.ConeGeometry(1, 1, 14), cube: new THREE.BoxGeometry(1, 1, 1),
};
/** Une forme simple : nom, couleur, position, taille, rotation. */
export function forme(nom, couleur, [x, y, z], t, o = {}) {
  const m = maille(g[nom], couleur, o);
  m.position.set(x, y, z);
  if (Array.isArray(t)) m.scale.set(...t); else m.scale.setScalar(t);
  if (o.r) m.rotation.set(...o.r);
  return m;
}
const groupe = (...e) => { const x = new THREE.Group(); x.add(...e); return x; };

/** Le ciel : un dégradé, un soleil doux, et des étoiles dans le monde de l'Air. */
export function ciel(style, etoiles) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { haut: { value: new THREE.Color(style.haut) }, bas: { value: new THREE.Color(style.bas) }, soleil: { value: new THREE.Color(style.soleil) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 haut; uniform vec3 bas; uniform vec3 soleil; varying vec3 d; void main(){ float h = smoothstep(-0.05, 0.55, d.y); vec3 c = mix(bas, haut, h); float s = max(dot(normalize(d), normalize(vec3(-0.35, 0.28, -0.9))), 0.0); c += soleil * (pow(s, 220.0) * 0.9 + pow(s, 9.0) * 0.22); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}',
  }));
  m.renderOrder = -10;
  if (!etoiles) return m;
  const r = graine(5), p = [];
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, h = 0.2 + r() * 0.75, k = Math.sqrt(1 - h * h); p.push(Math.cos(a) * k * 180, h * 180, Math.sin(a) * k * 180); }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return groupe(m, new THREE.Points(e, new THREE.PointsMaterial({ color: '#fffbe8', size: 1.5, fog: false, transparent: true, opacity: 0.9 })));
}

/** Le sol d'un monde : `sol` est la matière à quatre textures (aventure-matieres.js), `poids` dit laquelle où. */
export function terrain(plan, style, sol) {
  if (plan.flottant) return ilesFlottantes(plan);
  const cote = (plan.rayon + 26) * 2, n = 170, geo = new THREE.PlaneGeometry(cote, cote, n, n).rotateX(-Math.PI / 2);
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), w = new Float32Array(p.count * 3), r = graine(11), borne = (x) => Math.min(1, Math.max(0, x));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = plan.hauteur(x, z); p.setY(i, y);
    const pente = Math.max(Math.abs(plan.hauteur(x + 0.7, z) - y), Math.abs(plan.hauteur(x, z + 0.7) - y));
    w.set([borne((2.7 - plan.auChemin(x, z)) / 1.5), borne((pente - 0.38) * 2), borne((plan.mer + 0.95 - y) * 1.3)], i * 3);
    // de grandes taches d'ombre et de lumière : une prairie n'est jamais d'un seul vert
    const t = 0.92 + (Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) + Math.sin(x * 0.041 - z * 0.05)) * 0.12 + r() * 0.05; c.set([t * 1.02, t, t * 0.96], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('poids', new THREE.BufferAttribute(w, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, sol); m.receiveShadow = true; return m;
}
function ilesFlottantes(plan) {
  const herbe = matiere('sol-herbe', '#eafff0', 0.24), marbre = matiere('mur-marbre', '#ffffff', 0.3), roche = matiere('sol-roche', '#c9bde6', 0.16);
  const out = new THREE.Group(), r = graine(23);
  const ile = (x, z, rayon) => {
    const haut = maille(new THREE.CylinderGeometry(rayon + 1.5, rayon + 0.7, 1.1, 36), herbe); haut.position.set(x, plan.base - 0.55, z);
    const bas = maille(rocheux(rayon), roche); bas.position.set(x, plan.base - 1.05 - rayon * 0.75, z); bas.rotation.y = r() * 6; bas.name = 'dessous'; bas.userData.rayon = rayon;
    const rond = maille(new THREE.CylinderGeometry(rayon * 0.62, rayon * 0.62, 0.06, 28), marbre); rond.position.set(x, plan.base + 0.01, z);
    out.add(haut, bas, rond);
  };
  for (const p of plan.plats) ile(p.x, p.z, p.r);
  for (const i of plan.ilots) ile(i.x, i.z, i.rayon);
  // les ponts : des planches aux couleurs de l'arc-en-ciel
  const teintes = ['#ff8a8a', '#ffc27a', '#ffe98a', '#a8e6a0', '#8fd0ff', '#c3a6ff'].map((x) => mat(x));
  const planche = new THREE.BoxGeometry(3.6, 0.28, 0.86);
  if (plan.anneau) { // la route arc-en-ciel des karts
    const R = plan.anneau, N = 240, anneau = new THREE.RingGeometry(R - 2.6, R + 2.6, N, 6).rotateX(-Math.PI / 2), q = anneau.attributes.position, k = new Float32Array(q.count * 3), t = ['#ff6b6b', '#ffab5c', '#ffe35c', '#7fe08a', '#5cb8ff', '#b48cff', '#ff8ad0'].map((x) => new THREE.Color(x));
    for (let i = 0; i < q.count; i++) { const v = t[Math.min(6, Math.max(0, Math.round((Math.hypot(q.getX(i), q.getZ(i)) - R + 2.6) / 5.2 * 6)))]; k.set([v.r, v.g, v.b], i * 3); }
    anneau.setAttribute('color', new THREE.BufferAttribute(k, 3));
    const route = new THREE.Mesh(anneau, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.06, side: THREE.DoubleSide })); route.position.y = plan.base - 0.02; route.receiveShadow = true; out.add(route);
    for (const c of [-2.6, 2.6]) { const bord = maille(new THREE.TorusGeometry(R + c, 0.16, 8, N).rotateX(Math.PI / 2), '#fff6d8', { lueur: 0.25 }); bord.position.y = plan.base + 0.06; out.add(bord); }
  }
  const lattes = teintes.map(() => []);
  for (const [a, b] of plan.chemins) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), angle = Math.atan2(b[0] - a[0], b[1] - a[1]);
    for (let s = 0.5, i = 0; s < l; s += 1, i++) {
      const x = a[0] + (b[0] - a[0]) * s / l, z = a[1] + (b[1] - a[1]) * s / l;
      if (plan.plats.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 0.8)) continue;
      lattes[i % 6].push(new THREE.Matrix4().makeRotationY(angle).setPosition(x, plan.base - 0.15, z));
    }
  }
  lattes.forEach((l, k) => { if (!l.length) return; const m = new THREE.InstancedMesh(planche, teintes[k], l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.receiveShadow = true; m.computeBoundingSphere(); out.add(m); }); // un seul dessin par couleur
  return out;
}

/** Le dessous rocheux d'une île volante. */
function rocheux(rayon) { const g = new THREE.ConeGeometry(rayon + 0.8, rayon * 1.6, 22, 7).rotateX(Math.PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(x * 1.7 + y * 1.1) * 0.1 + Math.sin(z * 2.3 - y) * 0.09; p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; }

/** La mer, la lave ou les nuages autour de l'île ; `maj(t)` la fait bouger. */
export function mer(plan, style) {
  const nuages = plan.mer < -2;
  const m = new THREE.Mesh(new THREE.CircleGeometry(185, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: !nuages, fog: false,
    uniforms: { t: { value: 0 }, c: { value: new THREE.Color(style.mer) }, brume: { value: new THREE.Color(style.bas) }, lave: { value: plan.monde === 'feu' ? 1 : 0 }, nuage: { value: nuages ? 1 : 0 } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float t, lave, nuage; uniform vec3 c, brume; varying vec3 p;
      float o(vec2 q){ return sin(q.x + sin(q.y * 0.8 + t * 0.6)) * sin(q.y - sin(q.x * 0.7 - t * 0.5)); }
      void main(){ vec2 q = p.xz * (nuage > 0.5 ? 0.11 : 0.55); float v = o(q) * 0.6 + o(q * 2.1 + 3.0) * 0.4;
        vec3 k = c + (nuage > 0.5 ? v * 0.09 : 0.0) + smoothstep(0.55, 0.75, v) * (lave > 0.5 ? vec3(0.35, 0.3, 0.05) : vec3(0.22)) * (1.0 - nuage);
        if (lave > 0.5) k = mix(k, vec3(0.45, 0.08, 0.04), smoothstep(-0.2, -0.7, v));
        float d = smoothstep(60.0, 180.0, length(p.xz)); gl_FragColor = vec4(mix(k, brume, d), nuage > 0.5 ? 1.0 : mix(0.86, 1.0, max(d, lave)));
        #include <colorspace_fragment>
      }`,
  }));
  m.position.y = plan.mer;
  m.userData.maj = (t) => { m.material.uniforms.t.value = t; };
  return m;
}

/** Des brins, des fleurs ou des braises, répartis sur l'herbe en une seule fois (instances). */
export function tapis(plan, style, combien = 900) {
  const r = graine(41), lame = [];
  for (let i = 0; i < 3; i++) lame.push(new THREE.ConeGeometry(0.055, 0.42, 3).translate(0, 0.2, 0).rotateZ((i - 1) * 0.32).rotateY(i * 2));
  const herbe = new THREE.InstancedMesh(mergeGeometries(lame), new THREE.MeshStandardMaterial({ roughness: 1 }), combien);
  const fleur = new THREE.InstancedMesh(mergeGeometries([new THREE.IcosahedronGeometry(0.1, 0).translate(0, 0.3, 0), new THREE.CylinderGeometry(0.014, 0.014, 0.3, 4).translate(0, 0.15, 0)].map((x) => x.toNonIndexed())), new THREE.MeshStandardMaterial({ roughness: 0.9 }), Math.floor(combien / 4));
  const o = new THREE.Object3D(), c = new THREE.Color(), teintes = plan.monde === 'feu' ? ['#ffb347', '#ff7a3c', '#ffd36b'] : ['#ff8fb3', '#ffd84a', '#ffffff', '#b28cff', '#ff9d5c'];
  const [h1, h2] = style.herbe.map((x) => new THREE.Color(x));
  for (const [m, n] of [[herbe, combien], [fleur, Math.floor(combien / 4)]]) {
    for (let i = 0; i < n; i++) {
      let x = 0, z = 0, y = -99, essais = 0;
      do { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * plan.rayon; x = Math.cos(a) * d; z = Math.sin(a) * d; y = plan.hauteur(x, z); } while ((y < plan.mer + 0.8 || plan.auChemin(x, z) < 2.4) && ++essais < 12);
      o.position.set(x, essais >= 12 ? -60 : y - 0.03, z); o.rotation.y = r() * 6; o.scale.setScalar(0.7 + r() * 0.9); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, m === herbe ? c.copy(h1).lerp(h2, r()).multiplyScalar(0.92) : c.set(teintes[Math.floor(r() * teintes.length)]));
    }
    m.receiveShadow = true;
  }
  return groupe(herbe, fleur);
}

/** Un modèle immobile fondu en un seul morceau, ses couleurs peintes dans ses points : un seul dessin au lieu de vingt. */
export function aplatir(modele) {
  modele.updateMatrixWorld(true);
  const base = modele.matrixWorld.clone().invert(), parts = [], c = new THREE.Color();
  let image = false;
  modele.traverse((x) => {
    if (!x.isMesh) return;
    if (x.isSkinnedMesh || Array.isArray(x.material) || x.material.map || x.material.transparent) { image = true; return; }
    let geo = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry.clone();
    for (const n of Object.keys(geo.attributes)) if (n !== 'position' && n !== 'normal') geo.deleteAttribute(n);
    geo.morphAttributes = {};
    // les modèles compressés rangent leurs points en entiers : on les remet en nombres à virgule
    for (const n of ['position', 'normal']) { const a = geo.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); geo.setAttribute(n, new THREE.BufferAttribute(f, 3)); }
    if (!geo.attributes.normal) geo.computeVertexNormals();
    geo.applyMatrix4(base.clone().multiply(x.matrixWorld));
    c.copy(x.material.color); if (x.material.emissive && x.material.emissiveIntensity) c.add(x.material.emissive.clone().multiplyScalar(0.6));
    const n = geo.attributes.position.count, k = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(k, 3)); parts.push(geo);
  });
  if (image || !parts.length) return null;
  const m = new THREE.Mesh(mergeGeometries(parts), PEINT); m.castShadow = true; m.receiveShadow = true; return m;
}
const PEINT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });

/** Copies d'un modèle posées par quartiers de 26 m (instances) : ce qui est derrière la caméra n'est pas dessiné.
 *  `lieux` = [[x, y, z, tourne, échelle], …]. */
export function semer(modele, lieux) {
  const un = aplatir(modele), out = new THREE.Group(), o = new THREE.Object3D(), m4 = new THREE.Matrix4(), quartiers = new Map();
  modele.updateMatrixWorld(true);
  for (const l of lieux) { const k = `${Math.floor(l[0] / 26)},${Math.floor(l[2] / 26)}`; if (!quartiers.has(k)) quartiers.set(k, []); quartiers.get(k).push(l); }
  const pieces = []; if (un) pieces.push([un.geometry, un.material, new THREE.Matrix4()]); else modele.traverse((x) => { if (x.isMesh) pieces.push([x.geometry, x.material, x.matrixWorld]); });
  for (const groupe of quartiers.values()) for (const [geo, matiere, monde] of pieces) {
    const i = new THREE.InstancedMesh(geo, matiere, groupe.length);
    groupe.forEach(([a, b, c, ry, e], k) => { o.position.set(a, b, c); o.rotation.set(0, ry, 0); o.scale.setScalar(e); o.updateMatrix(); i.setMatrixAt(k, m4.multiplyMatrices(o.matrix, monde)); });
    i.castShadow = true; i.receiveShadow = true; i.computeBoundingSphere(); out.add(i);
  }
  return out;
}

const ronde = new THREE.IcosahedronGeometry(1, 1);
{ // des boules légères mais bien rondes
  const p = ronde.attributes.position, n = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) n.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); ronde.setAttribute('normal', new THREE.BufferAttribute(n, 3));
}
const feuille = (couleur, [x, y, z], t) => { const m = maille(ronde, couleur); m.position.set(x, y, z); if (Array.isArray(t)) m.scale.set(...t); else m.scale.setScalar(t); return m; };
/** Végétation légère, dessinée en code : on en sème des centaines sans fatiguer un téléphone. */
export const PLANTES = {
  arbre: () => groupe(maille(new THREE.CylinderGeometry(0.2, 0.36, 1.9, 7).translate(0, 0.95, 0), '#8a5a33'), feuille('#4f9e3c', [0, 2.7, 0], [1.35, 1.2, 1.35]), feuille('#64b848', [-0.75, 2.3, 0.35], 0.85), feuille('#5cad42', [0.8, 2.45, 0.1], 0.88), feuille('#79cc58', [0.15, 3.5, 0.1], 0.92)),
  cerisier: () => groupe(maille(new THREE.CylinderGeometry(0.17, 0.32, 1.8, 7).translate(0, 0.9, 0), '#7d5340'), feuille('#ff9fc4', [0, 2.6, 0], [1.3, 1.1, 1.3]), feuille('#ffc1d9', [-0.7, 2.2, 0.4], 0.8), feuille('#ff8ab6', [0.75, 2.35, 0], 0.84), feuille('#ffd6e6', [0.1, 3.3, 0], 0.85)),
  palmier: () => { const p = groupe(maille(new THREE.CylinderGeometry(0.15, 0.26, 3.2, 7).translate(0, 1.6, 0), '#b08655')); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, f = feuille(i % 2 ? '#4fb56a' : '#3f9f5c', [Math.cos(a) * 0.95, 3.2 - (i % 2) * 0.12, Math.sin(a) * 0.95], [1.15, 0.1, 0.32]); f.rotation.set(0, -a, 0); f.rotateZ(-0.35); p.add(f); } return p; },
  buisson: () => groupe(feuille('#5cad42', [0, 0.42, 0], [0.75, 0.55, 0.7]), feuille('#73c552', [0.5, 0.34, 0.2], 0.42), feuille('#4f9e3c', [-0.48, 0.32, -0.1], 0.44)),
  rocher: () => groupe(maille(new THREE.DodecahedronGeometry(0.8, 0).scale(1.1, 0.8, 1).translate(0, 0.45, 0), '#a29a8c', { plat: true }), maille(new THREE.DodecahedronGeometry(0.42, 0).translate(0.8, 0.22, 0.3), '#b5ad9e', { plat: true })),
  roche: () => groupe(maille(new THREE.DodecahedronGeometry(0.9, 0).scale(0.9, 1.7, 0.9).translate(0, 1.1, 0), '#8f3f2c', { plat: true }), maille(new THREE.DodecahedronGeometry(0.55, 0).translate(0.85, 0.35, 0.35), '#a9523a', { plat: true })),
  corail: () => { const p = new THREE.Group(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, m = maille(new THREE.CapsuleGeometry(0.11, 0.75 + (i % 3) * 0.3, 2, 6), ['#ff7f8f', '#ffa45c', '#c58bff'][i % 3]); m.position.set(Math.cos(a) * 0.32, 0.5 + (i % 3) * 0.14, Math.sin(a) * 0.32); m.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); p.add(m); } return p; },
};

export const cristal = (couleur, h = 1) => { const m = maille(new THREE.OctahedronGeometry(0.42, 0).scale(1, 1.7, 1), couleur, { lueur: 0.75, plat: true }); m.scale.setScalar(h); return m; };

/** Le dessin blanc d'un élément sur un rond de couleur (panneaux, arches, socles). */
export function symbole(e, taille = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = COULEURS[e]; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke();
  x.translate(16, 16); x.scale(2, 2); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 4.5; x.lineCap = 'round';
  for (const d of { terre: ['M4 38 17 15l8 12 6-9 13 20z'], feu: ['M25 4c3 9 13 13 13 25a14 14 0 0 1-28 0c0-7 4-10 6-15 2 3 3 5 5 6 2-5 3-9 4-16z'], eau: ['M24 4c7 11 14 18 14 26a14 14 0 0 1-28 0C10 22 17 15 24 4z'], air: ['M24 5 28.500 18.500 42 23 28.500 27.500 24 41 19.500 27.500 6 23 19.500 18.500z', 'M39 5l1.600 4.400L45 11l-4.400 1.600L39 17l-1.600-4.400L33 11l4.400-1.600z', 'M9 33l1.300 3.700L14 38l-3.700 1.300L9 43l-1.300-3.700L4 38l3.700-1.300z'], vent: [], harmonie: ['M24 42C8 30 4 22 4 16a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 6-4 14-20 26z'] }[e]) x.fill(new Path2D(d));
  if (e === 'vent') for (const d of ['M4 18h24a6 6 0 1 0-6-6', 'M4 27h34a6 6 0 1 1-6 6', 'M4 36h16a5 5 0 1 1-5 5']) x.stroke(new Path2D(d));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.CircleGeometry(taille, 28), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}

/** L'arche d'un monde, dans la forêt centrale ; la lumière s'allume quand on a gagné son cristal. */
export function arche(e, gagne, corps = null) {
  const pierre = matiere('mur-pierre', '#efe6d4', 0.5), a = corps ? groupe(corps) : groupe(
    ...[-1, 1].flatMap((s) => [forme('cube', pierre, [s * 1.5, 1.3, 0], [0.7, 2.6, 0.7]), forme('cube', pierre, [s * 1.5, 0.2, 0], [1, 0.4, 1])]),
  );
  if (!corps) for (let i = 0; i <= 8; i++) { const t = Math.PI * i / 8; a.add(forme('cube', pierre, [Math.cos(t) * 1.5, 2.6 + Math.sin(t) * 1.5, 0], [0.78, 0.7, 0.74], { r: [0, 0, t] })); }
  const voile = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28), new THREE.MeshBasicMaterial({ color: COULEURS[e], transparent: true, opacity: gagne ? 0.85 : 0.5, side: THREE.DoubleSide }));
  voile.position.y = 2.45; const bas = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), voile.material); bas.position.y = 1.2;
  const s = symbole(e, 0.62); s.position.set(0, corps ? 4.92 : 4.55, corps ? 0.52 : 0.42);
  if (corps) { voile.scale.setScalar(0.92); voile.position.y = 2.75; bas.scale.set(0.96, 1.14, 1); bas.position.y = 1.38; }
  a.add(voile, bas, s);
  a.userData.maj = (t) => { voile.material.opacity = (gagne ? 0.78 : 0.45) + Math.sin(t * 2 + e.length) * 0.1; };
  return a;
}

/** L'Arbre-Livre : un arbre géant habité ; plus il y a de cristaux, plus il s'illumine. */
export function arbreLivre(cristaux, corps = null) {
  const profil = [[3.6, 0], [2.7, 0.8], [2.25, 2.2], [2.05, 4.5], [2.3, 6.6], [3, 8]].map(([x, y]) => new THREE.Vector2(x, y));
  const ecorce = matiere('ecorce', '#d8bf9f', 0.28), tronc = maille(new THREE.LatheGeometry(profil, 28), ecorce);
  const a = corps ? groupe(corps) : groupe(tronc);
  if (!corps) {
  for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2 + 0.35; if (Math.abs(Math.sin(t) - 1) < 0.12) continue; a.add(forme('cone', ecorce, [Math.cos(t) * 3.4, 0.35, Math.sin(t) * 3.4], [0.9, 4, 0.9], { r: [Math.sin(t) * 1.15, 0, -Math.cos(t) * 1.15] })); }
  // la porte ronde, les fenêtres, le toit de feuilles
  a.add(forme('tube', '#5b3417', [0, 1.35, 2.42], [1.12, 0.5, 1.12], { r: [Math.PI / 2, 0, 0] }), forme('tube', '#c98a4b', [0, 1.35, 2.56], [0.94, 0.4, 0.94], { r: [Math.PI / 2, 0, 0] }), forme('boule', '#ffd257', [0.55, 1.3, 2.82], 0.1, { lueur: 0.6 }));
  for (const [x, y, z] of [[-1.35, 3.9, 1.62], [1.3, 4.6, 1.72], [-0.2, 5.9, 2.2], [1.9, 2.7, 1.1], [-1.95, 2.4, 1.0]]) { const f = forme('tube', '#ffe08a', [x, y, z], [0.36, 0.22, 0.36], { lueur: 0.9 }); f.lookAt(x * 9, y, z * 9); f.rotateX(Math.PI / 2); a.add(f); }
  const verts = ['#4f9e3c', '#5cb044', '#6cc24e', '#3f8a35'];
  for (const [i, [x, y, z, e]] of [[0, 11, 0, 5], [-4.4, 9.6, 0.6, 3.6], [4.4, 9.8, 0.4, 3.7], [0.4, 9.4, 4, 3.3], [-0.4, 9.8, -4, 3.7], [-3, 12.6, -1, 3.4], [3, 13, -0.6, 3.4], [0, 14.6, 0, 3.2]].entries()) a.add(forme('boule', verts[i % 4], [x, y, z], [e, e * 0.82, e]));
  }
  const lumieres = new THREE.Group();
  ['terre', 'feu', 'eau', 'vent', 'air'].forEach((e, i) => {
    const t = -Math.PI * 0.5 + (i - 2) * 0.62, c = cristal(cristaux.includes(e) ? COULEURS[e] : '#77806f', cristaux.includes(e) ? 1.5 : 1.05);
    if (!cristaux.includes(e)) c.material = mat('#77806f');
    const d = corps ? 6.6 : 5.6; c.position.set(Math.sin(t + Math.PI / 2) * d, (corps ? 9.2 : 7.7) + Math.cos((i - 2) * 0.6) * 1.1, Math.cos(t + Math.PI / 2) * d); lumieres.add(c);
  });
  a.add(lumieres);
  a.userData.maj = (t) => { lumieres.children.forEach((c, i) => { c.rotation.y = t + i; c.position.y += Math.sin(t * 1.6 + i) * 0.003; }); };
  return a;
}

/** Une colonne de lumière qui monte vers le ciel. */
function rayon(couleur, large, haut) {
  const f = new THREE.Mesh(new THREE.CylinderGeometry(large * 0.75, large, haut, 20, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(couleur) } }, vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'uniform vec3 c; varying float h; void main(){ gl_FragColor = vec4(c, (1.0 - h) * 0.42); }' }));
  f.position.y = haut / 2; f.layers.set(1); return f;
}

/** Le temple d'un monde. `etat` : ferme | ouvert | fini. */
export function temple(monde, style, etat, corps = null) {
  if (corps) { // le temple sculpté, son cristal et sa lumière
    const t = groupe(corps), e = COULEURS[monde], c = cristal(etat === 'fini' ? e : '#ffffff', 2); if (etat !== 'fini') c.material = mat('#aab0bb'); t.add(c);
    if (etat !== 'ferme') t.add(rayon(etat === 'fini' ? e : '#ffe27a', 3.4, 22));
    t.userData.maj = (h) => { c.rotation.y = h * 0.8; c.position.y = 16.4 + Math.sin(h * 1.4) * 0.25; }; return t;
  }
  const teinte = { terre: '#b7a988', feu: '#e2a877', eau: '#7fc6d9', vent: '#d9b878', air: '#f4ead2' }[monde], e = COULEURS[monde], tex = monde === 'vent' ? 'bois-planches' : monde === 'eau' || monde === 'air' ? 'mur-marbre' : 'mur-pierre', p = matiere(tex, teinte, 0.34), q = matiere(tex, new THREE.Color(teinte).multiplyScalar(0.8).getStyle(), 0.34);
  const t = groupe(forme('tube', q, [0, 0.25, 0], [6.2, 0.5, 6.2]), forme('tube', p, [0, 0.7, 0], [5.4, 0.5, 5.4]), forme('tube', q, [0, 2.9, -0.6], [3.3, 4, 3.3]));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; t.add(forme('tube', p, [Math.cos(a) * 4.4, 2.9, Math.sin(a) * 4.4], [0.42, 4, 0.42]), forme('cube', q, [Math.cos(a) * 4.4, 0.98, Math.sin(a) * 4.4], [1.1, 0.3, 1.1])); }
  t.add(forme('tube', p, [0, 5.1, 0], [5.3, 0.6, 5.3]));
  const dome = maille(new THREE.SphereGeometry(4.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), e); dome.position.y = 5.35; dome.scale.y = 0.85; t.add(dome);
  const c = cristal(etat === 'fini' ? e : '#ffffff', 2); c.position.y = 10.2; if (etat !== 'fini') c.material = mat('#aab0bb'); t.add(c);
  // la porte, au sud
  t.add(forme('cube', q, [0, 2.4, 2.75], [2.9, 3.2, 0.5]), forme('cube', etat === 'ferme' ? '#5a5f6b' : '#ffe6a3', [0, 2.25, 3.02], [2, 2.7, 0.14], { lueur: etat === 'ferme' ? 0 : 0.8 }));
  const s = symbole(monde, 0.7); s.position.set(0, 4.35, 3.1); t.add(s);
  for (const [i, y] of [[0, 0.12], [1, 0.36], [2, 0.6]]) t.add(forme('cube', i % 2 ? p : q, [0, y, 6.4 - i * 0.6], [3.4, 0.26, 1.2]));
  t.userData.maj = (h) => { c.rotation.y = h * 0.8; c.position.y = 10.2 + Math.sin(h * 1.4) * 0.2; };
  return t;
}

/** Une pierre-leçon. `metal` : null (à faire), bronze, argent, or ; `guide` : la prochaine conseillée. */
export function pierre(metal, guide, couleur, taillee = null) {
  const teinte = { bronze: '#c98547', argent: '#d3dbe6', or: '#ffc93d' }[metal] || '#9a9fa8';
  const corps = maille(new THREE.CapsuleGeometry(0.62, 0.95, 5, 14).scale(1, 1, 0.55), teinte, metal ? { lueur: metal === 'or' ? 0.35 : 0.15 } : {}); corps.position.y = 1;
  const p = taillee ? groupe(taillee) : groupe(corps, forme('tube', '#7d7a72', [0, 0.1, 0], [0.95, 0.24, 0.7]));
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  x.fillStyle = metal ? '#fff' : couleur; x.beginPath(); x.arc(48, 48, 46, 0, 7); x.fill(); x.fillStyle = metal ? '#23324a' : '#fff';
  if (metal) { x.font = '700 60px sans-serif'; x.textAlign = 'center'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 34; x.lineTo(48 + Math.cos(a) * r, 50 + Math.sin(a) * r); } x.fill(); } else { x.fillRect(20, 28, 26, 38); x.fillRect(50, 28, 26, 38); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); d.position.set(0, taillee ? 1.36 : 1.15, taillee ? 0.47 : 0.36); if (taillee) d.scale.setScalar(1.05); p.add(d);
  if (taillee && metal) taillee.traverse((m) => { if (m.isMesh) m.material = dorer(m.material, metal, teinte); });
  if (guide) {
    const f = rayon('#ffe27a', 1, 9);
    p.add(f);
  }
  return p;
}

/** La porte d'un jeu 3D : une petite arche avec une manette. */
export function porteJeu(couleur) {
  const p = groupe(...[-1, 1].map((s) => forme('tube', '#fffaf0', [s * 0.95, 1, 0], [0.2, 2, 0.2])));
  const arc = maille(new THREE.TorusGeometry(0.95, 0.2, 10, 20, Math.PI), couleur); arc.position.y = 2; p.add(arc);
  const v = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.1), new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); v.position.y = 1.05; p.add(v);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(10, 38, 108, 58, 28); x.fill(); x.fillStyle = couleur; x.fillRect(26, 62, 26, 9); x.fillRect(34.500, 53.500, 9, 26); x.beginPath(); x.arc(86, 58, 6, 0, 7); x.arc(98, 72, 6, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const e = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: t, transparent: true })); e.position.set(0, 1.35, 0.05); p.add(e);
  p.userData.maj = (h) => { v.material.opacity = 0.5 + Math.sin(h * 2.4) * 0.12; e.position.y = 1.35 + Math.sin(h * 2) * 0.06; };
  return p;
}

/** L'établi où l'on construit son île : une table, un plan et un pot de peinture. */
export function etabli() {
  const bois = matiere('bois-planches', '#c98f57', 0.6), p = groupe(forme('cube', bois, [0, 0.95, 0], [1.9, 0.14, 1.1]), ...[[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].map(([x, z]) => forme('cube', bois, [x, 0.45, z], [0.13, 0.9, 0.13])), forme('cube', '#dcefff', [-0.2, 1.04, 0.05], [1, 0.03, 0.72]), forme('tube', '#d5271f', [0.65, 1.17, -0.2], [0.17, 0.3, 0.17]), forme('cone', '#ffc53d', [0, 2.5, 0], [0.35, 0.6, 0.35], { r: [Math.PI, 0, 0], lueur: 0.6 }));
  const f = p.children.at(-1); p.userData.maj = (h) => { f.position.y = 2.5 + Math.sin(h * 3) * 0.12; f.rotation.y = h * 2; }; return p;
}

/** Repeint les couleurs vives d'un modèle (le blanc des yeux et le noir restent). */
export function repeindre(objet, teinte) {
  objet.traverse((m) => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.onBeforeCompile = (s) => { s.uniforms.uT = { value: new THREE.Color(teinte) }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uT;').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 q = diffuseColor.rgb; float a = max(q.r, max(q.g, q.b)), b = min(q.r, min(q.g, q.b)), k = smoothstep(.12, .3, (a - b) / max(a, .001)) * smoothstep(.01, .04, a); diffuseColor.rgb = mix(q, uT * clamp(.35 + a * 1.5, 0., 1.35), k); }'); }; m.material.customProgramCacheKey = () => 'repeint'; });
  return objet;
}
/** Ce qui rend chaque chef reconnaissable : pierres, flammes, vagues, hélice, étoiles, et tous les éléments pour le Grand Brumeux. */
export function parure(monde, h) {
  const p = new THREE.Group(), autour = (n, f) => { for (let i = 0; i < n; i++) p.add(f(i / n * Math.PI * 2, i)); }, y = h * 0.98, R = h * 0.36;
  if (monde === 'terre') autour(6, (a) => forme('caillou', matiere('sol-roche', '#c9b08a', 0.6), [Math.cos(a) * R * 0.75, y, Math.sin(a) * R * 0.75], [0.26, 0.55, 0.26]));
  if (monde === 'feu') autour(9, (a, i) => forme('cone', i % 2 ? '#ffd23d' : '#ff7a1f', [Math.cos(a) * R * 0.7, y + 0.25, Math.sin(a) * R * 0.7], [0.24, 1 + (i % 3) * 0.25, 0.24], { lueur: 1.3 }));
  if (monde === 'eau') { for (const [k, r] of [[0.35, 1.25], [0.6, 1.5]]) { const t = maille(new THREE.TorusGeometry(h * 0.46 * r * 0.8, 0.13, 8, 40), '#8fe0ff', { lueur: 0.35 }); t.rotation.x = Math.PI / 2 + 0.2; t.position.y = h * k; p.add(t); } }
  if (monde === 'vent') { const x = new THREE.Group(); x.position.y = y + 0.35; p.add(forme('tube', '#8a5a2b', [0, y + 0.1, 0], [0.07, 0.7, 0.07]), x); for (let i = 0; i < 4; i++) { const b = forme('cube', ['#e0564a', '#ffc53d', '#3aa7a0', '#5b8def'][i], [Math.cos(i * Math.PI / 2) * 0.75, 0, Math.sin(i * Math.PI / 2) * 0.75], [1.2, 0.07, 0.34]); b.rotation.y = -i * Math.PI / 2; b.rotation.x = 0.35; x.add(b); } p.userData.helice = x; }
  if (monde === 'air' || monde === 'harmonie') autour(monde === 'air' ? 7 : 5, (a, i) => { const e = ['terre', 'feu', 'eau', 'vent', 'air'][i % 5]; return forme('caillou', monde === 'air' ? '#ffe89a' : COULEURS[e], [Math.cos(a) * h * 0.62, h * (0.45 + (i % 2) * 0.2), Math.sin(a) * h * 0.62], monde === 'air' ? 0.17 : 0.34, { lueur: 1 }); });
  p.userData.maj = (t) => { if (p.userData.helice) p.userData.helice.rotation.y = t * 9; else p.rotation.y = t * (monde === 'feu' ? 1.6 : monde === 'terre' ? 0.4 : 1.1); if (monde === 'feu') p.children.forEach((c, i) => { c.scale.y = 1 + Math.sin(t * 11 + i * 1.7) * 0.28; }); };
  return p;
}

/** Un panneau en bois avec l'affiche d'un jeu de l'enfant. */
export function panneau(affiche) {
  const bois = matiere('bois-planches', '#c98f57', 0.6), p = groupe(...[-1.45, 1.45].map((x) => forme('tube', bois, [x, 1.7, 0], [0.16, 3.4, 0.16])), forme('cube', bois, [0, 2.35, 0], [3.1, 2.75, 0.2]), forme('cone', '#d5271f', [0, 4.1, 0], [2.3, 0.8, 0.9]));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.35), new THREE.MeshStandardMaterial({ map: affiche, color: affiche ? '#ffffff' : '#7754bc', roughness: 0.8 })); f.position.set(0, 2.35, 0.115); p.add(f); return p;
}

/** Un Brumeux : une petite brume au regard doux, qui a oublié quelque chose. */
export function brumeux() {
  const m = new THREE.MeshStandardMaterial({ color: '#cdd6ec', transparent: true, opacity: 0.86, roughness: 1, emissive: '#8fa0c8', emissiveIntensity: 0.18 });
  const b = new THREE.Group();
  for (const [x, y, z, r] of [[0, 1.05, 0, 0.62], [-0.52, 0.86, 0, 0.44], [0.54, 0.88, 0, 0.46], [-0.24, 1.46, -0.05, 0.42], [0.3, 1.4, 0, 0.4], [0, 0.72, 0.1, 0.46]]) { const s = new THREE.Mesh(g.boule, m); s.position.set(x, y, z); s.scale.setScalar(r); b.add(s); }
  for (const s of [-1, 1]) b.add(forme('boule', '#23324a', [s * 0.2, 1.14, 0.58], [0.085, 0.12, 0.05]), forme('boule', '#ffffff', [s * 0.2 + 0.03, 1.18, 0.63], 0.03, { lueur: 0.5 }));
  const sourire = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 12, Math.PI), mat('#23324a')); sourire.rotation.z = Math.PI; sourire.position.set(0, 0.98, 0.62); b.add(sourire);
  b.userData.matiere = m;
  return b;
}

// ---------------------------------------------------------------- objets en papier et énigmes

const papier = (pts, faces, couleurs) => {
  const v = [], c = [], k = new THREE.Color();
  faces.forEach((f, i) => { k.set(couleurs[i % couleurs.length]); for (const j of f) { v.push(...pts[j]); c.push(k.r, k.g, k.b); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, flatShading: true })); m.castShadow = true; return m;
};
/** Le véhicule en papier d'un monde (l'avant vers +z). */
export const VEHICULES = {
  eau: () => papier([[0, 0, 2.2], [0, 0, -2.2], [-0.95, 0.95, 0], [0.95, 0.95, 0], [0, 1.15, 2.9], [0, 1.15, -2.9], [0, 2.5, 0], [0, 0.4, 1.5], [0, 0.4, -1.5]], [[0, 4, 2], [0, 2, 1], [1, 2, 5], [0, 3, 4], [0, 1, 3], [1, 5, 3], [7, 6, 8]], ['#ffffff', '#2f7fd6', '#ffffff', '#f4f8ff', '#2a72c2', '#f4f8ff', '#e8f1ff']),
  vent: () => papier([[0, 0.3, 2.6], [-2.1, 0.7, -1.9], [-0.18, 0.5, -1.9], [0, -0.35, -1.9], [0.18, 0.5, -1.9], [2.1, 0.7, -1.9]], [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], ['#ffffff', '#ffb35c', '#ff9d3a', '#f3f7ff']),
  air: () => { const f = groupe(forme('tube', '#ffffff', [0, 1.5, 0], [0.62, 2.2, 0.62]), forme('cone', '#e0483a', [0, 3.15, 0], [0.7, 1.15, 0.7]), forme('tube', '#4aa3e8', [0, 1.9, 0.52], [0.26, 0.3, 0.26], { r: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; f.add(forme('cube', '#e0483a', [Math.cos(a) * 0.8, 0.65, Math.sin(a) * 0.8], [0.8, 1, 0.12], { r: [0, -a, 0] })); } return f; },
};

/** Ce qu'il faut réveiller pour l'énigme de chaque monde (trois fois), et le pas du passage qui apparaît. */
export const ENIGMES = {
  terre: { consigne: 'Fais pousser les 3 graines', action: 'Faire pousser', fini: 'Un pont de racines a poussé !', objet: () => { const p = groupe(forme('tube', '#8a5a33', [0, 0.14, 0], [0.62, 0.28, 0.62])), k = groupe(forme('tube', '#5fae42', [0, 0.35, 0], [0.07, 0.6, 0.07]), forme('boule', '#7ed35a', [-0.2, 0.72, 0], [0.26, 0.1, 0.16]), forme('boule', '#7ed35a', [0.2, 0.78, 0], [0.26, 0.1, 0.16])); k.position.y = 0.2; p.add(k); p.userData.eveil = (x) => { k.scale.setScalar(1 + x * 2.6); }; return p; },
    pas: () => groupe(forme('tube', '#8a5a33', [0, -0.14, 0], [1.25, 0.28, 1.25]), forme('boule', '#6cc24e', [0.7, 0.02, 0.5], [0.4, 0.14, 0.4])) },
  feu: { consigne: 'Allume les 3 lanternes', action: 'Allumer', fini: 'Le pont de cuivre se lève !', objet: () => { const l = forme('boule', '#6b5a50', [0, 1.75, 0], 0.34), p = groupe(forme('tube', '#4c3a35', [0, 0.8, 0], [0.1, 1.6, 0.1]), forme('cone', '#8f4a2c', [0, 2.2, 0], [0.5, 0.4, 0.5]), l); p.userData.eveil = (x) => { l.material = mat(x > 0.3 ? '#ffb02e' : '#6b5a50', { lueur: x > 0.3 ? 1.3 : 0 }); l.scale.setScalar(0.34 + x * 0.14); }; return p; },
    pas: () => groupe(forme('cube', '#c9783f', [0, -0.12, 0], [2.4, 0.24, 1.7]), forme('cube', '#8f4a2c', [0, 0.02, 0], [2.4, 0.06, 0.2])) },
  eau: { consigne: 'Remplis les 3 coquillages', action: 'Remplir', fini: 'Les nénuphars montent !', objet: () => { const e = forme('boule', '#3ec3e6', [0, 0.34, 0], [0.62, 0.02, 0.62], { lueur: 0.25 }), c = maille(new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), '#ffb9c9'); c.material = new THREE.MeshStandardMaterial({ color: '#ffb9c9', side: THREE.DoubleSide, roughness: 0.6 }); c.position.y = 0.85; const p = groupe(c, e); p.userData.eveil = (x) => { e.scale.y = 0.02 + x * 0.36; e.position.y = 0.34 + x * 0.22; }; return p; },
    pas: () => { const f = maille(new THREE.CylinderGeometry(1.35, 1.15, 0.2, 22, 1, false, 0.25, Math.PI * 2 - 0.5), '#58b866'); f.position.y = -0.1; return groupe(f, forme('boule', '#ff9fc4', [0.62, 0.1, 0.45], [0.26, 0.2, 0.26])); } },
  vent: { consigne: 'Réveille les 3 moulins', action: 'Souffler', fini: 'Le pont de cerfs-volants se tend !', objet: () => { const a = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = forme('cube', ['#e0564a', '#ffc53d', '#3aa7a0', '#5b8def'][i], [Math.cos(i * Math.PI / 2) * 0.75, Math.sin(i * Math.PI / 2) * 0.75, 0], [1.3, 0.42, 0.06], { r: [0.25, 0, i * Math.PI / 2] }); a.add(b); } a.position.set(0, 2.35, 0.62); const p = groupe(forme('cone', '#f7ead0', [0, 1.35, 0], [0.95, 2.9, 0.95]), a); let v = 0; p.userData.eveil = (x) => { v = x; }; p.userData.maj = (t, dt) => { a.rotation.z -= dt * (0.15 + v * 4); }; return p; },
    pas: () => groupe(forme('cube', '#ffffff', [0, -0.08, 0], [1.9, 0.12, 1.9], { r: [0, Math.PI / 4, 0] }), forme('cube', '#3aa7a0', [0, -0.01, 0], [1.2, 0.06, 1.2], { r: [0, Math.PI / 4, 0] })) },
  air: { consigne: 'Fais sonner les 3 étoiles', action: 'Faire sonner', fini: 'Un pont de nuages apparaît !', objet: () => { const e = cristal('#ffe28a', 1); e.position.y = 1.7; e.material = mat('#b9b3d6'); const p = groupe(forme('tube', '#f4ead2', [0, 0.35, 0], [0.55, 0.7, 0.55]), e); p.userData.eveil = (x) => { e.material = mat(x > 0.3 ? '#ffd84a' : '#b9b3d6', { lueur: x > 0.3 ? 0.9 : 0 }); e.scale.setScalar(1 + x * 0.5); }; p.userData.maj = (t) => { e.rotation.y = t; }; return p; },
    pas: () => groupe(...[[0, -0.2, 0, 1.05], [-0.75, -0.24, 0.2, 0.7], [0.75, -0.24, -0.1, 0.75], [0.1, -0.24, 0.7, 0.65]].map(([x, y, z, r]) => forme('boule', '#ffffff', [x, y, z], [r, r * 0.35, r], { lueur: 0.15 }))) },
};

/** Plusieurs formes en une seule (position et normale seulement). */
export const fusionner = (l) => mergeGeometries(l.map((x) => { const y = x.index ? x.toNonIndexed() : x; for (const n of Object.keys(y.attributes)) if (n !== 'position' && n !== 'normal') y.deleteAttribute(n); return y; }));

const dores = new Map();
/** La même pierre, mais en bronze, en argent ou en or. */
function dorer(m, metal, teinte) { if (!dores.has(metal)) { const d = m.clone(); d.color.set(teinte).multiplyScalar(metal === 'argent' ? 1.7 : 2); d.metalness = 0.35; d.roughness = 0.42; d.emissive.set(teinte); d.emissiveIntensity = metal === 'or' ? 0.22 : 0.08; dores.set(metal, d); } return dores.get(metal); }
