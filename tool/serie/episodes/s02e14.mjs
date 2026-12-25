// Saison 2, épisode 14 : Le château qui avait peur (leçon 54 : le château fort et la seigneurie).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const pre = { decor: decor('moyen-age', .6) }, gris = { decor: decor('moyen-age', .6, { teinte: '#a9b4d8' }) }, soir = { decor: decor('moyen-age', .6, { teinte: '#c9b4f0' }) }, ch = (o = {}) => ob('chateau44', [0, -.35], 1.95, o), pluie = () => ob('pluie44', [0, .45], 2), souris = (p, h = .3) => bete('souris', h, p), per = (p, o) => gens('perrine', p, o)
export default {
  titre: 'Le château qui avait peur', voix: REPLIQUES + '/s02e14', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Château': 'ch', Perrine: 'per', 'La Souris': 'souris', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...gris, fondu: .6, debut: .8, persos: { ch: ch(), pluie: pluie() }, // 1. Peur des souris
      script: [
        { humeur: 'ch', est: 'tremble' }, { titre: 'Le château qui avait peur', petit: 'L\'école de Riko · Saison 2 · Épisode 14', d: 3.8 }, { plan: [[-1.1, .1, 1.9], [1.1, .1, 1.9]], type: 'moyen', avance: .2 }, { son: son('pluie', 'effets'), v: .35 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-.75, 0, 1.6], [.75, 0, 1.6]], type: 'taille' }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { ...gris, persos: { ch: ch(), pluie: pluie(), per: per([-.85, .55], { humeur: 'triste' }), lina: eleve('lina', [2.4, .5]), noe: eleve('noe', [2.9, .65]) }, // 2. Sous la pluie
      script: [
        { humeur: 'ch', est: 'tremble' }, { son: son('pluie', 'effets'), v: .35 }, { plan: [[-1.15, .3, 1.9], [1.15, .3, 1.9]], type: 'taille' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'per', vers: 0 }, { humeur: 'per', est: 'tend' }, { plan: ['per'], type: 'taille' }, { dit: 'p1', a: false, pause: .4 }, { va: 'lina', a: [.6, .5], d: 1.4 }, { va: 'noe', a: [1.15, .65], d: 1.5 }, { plan: [[-1.15, .3, 1.8], [1.25, .3, 1.8]], type: 'taille' }, { attend: 1.4 }, { regarde: 'lina', vers: 'ch' }, { dit: 'l1', a: 'ch', geste: 'MontrerDoigt', pause: .5 },
      ] },
    { ...gris, persos: { ch: ch(), souris: souris([.0, .62], .44), noe: eleve('noe', [-.8, .55]) }, // 3. Froid aux moustaches
      script: [
        { humeur: 'ch', est: 'tremble' }, { plan: [[-1, .4, 1.5], [.9, .3, 1.5]], type: 'taille' }, { regarde: 'noe', vers: 'souris' }, { regarde: 'souris', vers: 0 }, { son: son('animal'), v: .3 }, { plan: [[-.35, .6, .5], [.35, .6, .5]], type: 'taille' }, { dit: 'm1', a: false, pause: .5 }, { plan: [[-1, .4, 1.6], [.9, .3, 1.6]], type: 'taille' }, { regarde: 'noe', vers: 'ch' }, { dit: 'o1', a: 'ch', geste: 'MontrerDoigt', pause: .6 }, { humeur: 'ch', est: 'calme' }, { attend: .8 },
      ] },
    { ...pre, persos: { ch: ch(), souris: souris([.0, .75], .34) }, // 4. Elle me chatouille l'escalier
      script: [
        { plan: [[-1, .1, 1.75], [1, .1, 1.75]], type: 'taille', avance: .1 }, { humeur: 'ch', est: 'ouvre' }, { son: son('construit'), v: .5 }, { attend: 1.1 }, { va: 'souris', a: [.0, -.25], d: 1.5 }, { attend: 1.6 }, { humeur: 'ch', est: 'rit' }, { dit: 'c2', a: false, pause: .5 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...soir, persos: { ch: ch({ ouvert: true }), per: per([-.7, .6], joie), souris: souris([0, .72], .32), lina: eleve('lina', [.65, .6], joie), noe: eleve('noe', [1.2, .7], joie) }, // 5. Au chaud
      script: [
        { humeur: 'ch', est: 'calme' }, { fx: 'lucioles' }, { plan: [[-1.1, .3, 1.8], [1.3, .3, 1.8]], type: 'taille', avance: .12 }, { fx: 'halo', sur: 'ch', y: 2, R: 3, d: 6 }, { attend: .4 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'per', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 15 : la cloche du village', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
