// Saison 2, épisode 6 : Le pharaon qui perdait ses rêves (leçon 73 : l'Égypte des pharaons).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), nil = { decor: decor('desert', .6) }, nuit = { decor: decor('desert', .6, { teinte: '#8f9be0' }) }, croco = (p, h = .8, o = {}) => ob('croco10', p, h, { borne: 50, ...o })
export default {
  titre: 'Le pharaon qui perdait ses rêves', voix: REPLIQUES + '/s02e06', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Nébou': 'nebou', 'Le Dixième': 'dix', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { nebou: gens('nebou', [.02, -.13, .2], { humeur: 'dort' }), lit: ob('lit36', [.35, -.1], .62), dix: croco([1.75, .35], .62), c1: croco([-1.35, -.9], .5), c2: croco([-.75, -1.1], .5), c3: croco([-.15, -1.2], .5) }, // 1. Où est le dixième ?
      script: [
        { titre: 'Le pharaon qui perdait ses rêves', petit: 'L\'école de Riko · Saison 2 · Épisode 6', d: 3.8 }, { fx: 'lucioles' }, { plan: [[-1, .1, 1], [.95, .1, 1]], type: 'moyen', avance: .2 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['nebou'], type: 'taille' }, { humeur: 'nebou', est: 'triste' }, { dit: 'p1', a: false, pause: .4 }, { va: 'dix', a: [1.05, .4], d: .9 }, { plan: [[-.5, .1, 1.1], [1.25, .3, .8]], type: 'taille' }, { attend: .9 }, { humeur: 'nebou', est: 'surpris' }, { dit: 'c1', a: 'nebou', pause: .7 },
      ] },
    { ...nil, persos: { mur: ob('hiero36', [.1, -.55], 1.35), nebou: gens('nebou', [.65, .1], { humeur: 'triste' }), lina: eleve('lina', [-2.3, .1]), noe: eleve('noe', [-2.8, .2]) }, // 2. Les murs s'effacent
      script: [
        { va: 'lina', a: [-1, .05], d: 1.3 }, { va: 'noe', a: [-.35, .2], d: 1.6 }, { plan: [[-1.1, .1, 1], [.95, 0, 1.3]], type: 'taille' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['nebou'], type: 'taille' }, { regarde: 'nebou', vers: 'mur' }, { regarde: 'nebou', vers: 0, retard: 1.2 }, { dit: 'p2', a: false, pause: .6 },
      ] },
    { ...nil, persos: { mur: ob('hiero36', [0, -.5], 1.5), lina: eleve('lina', [-.85, .15]), noe: eleve('noe', [.85, .15]) }, // 3. Ces dessins sont des mots
      script: [
        { plan: ['lina', 'mur', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 'mur' }, { regarde: 'noe', vers: 'mur' }, { humeur: 'lina', est: 'surpris' }, { dit: 'l1', a: 'noe', geste: 'MontrerDoigt', pause: .3 }, { mot: 'Hiéroglyphes', sur: 'lina', d: 2.6, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .4 }, { regarde: 'lina', vers: 'mur' }, { humeur: 'mur', est: 'nom' }, { son: son('etoile-1'), v: .4 }, { fx: 'halo', sur: 'mur', y: .8, R: 2.6, d: 5, couleur: '#ffd76a' }, { dit: 'l2', a: false, geste: 'S_Tend', pause: .4 }, { humeur: 'lina', est: 'joie' }, { attend: .4 },
      ] },
    { ...nil, persos: { mur: ob('hiero36', [0, -.55], 1.4, { etat: 'nom' }), nebou: gens('nebou', [.55, .1]), noe: eleve('noe', [-.6, .1]), dix: croco([2.2, .3], .72) }, // 4. Né… bou !
      script: [
        { plan: ['noe', 'nebou'], type: 'taille' }, { regarde: 'nebou', vers: 'mur' }, { dit: 'o1', a: 'nebou', geste: 'Reflechir', pause: .4 }, { plan: ['nebou'], type: 'taille', avance: .1 }, { regarde: 'nebou', vers: 0 }, { humeur: 'nebou', est: 'joie' }, { humeur: 'nebou', est: 'leve' }, { humeur: 'mur', est: 'plein', retard: 1 }, { son: son('or'), v: .5, retard: .6 }, { dit: 'p3', a: false, pause: .4 }, { va: 'dix', a: [1.25, .35], d: 1 }, { plan: [[-.85, .1, 1], [1.45, .2, 1]], type: 'taille' }, { fx: 'confettis', d: 3 }, { attend: 1.1 }, { regarde: 'dix', vers: 'mur' }, { regarde: 'dix', vers: 0, retard: 1.4 }, { dit: 'c2', a: false, pause: .7 },
      ] },
    { ...nuit, persos: { lit: ob('lit36', [.35, -.1], .62), nebou: gens('nebou', [.02, -.13, .2], { humeur: 'dort' }), dix: croco([1.05, .4], .62, { humeur: 'dort' }) }, // 5. Le dixième ronflait déjà
      script: [
        { fx: 'lucioles' }, { plan: [[-.6, .1, 1.1], [1.3, .2, 1]], type: 'taille', avance: .12 }, { dit: 'n4', a: false, pause: .5 }, { fx: 'halo', sur: 'lit', y: 1.6, R: 3, d: 5 }, { dit: 's1', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 7 : le cheval trop grand', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
