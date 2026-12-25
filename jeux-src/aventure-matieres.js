// Le rendu réaliste de l'aventure : sols peints avec de vraies textures (herbe, terre battue, roche), pierre et écorce,
// feuillages en vraies feuilles qui bougent au vent, ciels panoramiques, eau transparente avec son écume.
// Textures : assets/jeux/aventure/mat/<nom>.webp (images créées pour le jeu). Si l'une manque, sa couleur la remplace.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { graine } from './aventure-plan.js';

const chargeur = new THREE.TextureLoader(), T = new Map();
/** Le vent, partagé par toutes les feuilles : avancer `vent.value` à chaque image. */
export const vent = { value: 0 };
export async function texture(nom) {
  if (!T.has(nom)) T.set(nom, chargeur.loadAsync(`/aventure/mat/${nom}.webp`).then((t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = nom.startsWith('sol-') || nom.startsWith('mur-') || nom === 'ecorce' || nom === 'bois-planches' ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 2; return t;
  }).catch((e) => { console.warn('texture', nom, e); const b = new THREE.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1); b.colorSpace = THREE.SRGBColorSpace; b.needsUpdate = true; return b; }));
  return T.get(nom);
}

/** Les matières du sol de chaque monde : [herbe, chemin, roche, rivage], et une teinte pour chacune. */
export const SOLS = {
  arbre: [['sol-herbe', '#ffffff'], ['sol-chemin', '#ffffff'], ['sol-roche', '#ffffff'], ['sol-sable', '#ffffff']],
  terre: [['sol-herbe', '#ffffff'], ['sol-chemin', '#ffffff'], ['sol-roche', '#ffffff'], ['sol-sable', '#ffffff']],
  feu: [['sol-rouge', '#ffffff'], ['sol-chemin', '#ffd2a8'], ['sol-roche', '#c9806a'], ['sol-rouge', '#8d5a50']],
  eau: [['sol-herbe', '#e6ffe8'], ['sol-sable', '#ffffff'], ['sol-roche', '#dbeaf0'], ['sol-sable', '#ffffff']],
  vent: [['sol-herbe-or', '#ffffff'], ['sol-chemin', '#fff0d2'], ['sol-roche', '#ffe6c4'], ['sol-roche', '#ffe6c4']],
  air: [['sol-herbe', '#f1fff6'], ['mur-marbre', '#ffffff'], ['sol-roche', '#d9cdf2'], ['sol-roche', '#d9cdf2']],
  harmonie: [['sol-herbe', '#fffbe0'], ['mur-marbre', '#fff3dc'], ['sol-roche', '#ffffff'], ['sol-roche', '#ffffff']],
};

const AU_MONDE = `
  vec4 pMonde = vec4(transformed, 1.0); vec3 nMonde = objectNormal;
  #ifdef USE_INSTANCING
    pMonde = instanceMatrix * pMonde; nMonde = mat3(instanceMatrix) * nMonde;
  #endif
  vMonde = (modelMatrix * pMonde).xyz; vNormale = normalize(mat3(modelMatrix) * nMonde);`;
const TRIPLAN = `
  vec3 triplan(sampler2D t, vec3 p, vec3 n, float e){ vec3 b = pow(abs(n), vec3(4.0)); b /= b.x + b.y + b.z; return texture2D(t, p.zy * e).rgb * b.x + texture2D(t, p.xz * e).rgb * b.y + texture2D(t, p.xy * e).rgb * b.z; }`;

/** La matière du terrain : quatre textures mélangées selon l'attribut `poids` (chemin, roche, rivage). */
export async function matiereSol(monde) {
  const S = SOLS[monde], tex = await Promise.all(S.map(([n]) => texture(n)));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, envMapIntensity: 0.55 });
  m.onBeforeCompile = (s) => {
    S.forEach(([, c], i) => { s.uniforms[`t${i}`] = { value: tex[i] }; s.uniforms[`c${i}`] = { value: new THREE.Color(c) }; });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 poids; varying vec3 vPoids; varying vec3 vMonde; varying vec3 vNormale;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vPoids = poids; ${AU_MONDE}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D t0, t1, t2, t3; uniform vec3 c0, c1, c2, c3; varying vec3 vPoids; varying vec3 vMonde; varying vec3 vNormale; ${TRIPLAN}
      vec3 deux(sampler2D t, vec2 p){ return mix(texture2D(t, p * 0.29).rgb, texture2D(t, p.yx * 0.083 + 0.3).rgb, 0.4); }`)
      .replace('#include <color_fragment>', `
        vec3 k = deux(t0, vMonde.xz) * c0; vec3 g = deux(t1, vMonde.xz * 1.9);
        // le bord du chemin suit les cailloux et les brins, il n'est jamais flou
        float bord = dot(g, vec3(0.33)) - dot(k, vec3(0.33));
        k = mix(k, g * c1, smoothstep(0.38, 0.62, vPoids.x + bord * 0.5));
        // le rivage et la roche ne sont lus que là où il y en a : le sol couvre la moitié de l'écran
        vec3 px = dFdx(vMonde), py = dFdy(vMonde);
        if (vPoids.z > 0.3) k = mix(k, textureGrad(t3, vMonde.xz * 0.2, px.xz * 0.2, py.xz * 0.2).rgb * c3, smoothstep(0.3, 0.7, vPoids.z));
        if (vPoids.y > 0.25) { vec3 b = pow(abs(vNormale), vec3(4.0)), p = vMonde * 0.17, x = px * 0.17, y = py * 0.17; b /= b.x + b.y + b.z;
          k = mix(k, (textureGrad(t2, p.zy, x.zy, y.zy).rgb * b.x + textureGrad(t2, p.xz, x.xz, y.xz).rgb * b.y + textureGrad(t2, p.xy, x.xy, y.xy).rgb * b.z) * c2, smoothstep(0.25, 0.7, vPoids.y)); }
        diffuseColor.rgb = pow(k, vec3(0.86)) * vColor.rgb;`);
  };
  m.customProgramCacheKey = () => 'sol';
  return m;
}

const pierres = new Map();
/** Une matière texturée posée dans l'espace (pierre, écorce, bois) : aucune couture, à toute taille. */
export function matiere(nom, couleur = '#ffffff', echelle = 0.35, { plat = false, lueur = 0, peint = false } = {}) {
  const k = [nom, couleur, echelle, plat, lueur, peint].join('|');
  if (pierres.has(k)) return pierres.get(k);
  const u = { t: { value: null } }, m = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.88, flatShading: plat, vertexColors: peint, emissive: lueur ? couleur : '#000000', emissiveIntensity: lueur, envMapIntensity: 0.6 });
  const blanc = new THREE.DataTexture(new Uint8Array([210, 210, 210, 255]), 1, 1); blanc.needsUpdate = true; u.t.value = blanc; void texture(nom).then((t) => { u.t.value = t; });
  m.onBeforeCompile = (s) => {
    s.uniforms.tMat = u.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde; varying vec3 vNormale;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${AU_MONDE}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tMat; varying vec3 vMonde; varying vec3 vNormale; ${TRIPLAN}`).replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb *= triplan(tMat, vMonde, vNormale, ${echelle.toFixed(3)}) * 1.35;`);
  };
  m.customProgramCacheKey = () => `mat${echelle}${peint}`;
  pierres.set(k, m);
  return m;
}

const feuilles = new Map();
/** Une matière de feuilles découpées : `souplesse` = combien elles bougent au vent. */
export async function matiereFeuille(nom, souplesse = 0.06, couleur = '#ffffff') {
  const k = `${nom}|${souplesse}|${couleur}`;
  if (feuilles.has(k)) return feuilles.get(k);
  const m = new THREE.MeshStandardMaterial({ map: await texture(nom), color: couleur, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.92, envMapIntensity: 0.5 });
  m.onBeforeCompile = (s) => {
    s.uniforms.vent = vent;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float vent; attribute float balance;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 o = vec3(0.0);
        #ifdef USE_INSTANCING
          o = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
        #endif
        float v = sin(vent * 1.6 + o.x * 0.35 + o.z * 0.27 + position.y * 0.6) + 0.5 * sin(vent * 3.7 + position.x * 2.1 + o.x);
        transformed.x += v * balance * ${souplesse.toFixed(3)}; transformed.z += v * balance * ${(souplesse * 0.6).toFixed(3)}; }`);
    // les deux faces d'une feuille reçoivent la même lumière : un feuillage doux, sans taches sombres
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => `feuille${souplesse}`;
  feuilles.set(k, m);
  return m;
}

/** Un carton de feuilles : centre, taille, orientation ; `coeur` = le centre du feuillage (la lumière l'arrondit). */
function carton([x, y, z], l, h, r, coeur, { pied = false, balance = 1 } = {}) {
  const g = new THREE.PlaneGeometry(l, h, 1, pied ? 2 : 1); if (pied) g.translate(0, h / 2, 0);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r, 'YXZ')).setPosition(x, y, z));
  const p = g.attributes.position, n = new Float32Array(p.count * 3), b = new Float32Array(p.count), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { if (coeur) v.set(p.getX(i) - coeur[0], (p.getY(i) - coeur[1]) * 1.1 + 0.35, p.getZ(i) - coeur[2]).normalize(); else v.set(0, 1, 0); n.set([v.x, v.y, v.z], i * 3); b[i] = pied ? g.attributes.uv.getY(i) * balance : balance; }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('balance', new THREE.BufferAttribute(b, 1));
  return g;
}
const troncGeo = (r1, r2, h, penche = 0) => { const g = new THREE.CylinderGeometry(r1, r2, h, 9, 4).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / h; p.setX(i, p.getX(i) + penche * k * k); if (k < 0.12) { p.setX(i, p.getX(i) * 1.35); p.setZ(i, p.getZ(i) * 1.35); } } g.computeVertexNormals(); return g; };
const m2 = (geo, matiere) => { const m = new THREE.Mesh(geo, matiere); m.castShadow = true; m.receiveShadow = true; return m; };

/** Les plantes réalistes : quelques dizaines de triangles chacune, semées par centaines. */
export const PLANTES = {
  async arbre(nom = 'feuillage-vert', cle = 1) {
    const r = graine(cle), g = new THREE.Group(), cartes = [];
    g.add(m2(troncGeo(0.16, 0.3, 2.7, 0.12), matiere('ecorce', '#c9b59c', 0.55)));
    for (const [x, y, z, t, n] of [[0, 3, 0, 2.5, 9], [-0.95, 2.55, 0.35, 1.9, 5], [1, 2.7, -0.1, 1.95, 5], [0.15, 2.6, 0.95, 1.8, 4], [-0.1, 2.75, -0.95, 1.8, 4], [0.1, 3.9, 0, 1.9, 5]]) for (let i = 0; i < n; i++) cartes.push(carton([x + (r() - 0.5) * 0.75, y + (r() - 0.5) * 0.6, z + (r() - 0.5) * 0.75], t * (0.8 + r() * 0.35), t * (0.8 + r() * 0.3), [(r() - 0.5) * 1.1, r() * Math.PI, (r() - 0.5) * 0.8], [0, 2.6, 0]));
    g.add(m2(mergeGeometries(cartes), await matiereFeuille(nom))); return g;
  },
  cerisier() { return PLANTES.arbre('feuillage-rose', 7); },
  async sapin() {
    const g = new THREE.Group(), cartes = [], H = 5.4;
    g.add(m2(troncGeo(0.07, 0.24, H * 0.95), matiere('ecorce', '#a08a76', 0.6)));
    for (let e = 0; e < 8; e++) { const y = 0.75 + e * 0.6, l = 1.9 * (1 - e / 8.6), n = 7 - Math.floor(e / 3); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + e * 0.7, c = carton([0, 0, 0], l * 1.15, l * 1.25, [0, 0, 0], null, { pied: true, balance: 0.7 }); c.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.95, a, 0, 'YXZ')).setPosition(0, y, 0)); const q = c.attributes.normal, p = c.attributes.position; for (let j = 0; j < q.count; j++) { const v = new THREE.Vector3(p.getX(j), 0.75, p.getZ(j)).normalize(); q.setXYZ(j, v.x, v.y, v.z); } cartes.push(c); } }
    cartes.push(carton([0, H - 0.75, 0], 0.7, 1.1, [0, 0, 0], null, { pied: true }), carton([0, H - 0.75, 0], 0.7, 1.1, [0, Math.PI / 2, 0], null, { pied: true }));
    g.add(m2(mergeGeometries(cartes), await matiereFeuille('feuillage-sapin', 0.05))); return g;
  },
  async palmier() {
    const g = new THREE.Group(), cartes = [], pen = 0.7, H = 4;
    g.add(m2(troncGeo(0.13, 0.22, H, pen), matiere('ecorce', '#dcc6a4', 0.9)));
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, c = new THREE.PlaneGeometry(0.95, 2.6, 1, 4).translate(0, 1.3, 0), p = c.attributes.position; for (let j = 0; j < p.count; j++) { const k = p.getY(j) / 2.6; p.setXYZ(j, p.getX(j), Math.sin(k * 2.2 + 0.55) * 1.05 - 0.55 - k * (i % 2) * 0.35, k * 2.35); } c.rotateY(a).translate(pen, H, 0); const n = new Float32Array(p.count * 3), b = new Float32Array(p.count); for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3((p.getX(j) - pen) * 0.4, 1, p.getZ(j) * 0.4).normalize(); n.set([v.x, v.y, v.z], j * 3); b[j] = c.attributes.uv.getY(j) * 2.2; } c.setAttribute('normal', new THREE.BufferAttribute(n, 3)); c.setAttribute('balance', new THREE.BufferAttribute(b, 1)); cartes.push(c); }
    g.add(m2(mergeGeometries(cartes), await matiereFeuille('palme', 0.07))); return g;
  },
  async buisson(nom = 'feuillage-vert') { const r = graine(19), c = []; for (let i = 0; i < 8; i++) c.push(carton([(r() - 0.5) * 0.9, 0.42 + r() * 0.22, (r() - 0.5) * 0.9], 1.25, 1.05, [(r() - 0.5) * 0.5, r() * Math.PI, 0], [0, 0.1, 0])); const g = new THREE.Group(); g.add(m2(mergeGeometries(c), await matiereFeuille(nom, 0.03))); return g; },
  async fougere() { const c = []; for (let i = 0; i < 3; i++) c.push(carton([0, -0.06, 0], 1.5, 1.15, [0, i * Math.PI / 3, 0], null, { pied: true })); const g = new THREE.Group(); g.add(m2(mergeGeometries(c), await matiereFeuille('fougere', 0.06))); return g; },
  rocher(couleur = '#ffffff', haut = 0.8) {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, h = (x, y, z) => Math.sin(x * 3.1 + y * 1.7) * 0.13 + Math.sin(z * 4.3 - x * 2.2) * 0.1 + Math.sin(y * 5.1 + z * 2.7) * 0.07;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + h(x, y, z); p.setXYZ(i, x * k * 1.15, (Math.max(-0.35, y) * k + 0.3) * haut, z * k); }
    g.computeVertexNormals(); const o = new THREE.Group(); o.add(m2(g, matiere('sol-roche', couleur, 0.4, { plat: false }))); return o;
  },
};
PLANTES.roche = () => PLANTES.rocher('#d98a6c', 1.9);

/** La matière d'un arbre fait avec Blender : la même, plus le vent (attribut `_vent` : 0 au tronc, 1 au bout des branches). */
export function auVent(m, souplesse = 0.11) {
  m.shadowSide = THREE.DoubleSide; m.envMapIntensity = 0.5;
  m.onBeforeCompile = (s) => {
    s.uniforms.vent = vent;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float vent; attribute float _vent;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec3 o = instanceMatrix[3].xyz; float v = sin(vent * 1.6 + o.x * 0.35 + o.z * 0.27 + position.y * 0.6) + 0.5 * sin(vent * 3.7 + position.x * 2.1 + o.x); transformed.x += v * _vent * ${souplesse.toFixed(3)}; transformed.z += v * _vent * ${(souplesse * 0.6).toFixed(3)}; }
      #endif`);
  };
  m.customProgramCacheKey = () => `arbre${souplesse}`; return m;
}

/** Une herbe haute et des fleurs, en petits cartons croisés semés par quartiers (instances). */
export async function prairie(plan, combien, noms) {
  const groupe = new THREE.Group(), r = graine(43), o = new THREE.Object3D(), c = new THREE.Color();
  for (const [nom, part, l, h] of noms) {
    const geo = mergeGeometries([carton([0, -0.04, 0], l, h, [0, 0, 0], null, { pied: true }), carton([0, -0.04, 0], l, h, [0, Math.PI / 2, 0], null, { pied: true })]), mat = await matiereFeuille(nom, 0.07), q = new Map();
    for (let i = 0; i < combien * part; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * plan.rayon, x = Math.cos(a) * d, z = Math.sin(a) * d, y = plan.hauteur(x, z), ch = plan.auChemin(x, z);
      if (y < plan.mer + 0.9 || ch < 2.1 || Math.abs(plan.hauteur(x + 0.6, z) - y) > 0.4) continue;
      const k = `${Math.floor(x / 22)},${Math.floor(z / 22)}`; if (!q.has(k)) q.set(k, []); q.get(k).push([x, y, z, r() * 3.1, (ch < 4 ? 0.65 : 0.9) + r() * 0.6, 0.78 + r() * 0.34]);
    }
    for (const lieux of q.values()) { const m = new THREE.InstancedMesh(geo, mat, lieux.length); lieux.forEach(([x, y, z, ry, e, t], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(t)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.userData.pres = 34; groupe.add(m); }
  }
  return groupe;
}

/** Une touffe seule de chaque sorte [nom, largeur, hauteur], à semer par copies (le Grand Monde). */
export async function touffes(noms) {
  return Promise.all(noms.map(async ([nom, l, h]) => { const geo = mergeGeometries([carton([0, -0.04, 0], l, h, [0, 0, 0], null, { pied: true }), carton([0, -0.04, 0], l, h, [0, Math.PI / 2, 0], null, { pied: true })]), g = new THREE.Group(); g.add(new THREE.Mesh(geo, await matiereFeuille(nom, 0.07))); return g; }));
}

/** Le ciel : un panorama peint tout autour, l'horizon à la bonne hauteur. */
/** La nuit, le soir et la pluie (de 0 à 1) : le ciel et la mer du Grand Monde les suivent (grand-ciel.js). */
export const nuit = { value: 0 }, soir = { value: 0 }, pluie = { value: 0 };
export async function ciel(monde) {
  const t = await texture(`ciel-${monde}`);
  const m = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { t: { value: t }, t2: { value: t }, k: { value: 0 }, nuit, soir, pluie, tps: vent },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D t, t2; uniform float k, nuit, soir, pluie, tps; varying vec3 d; void main(){ vec3 n = normalize(d); float a = atan(n.x, -n.z) / 6.2831853 + 0.5; float u = abs(fract(a) * 2.0 - 1.0); float e = asin(clamp(n.y, -1.0, 1.0));
      float v = e > 0.0 ? 0.34 + e / 1.25 * 0.655 : 0.34 + max(e / 0.3, -1.0) * 0.33; vec2 w = vec2(u, clamp(v, 0.005, 0.995)); vec3 c = mix(texture2D(t, w).rgb, texture2D(t2, w).rgb, k);
      c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.62, 0.7, 0.76), pluie * 0.75); c = mix(c, vec3(1.0, 0.5, 0.22), soir * 0.72 * smoothstep(0.75, 0.0, abs(e))); c = mix(c, c * vec3(0.05, 0.075, 0.2) + vec3(0.006, 0.012, 0.05), nuit);
      if (nuit > 0.02 && e > 0.03) { // les étoiles, rangée par rangée, et la lune
        float r = floor(e * 34.0), m = floor(150.0 * cos((r + 0.5) / 34.0)) + 4.0; vec2 q = vec2(fract(a) * m, e * 34.0), i = vec2(floor(q.x), r), f = fract(q) - 0.5; vec3 h = fract(sin(vec3(dot(i, vec2(41.3, 289.1)), dot(i, vec2(127.7, 61.7)), dot(i, vec2(19.9, 173.3)))) * 43758.5453);
        c += smoothstep(0.16, 0.0, length(f - (h.xy - 0.5) * 0.5)) * step(0.8, h.z) * (0.7 + 0.5 * sin(tps * (1.0 + h.x * 2.0) + h.y * 40.0)) * nuit * (1.0 - pluie) * smoothstep(0.03, 0.2, e);
        float l = distance(n, normalize(vec3(-0.42, 0.42, 0.8))); vec2 z = n.xy * 34.0; float tache = smoothstep(0.35, 0.1, length(z - vec2(-14.0, 15.0))) + smoothstep(0.5, 0.2, length(z - vec2(-15.0, 13.8))); c = mix(c, vec3(1.0, 0.95, 0.78) * (1.0 - tache * 0.14), smoothstep(0.085, 0.079, l) * nuit); c += vec3(0.4, 0.42, 0.55) * smoothstep(0.5, 0.07, l) * 0.22 * nuit; }
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

/** La lumière du ciel sur tous les objets (une seule fois par monde). */
export function lumiereDuCiel(renderer, ciel) { const p = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), c = ciel.clone(); c.scale.setScalar(0.2); s.add(c); const e = p.fromScene(s, 0.02, 0.1, 100); p.dispose(); return e; }

/** L'eau : claire et transparente au bord, profonde au large, avec son écume ; ou la lave ; ou la mer de nuages. */
/** `rayon` : la mer suit l'enfant (le Grand Monde) ; on reçoit alors { objet, suivre(x, z) }. */
export function mer(plan, style, { rayon = 0 } = {}) {
  const n = rayon ? 400 : 160, l = plan.rayon + (rayon ? 60 : 34), R = rayon || 198, o = new THREE.Vector2(), d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const h = plan.mer - plan.hauteur((i + 0.5) / n * 2 * l - l, (j + 0.5) / n * 2 * l - l); d.set([Math.max(0, Math.min(255, 128 + h * 42)), 0, 0, 255], (j * n + i) * 4); }
  const f = new THREE.DataTexture(d, n, n); f.minFilter = f.magFilter = THREE.LinearFilter; f.needsUpdate = true;
  const nuages = plan.mer < -2, lave = plan.monde === 'feu';
  const m = new THREE.Mesh(new THREE.CircleGeometry(R, 56).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, fog: false, depthWrite: !(!nuages && !lave),
    uniforms: { t: vent, nuit, soir, o: { value: o }, fond: { value: f }, l: { value: l }, c: { value: new THREE.Color(style.mer) }, haut: { value: new THREE.Color(style.haut) }, bas: { value: new THREE.Color(style.brume) }, soleil: { value: new THREE.Color(style.soleil) } },
    vertexShader: 'uniform vec2 o; varying vec3 p; void main(){ p = position + vec3(o.x, 0.0, o.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float t, l, nuit, soir; uniform vec2 o; uniform sampler2D fond; uniform vec3 c, haut, bas, soleil; varying vec3 p;
      float h1(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5453); }
      float b(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 q){ return b(q) * 0.5 + b(q * 2.1 + 7.0) * 0.28 + b(q * 4.3 + 3.0) * 0.15 + b(q * 8.9) * 0.07; }
      void main(){ vec2 q = p.xz; float large = smoothstep(${(R * 0.354).toFixed(1)}, ${(R * 0.96).toFixed(1)}, length(q - o)); vec3 vue = normalize(vec3(cameraPosition.x, cameraPosition.y - ${plan.mer.toFixed(2)}, cameraPosition.z) - vec3(p.x, 0.0, p.z)); vec3 k; float a = 1.0;
        ${nuages ? `float n = fbm(q * 0.045 + t * 0.012) * 0.75 + fbm(q * 0.13 - t * 0.02) * 0.25; k = mix(c * 0.78, vec3(1.0), smoothstep(0.32, 0.72, n)); k = mix(k, bas, large);`
    : lave ? `float n = fbm(q * 0.16 + vec2(t * 0.03, t * 0.02)), v = abs(fbm(q * 0.3 - t * 0.035) - 0.5) * 2.0; vec3 croute = vec3(0.13, 0.045, 0.035) * (0.6 + n); vec3 feu = mix(vec3(1.0, 0.18, 0.02), vec3(1.0, 0.78, 0.25), smoothstep(0.18, 0.0, v)); k = mix(croute, feu * 1.5, smoothstep(0.34, 0.06, v) * smoothstep(0.2, 0.55, n + 0.12)); k = mix(k, bas, large * 0.8);`
      : `vec2 e = vec2(0.09, 0.0); float o0 = 0.0, ox = 0.0, oz = 0.0, loin = length(q - cameraPosition.xz), fin = smoothstep(62.0, 38.0, loin); if (loin < 62.0) { o0 = fbm(q * 0.55 + t * vec2(0.16, 0.1)) + fbm(q * 0.9 - t * vec2(0.12, 0.17)) * 0.6; ox = fbm((q + e.xy) * 0.55 + t * vec2(0.16, 0.1)) + fbm((q + e.xy) * 0.9 - t * vec2(0.12, 0.17)) * 0.6; oz = fbm((q + e.yx) * 0.55 + t * vec2(0.16, 0.1)) + fbm((q + e.yx) * 0.9 - t * vec2(0.12, 0.17)) * 0.6; }
          vec3 n = normalize(vec3((o0 - ox) * 2.6 * fin, 1.0, (o0 - oz) * 2.6 * fin)); vec2 uv = (q + l) / (2.0 * l); float prof = (all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)))) ? (texture2D(fond, uv).r * 255.0 - 128.0) / 42.0 : 3.0;
          float fr = pow(1.0 - max(dot(n, vue), 0.0), 3.5); vec3 creux = mix(c * vec3(0.75, 1.12, 1.05) + 0.1, c * 0.5, smoothstep(0.2, 2.6, prof)); k = mix(creux, mix(bas, haut, 0.55), clamp(fr * 0.75, 0.0, 0.8));
          vec3 s = normalize(vec3(-0.45, 0.6, 0.35)); k += soleil * pow(max(dot(reflect(-vue, n), s), 0.0), 90.0) * 0.9; float ecume = smoothstep(0.42, 0.0, prof + sin(t * 1.1 + o0 * 5.0) * 0.12) * smoothstep(0.42, 0.62, fbm(q * 2.6 + t * 0.3) + 0.12); k = mix(k, vec3(1.0), ecume * 0.85);
          a = mix(mix(0.5, 0.93, smoothstep(0.0, 1.6, prof)), 1.0, max(large, fr)); a = max(a, ecume); k = mix(k, bas, large * 0.85);`}
        k = mix(k, k * vec3(1.1, 0.72, 0.6), soir * 0.7); k = mix(k, k * vec3(0.1, 0.15, 0.33), nuit); gl_FragColor = vec4(k, a);
        #include <colorspace_fragment>
      }`,
  }));
  m.position.y = plan.mer; m.renderOrder = 1; if (rayon) m.frustumCulled = false;
  return rayon ? { objet: m, suivre(x, z) { o.set(x, z); m.position.x = x; m.position.z = z; } } : m;
}

/** Un halo de lumière (cristaux, lanternes, fenêtres). */
let halo = null;
export function lueur(couleur, taille = 2) {
  if (!halo) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); halo = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: couleur, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.8 })); s.scale.setScalar(taille); return s;
}
