// Saison 4, épisode 26 : Le cœur du volcan (leçon 342 : le cœur est un muscle ; il bat plus vite pendant l'effort).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const gr = { decor: decor('grotte', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s04e26', place, o), grogne = (place, o = {}) => objet('grogne_s04e13', place, { h: 1, humeur: 'fache', borne: 60, tetu: false, ...o }), bat = (n, e, t0 = 0) => Array.from({ length: n }, (_, i) => ({ son: son('tampon'), v: .35, retard: t0 + i * e }))
const court = (d = .75) => [[1.2, .5], [-1.2, .5], [-1.1, -.9], [1.2, -.9], [1.2, .5], [-.9, .5]].map(a => ({ va: 'grogne', a, d }))
export default {
  titre: 'Le cœur du volcan', voix: REPLIQUES + '/s04e26', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Grogne-Braise': 'grogne', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...gr, fondu: .6, debut: .8, persos: { coeur: O('coeur', [0, -.3], { humeur: 'lent' }) }, // 1. Une fois tous les cent ans
      script: [
        { titre: 'Le cœur du volcan', petit: 'L\'école de Riko · Saison 4 · Épisode 26', d: 4 }, { plan: ['coeur'], type: 'large', avance: .3 }, ...bat(2, 2.6, .1), { attend: 3.4 }, { dit: 'n1', a: false, pause: .5 }, { humeur: 'coeur', est: 'vite' }, { tremble: .015, d: 5 }, ...bat(9, .55), { plan: ['coeur'], type: 'moyen' }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...gr, persos: { coeur: O('coeur', [0, -.35], { humeur: 'vite' }), grogne: grogne([2.6, .4]) }, // 2. Il court
      script: [
        { plan: [[-1.2, 0, 1.4], [1.2, 0, 1.4]], type: 'moyen' }, ...court(), { fx: 'poussiere', sur: 'grogne', R: .6, h: .3, n: 24, d: 5, couleur: '#ffb070' }, ...bat(10, .55), { attend: 1.2 }, { dit: 'b1', a: false, pause: .6 }, { attend: .5 }, { va: 'grogne', a: [1, .5], d: .8 }, { va: 'grogne', a: [-.3, .6], d: .8 }, { attend: 1.4 }, { regarde: 'grogne', vers: 0 }, { plan: ['grogne'], type: 'moyen' }, { dit: 'b2', a: false, pause: .4 },
      ] },
    { ...gr, persos: { car: O('cardio', [.95, -.35], { humeur: 'vite' }), noe: eleve('noe', [-2.4, .1]), lina: eleve('lina', [.15, .1]) }, // 3. Pose ta main
      script: [
        { va: 'noe', a: [-.55, .15], d: 1.3 }, { plan: ['noe', 'lina', 'car'], type: 'moyen', suit: true }, { dit: 'o1', a: 'lina', pause: .5 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l1', a: 'noe', geste: 'S_Parle1', pause: .3 }, { regarde: 'noe', vers: 5 }, { humeur: 'noe', est: 'surpris' }, { dit: 'o2', a: false, geste: 'Coeur', pause: .3 }, { regarde: 'lina', vers: 8 }, { plan: ['noe', 'lina', 'car'], type: 'moyen', avance: .1 }, { dit: 'n3', a: false, pause: .2 }, { plan: ['car'], type: 'moyen', zoom: 1.1 }, ...bat(6, .6), { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...gr, persos: { grogne: grogne([-1.5, .1]), lina: eleve('lina', [-2.3, .35]), car: O('cardio', [1.3, -.75], { humeur: 'vite' }) }, // 4. On marche
      script: [
        { plan: [[-1.3, 0, 1.1], [1.3, 0, 1.1]], type: 'moyen' }, { va: 'grogne', a: [-.7, .1], d: 1 }, { va: 'lina', a: [-1.35, .35], d: 1.3 }, { attend: 1 }, { humeur: 'car', est: 'moyen' }, { va: 'grogne', a: [.35, .1], d: 5 }, { va: 'lina', a: [-.4, .35], d: 5 }, ...bat(5, .95), { dit: 'n5', a: false, pause: .4 }, { regarde: 'grogne', vers: -10 }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'grogne'], type: 'taille' }, { dit: 'l2', a: false, geste: 'S_Ecoute', pause: .5 }, { humeur: 'car', est: 'lent' }, { mot: 'Pfff…', sur: 'grogne', d: 1.6 }, { humeur: 'grogne', est: 'joie' }, { attend: 1.7 },
      ] },
    { ...gr, persos: { grogne: grogne([.1, .1], { humeur: 'joie', joie: 0 }), o1: bete('rouge-gorge', .45, [1.5, .3], joie), o2: bete('mesange', .42, [-1.6, .2], joie) }, // 5. Les oiseaux
      script: [
        { va: 'o1', a: [.85, .35], d: 1.2 }, { va: 'o2', a: [-.65, .35], d: 1.4 }, { plan: ['o2', 'grogne', 'o1'], type: 'moyen', avance: .12 }, { mot: 'Cui !', sur: 'o1', d: 1.1, retard: 1.2, fond: '#ffe07a' }, { mot: 'Cui cui !', sur: 'o2', d: 1.1, retard: 2, fond: '#cfefff' }, { attend: 2.8 }, { regarde: 'grogne', vers: 'o1' }, { dit: 'b3', a: false, pause: .5 },
      ] },
    { ...gr, ton: 'soir', persos: { coeur: O('coeur', [.2, -.5], { humeur: 'lent', joie: 0 }), grogne: grogne([1.05, .1], { humeur: 'joie', joie: 0 }), lina: eleve('lina', [-.55, .2], joie), noe: eleve('noe', [-1.15, .1], joie) }, // 6. Le rythme d'une sieste
      script: [
        { regarde: 'lina', vers: 'coeur' }, { regarde: 'noe', vers: 'coeur' }, { regarde: 'grogne', vers: 'coeur' }, { plan: ['noe', 'lina', 'coeur', 'grogne'], type: 'moyen', avance: .08 }, ...bat(4, 2.6, .2), { dit: 'n6', a: false, pause: .4 }, { regarde: 'noe', vers: 8 }, { dit: 'o3', a: false, geste: 'Bailler', pause: .3 }, { regarde: 'lina', vers: 5 }, { regarde: 'grogne', vers: -5 }, { fx: 'lucioles', couleur: '#ffc070' }, { dit: 's1', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 27 : le chef d\'orchestre sous le chapeau', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
