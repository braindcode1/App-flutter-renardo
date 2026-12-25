// Saison 2, épisode 13 : La couronne trop lourde (leçon 53 : les Capétiens et les Valois).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const salle = { decor: decor('chateau-brumes', .6) }, nuit = { decor: decor('chateau-brumes', .6, { teinte: '#8f86d8' }) }, roi = (p, o) => gens('petitroi', p, o), cour = (p, h = .4) => ob('couronne43', p, h), frise = (o = {}) => ob('frise43', [0, -.55], 1.35, o), coussin = (p, h = .22) => ob('coussin11', p, h)
export default {
  titre: 'La couronne trop lourde', voix: REPLIQUES + '/s02e13', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Petit Roi': 'roi', 'La Couronne': 'cour', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...salle, fondu: .6, debut: .8, persos: { roi: roi([0, 0], { humeur: 'triste' }), cour: cour([0, .02, .71], .3) }, // 1. Deux kilos, et l'inquiétude
      script: [
        { titre: 'La couronne trop lourde', petit: 'L\'école de Riko · Saison 2 · Épisode 13', d: 3.8 }, { plan: [[-.8, .1, 1.2], [.8, .1, 1.2]], type: 'moyen', avance: .25 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-.4, 0, 1.15], [.4, 0, 1.15]], type: 'taille', angle: 3 }, { humeur: 'cour', est: 'glisse' }, { dit: 'k1', a: false, pause: .5 }, { humeur: 'roi', est: 'surpris' }, { regarde: 'roi', vers: 0 }, { dit: 'r1', a: false, pause: .5 },
      ] },
    { ...salle, persos: { frise: frise(), roi: roi([.75, .2]), cour: cour([.75, .22, .71], .3), lina: eleve('lina', [-2.4, .1]), noe: eleve('noe', [-2.9, .3]) }, // 2. Comme un escalier
      script: [
        { plan: [[-1.2, 0, 1.4], [1.15, 0, 1.4]], type: 'taille' }, { va: 'lina', a: [-.45, .2], d: 1.5 }, { va: 'noe', a: [-1.05, .35], d: 1.5 }, { attend: 1.4 }, { regarde: 'lina', vers: 'roi' }, { humeur: 'frise', est: 'montre' }, { son: son('carte'), v: .5 }, { dit: 'l1', a: 'roi', geste: 'MontrerDoigt', pause: .3 }, { regarde: 'roi', vers: 'frise' }, { dit: 'n2', a: false, pause: .4 }, { regarde: 'roi', vers: 0 }, { humeur: 'roi', est: 'joie' }, { plan: ['noe', 'frise'], type: 'taille', avance: .1 }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Reflechir', pause: .6 },
      ] },
    { ...salle, persos: { frise: frise({ plein: true }), roi: roi([.45, .2], { humeur: 'triste' }), cour: cour([.45, .22, .71], .3), lina: eleve('lina', [-.5, .2]) }, // 3. Tu es au milieu
      script: [
        { plan: [[-.9, .1, 1.3], [.9, .1, 1.3]], type: 'taille', avance: .12 }, { regarde: 'roi', vers: 'lina' }, { dit: 'r2', a: 'lina', pause: .5 }, { regarde: 'lina', vers: 'roi' }, { dit: 'l2', a: 'roi', geste: 'S_Tend', pause: .5 }, { humeur: 'roi', est: 'content' }, { regarde: 'roi', vers: 0 }, { son: son('etoile-1'), v: .5 }, { attend: .6 }, { humeur: 'roi', est: 'joie' }, { plan: [[.1, .2, 1.15], [.85, .2, 1.15]], type: 'taille' }, { dit: 'k2', a: false, pause: .6 },
      ] },
    { ...nuit, persos: { lit: ob('lit36', [-.5, .1], .62), roi: roi([-.48, -.03, .2], { humeur: 'dort' }), coussin: coussin([.75, .25]), cour: cour([.75, .25, .17], .36) }, // 4. Sans couronne
      script: [
        { fx: 'lucioles' }, { plan: [[-1.1, .1, 1.1], [1.15, .2, 1.1]], type: 'taille', avance: .15 }, { humeur: 'cour', est: 'glisse' }, { dit: 'n3', a: false, pause: .6 }, { fx: 'halo', sur: 'cour', y: 1.2, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 14 : le château qui avait peur', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
