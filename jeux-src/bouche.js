// La bouche mobile de Renardeau. Le modèle officiel (renardeau.glb) a la bouche sculptée fermée et n'est jamais
// modifié : on pose dessus, une fois chargé, la pièce fabriquée par tool/bouche.py (/3d/bouche.json) — le museau
// ouvert le long du pli des lèvres, l'intérieur de la bouche et la langue, avec quatre formes à doser.
import * as THREE from 'three';

const octets = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const reels = ({ max, b64 }) => Float32Array.from(new Int16Array(octets(b64).buffer), (v) => (v / 32767) * max);
const FORMES = ['ouvert', 'rond', 'etire', 'sourire'];

function geometrie(p) {
  const g = new THREE.BufferGeometry();
  const att = (nom, taille, x) => x && g.setAttribute(nom, new THREE.BufferAttribute(reels(x), taille));
  att('position', 3, p.position);
  att('normal', 3, p.normal);
  att('tangent', 4, p.tangent);
  att('uv', 2, p.uv);
  att('color', 3, p.couleur);
  g.setAttribute('skinIndex', new THREE.BufferAttribute(octets(p.os), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint16Array(octets(p.poids).buffer), 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(p.index).buffer), 1));
  g.morphAttributes.position = p.formes.map((f) => new THREE.BufferAttribute(reels(f), 3));
  g.morphTargetsRelative = true;
  return g;
}

/**
 * Pose la bouche sur le modèle chargé. Renvoie `regler({ ouvert, rond, etire, sourire })` (de 0 à 1), ou null si la
 * pièce manque ou ne va pas avec ce modèle : Renardeau garde alors sa bouche fermée d'origine.
 */
export async function poserBouche(racine, adresse = '/3d/bouche.json') {
  let d;
  try {
    const r = await fetch(adresse);
    if (!r.ok) return null;
    d = await r.json();
  } catch {
    return null;
  }
  let corps = null;
  racine.traverse((m) => { if (m.isSkinnedMesh && m.geometry.attributes.position.count === d.source.sommets && m.geometry.index.count === d.source.indices) corps = m; });
  if (!corps) return null;

  // le corps, sans les triangles du museau (la géométrie d'origine est partagée : on ne change que la liste)
  const retirer = new Set(d.retirer);
  const avant = corps.geometry.index.array;
  const apres = new avant.constructor(avant.length - retirer.size * 3);
  for (let t = 0, k = 0; t < avant.length / 3; t++) {
    if (retirer.has(t)) continue;
    apres[k++] = avant[t * 3]; apres[k++] = avant[t * 3 + 1]; apres[k++] = avant[t * 3 + 2];
  }
  const g = new THREE.BufferGeometry();
  for (const [nom, a] of Object.entries(corps.geometry.attributes)) g.setAttribute(nom, a);
  g.setIndex(new THREE.BufferAttribute(apres, 1));
  corps.geometry = g;

  const mailles = [
    [d.visage, corps.material],
    [d.interieur, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })],
    [d.langue, new THREE.MeshStandardMaterial({ color: '#e8707c', roughness: 0.55 })],
  ].map(([piece, matiere], i) => {
    const m = new THREE.SkinnedMesh(geometrie(piece), matiere);
    m.name = ['visage', 'bouche', 'langue'][i];
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = i === 0 && corps.castShadow;
    m.position.copy(corps.position);
    m.quaternion.copy(corps.quaternion);
    m.scale.copy(corps.scale);
    corps.parent.add(m);
    m.bind(corps.skeleton, corps.bindMatrix);
    return m;
  });
  return (poids) => {
    // à peine entrouverte, les bords se touchent encore : on cache le dedans
    for (const m of mailles) FORMES.forEach((f, i) => { m.morphTargetInfluences[i] = poids[f] || 0; });
    mailles[1].visible = mailles[2].visible = (poids.ouvert || 0) + (poids.rond || 0) + (poids.etire || 0) > 0.03;
  };
}

const SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const PAR_SECONDE = 20;
/** L'expression de la bouche pendant une animation d'origine (sourire léger sinon). */
const EXPRESSIONS = {
  Victory_Cheer: { sourire: 1, ouvert: 0.75 },
  Motivational_Cheer: { sourire: 0.9, ouvert: 0.45 },
  Hop_with_Arms_Raised: { sourire: 1, ouvert: 0.8 },
  Bubble_Dance: { sourire: 1, ouvert: 0.35 },
  Clapping_Run: { sourire: 1, ouvert: 0.5 },
  Wave_One_Hand: { sourire: 0.9, ouvert: 0.3 },
  Agree_Gesture: { sourire: 0.8 },
  Confused_Scratch: { rond: 0.6, ouvert: 0.12 },
};

/**
 * Les lèvres de Renardeau. `parler(piste, debut)` : suit la piste labiale d'un enregistrement (tool/bouches.py)
 * commencé à l'instant `debut` (Date.now()) ; sans piste (voix du téléphone), des syllabes inventées tant que la
 * parole dure. Le reste du temps : l'expression qui va avec l'animation en cours. `maj` à chaque image.
 */
export function animerBouche(regler) {
  const etat = { ouvert: 0, rond: 0, etire: 0, sourire: 0 };
  let piste = null, debut = 0, t = 0;

  /** Ouverture (0 à 1) et forme (-1 ronde, 1 étirée) de la piste à cet instant ; null : elle est finie. */
  function lire() {
    const i = ((Date.now() - debut) / 1000) * PAR_SECONDE;
    if (i >= piste.length) return null;
    if (i < 0) return [0, 0];
    const lu = (k) => { const v = SIGNES.indexOf(piste[Math.min(k, piste.length - 1)]); return [(v >> 3) / 7, (v & 7) / 3.5 - 1]; };
    const [a, b] = [lu(Math.floor(i)), lu(Math.floor(i) + 1)], k = i % 1;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  /** Des syllabes plausibles pour une voix qu'on ne peut pas suivre. */
  const inventer = () => [
    Math.abs(Math.sin(t * 11.5)) * (0.45 + 0.35 * Math.sin(t * 5.3 + 1)) * (Math.sin(t * 1.7) > -0.85 ? 1 : 0.1),
    Math.sin(t * 7.1) * 0.7,
  ];

  return {
    parler(p, d) { piste = p || null; debut = d; },
    taire() { piste = null; },
    /** `parle` : la parole demandée dure encore ; `nom` : animation en cours ; `gaiete` de 0 à 1. */
    maj(dt, { parle, nom, gaiete }) {
      t += dt;
      let son = null;
      if (parle) son = piste ? lire() : inventer();
      const but = { ouvert: 0, rond: 0, etire: 0, sourire: 0.25 + gaiete * 0.5, ...(son ? {} : EXPRESSIONS[nom]) };
      if (son) {
        const [o, f] = son;
        const present = Math.min(1, o * 3); // une bouche fermée (p, b, m) n'a pas de forme
        but.ouvert = Math.min(1, o * 1.15); // assez grand pour se voir sur un téléphone
        but.rond = Math.max(0, -f) * present * 0.9;
        but.etire = Math.max(0, f) * present * 0.7;
        but.sourire = (0.3 + gaiete * 0.4) * (1 - but.rond);
      }
      const vif = 1 - Math.exp(-dt * (son ? 28 : 9));
      for (const f of FORMES) etat[f] += (but[f] - etat[f]) * vif;
      regler(etat);
    },
  };
}
