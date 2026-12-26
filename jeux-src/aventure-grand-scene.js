// Le Grand Monde à l'écran (le plan est dans aventure-grand.js) : le sol, les routes, les arbres et les lieux naissent autour de
// l'enfant et disparaissent derrière lui. Un quartier par matière, une clairière par épisode publié, une carte pour voyager,
// et le fil de l'histoire : chaque dessin animé rend une page au monde.
import { creerRoute } from './route-grand.js';
import { panneauxDesRoutes } from './grand-auto-ecole.js';
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { planifierGrand, clairieresDesMissions, hacher, PAYS, RAYON, BIBLIOTHEQUE } from './aventure-grand.js';
import { creerBibliotheque } from './grand-bibliotheque.js';
import { charger, normaliser } from './commun.js';
import { sons, dire as direSon, voix as enregistrement } from './circuit-sons.js';
import VOIX from './grand-voix.js';
import NEUFS from './grand-neufs.js';
import * as D from './aventure-decor.js';
import * as M from './aventure-matieres.js';
import { OBJETS } from './objets-films.js';
import { alleger } from './alleger.js';
import LIEUX from './grand-lieux.json';
import { creerPoses, GRANDS } from './grand-poses.js';
import MURS_DECORS from './grand-decors.json';
import { TEINTES } from './aventure-portes.js';
import { creerCiel } from './grand-ciel.js';
import { creerVie } from './grand-vie.js';
import { creerVoyages } from './grand-voyages.js';


const $ = (s) => document.querySelector(s), TAU = Math.PI * 2, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const NOM_PAYS = { terre: 'Le pays de la Terre', eau: "Le pays de l'Eau", vent: "Le pays de l'Air", feu: 'Le pays du Feu', air: "Le pays de l'Éther", harmonie: "Le pays de l'Amour" };
/** La couleur du sol de chaque pays : elle multiplie la texture d'herbe. */
const SOL = { terre: [1, 1, 0.95], eau: [0.86, 1.12, 1.25], vent: [1.75, 1.22, 0.62], feu: [1.95, 0.72, 0.62], air: [1.25, 0.96, 2.05], harmonie: [1.62, 1.06, 1.5] }, FORET = [0.95, 1.05, 0.9];
/** Ce qui pousse dans chaque pays : [modèle, part, teinte, taille]. Les feuillages d'automne sont ceux des dessins animés. */
const VERT = [1, 1, 1], BOIS = {
  terre: [['arbre', 0.2, VERT, 1.45], ['sapin', 0.12, VERT, 1.35], ['buisson', 0.12, VERT, 1.5]], eau: [['palmier', 0.17, VERT, 1.35], ['buisson', 0.13, [0.8, 1.1, 1.1], 1.4], ['rocher', 0.05, [0.9, 1, 1.05], 1.2]],
  vent: [['arbre', 0.17, [2.3, 1.05, 0.35], 1.4], ['sapin', 0.06, [1.2, 1.1, 0.7], 1.3], ['buisson', 0.1, [2, 1.2, 0.4], 1.3]], feu: [['arbre', 0.15, [2.6, 0.6, 0.3], 1.35], ['rocher', 0.14, [1, 0.5, 0.36], 1.9], ['buisson', 0.07, [2.2, 0.7, 0.3], 1.2]],
  air: [['cerisier', 0.13, [0.75, 0.72, 1.3], 1.4], ['sapin', 0.12, [0.8, 1.05, 1.7], 1.35], ['buisson', 0.08, [1, 0.8, 1.9], 1.3]], harmonie: [['cerisier', 0.24, VERT, 1.5], ['buisson', 0.12, [1.3, 1, 1.1], 1.4]],
};
/** Les grandes choses que l'on croise, une clairière sur quatre : [modèle, hauteur, place à prendre]. */
const REPERES = { terre: [['chateau', 13, 6.5], ['maison-citrouille', 6.5, 3.4], ['dragon-bois', 7, 3.6]], eau: [['phare', 14, 3], ['fontaine', 4.5, 3.2], ['arc-ballons', 7, 0]], vent: [['moulin', 11, 2.8], ['montgolfiere', 10, 2.2], ['moulin', 9, 2.4]], feu: [['tribune', 6, 5], ['dragon-bois', 8, 4], ['arche-2', 7, 0]], air: [['fusee-jeu', 9, 2.4], ['grande-roue', 14, 3.5], ['montgolfiere', 11, 2.2]], harmonie: [['carrousel', 8, 4.6], ['fontaine', 5, 3.4], ['grande-roue', 13, 3.4]] };
/** Les couleurs des maisons des hameaux. */
const MURS = [[1, 0.93, 0.78], [1, 0.8, 0.78], [0.78, 0.92, 1], [0.84, 1, 0.84], [1, 0.95, 0.66], [0.9, 0.84, 1]];
const DECOR_PAYS = { terre: 'foret-printemps', eau: 'riviere', vent: 'ciel', feu: 'forge', air: 'espace', harmonie: 'jardin-fleurs' };

/** L'univers de chaque matière : l'objet géant du socle, puis ce qui l'entoure. « a: » vient des objets de l'école, « v: » de l'aventure, le reste des dessins animés. */
export const UNIVERS = {
  biologie: ['microscope19', 'haricot:3', 'papillon18', 'grenouille9', 'a:fleur', 'a:feuille', 'pommier18'], geographie: ['boussole48', 'montagne71', 'caravelle48', 'carte48', 'valise20', 'a:avion'],
  histoire: ['chateau44', 'mammouth31', 'colonne40', 'vase42', 'chevalier11', 'roue39', 'enclume39'], cuisine: ['marmite38', 'toque14', 'gateau', 'a:fraise', 'a:fromage', 'pain19', 'cuillere19'],
  techno: ['a:robot', 'machine46', 'roue39', 'a:lampe', 'a:telephone', 'train64'], ia: ['a:robot', 'tablette35', 'a:telephone', 'carte48', 'loupe22', 'orbe'], art: ['craie70', 'tableau46', 'vase42', 'vitrine32', 'a:ciseaux', 'orbe'],
  sport: ['a:velo', 'a:chaussure', 'chaussure15', 'metre', 'tambour27', 'bras23'], securite: ['a:feu-tricolore', 'a:casque', 'a:velo', 'pancarte', 'bonnet10', 'cloche45'],
  chimie: ['bulles19', 'microscope19', 'bol19', 'verre14', 'levure19', 'goutte40', 'sucre19'], maths: ['a:regle', 'metre', 'pie63', 'gateau', 'porte69', 'assiette14'], argent: ['a:tirelire', 'a:piece', 'a:porte-monnaie', 'a:coffre', 'coffre11', 'chariot14'], emc: ['cloche45', 'phrase50', 'cahiers49', 'banc5', 'couronne43', 'ecole63'],
  francais: ['a:livre', 'lettre63', 'a:plume', 'tablette35', 'livres22', 'craie70'], anglais: ['a:tasse', 'horloge68', 'a:parapluie', 'train64', 'a:telephone', 'cloche45'], espagnol: ['a:orange', 'caravelle48', 'tambour27', 'chapeau62', 'a:tasse', 'a:avion'],
  contes: ['v:dragon-bois', 'couronne43', 'a:cle', 'coffre11', 'porte30', 'chateau44'], musique: ['tambour27', 'a:tambour', 'cloche45', 'cloche6', 'a:livre', 'bourdon18'],
  terre: ['a:fusee', 'lune15', 'etoile13', 'monde19', 'montagne71', 'pierre73'], temps: ['horloge68', 'sablier68', 'reveil9', 'a:montre', 'cloche6', 'escalier31'], logique: ['a:cavalier-echecs', 'a:roi-echecs', 'a:dame-echecs', 'a:tour-echecs', 'a:pion', 'a:fou-echecs', 'a:cle'],
  apprendre: ['a:cartable', 'pupitre70', 'livres22', 'craie70', 'gomme70', 'a:livre'], monde: ['a:avion', 'valise20', 'monde19', 'boussole48', 'caravelle48', 'train64'], citoyennete: ['ecole63', 'phrase50', 'tablette35', 'banc5', 'a:feu-tricolore', 'cloche45'],
  langues: ['lettre63', 'a:livre', 'phrase50', 'a:telephone', 'tablette35', 'cahiers49'], cultures: ['v:montgolfiere', 'tambour27', 'chapeau62', 'pain19', 'hutte34', 'a:poupee'], evar: ['couronne28', 'miroir47', 'a:lit', 'a:tasse', 'banc5', 'oreiller15'],
};

/** Beaucoup de copies d'un même modèle, renouvelées autour de l'enfant : un seul dessin par morceau. */
class Reserve {
  constructor(groupe, modele, combien, ombre = false) {
    modele.updateMatrixWorld(true); this.pieces = []; this.n = 0; this.max = combien; this.o = new THREE.Object3D(); this.m = new THREE.Matrix4(); this.c = new THREE.Color();
    let peint = false; modele.traverse((x) => { peint ||= !!x.geometry?.attributes.color; }); const u = peint ? null : D.aplatir(modele); if (u) u.updateMatrixWorld(true);
    (u || modele).traverse((x) => { if (!x.isMesh) return; const i = new THREE.InstancedMesh(x.geometry, x.material, combien); i.count = 0; i.frustumCulled = false; i.castShadow = ombre; i.receiveShadow = true; i.setColorAt(0, this.c.set('#fff')); this.pieces.push([i, x.matrixWorld.clone()]); groupe.add(i); });
  }
  vider() { this.n = 0; }
  poser(x, y, z, ry, e, teinte) { if (this.n >= this.max) return; this.o.position.set(x, y, z); this.o.rotation.set(0, ry, 0); this.o.scale.setScalar(e); this.o.updateMatrix(); this.c.setRGB(...teinte); for (const [i, m] of this.pieces) { i.setMatrixAt(this.n, this.m.multiplyMatrices(this.o.matrix, m)); i.setColorAt(this.n, this.c); } this.n++; }
  finir() { for (const [i] of this.pieces) { i.count = this.n; i.visible = this.n > 0; i.instanceMatrix.needsUpdate = true; i.instanceColor.needsUpdate = true; } }
}

/** Le revêtement : la route de tous les jours (sable clair, bords crème, pointillés) et celle des circuits (gris, bords rouge et blanc). */
function revetement(circuit) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = circuit ? '#6d6a75' : '#c9a274'; x.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${i % 2 ? '255,245,225' : '70,45,30'},${0.03 + hacher(i, 3) * 0.08})`; const r = 1 + hacher(i, 5) * 3; x.fillRect(hacher(i, 1) * 128, hacher(i, 2) * 256, r, r); }
  for (const g of [0, 116]) if (circuit) for (let k = 0; k < 4; k++) { x.fillStyle = k % 2 ? '#ffffff' : '#e0382e'; x.fillRect(g, k * 64, 12, 64); } else { x.fillStyle = '#fff1cf'; x.fillRect(g ? 119 : 4, 0, 5, 256); }
  x.fillStyle = circuit ? '#ffffff' : '#fff6dd'; x.fillRect(61, 30, 6, circuit ? 70 : 100); if (circuit) x.fillRect(61, 158, 6, 70);
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}

let missions = null; const listeMissions = () => (missions ??= fetch('/missions.json').then((r) => r.json()).then((j) => j.missions).catch(() => []));
export const planGrand = (mondes) => planifierGrand(Object.fromEntries(PAYS.map((p) => [p, (mondes[p]?.villages || []).map((v) => v.id)])));

export function creerGrand(S) {
  let route = null;
  const { joueur, kart } = S; let P = null, monde = null, clairieres = new Map(), toutes = [], lieux = [], enCours = false, file = [], base = null, pays = 'terre', reserves = {}, pres = {}, maisons = [], herbes = [], solMat = null, routeMat = null, circuitMat = null, derniere = null;
  let biblio = null, ciel = null, vie = null, voyages = null, voixLa = null, tourVoix = 0, nuee = null; const morceaux = new Map(), troncons = new Map(), decors = new Map(), persos = new Map(), images = new THREE.TextureLoader(), abonnes = [];

  // ---------------------------------------------------------------- le sol et les routes, par morceaux
  const C = 48, N = 16;
  function morceau(i, j) {
    const g = new THREE.BufferGeometry(), n = N + 1, p = new Float32Array(n * n * 3), no = new Float32Array(n * n * 3), c = new Float32Array(n * n * 3), w = new Float32Array(n * n * 3), h = new Float32Array((n + 2) ** 2), pas = C / N, v = new THREE.Vector3();
    for (let b = -1; b <= n; b++) for (let a = -1; a <= n; a++) h[(b + 1) * (n + 2) + a + 1] = P.hauteur(i * C + a * pas, j * C + b * pas);
    for (let b = 0, k = 0; b < n; b++) for (let a = 0; a < n; a++, k += 3) {
      const x = i * C + a * pas, z = j * C + b * pas, H = (da, db) => h[(b + 1 + db) * (n + 2) + a + 1 + da], y = H(0, 0), dx = (H(1, 0) - H(-1, 0)) / (2 * pas), dz = (H(0, 1) - H(0, -1)) / (2 * pas); p.set([a * pas, y, b * pas], k); v.set(-dx, 1, -dz).normalize().toArray(no, k);
      const { o, foret } = P.parts(x, z), t = 0.9 + (Math.sin(x * 0.043 + 1) * Math.cos(z * 0.037) + Math.sin(x * 0.013 - z * 0.017)) * 0.1 + hacher(i * 16 + a, j * 16 + b) * 0.05, ici = P.proche(x, z), route = ici.d, pente = Math.hypot(dx, dz), rl = P.routes[ici.k]?.large || 0;
      p[k + 1] -= 0.26 * borne((rl + 0.2 - route) / 1.6); p[k + 1] -= 0.3 * P.bitume(x, z); // la terre passe sous la chaussée
      for (let q = 0; q < 3; q++) { let s = 0; for (let e = 0; e < 6; e++) if (o[e]) s += o[e] * SOL[PAYS[e]][q]; c[k + q] = (s + (FORET[q] - s) * foret) * t; }
      w.set([Math.max(borne((3.4 - P.terre(x, z)) / 1.6), borne((7 - route) / 2.4) * 0.9), borne((pente - 0.42) * 2.2), borne((P.mer + 0.95 - y) * 1.3)], k);
    }
    const ix = []; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const q = b * n + a; ix.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); }
    g.setIndex(ix); for (const [nom, d] of [['position', p], ['normal', no], ['color', c], ['poids', w]]) g.setAttribute(nom, new THREE.BufferAttribute(d, 3)); const m = new THREE.Mesh(g, solMat); m.position.set(i * C, 0, j * C); m.receiveShadow = true; g.computeBoundingSphere(); base.add(m); return m;
  }
  function troncon(r, k, de) { // soixante mètres de route
    const L = Math.min(60, r.L - de), n = Math.ceil(L / 3), p = [], uv = [], ix = [], no = [], w = r.large + (r.circuit ? 0.5 : 0.2); for (let i = 0; i <= n; i++) { const s = de + L * i / n; for (const c of [-1, 0, 1]) { const q = r.sur(s, c * w); p.push(q.x, P.hauteur(q.x, q.z) + 0.05 + k * 0.0012, q.z); uv.push((c + 1) / 2, s / 9); no.push(0, 1, 0); } if (i < n) { for (const q of [i * 3, i * 3 + 1]) ix.push(q, q + 3, q + 1, q + 1, q + 3, q + 4); } }
    const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, r.circuit ? circuitMat : routeMat); m.receiveShadow = true; m.renderOrder = k * 0.001; base.add(m); return m;
  }
  let secteurs = []; // [route, numéro, début, x, z]
  function etendre(combien) {
    const R = 246, i0 = Math.floor(joueur.x / C), j0 = Math.floor(joueur.z / C), n = Math.ceil(R / C), voulus = [];
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = (i0 + i + 0.5) * C - joueur.x, z = (j0 + j + 0.5) * C - joueur.z, d = Math.hypot(x, z); if (d < R + 20 && Math.hypot((i0 + i + 0.5) * C, (j0 + j + 0.5) * C) < RAYON + 90) voulus.push([d, i0 + i, j0 + j]); }
    voulus.sort((a, b) => a[0] - b[0]); for (const [, i, j] of voulus) { const k = `${i},${j}`; if (morceaux.has(k)) continue; if (combien-- <= 0) break; morceaux.set(k, morceau(i, j)); }
    for (const [k, m] of morceaux) if (Math.hypot(m.position.x + C / 2 - joueur.x, m.position.z + C / 2 - joueur.z) > R + 90) { base.remove(m); m.geometry.dispose(); morceaux.delete(k); }
    secteurs.forEach(([r, k, de, x, z], n2) => { const d = Math.hypot(x - joueur.x, z - joueur.z), m = troncons.get(n2); if (!m && d < R + 30) troncons.set(n2, troncon(r, k, de)); else if (m && d > R + 90) { base.remove(m); m.geometry.dispose(); troncons.delete(n2); } });
  }

  // ---------------------------------------------------------------- les arbres, les maisons, l'herbe
  const bois = new Map(), CASE = 11;
  /** Ce qui pousse dans cette case : toujours la même chose, à chaque passage. */
  function plante(i, j) {
    const cle = i * 4096 + j; if (bois.has(cle)) return bois.get(cle); let r = null; const x = (i + 0.15 + hacher(i, j) * 0.7) * CASE, z = (j + 0.15 + hacher(j, i + 9) * 0.7) * CASE, q = Math.hypot(x, z) < 190 ? 'terre' : PAYS[P.parts(x, z).o.reduce((m, v, k, o) => (v + hacher(i, k + j) * 0.12 > o[m] + 0.06 ? k : m), PAYS.indexOf(P.pays(x, z)))]; let t = hacher(i + 77, j + 13);
    const touffu = 0.55 + 0.9 * Math.max(0, Math.sin(x / 97 + 2) * Math.cos(z / 83)); // des bois et des prés
    for (const [nom, part, teinte, taille] of BOIS[q]) { if ((t -= part * touffu) > 0) continue; const y = P.hauteur(x, z); if (y < P.mer + 0.9 || P.proche(x, z).d < (nom === 'buisson' ? 6.5 : 8.6) || P.terre(x, z) < 5 || P.platsPres(x, z).some((p) => Math.abs(p.x - x) < p.r + 1.5 && Math.abs(p.z - z) < p.r + 1.5 && Math.hypot(p.x - x, p.z - z) < p.r + 1.5) || Math.hypot(x, z) < 46) break; const e = taille * (0.75 + hacher(i + 5, j) * 0.6), l = 0.85 + hacher(j + 3, i) * 0.3; r = { nom, x, z, y: y - 0.08, ry: hacher(i, j + 31) * 6.3, e, teinte: teinte.map((v) => v * l), sorte: hacher(i + 1, j + 1) < 0.5 ? 0 : 1 }; break; }
    if (bois.size > 9000) bois.clear(); bois.set(cle, r); return r;
  }
  /** Une petite chose de plus au bord du chemin : arrêt de bus, puits ou banc. */
  function garnir(nom, x, z, cap, d, fixes) { const L = reserves[nom]; if (!L) return; L[0].poser(x, P.hauteur(x, z) - 0.04, z, cap, 1, VERT); if (d < 45) for (const [e, r] of nom === 'arret-de-bus' ? [[-1.3, 1.1], [0.5, 1.1], [2.3, 0.6]] : [[0, nom === 'puits' ? 1.4 : 0.9]]) fixes.push(Object.assign([x + Math.cos(cap) * e, z - Math.sin(cap) * e, r], { arbre: true })); }
  let semis = { x: 1e9, z: 1e9 }, gazon = { x: 1e9, z: 1e9 };
  function planter(force) {
    if (force || Math.hypot(joueur.x - semis.x, joueur.z - semis.z) > 12) {
      semis = { x: joueur.x, z: joueur.z }; const i0 = Math.floor(joueur.x / CASE), j0 = Math.floor(joueur.z / CASE), n = 16, fixes = monde.murs.filter((m) => !m.arbre), feuilles = []; for (const l of [reserves, pres]) for (const r of Object.values(l)) for (const x of r) x.vider();
      for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const q = plante(i, j); if (!q) continue; const d = Math.hypot(q.x - joueur.x, q.z - joueur.z); if (d > (q.nom === 'buisson' ? 85 : 172)) continue; const L = (d < 26 ? pres : reserves)[q.nom]; if (!L?.length) continue; L[q.sorte % L.length].poser(q.x, q.y, q.z, q.ry, q.e, q.teinte); if (d < 45 && q.nom !== 'buisson') { fixes.push(Object.assign([q.x, q.z, q.nom === 'rocher' ? q.e * 0.75 : 0.5 * q.e], { arbre: true })); if (q.nom !== 'rocher' && q.nom !== 'palmier') feuilles.push([q.x, q.z, q.e * 1.9]); } }
      for (const h of maisons) { const d = Math.hypot(h.x - joueur.x, h.z - joueur.z); if (d > 240) continue; const L = reserves.maison; if (!L) break; L[h.sorte % L.length].poser(h.x, P.hauteur(h.x, h.z) - 0.06, h.z, h.cap, 1, h.teinte); if (d < 60) fixes.push(Object.assign([h.x, h.z, 3.7], { arbre: true })); if (h.plus && d < 150) garnir(h.plus, h.x + Math.cos(h.cap) * h.dx + Math.sin(h.cap) * 6.5, h.z - Math.sin(h.cap) * h.dx + Math.cos(h.cap) * 6.5, h.cap, d, fixes); }
      for (const a of P.arrets) { const d = Math.hypot(a.x - joueur.x, a.z - joueur.z); if (d < 175) garnir('arret-de-bus', a.x, a.z, a.cap, d, fixes); }
      for (const b of P.bords) { const d = Math.hypot(b.x - joueur.x, b.z - joueur.z), L = d < 175 && (d < 60 ? pres : reserves)[`bord-${b.pays}`]; if (!L) continue; L[b.sorte].poser(b.x, P.hauteur(b.x, b.z) - 0.03, b.z, b.cap, 1.12, VERT); if (d < 45) fixes.push(Object.assign([b.x, b.z, 2.3], { arbre: true })); }
      for (const l of [reserves, pres]) for (const r of Object.values(l)) for (const x of r) x.finir(); monde.murs.length = 0; monde.murs.push(...fixes); monde.feuillages.length = 0; monde.feuillages.push(...feuilles);
    }
    if (herbes.length && (force || Math.hypot(joueur.x - gazon.x, joueur.z - gazon.z) > 5)) {
      gazon = { x: joueur.x, z: joueur.z }; const scenesPres = toutes.filter((c) => Math.hypot(c.x - joueur.x, c.z - joueur.z) < 60), propres = [...lieux.filter((l) => l.nu).map((l) => [l.x, l.z, l.nu]), ...P.arrets.map((a) => [a.x, a.z, 2.6])].filter((c) => Math.hypot(c[0] - joueur.x, c[1] - joueur.z) < 60); for (const h of herbes) h.vider(); const p = 2.6, n = 15, i0 = Math.floor(joueur.x / p), j0 = Math.floor(joueur.z / p);
      for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const a = hacher(i, j * 3 + 1); if (a > 0.72) continue; const x = (i + hacher(i + 1, j)) * p, z = (j + hacher(i, j + 1)) * p; if (P.proche(x, z).d < 5.4 || P.bitume(x, z) || P.terre(x, z) < 2.6 || scenesPres.some((c) => Math.hypot(c.x - x, c.z - z) < 14.9) || propres.some((c) => Math.hypot(c[0] - x, c[1] - z) < c[2])) continue; const y = P.hauteur(x, z); if (y < P.mer + 0.9) continue; const k = SOL[P.pays(x, z)], f = a < 0.12, or = P.pays(x, z) === 'vent' || P.pays(x, z) === 'feu', h = herbes[f ? 1 : or ? 2 : 0], l = 0.8 + a * 0.4; h.poser(x, y, z, a * 9, 0.7 + hacher(j, i) * 0.6, f ? [l, l, l] : or ? (P.pays(x, z) === 'feu' ? [1.2 * l, 0.6 * l, 0.5 * l] : [l, l, l]) : k.map((v) => v * l)); }
      for (const h of herbes) h.finir();
    }
  }

  // ---------------------------------------------------------------- les lieux : ils se construisent quand on approche, un par un
  /** Construit un lieu et note tout ce qu'il a ajouté au monde, pour pouvoir le retirer. */
  async function ouvrir(l) {
    const avant = { g: new Set(monde.groupe.children), o: new Set(monde.objets), m: new Set(monde.mixers), j: new Set(monde.majs), l: new Set(monde.lointains), u: new Set(monde.murs) }, moi = monde; enCours = true;
    try { await l.faire(); } catch (e) { console.warn('lieu', l.id, e); }
    enCours = false; if (S.monde !== moi) return; l.la = { g: monde.groupe.children.filter((x) => !avant.g.has(x)), o: monde.objets.filter((x) => !avant.o.has(x) && x.type !== 'mission' && !x.vie), m: monde.mixers.filter((x) => !avant.m.has(x)), j: monde.majs.filter((x) => !avant.j.has(x)), l: monde.lointains.filter((x) => !avant.l.has(x)), u: monde.murs.filter((x) => !avant.u.has(x) && !x.arbre && !x.vie) };
  }
  const oter = (liste, x) => { const i = liste.indexOf(x); if (i >= 0) liste.splice(i, 1); };
  function refermer(l) {
    const a = l.la; l.la = null; if (!a) return; const amis = new Set(S.equipe().map((e) => e.objet)); for (const x of a.g) { if (amis.has(x) || x.userData.mission) continue; monde.groupe.remove(x); x.traverse?.((m) => { if (m.isInstancedMesh) m.dispose(); if (m.userData.jeter || m.isSprite) { if (!m.isSprite) m.geometry?.dispose?.(); for (const t of [m.material].flat().filter(Boolean)) { if (t.map?.isCanvasTexture) t.map.dispose(); if (!m.isSprite) t.dispose(); } } }); }
    for (const x of a.o) oter(monde.objets, x); for (const x of a.m) oter(monde.mixers, x); for (const x of a.j) oter(monde.majs, x); for (const x of a.l) oter(monde.lointains, x); for (const x of a.u) oter(monde.murs, x); S.menage();
  }
  function veiller() {
    for (const l of lieux) { const d = l.d = Math.hypot(l.x - joueur.x, l.z - joueur.z); if (l.la && d > l.voir + 70 && !enCours) refermer(l); }
    if (enCours) return; const l = lieux.filter((q) => !q.la && q.d < q.voir).sort((a, b) => a.d - b.d)[0]; if (l) void ouvrir(l);
  }

  /** Un objet des dessins animés (visage et mouvement compris), à la taille voulue. */
  async function chose(q, haut) {
    if (q.startsWith('a:')) return (await S.modele(`objets-anim/${q.slice(2)}`, haut))?.objet || null; if (q.startsWith('v:')) return S.sculpte(q.slice(2), haut);
    const [nom, etape] = q.split(':'); return OBJETS[nom] ? fabriquer({ o: nom, ...(etape ? { etape: +etape } : {}) }, haut) : null;
  }
  /** Les objets des films attendent quatre choses : l'heure, le volume de leur voix, le carnet du film et la seconde de la scène. Celui qui ne sait pas vivre ici reste immobile. */
  function essai(m) { const v = m.userData.vit; if (!v) return; m.userData.vit = (t) => v(t, 0, {}, t); try { m.userData.vit(0); } catch { m.userData.vit = (t) => v(t, 0, undefined, t); try { m.userData.vit(0); } catch { delete m.userData.vit; } } }
  function fabriquer(q, haut) {
    let m, b; try { m = OBJETS[q.o]({ ...PAR_DEFAUT[q.o], ...q }); b = new THREE.Box3().setFromObject(m); essai(m); alleger(m); } catch (e) { console.warn('objet', q.o, e); return null; }
    const t = b.getSize(new THREE.Vector3()), o = new THREE.Group(); if (!(t.y > 0) || t.x > 9 * Math.max(t.y, 0.3)) return null; m.scale.setScalar(Math.min(haut / b.max.y, haut * 1.5 / Math.max(t.x, t.z))); o.add(m); o.userData.vit = m.userData.vit;
    let n = 0; m.traverse((x) => { n += x.isMesh ? 1 : 0; }); m.traverse((x) => { x.userData.jeter = true; if (x.isMesh && !x.material.transparent) x.receiveShadow = true; if (n > 60) x.castShadow = false; }); return o;
  }
  const PAR_DEFAUT = { orbe: { couleur: '#ff8a5c' }, pancarte: { texte: 'STOP', fond: '#d5342c' }, lettre63: { texte: 'A' }, phrase50: { texte: 'Bonjour' }, haricot: { etape: 2 } };
  const vivre = (o, x, z) => { if (o.userData.vit) monde.majs.push((t) => { if (Math.hypot(x - joueur.x, z - joueur.z) < 46) o.userData.vit(t); }); };

  /** Le quartier d'une matière : sa maison, ses pierres-leçons et son jeu, comme dans les six mondes, au milieu de son univers. */
  async function quartier(l) {
    const v = S.donnees.mondes[l.pays].villages.find((q) => q.id === l.id), U = (UNIVERS[l.id] || []).slice(); if (!v) return;
    await S.village(P, D.STYLES[l.pays], v, l); if (S.monde !== monde) return; S.objet(l.x, l.z + 0.9, 2.5, ['Entrer', `La maison : ${v.nom}`], () => void vie.entrer(l), { icone: 'maison', type: 'maison', matiere: l.id }); const socle = await S.sculpte('socle', 1.36), geant = await chose(U.shift() || 'a:livre', 4.6), cap = Math.atan2(l.ex - l.x, l.ez - l.z);
    { const x = l.x + Math.sin(cap) * 15, z = l.z + Math.cos(cap) * 15 ; const c = Math.cos(cap) * 6.4, s = -Math.sin(cap) * 6.4; if (socle) { S.poser(socle, x + c, z + s, 0, -0.05); S.mur(x + c, z + s, 3); } if (geant) { S.poser(geant, x + c, z + s, cap, 1.25); vivre(geant, x, z); if (l.id !== 'sport') monde.majs.push((t) => { geant.rotation.y = cap + Math.sin(t * 0.5) * 0.7; }); } }
    let k = 0; for (const q of U) { const o = await chose(q, 2.1 + (k % 3) * 0.55); if (S.monde !== monde) return; if (!o) continue; const a = -2.5 + k * 1.0, r = 12.4 + (k % 2) * 3.2, x = l.x + Math.sin(a + Math.PI) * r, z = l.z - 3 + Math.cos(a + Math.PI) * r; k++; if (P.proche(x, z).d < 8 || P.terre(x, z) < 3) continue; S.poser(o, x, z, Math.atan2(l.x - x, l.z + 6 - z), -0.03); S.mur(x, z, 1.2); vivre(o, x, z); }
  }

  /** L'image d'un décor de dessin animé : en haut le paysage, en bas le sol. */
  function decor(nom) { if (!decors.has(nom)) decors.set(nom, images.loadAsync(`/aventure/decor-${nom}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.anisotropy = 4; return { t, fond: new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: true }), sol: new THREE.MeshStandardMaterial({ map: t, roughness: 1, envMapIntensity: 0.5 }) }; })); return decors.get(nom); }
  const COUPE = 240 / 768; let toile = null, plancher = null;
  function scenes() { // la toile en demi-rond et le plancher : les mêmes pour toutes les clairières
    if (toile) return; const R = 8.1, H = 8.4; toile = new THREE.CylinderGeometry(R, R, H, 40, 1, true, Math.PI / 2, Math.PI).translate(0, H / 2, 0); const u = toile.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3 - 1, COUPE + 0.004 + u.getY(i) * (1 - COUPE - 0.008));
    plancher = new THREE.CylinderGeometry(R + 0.1, R + 0.35, 0.3, 40).translate(0, 0.02, 0); const p = plancher.attributes.position, q = plancher.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, p.getX(i) / 9, 0.01 + (0.5 - p.getZ(i) / R * 0.5) * (COUPE - 0.03));
  }
  const cherPerso = (id) => { if (!persos.has(id)) persos.set(id, charger(`/3d/renardeau.glb?perso=${id}`).catch(() => null)); return persos.get(id); };
  const lu = (id) => S.donnees.contes.includes(`grand-${id}`);

  /** La clairière d'un épisode : le décor, les objets et le personnage du dessin animé. On y découvre l'histoire, le film et la mission. */
  async function clairiere(l) {
    const m = l.m, q = { d: DECOR_PAYS[m.w], q: 'riko', ...LIEUX[m.id] }; if (!q.l?.length) q.l = (m.o || []).filter((o) => o.o).slice(0, 2).map((o) => ({ m: `objets-anim/${o.o}`, h: 1 })); scenes();
    const [cadre, d] = await Promise.all([S.sculpte('theatre', 11.7), decor(q.d)]); if (S.monde !== monde) return; const g = new THREE.Group(); g.add(new THREE.Mesh(toile, d.fond), new THREE.Mesh(plancher, d.sol)); g.children[1].receiveShadow = true; if (cadre) { cadre.position.z = 0.4; g.add(cadre); } S.poser(g, l.x, l.z, l.cap, 0.02);
    const place = (x, z) => [l.x + Math.cos(l.cap) * x + Math.sin(l.cap) * z, l.z - Math.sin(l.cap) * x + Math.cos(l.cap) * z]; for (const a of [-1.45, -0.95, -0.5, 0, 0.5, 0.95, 1.45]) S.mur(...place(Math.sin(a) * 8.3, -Math.cos(a) * 8.3), 1.35); S.mur(...place(-8.3, 0.4), 0.9); S.mur(...place(8.3, 0.4), 0.9);
    // tout autour, le même décor en vrai 3D (tool/blender/decors_3d.py) : maisons, arbres, étals, rayonnages… et son sol
    const autour = await charger(`/3d/aventure/scene-${q.d}.glb`).catch(() => null); if (S.monde !== monde) return; if (autour) { const o = autour.scene.clone(); o.traverse((x) => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; x.material.envMapIntensity = 0.5; } }); S.poser(o, l.x, l.z, l.cap, 0); for (const [x, z, r] of MURS_DECORS[q.d] || []) S.mur(...place(x, z), r); }
    const enseigne = S.horsFilm(S.texte(m.t, `Saison ${+m.id.slice(1, 3)}, épisode ${+m.id.slice(4)}`, S.couleur(m.w))); enseigne.position.set(l.x, P.hauteur(l.x, l.z) + 13, l.z); enseigne.scale.multiplyScalar(1.35); monde.groupe.add(enseigne);
    const X = [2.6, -4.1, 4.9, 0.2], Z = [-2.6, -2.9, -3.9, -5]; await Promise.all(q.l.map(async (c, i) => { const h = borne((c.h || 0.7) * 2.4, 1.1, i ? 3 : 3.6), o = c.o ? fabriquer(c, h) : (await S.modele(c.m, h))?.objet; if (!o || S.monde !== monde) return; const [x, z] = place(X[i], Z[i]); S.poser(o, x, z, l.cap + (X[i] > 0 ? -0.25 : 0.25), 0.18); S.mur(x, z, 0.8); vivre(o, x, z); }));
    const p = await cherPerso(q.q); if (S.monde !== monde) return;
    if (p) { const c = cloner(p.scene); c.updateMatrixWorld(true); const o = normaliser(c, 1.95), [x, z] = place(-1.2, -1.7), mx = new THREE.AnimationMixer(o), jouer = (n) => p.animations.find((a) => a.name === n); S.poser(o, x, z, l.cap, 0.18); S.mur(x, z, 0.5); o.traverse((k) => { if (k.isMesh) k.frustumCulled = false; }); const a = jouer('Wave_One_Hand') || p.animations[0]; if (a) mx.clipAction(a).play(); monde.mixers.push(mx); monde.lointains.push({ o, m: mx, d: 60, x, z }); }
    const [ox, oz] = place(0.6, 2.2); S.objet(ox, oz, 3.6, [lu(m.id) ? 'Retrouver' : 'Découvrir', m.t], () => void decouvrir(l), { icone: 'conte', type: 'histoire', id: m.id });
  }
  async function decouvrir(l) {
    const m = l.m, film = (S.donnees.films || []).some((f) => f.id === m.id), finie = (S.donnees.missions || []).includes(m.id); if (kart.actif) S.quitterKart(); sons.clic();
    if (!lu(m.id)) {
      await S.cinema.jouer({ titre: m.t, sous: `Saison ${+m.id.slice(1, 3)}, épisode ${+m.id.slice(4)}`, eleve: true, plans: [{ p: 'clairiere', l, t: m.a }, { p: 'clairiere', l, i: 1, t: m.b }] });
      S.donnees.contes.push(`grand-${m.id}`); S.gagnerPieces(20); S.garder(); sons.fanfare(); for (const c of ['#ff6b6b', '#ffe35c', '#7fe08a', '#5cb8ff']) S.eclabousser(joueur.x, joueur.y + 2, joueur.z, c, 14); const n = toutes.filter((q) => q.film), f = n.filter((q) => lu(q.m.id)).length; S.bandeau('Une page du monde est revenue !', `${f} sur ${n.length}`);
    }
    const choix = [...(film ? [['Voir le dessin animé', () => S.envoyer('film', { id: m.id })]] : []), ...(finie ? [] : [['Jouer la mission', () => S.missions.lancer(m.id)]]), ['Continuer la route', () => {}]];
    const r = await S.dialogue(m.t, `${m.m}${film ? '' : "\nSon dessin animé arrivera bientôt : la mission, elle, est déjà là !"}`, choix.map((c) => c[0])); choix[r]?.[1]();
  }

  /** Les clairières ouvertes : les films publiés, les missions réussies, et la mission du moment. Un film de plus, un lieu de plus. */
  function agrandir() {
    if (!P) return; const F = new Set((S.donnees.films || []).map((f) => f.id)), R = new Set(S.donnees.missions || []), encours = S.missions?.actuelle?.()?.id, vus = new Set(toutes.map((l) => l.m.id));
    for (const m of liste) { const c = clairieres.get(m.id); if (!c || vus.has(m.id) || !(F.has(m.id) || R.has(m.id) || m.id === encours)) continue; const l = { ...c, m, id: m.id, voir: 170, film: F.has(m.id) }; l.faire = () => clairiere(l); toutes.push(l); lieux.push(l); }
    for (const l of toutes) l.film = F.has(l.m.id); toutes.sort((a, b) => (a.m.id < b.m.id ? -1 : 1)); fondCarte = null;
  }
  let liste = [];
  /** `n` places sur la route, de part et d'autre de la clairière : on les ramasse en kart ou à pied. */
  function places(id, n, plus = 0) {
    const c = clairieres.get(id), x = c.x + Math.sin(c.cap) * 23, z = c.z + Math.cos(c.cap) * 23, r = P.routes[P.proche(x, z).k] || P.routes[1], s = r.lire(x, z).s, l = [];
    for (let i = 0; l.length < n && i < 60; i++) { const d = (i % 2 ? -1 : 1) * (16 + plus * 9 + Math.floor(i / 2) * 27), t = s + d; if (!r.ferme && (t < 5 || t > r.L - 5)) continue; const q = r.sur(t, [0, 1.8, -1.8][i % 3]); l.push([q.x, q.z]); } return l;
  }

  // ---------------------------------------------------------------- la construction
  async function batir(plan) {
    P = plan; monde = S.monde; base = new THREE.Group(); monde.groupe.add(base); for (const x of [morceaux, troncons, bois]) x.clear(); lieux = []; toutes = []; enCours = false; semis = { x: 1e9 }; gazon = { x: 1e9 }; pays = 'terre'; fondCarte = null; cielSuivant = null;
    routeMat ??= revetement(false); circuitMat ??= revetement(true); secteurs = P.routes.flatMap((r, k) => Array.from({ length: Math.ceil(r.L / 60) }, (_, i) => { const q = r.sur(Math.min(r.L, i * 60 + 30)); return [r, k, i * 60, q.x, q.z]; }));
    const especes = ['arbre', 'sapin', 'palmier', 'cerisier', 'buisson']; reserves = {}; pres = {};
    const [mat, mis, eau, ...plantes] = await Promise.all([M.matiereSol('terre'), listeMissions(), M.mer(P, D.STYLES.eau, { rayon: 232 }), ...especes.map((n) => S.arbres(n))]); if (S.monde !== monde) return; solMat = mat; liste = mis; clairieres = clairieresDesMissions(P, mis);
    monde.groupe.add(eau.objet); monde.majs.push(() => eau.suivre(joueur.x, joueur.z)); eau.suivre(joueur.x, joueur.z);
    especes.forEach((n, i) => { reserves[n] = plantes[i].map((o) => new Reserve(base, o, n === 'buisson' ? 130 : 200)); pres[n] = plantes[i].map((o) => new Reserve(base, o, 26, n !== 'buisson')); });
    const roches = (await Promise.all(['rocher-1', 'rocher-4'].map((n) => S.sculpte(n, 1.3)))).filter(Boolean); reserves.rocher = roches.map((o) => new Reserve(base, o, 120)); pres.rocher = roches.map((o) => new Reserve(base, o, 20, true));
    reserves.maison = (await Promise.all([1, 2, 3, 4, 5, 6].map((n) => S.modele(`aventure/maison-${n}`, [6.2, 6.4, 6.8, 6.2, 7, 7.2][n - 1])))).filter(Boolean).map((m) => new Reserve(base, m.objet, 30, false));
    for (const [i, l] of (await Promise.all(PAYS.map((p) => Promise.all([1, 2, 3, 4, 5, 6].map((k) => charger(`/3d/aventure/bord-${p}-${k}.glb`)))))).entries()) { const o = l.map((g) => { g.scene.traverse((x) => { if (x.isMesh) x.material.envMapIntensity = 0.5; }); return g.scene; }); reserves[`bord-${PAYS[i]}`] = o.map((x) => new Reserve(base, x, 24)); pres[`bord-${PAYS[i]}`] = o.map((x) => new Reserve(base, x, 8, true)); }
    for (const [n, k] of [['arret-de-bus', 6], ['puits', 10], ['banc-route', 10]]) { const m = await charger(`/3d/aventure/${n}.glb`).catch(() => null); if (m) { m.scene.traverse((x) => { if (x.isMesh) x.material.envMapIntensity = 0.5; }); reserves[n] = [new Reserve(base, m.scene, k, true)]; } } if (S.monde !== monde) return;
    herbes = await M.touffes([['touffe-herbe', 0.95, 0.75], ['touffe-fleurs', 0.85, 0.8], ['touffe-or', 1, 0.9]]).then((l) => l.map((o) => new Reserve(base, o, 760)));
    // après les clairières gardées pour les épisodes : des maisons, et de grandes choses à regarder
    const pris = {}; for (const m of mis) pris[m.w] = (pris[m.w] || 0) + 1; maisons = []; const poses = creerPoses(S, P);
    for (const p of PAYS) { let grands = 0, haltes = 0; P.clairieres[p].slice(pris[p] || 0).forEach((c, i) => {
      const h = hacher(i, PAYS.indexOf(p) + 50), G = GRANDS[p], tous = G.length + REPERES[p].length;
      if (h < 0.24 || i < 2) { const k = grands++ % tous, grand = G[k], [nom, haut, r] = grand || REPERES[p][k - G.length], l = { ...c, id: `${nom}-${p}-${i}`, voir: grand ? 235 : 190, nu: grand ? 7.5 : 0 }; l.faire = grand ? () => poses.repere(l, grand) : async () => { const o = await S.sculpte(nom, haut); if (o && S.monde === monde) { S.poser(o, c.x, c.z, c.cap, -0.08); if (r) S.mur(c.x, c.z, r); } }; lieux.push(l); }
      else if (h < 0.86) { const t = 0.86 + hacher(i, 3) * 0.2, k = maisons.length % 4; maisons.push({ ...c, sorte: Math.floor(hacher(i, 91) * 6), teinte: MURS[Math.floor(hacher(i, 57) * 6)].map((v) => t * v), plus: k === 0 ? 'puits' : k === 2 ? 'banc-route' : null, dx: k ? -7 : 7 }); }
      else { const k = haltes++, l = { ...c, id: `halte-${p}-${i}`, voir: 175, nu: 10 }; l.faire = () => poses.halte(l, k); lieux.push(l); }
    }); }
    for (const q of P.lieux) { const l = { ...q, voir: 185 }; l.faire = () => quartier(l); lieux.push(l); }
    for (const q of P.restos) { const l = { ...q, id: `resto-${q.pays}`, voir: 185, nu: 11.5 }; l.faire = () => poses.restaurant(l); lieux.push(l); }
    P.circuits.forEach((r, i) => { const d = r.sur(0), l = { id: r.id, x: d.x, z: d.z, voir: 200 }; l.faire = () => circuit(r, i); lieux.push(l); });
    for (const q of P.portes) if (!q.centre) { const l = { id: `porte-${q.id}`, x: q.x, z: q.z, voir: 200 }; l.faire = async () => { S.porte(q.id, q.x, q.z, q.cap, 1.15, 'Entrer'); }; lieux.push(l); }
    biblio = creerBibliotheque(S, P, cherPerso); { const l = { id: 'bibliotheque', ...BIBLIOTHEQUE, voir: 235, nu: 17 }; l.faire = biblio.batir; lieux.push(l); }
    { const l = { id: 'arbre', x: 0, z: 0, voir: 260 }; l.faire = coeur; lieux.push(l); }
    PAYS.forEach((p, i) => { for (const [r, titre, sous] of [[P.routes.find((q) => q.id === `rayon-${p}`), NOM_PAYS[p], `${P.lieux.filter((q) => q.pays === p).length} matières`]]) { const q = r.sur(16, 7), l = { id: `poteau-${p}`, x: q.x, z: q.z, voir: 120 }; l.faire = async () => { const o = await S.sculpte('poteau', 4.2); if (!o || S.monde !== monde) return; S.poser(o, q.x, q.z, q.cap + Math.PI); S.mur(q.x, q.z, 0.4); const t = S.horsFilm(S.texte(titre, sous, S.couleur(p))); t.position.set(q.x, P.hauteur(q.x, q.z) + 5.2, q.z); t.scale.multiplyScalar(0.8); monde.groupe.add(t); }; lieux.push(l); } });
    // la vie : habitants, karts, coffres, maisons ; le ciel ; les voyages et le château
    const V = { neuf: async (n, h) => (NEUFS.includes(n) ? S.sculpte(n, h) : null), S, P, monde, Reserve, UNIVERS, chose, vivre, cherPerso, dire, recarte: () => { fondCarte = null; }, pays: () => pays, dedans: () => !!vie?.dedans(), nuit: () => ciel?.nuit() || 0, decor: (p) => decor(DECOR_PAYS[p]), nuage, replanter: () => { etendre(999); planter(true); } };
    vie = creerVie(V); Object.assign(V, { a: vie.a, noter: vie.noter }); ciel = creerCiel(V); ciel.brume.copy(S.scene.fog.color); voyages = creerVoyages(V);
    for (const q of P.tresors) { const l = { ...q, voir: 105 }; l.faire = () => vie.coffre(q); lieux.push(l); } for (const q of P.quais) { const l = { id: `quai-${q.pays}`, x: q.x, z: q.z, voir: 190 }; l.faire = () => voyages.quai(q); lieux.push(l); } for (const q of P.ballons) { const l = { id: `ballon-${q.pays}`, x: q.x, z: q.z, voir: 190 }; l.faire = () => voyages.terrain(q); lieux.push(l); }
    route?.fermer(); route = creerRoute(S, V); const signes = panneauxDesRoutes(S, V); route.signes(signes); lieux.push(...signes, ...route.lieux()); monde.majs.push(route.maj);
    agrandir(); etendre(999); planter(true); monde.majs.push(maj, vie.maj, voyages.maj, ciel.maj); for (const l of lieux.filter((q) => (q.d = Math.hypot(q.x - joueur.x, q.z - joueur.z)) < 90)) await ouvrir(l);
  }
  /** Une phrase dite par un habitant, un coffre ou un professeur (assets/voix/contes/vie-*.mp3). Sans fichier, le texte suffit. */
  async function dire(nom) {
    voixLa?.stop(); voixLa = null; const tour = ++tourVoix; if (!VOIX.includes(nom)) return;
    const b = await enregistrement(`contes/vie-${nom}`); if (b && tour === tourVoix) voixLa = direSon(b);
  }
  /** Un petit nuage peint une fois pour toutes. */
  function nuage() { if (nuee) return nuee; const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); for (const [a, b, r] of [[32, 40, 20], [54, 30, 26], [80, 34, 24], [100, 42, 17], [64, 44, 20]]) { const d = x.createRadialGradient(a, b, 0, a, b, r); d.addColorStop(0, 'rgba(255,255,255,.9)'); d.addColorStop(0.6, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 128, 64); } return (nuee = new THREE.CanvasTexture(c)); }
  /** Le milieu : l'Arbre-Livre, et la porte pour rentrer. */
  async function coeur() {
    const corps = await S.sculpte('arbre-livre', 40); if (S.monde !== monde) return; S.poser(D.arbreLivre(S.donnees.cristaux, null), 0, 0).visible = !corps; if (corps) S.poser(corps, 0, 0, -0.12, -0.6); S.mur(0, 0, 11);
    for (const p of P.portes.filter((q) => q.centre)) S.porte(p.id, p.x, p.z, p.cap, 1, p.id === 'arbre' ? 'Rentrer' : 'Traverser');
  }
  async function circuit(r, i) {
    const p = r.sur(0), porte = await S.sculpte('piste-depart', 9.4), tribune = await S.sculpte('tribune', 5.6); if (S.monde !== monde) return; if (porte) { S.poser(porte, p.x, p.z, p.cap, -0.1); for (const c of [-5.4, 5.4]) S.mur(p.x + Math.cos(p.cap) * c, p.z - Math.sin(p.cap) * c, 0.8); }
    const q = r.sur(16, 13); if (tribune) { S.poser(tribune, q.x, q.z, q.cap - Math.PI / 2, -0.05); S.mur(q.x, q.z, 4.2); } const t = S.horsFilm(S.texte(r.nom, `${Math.round(r.L)} mètres, 2 tours`, '#d5271f')); t.position.set(p.x, P.hauteur(p.x, p.z) + 11, p.z); t.scale.multiplyScalar(1.3); monde.groupe.add(t);
    const barriere = await S.sculpte('piste-barriere', 1.1); if (barriere && S.monde === monde) { const l = []; for (let s = 24; s < r.L - 20; s += 21) { const a = r.sur(s, -8.2), b = P.proche(a.x, a.z); if (b.d > 6.5) l.push([a.x, P.hauteur(a.x, a.z), a.z, a.cap + Math.PI / 2, 1]); } if (l.length) monde.groupe.add(D.semer(barriere, l)); }
    S.objet(p.x, p.z, 5.2, ['Faire la course', r.nom], () => { monde.piste = r; sons.clic(); S.menus.courses('grand'); }, { icone: 'kart', type: 'course' });
  }

  // ---------------------------------------------------------------- à chaque image
  let tic = 0, cielSuivant = null, melange = 0; const brumeA = new THREE.Color(), brumeB = new THREE.Color();
  function maj(t, dt) {
    if (vie.dedans()) return; tic++; if (tic % 2 === 0) etendre(2); planter(false); if (tic % 10 === 0) veiller();
    if (tic % 30 === 0 && !cielSuivant) { const r = Math.hypot(joueur.x, joueur.z), p = r < 150 ? 'terre' : P.pays(joueur.x, joueur.z); if (p !== pays && !S.transitionEnCours()) { pays = p; const st = D.STYLES[p]; cielSuivant = p; melange = 0; brumeA.copy(ciel.brume); brumeB.set(st.brume); void M.texture(`ciel-${p}`).then((x) => { monde.ciel.material.uniforms.t2.value = x; melange = 0.0001; }); if (!S.jeu.enCourse()) { S.bandeau(NOM_PAYS[p], `${P.lieux.filter((q) => q.pays === p).length} matières à visiter`); sons.ambiance(p); } } }
    if (cielSuivant && melange > 0) { melange = Math.min(1, melange + dt * 0.5); const u = monde.ciel.material.uniforms; u.k.value = melange; ciel.brume.lerpColors(brumeA, brumeB, melange); if (melange >= 1) { u.t.value = u.t2.value; u.k.value = 0; cielSuivant = null; melange = 0; } }
  }

  // ---------------------------------------------------------------- la carte du Grand Monde
  let fondCarte = null; const E = 1000, vers = (x) => (x + RAYON + 60) / (2 * RAYON + 120) * E;
  function dessiner() {
    if (fondCarte) return fondCarte; const c = document.createElement('canvas'); c.width = c.height = E; const x = c.getContext('2d'); x.fillStyle = '#4fb6dc'; x.fillRect(0, 0, E, E); const R = (RAYON - 5) / (2 * RAYON + 120) * E, co = { terre: '#8ccb5e', eau: '#8fdcc4', vent: '#f0cf6a', feu: '#e98a62', air: '#b9a2ec', harmonie: '#f5a9c4' };
    x.save(); x.beginPath(); x.arc(E / 2, E / 2, R, 0, TAU); x.lineWidth = 16; x.strokeStyle = '#fbe7b8'; x.stroke(); x.clip(); PAYS.forEach((p, i) => { const a = i * TAU / 6; x.beginPath(); x.moveTo(E / 2, E / 2); x.arc(E / 2, E / 2, R + 5, Math.PI / 2 - a - TAU / 12, Math.PI / 2 - a + TAU / 12); x.fillStyle = co[p]; x.fill(); });
    const im = 5; x.fillStyle = '#5fc0e4'; for (let i = 0; i < E; i += im) for (let j = 0; j < E; j += im) { const wx = (i + 3) / E * (2 * RAYON + 120) - RAYON - 60, wz = (j + 3) / E * (2 * RAYON + 120) - RAYON - 60; if (Math.hypot(wx, wz) < RAYON - 90 && P.hauteur(wx, wz) < P.mer) { x.beginPath(); x.arc(i + 2, j + 2, 5, 0, TAU); x.fill(); } } x.beginPath(); x.arc(E / 2, E / 2, 28, 0, TAU); x.fillStyle = '#4f9e3c'; x.fill(); x.restore();
    for (const [l, co2, f] of [[13, '#a87846', () => true], [8, '#fff1cf', (r) => !r.circuit], [9, '#e0382e', (r) => r.circuit]]) for (const r of P.routes) { if (!f(r)) continue; x.beginPath(); r.P.forEach(([a, b], i) => (i ? x.lineTo(vers(a), vers(b)) : x.moveTo(vers(a), vers(b)))); if (r.ferme) x.closePath(); x.lineWidth = l; x.lineJoin = 'round'; x.strokeStyle = co2; x.stroke(); }
    for (const l of toutes) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, r = i % 2 ? 4 : 9; x.lineTo(vers(l.x) + Math.sin(a) * r, vers(l.z) - Math.cos(a) * r); } x.closePath(); x.fillStyle = lu(l.m.id) ? '#ffc53d' : '#ffffff'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#8a5a12'; x.stroke(); }
    for (const t of P.tresors) if (vie?.a(t.id)) { x.fillStyle = '#ffc53d'; x.strokeStyle = '#8a5a12'; x.lineWidth = 2; x.fillRect(vers(t.x) - 7, vers(t.z) - 5, 14, 10); x.strokeRect(vers(t.x) - 7, vers(t.z) - 5, 14, 10); }
    return (fondCarte = c);
  }
  /** La petite carte ronde, en haut à droite : quatre cents mètres autour de lui, et la direction de la suite. */
  function mini(x) {
    const joueur = vie?.dedans() ? { ...vie.retour(), cap: Math.PI } : S.joueur, f = dessiner(), k = E / (2 * RAYON + 120), w = 420 * k; x.fillStyle = '#4fb6dc'; x.fillRect(0, 0, 132, 132); x.drawImage(f, vers(joueur.x) - w / 2, vers(joueur.z) - w / 2, w, w, 0, 0, 132, 132); const z = 132 / 420;
    for (const l of P.lieux) { const a = 66 + (l.x - joueur.x) * z, b = 66 + (l.z - joueur.z) * z; if (a < 0 || a > 132 || b < 0 || b > 132) continue; x.fillStyle = '#23324a'; x.beginPath(); x.moveTo(a, b - 7); x.lineTo(a + 7, b); x.lineTo(a + 5, b + 6); x.lineTo(a - 5, b + 6); x.lineTo(a - 7, b); x.fill(); }
    const s = suite(); if (s) { const dx = s.x - joueur.x, dz = s.z - joueur.z, d = Math.hypot(dx, dz), r = Math.min(55, d * z); x.fillStyle = '#ffd23d'; x.strokeStyle = '#23324a'; x.lineWidth = 2; x.beginPath(); x.arc(66 + dx / (d || 1) * r, 66 + dz / (d || 1) * r, 6, 0, TAU); x.fill(); x.stroke(); }
    x.save(); x.translate(66, 66); x.rotate(-joueur.cap + Math.PI); x.fillStyle = '#e8731a'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -9); x.lineTo(7, 7); x.lineTo(0, 3); x.lineTo(-7, 7); x.closePath(); x.fill(); x.stroke(); x.restore();
  }
  /** La prochaine page de l'histoire : le premier film publié qu'il n'a pas encore découvert ici. */
  function suite() { return toutes.find((l) => l.film && !lu(l.m.id)) || null; }

  function carte() {
    if (S.occupe()) return; const joueur = vie.dedans() ? { ...vie.retour(), cap: Math.PI } : S.joueur; S.parle(true); sons.clic(); let p = $('#gcarte'); if (!p) { p = document.createElement('div'); p.id = 'gcarte'; p.innerHTML = '<h1>Le Grand Monde</h1><p id="gsuite"></p><div id="gplan"><div id="gfond"><canvas></canvas><div id="glieux"></div></div></div><div id="gbas"><button id="gmondes">Les autres mondes</button><button id="gtemps"></button><button id="gfermer">Je continue ici</button></div>'; document.body.append(p); }
    const fermer = () => { p.classList.remove('la'); S.parle(false); }, c = p.querySelector('canvas'), x = c.getContext('2d'); c.width = c.height = E; x.drawImage(dessiner(), 0, 0); x.save(); x.translate(vers(joueur.x), vers(joueur.z)); x.rotate(-joueur.cap + Math.PI); x.fillStyle = '#e8731a'; x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, -30); x.lineTo(22, 22); x.lineTo(0, 10); x.lineTo(-22, 22); x.closePath(); x.stroke(); x.fill(); x.restore();
    const n = toutes.filter((l) => l.film), s = suite(); $('#gsuite').textContent = `${(P.longueur / 1000).toFixed(0)} km de routes · ${n.filter((l) => lu(l.m.id)).length} pages sur ${n.length} · ${vie.ouverts()} coffres sur 36 · ${P.lieux.filter((l) => vie.a(`maison-${l.id}`)).length} maisons sur 27`; const L = $('#glieux'); L.replaceChildren();
    const point = (l, nom, classe, couleur, action) => { const b = document.createElement('button'); b.className = classe; b.style.cssText = `left:${vers(l.x) / E * 100}%;top:${vers(l.z) / E * 100}%;--c:${couleur}`; b.innerHTML = S.svg({ gc: 'kart', gs: 'conte', gb: 'vent', gq: 'eau', gp: 'porte', gl: 'livre' }[classe] || 'maison'); const t = document.createElement('b'); t.textContent = nom; b.append(t); b.setAttribute('aria-label', nom); b.onclick = async () => { fermer(); if ((await S.dialogue(nom, 'On y va tout de suite ?', ['Oui, emmène-moi', "Non, j'y vais en kart"])) === 0) void action(); }; L.append(b); };
    for (const b of P.ballons) point({ x: b.x + 34, z: b.z - 40 }, 'Montgolfière', 'gb', '#e08a2c', () => voyager(b.x + Math.sin(b.cap) * 6, b.z + Math.cos(b.cap) * 6, b.cap + Math.PI)); for (const q of P.quais) point(q, 'Bateau', 'gq', '#2864b7', () => voyager(q.x - Math.sin(q.cap) * 3, q.z - Math.cos(q.cap) * 3, q.cap));
    for (const q of P.portes) if (!q.centre || q.id !== 'arbre') point({ x: q.x * (q.centre ? 7 : 3), z: q.z * (q.centre ? 7 : 3) }, S.nomMonde(q.id), 'gp', TEINTES[q.id], () => voyager(q.x + Math.sin(q.cap) * 9, q.z + Math.cos(q.cap) * 9, q.cap + Math.PI));
    point({ x: BIBLIOTHEQUE.x * 4, z: BIBLIOTHEQUE.z * 4 }, 'La bibliothèque', 'gl', '#1f5b45', () => { const [x, z] = biblio.ou(0, 17); return voyager(x, z, BIBLIOTHEQUE.cap + Math.PI); });
    for (const l of P.lieux) { const v = S.donnees.mondes[l.pays].villages.find((q) => q.id === l.id); if (v) point(l, v.nom, 'gm', v.couleur, () => voyager((l.x + l.ex) / 2, (l.z + l.ez) / 2, Math.atan2(l.x - l.ex, l.z - l.ez))); }
    for (const r of P.circuits) point({ x: r.centre[0], z: r.centre[1] }, r.nom, 'gc', '#d5271f', () => { const q = r.sur(-9); return voyager(q.x, q.z, q.cap); }); if (s) point(s, `La suite : ${s.m.t}`, 'gs', '#e8a51a', () => vers2(s));
    $('#gtemps').textContent = ciel.nuit() > 0.4 ? 'Voir le jour' : 'Voir la nuit'; $('#gtemps').onclick = () => { fermer(); ciel.avancer(); };
    $('#gmondes').onclick = () => { fermer(); S.carteDesMondes(); }; $('#gfermer').onclick = fermer; p.classList.add('la'); const G = $('#gplan'), W = $('#gfond').offsetWidth; G.scrollTo(vers(joueur.x) / E * W - G.clientWidth / 2, vers(joueur.z) / E * W - G.clientHeight / 2);
  }
  const vers2 = (l) => voyager(l.x + Math.sin(l.cap) * 13, l.z + Math.cos(l.cap) * 13, l.cap + Math.PI);
  /** Voyage immédiat : l'écran se voile, le nouveau coin se construit, et c'est reparti. */
  async function voyager(x, z, cap) {
    if (S.transitionEnCours() || S.jeu.enCourse()) return; S.transition(true); sons.turbo(); await S.fondu(true); vie.vider(); voyages.abandonner(); Object.assign(joueur, { x, z, cap, vitesse: 0, saut: null }); joueur.y = S.sol(x, z); S.recadrer(); etendre(999); planter(true);
    for (let i = 0; i < 40 && enCours; i++) await new Promise((ok) => setTimeout(ok, 50)); const l = lieux.map((q) => [Math.hypot(q.x - x, q.z - z), q]).filter(([d, q]) => !q.la && d < 70).sort((a, b) => a[0] - b[0])[0]; if (l && !enCours) await ouvrir(l[1]); await S.fondu(false); S.transition(false);
  }

  // ---------------------------------------------------------------- l'histoire de la découverte
  async function intro(encore) {
    const premiere = !S.donnees.contes.includes('grand'); if (!premiere && !encore) return; if (premiere) { S.donnees.contes.push('grand'); S.garder(); }
    await S.cinema.jouer({ titre: 'Le Grand Monde', sous: 'Le voyage de Riko', musique: 'conte', eleve: true, plans: [{ p: 'grand', v: 'contes/grand-1', t: "Autour de l'Arbre-Livre, il y avait autrefois un monde immense." }, { p: 'grand', i: 1, v: 'contes/grand-2', t: 'Le Grand Brumeux a soufflé, et le monde a oublié ses histoires.' }, { p: 'eleve', v: 'contes/grand-3', t: "Mais chaque dessin animé que tu regardes rend une page : un lieu, son décor et ses personnages reviennent." }, { p: 'grand', i: 2, v: 'contes/grand-4', t: `Six pays, vingt-sept maisons et ${Math.floor(P.longueur / 1000)} kilomètres de routes t'attendent. Prends ton kart !` }] });
    const s = suite(); if (!s) return; const film = premiere && s.m.id === 's01e01'; const r = await S.dialogue('Riko', film ? "Tout commence par le premier dessin animé : « La forêt qui oubliait ses noms ». On le regarde ensemble ?" : `La suite de l'histoire t'attend : « ${s.m.t} ». La pastille jaune de la carte te montre où.`, film ? ['Voir le dessin animé', 'Partir en kart'] : ['En route !']);
    if (film && r === 0) S.envoyer('film', { id: s.m.id }); else void S.prendreKart();
  }
  return { bibliotheque: () => biblio, lieu: (debut) => lieux.find((l) => l.id.startsWith(debut)), lieuxDits: (debut) => lieux.filter((l) => l.id.startsWith(debut)).map((l) => [l.x, l.z, l.code]), arret: (i) => P.arrets[i], route: () => route, fermer: () => { ciel?.fermer(); ciel = null; route?.fermer(); route = null; }, dedans: () => !!P && S.monde === monde && !!vie?.dedans(), vie: () => vie, ciel: () => ciel, voyages: () => voyages, plan: () => P, voyagerVers: voyager, maison: (id) => P.lieux.find((l) => l.id === id), circuit: (i) => P.circuits[i], bord: (p, k) => P.bords.filter((b) => b.pays === p && b.sorte === k)[4], hameau: (i) => maisons[i], repere: (nom) => lieux.find((l) => l.id.startsWith(nom)), batir, agrandir, mini, carte, voyager, intro, suite, clairiereDe: (id) => { const c = clairieres.get(id); return c ? { ...c, l: c } : null; }, vers: vers2, places, maisonProche(id) { const c = clairieres.get(id); return P.lieux.reduce((a, b) => (Math.hypot(b.x - c.x, b.z - c.z) < Math.hypot(a.x - c.x, a.z - c.z) ? b : a)); },
    /** Une leçon vient d'être réussie : les maisons ouvertes se redessinent. */
    rafraichir() { for (const l of lieux) if (l.la && l.rang !== undefined) refermer(l); }, pays: () => pays, attente: () => enCours || lieux.some((l) => !l.la && l.d < l.voir), etat: () => ({ pays, morceaux: morceaux.size, troncons: troncons.size, lieux: lieux.length, ouverts: lieux.filter((l) => l.la).map((l) => l.id), episodes: toutes.length }) };
}
