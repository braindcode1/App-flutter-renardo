import { film, mik, tel, riko, eleve, ia, logo, g, bing, fin, defi, G, IDEE } from './outils.mjs'
const NO = { note: 'Personnages non officiels' }, duo = { plans: [{ plan: ['cla', 'mus'], type: 'moyen', avance: .12 }] }
export default film('k4', 'ET SI… SANS MOI ?', 'course', s => [
  s(1, 'gare', { mik: mik([-.42, .25]), tel: tel('lg-accueil') }, w => [{ eclat: true }, bing(0, 'etoile-3', .4)], { geste: 'S_Parle1', debut: .05, ...IDEE }),
  s(2, 'ville', { lin: eleve('lina', G, { h: 1.15 }), tel: tel('lg-accueil') }, w => [g('lin', 'Saluer', 0, 2), ...defi(w, ['lg-anglais', 'anglais', -.1], ['lg-espagnol', 'espagnol', -.1], ['lg-arabe', 'arabe', -.1], ['lg-japonais', 'japonais', -.1]), bing(w('anglais')), bing(w('espagnol'), 'etoile-2'), bing(w('japonais'), 'etoile-3')], { pause: .8 }),
  s(3, 'montagne', { cla: ia('claude', [-.62, .25]), mus: ia('muse', [-.12, .1]), tel: tel('lang-routine', [.56, -.12]) }, w => [g(['cla', 'mus'], 'Saluer', .3, 2.2), g(['cla', 'mus'], 'Discuter', w('parlent'), 2)], NO),
  s(4, 'laboratoire', { mus: ia('muse', G, { h: 1.1 }), tel: tel('chatmuse:Claude, construis l’application et ses vidéos.|C’est parti !') }, w => [g('mus', 'S_Parle2', 0, 4)], NO),
  s(5, 'laboratoire', { cla: ia('claude', G, { h: 1.1 }), tel: tel('liste:Claude construit|L’application|Les vidéos|Les tests') }, w => [g('cla', 'S_Parle1', 0, 3), bing(w('pret'), 'construit', .4), g('cla', 'Hourra', w('pret'), 2)], NO),
  s(6, 'ville', { mus: ia('muse', G, { h: 1.1 }), tel: tel('lang-fiche') }, w => [g('mus', 'S_Parle5', 0, 4)], NO),
  s(7, 'bibliotheque', { mik: mik([-.42, .25]), tel: tel('lang-valide') }, w => [bing(w('comptes')), bing(w('securite'), 'etoile-2'), bing(w('tout'), 'tampon', .4)], { geste: 'S_Parle3' }),
  s(8, 'portail-temps', { rik: riko(G, { h: 1.25 }), tel: tel('lang-semaine') }, w => [g('rik', 'S_Tend', 0, 3), ...defi(w, ['lg-anglais', 'apprendre', -.2], ['mes-livres', 'livre', -.1], ['e-aventure', 'jeu', -.1])]),
  s(9, 'temple', { mik: mik([-.42, .25]), tel: tel('lang-methode') }, w => [bing(w('bonne'), 'or', .35)], { geste: 'S_Parle4' }),
  s(10, 'foret-automne', { cla: ia('claude', [-.4, .2], { h: 1.1 }), mus: ia('muse', [.4, .2], { h: 1.1 }) }, w => [g(['cla', 'mus'], 'Reflechir', .2, 2), g(['cla', 'mus'], 'Hourra', w('mais'), 2.2)], { ...duo, ...NO }),
  s(11, 'scene-fete', { mik: mik([-.42, .25]), tel: tel('lang-methode') }, w => [bing(w('methode', 1))], { geste: 'F_CestToi' }),
  s(12, 'scene-fete', { mik: mik([-.42, .25]), mus: ia('muse', [.42, .2], { h: 1.1, humeur: 'joie' }) }, w => [g('mus', 'Saluer', .2, 2.4), g('mik', 'F_BrasOuverts', w('Haha'), 1.6), bing(w('Haha'), 'etoile-3', .4)], { plans: [{ plan: ['mik', 'mus'], type: 'moyen', avance: .12 }], pause: .5, ...NO }),
  fin(152, 'Et mets un j’aime !', 'Écris MÉTHODE en commentaire'),
])
