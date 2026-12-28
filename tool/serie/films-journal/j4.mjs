import { film, mik, tel, mur, jour, JOURS, main, ia, riko, logo, objet, eleve, prof, h, g, t, bing, cap, fin } from './outils.mjs'
const amis = [['lina', -.72, -.15], ['noe', -.24, -.25], ['fatou', .24, -.25], ['wei', .72, -.15]].map(([n, x, z]) => [n, eleve(n, [x, z], { h: 1 })])
export default film('j4', 'JOUR 4 · L’ÉCOLE DE RIKO', 'ouverture', s => [
  s(1, 'ecole-foret', { mik: mik([-.42, .1]), rik: riko([.4, .3], { humeur: 'joie' }) }, w => [g('rik', 'Saluer', .3), cap(w('un'), ['rik'], 'taille'), { fx: 'halo', sur: 'rik', y: .7, R: 1.6, d: 3 }, cap(w('héros'), ['mik', 'rik'])], { geste: 'F_RegardeLa' }),
  s(2, 'foret-printemps', { mik: mik(), tel: tel('matiere') }, w => [h('tel', 'accueil', w('Avec')), bing(w('Avec'), 'etoile-1')], { geste: 'S_Parle3' }),
  s(3, 'ecole-foret', { pc: prof('carotte', [-.62, .25], { h: 1 }), rik: riko([0, .35], { h: 1.1 }), ps: prof('souris', [.62, .25], { h: 1 }), ...Object.fromEntries(amis.map(([n, e]) => [n, { ...e, place: [e.place[0], -.7] }])) }, w => [g('rik', 'Saluer', .4), g('pc', 'Saluer', w('professeurs')), g('ps', 'Saluer', w('professeurs')), ...amis.map(([n], i) => g(n, 'Hourra', w('vingt') + i * .12))]),
  s(4, 'jardin-fleurs', Object.fromEntries(amis), w => [cap(w('sa'), ['noe', 'fatou'], 'taille'), cap(w('Et'), ['lina', 'noe', 'fatou', 'wei']), ...amis.map(([n], i) => g(n, i % 2 ? 'Saluer' : 'F_CestMoi', w('Et') + i * .15))]),
  s(5, 'forge', { mik: mik([-.42, .25]), eta: objet('etapes_j', [.42, .1], { modele: 'riko', humeur: 'forme' }) }, w => [cap(w('la'), ['eta'], 'moyen'), h('eta', 'couleur', w('Puis')), h('eta', 'os', w('Puis', 1) - .5), h('eta', 'vivant', w('bouger') + .3), bing(w('Puis'), 'construit', .4), bing(w('Puis', 1), 'tampon', .4), bing(w('bouger'), 'etoile-3', .4)], { geste: 'Reflechir', pause: .9 }),
  s(6, 'forge', { mik: mik([0, .25]), l1: logo('blender', 'Blender', [-.5, -.1, .95]), l2: logo('meshy', 'Meshy', [.5, -.1, .95]) }, w => [bing(w('Blender')), bing(w('Meshy'), 'etoile-2')], { geste: 'S_Parle2' }),
  s(7, 'ville', { mik: mik([-.42, .25]), tel: tel('tab1', [.44, -.12], { humeur: 'histoires' }), log: logo('lovable', 'Lovable', [-.42, -.35, 1.55], { h: .44 }) }, w => [h('tel', 'ep1', w('épisode'))], { geste: 'S_Parle1' }),
  s(8, 'foret-hiver', { mik: mik([-.42, .2]), rik: riko([.42, .2], { humeur: 'joie' }) }, w => [g('rik', 'Hourra', w('Et'))], { geste: 'S_Parle4' }),
  fin(144, 'Demain : le dessin animé'),
])
