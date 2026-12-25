// Saison 1, épisode 22 : La porte des centimètres (leçon 494 : grandir, se mesurer, chacun à son rythme).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ecole = { decor: decor('ecole-foret', .6) }, joie = { humeur: 'joie' }, X = -.35, Z = -.3, T = .12   // la porte, et où l'on se tient contre la toise
const porte = (o = {}) => objet('porte22', [X, Z], { h: 1.9, borne: 40, ...o }), livre = (p, o = {}) => objet('livres22', p, { h: .13, ...o }), bonnet = (haut, o = {}) => objet('bonnet10', [0, 0], { sur: 'noe', haut, ...o })
const libre = [{ humeur: 'porte', est: 'libre' }]
export default {
  titre: 'La porte des centimètres', voix: REPLIQUES + '/s01e22', musique: musique('conte'), volume: .33,
  qui: { Narrateur: '-', 'La Porte': 'porte', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...ecole, fondu: .6, debut: .8, persos: { porte: porte(), lina: eleve('lina', [2.6, .1]) }, // 1. Onze jours
      script: [
        { titre: 'La porte des centimètres', petit: 'L\'école de Riko · Épisode 22', d: 3.8 }, { plan: ['porte'], type: 'moyen', avance: .15 }, { attend: 3.8 }, { plan: [[X - .3, Z, .95]], type: 'taille', zoom: 1.1, avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { va: 'lina', a: [.62, .05], d: 1.5 }, { plan: ['porte', 'lina'], type: 'taille', suit: true }, { attend: 1.5 }, { regarde: 'porte', vers: 15 }, { regarde: 'lina', vers: 'porte' }, { dit: 'p1', a: false, pause: .2 }, { va: 'lina', a: [T, Z + .25], d: .9 }, { attend: 1 }, { regarde: 'lina', vers: 0 }, { regarde: 'porte', vers: 0 }, { geste: 'lina', nom: 'S_Ecoute', d: 6 }, { plan: ['lina', 'porte'], type: 'taille', angle: 4 }, { mot: '1 m 28', sur: 'lina', d: 3, fond: '#ffe07a', retard: .3 }, { dit: 'p2', a: false, pause: .3 }, { humeur: 'lina', est: 'triste' }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Colere', pause: .7 },
      ] },
    { ...ecole, persos: { porte: porte(), lina: eleve('lina', [.95, -.25]), noe: eleve('noe', [2.6, .2]), livre: livre([T, Z + .27], { taille: 0 }) }, // 2. Descendez de ce livre
      script: [
        { va: 'noe', a: [.5, .15], d: 1.4 }, { plan: ['porte', 'noe', 'lina'], type: 'taille', suit: true }, { attend: 1.4 }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'triste' }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'MontrerEnHaut', pause: .5 }, { taille: 'livre', a: 1, d: .3 }, { va: 'noe', a: [T, Z + .27, .13], d: .8 }, { attend: .9 }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'joie' }, { geste: 'noe', nom: 'Fier', d: 2.4 }, { plan: ['porte', 'noe', 'lina'], type: 'taille' }, { attend: 1.1 }, { regarde: 'porte', vers: 0 }, { dit: 'p3', a: false, pause: .2 }, { geste: 'lina', nom: 'Rire' }, { humeur: 'noe', est: 'surpris' }, { va: 'noe', a: [.5, .15, 0], d: .6 }, { attend: 1 },
      ] },
    { ...ecole, persos: { porte: porte(), noe: eleve('noe', [.55, .1]), lina: eleve('lina', [1.15, -.3]), b1: bonnet(.98, { taille: 0 }), b2: bonnet(1.14, { taille: 0 }) }, // 3. Deux bonnets
      script: [
        { plan: ['porte'], type: 'taille', avance: .12 }, { son: effet('porte'), v: .4 }, { regarde: 'porte', vers: 10 }, { dit: 'p4', a: false, pause: .5 }, { humeur: ['noe', 'lina'], est: 'surpris' }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'lina'], type: 'taille' }, { attend: 1 }, { humeur: 'noe', est: 'triste' }, { regarde: 'noe', vers: 0 }, { taille: 'b1', a: 1, d: .3 }, { son: son('papier'), v: .5 }, { taille: 'b2', a: 1, d: .3, retard: .45 }, { plan: ['noe'], type: 'taille', angle: 4 }, { dit: 'o2', a: false, geste: 'Timide', pause: .4 }, { taille: 'b1', a: 0, d: .2 }, { taille: 'b2', a: 0, d: .2 }, { plan: ['porte', 'noe'], type: 'taille' }, { dit: 'o3', a: 'porte', geste: 'Triste', pause: .5 },
      ] },
    { ...ecole, persos: { porte: porte(), lina: eleve('lina', [1.05, 0]), noe: eleve('noe', [.45, .05], { humeur: 'triste' }), dent: objet('dent22', [.45, .25, .74], { h: .13, taille: 0, tetu: false, borne: 40 }) }, // 4. La dent
      script: [
        { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l2', a: 'noe', geste: 'S_Parle1', pause: .2 }, { humeur: 'noe', est: 'surpris' }, { regarde: 'noe', vers: 0 }, { geste: 'noe', nom: 'Reflechir', d: 1 }, { attend: .9 }, { taille: 'dent', a: 1, d: .2 }, { va: 'dent', a: [.4, .55, 1.15], d: .4 }, { va: 'dent', a: [.32, .6, .62], d: .5, retard: .4 }, { son: son('etoile-1'), v: .6 }, { attend: .9 }, { humeur: ['noe', 'lina'], est: 'joie' }, { plan: ['noe', 'dent'], type: 'taille' }, { dit: 'o4', a: false, geste: 'S_Tend', pause: .3 }, { plan: ['porte', 'noe', 'lina'], type: 'taille' }, { va: 'dent', a: [.1, .5, .9], d: 1 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...ecole, persos: { porte: porte(), lina: eleve('lina', [T, Z + .25], joie), noe: eleve('noe', [.95, .05], joie), dent: objet('dent22', [.6, .35], { h: .2, tetu: false, borne: 40, dodo: 2 }) }, // 5. Deux millimètres
      script: [
        { plan: ['porte', 'lina', 'noe'], type: 'taille' }, { mot: 'Une toise', sur: 'lina', d: 1.9, fond: '#ffe07a' }, { regarde: 'noe', vers: 'lina' }, { dit: 'n3', a: false, pause: .3 }, { mot: 'Chacun son rythme', sur: 'lina', d: 2.3, fond: '#cdf5b4' }, { regarde: 'noe', vers: 0 }, { dit: 'n4', a: false, pause: .4 }, { plan: ['porte', 'lina'], type: 'taille' }, ...libre, { son: effet('porte'), v: .35 }, { fx: 'poussiere', sur: 'porte', R: 1.3, h: 1.6, n: 110, d: 3.4, couleur: '#ffe9a0' }, { humeur: 'porte', est: 'trait', retard: 1.6 }, { son: son('etoile-3'), v: .6, retard: 1.6 }, { mot: '+ 2 mm', sur: 'lina', d: 2.4, fond: '#ffd0e6', retard: 2.4 }, { dit: 'p5', a: false, pause: .3 }, { regarde: 'noe', vers: 'lina' }, { plan: ['porte', 'lina', 'noe'], type: 'taille' }, { geste: 'noe', nom: 'Applaudir', d: 3 }, { dit: 'l3', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { ...ecole, persos: { porte: porte(), lina: eleve('lina', [.55, .05], joie), noe: eleve('noe', [1.1, -.15], joie), loupe: objet('loupe22', [X - .378, -.12, .3], { h: .5 }) }, // 6. Une loupe
      script: [
        ...libre, { humeur: 'porte', est: 'trait' }, { plan: [[X - .25, 0, 1]], type: 'taille', zoom: 1.1, avance: .1 }, { va: 'loupe', a: [X - .378, -.12, .575], d: 1.1 }, { dit: 'n5', a: false, pause: .5 }, { plan: ['porte', 'lina', 'noe'], type: 'taille' }, { fx: 'halo', sur: 'porte', y: 1.2, R: 3, d: 3.4 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 23 : le bras de fer du Roi Caillasse', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
