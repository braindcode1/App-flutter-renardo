// Saison 2, épisode 19 : Le cahier des petites colères (leçon 59 : 1789, les cahiers de doléances).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const vil = { decor: decor('ville', .6) }, soir = { decor: decor('ville', .6, { teinte: '#d9ccf5' }) }, cah = (p, h = .3, o = {}) => ob('cahiers49', p, h, o), roi = (p, o) => chose('vilain-caillou', 1.15, p, o), jea = (p, o) => gens('jeanne', p, o), un = (p, c) => ob('cahiers49', p, .11, { n: 1, c })
export default {
  titre: 'Le cahier des petites colères', voix: REPLIQUES + '/s02e19', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', Jeanne: 'jea', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...vil, fondu: .6, debut: .8, persos: { jea: jea([-.75, .1]), cah: cah([0, .4], .5), roi: roi([2.6, .1]) }, // 1. Il a tout avalé
      script: [
        { titre: 'Le cahier des petites colères', petit: 'L\'école de Riko · Saison 2 · Épisode 19', d: 3.8 }, { plan: [[-1.1, .1, 1.2], [1.1, .1, 1.2]], type: 'moyen', avance: .2 }, { regarde: 'jea', vers: 'cah' }, { humeur: 'jea', est: 'travaille' }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .3 }, { humeur: 'jea', est: 'content' }, { dit: 'n2', a: false, pause: .3 }, { va: 'roi', a: [.75, .1], d: 1.2 }, { attend: 1.2 }, { taille: 'cah', a: .02, d: .5 }, { son: son('tampon'), v: .6 }, { taille: 'roi', a: 1.2, d: .6 }, { humeur: 'jea', est: 'surpris' }, { attend: .7 }, { plan: ['jea'], type: 'taille' }, { regarde: 'jea', vers: 0 }, { dit: 'j1', a: false, pause: .5 },
      ] },
    { ...vil, persos: { roi: roi([.55, .0], { humeur: 'triste' }), jea: jea([-1.3, .05], { humeur: 'surpris' }), lina: eleve('lina', [-2.4, .2]) }, // 2. Ils crient, là-dedans
      script: [
        { taille: 'roi', a: 1.2, d: .01 }, { plan: ['roi'], type: 'taille' }, { tremble: .02, d: 1 }, { dit: 'k1', a: false, pause: .5 }, { va: 'lina', a: [-.6, .15], d: 1.4 }, { plan: [[-1.5, .1, 1.3], [1.2, .1, 1.3]], type: 'taille' }, { attend: 1.3 }, { regarde: 'lina', vers: 'roi' }, { dit: 'l1', a: 'roi', geste: 'LeverLesBras', pause: .5 },
      ] },
    { ...vil, persos: { roi: roi([.65, .0], { humeur: 'triste' }), noe: eleve('noe', [-.75, .2]), cah: cah([-.05, .5], .02), c1: un([-.05, .5, 0], 1), c2: un([-.02, .5, .09], 3), c3: un([-.08, .5, .18], 2) }, // 3. Une par une
      script: [
        { taille: 'roi', a: 1.2, d: .01 }, { plan: [[-1, .1, 1.3], [1.15, .1, 1.3]], type: 'taille', avance: .1 }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Compter', pause: .4 }, { son: son('papier'), v: .6 }, { taille: 'roi', a: 1, d: .8 }, { humeur: 'roi', est: 'joie' }, { son: son('etoile-2'), v: .5 }, { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { dit: 'k2', a: false, pause: .5 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...soir, persos: { roi: roi([.85, .0]), cah: cah([.25, .6], .3, { n: 4 }), jea: jea([-.1, -.05], joie), lina: eleve('lina', [-.7, .1], joie), noe: eleve('noe', [-1.25, .3], joie) }, // 4. On ne m'invite jamais
      script: [
        { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 'cah' }, { regarde: 'roi', vers: 0, retard: .5 }, { dit: 'k3', a: false, pause: .4 }, { plan: [[-1.5, .1, 1.2], [1.4, .1, 1.2]], type: 'taille', avance: .12 }, { humeur: 'jea', est: 'tend' }, { regarde: 'jea', vers: 'roi' }, { fx: 'lucioles' }, { attend: .5 }, { fx: 'halo', sur: 'cah', y: 1.4, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { regarde: 'jea', vers: 0 }, { humeur: 'jea', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 20 : la phrase que l\'on n\'éteint pas', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
