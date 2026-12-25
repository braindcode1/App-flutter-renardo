// Saison 2, épisode 20 : La phrase que l'on n'éteint pas (leçon 60 : la Déclaration des droits).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const T = { decor: decor('temple', .6) }, soir = { decor: decor('temple', .6, { teinte: '#a59ce0' }) }, phr = (p, h = 1.6, o = {}) => ob('phrase50', p, h, o), bru = (p, h = 1.7, o) => chose('grand-brumeux', h, p, o), oly = (p, o) => gens('olympe', p, o)
export default {
  titre: 'La phrase que l\'on n\'éteint pas', voix: REPLIQUES + '/s02e20', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Grand Brumeux': 'bru', Olympe: 'oly', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...T, fondu: .6, debut: .8, persos: { phr: phr([.25, -.25]), lina: eleve('lina', [-.9, .25]) }, // 1. Dix mots
      script: [
        { titre: 'La phrase que l\'on n\'éteint pas', petit: 'L\'école de Riko · Saison 2 · Épisode 20', d: 3.8 }, { plan: [[-1.15, .1, 1.6], [1.1, 0, 1.6]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-1.1, .1, 1.5], [1.05, 0, 1.5]], type: 'taille' }, { regarde: 'lina', vers: 'phr' }, { humeur: 'phr', est: 'lit' }, { dit: 'l1', a: false, geste: 'MontrerDoigt', pause: .6 }, { son: son('etoile-3'), v: .5 }, { fx: 'halo', sur: 'phr', y: .8, R: 2.8, couleur: '#ffd76a', d: 5 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...T, persos: { phr: phr([-.45, -.25], 1.6, { allume: true }), bru: bru([2.9, 0]) }, // 2. Fouuu
      script: [
        { plan: [[-1.2, 0, 1.8], [1.35, 0, 1.8]], type: 'taille' }, { va: 'bru', a: [.85, .05], d: 1.8 }, { fx: 'brume', d: 6 }, { attend: 1.9 }, { regarde: 'bru', vers: 'phr' }, { humeur: 'phr', est: 'souffle' }, { son: son('vent', 'effets'), v: .6 }, { dit: 'g1', a: false, pause: .3 }, { regarde: 'bru', vers: 0 }, { humeur: 'bru', est: 'surpris' }, { attend: .9 },
      ] },
    { ...T, persos: { phr: phr([.0, -.45], 1.6, { allume: true }), oly: oly([.95, .15]), noe: eleve('noe', [-.95, .2]) }, // 3. Et les filles ?
      script: [
        { plan: ['noe', 'phr'], type: 'taille' }, { regarde: 'noe', vers: 'phr' }, { attend: .5 }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'JeNeSaisPas', pause: .6 }, { plan: ['oly'], type: 'taille' }, { regarde: 'oly', vers: 0 }, { humeur: 'oly', est: 'leve' }, { dit: 'p1', a: false, pause: .4 }, { plan: [[-1.2, .1, 1.6], [1.2, .1, 1.6]], type: 'taille', avance: .1 }, { mot: 'Olympe de Gouges', sur: 'phr', d: 2.8, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...soir, persos: { phr: phr([-.15, -.7], 1.6, { allume: true }), bru: bru([1.15, -.3], 1.3), oly: oly([.55, .35], joie), lina: eleve('lina', [-.9, .2], joie), noe: eleve('noe', [-1.45, .4], joie) }, // 4. Je peux rester ?
      script: [
        { plan: [[-1.6, .1, 1.6], [1.5, .1, 1.6]], type: 'taille', avance: .12 }, { regarde: 'bru', vers: 0 }, { dit: 'g2', a: false, pause: .5 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'phr', y: 1.6, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'oly', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 21 : le chapeau de l\'Empereur', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
