// Saison 3, épisode 26 : Les trois manteaux du bateau (leçon 545 : choisir le bon matériau).
import { bruit, decor, eleve, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const riv = { decor: decor('riviere', .56) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e26', place, o), bar = (p, sorte, o = {}) => O('barque', p, { sorte, tetu: false, borne: 25, ...o })
const roi = (p, o = {}) => ({ ...chose('vilain-caillou', 1.05, p), borne: 42, dodo: 1.07, tetu: false, ...o }), couronne = () => objet('couronne16', [0, 0], { sur: 'roi', haut: .9, h: .26 }), eau = () => O('eau', [0, 0])
export default {
  titre: 'Les trois manteaux du bateau', voix: REPLIQUES + '/s03e26', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...riv, fondu: .6, debut: .8, persos: { eau: eau(), b1: bar([-1.05, .3, .03], 'papier'), b2: bar([0, .3, .03], 'pierre'), b3: bar([1.05, .3, .03], 'bois') }, // 1. Onze heures moins cinq
      script: [
        { titre: 'Les trois manteaux du bateau', petit: 'L\'école de Riko · Saison 3 · Épisode 26', d: 4 }, { plan: ['b1', 'b2', 'b3'], type: 'large', avance: .12 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { mot: '10 h 55', sur: 'b2', d: 1.6, fond: '#ffe07a' }, { attend: 1.4 },
      ] },
    { ...riv, persos: { eau: eau(), b1: bar([-.1, .3, .03], 'papier', { mouille: 4.6, coule: 6.6, joie: -99 }), noe: eleve('noe', [-1.15, 1.35]), lina: eleve('lina', [1.05, 1.35]) }, // 2. Le bateau de papier boit la rivière
      script: [
        { regarde: 'noe', vers: 5 }, { regarde: 'lina', vers: 'b1' }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'PresenterADroite', pause: .2 }, { regarde: 'noe', vers: 'b1' }, { plan: [[-1.1, .6, 1.4], [1.1, .6, 1.4]], type: 'taille', haut: .14 }, { son: bruit('eau'), v: .5, retard: .8 }, { dit: 'n2', a: false, pause: .4 }, { mot: 'Glou…', sur: 'b1', d: 1.2, fond: '#cfefff' }, { attend: 1.2 },
      ] },
    { ...riv, persos: { eau: eau(), roi: roi([-1.1, 1.25]), couronne: couronne(), b2: bar([.2, .3, .03], 'pierre', { coule: 6.4, vite: .7 }), noe: eleve('noe', [1.15, 1.35]) }, // 3. Le bateau de pierre la visite
      script: [
        { regarde: 'roi', vers: 5 }, { regarde: 'noe', vers: 'b2' }, { plan: ['roi'], type: 'large' }, { dit: 'r1', a: false, pause: .2 }, { regarde: 'roi', vers: 'b2' }, { plan: [[-1.1, .6, 1.4], [1.15, .6, 1.4]], type: 'taille', haut: .14 }, { son: bruit('eau'), v: .6, retard: .2 }, { mot: 'Plouf.', sur: 'b2', d: 1.4, fond: '#cfefff', retard: .3 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...riv, persos: { eau: eau(), lina: eleve('lina', [-.75, 1.35]), noe: eleve('noe', [.05, 1.4]), b3: bar([1.05, .35, .03], 'bois') }, // 4. Ce que l'objet doit supporter
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Idee', pause: .3 }, { regarde: 'lina', vers: 'b3' }, { regarde: 'noe', vers: 'b3' }, { plan: [[-.8, .8, 1.5], [1.15, .8, 1.5]], type: 'taille', haut: .12 }, { mot: 'La pluie', sur: 'lina', d: 1.5, fond: '#cfefff', retard: 4.2 }, { mot: 'Le poids', sur: 'noe', d: 1.5, fond: '#ffe07a', retard: 5.6 }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...riv, persos: { eau: eau(), b1: bar([-1.05, .3, .03], 'papier', { mouille: .8, coule: 99 }), b2: bar([0, .3, -.06], 'pierre'), b3: bar([1.05, .3, .03], 'bois', { joie: 7 }) }, // 5. On teste
      script: [
        { plan: ['b1', 'b2', 'b3'], type: 'large' }, { mot: 'Mouillé', sur: 'b1', d: 2, fond: '#ffd3c4', retard: 1.5 }, { mot: 'Trop lourd', sur: 'b2', d: 2, fond: '#ffd3c4', retard: 3.6 }, { mot: 'Il flotte !', sur: 'b3', d: 2.6, fond: '#cdeccf', retard: 5.6 }, { son: son('etoile-3'), v: .5, retard: 5.6 }, { dit: 'n5', a: false, pause: .3 }, { plan: ['b3'], type: 'moyen' }, { fx: 'halo', sur: 'b3', y: .35, R: 1.6, d: 1.6 }, { attend: 1.4 },
      ] },
    { ...riv, persos: { eau: eau(), roi: roi([1.15, 1.3]), couronne: couronne(), arr: O('arrosoir', [.48, 1.3, .8], { verse: [1.2, 60], gauche: true }), b3: bar([-1.6, .35, .03], 'bois', { joie: 0 }), noe: eleve('noe', [-1.3, 1.45], joie), lina: eleve('lina', [-.65, 1.5], joie) }, // 6. L'arrosoir du roi
      script: [
        { regarde: 'roi', vers: -40 }, ...['noe', 'lina'].map(q => ({ regarde: q, vers: 'b3' })), { va: 'b3', a: [-.15, .35, .03], d: 4 }, { plan: [[-1.3, 0, 1.9], [1.3, 0, 1.9]], type: 'taille', haut: .1 }, { son: effet('pluie'), v: .35, retard: 1.2 }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'roi', vers: 0 }, { plan: ['roi', 'arr'], type: 'taille' }, { dit: 'r2', a: false, pause: .4 }, ...['noe', 'lina'].map(q => ({ regarde: q, vers: 0 })), { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Rire', pause: .1 }, { dit: 'l2', a: false, geste: 'Applaudir', pause: .3 }, { fx: 'lucioles' }, { plan: [[-1.4, 0, 1.9], [1.4, 0, 1.9]], type: 'taille', haut: .1, avance: -.05 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 27 : le bug de minuit', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
