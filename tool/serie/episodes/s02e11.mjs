// Saison 2, épisode 11 : La route toute droite (leçon 51 : la Gaule romaine).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const pays = { decor: decor('potager', .6) }, soir = { decor: decor('ville-antique', .6, { teinte: '#d9ccf5' }) }, route = (p, o = {}) => ob('route41', p, .07, o), borne = p => ob('borne41', p, .78), titus = (p, o) => gens('titus', p, o)
export default {
  titre: 'La route toute droite', voix: REPLIQUES + '/s02e11', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'La Borne': 'borne', Titus: 'titus', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...pays, fondu: .6, debut: .8, persos: { route: route([0, .35]), borne: borne([.05, .3]), titus: titus([-.95, .5]) }, // 1. Une route qui tourne en rond
      script: [
        { humeur: 'borne', est: 'tourne' }, { titre: 'La route toute droite', petit: 'L\'école de Riko · Saison 2 · Épisode 11', d: 3.8 }, { plan: [[-1.1, .4, 1.1], [1.1, .4, 1.1]], type: 'moyen', avance: .2 }, { va: 'titus', a: [-.45, .95], d: 1.6 }, { va: 'titus', a: [.5, .95], d: 1.8, retard: 1.6 }, { va: 'titus', a: [1.0, .35], d: 1.4, retard: 3.4 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['borne'], type: 'taille', angle: 4 }, { regarde: 'borne', vers: 0 }, { dit: 'b1', a: false, pause: .4 }, { regarde: 'titus', vers: 0 }, { humeur: 'titus', est: 'triste' }, { plan: ['titus'], type: 'taille' }, { dit: 't1', a: false, pause: .5 },
      ] },
    { ...pays, persos: { route: route([.25, .35]), borne: borne([.3, .3]), titus: titus([1.15, 0], { humeur: 'triste' }), lina: eleve('lina', [-2.6, .2]), noe: eleve('noe', [-3.1, .3]) }, // 2. Les pierres voulaient se voir
      script: [
        { humeur: 'borne', est: 'tourne' }, { plan: [[-1, .3, 1.1], [1.25, .2, 1.1]], type: 'taille' }, { va: 'lina', a: [-.55, -.1], d: 1.6 }, { va: 'noe', a: [-1.1, .4], d: 1.6 }, { regarde: 'borne', vers: 0 }, { dit: 'b2', a: false, pause: .4 }, { regarde: 'lina', vers: 'borne' }, { plan: ['lina', 'borne'], type: 'taille' }, { dit: 'l1', a: 'borne', geste: 'MontrerDoigt', pause: .4 }, { plan: ['noe', 'route'], type: 'taille', avance: .1 }, { regarde: 'noe', vers: 'route' }, { dit: 'o1', a: 'route', geste: 'Reflechir', pause: .5 },
      ] },
    { ...pays, persos: { route: route([0, .4]), borne: borne([.62, .15]), lina: eleve('lina', [-.75, .1]), noe: eleve('noe', [-1.2, .5]) }, // 3. Tout droit !
      script: [
        { humeur: 'borne', est: 'tourne' }, { plan: [[-1.2, .3, 1], [1.1, .3, 1]], type: 'taille', avance: .1 }, { regarde: 'lina', vers: 'route' }, { regarde: 'noe', vers: 'route' }, { attend: .5 }, { humeur: 'route', est: 'droit' }, { son: son('construit'), v: .5 }, { attend: 2.4 }, { humeur: 'borne', est: 'droit' }, { son: son('etoile-2'), v: .5 }, { fx: 'poussiere' }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['borne'], type: 'taille', angle: -3 }, { regarde: 'borne', vers: 0 }, { dit: 'b3', a: false, pause: .6 },
      ] },
    { ...soir, persos: { route: route([-.1, .4], { droite: true }), borne: borne([.6, .1]), titus: titus([-.1, -.75]), lina: eleve('lina', [-.85, .05], joie), noe: eleve('noe', [-1.3, .5], joie) }, // 4. Toujours en avance
      script: [
        { plan: [[-1.35, .2, 1.1], [1, .1, 1.1]], type: 'taille', avance: .12 }, { va: 'titus', a: [-.1, .55], d: 2 }, { attend: 1 }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'titus', vers: 0 }, { humeur: 'titus', est: 'leve' }, { attend: .6 }, { fx: 'halo', sur: 'borne', y: 1.4, R: 3, d: 5 }, { humeur: 'titus', est: 'content' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'titus', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 12 : le vase et la colère', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
