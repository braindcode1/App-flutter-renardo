// Saison 2, épisode 3 : Le feu des mille hivers (leçon 48 : le Paléolithique, les nomades, les grottes peintes).
import { decor, eleve, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const grotte = { decor: decor('grotte', .6) }, neige = { decor: decor('foret-hiver', .6) }, joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), feu = (p, o = {}) => ob('feu33', p, .34, o)
export default {
  titre: 'Le feu des mille hivers', voix: REPLIQUES + '/s02e03', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Oum: 'oum', Ama: 'ama', Lina: 'lina', 'Noé': 'noe', 'Roi Caillasse': 'roi', 'Solène': 'solene' },
  scenes: [
    { ...grotte, fondu: .6, debut: .8, persos: { ama: gens('ama', [.45, -.1], { humeur: 'triste' }), oum: gens('oum', [-.45, 0], { humeur: 'triste' }), feu: feu([0, .55]) }, // 1. Les histoires gèlent
      script: [
        { titre: 'Le feu des mille hivers', petit: 'L\'école de Riko · Saison 2 · Épisode 3', d: 3.8 }, { plan: [[-.95, .1, 1], [.95, .1, 1]], type: 'moyen', avance: .2 }, { attend: 3.4 }, { son: son('vent', 'effets'), v: .35 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['ama'], type: 'taille' }, { dit: 'm1', a: false, pause: .6 },
      ] },
    { ...grotte, persos: { oum: gens('oum', [.5, .05]), lina: eleve('lina', [-2.3, .1]), noe: eleve('noe', [-2.7, .2]), ama: gens('ama', [1.2, -.4]) }, // 2. Vous n'avez pas de maison ?
      script: [
        { va: 'lina', a: [-1, -.1], d: 1.2 }, { va: 'noe', a: [-.35, .2], d: 1.5 }, { plan: [[-1, .1, 1], [.75, 0, 1]], type: 'taille' }, { attend: 1.5 }, { regarde: 'noe', vers: 'oum' }, { regarde: 'oum', vers: 'noe' }, { dit: 'o1', a: 'oum', geste: 'S_Parle1', pause: .3 }, { plan: ['oum'], type: 'taille' }, { humeur: 'oum', est: 'leve' }, { dit: 'u1', a: false, pause: .4 }, { humeur: 'oum', est: 'bas' }, { plan: ['noe', 'oum'], type: 'moyen', avance: .1 }, { mot: 'Nomades', sur: 'oum', d: 2.6, fond: '#ffe07a' }, { dit: 'n2', a: false, pause: .3 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...neige, persos: { roi: chose('vilain-caillou', 1.05, [.35, 0]), tr: ob('rennes33', [-.1, .15], .013), lina: eleve('lina', [-2.3, .1]), noe: eleve('noe', [-2.8, -.2]) }, // 3. Assis au mauvais endroit
      script: [
        { fx: 'neige' }, { va: 'lina', a: [-.7, .1], d: 1.3 }, { va: 'noe', a: [-1.3, -.2], d: 1.4 }, { plan: [[-1.2, .1, 1], [.7, 0, 1.1]], type: 'taille' }, { attend: 1.2 }, { regarde: 'roi', vers: 'lina' }, { regarde: 'lina', vers: 'roi' }, { dit: 'l1', a: 'roi', geste: 'S_Tend', pause: .3 }, { plan: ['roi'], type: 'taille', angle: -4 }, { regarde: 'roi', vers: 0 }, { dit: 'k1', a: false, pause: .5 }, { regarde: 'roi', vers: 'lina' }, { va: 'roi', a: [1.5, -.5], d: 1.3 }, { plan: [[-1.2, .1, 1], [.7, 0, 1.1]], type: 'taille' }, { son: son('tampon'), v: .5, retard: .4 }, { attend: 1.4 }, { humeur: 'lina', est: 'joie' }, { dit: 'l2', a: false, geste: 'MontrerDoigt', pause: .4 }, { plan: ['roi'], type: 'taille', angle: 4 }, { regarde: 'roi', vers: 0 }, { dit: 'k2', a: false, pause: .5 },
      ] },
    { ...grotte, lumiere: .6, persos: { noe: eleve('noe', [-.55, 0]), oum: gens('oum', [.55, 0]), feu: feu([0, .5]) }, // 4. Une étincelle
      script: [
        { regarde: 'noe', vers: 'feu' }, { regarde: 'oum', vers: 'feu' }, { plan: ['noe', 'oum'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Timide', pause: .3 }, { humeur: 'feu', est: 'etincelle', retard: .2 }, { humeur: 'feu', est: 'etincelle', retard: 3.4 }, { son: son('tampon'), v: .35, retard: .1 }, { son: son('tampon'), v: .35, retard: 3.3 }, { dit: 'o3', a: false, geste: 'S_Tend', pause: .4 }, { plan: ['oum'], type: 'taille' }, { regarde: 'oum', vers: 'noe' }, { humeur: 'oum', est: 'coeur' }, { dit: 'u2', a: 'noe', pause: .3 }, { plan: ['noe', 'oum'], type: 'taille', avance: .1 }, { regarde: 'oum', vers: 'feu' }, { son: son('vent', 'effets'), v: .3 }, { attend: .5 }, { humeur: 'feu', est: 'allume' }, { fx: 'halo', sur: 'feu', y: .3, R: 2.6, d: 6, couleur: '#ffb04a' }, { humeur: 'noe', est: 'joie', retard: .8 }, { humeur: 'oum', est: 'joie', retard: .8 }, { humeur: 'oum', est: 'leve', retard: 1 }, { geste: 'noe', nom: 'Hourra', d: 2, retard: 1 }, { attend: 3 },
      ] },
    { ...grotte, persos: { mur: ob('paroi33', [.15, -.35], 1.35), oum: gens('oum', [-.95, .2]), feu: feu([1.05, .4], { allume: true }) }, // 5. Voilà ma main
      script: [
        { regarde: 'oum', vers: 'mur' }, { plan: [[-1.05, .1, 1], [.95, -.2, 1.3]], type: 'taille' }, { dit: 'n4', a: false, pause: .3 }, { va: 'oum', a: [-.55, .1], d: .6 }, { humeur: 'oum', est: 'tend' }, { son: son('tampon'), v: .6, retard: .7 }, { humeur: 'mur', est: 'main', retard: .7 }, { attend: 1.2 }, { va: 'oum', a: [-1, .25], d: .7 }, { humeur: 'oum', est: 'joie' }, { regarde: 'oum', vers: 0, retard: .7 }, { dit: 'u3', a: false, pause: .6 }, { humeur: 'oum', est: 'coeur' },
      ] },
    { ...grotte, persos: { mur: ob('paroi33', [0, -.35], 1.45, { mains: true }), lina: eleve('lina', [-.95, .2], joie), noe: eleve('noe', [.95, .2], joie) }, // 6. Vingt mille ans plus tard
      script: [
        { plan: ['lina', 'mur', 'noe'], type: 'taille', avance: .12 }, { regarde: 'lina', vers: 'mur' }, { regarde: 'noe', vers: 'mur' }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'noe', vers: 0, retard: .1 }, { geste: 'noe', nom: 'Chut', d: 1.6 }, { attend: 1.4 }, { regarde: 'lina', vers: 0 }, { fx: 'halo', sur: 'mur', y: 1.5, R: 3, d: 5 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 4 : le premier jardin du monde', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
