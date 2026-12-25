// Saison 2, épisode 18 : La carte aux coins vides (leçon 58 : les Grandes Découvertes).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const plage = { decor: decor('mer', .6) }, soir = { decor: decor('mer', .6, { teinte: '#d9ccf5' }) }, carte = (p, h = 1.05, o = {}) => ob('carte48', p, h, o), bou = (p, h = .5) => ob('boussole48', p, h), nef = p => ob('caravelle48', p, 1.9, { tetu: true, droit: true }), cap = (p, o) => gens('capitaine', p, o), ana = (p, o) => gens('anaya', p, o)
export default {
  titre: 'La carte aux coins vides', voix: REPLIQUES + '/s02e18', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Capitaine Flore': 'cap', 'La Boussole': 'bou', Anaya: 'ana', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...plage, fondu: .6, debut: .8, persos: { nef: nef([-2.6, -.6]), cap: cap([.55, .3]), bou: bou([-.35, .55]) }, // 1. La boussole timide
      script: [
        { titre: 'La carte aux coins vides', petit: 'L\'école de Riko · Saison 2 · Épisode 18', d: 3.8 }, { plan: [[-1.2, .1, 1.8], [1.2, .1, 1.8]], type: 'moyen', avance: .2 }, { va: 'nef', a: [-.15, -.6], d: 4 }, { attend: 3.6 }, { dit: 'n2', a: false, pause: .4 }, { regarde: 'bou', vers: 0 }, { plan: ['bou'], type: 'taille', angle: 3 }, { dit: 'b1', a: false, pause: .5 },
      ] },
    { ...plage, persos: { carte: carte([.1, -.1]), cap: cap([1.15, .15]), noe: eleve('noe', [-2.4, .3]) }, // 2. Juste un dragon
      script: [
        { plan: [[-.9, 0, 1.3], [1.35, 0, 1.3]], type: 'taille', avance: .1 }, { regarde: 'cap', vers: 'carte' }, { attend: .4 }, { regarde: 'cap', vers: 0 }, { humeur: 'cap', est: 'tend' }, { dit: 'i1', a: false, pause: .4 }, { plan: [[-.65, 0, 1.15], [.75, 0, 1.15]], type: 'taille' }, { dit: 'n1', a: false, pause: .4 }, { va: 'noe', a: [-.95, .35], d: 1.3 }, { plan: [[-1.2, .2, 1.2], [.6, 0, 1.2]], type: 'taille' }, { attend: 1.3 }, { regarde: 'noe', vers: 'carte' }, { dit: 'o1', a: 'carte', geste: 'MontrerDoigt', pause: .6 },
      ] },
    { ...plage, persos: { nef: nef([.45, -.8]), cap: cap([.75, .2]), ana: ana([-2.3, .2]), lina: eleve('lina', [-.1, .1]) }, // 3. Nous, on est chez nous
      script: [
        { plan: [[-1.2, .1, 1.5], [1.15, .1, 1.5]], type: 'taille' }, { va: 'ana', a: [-.95, .25], d: 1.4 }, { attend: 1.4 }, { regarde: 'cap', vers: 'ana' }, { regarde: 'lina', vers: 'ana' }, { humeur: 'cap', est: 'surpris' }, { plan: ['ana'], type: 'taille' }, { regarde: 'ana', vers: 0 }, { humeur: 'ana', est: 'salue' }, { dit: 'a1', a: false, pause: .5 }, { plan: ['lina', 'cap'], type: 'taille' }, { regarde: 'lina', vers: 'cap' }, { dit: 'l1', a: 'cap', geste: 'Surpris', pause: .5 },
      ] },
    { ...plage, persos: { carte: carte([.35, -.1], 1.1), lina: eleve('lina', [-.75, .2]) }, // 4. J'écris : bonjour
      script: [
        { plan: [[-1, .1, 1.3], [1.1, 0, 1.3]], type: 'taille', avance: .1 }, { regarde: 'lina', vers: 'carte' }, { dit: 'l2', a: false, geste: 'MontrerDoigt', pause: 0 }, { humeur: 'carte', est: 'bonjour' }, { son: son('papier'), v: .6 }, { fx: 'halo', sur: 'carte', y: .7, R: 2.4, couleur: '#ffd76a', d: 4 }, { attend: 1.6 }, { regarde: 'lina', vers: 0 }, { humeur: 'lina', est: 'triste' }, { dit: 'n3', a: false, pause: .6 },
      ] },
    { ...soir, persos: { carte: carte([.0, -.45], 1.15, { etat: 'bonjour' }), cap: cap([.85, .1], joie), ana: ana([.35, .3], joie), bou: bou([-.15, .6], .4), lina: eleve('lina', [-.75, .15], joie), noe: eleve('noe', [-1.3, .35], joie) }, // 5. Dans quel coin ?
      script: [
        { humeur: 'bou', est: 'calme' }, { fx: 'lucioles' }, { plan: [[-1.5, .1, 1.2], [1.15, .1, 1.2]], type: 'taille', avance: .12 }, { fx: 'halo', sur: 'carte', y: 1.5, R: 3, d: 6 }, { attend: .4 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['cap', 'ana'], est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 19 : le cahier des petites colères', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
