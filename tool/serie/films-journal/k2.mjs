import { film, mik, tel, riko, eleve, prof, g, bing, fin, defi, G, IDEE } from './outils.mjs'
export default film('k2', 'ET SI… LE BAC ?', 'invincible', s => [
  s(1, 'theatre', { rik: riko(G, { h: 1.3 }), tel: tel('col-accueil') }, w => [{ eclat: true }, bing(0, 'etoile-3', .4), g('rik', 'S_Parle1', 0, 3), ...defi(w, ['bac-accueil', 'bac', -.15]), bing(w('bac'), 'or', .45)], { debut: .05, ...IDEE }),
  s(2, 'gymnase', { noe: eleve('noe', G, { h: 1.15 }), tel: tel('bac-accueil') }, w => [bing(w('seconde')), bing(w('premiere'), 'etoile-2'), bing(w('terminale'), 'etoile-3'), g('noe', 'Reflechir', w('souvent'), 2)]),
  s(3, 'bibliotheque', { mik: mik([-.42, .25]), rik: riko([.45, .15], { h: 1.2 }) }, w => [g('rik', 'Saluer', 1, 2)], { geste: 'S_Parle3', plans: [{ plan: ['mik', 'rik'], type: 'moyen', avance: .12 }] }),
  s(4, 'classe', { lin: eleve('lina', G, { h: 1.15 }), tel: tel('bac-lecons') }, w => [g('lin', 'F_Eureka', w('petites'), 2)]),
  s(5, 'laboratoire', { sou: prof('souris', G, { h: 1.15 }), tel: tel('bac-courbe') }, w => [g('sou', 'S_Parle2', 0, 3), ...defi(w, ['bac-molecule', 'molecule', -.2], ['e-globe', 'carte', -.2]), bing(w('molecule')), bing(w('carte'), 'etoile-2')]),
  s(6, 'bibliotheque', { fat: eleve('fatou', G, { h: 1.15 }), tel: tel('bac-question') }, w => [bing(w('erreur'), 'tampon', .3), bing(w('explication'), 'etoile-3')]),
  s(7, 'temple', { mik: mik([-.42, .25]), tel: tel('bac-note') }, w => [bing(w('quarante')), bing(w('soixante'), 'etoile-2')], { geste: 'S_Parle5' }),
  s(8, 'montagne', { rik: riko(G, { h: 1.25 }), tel: tel('bac-planning') }, w => [g('rik', 'S_Parle1', 0, 6)]),
  s(9, 'theatre', { wei: eleve('wei', G, { h: 1.15 }), tel: tel('bac-oral') }, w => [g('wei', 'F_Eureka', w('lapins'), 2), bing(w('chronometre'), 'tampon', .3)]),
  s(10, 'ecole-foret', { rik: riko(G, { h: 1.25 }), tel: tel('bac-jourj') }, w => [g('rik', 'S_Parle5', 0, 4)]),
  s(11, 'laboratoire', { mik: mik([-.42, .25]), tel: tel('chat:Cette leçon est juste ?|Je la compare au programme officiel, puis tu relis.') }, w => [], { geste: 'S_Parle4' }),
  s(12, 'scene-fete', { mik: mik([-.42, .25]), tel: tel('bac-accueil') }, w => [bing(w('bac'))], { geste: 'F_CestToi', ...IDEE }),
  fin(150, 'Demain : ton métier ?', 'Écris BAC en commentaire'),
])
