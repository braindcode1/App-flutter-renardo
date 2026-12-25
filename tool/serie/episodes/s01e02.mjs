// Saison 1, épisode 2 : Le caillou qui voulait un anniversaire (leçon 197 : qu'est-ce qu'un être vivant ?).
import { decor, eleve, prof, chose, nature, objet, bois, son, effet, musique, REPLIQUES } from '../commun.mjs'
const riv = { decor: decor('riviere', .56) }, pierre = (place, o = {}) => ({ ...chose('vilain-caillou', .4, place), borne: 60, dodo: 1.1, tetu: false, ...o }), chapeau = o => objet('chapeau', [0, 0], { sur: 'caillou', haut: .93, penche: -.12, ...o })
const herbes = [{ glb: nature('buisson-1'), h: .4, x: -2.4, z: -1.3 }, { glb: nature('feuillu-1'), h: 2.8, x: -3.1, z: -3.6 }, { glb: nature('buisson-2'), h: .5, x: 2.9, z: -1.9 }, { glb: nature('fleur-lumiere'), h: .5, x: -1.9, z: -2.1 }]
export default {
  titre: 'Le caillou qui voulait un anniversaire', voix: REPLIQUES + '/s01e02', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Caillou: 'caillou', Lina: 'lina', 'Noé': 'noe', Riko: 'riko', 'Solène': 'solene' },
  scenes: [
    { // 1. Le caillou, son chapeau, son gâteau
      ...riv, objets: herbes, fondu: .6, debut: .8, persos: { caillou: pierre([0, 0], { ry: 8 }), chapeau: { ...chapeau(), taille: 0 }, gateau: { ...objet('gateau', [.52, .22]), taille: 0 } },
      script: [
        { titre: 'Le caillou qui voulait un anniversaire', petit: 'L\'école de Riko · Épisode 2', d: 4 }, { plan: ['caillou'], type: 'tresLarge', zoom: 1.5, avance: .35, haut: .04 }, { attend: .6 }, { dit: 'n1', a: false, pause: .4 },
        { plan: ['caillou', 'gateau'], type: 'moyen', zoom: 1.3, avance: .15, haut: .1 }, { taille: 'chapeau', a: 1, d: .4, retard: .6 }, { son: son('jeu-ouvre'), retard: .6 }, { taille: 'gateau', a: 1, d: .4, retard: 1.5 }, { son: son('carte'), retard: 1.5 }, { dit: 'n2', a: false, pause: .3 },
        { plan: ['caillou'], type: 'gros', zoom: 1.45, dy: .05, avance: .12 }, { regarde: 'caillou', vers: 'gateau' }, { dit: 'c1' },
      ] },
    { // 2. Lina et Noé arrivent et mesurent
      ...riv, objets: herbes, persos: { caillou: pierre([.35, 0], { ry: -20 }), chapeau: chapeau(), gateau: objet('gateau', [1, .3]), lina: eleve('lina', [-3.4, .1]), noe: eleve('noe', [-4.1, -.35]), metre: { ...objet('metre', [-.02, .16]), taille: 0 } },
      script: [
        { va: 'lina', a: [-.55, .1], d: 3 }, { va: 'noe', a: [-1.15, -.35], d: 3.2 }, { plan: ['lina', 'noe'], type: 'moyen', suit: true, angle: 20, tourne: -20 }, { attend: 2.8 }, { plan: ['lina', 'caillou'], type: 'taille', angle: -8 }, { regarde: 'lina', vers: 'caillou' }, { dit: 'l1', a: 'caillou', geste: 'S_Ecoute' },
        { plan: ['caillou'], type: 'gros', zoom: 1.45, dy: .05, avance: .12 }, { dit: 'c2', a: 'lina' }, { plan: ['lina', 'noe'], type: 'taille', angle: 14 }, { dit: 'l2', a: 'noe', geste: 'Idee', pause: .1 },
        { va: 'noe', a: [.05, -.42], d: 1.4 }, { plan: ['noe', 'caillou', 'lina'], type: 'taille', angle: -6 }, { taille: 'metre', a: 1, d: .3, retard: .9 }, { son: son('construit'), retard: .9 }, { attend: 1.2 }, { mot: '40 cm', sur: 'metre', d: 2.8, fond: '#ffe07a' }, { dit: 'o1', a: 'caillou' },
        { plan: ['noe', 'caillou'], type: 'taille', angle: 6, avance: .12 }, { mot: '40 cm', sur: 'metre', d: 2.6, fond: '#ffe07a' }, { dit: 'o2', a: 'caillou', geste: 'JeNeSaisPas' }, { humeur: 'lina', est: 'joie' }, { attend: .4 },
      ] },
    { // 3. Le gâteau, l'arbre, le vent
      ...riv, objets: herbes, persos: { arbre: chose('feuillu-2', 3, [1.9, -1.5], { vent: true }), caillou: pierre([.35, 0], { ry: -10 }), chapeau: chapeau(), part: objet('part', [.32, .42]), lina: eleve('lina', [-.5, .05]), noe: eleve('noe', [-1.15, -.3]), riko: prof('riko', [-4, .3]) },
      script: [
        { panneau: ['Il naît', 'Il mange', 'Il grandit'] }, { plan: ['caillou', 'part', 'lina'], type: 'moyen', avance: .2, haut: .05 }, { regarde: 'lina', vers: 'part' }, { regarde: 'noe', vers: 'part' }, { regarde: 'caillou', vers: 'part' }, { va: 'part', a: [2.4, .9], d: 3, retard: 5.6 }, { coche: 1, ok: false, retard: 5.8 }, { coche: 2, ok: false, retard: 6.4 }, { coche: 0, ok: false, retard: 5.2 }, { dit: 'n3', a: false, pause: .9 }, { finPanneau: true },
        { plan: ['caillou'], type: 'gros', zoom: 1.45, dy: .05 }, { regarde: 'caillou', vers: 'arbre' }, { dit: 'c3' }, { regarde: 'lina', vers: 'arbre' }, { plan: ['lina', 'caillou', 'arbre'], type: 'large', zoom: .8, angle: -14 }, { mot: 'Vivant !', sur: 'arbre', d: 2.5, fond: '#cdf5b4', retard: 6 }, { dit: 'l3', a: 'caillou', geste: 'MontrerEnHaut' },
        { son: effet('vent'), v: .5 }, { fx: 'poussiere', sur: 'lina', R: 3, d: 4, couleur: '#ffffff' }, { plan: ['lina', 'noe'], type: 'taille', angle: 10 }, { dit: 'l4', a: 'noe' }, { plan: ['noe'], type: 'gros', angle: -4 }, { va: 'riko', a: [-1.95, .1], d: 2.4 }, { dit: 'o3', a: 'lina', geste: 'Compter' },
        { regarde: 'noe', vers: 'riko' }, { regarde: 'lina', vers: 'riko' }, { plan: ['riko', 'noe', 'lina'], type: 'taille', angle: 8 }, { dit: 'r1', a: 'noe', geste: 'S_Parle2', pause: .4 },
      ] },
    { // 4. Pas vivant, mais…
      ...riv, objets: herbes, persos: { caillou: pierre([.35, .1], { ry: 0 }), chapeau: chapeau({ penche: -.35 }), lina: eleve('lina', [-.5, .05]), noe: eleve('noe', [1.25, -.25]), riko: prof('riko', [-1.35, -.35]) },
      script: [
        { gris: .35, d: 1.5 }, { regarde: 'lina', vers: 'caillou' }, { regarde: 'noe', vers: 'caillou' }, { humeur: ['lina', 'noe'], est: 'triste' }, { plan: ['caillou'], type: 'taille', avance: .3, haut: .06 }, { attend: .5 }, { dit: 'c4', pause: .8 }, { plan: ['riko', 'lina', 'caillou'], type: 'taille', angle: -10 }, { gris: 0, d: 3 }, { dit: 'r2', a: 'caillou' },
        { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['lina'], type: 'gros', angle: 34, avance: .15 }, { dit: 'l5', a: [2.5, 1.6, .6], geste: 'Attends' }, { plan: ['caillou'], type: 'gros', zoom: 1.45, dy: .05 }, { regarde: 'caillou', vers: 'lina' }, { dit: 'c5' },
      ] },
    { // 5. Il roule dans l'eau, et devient un pont
      ...riv, objets: herbes, persos: { eau: objet('ruisseau', [1.1, 0], { l: 1.25 }), caillou: pierre([-1, .1], { ry: 0, roule: true, h: .4 }), chapeau: { ...chapeau(), taille: 1 }, lina: eleve('lina', [-1.75, .15], { ry: 50 }), noe: eleve('noe', [-2.35, -.25], { ry: 50 }), riko: prof('riko', [-2.95, .1], { ry: 50 }), arrivee: objet('ruisseau', [0, 30], { taille: 0 }) },
      script: [
        { plan: ['caillou', 'lina', [1.6, .1]], type: 'moyen', haut: .14, avance: .1 }, { taille: 'chapeau', a: 0, d: .2, retard: 2.6 }, { va: 'caillou', a: [1.1, .1, -.1], d: 3.2, retard: 3 }, { son: effet('pluie'), v: .5, retard: 5.8 }, { fx: 'coeur', sur: 'eau', d: 1.4, R: 1, y: .2, retard: 6 }, { dit: 'n4', a: false, pause: .9 }, { regarde: 'caillou', vers: 10 },
        { plan: ['caillou'], type: 'moyen', zoom: 1.4, haut: .12 }, { taille: 'chapeau', a: 1, d: .4 }, { dit: 'c6', a: 'lina' }, { taille: 'chapeau', a: 0, d: .3 },
        { va: 'lina', a: [.55, .1], d: 2.2 }, { plan: ['lina', 'caillou'], type: 'moyen', suit: true, angle: -8 }, { attend: 2 }, { va: 'lina', a: [.95, .1, .3], d: .6 }, { va: 'lina', a: [1.25, .1, .3], d: .5 }, { va: 'lina', a: [1.8, .1], d: .8 }, { va: 'lina', a: [2.5, .1], d: 1.3 }, { va: 'noe', a: [-1, .05], d: 2.4 }, { dit: 'l6', a: 'caillou', geste: 'Rire', pause: 1 },
        { humeur: ['lina', 'noe'], est: 'joie' }, { va: 'noe', a: [.55, .1], d: 2 }, { va: 'noe', a: [.95, .1, .3], d: .6 }, { va: 'noe', a: [1.25, .1, .3], d: .5 }, { va: 'noe', a: [1.8, .1], d: .8 }, { plan: ['noe', 'caillou'], type: 'moyen', suit: true, angle: 10 }, { attend: 3.4 },
      ] },
    { // 6. Le plus bel anniversaire
      ...riv, ton: 'soir', objets: herbes, persos: { eau: objet('ruisseau', [0, 0], { l: 1.25 }), caillou: pierre([0, .1, -.08], { ry: 0 }), chapeau: chapeau(), gateau: objet('gateau', [-.95, .75]), lina: eleve('lina', [-1.15, -.1], { ry: 30, humeur: 'joie' }), noe: eleve('noe', [1.1, -.1], { ry: -30, humeur: 'joie' }), riko: prof('riko', [1.7, -.6], { ry: -30 }) },
      script: [
        { fx: 'lucioles' }, { fx: 'poussiere', sur: 'caillou', R: 2.2, h: 1.1, n: 50 }, { geste: 'lina', nom: 'Applaudir' }, { geste: 'noe', nom: 'Hourra' }, { son: effet('applaudissements'), v: .35 }, { plan: ['lina', 'caillou', 'noe'], type: 'taille', avance: .15, haut: .05 }, { attend: 2.4 }, { plan: ['caillou'], type: 'moyen', zoom: 1.2, avance: .2, haut: .08 }, { dit: 'c7' },
        { plan: ['lina', 'caillou', 'noe', 'riko'], type: 'moyen', haut: .06, avance: -.15 }, { fx: 'halo', sur: 'caillou', y: .3, R: 3 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .5 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['caillou'], type: 'tresLarge', zoom: 1.6, avance: -.4, haut: .08 }, { dit: 'n5', a: false, pause: .3 }, { titre: 'À dimanche !', petit: 'Épisode 3 : la plante qui ne disait plus bonjour', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
