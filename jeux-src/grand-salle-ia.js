// La salle IA du Grand Monde (la maison de l'intelligence artificielle, au pays du Feu) : les sept amis IA, une borne par jeu
// et un grand écran pour les vidéos. Personnages inventés, non officiels (jeux-src/salon-ia.js) ; tout est écrit d'avance.
import * as THREE from 'three';
import { AMIS, NOMS, image } from './salon-ia.js';
import { PIECE } from './aventure-grand.js';

export const BORNES = [['amis-ia', 'Les 7 amis IA', -6.1, 0.2, '#7754BC'], ['chatbot-agent', 'Chatbot ou agent ?', -6.1, 3.2, '#2864B7'], ['atelier-prompt', 'L’atelier du prompt', 6.1, 0.2, '#C2410C'], ['prise-mcp', 'La prise magique du MCP', 6.1, 3.2, '#2E8B57']];
/** Les vidéos de l'écran : le film (quand le livre des histoires l'a), puis des leçons. */
export const FILM = 'ia01', LECONS = [[1, 'Une IA, c’est quoi ?'], [7, 'La bonne question'], [10, 'Mes secrets restent secrets']];
const PLACES = [[-6.5, -4.3], [-5, -4.9], [-3.4, -5.2], [-1.8, -5.3], [1.8, -5.3], [3.4, -5.2], [5, -4.9]];

/** Meuble la salle. `S` : la scène, `G` : le groupe de la pièce, `V` : les outils du Grand Monde. */
export async function meubler(S, V, G) {
  const { monde } = S, charge = new THREE.TextureLoader(), lire = async (a) => { const t = await charge.loadAsync(a).catch(() => null); if (t) t.colorSpace = THREE.SRGBColorSpace; return t; }, mat = (c, plus = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, envMapIntensity: 0.5, ...plus });
  const boite = (g, w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; }, vues = [];
  const objet = (x, z, r, mot, action, plus) => S.objet(PIECE.x + x, PIECE.z + z, r, mot, action, plus);
  // les sept amis : une image qui regarde toujours l'enfant, une bouche qui bouge quand il parle
  await Promise.all(NOMS.map(async (q, i) => {
    const [x, z] = PLACES[i], P = Object.fromEntries(await Promise.all(['pose', 'parle', 'coucou'].map(async (p) => [p, await lire(image(q, p))]))); if (!P.pose) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.pose, fog: false, alphaTest: 0.08, toneMapped: false })), ombre = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.2, depthWrite: false }));
    s.center.set(0.5, 0.02); s.scale.set(1.96, 2.45, 1); s.position.set(x, 0.05, z); ombre.position.set(x, 0.05, z); G.add(s, ombre); S.mur(PIECE.x + x, PIECE.z + z, 0.5); const v = { s, P, i, parle: 0, salut: 0 }; vues.push(v);
    objet(x, z, 2.1, ['Bonjour', AMIS[q].nom], async () => { v.parle = 3.6; S.envoyer('dit', { texte: AMIS[q].salut }); await S.dialogue(AMIS[q].nom, `${AMIS[q].salut}\nPersonnage inventé, non officiel.`, ['À bientôt !']); v.parle = 0; v.salut = 1.4; }, { icone: 'parler', type: 'ami-ia', id: q });
  }));
  await bornes(S, G, BORNES);
  // le grand écran sur pied : le film et les vidéos des leçons
  const tv = new THREE.Group(), noir = mat('#1d2140'), a = await lire('/images/ia-ecran.webp'); tv.position.set(6.5, 0, -3.6); tv.rotation.y = -Math.PI / 3.2; G.add(tv); boite(tv, 0.16, 1.1, 0.16, 0, 0.55, 0, noir); boite(tv, 1.3, 0.08, 0.7, 0, 0.05, 0, noir); boite(tv, 2.5, 1.5, 0.12, 0, 1.8, 0, noir);
  const e = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.32), new THREE.MeshBasicMaterial({ map: a, color: a ? '#fff' : '#7754BC', fog: false, toneMapped: false })); e.position.set(0, 1.8, 0.07); tv.add(e); S.mur(PIECE.x + 6.5, PIECE.z - 3.6, 0.8);
  objet(6.3, -3.2, 2.5, ['Regarder', 'Les vidéos de l’IA'], async () => {
    const L = [...((S.donnees.films || []).some((f) => f.id === FILM) ? [['Le film : C’est quoi, une IA ?', () => S.envoyer('film', { id: FILM })]] : []), ...LECONS.map(([n, t]) => [`Leçon : ${t}`, () => S.envoyer('pierre', { num: n })]), ['Plus tard', () => {}]];
    const r = await S.dialogue('Le grand écran', 'Quelle vidéo veux-tu regarder ?', L.map((x) => x[0]), 'choix'); L[r]?.[1]();
  }, { icone: 'livre', type: 'film', id: FILM });
  monde.majs.push((t, dt = 1 / 60) => { for (const v of vues) { if (v.parle > 0) { v.parle -= dt; } if (v.salut > 0) v.salut -= dt; const p = v.parle > 0 ? (Math.floor(t * 7) % 2 ? 'parle' : 'pose') : v.salut > 0 || (t + v.i * 1.7) % 12 < 1.3 ? 'coucou' : 'pose'; if (v.p !== p) { v.p = p; v.s.material.map = v.P[p] || v.P.pose; } v.s.scale.y = 2.45 * (1 + Math.sin(t * 2.1 + v.i) * 0.012); } });
}

/** Une borne par jeu : l'affiche du jeu sur son écran, deux boutons et une manette. `L` : [[jeu, titre, x, z, couleur], …]. */
export async function bornes(S, G, L) {
  const charge = new THREE.TextureLoader(), lire = async (a) => { const t = await charge.loadAsync(a).catch(() => null); if (t) t.colorSpace = THREE.SRGBColorSpace; return t; }, mat = (c, plus = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, envMapIntensity: 0.5, ...plus });
  const boite = (g, w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  await Promise.all(L.map(async ([id, titre, x, z, couleur]) => {
    const b = new THREE.Group(), c = mat(couleur), noir = mat('#1d2140'), t = await lire(`/affiches/affiche-${id}.webp`); b.position.set(x, 0, z); b.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; G.add(b);
    boite(b, 1.5, 1.1, 0.95, 0, 0.55, 0, c); boite(b, 1.5, 1.75, 0.5, 0, 1.95, -0.22, c); boite(b, 1.34, 1.42, 0.06, 0, 1.98, 0.05, noir); const e = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.22), new THREE.MeshBasicMaterial({ map: t, color: t ? '#fff' : couleur, fog: false, toneMapped: false })); e.position.set(0, 1.98, 0.09); b.add(e);
    boite(b, 1.5, 0.3, 0.62, 0, 2.98, -0.16, mat('#FFC93C', { emissive: '#c98a00', emissiveIntensity: 0.35 })); const tablette = boite(b, 1.4, 0.08, 0.6, 0, 1.13, 0.25, noir); tablette.rotation.x = 0.16;
    for (const [bx, k] of [[0.2, '#E8512F'], [0.45, '#7BD88F']]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 18), mat(k)); r.position.set(bx, 1.2, 0.3); b.add(r); } const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), mat('#d8dcea')), boule = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), mat('#E8512F')); tige.position.set(-0.35, 1.28, 0.28); boule.position.set(-0.35, 1.42, 0.28); b.add(tige, boule);
    S.mur(PIECE.x + x, PIECE.z + z, 0.85); S.objet(PIECE.x + x, PIECE.z + z, 2.7, ['Jouer', titre], () => { S.sons.turbo(); setTimeout(() => S.envoyer('jeu', { id }), 350); }, { icone: 'jeu', type: 'jeu', id });
  }));
}
