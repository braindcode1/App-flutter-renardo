import { film, mik, tel, mur, jour, JOURS, main, ia, riko, logo, objet, eleve, prof, h, g, t, bing, cap, fin } from './outils.mjs'
export default film('j5', 'JOUR 5 · L’ÉCOLE DE RIKO', 'instru', s => [
  s(1, 'foret-hiver', { mik: mik([-.42, .3]), jour: jour([JOURS[3]], [.46, -.1, .3]) }, w => [h('jour', JOURS[4], w('Aujourd')), bing(w('Aujourd'), 'page-2', .5)], { geste: 'F_CelebrerVictoire' }),
  s(2, 'laboratoire', { mik: mik(), tel: tel('liste:Mon histoire|Qui parle ?|Qui marche ?|Qui rit ?') }, w => [], { geste: 'F_EcrireCarnet' }),
  s(3, 'foret-automne', { lin: eleve('lina', [-.4, .1], { h: 1.05 }), rik: riko([.4, .1], { h: 1.2 }) }, w => [{ regarde: 'lin', vers: 'rik' }, { regarde: 'rik', vers: 'lin' }, g('lin', 'S_Parle2', 0, 3), g('rik', 'F_Eureka', w('caméra'), 2), { plan: ['lin', 'rik'], type: 'moyen', tourne: 80, retard: w('caméra') }, cap(w('Et'), ['rik'], 'gros')], { plans: { plan: ['lin', 'rik'], type: 'moyen', avance: .1 } }),
  s(4, 'scene-fete', { mik: mik([-.5, -.1]), rik: riko([.5, -.1]), noe: eleve('noe', [0, .35], { h: 1 }) }, w => [g(['mik', 'rik', 'noe'], 'Saluer', w('saluer'), 1), g(['mik', 'rik', 'noe'], 'Hourra', w('danser'), 1), g(['mik', 'rik', 'noe'], 'Reflechir', w('réfléchir'), 1.6)], { pause: .8 }),
  s(5, 'terrier', { mik: mik(), tel: tel('ep3') }, w => [h('tel', 'ep2', w('Des')), h('tel', 'chanson', w('chanson')), bing(w('chanson'), 'etoile-2')], { geste: 'S_Parle3' }),
  s(6, 'chateau-brumes', { mik: mik(), tel: tel('store5') }, w => [h('tel', 'chiffre:Un grand jeu d’aventure|360|missions', w('trois'))], { geste: 'F_Fier' }),
  s(7, 'marche', { mik: mik(), tel: tel('miamonde') }, w => [h('tel', 'recette', w('recettes'))], { geste: 'S_Parle2' }),
  s(8, 'foret-nuit', { mik: mik([0, .1]), cla: ia('claude', [-.55, .35]), mus: ia('muse', [.55, .35]) }, w => [g(['cla', 'mus'], 'Coucou', w('mes'))], { geste: 'S_Parle1', note: 'Personnages non officiels', pause: .4 }),
  fin(145, 'Demain : mes assistants'),
])
