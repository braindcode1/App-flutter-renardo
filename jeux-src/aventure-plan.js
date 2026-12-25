// Le plan des mondes de l'aventure « Riko et les six éléments », sans aucun dessin : où sont les villages, les
// chemins, le temple, les îlots, et la hauteur du sol en chaque point. Testé par aventure-plan.test.mjs.
// Repère : y vers le haut, Renardeau arrive au sud (z positif) et marche vers le nord (z négatif). Mètres.

// `vent` et `air` sont d'anciens noms, gardés car ils sont écrits dans les sauvegardes : `vent` est le monde de l'Air,
// `air` celui de l'Éther (le ciel des étoiles), et `harmonie` le jardin du sixième élément, l'Amour.
export const ELEMENTS = ['terre', 'feu', 'eau', 'vent', 'air'];

/** Ce qui rend chaque monde différent. `mer` : niveau de l'eau, de la lave ou des nuages, sous lequel on ne marche pas. */
export const MONDES = {
  arbre: { nom: "La forêt de l'Arbre-Livre", rayon: 30, base: 1.2, relief: 1.1, mer: -1.2 },
  terre: { nom: 'Le monde de la Terre', rayon: 50, base: 1.6, relief: 2.6, mer: 0 },
  feu: { nom: 'Le monde du Feu', rayon: 50, base: 1.8, relief: 3.4, mer: 0, terrasses: 1.7 },
  eau: { nom: "Le monde de l'Eau", rayon: 50, base: 1.1, relief: 1.2, mer: 0, lagons: 2.9 },
  vent: { nom: "Le monde de l'Air", rayon: 48, base: 5, relief: 3.2, mer: -6, terrasses: 1.2 },
  air: { nom: "Le monde de l'Éther", rayon: 56, base: 0, relief: 0, mer: -14, flottant: true },
  harmonie: { nom: "Le jardin de l'Amour", rayon: 28, base: 2, relief: 0.8, mer: -8 },
  famille: { nom: 'Le village de Riko', rayon: 30, base: 1.5, relief: 1.1, mer: 0 },
  ile: { nom: 'Mon île', rayon: 52, base: 1.7, relief: 1.6, mer: 0 },
  gourmand: { nom: 'Le pays Gourmand', rayon: 62, base: 1.7, relief: 1.9, mer: 0 }, // la cantine (aventure-gourmand.js)
};

const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/** Hasard reproductible : un monde est toujours le même. */
export function graine(n) {
  let a = n >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function bruit(cle) {
  const cases = new Map();
  const v = (i, j) => { const k = `${i},${j}`; let x = cases.get(k); if (x === undefined) { x = graine(cle * 7919 + i * 374761 + j * 668265)(); cases.set(k, x); } return x; };
  const un = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = lisse(0, 1, x - i), w = lisse(0, 1, z - j); return mix(mix(v(i, j), v(i + 1, j), u), mix(v(i, j + 1), v(i + 1, j + 1), u), w); };
  return (x, z) => (un(x / 13, z / 13) * 0.65 + un(x / 5.5 + 40, z / 5.5) * 0.35) * 2 - 1; // de -1 à 1
}

/** Distance d'un point à un segment, et où (de 0 à 1) le long du segment. */
export function auSegment(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l));
  return [Math.hypot(x - ax - dx * t, z - az - dz * t), t];
}

/**
 * Le plan d'un monde pour ces villages (identifiants des matières). Renvoie les lieux et `hauteur(x, z)`.
 * Tous les lieux sont reliés par des chemins plats : on peut toujours aller partout sans sauter.
 */
export function planifier(monde, villages = [], ile = null) {
  if (monde === 'ile') return planIle(ile);
  const m = MONDES[monde], calme = ['arbre', 'harmonie', 'famille'].includes(monde);
  const n = bruit(Object.keys(MONDES).indexOf(monde) + 3);
  const depart = [0, m.rayon - 9], place = [0, monde === 'arbre' ? 9 : monde === 'famille' ? 13 : 14], temple = [0, -(m.rayon - (monde === 'gourmand' ? 16 : 13))];
  // les villages en arc autour de la place : à gauche et à droite, puis vers le temple
  const lieux = villages.map((id, i) => {
    const cote = i % 2 ? 1 : -1, rang = Math.floor(i / 2), rangs = villages.length > 6 ? Math.floor(villages.length / 2) : Math.ceil(villages.length / 2);
    if (calme) return { id, x: (i % 2 ? 1 : -1) * m.rayon * 0.54, z: 3 - rang * 18, cote: cote }; // le jardin de l'Amour : à côté de l'arbre
    if (i === villages.length - 1 && villages.length % 2) return { id, x: 0, z: -(m.rayon * 0.3), cote: 0 };
    if (monde === 'gourmand') return { id, x: cote * (rang ? 25 : 28), z: rang ? -11 : 21, cote }; // de grands bâtiments : on les écarte
    const z = rangs === 1 ? -2 : mix(13, -(m.rayon * 0.42), rang / (rangs - 1));
    return { id, x: cote * (m.rayon * 0.5 + (rang % 2 ? -2 : 1)), z, cote };
  });
  // la route des karts : un anneau tout autour du monde
  const anneau = calme ? 0 : m.rayon - (m.flottant ? 3 : 5.5);
  const chemins = [[depart, place]];
  if (anneau) chemins.push([depart, [0, anneau]]);
  if (calme) { chemins.push([place, [0, 0]]); for (const l of lieux) chemins.push([place, [l.x, l.z]]); }
  else {
    // le grand chemin monte vers le temple ; il contourne le village du milieu, chaque village a son embranchement
    const milieu = lieux.find((l) => l.cote === 0);
    const axe = milieu ? [place, [9, 4], [10, -12], [6, -(m.rayon * 0.52)], temple] : [place, [0, 0], [0, -14], temple];
    for (let i = 1; i < axe.length; i++) chemins.push([axe[i - 1], axe[i]]);
    for (const l of lieux) {
      let mieux = null;
      for (let i = 1; i < axe.length; i++) {
        const [d, t] = auSegment(l.x, l.z, axe[i - 1], axe[i]);
        if (!mieux || d < mieux.d) mieux = { d, p: [mix(axe[i - 1][0], axe[i][0], t), mix(axe[i - 1][1], axe[i][1], t)] };
      }
      chemins.push([mieux.p, [l.x, l.z]]);
    }
  }
  // deux îlots au trésor, hors de l'île : l'un par l'énigme de l'élément, l'autre avec un objet en papier
  const ilots = calme || monde === 'gourmand' ? [] : [-1, 1].map((c) => {
    const angle = c < 0 ? Math.PI * 1.09 : -Math.PI * 0.09, r = m.rayon + 17;
    const bord = m.rayon - 7, dir = [Math.cos(angle), -Math.sin(angle)];
    return { x: dir[0] * r, z: dir[1] * r, rayon: 5.5, quai: [dir[0] * bord, dir[1] * bord], type: c < 0 ? 'enigme' : 'papier' };
  });
  for (const i of ilots) {
    const proche = [...lieux].sort((a, b) => Math.hypot(a.x - i.quai[0], a.z - i.quai[1]) - Math.hypot(b.x - i.quai[0], b.z - i.quai[1]))[0];
    chemins.push([proche ? [proche.x, proche.z] : place, i.quai]);
  }
  const plats = [{ x: depart[0], z: depart[1], r: 5 }, { x: place[0], z: place[1], r: 7 }, ...(ilots.length || monde === 'gourmand' ? [{ x: temple[0], z: temple[1], r: 10 }] : [{ x: 0, z: 0, r: 13 }]), ...lieux.map((l) => ({ ...l, r: monde === 'gourmand' ? 11 : 9.5 })), ...ilots.map((i) => ({ x: i.quai[0], z: i.quai[1], r: 4 }))];
  // les grandes portes rondes (aventure-portes.js) : celle du Grand Monde à gauche de l'arrivée, celle du monde voisin à droite
  const zp = depart[1] - (monde === 'harmonie' ? 5 : monde === 'famille' ? 4 : 14), seuils = monde === 'arbre' ? [{ x: -9, z: 17.5, cap: 0.75 }] : [-1, 1].map((c) => ({ x: c * 8.2, z: zp, cap: -c * 0.5 }));
  for (const s of seuils) plats.push({ x: s.x, z: s.z, r: 4 });
  if (m.flottant) for (const s of seuils) chemins.push([depart, [s.x, s.z]]); // là-haut, un pont y mène

  const auChemin = (x, z) => { let d = anneau ? Math.max(0, Math.abs(Math.hypot(x, z) - anneau) - 1.1) : Infinity; for (const [a, b] of chemins) d = Math.min(d, auSegment(x, z, a, b)[0]); return d; };
  function hauteur(x, z) {
    for (const i of ilots) { const d = Math.hypot(x - i.x, z - i.z); if (d < i.rayon + 2.5) return mix(m.base, m.mer - 3, lisse(i.rayon - 0.4, i.rayon + 2.4, d)); }
    if (m.flottant) {
      // des îles dans le ciel, reliées par des ponts
      for (const p of plats) if (Math.hypot(x - p.x, z - p.z) < p.r + 1.5) return m.base;
      return auChemin(x, z) < 1.9 ? m.base : m.mer - 6;
    }
    const r = Math.hypot(x, z);
    let libre = lisse(2.2, 7.5, auChemin(x, z));
    for (const p of plats) libre = Math.min(libre, lisse(p.r * 0.8, p.r * 1.5, Math.hypot(x - p.x, z - p.z)));
    let b = n(x, z);
    if (m.terrasses) b = Math.round(b * 2.4) / 2.4 * 0.8 + b * 0.2;
    let y = m.base + b * m.relief * libre;
    if (m.lagons) y -= m.lagons * lisse(0.0, 0.3, -n(x + 90, z - 30)) * libre;
    // le bord de l'île descend dans la mer, un peu dentelé
    const bord = m.rayon + n(x * 1.7, z * 1.7) * 2.2;
    return mix(y, m.mer - 3, lisse(bord - 3.5, bord + 2.5, r));
  }
  return { monde: monde === 'famille' ? 'arbre' : monde === 'gourmand' ? 'terre' : monde, famille: monde === 'famille', gourmand: monde === 'gourmand', ...m, anneau, depart, place, temple, lieux, chemins, ilots, plats, seuils, hauteur, auChemin };
}

/** L'île de l'enfant : sa piste au milieu, et des emplacements plats pour ses décors. `ile` : { theme, piste, places }. */
function planIle({ theme, piste, places }) {
  const m = MONDES.ile, n = bruit(29), a = piste.sur(10), depart = [a.x, a.z], chemins = [[depart, depart]]; // on arrive sur sa piste, juste après la ligne
  const plats = [...places.map((p) => ({ x: p.x, z: p.z, r: p.dehors ? 4.6 : 3.8 }))], q = piste.sur(26, -8.5), seuils = [{ x: q.x, z: q.z, cap: Math.atan2(a.x - q.x, a.z - q.z) }]; plats.push({ x: q.x, z: q.z, r: 4 });
  // la distance à la piste est lue dans une grille : le sol et les plantes la demandent des milliers de fois
  const G = 2 * m.rayon + 9, grille = new Float32Array(G * G).fill(-1), mi = (G - 1) / 2;
  const noeud = (i, j) => { if (i < 0 || j < 0 || i >= G || j >= G) return 40; const k = j * G + i; if (grille[k] < 0) grille[k] = Math.abs(piste.lire(i - mi, j - mi).ecart); return grille[k]; };
  const loin = (x, z) => { const i = Math.floor(x + mi), j = Math.floor(z + mi), u = x + mi - i, v = z + mi - j; return mix(mix(noeud(i, j), noeud(i + 1, j), u), mix(noeud(i, j + 1), noeud(i + 1, j + 1), u), v); };
  const auChemin = (x, z) => Math.min(Math.max(0, loin(x, z) - 1.3), auSegment(x, z, ...chemins[0])[0]);
  function hauteur(x, z) {
    let libre = lisse(2.2, 7.5, auChemin(x, z)); for (const p of plats) libre = Math.min(libre, lisse(p.r * 0.8, p.r * 1.5, Math.hypot(x - p.x, z - p.z)));
    return mix(m.base + n(x, z) * m.relief * libre, m.mer - 3, lisse(m.rayon + n(x * 1.7, z * 1.7) * 2 - 3.5, m.rayon + n(x * 1.7, z * 1.7) * 2 + 2.5, Math.hypot(x, z)));
  }
  return { monde: theme, ile: true, cap: a.cap, ...m, anneau: 0, piste, depart, place: depart, temple: null, lieux: [], chemins, ilots: [], plats, seuils, hauteur, auChemin };
}

/** Les pierres d'un village : sur un demi-cercle devant le bâtiment, tournées vers le chemin. */
export function pierresDuVillage(lieu, combien) {
  return Array.from({ length: combien }, (_, i) => {
    const a = Math.PI * (0.12 + 0.76 * (combien === 1 ? 0.5 : i / (combien - 1)));
    return { x: lieu.x + Math.cos(a) * 6.4, z: lieu.z + Math.sin(a) * 5.4 };
  });
}

/** Les dix mélanges de deux éléments : ce qu'ils font, pour les énigmes des temples. */
export const MELANGES = {
  'eau+terre': ["de l'argile", 'Il faut modeler une brique pour réparer le temple.'],
  'feu+terre': ['de la lave', 'Il faut faire fondre la roche qui bouche la porte.'],
  'terre+vent': ['une graine qui pousse', "Il faut faire pousser l'arbre-échelle : une graine a besoin de terre et d'air."],
  'air+terre': ['une météorite', 'Il faut une pierre tombée du ciel pour finir le mur.'],
  'eau+feu': ['de la vapeur', 'Il faut de la vapeur pour faire tourner la grande roue.'],
  'feu+vent': ['une forge', 'Il faut attiser les braises de la forge pour ouvrir la porte.'],
  'air+feu': ['une étoile', 'Il faut allumer une étoile pour éclairer le chemin.'],
  'eau+vent': ['une vague', 'Il faut une vague pour pousser le bateau.'],
  'air+eau': ['une comète', 'Il faut une comète : une boule de glace qui voyage entre les planètes.'],
  'air+vent': ['le ciel bleu', "Il faut le ciel bleu : l'air entoure la Terre, et plus haut commence l'espace."],
};
/** Le mélange demandé par le temple de chaque monde. */
export const EPREUVES = { terre: 'eau+terre', feu: 'feu+vent', eau: 'eau+feu', vent: 'eau+vent', air: 'air+feu' };
export const melanger = (a, b) => (a === b ? null : MELANGES[[a, b].sort((x, y) => x.localeCompare(y)).join('+')] || null);
