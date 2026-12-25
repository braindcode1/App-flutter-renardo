// Saison 2, épisode 12 : Le vase et la colère (leçon 52 : Clovis et les Francs).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const salle = { decor: decor('moyen-age', .6) }, soir = { decor: decor('moyen-age', .6, { teinte: '#c4b0ee' }) }, vase = (p, o = {}, h = .72) => ob('vase42', p, h, o), tesson = (p, o = {}) => ob('tesson42', p, .3, o), G = (p, o) => gens('gontran', p, o)
export default {
  titre: 'Le vase et la colère', voix: REPLIQUES + '/s02e12', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Vase': 'vase', Gontran: 'gontran', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...salle, fondu: .6, debut: .8, persos: { vase: vase([-.35, .3], { casse: true }), gontran: G([.65, .1], { humeur: 'triste' }), t: tesson([.95, .45, 0]) }, // 1. Cinq morceaux
      script: [
        { titre: 'Le vase et la colère', petit: 'L\'école de Riko · Saison 2 · Épisode 12', d: 3.8 }, { plan: [[-.95, .2, 1.1], [1.1, .2, 1.2]], type: 'moyen', avance: .2 }, { regarde: 'gontran', vers: 'vase' }, { regarde: 'gontran', vers: 0, retard: 2.4 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['vase'], type: 'taille', angle: 4 }, { regarde: 'vase', vers: 0 }, { son: son('vent', 'effets'), v: .3 }, { dit: 'v1', a: false, pause: .5 }, { plan: [[-.95, .2, 1.1], [1.1, .2, 1.2]], type: 'taille' }, { humeur: 'gontran', est: 'tend' }, { regarde: 'gontran', vers: 0 }, { dit: 'g1', a: false, pause: .5 },
      ] },
    { ...salle, persos: { a: G([-.95, .05], { habit: '#c5703a', cheveux: '#6b4a34', moustache: '#6b4a34' }), b: G([0, -.1], { habit: '#5fa86a', cheveux: '#c5602c', moustache: '#c5602c' }), c: G([.95, .05]), t1: tesson([-.6, .5]), t2: tesson([.05, .55]), t3: tesson([.7, .5]) }, // 2. Chacun gardait son bout
      script: [
        { plan: [[-1.2, .1, 1.2], [1.2, .1, 1.2]], type: 'taille', avance: .1 }, { regarde: 'a', vers: 'b' }, { regarde: 'b', vers: 'c' }, { regarde: 'c', vers: 'a' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'a', vers: 0 }, { regarde: 'b', vers: 0 }, { regarde: 'c', vers: 0 }, { humeur: ['a', 'b', 'c'], est: 'joie' }, { mot: 'Clovis', sur: 'b', d: 2.6, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...salle, persos: { vase: vase([.1, .25], { casse: true }), gontran: G([.95, .05], { humeur: 'triste' }), lina: eleve('lina', [-2.4, .1]), noe: eleve('noe', [-2.9, .3]) }, // 3. Quelqu'un prête sa pièce
      script: [
        { plan: [[-1.3, .2, 1], [1.15, .1, 1.2]], type: 'taille' }, { va: 'lina', a: [-.55, .0], d: 1.5 }, { va: 'noe', a: [-1.15, .3], d: 1.6 }, { attend: 1.4 }, { regarde: 'noe', vers: 'gontran' }, { dit: 'o1', a: 'gontran', geste: 'MontrerDoigt', pause: .4 }, { plan: ['gontran'], type: 'taille' }, { regarde: 'gontran', vers: 0 }, { dit: 'g2', a: false, pause: .6 }, { plan: ['lina', 'vase'], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'Reflechir', pause: .4 }, { humeur: 'gontran', est: 'joie' }, { attend: .4 },
      ] },
    { ...salle, persos: { vase: vase([0, .3], { casse: true }, .85), gontran: G([.9, .1], { humeur: 'tend' }), lina: eleve('lina', [-.85, .1]) }, // 4. De l'or dans les fêlures
      script: [
        { plan: [[-1, .1, 1], [1.05, .1, 1.1]], type: 'taille', avance: .15 }, { regarde: 'lina', vers: 'vase' }, { regarde: 'gontran', vers: 'vase' }, { attend: .5 }, { humeur: 'vase', est: 'or' }, { son: son('or'), v: .6 }, { fx: 'halo', sur: 'vase', y: .5, R: 2.2, couleur: '#ffd76a', d: 4 }, { humeur: 'gontran', est: 'joie' }, { attend: 1.8 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['vase'], type: 'taille', angle: -4 }, { regarde: 'vase', vers: 0 }, { humeur: 'lina', est: 'joie' }, { dit: 'v2', a: false, pause: .6 },
      ] },
    { ...soir, persos: { vase: vase([0, .35], { or: true }, .8), gontran: G([.85, .1], joie), lina: eleve('lina', [-.75, .05], joie), noe: eleve('noe', [-1.3, .3], joie) }, // 5. La lumière passe par là
      script: [
        { fx: 'lucioles' }, { plan: [[-1.4, .1, 1.1], [1.1, .1, 1.1]], type: 'taille', avance: .12 }, { fx: 'halo', sur: 'vase', y: .6, R: 3, d: 6 }, { attend: .5 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'gontran', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 13 : la couronne trop lourde', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
