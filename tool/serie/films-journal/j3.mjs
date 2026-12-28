import { film, mik, tel, mur, jour, JOURS, main, ia, riko, logo, objet, eleve, prof, h, g, t, bing, cap, fin } from './outils.mjs'
export default film('j3', 'JOUR 3 · L’ÉCOLE DE RIKO', 'course', s => [
  s(1, 'laboratoire', { mik: mik([-.42, .3]), jour: jour([JOURS[1]], [.46, -.1, .3]) }, w => [h('jour', JOURS[2], .5), bing(.5, 'page-2', .5)], { geste: 'S_Parle3' }),
  s(2, 'forge', { mik: mik([0, .2]) }, w => [cap(w('Je'), ['mik'], 'gros')], { geste: 'F_Soupir', plans: { plan: ['mik'], type: 'taille', avance: .1 } }),
  s(3, 'forge', { mik: mik([-.42, .2]), cla: ia('claude', [.02, .6], { h: .62 }), tel: tel('mosaique:lecon0|route|lecon1|tuto0|lecon2', [.46, -.15]) }, w => [g('cla', 'Coucou', w('Claude')), h('tel', 'liste:Ma petite usine|Une leçon|Le décor|La voix|Les images', w('donne')), h('tel', 'mosaique:lecon0|route|lecon1|tuto0|lecon2', w('images') + 1.2)], { geste: 'S_Parle1', note: 'Personnage non officiel' }),
  s(4, 'forge', { mik: mik([-.38, .2]), tel: tel('mosaique:lecon0|route|lecon1|tuto0|lecon2') }, w => [g('mik', 'F_RegardeLa', w('corrige'), 1.5)], { geste: 'F_BrasCroises' }),
  s(5, 'laboratoire', { mik: mik([-.42, .2]), rik: riko([.42, .1], { humeur: 'surpris' }) }, w => [g('rik', 'Non', w('oui'), 1.5), cap(w('Une'), ['rik'], 'taille'), { tremble: .02, d: .6 }, cap(w('On'), ['mik', 'rik'], 'moyen'), h('rik', 'joie', w('On'))], { geste: 'F_HausserEpaules' }),
  s(6, 'potager', { mik: mik([-.42, .3]), ecr: tel('kits') }, w => [bing(w('carton'), 'ciseaux', .5)], { geste: 'S_Parle2', plans: { plan: ['mik', 'ecr'], type: 'moyen', avance: .12 } }),
  s(7, 'scene-fete', { mik: mik(), tel: tel('chiffre:Le soir du jour 3|623|leçons en place|406') }, w => [bing(.5, 'etoile-2')], { geste: 'F_CelebrerVictoire' }),
  s(8, 'foret-nuit', { mik: mik([-.25, .3]), rik: riko([1.6, -.6]) }, w => [{ va: 'rik', a: [.5, -.1], d: 1.5, retard: w('elle') }, { plan: [[-.45, .3, 1.42], [.55, .1, 1.3]], type: 'moyen', retard: w('elle') }], { geste: 'F_Viens', pause: .5, plans: { plan: ['mik'], type: 'taille', avance: .1 } }),
  fin(143, 'Demain : Riko arrive'),
])
