import { film, mik, tel, mur, jour, JOURS, main, ia, logo, objet, h, g, t, bing, cap, fin } from './outils.mjs'
export default film('j1', 'JOUR 1 · L’ÉCOLE DE RIKO', 'conte', s => [
  s(1, 'terrier', { mik: mik([-.42, .3]), jour: jour(JOURS[0], [.46, -.1, .3]) }, w => [bing(0, 'page-1', .5), cap(w('Et'), ['mik'], 'taille')], { geste: 'S_Parle1' }),
  s(2, 'foret-printemps', { mik: mik(), tel: tel('liste:Mon idée|Apprendre en jouant|Aucune publicité|En sécurité') }, w => [g('mik', 'F_RegardeLa', w('sans'), 1.8)], { geste: 'F_Eureka' }),
  s(3, 'terrier', { mik: mik([-.42, .3]), tel: tel('chat:Je veux créer une école dans un téléphone. On commence ?|Oui ! On commence par une première leçon, puis un jeu.', [.42, -.1]), cla: ia('claude', [-.02, .75], { h: .55 }) }, w => [g('cla', 'Coucou', .3)], { geste: 'S_Parle4', note: 'Personnage non officiel · conversation résumée' }),
  s(4, 'bibliotheque', { mik: mik(), tel: tel('store2') }, w => [h('tel', 'store3', w('jeux')), bing(w('jeux'), 'jeu-ouvre'), g('mik', 'F_RegardeLa', w('jeux'), 1.8)], { geste: 'F_Fier' }),
  s(5, 'jardin-fleurs', { mik: mik([-.42, .3]), mur: tel('tab8', [.42, -.1]) }, w => [h('mur', 'matiere', w('maths')), h('mur', 'store1', w('école'))], { geste: 'Compter' }),
  s(6, 'ville', { mik: mik(), tel: tel('store5') }, w => [g('mik', 'Hourra', w('Parce'), 1.8)], { geste: 'S_Parle3' }),
  s(7, 'scene-fete', { mik: mik(), tel: tel('chiffre:Le soir du jour 1|346|leçons écrites') }, w => [bing(.5, 'etoile-2')], { geste: 'F_CelebrerVictoire' }),
  s(8, 'foret-nuit', { mik: mik([0, .2]) }, w => [cap(w('Et'), ['mik'], 'gros')], { geste: 'Reflechir', pause: .3, plans: { plan: ['mik'], type: 'taille', avance: .1 } }),
  fin(141, 'Demain : la voix'),
])
