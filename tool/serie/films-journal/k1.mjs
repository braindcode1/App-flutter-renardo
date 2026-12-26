import { film, mik, tel, riko, eleve, prof, g, bing, fin, defi, G, IDEE } from './outils.mjs'
export default film('k1', 'ET SI… LE COLLÈGE ?', 'ouverture', s => [
  s(1, 'ecole-foret', { mik: mik([-.42, .25]), tel: tel('accueil') }, w => [{ eclat: true }, bing(0, 'etoile-3', .4), ...defi(w, ['col-accueil', 'devenait', -.1]), bing(w('devenait'), 'or', .4)], { geste: 'S_Parle1', debut: .05, ...IDEE }),
  s(2, 'classe', { lin: eleve('lina', [-.6, .3], { h: .9 }), rik: riko([0, .2], { h: 1.25 }), noe: eleve('noe', [.6, .3], { h: .9 }) }, w => [g('rik', 'Saluer', 0, 2.2), g(['lin', 'noe'], 'Hourra', w('Eux'), 2.2)], { plans: [{ plan: ['lin', 'rik', 'noe'], type: 'large', avance: .12 }] }),
  s(3, 'montagne', { mik: mik([-.42, .25]), tel: tel('col-accueil') }, w => [bing(w('cinquième')), bing(w('quatrième'), 'etoile-2'), bing(w('troisième'), 'etoile-3')], { geste: 'S_Parle3' }),
  s(4, 'laboratoire', { sou: prof('souris', G, { h: 1.15 }), tel: tel('col-matieres') }, w => [g('sou', 'S_Parle2', 0, 3)]),
  s(5, 'theatre', { lin: eleve('lina', G, { h: 1.15 }), tel: tel('jour') }, w => [g('lin', 'F_Eureka', w('plus'), 2), ...defi(w, ['e-fruits', 0], ['col-defis', 'plus', -.1]), bing(w('plus'))]),
  s(6, 'bibliotheque', { rik: riko(G, { h: 1.3 }), tel: tel('col-aide') }, w => [g('rik', 'S_Parle5', 0, 3.5)]),
  s(7, 'classe', { fat: eleve('fatou', G, { h: 1.15 }), tel: tel('col-aide') }, w => [g('fat', 'Reflechir', 0, 1.6), ...defi(w, ['col-fractions', 'reprend', -.2]), bing(w('images'), 'etoile-2')]),
  s(8, 'jardin-fleurs', { noe: eleve('noe', G, { h: 1.15 }), tel: tel('store6') }, w => [...defi(w, ['col-cartes', 'revision', -.4]), bing(w('revision'), 'or', .4), g('noe', 'Hourra', w('defies'), 2)]),
  s(9, 'gymnase', { rik: riko(G, { h: 1.25 }), tel: tel('col-brevet') }, w => [g('rik', 'S_Parle1', 0, 5)]),
  s(10, 'laboratoire', { mik: mik([-.42, .25]), tel: tel('chat:J’ai une idée : le collège de Riko !|On construit ensemble. Et on vérifie tout.') }, w => [], { geste: 'S_Parle4' }),
  s(11, 'ecole-foret', { mik: mik([-.42, .25]), tel: tel('col-accueil') }, w => [bing(w('college'))], { geste: 'F_CestToi', ...IDEE }),
  fin(149, 'Demain : le bac ?', 'Écris COLLÈGE en commentaire'),
])
