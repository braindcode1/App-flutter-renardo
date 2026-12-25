// Saison 1, épisode 1 : La forêt qui oubliait ses noms (leçon 198 : animal, végétal, ni l'un ni l'autre).
import { decor, eleve, prof, carte, chose, nature, bois, son, effet, musique, REPLIQUES } from '../commun.mjs'
const arbre = (o = {}) => chose('arbre-livre', 3.1, [0, -1.6], { vent: true, ...o })
const brumeux = (place, o = {}) => ({ ...chose('grand-brumeux', 1.9, place), borne: 45, flotte: .07, dodo: 1.7, ...o })
export default {
  titre: 'La forêt qui oubliait ses noms', voix: REPLIQUES + '/s01e01', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Grand Brumeux': 'brumeux', Lina: 'lina', 'Noé': 'noe', 'Papi Hulot': 'hulot', Fraisie: 'fraisie', Riko: 'riko', 'Solène': 'solene' },
  scenes: [
    { // 1. La nuit : l'Arbre-Livre, puis le voleur
      decor: decor('foret-nuit', .63, { retourne: true }), ton: 'nuit', fondu: .6, debut: .8, objets: bois(3),
      persos: { arbre: arbre(), feuille: { glb: 'feuille', place: [.35, -.75, 1.25], tetu: true }, brumeux: brumeux([3.6, -.2]) },
      script: [
        { plan: ['arbre'], type: 'moyen', haut: .06, avance: .3, tourne: 12 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'arbre', y: 1.9, R: 4, o: .5, d: 21 }, { fx: 'poussiere', sur: 'arbre', R: 2, h: 1.6, n: 50, d: 20 },
        { titre: 'La forêt qui oubliait ses noms', petit: 'L\'école de Riko · Épisode 1', d: 4.2 }, { attend: 1 }, { dit: 'n1', pause: .1 },
        { plan: ['feuille'], type: 'large', zoom: 1.8, avance: .3 }, { dit: 'n2', pause: .5 },
        { va: 'brumeux', a: [1.15, -.1], d: 3 }, { fx: 'brume' }, { plan: ['brumeux', 'arbre'], type: 'taille', angle: -8, avance: .15, zoom: .72 }, { son: effet('vent'), v: .5 }, { dit: 'n3', pause: .4 },
        { plan: ['brumeux'], type: 'gros', angle: 8, avance: .12 }, { regarde: 'brumeux', vers: 'feuille' }, { dit: 'b1' },
        { plan: ['brumeux', 'feuille'], type: 'moyen', angle: -8, suit: true }, { tremble: .05, d: .8 }, { va: 'feuille', a: [.2, .5, .9], d: 1.1 }, { regarde: 'brumeux', vers: 0 }, { son: son('papier') }, { gris: .85, d: 3.5 }, { dit: 'b2', pause: .2 },
        { plan: [[1.5, 0, 1.6]], type: 'tresLarge' }, { va: 'brumeux', a: [5, -1], d: 2 }, { va: 'feuille', a: [4.8, -.3, .9], d: 2 }, { attend: 1.5 },
      ] },
    { // 2. Le matin : Lina et Noé marchent dans la forêt trop silencieuse
      decor: decor('foret-printemps', .61), gris0: .55, objets: bois(5),
      persos: { lina: eleve('lina', [-4.6, .1]), noe: eleve('noe', [-5.5, -.25]), hulot: carte('hulotte', .85, [2.05, -.15], { ry: -20 }) },
      script: [
        { gris: .55, d: .1 }, { va: 'lina', a: [-.35, .15], d: 9.2 }, { va: 'noe', a: [-1.25, -.15], d: 9.4 }, { plan: ['lina', 'noe'], type: 'moyen', suit: true, angle: 24, tourne: -34, haut: .04 }, { regarde: 'lina', vers: [3, 1, 1.8] }, { regarde: 'noe', vers: 'lina' }, { dit: 'n4', pause: .5 },
        { plan: ['lina'], type: 'gros' }, { geste: 'lina', nom: 'Chut' }, { dit: 'l1', a: 'noe', geste: 'Ecoute' },
        { plan: ['noe'], type: 'gros' }, { humeur: 'noe', est: 'peur' }, { dit: 'o1' },
        { plan: ['lina', 'noe'], type: 'taille', angle: 6 }, { dit: 'l2', a: [0, 3, 1.6], pause: .5 },
        { regarde: 'lina', vers: 'hulot' }, { regarde: 'noe', vers: 'hulot' }, { va: 'lina', a: [1, .2], d: 2 }, { va: 'noe', a: [.25, -.25], d: 2.2 }, { plan: ['lina', 'hulot'], type: 'moyen', suit: true, angle: -20 }, { humeur: 'lina', est: 'surpris' }, { attend: 1.7 }, { dit: 'l3', a: 'hulot' },
        { plan: ['hulot'], type: 'gros', avance: .1 }, { geste: 'hulot', nom: 'Repos_Mains_Dos', d: 9 }, { dit: 'h1', a: 'lina' },
        { humeur: 'lina', est: 'joie' }, { plan: ['lina', 'noe'], type: 'taille', angle: 26 }, { geste: 'noe', nom: 'Confused_Scratch', d: 4 }, { dit: 'l4', a: 'hulot' },
        { plan: ['hulot', 'lina'], type: 'taille', angle: -16 }, { dit: 'h2', a: 'lina', geste: 'Non_Doigt' },
      ] },
    { // 3. Riko explique, et la fraise arrive
      decor: decor('foret-printemps', .61), gris0: .55, objets: bois(8),
      persos: { hulot: carte('hulotte', .85, [.75, -.45], { ry: -25 }), lina: eleve('lina', [-.15, -.1]), noe: eleve('noe', [-.95, -.35]), riko: prof('riko', [4.6, .5]), fraisie: carte('fraisie', .75, [-4, .75]) },
      script: [
        { gris: .55, d: .1 }, { plan: ['lina'], type: 'taille' }, { regarde: 'lina', vers: [4, .5, 1] }, { dit: 'l5', geste: 'Attends', pause: 0 },
        { va: 'riko', a: [1.75, .1], d: 1.9 }, { plan: ['riko'], type: 'large', suit: true, angle: 25 }, { regarde: 'noe', vers: 'riko' }, { attend: 1.6 },
        { plan: ['riko', 'lina'], type: 'taille', angle: -24 }, { dit: 'r1', a: 'lina' },
        { plan: ['noe'], type: 'gros' }, { humeur: 'noe', est: 'peur' }, { dit: 'o2', a: 'lina', geste: 'JaiPeur', pause: .4 },
        { humeur: 'noe', est: 'content' }, { plan: ['riko', 'lina', 'noe'], type: 'taille', angle: -6, avance: .1 }, { dit: 'r2', a: 'lina', geste: 'Reflechir' }, { humeur: 'lina', est: 'joie' }, { geste: 'lina', nom: 'Idee' }, { attend: .9 },
      ] },
    { // 4. Les trois questions au hibou
      decor: decor('foret-printemps', .61), gris0: .5, objets: bois(8),
      persos: { hulot: carte('hulotte', .85, [.55, -.1], { ry: -30 }), lina: eleve('lina', [-1.7, .1], { humeur: 'joie' }), noe: eleve('noe', [-1.75, -.75]), fraisie: carte('fraisie', .75, [-4.4, .9]) },
      script: [
        { gris: .5, d: .1 }, { va: 'lina', a: [-.4, .05], d: 1.7 }, { regarde: 'hulot', vers: 'lina' }, { plan: ['lina', 'hulot'], type: 'taille', suit: true, angle: 8 }, { panneau: ['Il est né', 'Il mange', 'Il grandit'] }, { attend: .9 }, { dit: 'l6', a: 'hulot', geste: 'Reflechir' },
        { plan: ['hulot'], type: 'gros' }, { dit: 'h3', a: 'lina', geste: 'Parle_Calme' }, { coche: 0 }, { son: son('etoile-1') }, { attend: .3 },
        { plan: ['lina', 'hulot'], type: 'taille', angle: 20 }, { dit: 'l7', a: 'hulot' }, { plan: ['hulot'], type: 'gros' }, { dit: 'h4', a: 'lina', geste: 'Mange' }, { coche: 1 }, { son: son('etoile-2') }, { attend: .3 },
        { plan: ['lina'], type: 'gros' }, { dit: 'l8', a: 'hulot' }, { plan: ['hulot'], type: 'taille', avance: .12 }, { dit: 'h5', a: 'lina', geste: 'Raconte' }, { coche: 2 }, { son: son('etoile-3') }, { attend: .5 },
        { plan: ['lina', 'hulot'], type: 'taille', angle: -6, avance: .12 }, { mot: 'VIVANT !', sur: 'hulot', d: 3.4, fond: '#ffe07a', retard: 2.2 }, { gris: .3, d: 4 }, { dit: 'l9', a: 'hulot', geste: 'Idee', pause: .15 }, { finPanneau: true },
        { fx: 'coeur', sur: 'hulot', d: 1.2, R: 1.3 }, { mot: 'Animal', sur: 'hulot', d: 2.6, fond: '#ffd2e2' }, { son: son('animal') }, { humeur: 'hulot', est: 'joie' }, { plan: ['hulot'], type: 'gros' }, { dit: 'h6', a: 'lina', geste: 'Surprise', pause: -1.6 },
        { plan: ['hulot', 'lina'], type: 'moyen', suit: true, haut: -.06 }, { geste: 'hulot', nom: 'Vole_Sur_Place', d: 9 }, { va: 'hulot', a: [.5, -.15, .75], d: 1.6 }, { geste: 'lina', nom: 'Applaudir' }, { attend: 2.4 },
      ] },
    { // 5. La fraise, puis le caillou
      decor: decor('jardin-fleurs', .58), gris0: .35, objets: [{ glb: nature('buisson-1'), h: .5, x: -2.2, z: -.9 }, { glb: nature('buisson-2'), h: .6, x: 2.4, z: -1.2 }],
      persos: { lina: eleve('lina', [.45, .05], { ry: -30 }), noe: eleve('noe', [1.25, -.35], { ry: -30 }), fraisie: carte('fraisie', .75, [-3.2, .4]), hulot: { ...carte('hulotte', .85, [1.9, -.7, .5], { flotte: .08 }) }, caillou: chose('rocher-2', .42, [-1.35, .35], { ry: 20 }) },
      script: [
        { gris: .35, d: .1 }, { geste: 'hulot', nom: 'Vole_Sur_Place', d: 90 }, { va: 'fraisie', a: [-.35, .15], d: 2.2 }, { plan: ['fraisie', 'lina'], type: 'moyen', suit: true, angle: -10 }, { attend: 1.5 }, { dit: 'f1', a: 'lina', geste: 'Crie_Hourra' },
        { humeur: 'lina', est: 'joie' }, { plan: ['lina', 'fraisie'], type: 'taille', angle: 12, avance: .1 }, { mot: 'Végétal', sur: 'fraisie', d: 3, fond: '#cdf5b4', retard: 6.2 }, { gris: .12, d: 7 }, { dit: 'l10', a: 'fraisie', geste: 'Compter' }, { son: son('vegefruit') }, { fx: 'coeur', sur: 'fraisie', d: 1.2 },
        { plan: ['fraisie'], type: 'moyen', angle: -6 }, { humeur: 'fraisie', est: 'joie' }, { regarde: 'fraisie', vers: 10 }, { dit: 'f2', a: false, geste: 'Saut_De_Joie' },
        { va: 'fraisie', a: [-2.1, -.7], d: 1.6 }, { va: 'lina', a: [-.6, .3], d: 1.9 }, { va: 'noe', a: [.15, -.2], d: 1.9 }, { regarde: 'lina', vers: 'caillou' }, { regarde: 'noe', vers: 'caillou' }, { plan: ['lina', 'caillou'], type: 'moyen', suit: true, angle: 10 }, { dit: 'n5' },
        { plan: ['caillou', 'lina'], type: 'taille', angle: -18, haut: .08 }, { panneau: ['Il est né', 'Il mange', 'Il grandit'] }, { regarde: 'lina', vers: 'caillou' }, { dit: 'l11', a: 'caillou', geste: 'Ecoute' },
        { plan: ['caillou'], type: 'large', avance: .25 }, { coche: 0, ok: false, retard: .4 }, { coche: 1, ok: false, retard: 1.1 }, { coche: 2, ok: false, retard: 1.8 }, { attend: .4 }, { dit: 'n6' }, { finPanneau: true },
        { regarde: 'lina', vers: 'caillou' }, { plan: ['lina', 'caillou', 'noe'], type: 'taille', angle: 8 }, { mot: 'Pas vivant', sur: 'caillou', d: 3, fond: '#e3e6ee', retard: 1 }, { gris: 0, d: 4 }, { dit: 'l12', geste: 'PresenterADroite', a: 'caillou', pause: .5 },
      ] },
    { // 6. Le retour du voleur : les trois noms rendent la lumière
      decor: decor('foret-printemps', .61, { teinte: '#b9a9d8' }), ton: 'brume', objets: bois(3),
      persos: { arbre: arbre(), brumeux: brumeux([4.4, -.3]), feuille: { glb: 'feuille', place: [4.2, .3, .8], tetu: true }, noe: eleve('noe', [-1.55, -.1], { ry: 30 }), lina: eleve('lina', [-.75, .25], { ry: 30 }), riko: prof('riko', [-1.35, -.95], { ry: 30 }), hulot: carte('hulotte', .85, [-2.2, .4], { ry: 30 }), fraisie: carte('fraisie', .75, [-.25, .75], { ry: 30 }) },
      script: [
        { gris: .35, d: 1 }, { fx: 'brume', d: 17 }, { va: 'brumeux', a: [1.35, -.1], d: 2.8 }, { va: 'feuille', a: [.42, .55, .95], d: 2.8 }, { son: effet('vent'), v: .6 }, { plan: ['noe', 'lina'], type: 'taille', angle: 16 }, { humeur: ['noe', 'lina'], est: 'peur' }, { dit: 'o3', a: 'brumeux', geste: 'Regarde' },
        { plan: ['brumeux'], type: 'taille', angle: -14, haut: -.12, avance: .15 }, { tremble: .06, d: 2.4 }, { dit: 'b3', a: 'lina' },
        { plan: ['riko', 'lina', 'noe', 'fraisie'], type: 'taille', angle: 18 }, { humeur: ['noe', 'lina', 'fraisie', 'hulot'], est: 'joie' }, { dit: 'r3', a: 'lina', geste: 'Fort' }, { regarde: 'lina', vers: 'brumeux' },
        { plan: ['lina', 'hulot', 'fraisie', 'noe'], type: 'taille', angle: 10, avance: .2 }, { geste: 'hulot', nom: 'Pouvoir_Charge', d: 3 }, { geste: 'fraisie', nom: 'Pouvoir_Charge', d: 3 }, { geste: 'noe', nom: 'LeverLesBras' }, { fx: 'halo', sur: 'lina', d: 7, R: 2.6 }, { fx: 'poussiere', sur: 'lina', d: 7 }, { dit: 'l13', a: 'brumeux', geste: 'LeverLesBras', pause: 0 },
        { plan: ['lina', 'brumeux'], type: 'moyen', angle: -4 }, { eclat: true }, { son: son('or'), v: .7 }, { fx: 'rayon', de: 'lina', vers: 'feuille', d: 3.4, vy: .2 }, { fx: 'rayon', de: 'hulot', vers: 'feuille', d: 3.4, vy: .2, couleur: '#ff9ec4' }, { fx: 'rayon', de: 'fraisie', vers: 'feuille', d: 3.4, vy: .2, couleur: '#8ff07a' }, { geste: 'lina', nom: 'SuperHeros' }, { gris: 0, d: 2 }, { attend: .9 },
        { taille: 'brumeux', a: .4, d: 2.6 }, { va: 'feuille', a: [.35, .1, 1.6], d: 2 }, { plan: ['brumeux'], type: 'large', zoom: .75, suit: true }, { dit: 'b4', a: false }, { va: 'brumeux', a: [4.8, -1.4], d: 1.6 }, { attend: 1.1 },
      ] },
    { // 7. L'arbre se rallume, et une voix appelle
      decor: decor('foret-printemps', .61), objets: bois(3),
      persos: { arbre: arbre(), feuille: { glb: 'feuille', place: [.3, .5, .95], tetu: true }, lina: eleve('lina', [-.45, .35], { ry: 20, humeur: 'joie' }), noe: eleve('noe', [1.05, .35], { ry: -20 }), riko: prof('riko', [-1.35, -.2], { ry: 25 }) },
      script: [
        { regarde: 'lina', vers: 'feuille' }, { regarde: 'noe', vers: 'feuille' }, { regarde: 'riko', vers: 'feuille' }, { fx: 'lucioles' }, { fx: 'halo', sur: 'feuille', y: .2, R: 1.6 }, { plan: ['lina', 'feuille', 'noe'], type: 'taille', avance: .15 }, { attend: .6 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', echo: true, a: false, pause: .1, avec: true }, { attend: 3.2 },
      ], fin: 0 },
    { decor: decor('chateau-brumes', .57), ton: 'soir', persos: { feuille: { glb: 'feuille', place: [0, .6, .5], tetu: true } }, debut: .1,
      script: [{ fx: 'brume', h: .5, o: .22 }, { fx: 'lucioles' }, { plan: [[0, -4, 3.2]], type: 'large', avance: .3, dy: .4 }, { attend: 2.4 }, { dit: 's2', echo: true, pause: .4 }] },
    { decor: decor('foret-printemps', .61), objets: bois(3),
      persos: { arbre: arbre(), feuille: { glb: 'feuille', place: [.3, .5, .95], tetu: true }, lina: eleve('lina', [-.45, .35], { ry: 20 }), noe: eleve('noe', [1.05, .35], { ry: -20 }), riko: prof('riko', [-1.35, -.2], { ry: 25 }) },
      script: [
        { fx: 'lucioles' }, { fx: 'halo', sur: 'feuille', y: .2, R: 1.6, d: 17 }, { regarde: 'lina', vers: 'feuille' }, { regarde: 'riko', vers: 'feuille' }, { plan: ['noe'], type: 'gros' }, { dit: 'o4', a: 'feuille' },
        { plan: ['feuille'], type: 'large', zoom: 2 }, { dit: 's3', echo: true, a: false }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe', 'lina'], type: 'taille', angle: -8 }, { dit: 'o5', a: 'lina', geste: 'JaiFaim' }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Rire' }, { attend: .9 },
        { plan: ['lina'], type: 'gros', avance: .14 }, { dit: 'l14', a: 'feuille', geste: 'Fort' }, { plan: ['riko', 'lina', 'noe'], type: 'taille' }, { dit: 'r4', a: 'lina' },
        { va: 'feuille', a: [.35, -.75, 1.6], d: 2.4 }, { va: 'lina', a: [-2.6, 2.4], d: 7, retard: .8 }, { va: 'noe', a: [-1.7, 2.7], d: 6.6, retard: .5 }, { va: 'riko', a: [-3.4, 1.7], d: 7, retard: .9 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' },
        { plan: ['arbre'], type: 'moyen', avance: -.3, haut: .04 }, { son: son('monde') }, { fx: 'poussiere', sur: 'arbre', R: 2, h: 1.6, n: 60 }, { fx: 'lumieres', sur: 'arbre', y: 2.1, R: 1.4 }, { dit: 'n7', pause: .3 }, { titre: 'À dimanche !', petit: 'Épisode 2 : le caillou qui voulait un anniversaire', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
