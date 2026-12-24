// Les scènes 3D communes : salut (3 s), presente (12 s en boucle), bravo (5 s, avec le professeur), classe (4 s, 25 élèves).
const E = require('./eleves.json'), ids = E.map((e) => e.id);
const ecoute = ['Idle_11', 'Oui', 'Tete_penchee', 'Idle_11', 'Listening_Gesture', 'Idle_11'];
const classe = (sauf, places, rire) => ids.filter((i) => i !== sauf).slice(0, 24).map((id, i) => ({ id: '~' + id, clip: ecoute[(i * 5 + (i >> 2)) % 6], t0: (i * .73) % 1.8, vite: .7, pos: places[i], tourne: Math.PI, assis: true, rire: rire ? .5 : .25 }));
const S = (h) => { let x = 7; for (const c of h) x = (x * 31 + c.charCodeAt(0)) % 997; return x; };
module.exports = (nom, places) => {
  const [g, id, prof] = nom.split('_');
  if (g === 'presente') { const D = [['Talk_with_Hands_Open', 3, .2], ['Talk_with_Left_Hand_Raised', 3, .6], ['Talk_with_Right_Hand_Open', 3, .1]], k = S(id) % 3;
    return { T: 9, classe: 1, persos: [{ id, suite: [...D.slice(k), ...D.slice(0, k)], pos: [0, -.75], tourne: .06, parle: [-1, 99] }, ...classe(id, places)], cam: { de: [0, 1.62, 4.55], vers: [0, 1.5, -1.9], fov: 38 } }; }
  if (g === 'salut') return { T: 3, persos: [{ id, clip: 'Wave_One_Hand', t0: .35, pos: [0, -.6], tourne: 0, rire: .5, salue: true, parle: [.5, 2.3] }], cam: { de: [0, 1.2, 2.5], a: [0, 1.15, 2.2], vers: [0, 1.02, -.6], fov: 36 } };
  if (g === 'bravo') return { T: 4, persos: [{ id, clip: 'Victory_Cheer', t0: .8, pos: [-.52, -.5], tourne: .15, rire: true }, { id: prof, clip: 'Motivational_Cheer', t0: .8, pos: [.38, -.8], tourne: -.18, echelle: 1.15 }], cam: { de: [0, 1.35, 4.1], a: [0, 1.38, 3.8], vers: [0, 1.28, -.7], fov: 38 } };
  if (g === 'prof') { const k = S(id) % 2, D = [['Talk_with_Right_Hand_Open', 3, .1], ['Talk_with_Hands_Open', 3, .2]]; return { T: 6, persos: [{ id, suite: k ? D : [D[1], D[0]], pos: [0, -.75], tourne: .05, echelle: 1.18, parle: [-1, 99] }], cam: { de: [0, 1.62, 4.55], vers: [0, 1.5, -1.9], fov: 38 } }; }
  // l'élève entre en classe en marchant, s'arrête devant le tableau et salue
  if (g === 'entree') return { T: 4, persos: [{ id, seul: true, suite: [['Walking', 1.7, 0], ['Wave_One_Hand', 2.3, .35]], pos: [0, -.6], vient: [-1.5, .1, 1.7], tourne: 0, rire: .5, salue: true, parle: [2, 3.8] }], cam: { de: [0, 1.3, 3.1], a: [0, 1.17, 2.3], vers: [0, 1.02, -.6], fov: 36 } };
  // il cherche ses mots, puis lève la main pour demander de l'aide
  if (g === 'doute') return { T: 4, persos: [{ id, suite: [['Confused_Scratch', 4, 0]], pos: [0, -.75], tourne: .06 }], cam: { de: [0, 1.62, 4.55], vers: [0, 1.5, -1.9], fov: 38 } };
  // le professeur vient à côté de l'élève et l'aide
  if (g === 'aide') return { T: 6, persos: [{ id, suite: [['Listening_Gesture', 3, 0], ['Oui', 3, 0]], pos: [-.5, -.7], tourne: .5, rire: .35 }, { id: prof, suite: [['Talk_with_Right_Hand_Open', 3, .1], ['Talk_with_Hands_Open', 3, .2]], pos: [.42, -.85], tourne: -.32, echelle: 1.16, parle: [-1, 99] }], cam: { de: [0, 1.62, 4.55], vers: [0, 1.5, -1.9], fov: 38 } };
  if (g === 'classe') return { T: 4, classe: 1, persos: [...classe(null, places, 1), { id: '~' + ids[24], clip: 'Wave_One_Hand', t0: .3, salue: true, pos: [0, 1.15], tourne: Math.PI, rire: .8 }], cam: { de: [-.3, 1.62, -1.75], a: [.3, 1.55, -1.75], vers: [-.08, .72, 1.9], vers2: [.08, .72, 1.9], fov: 60 } };
};
