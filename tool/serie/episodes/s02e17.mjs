// Saison 2, épisode 17 : Le roi qui voulait être un soleil (leçon 57 : Henri IV et Louis XIV).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const gal = { decor: decor('chateau-brumes', .6) }, nuit = { decor: decor('chateau-brumes', .6, { teinte: '#a59ce0' }) }, mir = (p, h = 1.6) => ob('miroir47', p, h), roi = (p, o) => gens('soleil', p, o), val = (p, o) => gens('valet', p, o)
export default {
  titre: 'Le roi qui voulait être un soleil', voix: REPLIQUES + '/s02e17', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Roi-Soleil': 'roi', 'Le Reflet': 'ref', 'Le Valet': 'val', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { roi: roi([0, .3]), m1: mir([-.95, -.4]), m2: mir([.95, -.4]) }, // 1. Il fait nuit quand même
      script: [
        { titre: 'Le roi qui voulait être un soleil', petit: 'L\'école de Riko · Saison 2 · Épisode 17', d: 3.8 }, { plan: [[-1.15, 0, 1.5], [1.15, 0, 1.5]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n2', a: false, pause: .4 }, { plan: ['roi'], type: 'taille' }, { humeur: 'roi', est: 'leve' }, { fx: 'halo', sur: 'roi', y: 1, R: 2.6, couleur: '#ffd76a', d: 5 }, { dit: 'k1', a: false, pause: .5 }, { humeur: 'roi', est: 'triste' }, { attend: .4 },
      ] },
    { ...gal, persos: { m: mir([0, -.35], 1.75), ref: roi([0, -.18, .12], { h: 1.05 }), v1: val([-.95, .25], { humeur: 'danse' }), val: val([.95, .25], { humeur: 'danse', habit: '#8f6fc4' }) }, // 2. En talons, jusqu'à jeudi
      script: [
        { plan: [[-1.2, .1, 1.6], [1.2, .1, 1.6]], type: 'taille' }, { dit: 'n1', a: false, pause: .4 }, { humeur: 'ref', est: 'leve' }, { son: son('rideau'), v: .5 }, { plan: [[-.5, -.2, 1.5], [.5, -.2, 1.5]], type: 'taille' }, { dit: 'r1', a: false, pause: .4 }, { plan: [[-1.2, .1, 1.6], [1.2, .1, 1.6]], type: 'taille' }, { fx: 'confettis' }, { attend: 1.4 }, { humeur: ['v1', 'val'], est: 'triste' }, { plan: ['val'], type: 'taille' }, { regarde: 'val', vers: 0 }, { dit: 'v1', a: false, pause: .5 },
      ] },
    { ...gal, persos: { m: mir([.75, -.35], 1.7), ref: roi([.75, -.18, .12], { h: 1.0 }), roi: roi([0, .1], { humeur: 'triste' }), lina: eleve('lina', [-2.5, .15]), noe: eleve('noe', [-3, .35]) }, // 3. Lequel est le vrai ?
      script: [
        { humeur: 'ref', est: 'leve' }, { plan: [[-1.4, .2, 1.5], [1.15, 0, 1.5]], type: 'taille' }, { va: 'lina', a: [-.8, .15], d: 1.5 }, { va: 'noe', a: [-1.3, .4], d: 1.5 }, { attend: 1.5 }, { regarde: 'lina', vers: 'roi' }, { dit: 'l1', a: 'roi', geste: 'Reflechir', pause: .4 }, { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { dit: 'k2', a: false, pause: .5 }, { plan: ['noe', 'roi'], type: 'taille' }, { regarde: 'noe', vers: 'roi' }, { dit: 'o1', a: 'roi', geste: 'MontrerDoigt', pause: .3 }, { humeur: 'roi', est: 'surpris' }, { attend: .6 },
      ] },
    { ...gal, persos: { m: mir([.35, -.35], 1.75), ref: roi([.35, -.18, .12], { h: 1.05 }), lina: eleve('lina', [-.55, .2]) }, // 4. En buée
      script: [
        { humeur: 'ref', est: 'leve' }, { plan: [[-.9, .1, 1.5], [1, 0, 1.5]], type: 'taille', avance: .12 }, { regarde: 'lina', vers: 'm' }, { attend: .4 }, { son: son('vent', 'effets'), v: .4 }, { humeur: 'm', est: 'buee' }, { humeur: 'ref', est: 'surpris' }, { taille: 'ref', a: .02, d: 1.6 }, { fx: 'brume', d: 3 }, { dit: 'n3', a: false, pause: .4 }, { humeur: 'm', est: 'clair' }, { son: son('etoile-2'), v: .5 }, { humeur: 'lina', est: 'joie' }, { regarde: 'lina', vers: 0 }, { attend: 1.2 },
      ] },
    { ...nuit, persos: { m: mir([.95, -.5], 1.5), roi: roi([.55, .1], { humeur: 'joie' }), val: val([-.05, -.2], { humeur: 'joie' }), lina: eleve('lina', [-.7, .1], joie), noe: eleve('noe', [-1.25, .3], joie) }, // 5. Courage
      script: [
        { fx: 'lucioles' }, { plan: [[-1.45, .1, 1.2], [1.2, .1, 1.2]], type: 'taille', avance: .12 }, { fx: 'halo', sur: 'm', y: 1.3, R: 3, d: 6 }, { attend: .4 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['roi', 'val'], est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 18 : la carte aux coins vides', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
