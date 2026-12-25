// Les grandes portes rondes : on traverse, et l'on passe d'un monde à l'autre. Un anneau de vingt-quatre pierres et de lianes,
// six pierres de couleur (une par élément) qui s'allument quand on approche, un livre ouvert au sommet, et au milieu le pays
// d'arrivée, vu à travers une eau de lumière qui tourne. Tout est dessiné ici : rien n'est repris d'un film ou d'un autre jeu.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { COULEURS, symbole } from './aventure-decor.js';

const TAU = Math.PI * 2, ORDRE = ['terre', 'eau', 'vent', 'feu', 'air', 'harmonie'], R = 2.75;
/** Le monde qui suit, quand on fait le tour des éléments. */
export const VOISIN = { terre: 'eau', eau: 'vent', vent: 'feu', feu: 'air', air: 'terre', harmonie: 'terre', famille: 'ile', ile: 'famille', gourmand: 'famille' };
/** Ce que l'on aperçoit à travers la porte. */
const VUE = { terre: 'foret-automne', eau: 'riviere', vent: 'ciel', feu: 'forge', air: 'espace', harmonie: 'jardin-fleurs', arbre: 'foret-printemps', famille: 'village-champignons', ile: 'mer', grand: 'montagne', gourmand: 'marche' };
export const TEINTES = { ...COULEURS, arbre: '#3f8f3a', famille: '#e8731a', ile: '#0e8f96', grand: '#f0a51a', gourmand: '#e07a1f' };

const images = new THREE.TextureLoader(), vues = new Map();
function vue(id) {
  if (!vues.has(id)) vues.set(id, images.loadAsync(`/aventure/decor-${VUE[id]}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return t; }).catch(() => null));
  return vues.get(id);
}

/** Une forme peinte d'une seule couleur, posée : tout l'anneau ne fait ensuite qu'un seul dessin. */
function piece(g, couleur, p, r = [0, 0, 0], e = [1, 1, 1]) {
  g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...e)));
  const c = new THREE.Color(couleur), n = g.attributes.position.count, t = new Float32Array(n * 3); for (let i = 0; i < n; i++) t.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(t, 3)); g.deleteAttribute('uv'); return g;
}
function anneau(teinte) {
  const l = [], Y = R + 0.62, boite = (w, h, d) => new THREE.BoxGeometry(w, h, d), tons = ['#d9cdb8', '#cbbda5', '#e6dcc9'];
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, k = 1 + ((i * 7) % 5 - 2) * 0.02; l.push(piece(boite(0.8, 0.74 * k, 0.86 * k), tons[i % 3], [Math.sin(a) * (R + 0.34), Y + Math.cos(a) * (R + 0.34), 0], [0, 0, -a])); }
  l.push(piece(new THREE.TorusGeometry(R + 0.02, 0.11, 8, 56), teinte, [0, Y, 0]), piece(new THREE.TorusGeometry(R + 0.72, 0.09, 6, 56), '#a08d70', [0, Y, 0]));
  // le socle : deux larges marches rondes et deux pieds
  l.push(piece(new THREE.CylinderGeometry(3.5, 3.75, 0.24, 36), '#c3b49a', [0, 0, 0], [0, 0, 0], [1, 1, 0.62]), piece(new THREE.CylinderGeometry(2.9, 3.05, 0.22, 36), '#ded2bd', [0, 0.17, 0], [0, 0, 0], [1, 1, 0.58]));
  for (const s of [-1, 1]) l.push(piece(boite(1.1, 1.5, 1.3), '#bfae92', [s * 2.75, 0.72, 0], [0, 0, s * 0.18]), piece(boite(1.4, 0.32, 1.6), '#d9cdb8', [s * 2.85, 0.2, 0]));
  // une liane et ses fleurs, sur un côté
  for (let i = 0; i < 15; i++) { const a = -2.1 + i * 0.155, q = R + 0.62 + Math.sin(i * 1.9) * 0.2; l.push(piece(new THREE.IcosahedronGeometry(0.24 + (i % 3) * 0.05, 1), ['#4f9e3c', '#6cc24e', '#3f8a35'][i % 3], [Math.sin(a) * q, Y + Math.cos(a) * q, 0.42], [0, 0, 0], [1, 0.8, 0.6])); if (i % 4 === 1) l.push(piece(new THREE.IcosahedronGeometry(0.13, 1), ['#ffd257', '#ff8fb0', '#ffffff'][i % 3], [Math.sin(a) * (q + 0.05), Y + 0.06 + Math.cos(a) * q, 0.62])); }
  // le livre ouvert, au sommet
  const H = Y + R + 1.0; for (const s of [-1, 1]) l.push(piece(boite(1.0, 0.1, 0.8), teinte, [s * 0.47, H + 0.08, 0], [0, 0, s * 0.32]), piece(boite(0.9, 0.14, 0.7), '#fff8e8', [s * 0.45, H + 0.19, 0], [0, 0, s * 0.32]));
  return mergeGeometries(l);
}
const pierre = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, envMapIntensity: 0.55, flatShading: true });

/**
 * La porte du monde `id`. `ouverte` : on peut passer. `allumees` : les éléments déjà rallumés (leur pierre brille toujours).
 * `userData.maj(t, dt, d)` : d est la distance de l'enfant ; `userData.passer()` lance l'éclat du passage.
 */
export function creerPorte(id, { ouverte = true, allumees = [] } = {}) {
  const G = new THREE.Group(), teinte = TEINTES[id], Y = R + 0.62, corps = new THREE.Mesh(anneau(teinte), pierre); corps.castShadow = corps.receiveShadow = true; G.add(corps);
  const gemmes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.36, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 6), o = new THREE.Object3D(), c = new THREE.Color(), gris = new THREE.Color('#7d7a80');
  ORDRE.forEach((e, i) => { const a = (i + 0.5) / 6 * TAU; o.position.set(Math.sin(a) * (R + 0.36), Y + Math.cos(a) * (R + 0.36), 0.46); o.rotation.z = -a; o.scale.set(1, 1.25, 0.7); o.updateMatrix(); gemmes.setMatrixAt(i, o.matrix); gemmes.setColorAt(i, gris); }); G.add(gemmes);
  const temps = { value: 0 }, force = { value: ouverte ? 1 : 0 }, eclat = { value: 0 }, lueur = new THREE.Color(teinte);
  const eau = new THREE.MeshBasicMaterial({ color: ouverte ? '#ffffff' : '#8f939c', side: THREE.DoubleSide }), disque = new THREE.Mesh(new THREE.CircleGeometry(R + 0.05, 48), eau); disque.position.y = Y; disque.visible = false; G.add(disque);
  void vue(id).then((t) => {
    if (!t) { eau.color.set(teinte); disque.visible = true; return; } eau.map = t;
    eau.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { temps, force, eclat, lueur: { value: lueur } }); s.fragmentShader = `uniform float temps, force, eclat; uniform vec3 lueur;\n${s.fragmentShader}`.replace('#include <map_fragment>', `
        vec2 p = (vMapUv - .5) * 2.; float r = length(p), a = atan(p.y, p.x);
        float vire = (1. - r) * (.35 * sin(temps * .5) + eclat * 5.) * force, b = a + vire, onde = sin(r * 15. - temps * 2.6) * .012 * force;
        vec2 q = vec2(cos(b), sin(b)) * (r + onde) * (1. - eclat * .6); vec4 im = texture2D(map, vec2(.5 + q.x * .27, .56 + q.y * .42)); diffuseColor.rgb *= im.rgb;
        float bras = pow(.5 + .5 * sin(a * 3. + r * 9. - temps * 1.7), 4.) * smoothstep(.25, 1., r) * .5 * force, bord = smoothstep(.72, 1., r);
        diffuseColor.rgb = mix(diffuseColor.rgb, lueur * 1.25 + .12, clamp(bras + bord * .85, 0., .95)); diffuseColor.rgb += vec3(1., .96, .85) * (pow(bord, 3.) * .35 * force + eclat * .8);`);
    }; eau.customProgramCacheKey = () => 'porte-ronde'; eau.needsUpdate = true; disque.visible = true;
  });
  const s = ORDRE.includes(id) ? symbole(id, 0.5) : null; if (s) { s.position.set(0, Y + R + 1.75, 0.05); G.add(s); }
  let vus = -1;
  G.userData.maj = (t, dt, d) => {
    temps.value = t; if (eclat.value > 0) eclat.value = Math.min(1, eclat.value + dt * 1.6);
    if (s) s.rotation.y = Math.sin(t * 0.8) * 0.5; const n = ouverte ? Math.max(0, Math.min(6, Math.floor((33 - d) / 3))) : 0; if (n === vus) return; vus = n;
    ORDRE.forEach((e, i) => gemmes.setColorAt(i, i < n || allumees.includes(e) ? c.set(COULEURS[e]).lerp(new THREE.Color('#ffffff'), 0.06) : gris)); gemmes.instanceColor.needsUpdate = true;
  };
  G.userData.passer = () => { eclat.value = 0.01; }; G.userData.maj(0, 0, 99);
  return G;
}
/** Les deux pieds de l'anneau arrêtent l'enfant ; entre eux, on passe. */
export function piedsDePorte(mur, x, z, cap, echelle = 1) { for (const c of [-2.95, 2.95]) mur(x + Math.cos(cap) * c * echelle, z - Math.sin(cap) * c * echelle, 0.65 * echelle); }
