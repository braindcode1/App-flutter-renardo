// La famille Renardeau. Chaque proche est une copie allégée du modèle officiel (assets/3d/aventure/famille.glb, fait par
// tool/blender/famille.mjs) : mêmes animations, autre taille, autres couleurs, et un accessoire. Renardeau, lui, reste toujours le modèle
// officiel, sans aucune retouche. Demandé par Mika le 23/12/2026.
import * as THREE from 'three';

/** `g` : génération (0 : l'arrière-grand-mère … 3 : les enfants). `de` : ses parents. `pull`, `poil`, `clair` : couleurs. `t` : taille, `tete` : grosseur de la tête. */
export const FAMILLE = [
  { id: 'meme', nom: 'Mémé Violette', role: 'l\'arrière-grand-mère', g: 0, t: 1.42, tete: 1, dos: 0.2, pull: '#7d5ba6', poil: '#e9dfd2', acc: ['chignon', 'chale', 'canne'], mot: 'J\'ai connu l\'Arbre-Livre quand il tenait dans un pot de yaourt.' },
  { id: 'papi', nom: 'Papi Marron', role: 'le grand-père', g: 1, de: ['meme'], avec: 'mamie', t: 1.95, tete: 0.92, dos: 0.08, pull: '#7a5a35', poil: '#a89c90', acc: ['moustache', 'beret'], mot: 'Je répare tout. Sauf le temps qui passe : lui, je le regarde.' },
  { id: 'mamie', nom: 'Mamie Mirabelle', role: 'la grand-mère', g: 1, avec: 'papi', t: 1.82, tete: 0.94, pull: '#d88aa8', poil: '#d8cdbf', acc: ['chignon', 'foulard'], mot: 'Ma confiture gagne le concours chaque année. Je suis la seule à participer.' },
  { id: 'papa', nom: 'Papa Rouvre', role: 'le papa', g: 2, de: ['papi', 'mamie'], avec: 'maman', t: 2.15, tete: 0.86, pull: '#2e7d4f', poil: '#a9825a', acc: ['papillon'], mot: 'Je lis une histoire chaque soir. Parfois, je m\'endors avant la fin.' },
  { id: 'maman', nom: 'Maman Églantine', role: 'la maman', g: 2, avec: 'papa', t: 2.05, tete: 0.88, pull: '#c43d5e', poil: '#cfa678', acc: ['fleur', 'foulard'], mot: 'Je dirige l\'école de la forêt. J\'adore les questions difficiles.' },
  { id: 'tonton', nom: 'Tonton Basile', role: 'l\'oncle', g: 2, de: ['papi', 'mamie'], avec: 'tata', t: 2.1, tete: 0.86, pull: '#17375e', poil: '#80624a', acc: ['capitaine', 'moustache'], couleurs: { moustache: '#4a3323' }, mot: 'J\'ai fait le tour du monde en bateau. Deux fois, parce que j\'avais oublié mon chapeau.' },
  { id: 'tata', nom: 'Tata Capucine', role: 'la tante', g: 2, avec: 'tonton', t: 1.98, tete: 0.88, pull: '#e39a1f', poil: '#d8b48a', acc: ['paille'], mot: 'Dans mon potager, les Végéfruités ont tous un prénom.' },
  { id: 'renardeau', nom: 'Riko', role: 'toi', g: 3, de: ['papa', 'maman'], t: 1.7 },
  { id: 'soeur', nom: 'Luciole', role: 'la petite sœur', g: 3, de: ['papa', 'maman'], t: 1.36, tete: 1.12, pull: '#2f6bd8', poil: '#d9bb92', acc: ['noeud'], mot: 'Pourquoi le ciel est bleu ? Et pourquoi pas vert ? Et pourquoi pourquoi ?' },
  { id: 'bebe', nom: 'Noisette', role: 'le petit frère', g: 3, de: ['papa', 'maman'], t: 0.98, tete: 1.3, pull: '#f3e3b4', poil: '#e6d3b5', acc: ['bonnet'], mot: 'Gaga. Areu. (Il veut dire : bonjour.)' },
  { id: 'tilleul', nom: 'Tilleul', role: 'le grand cousin', g: 3, de: ['tonton', 'tata'], t: 1.86, tete: 0.94, pull: '#3f9e86', poil: '#9c7a58', acc: ['casquette'], mot: 'Je suis champion de kart. Enfin… champion de la rue. Enfin… de l\'impasse.' },
  { id: 'prunelle', nom: 'Prunelle', role: 'la cousine', g: 3, de: ['tonton', 'tata'], t: 1.6, tete: 1.02, pull: '#8e3f9e', poil: '#b99470', acc: ['fleur'], mot: 'Je collectionne les mots rares. Ma préférée du jour : « tintinnabuler ».' },
  { id: 'myrtille', nom: 'Myrtille', role: 'la petite cousine', g: 3, de: ['tonton', 'tata'], t: 1.3, tete: 1.14, pull: '#5a6fd0', poil: '#e0c7a2', acc: ['noeud'], couleurs: { noeud: '#e0446a' }, mot: 'Moi aussi, je sais compter. Un, deux, douze !' },
];
/** Le cours de la famille : dix questions, une seule bonne réponse (la première), mélangées à l'écran. */
export const QUESTIONS = [
  ['Le frère de mon papa, c\'est…', 'mon oncle', 'mon cousin', 'mon papi', 'Tonton Basile est le frère de Papa Rouvre : c\'est l\'oncle de Riko.'],
  ['Les enfants de mon oncle, ce sont…', 'mes cousins', 'mes frères et sœurs', 'mes neveux', 'Tilleul, Prunelle et Myrtille sont les cousins de Riko.'],
  ['La maman de mon papa, c\'est…', 'ma grand-mère', 'ma tante', 'ma sœur', 'Mamie Mirabelle est la maman de Papa Rouvre.'],
  ['Pour Tonton Basile, Riko est…', 'son neveu', 'son cousin', 'son oncle', 'Le fils de mon frère, c\'est mon neveu. Et Luciole est sa nièce.'],
  ['La maman de mon grand-père, c\'est…', 'mon arrière-grand-mère', 'ma grand-mère', 'ma tante', 'Mémé Violette est la maman de Papi Marron.'],
  ['Pour Mamie Mirabelle, Luciole est…', 'sa petite-fille', 'sa fille', 'sa nièce', 'La fille de mon fils, c\'est ma petite-fille.'],
  ['Une génération, c\'est…', 'des personnes d\'à peu près le même âge dans la famille', 'une grande maison', 'un repas de famille', 'Chez les Riko, il y a quatre générations : Mémé, les grands-parents, les parents, les enfants.'],
  ['Une famille, c\'est…', 'des personnes qui prennent soin les unes des autres', 'toujours un papa, une maman et deux enfants', 'des gens qui se ressemblent', 'Il y a mille façons d\'être une famille : avec un parent, deux, des grands-parents, une famille d\'accueil…'],
];
export const membre = (id) => FAMILLE.find((m) => m.id === id);

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const m = (geo, c, p = [0, 0, 0], e = 1, r = [0, 0, 0], o = {}) => { const x = new THREE.Mesh(geo, c.isMaterial ? c : mat(c, o)); x.position.set(...p); if (Array.isArray(e)) x.scale.set(...e); else x.scale.setScalar(e); x.rotation.set(...r); x.castShadow = true; return x; };
const G = { b: new THREE.SphereGeometry(1, 20, 14), c: new THREE.CylinderGeometry(1, 1, 1, 24), t: new THREE.TorusGeometry(1, 0.28, 10, 28), k: new THREE.ConeGeometry(1, 1, 24), d: new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2) };
/** Les accessoires, en mètres, pour un corps de 1,70 m debout au repos ; [os qui le porte, objets]. La tête : centre (0, 1,16), rayon 0,33. */
const ACC = {
  noeud: (c = '#ffcf3a') => ['Head', [m(G.b, c, [0.13, 1.4, 0.2], [0.095, 0.07, 0.05], [0, 0, 0.5]), m(G.b, c, [0.29, 1.35, 0.17], [0.095, 0.07, 0.05], [0, 0, -1]), m(G.b, c, [0.21, 1.375, 0.21], 0.042)]],
  fleur: (c = '#fff3f6') => ['Head', [...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2; return m(G.b, c, [0.27 + Math.cos(a) * 0.065, 1.44 + Math.sin(a) * 0.065, 0.12], [0.045, 0.045, 0.022]); }), m(G.b, '#ffc53d', [0.27, 1.44, 0.14], 0.035)]],
  chignon: (c = '#efe9e2') => ['Head', [m(G.b, c, [0, 1.52, -0.14], [0.15, 0.13, 0.15]), m(G.t, '#c43d5e', [0, 1.45, -0.12], [0.1, 0.1, 0.1], [Math.PI / 2 - 0.3, 0, 0]), m(G.c, '#8a5a2b', [0.02, 1.53, -0.14], [0.012, 0.44, 0.012], [0, 0, 1.1])]],
  moustache: (c = '#8d8379') => ['Head', [-1, 1].flatMap((s) => [m(G.b, c, [s * 0.08, 1.0, 0.385], [0.1, 0.042, 0.045], [0, s * 0.35, s * -0.28]), m(G.b, c, [s * 0.175, 1.025, 0.34], [0.055, 0.028, 0.03], [0, s * 0.6, s * 0.5])])],
  beret: (c = '#33415c') => ['Head', [m(G.b, c, [0.03, 1.475, 0], [0.27, 0.075, 0.26], [0.05, 0, -0.16]), m(G.c, c, [0.045, 1.56, 0], [0.012, 0.06, 0.012])]],
  capitaine: () => ['Head', [m(G.c, '#17375e', [0, 1.445, 0.02], [0.2, 0.09, 0.2]), m(G.b, '#fbfbf6', [0, 1.53, 0], [0.27, 0.075, 0.26], [-0.08, 0, 0]), m(G.b, '#111c30', [0, 1.42, 0.19], [0.17, 0.016, 0.12], [0.25, 0, 0]), m(G.b, '#ffcf3a', [0, 1.47, 0.215], [0.035, 0.035, 0.014])]],
  paille: () => ['Head', [m(G.c, '#e8c56a', [0, 1.44, 0], [0.46, 0.022, 0.46], [0.06, 0, 0]), m(G.d, '#e8c56a', [0, 1.44, 0], [0.24, 0.2, 0.24]), m(G.c, '#c0392b', [0, 1.475, 0], [0.242, 0.05, 0.242])]],
  casquette: (c = '#d5271f') => ['Head', [m(G.d, c, [0, 1.41, 0], [0.24, 0.17, 0.25]), m(G.b, c, [0, 1.42, 0.27], [0.17, 0.018, 0.17], [0.15, 0, 0]), m(G.b, '#fff', [0, 1.585, 0], 0.022)]],
  bonnet: (c = '#8fd0c4') => ['Head', [m(G.d, c, [0, 1.36, 0], [0.27, 0.23, 0.27]), m(G.t, '#fff', [0, 1.37, 0], [0.225, 0.225, 0.16], [Math.PI / 2, 0, 0]), m(G.b, '#fff', [0, 1.62, 0], 0.07)]],
  foulard: (c = '#ffd257') => ['Neck', [m(G.t, c, [0, 0.865, 0.02], [0.185, 0.185, 0.2], [Math.PI / 2 + 0.12, 0, 0]), m(G.k, c, [0.1, 0.75, 0.25], [0.055, 0.17, 0.03], [0.15, 0, 0.3])]],
  papillon: (c = '#ffcf3a') => ['Spine2', [-1, 1].map((s) => m(G.k, c, [s * 0.062, 0.86, 0.275], [0.055, 0.1, 0.03], [0, 0, s * Math.PI / 2])).concat(m(G.b, c, [0, 0.86, 0.285], 0.028))],
  chale: (c = '#d8c3e8') => ['Spine2', [m(G.t, c, [0, 0.8, 0], [0.2, 0.17, 0.32], [Math.PI / 2, 0, 0]), m(G.k, c, [0, 0.7, -0.15], [0.23, 0.32, 0.07], [Math.PI, 0, 0])]],
  canne: () => ['RightHand', [m(G.c, '#8a5a2b', [-0.44, 0.32, 0.16], [0.018, 0.64, 0.018]), m(new THREE.TorusGeometry(0.06, 0.018, 8, 16, Math.PI), '#8a5a2b', [-0.44, 0.64, 0.1], 1, [0, Math.PI / 2, 0])]],
};
const couleur = (c) => new THREE.Color(c);
/** Change le bleu du pull et le roux du poil, dans la matière seulement (l'image du modèle ne change pas). */
function teindre(materiau, { pull, poil }) {
  const t = materiau.clone(); t.onBeforeCompile = (s) => {
    s.uniforms.uPull = { value: couleur(pull) }; s.uniforms.uPoil = { value: couleur(poil) };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uPull;\nuniform vec3 uPoil;').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 q = diffuseColor.rgb; float bleu = smoothstep(1.5, 2.6, q.b / max(max(q.r, q.g * .75), .004)) * smoothstep(.02, .08, q.b); float roux = smoothstep(2.2, 4.0, q.r / max(q.b, .01)) * smoothstep(1.5, 2.1, q.r / max(q.g, .01)) * smoothstep(.1, .3, q.r); float lb = dot(q, vec3(.25, .4, .35)); diffuseColor.rgb = mix(q, uPull * (lb / .1), bleu * .96); diffuseColor.rgb = mix(diffuseColor.rgb, uPoil * (q.r / .78), roux * .97); }');
  }; t.customProgramCacheKey = () => 'famille'; return t;
}
/** Habille une copie du modèle (déjà normalisée à 1,70 m, au repos) : couleurs, accessoires, proportions. */
export function habiller(objet, id) {
  const M = membre(id); if (!M?.pull) return objet; objet.updateMatrixWorld(true); const os = {}; objet.traverse((n) => { if (n.isBone) os[n.name.replace(/^mixamorig:?/, '')] = n; if (n.isMesh) n.material = teindre(n.material, M); });
  for (const a of M.acc || []) { const [porteur, objets] = ACC[a](M.couleurs?.[a]); const g = new THREE.Group(); g.add(...objets); g.position.y = porteur === 'Head' ? -0.09 : porteur === 'RightHand' ? 0 : -0.1; /* le lapin a la tête plus basse, sous ses longues oreilles */ objet.add(g); g.updateMatrixWorld(true); (os[porteur] || os.Head).attach(g); }
  os.Head.scale.multiplyScalar(M.tete || 1); objet.userData.dos = M.dos || 0; objet.userData.colonne = os.Spine1; const e = M.t / 1.7; for (const c of objet.children) { c.scale.multiplyScalar(e); c.position.multiplyScalar(e); } return objet;
}
