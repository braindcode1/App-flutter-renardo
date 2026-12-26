import { film, mik, tel, mur, jour, JOURS, main, ia, riko, logo, objet, eleve, prof, h, g, t, bing, cap, fin } from './outils.mjs'
export default film('j2', 'JOUR 2 · L’ÉCOLE DE RIKO', 'foret', s => [
  s(1, 'bibliotheque', { mik: mik([-.42, .3]), jour: jour([JOURS[0]], [.46, -.1, .3]) }, w => [h('jour', JOURS[1], w('Aujourd')), bing(w('Aujourd'), 'page-2', .5)], { geste: 'S_Parle1' }),
  s(2, 'jardin-fleurs', { mik: mik([-.42, .2]), lin: eleve('lina', [.18, .55], { h: .95 }), tel: tel('store4', [.62, -.3], { h: 1.6 }) }, w => [g('lin', 'F_LireDebout', 0, 4), g('lin', 'Reflechir', w('Alors'))], { geste: 'S_Parle4' }),
  s(3, 'scene-fete', { mik: mik(), log: logo('elevenlabs', 'ElevenLabs', [.42, .1, .62], { h: .62 }), tel: tel('vide', [9, 0]) }, w => [bing(w('ElevenLabs'), 'etoile-2')], { geste: 'S_Parle2' , plans: { plan: ['mik', 'log'], type: 'moyen', avance: .15 } }),
  s(4, 'laboratoire', { mik: mik([-.42, .2]), rik: riko([.42, .2], { humeur: 'joie' }) }, w => [g('rik', 'Saluer', w('personnage')), cap(w('bouge'), ['mik'], 'gros')], { geste: 'F_RegardeLa' }),
  s(5, 'laboratoire', { mik: mik([0, .2]) }, w => [], { plans: { plan: ['mik'], type: 'gros', avance: .06 }, pause: .3 }),
  s(6, 'laboratoire', { mik: mik([0, .2]) }, w => [], { geste: 'Compter', plans: { plan: ['mik'], type: 'taille', avance: .1 } }),
  s(7, 'mer', { mik: mik(), tel: tel('tuto', [.44, -.12], { humeur: 'liste:Sans Internet|En voiture|Dans le train|En vacances' }) }, w => [], { geste: 'F_Fier' }),
  s(8, 'scene-fete', { mik: mik(), tel: tel('chiffre:Le soir du jour 2|406|leçons prêtes|346') }, w => [bing(.5, 'etoile-2'), h('tel', 'mosaique:lecon0|route|lecon1|tuto0|lecon2', w('Demain'))], { geste: 'F_CelebrerVictoire' }),
  fin(142, 'Demain : les vidéos'),
])
