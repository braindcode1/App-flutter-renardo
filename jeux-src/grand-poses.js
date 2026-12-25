// Les décors faits dans Blender (tool/blender/decors_*.py), posés dans le Grand Monde : les grands repères des pays, et les haltes
// au bord de la route (le pont de bois sur son ruisseau, l'étang et son ponton, le pont arc-en-ciel) que l'on peut traverser à pied.
import { AnimationMixer } from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { charger, normaliser } from './commun.js';
import { sons } from './circuit-sons.js';

/** Deux grands repères par pays, vus de loin : [modèle, place à prendre]. Ils sont à la bonne taille, posés tels quels. */
export const GRANDS = {
  terre: [['repere-terre-1', 3.6], ['repere-terre-2', 6]], eau: [['repere-eau-1', 5.6], ['repere-eau-2', 5]], vent: [['repere-vent-1', 4.4], ['repere-vent-2', 1.4]],
  feu: [['repere-feu-1', 6.2], ['repere-feu-2', 7.2]], air: [['repere-air-1', 6.6], ['repere-air-2', 1.2]], harmonie: [['repere-harmonie-1', 6], ['repere-harmonie-2', 6]],
};
/** Les haltes possibles dans chaque pays, tour à tour. */
export const HALTES = { terre: ['pont', 'etang'], eau: ['etang', 'pont'], vent: ['pont', 'etang'], feu: ['pont'], air: ['arc', 'pont'], harmonie: ['arc', 'etang'] };
/** La hauteur du dessus de chaque pont, le long de sa longueur (z), au-dessus du sol où il est posé. */
export const DESSUS = { pont: (z) => 0.18 + 1.05 * Math.sin(Math.PI * (z + 5) / 10), ponton: () => 0.34, arc: (z) => 5 * (1 - (z / 20) ** 2) + 0.3 };

const modeles = new Map();
/** Un modèle posé à sa vraie taille, prêt à être cloné ; rien si le fichier manque. */
export function brut(nom) {
  if (!modeles.has(nom)) modeles.set(nom, charger(`/3d/aventure/${nom}.glb`).then((g) => { g.scene.traverse((x) => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; x.material.envMapIntensity = 0.5; } }); return g.scene; }).catch(() => null));
  return modeles.get(nom).then((m) => m && m.clone());
}

export function creerPoses(S, plan) {
  const monde = S.monde, la = () => S.monde === monde;
  /** Un point du repère d'un lieu (z vers la route), et une façon d'y poser les choses. */
  const place = (l, x, z) => [l.x + Math.cos(l.cap) * x + Math.sin(l.cap) * z, l.z - Math.sin(l.cap) * x + Math.cos(l.cap) * z];
  async function mettre(l, nom, x = 0, z = 0, ry = 0, dy = 0) { const o = await brut(nom); if (!o || !la()) return null; S.poser(o, ...place(l, x, z), l.cap + ry, 0); o.position.y = plan.hauteur(l.x, l.z) + dy; return o; }
  /** Une passerelle de forme libre : `sol` de la scène lui demande sa hauteur. Posée une seule fois par lieu. */
  function passerelle(l, zc, tourne, large, demi, dessus) {
    if (l.passerelle) return; l.passerelle = true; const base = plan.hauteur(l.x, l.z), c = Math.cos(l.cap), s = Math.sin(l.cap);
    monde.passerelles.push({ x: l.x, z: l.z, r: demi + 2, y: null, h(x, z) { const dx = x - l.x, dz = z - l.z; let a = c * dx - s * dz, b = s * dx + c * dz - zc; if (tourne) [a, b] = [-b, a]; return Math.abs(a) > large || Math.abs(b) > demi ? -99 : base + dessus(b); } });
  }
  async function repere(l, [nom, r]) {
    if (!await mettre(l, nom, 0, 0, 0, -0.05)) return; S.mur(l.x, l.z, r); if (nom === 'repere-eau-2') for (const a of [-1, 1]) S.mur(...place(l, a * 5.4, 1.5), 2.6);
    if (await mettre(l, 'banc-route', -7.5, 11.5, Math.PI + 0.5)) S.mur(...place(l, -7.5, 11.5), 1);
  }
  const HALTE = {
    async pont(l) { // le ruisseau court le long de la route, le pont le franchit
      if (!await mettre(l, 'ruisseau', 0, 0, 0, 0.02) || !await mettre(l, 'pont-bois', 0, 0, 0, -0.5)) return; passerelle(l, 0, false, 1.5, 5.1, DESSUS.pont);
      for (const a of [-1, 1]) { for (let z = -4.4; z < 4.8; z += 1.1) S.mur(...place(l, a * 1.95, z), 0.3); for (let x = 3.2; x < 11.5; x += 1.6) S.mur(...place(l, a * x, 0.9 * Math.sin((a * x + 11) * 0.55)), 1.3); }
    },
    async etang(l) {
      if (!await mettre(l, 'etang', 0, -2, 0, 0.02) || !await mettre(l, 'ponton', 0, 3, Math.PI, -0.8)) return; passerelle(l, 3, false, 1.5, 5, DESSUS.ponton);
      for (let i = 0; i < 34; i++) { const t = i * Math.PI * 2 / 34, x = Math.sin(t) * 8.3, z = -2 + Math.cos(t) * 8.3; if (Math.abs(x) > 2 || z < 0) S.mur(...place(l, x, z), 0.7); } for (const a of [-1, 1]) for (let z = -1.6; z < 8; z += 1.1) S.mur(...place(l, a * 1.95, z), 0.3); for (const x of [-1, 0, 1]) S.mur(...place(l, x, -2.5), 0.4);
      if (await mettre(l, 'banc-route', 6.5, 9.5, Math.PI - 0.4)) S.mur(...place(l, 6.5, 9.5), 1);
    },
    async arc(l) { // en travers de la clairière : on monte d'un côté, on redescend de l'autre
      if (!await mettre(l, 'pont-arc-en-ciel', 0, 0, Math.PI / 2, -0.25)) return; passerelle(l, 0, true, 2.15, 20.2, DESSUS.arc); for (const a of [-1, 1]) for (let x = -18.6; x < 19; x += 1.1) S.mur(...place(l, x, a * 2.7), 0.32);
    },
  };
  /** Le pont arc-en-ciel demande un terrain plat jusqu'à ses deux bouts. */
  const plat = (l) => { const h = plan.hauteur(l.x, l.z); return [-20, -17, 17, 20].every((x) => { const [a, b] = place(l, x, 0), e = plan.hauteur(a, b) - h; return e > -0.35 && e < 1.5 && plan.proche(a, b).d > 7; }); };
  const halte = (l, k) => { const H = HALTES[l.pays], n = H[k % H.length]; return HALTE[n === 'arc' && !plat(l) ? 'pont' : n](l); };
  /** Le restaurant du pays et son petit marché : Fraisie, la prof de cuisine, sert au comptoir. */
  const CARTE = [['Une part de pizza', 'plat-pizza', "La pizza est née à Naples, en Italie. Attention, c'est chaud !"], ['Une tranche de pastèque', 'plat-pasteque', "La pastèque est presque toute remplie d'eau : rien de mieux quand on a soif !"], ['Du bon pain', 'plat-pain', "C'est la levure qui fait gonfler la pâte à pain. Bon appétit !"]];
  async function restaurant(l) {
    if (!await mettre(l, 'restaurant', 0, -1.5, 0, 0)) return; const mur = (x, z, r) => S.mur(...place(l, x, z), r);
    for (let x = -5; x < 5.6; x += 1.6) { mur(x, -3.4, 0.75); mur(x, -9.2, 0.8); } for (const a of [-1, 1]) for (let z = -8; z < -3.6; z += 1.6) mur(a * 5.8, z, 0.8); for (const [x, z] of [[-3.6, 0.7], [0.2, 2.1], [3.7, 0.2]]) mur(x, z, 1.25);
    const marche = await brut('marche'); if (marche && la()) { S.poser(marche, ...place(l, -11.2, 5), l.cap + 1.15); for (const [x, z] of [[-13.2, 7.4], [-12.2, 5], [-11, 2.4]]) mur(x, z, 1.5); }
    { const [x, z] = place(l, -8.2, 6.2); S.objet(x, z, 2.4, ['Ouvrir', 'Ma liste de courses'], () => { sons.clic(); S.envoyer('cantine', { ou: 'courses' }); }, { icone: 'livre', type: 'courses' }); }
    const p = await charger('/3d/renardeau.glb?perso=fraise').catch(() => null); if (!la()) return; const [cx, cz] = place(l, -0.9, -4.6);
    if (p) { const c = cloner(p.scene); c.updateMatrixWorld(true); const o = normaliser(c, 1.95), mx = new AnimationMixer(o), a = p.animations.find((q) => q.name === 'Wave_One_Hand') || p.animations[0]; S.poser(o, cx, cz, l.cap, 0.26); o.traverse((k) => { if (k.isMesh) k.frustumCulled = false; }); if (a) mx.clipAction(a).play(); monde.mixers.push(mx); monde.lointains.push({ o, m: mx, d: 60, x: cx, z: cz }); }
    const enseigne = S.horsFilm(S.texte('Le restaurant', 'chez Fraisie', S.couleur(l.pays))); enseigne.position.set(l.x, plan.hauteur(l.x, l.z) + 11, l.z); monde.groupe.add(enseigne); let assiette = null;
    const [ox, oz] = place(l, -0.9, -1.6); S.objet(ox, oz, 2.4, ['Commander', 'Le restaurant'], async () => {
      sons.clic(); const k = await S.dialogue('Fraisie', 'Bienvenue au restaurant ! Que veux-tu faire ?', ['Manger quelque chose', 'Voir les menus du jour', 'Partir au pays Gourmand']); if (!la()) return;
      if (k === 1) return S.envoyer('cantine', { ou: 'menus' }); if (k === 2) return S.aller('gourmand'); if (k !== 0) return;
      const r = await S.dialogue('Fraisie', "Qu'est-ce qui te ferait plaisir ?", CARTE.map((c) => c[0])), c = CARTE[r]; if (!c || !la()) return;
      if (assiette) monde.groupe.remove(assiette); assiette = await brut(c[1]); if (assiette && la()) { S.poser(assiette, ...place(l, -0.1, -3.2), l.cap); assiette.position.y = plan.hauteur(l.x, l.z) + 1.47; assiette.scale.setScalar(1.15); l.la?.g.push(assiette); }
      S.soigner(); sons.fanfare(); S.geste('Victory_Cheer'); S.eclabousser(ox, plan.hauteur(ox, oz) + 2, oz, '#ffd84a', 16); await S.dialogue('Fraisie', `${c[2]} Et voilà, tu as retrouvé toutes tes forces.`, ['Merci !']);
    }, { icone: 'maison', type: 'restaurant' });
  }
  return { repere, halte, plat, restaurant };
}
