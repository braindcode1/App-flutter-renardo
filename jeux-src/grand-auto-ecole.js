// L'auto-école du Grand Monde (la maison de la sécurité) : une borne par jeu, un panneau pour chaque famille, un feu qui change, un petit
// rond-point peint au sol, le kart de l'école et le grand écran des leçons. Et, tout le long des routes, les vrais panneaux à lire.
import * as THREE from 'three';
import { PIECE } from './aventure-grand.js';
import { bornes } from './grand-salle-ia.js';
import { PANNEAUX, FAMILLES, panneau, imagePanneau } from './auto-ecole.js';

export const BORNES = [['panneaux-route', 'Les panneaux de la route', -6.1, 0.2, '#C0392B'], ['permis-riko', 'L’examen du code', -6.1, 3.2, '#2864B7'], ['conduite-riko', 'Ma leçon de conduite', 6.1, 0.2, '#2E8B57'], ['marques-voitures', 'Les marques de voitures', 6.1, 3.2, '#0E7490']];
export const LECONS = [[751, 'Les formes des panneaux'], [756, 'Stop ou cédez le passage ?'], [757, 'La priorité à droite'], [762, 'Comment conduit-on ?']];
/** Un panneau par famille : le plus connu. */
const TYPES = { danger: 'a13a', priorite: 'ab4', interdiction: 'b1', obligation: 'b21b', fin: 'b33', indication: 'c20a', service: 'ce7', plaque: 'm6h' };
const PLACES = [[-6.4, -4.4], [-4.9, -4.9], [-3.4, -5.2], [-1.9, -5.4], [1.9, -5.4], [3.4, -5.2], [4.9, -4.9]];

const charge = new THREE.TextureLoader(), vues = new Map();
const image = (id) => { if (!vues.has(id)) { const t = charge.load(imagePanneau(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; vues.set(id, t); } return vues.get(id); };
const mat = (c, plus = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, envMapIntensity: 0.5, ...plus });
const POTEAU = new THREE.CylinderGeometry(0.055, 0.055, 1, 12), SOCLE = new THREE.CylinderGeometry(0.34, 0.42, 0.14, 20), CARRE = new THREE.PlaneGeometry(1, 1), GRIS = mat('#aab2bc', { metalness: 0.3 }), PIERRE = mat('#d9d2c2');
/** Un panneau officiel sur son poteau : `haut` = hauteur du poteau, `t` = taille de l'image. Il regarde vers +z. */
export function planter(id, haut = 1.5, t = 1.15) {
  const g = new THREE.Group(), p = new THREE.Mesh(POTEAU, GRIS), s = new THREE.Mesh(SOCLE, PIERRE), i = new THREE.Mesh(CARRE, new THREE.MeshBasicMaterial({ map: image(id), alphaTest: 0.3, side: THREE.DoubleSide, toneMapped: false }));
  p.scale.y = haut; p.position.y = haut / 2; p.castShadow = true; s.position.y = 0.07; i.scale.setScalar(t); i.position.set(0, haut + t * 0.36, 0.075); g.add(p, s, i); return g;
}

/** Meuble l'auto-école. `S` : la scène, `V` : les outils du Grand Monde, `G` : le groupe de la pièce. */
export async function meublerEcole(S, V, G) {
  const { monde } = S, objet = (x, z, r, mot, action, plus) => S.objet(PIECE.x + x, PIECE.z + z, r, mot, action, plus), boite = (g, w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  // le rond-point peint au sol, autour du tapis
  const plat = (geo, m, y) => { const p = new THREE.Mesh(geo.rotateX(-Math.PI / 2), m); p.position.y = y; p.receiveShadow = true; G.add(p); return p; }, blanc = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  plat(new THREE.RingGeometry(2.75, 4.5, 64), mat('#58616e', { roughness: 0.95 }), 0.05); plat(new THREE.RingGeometry(4.42, 4.5, 64), blanc, 0.056); plat(new THREE.RingGeometry(2.75, 2.83, 64), blanc, 0.056);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (Math.abs(Math.sin(a / 2 + 0.001)) < 0.2) continue; plat(new THREE.RingGeometry(3.58, 3.66, 6, 1, a - Math.PI / 2, 0.2), blanc, 0.056); } for (let i = 0; i < 5; i++) { const p = plat(new THREE.PlaneGeometry(1.2, 0.2), blanc, 0.058); p.position.set(0, 0.058, 2.95 + i * 0.34); }
  await bornes(S, G, BORNES);
  // un panneau par famille : la forme et la couleur disent déjà tout
  FAMILLES.filter((f) => TYPES[f.id]).slice(0, PLACES.length).forEach((f, i) => { const [x, z] = PLACES[i], g = planter(TYPES[f.id]), p = panneau(TYPES[f.id]); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x * 0.5, 7); G.add(g); S.mur(PIECE.x + x, PIECE.z + z, 0.4); objet(x, z, 1.7, ['Apprendre', f.titre], async () => { await S.dialogue(f.titre, `${f.regle} Celui-ci : ${p.nom}.`, ['Compris !']); }, { icone: 'livre', type: 'famille-panneaux', id: f.id }); });
  // le feu tricolore : il change vraiment
  const feu = new THREE.Group(), lampes = [['#ff3b30', 2.62], ['#ff9f0a', 2.17], ['#30d158', 1.72]].map(([c, y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.set(0, y, 0.17); m.vive = new THREE.Color(c); feu.add(m); return m; }), eteint = new THREE.Color('#39414f');
  boite(feu, 0.52, 1.5, 0.3, 0, 2.17, 0, mat('#1d2433')); const mats = new THREE.Mesh(POTEAU, mat('#39414f')); mats.scale.y = 1.5; mats.position.y = 0.75; feu.add(mats); feu.position.set(-3.1, 0, 5.2); feu.rotation.y = Math.PI * 0.85; G.add(feu); S.mur(PIECE.x - 3.1, PIECE.z + 5.2, 0.4);
  objet(-3.1, 5.2, 1.8, ['Écouter', 'Le feu tricolore'], async () => { await S.dialogue('Le feu tricolore', 'Rouge : on s’arrête. Orange : on s’arrête si on le peut. Vert : on passe, en regardant quand même.', ['Compris !']); }, { icone: 'livre', type: 'feu' });
  // le kart de l'école, garé dans le rond-point
  void S.modele('circuit/kart-renardeau', 1.05).then((k) => { if (!k || S.monde !== monde) return; k.objet.position.set(3.55, 0.06, 1.1); k.objet.rotation.y = 0.3; G.add(k.objet); S.mur(PIECE.x + 3.55, PIECE.z + 1.1, 0.85); }).catch(() => {});
  // le grand écran des leçons
  const tv = new THREE.Group(), noir = mat('#1d2140'); tv.position.set(6.6, 0, -3.7); tv.rotation.y = -Math.PI / 3.2; G.add(tv); boite(tv, 0.16, 1.1, 0.16, 0, 0.55, 0, noir); boite(tv, 1.3, 0.08, 0.7, 0, 0.05, 0, noir); boite(tv, 2.5, 1.5, 0.12, 0, 1.8, 0, noir); const vue = await charge.loadAsync('/images/code-ceinture.webp').catch(() => null); if (vue) vue.colorSpace = THREE.SRGBColorSpace;
  const e = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.32), new THREE.MeshBasicMaterial({ map: vue, color: vue ? '#fff' : '#2864B7', fog: false, toneMapped: false })); e.position.set(0, 1.8, 0.07); tv.add(e); S.mur(PIECE.x + 6.6, PIECE.z - 3.7, 0.8);
  objet(6.4, -3.3, 2.5, ['Regarder', 'Les leçons du code'], async () => { const L = [...LECONS.map(([n, t]) => [t, () => S.envoyer('pierre', { num: n })]), ['Plus tard', () => {}]], r = await S.dialogue('Le grand écran', 'Quelle leçon veux-tu voir ?', L.map((x) => x[0]), 'choix'); L[r]?.[1](); }, { icone: 'livre', type: 'film', id: 'code' });
  monde.majs.push((t) => { const k = t % 11, n = k < 5 ? 0 : k < 9.5 ? 2 : 1; lampes.forEach((l, i) => l.material.color.copy(i === n ? l.vive : eteint)); });
}

const VILLAGE = ['a13a', 'c20a', 'b30', 'a2b', 'c6', 'ce23'];
/** Tous les autres : en roulant assez longtemps, on les croise tous. Les plus courants reviennent souvent. */
const AILLEURS = PANNEAUX.filter((p) => !/^a1[ab]$/.test(p.id)).map((p) => p.id), SOUVENT = ['ab4', 'ab1', 'ab3a', 'c1a', 'b30', 'a13a', 'c20a', 'ab4', 'b14', 'ce15g'];
/** Les panneaux au bord des routes : un virage est annoncé par un panneau de virage, un village par un panneau de village. On s'approche, on lit. */
export function panneauxDesRoutes(S, V) {
  const { P } = V, L = []; let iv = 0, ir = 0, is = 0, n2 = 0;
  P.routes.filter((r) => !r.circuit).forEach((r, k) => { for (let s = 52, n = k; s < r.L - 40; s += 64, n++) {
    const sens = n % 2 ? 1 : -1, q = r.sur(s, sens * 6.6), d = Math.hypot(q.x, q.z); if (P.proche(q.x, q.z).d < 5.6 || P.terre(q.x, q.z) < 4 || P.hauteur(q.x, q.z) < 1.6 || P.ronds.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 27) || P.parkings.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 23) || P.platsPres(q.x, q.z).some((p) => Math.hypot(p.x - q.x, p.z - q.z) < p.r + 1.6)) continue; // sens −1 : on roule dans le sens de la route, le panneau est à droite
    const b = r.sur(s - sens * 42), e = Math.atan2(Math.sin(b.cap - q.cap), Math.cos(b.cap - q.cap)), pres = P.lieux.some((l) => Math.hypot(l.ex - q.x, l.ez - q.z) < 70), id = Math.abs(e) > 0.34 ? (e > 0 ? 'a1b' : 'a1a') : pres || d < 120 ? VILLAGE[iv++ % VILLAGE.length] : n2++ % 3 === 2 ? SOUVENT[is++ % SOUVENT.length] : AILLEURS[ir++ % AILLEURS.length], p = panneau(id);
    const l = { id: `panneau-${r.id}-${s}`, x: q.x, z: q.z, voir: 95, code: id };
    l.faire = async () => { const g = planter(id, 1.9, 1.5); S.poser(g, q.x, q.z, q.cap + (sens < 0 ? Math.PI : 0)); S.mur(q.x, q.z, 0.3); S.objet(q.x, q.z, 2.7, ['Lire', 'Un panneau'], async () => { const neuf = !V.a(`panneau-${id}`); await S.dialogue(p.nom, p.sens, ['Compris !']); if (neuf) { V.noter(`panneau-${id}`); S.gagnerPieces(3); const n = PANNEAUX.filter((x) => V.a(`panneau-${x.id}`)).length; S.bandeau('Un panneau de plus !', `${n} panneau${n > 1 ? 'x' : ''} appris sur la route`); } }, { icone: 'livre', type: 'panneau', id }); };
    L.push(l);
  } });
  return L;
}
