import { film, mik, tel, mur, jour, JOURS, main, ia, riko, logo, objet, eleve, prof, h, g, t, bing, cap, fin } from './outils.mjs'
const non = { note: 'Personnages non officiels' }
export default film('j6', 'JOUR 6 · L’ÉCOLE DE RIKO', 'monde', s => [
  s(1, 'scene-fete', { mik: mik([0, -.1]), cla: ia('claude', [-.55, .25]), gpt: ia('chatgpt', [.55, .25]) }, w => [g(['cla', 'gpt'], 'Coucou', w('assistants'))], { geste: 'S_Parle1', ...non }),
  s(2, 'laboratoire', { cla: ia('claude', [-.62, .1]), gpt: ia('chatgpt', [0, .3]), mus: ia('muse', [.62, .1]) }, w => [cap(w('Claude'), ['cla'], 'taille'), g('cla', 'Coucou', w('Claude'), 1.2), cap(w('ChatGPT'), ['gpt'], 'taille'), g('gpt', 'Coucou', w('ChatGPT'), 1.2), cap(w('Muse'), ['mus'], 'taille'), g('mus', 'Coucou', w('Muse'), 1.2), cap(w('expliquent'), ['cla', 'gpt', 'mus'])], non),
  s(3, 'bibliotheque', { mik: mik(), tel: tel('ia') }, w => [], { geste: 'F_CoeurMains', ...non }),
  s(4, 'bibliotheque', { mik: mik(), tel: tel('store4') }, w => [h('tel', 'mes-livres', w('fiches')), bing(w('fiches'), 'page-1', .4)], { geste: 'F_LireDebout' }),
  s(5, 'montagne', { mik: mik(), tel: tel('store5') }, w => [h('tel', 'permis', w('permis')), bing(w('permis'), 'or')], { geste: 'F_RegardeLa' }),
  s(6, 'ville', { mus: ia('muse', [-.4, .25], { h: 1.2 }), tel: tel('chatmuse:Prépare nos pages et le planning.|C’est prêt ! Tu valides ?', [.42, -.1]), l1: logo('instagram', 'Instagram', [-.62, -.3, 1.32], { h: .34 }), l2: logo('youtube', 'YouTube', [-.22, -.3, 1.4], { h: .34 }) }, w => [g('mus', 'Parle_Joyeux', .3, 3), h('tel', 'jour', w('planning'))], { ...non, plans: { plan: ['mus', 'tel'], type: 'moyen', avance: .1 } }),
  s(7, 'scene-fete', { mik: mik(), tel: tel('barres:Leçons au fil des jours|Lun=346|Mar=406|Mer=623|Jeu=720|Ven=750|Sam=765') }, w => [bing(w('lapplication'), 'etoile-3', .4)], { geste: 'F_CelebrerVictoire', pause: .4 }),
  s(8, 'foret-nuit', { mik: mik([0, .2]) }, w => [cap(w('sans'), ['mik'], 'gros')], { geste: 'F_Viens', pause: .4, plans: { plan: ['mik'], type: 'taille', avance: .1 } }),
  fin(146, 'Demain : je me repose'),
])
