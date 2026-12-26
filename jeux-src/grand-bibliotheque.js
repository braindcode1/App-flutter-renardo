// La bibliothèque de Riko dans le Grand Monde, au pied de l'Arbre-Livre : un bâtiment coiffé d'un livre ouvert, un livre
// géant par rayon qui tournent autour, des livres-oiseaux dans le ciel, et sept pupitres : un par famille d'histoires.
// Tout est dessiné ici, en quelques morceaux ; seules les couvertures sont une image (/aventure/bibliotheque.webp, faite par
// tool/livres/planche_monde.py). On lit dans l'application : S.envoyer('bibliotheque', { famille }).
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { charger, normaliser } from './commun.js';
import { sons } from './circuit-sons.js';
import { BIBLIOTHEQUE as LIEU } from './aventure-grand.js';


const COLONNES = 8, RANGS = 5;
/** Les rayons, dans l'ordre de la planche des couvertures : [couleur du dos]. */
export const DOS = ['#D7263D', '#1B1B2F', '#1F6FD0', '#3E8E2F', '#4B3B78', '#A8480F', '#2C7A4B', '#0B6E99', '#8A5A12', '#0E7C7B', '#B8336A', '#C8511B', '#B07A00', '#34568B', '#C0392B', '#8E4FB0', '#C2407E', '#D9602B', '#5B3CC4', '#C2347B', '#1C6E5A', '#3A56B8', '#7A5A1E', '#3D4DB7', '#3F9A3A', '#D4447A', '#9A5B12', '#6C5BB8', '#14809C', '#137A8B', '#24508F', '#8A3FA0', '#4B7F1B', '#B3261E', '#1D4E9E', '#3C4F76', '#0B7A75'], N = DOS.length;
/** Les sept familles : [identifiant, nom, ce qu'on y trouve, rang de sa couverture sur la planche]. */
export const FAMILLES = [
  ['histoires', 'Les histoires', 'des héros, des mangas et des enquêtes', 0], ['contes', 'Contes et fables', 'des princesses, des dragons et La Fontaine', 5], ['chansons', 'Les chansons', 'des paroles qui s’allument en musique', 25],
  ['cantine', 'La cantine', 'des recettes à raconter et à cuisiner', 11], ['apprendre', 'Apprendre', 'les nombres, les sciences et les langues', 7], ['monde', 'Le monde', 'les pays, les fêtes et les châteaux', 9], ['jeux', 'Les jeux', 'des énigmes, des mots cachés et des coloriages', 18],
];
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);

/** Une forme peinte, prête à être fondue avec les autres. */
function peint(geo, couleur, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo, c = C(couleur), n = g.attributes.position.count, t = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(t, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(t, 3)); g.deleteAttribute('uv'); return g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
}
const boite = (l, h, p, c, ...o) => peint(new THREE.BoxGeometry(l, h, p), c, ...o);
const rond = (r1, r2, h, n, c, ...o) => peint(new THREE.CylinderGeometry(r1, r2, h, n), c, ...o);
/** Un livre debout, dos à gauche : deux plats, un dos rond, la tranche de pages. */
function livre(l, h, e, c) {
  return [boite(l, h, e * 0.14, c, 0, 0, e * 0.43), boite(l, h, e * 0.14, c, 0, 0, -e * 0.43), peint(new THREE.CylinderGeometry(e / 2, e / 2, h, 10, 1, false, Math.PI, Math.PI), c, -l / 2 + 0.02, 0, 0), boite(l * 0.95, h * 0.95, e * 0.72, '#fff6e0', -l * 0.015, 0, 0)];
}
const place = (liste, x, y, z, ry = 0, rz = 0, rx = 0) => liste.map((g) => g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)));

/** Une pile de livres couchés : les colonnes de la façade. */
function pile(x, z, bas, haut, graine) {
  const o = []; let y = bas, i = graine; while (y < haut - 0.2) { const e = 0.42 + ((i * 7) % 5) * 0.07, l = 1.5 + ((i * 5) % 4) * 0.1; o.push(boite(l, e * 0.16, l * 0.92, DOS[i * 4 % N], x, y + e * 0.08, z, 0, ((i * 3) % 7 - 3) * 0.05), boite(l * 0.94, e * 0.68, l * 0.86, '#fff1d2', x, y + e / 2, z, 0, ((i * 3) % 7 - 3) * 0.05), boite(l, e * 0.16, l * 0.92, DOS[i * 4 % N], x, y + e * 0.92, z, 0, ((i * 3) % 7 - 3) * 0.05)); y += e; i++; }
  return o;
}

function batiment() {
  const o = [], bois = '#8a5128', clair = '#c98b4e', mur = '#ffedc9', vert = '#1f5b45';
  o.push(rond(11.4, 11.6, 0.3, 40, '#e0b878', 0, 0.63, 0.6), rond(10, 10.1, 0.3, 40, '#eccb91', 0, 0.68, 0), rond(8.9, 9, 0.3, 40, '#f6ddac', 0, 0.73, -0.4)); // la place ronde, presque à plat : on marche dessus
  o.push(boite(12.4, 7.4, 7.6, mur, 0, 4.4, -2.4), boite(13, 0.6, 8.2, clair, 0, 1.1, -2.4), boite(13.2, 0.7, 8.4, clair, 0, 8.2, -2.4), boite(13.4, 0.22, 8.6, bois, 0, 8.62, -2.4));
  for (const [x, z, g] of [[-6, 1.7, 1], [6, 1.7, 6], [-2.95, 1.9, 12], [2.95, 1.9, 17], [-6, -6.3, 9], [6, -6.3, 3]]) o.push(...pile(x, z, 0.85, 7.9, g));
  // deux grandes étagères dans la façade, pleines de livres
  for (const c of [-1, 1]) {
    const X = c * 4.48; o.push(boite(2.0, 5.4, 0.12, '#5a3216', X, 4.3, 1.44)); for (let r = 0; r < 4; r++) { o.push(boite(2.05, 0.12, 0.62, bois, X, 1.72 + r * 1.36, 1.7)); let x = -0.94, i = r * 7 + (c > 0 ? 3 : 0); while (x < 0.86) { const l = 0.15 + (i * 5 % 4) * 0.035, h = 0.86 + (i * 3 % 5) * 0.07; if (i % 11 !== 9) o.push(boite(l, h, 0.42, DOS[(i * 5 + r) % N], X + x + l / 2, 1.78 + r * 1.36 + h / 2, 1.7)); x += l + 0.015; i++; } }
  }
  // le porche : une arche, et la nuit chaude derrière la porte
  o.push(boite(3.9, 0.5, 0.9, clair, 0, 6.5, 1.75), peint(new THREE.TorusGeometry(1.82, 0.24, 8, 24, Math.PI), clair, 0, 4.2, 1.56), boite(0.44, 3.5, 0.5, clair, -1.82, 2.5, 1.56), boite(0.44, 3.5, 0.5, clair, 1.82, 2.5, 1.56));
  // les fenêtres des côtés et leur cadre
  for (const c of [-1, 1]) for (const z of [-4.4, -1]) o.push(peint(new THREE.TorusGeometry(0.98, 0.17, 8, 24), clair, c * 6.24, 4.9, z, 0, Math.PI / 2));
  // le toit : un livre ouvert, posé à cheval, sa tranche de pages et son dos rond
  const A = 0.52, L = 8.5; for (const c of [-1, 1]) { const m = (l, h, p, k, d) => boite(l, h, p, k, c * (Math.cos(A) * L / 2 - Math.sin(A) * -d), 12.9 - Math.sin(A) * L / 2 + Math.cos(A) * d, -2.4, 0, 0, -c * A); o.push(m(L, 0.3, 11, vert, 0.62), m(L * 0.955, 0.34, 10.3, '#fff6e0', 0.3), m(L * 0.955, 0.1, 10.34, '#ead9b4', 0.12), m(L * 0.955, 0.22, 10.3, '#fffaf0', -0.04), m(L * 0.9, 0.06, 0.34, '#f2b33d', 0.8)); }
  o.push(peint(new THREE.CylinderGeometry(0.62, 0.62, 11, 16), vert, 0, 13.25, -2.4, Math.PI / 2), ...[-7.4, -4.9, 0.1, 2.6].map((z) => peint(new THREE.CylinderGeometry(0.66, 0.66, 0.3, 16), '#f2b33d', 0, 13.25, z, Math.PI / 2)));
  { const T = new THREE.Shape([[-6.25, 8.6], [6.25, 8.6], [0, 12.35]].map(([x, y]) => new THREE.Vector2(x, y))); o.push(peint(new THREE.ExtrudeGeometry(T, { depth: 8.4, bevelEnabled: false }), mur, 0, 0, -6.6), peint(new THREE.TorusGeometry(0.98, 0.18, 8, 28), clair, 0, 10.1, 1.86), peint(new THREE.CircleGeometry(0.95, 28), '#1f5b45', 0, 10.1, 1.84)); for (const c of [-1, 1]) o.push(boite(0.62, 0.07, 0.84, '#fffaf0', c * 0.29, 10.1, 1.95, Math.PI / 2, 0, 0), boite(0.03, 0.62, 0.02, '#c9a86a', c * 0.02, 10.1, 2.0)); } // le pignon, et son médaillon : un livre ouvert
  // le marque-page qui pend, les lanternes
  o.push(boite(0.7, 3.6, 0.08, '#e0315b', 3.1, 9.7, 3.2)); for (const c of [-1, 1]) o.push(rond(0.05, 0.05, 1.1, 6, '#5a3216', c * 2.95, 8.3, 3.1), rond(0.12, 0.3, 0.2, 8, '#5a3216', c * 2.95, 7.8, 3.1));
  return mergeGeometries(o);
}

let planche = null;
const couvertures = () => (planche ??= new THREE.TextureLoader().loadAsync('/aventure/bibliotheque.webp').then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }).catch(() => null));
/** La grande salle, aperçue par la porte : des rayonnages dorés jusqu'en haut, et un tapis rouge. */
function salle() {
  const o = [new THREE.PlaneGeometry(3.3, 3.5).translate(0, 2.5, 1.42), new THREE.CircleGeometry(1.66, 24, 0, Math.PI).translate(0, 4.24, 1.42)].map((g) => peint(g, '#8a4a1c')), chaud = C('#ffc46b');
  o.push(peint(new THREE.CircleGeometry(1.0, 28), '#e8a24a', 0, 3.1, 1.425), peint(new THREE.CircleGeometry(0.72, 28), '#ffe2a0', 0, 3.1, 1.427), boite(3.3, 0.5, 0.02, '#c98b4e', 0, 1.0, 1.43), boite(1.1, 0.5, 0.02, '#c0392b', 0, 1.0, 1.44));
  for (let r = 0; r < 7; r++) { const y = 1.36 + r * 0.62, w = y < 3.7 ? 1.62 : Math.sqrt(Math.max(0, 1.6 ** 2 - (y + 0.5 - 4.24) ** 2)) - 0.02; if (!(w > 0.3)) continue; o.push(boite(w * 2, 0.05, 0.03, '#5a2c0e', 0, y, 1.44)); for (let x = -w, i = r * 5; x < w - 0.1; i++) { const l = 0.09 + (i * 5 % 4) * 0.022, h = 0.4 + (i * 3 % 5) * 0.033, X = x + l / 2; if (!(Math.abs(X) < 0.98 && Math.hypot(X, y + 0.3 - 3.1) < 1.12)) o.push(boite(l, h, 0.03, C(DOS[(i * 5 + r) % N]).lerp(chaud, 0.38), X, y + 0.03 + h / 2, 1.44)); x += l + 0.012; } }
  return mergeGeometries(o);
}
/** Un plan avec la couverture numéro `i` de la planche. */
function face(l, h, i) { const g = new THREE.PlaneGeometry(l, h), u = g.attributes.uv, a = i % COLONNES, b = Math.floor(i / COLONNES); for (let k = 0; k < 4; k++) u.setXY(k, (a + u.getX(k)) / COLONNES, 1 - (b + 1 - u.getY(k)) / RANGS); return g; }

export function creerBibliotheque(S, plan, cherPerso) {
  const L = LIEU, sc = Math.sin(L.cap), cc = Math.cos(L.cap), ou = (x, z) => [L.x + cc * x + sc * z, L.z - sc * x + cc * z], jeter = (o) => { o.traverse((m) => { m.userData.jeter = true; }); return o; };
  const film = { portes: 0 }; let ailes = null;

  async function batir() {
    const monde = S.monde, la = () => S.monde === monde, tex = await couvertures(); if (!la()) return; const sol = plan.hauteur(L.x, L.z), G = new THREE.Group(), peinture = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, envMapIntensity: 0.5 });
    const corps = new THREE.Mesh(batiment(), peinture); corps.castShadow = corps.receiveShadow = true; G.add(corps);
    const lueur = (c, i = 1.1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });
    const dore = new THREE.Mesh(mergeGeometries([...[-1, 1].flatMap((c) => [-4.4, -1].map((z) => new THREE.CircleGeometry(0.95, 24).toNonIndexed().rotateY(c * Math.PI / 2).translate(c * 6.23, 4.9, z)))]), lueur('#ffc766', 0.75)); G.add(dore);
    G.add(new THREE.Mesh(salle(), new THREE.MeshBasicMaterial({ vertexColors: true })));
    const lampes = new THREE.Mesh(mergeGeometries([-1, 1].map((c) => new THREE.SphereGeometry(0.36, 16, 12).translate(c * 2.95, 7.42, 3.1))), lueur('#ffd88a', 1.6)); G.add(lampes);
    // la porte à deux battants : elle s'ouvre quand on s'approche
    const battants = [-1, 1].map((c) => { const p = new THREE.Group(), m = new THREE.Mesh(mergeGeometries([boite(1.62, 3.5, 0.16, '#1f5b45', -c * 0.81, 2.45, 0), boite(1.2, 1.3, 0.06, '#2f7a5c', -c * 0.81, 3.2, 0.1), boite(1.2, 1.1, 0.06, '#2f7a5c', -c * 0.81, 1.65, 0.1), peint(new THREE.SphereGeometry(0.11, 10, 8), '#f2b33d', -c * 1.4, 2.5, 0.18)]), peinture); m.castShadow = true; p.add(m); p.position.set(c * 1.62, 0, 1.6); G.add(p); return p; });
    // un grand livre par rayon : ils font la ronde
    const ronde = new THREE.Group(), R = 12.6, dosG = [], facesG = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, y = 10.2 + Math.sin(a * 3) * 1.5, m = [Math.sin(a) * R, y, Math.cos(a) * R, a, Math.sin(i * 2.4) * 0.09]; dosG.push(...place(livre(1.95, 2.6, 0.42, DOS[i]), ...m)); facesG.push(...place([face(1.9, 2.54, i).toNonIndexed().translate(0, 0, 0.215)], ...m)); }
    const tours = new THREE.Mesh(mergeGeometries(dosG), peinture); tours.castShadow = true; ronde.add(tours); const papier = new THREE.MeshStandardMaterial({ map: tex, color: tex ? '#ffffff' : '#fff6e0', roughness: 0.6, envMapIntensity: 0.4 }); ronde.add(new THREE.Mesh(mergeGeometries(facesG), papier)); ronde.position.z = -1.6; G.add(ronde);
    jeter(G); S.poser(G, L.x, L.z, L.cap, -0.74); for (const [x, z, r] of [[-3.6, -3, 4.2], [3.6, -3, 4.2], [0, -3, 4.4], [-6, 1.7, 1.1], [6, 1.7, 1.1], [-2.95, 1.9, 0.9], [2.95, 1.9, 0.9], [-4.5, 1.5, 0.9], [4.5, 1.5, 0.9]]) S.mur(...ou(x, z), r);
    const enseigne = S.horsFilm(S.texte('La bibliothèque de Riko', 'des histoires à découvrir', '#1f5b45')); enseigne.position.set(L.x, sol + 16.6, L.z); enseigne.scale.multiplyScalar(1.45); monde.groupe.add(enseigne);

    // sept pupitres en arc : les familles d'histoires
    const pied = mergeGeometries([rond(0.62, 0.78, 0.22, 20, '#c98b4e', 0, 0.11, 0), rond(0.17, 0.26, 1.1, 12, '#8a5128', 0, 0.72, 0), boite(1.5, 0.12, 1.05, '#c98b4e', 0, 1.36, 0, 0.42), boite(0.74, 0.1, 0.96, '#fffaf0', -0.37, 1.47, 0.0, 0.42, 0, 0.1), boite(0.74, 0.1, 0.96, '#fffaf0', 0.37, 1.47, 0.0, 0.42, 0, -0.1)]);
    const flottants = FAMILLES.map(([id, nom, mot, k], i) => {
      const a = (i - 3) * 0.335, x = Math.sin(a) * 13.4, z = Math.cos(a) * 13.4 - 2.4, [X, Z] = ou(x, z), o = new THREE.Group(), p = new THREE.Mesh(pied, peinture); p.castShadow = p.receiveShadow = true; o.add(p); const n = k, b = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(livre(1.35, 1.8, 0.3, DOS[n])), peinture), f = new THREE.Mesh(face(1.31, 1.75, n).translate(0, 0, 0.155), papier); m.castShadow = true; b.add(m, f); b.position.y = 2.75; o.add(b);
      jeter(o); S.poser(o, X, Z, L.cap + a * 0.8, -0.03); S.mur(X, Z, 0.7); S.objet(...ou(Math.sin(a) * 14.6, Math.cos(a) * 14.6 - 2.4), 1.7, ['Lire', nom], () => ouvrirFamille(id, nom, mot), { icone: 'livre', type: 'livres', famille: id }); return b;
    });
    S.objet(...ou(0, 4.2), 2.6, ['Entrer', 'La bibliothèque de Riko'], entrer, { icone: 'livre', type: 'bibliotheque' });
    ailes = oiseaux(peinture); G.add(ailes.objet);
    monde.majs.push((t, dt) => {
      const d = Math.hypot(S.joueur.x - L.x, S.joueur.z - L.z); if (d > 150 && !S.cinema.actif()) return; ronde.rotation.y = t * 0.09; ronde.position.y = Math.sin(t * 0.7) * 0.25; ailes.maj(t); lampes.material.emissiveIntensity = 1.5 + Math.sin(t * 2.3) * 0.25;
      const [px, pz] = ou(0, 4), but = Math.max(film.portes, Math.hypot(S.joueur.x - px, S.joueur.z - pz) < 6 ? 1 : 0), k = Math.min(1, (dt || 0.016) * 2.6); battants.forEach((b, i) => { b.rotation.y += ((i ? 1 : -1) * 1.9 * but - b.rotation.y) * k; });
      flottants.forEach((b, i) => { b.position.y = 2.75 + Math.sin(t * 1.5 + i) * 0.1; b.rotation.y = Math.sin(t * 0.8 + i * 1.3) * 0.32; });
    });
    // Riko attend à côté de la porte et fait signe
    const p = await cherPerso('riko').catch(() => null); if (!p || !la()) return; const c = cloner(p.scene); c.updateMatrixWorld(true); const o = normaliser(c, 1.95), [rx, rz] = ou(2.5, 6), mx = new THREE.AnimationMixer(o), geste = (n) => p.animations.find((a) => a.name === n); S.poser(o, rx, rz, L.cap - 0.25, 0.13); S.mur(rx, rz, 0.5); o.traverse((k) => { if (k.isMesh) k.frustumCulled = false; }); const an = geste('Wave_One_Hand') || p.animations[0]; if (an) mx.clipAction(an).play(); monde.mixers.push(mx); monde.lointains.push({ o, m: mx, d: 70, x: rx, z: rz });
    S.objet(...ou(2.5, 7), 1.6, ['Parler', 'Riko, le bibliothécaire'], () => presenter(true), { icone: 'coeur', type: 'ami' });
  }

  /** Des livres ouverts qui battent des ailes, en deux vols qui se croisent. */
  function oiseaux(matiere) {
    const n = 16, aile = (c) => mergeGeometries([boite(0.86, 0.05, 1.15, '#fffaf0', c * 0.43, 0.05, 0), boite(0.92, 0.05, 1.24, '#ffffff', c * 0.46, 0, 0)]), O = new THREE.Group(), I = [-1, 1].map((c) => { const m = new THREE.InstancedMesh(aile(c), matiere.clone(), n); m.frustumCulled = false; m.userData.jeter = true; for (let i = 0; i < n; i++) m.setColorAt(i, C(DOS[i * 5 % N]).lerp(C('#ffffff'), 0.35)); O.add(m); return m; }), q = new THREE.Object3D(), w = new THREE.Object3D(); q.rotation.order = 'YXZ'; q.add(w);
    return { objet: O, maj(t) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, a = s * t * (0.2 + (i % 5) * 0.012) + i / n * TAU, R = 15 + (i % 4) * 2.1, y = 14.5 + (i % 6) * 1.25 + Math.sin(t * 0.8 + i) * 0.9; q.position.set(Math.sin(a) * R, y, Math.cos(a) * R - 2); q.rotation.set(Math.sin(t * 0.8 + i) * -0.16, a + s * Math.PI / 2, s * 0.28); const b = 0.28 + Math.sin(t * 6.5 + i * 1.7) * 0.62; [-1, 1].forEach((c, k) => { w.rotation.z = c * b; q.updateMatrixWorld(true); I[k].setMatrixAt(i, w.matrixWorld); }); } for (const m of I) m.instanceMatrix.needsUpdate = true; } };
  }

  const lire = (quoi) => { sons.eclat(); S.geste('Agree_Gesture'); setTimeout(() => S.envoyer('bibliotheque', quoi), 350); };
  async function ouvrirFamille(id, nom, mot) { sons.clic(); if ((await S.dialogue(nom, `Ici, tu trouveras ${mot}.`, ['Choisir un livre', 'Plus tard'])) === 0) lire({ famille: id }); }
  async function entrer() {
    sons.clic(); if (!S.donnees.contes.includes('bibliotheque')) return presenter(); const r = await S.dialogue('La bibliothèque de Riko', 'Que veux-tu lire aujourd’hui ?', ['Choisir un livre', 'Mes livres', 'Revoir le petit film']); if (r === 0) lire({}); else if (r === 1) lire({ famille: 'mes-livres' }); else if (r === 2) void presenter(true);
  }
  /** Le petit film : Riko présente sa bibliothèque. */
  async function presenter(encore) {
    if (S.kart.actif) S.quitterKart(); film.portes = 0; await S.cinema.jouer(FILM); film.portes = 0;
    if (!S.donnees.contes.includes('bibliotheque')) { S.donnees.contes.push('bibliotheque'); S.gagnerPieces(20); S.garder(); sons.fanfare(); }
    if ((await S.dialogue('Riko', 'Alors, quelle histoire va te choisir ?', ['Choisir un livre', 'Je me promène encore'])) === 0) lire({});
  }
  const plans = (i, t, d) => ({ p: 'bibliotheque', i, t, v: `contes/bibliotheque-${i + 1}`, l: L, film, d });
  const FILM = { titre: 'La bibliothèque de Riko', sous: 'Des histoires plein les étagères', musique: 'conte', plans: [
    plans(0, 'Au pied de l’Arbre-Livre, il y a une maison dont le toit est un livre ouvert.'), plans(1, 'Ici, les histoires ne dorment jamais. Elles volent, elles tournent, elles attendent quelqu’un.'),
    plans(2, 'Des héros, des princesses, des fables, des chansons et des recettes : sept pupitres, sept univers.'), plans(3, 'Bonjour ! Moi, c’est Riko, et voici ma bibliothèque. Choisis un livre, tourne les pages, et écoute.'),
    plans(4, 'Pousse la porte. Une histoire a déjà ton nom sur le bout de la langue.'),
  ] };
  return { batir, presenter, entrer, film: FILM, ou };
}

/** Les cinq regards du film, pour le cinéma de l'aventure (aventure-cinema.js). */
export function regard(k, c, p) {
  const l = p.l, s = Math.sin(l.cap), q = Math.cos(l.cap), y = c.sol(l.x, l.z), P = (x, h, z) => V(l.x + q * x + s * z, y + h, l.z - s * x + q * z), m = (a, b) => a + (b - a) * k; if (p.film) p.film.portes = p.i >= 4 ? 1 : 0;
  return [
    () => ({ pos: P(m(-20, -8), m(5, 11), m(38, 30)), vise: P(0, m(6, 8), 0), fov: 46 }), () => ({ pos: P(m(17, 6), m(9, 13.5), m(17, 23)), vise: P(m(4, -2), 11.6, 4), fov: 48 }),
    () => ({ pos: P(m(-10, 10), 3.4, m(17, 17)), vise: P(m(-6.5, 6.5), 2.7, 8), fov: 44 }), () => ({ pos: P(m(3.6, 1.9), m(1.9, 2.1), m(12.4, 11)), vise: P(m(2.5, 2.4), 1.12, 5), fov: 36 }), () => ({ pos: P(m(-0.8, 0), m(3.4, 2.6), m(9.7, 6)), vise: P(0, m(3.8, 2.4), 0), fov: 48 }),
  ][p.i]();
}
