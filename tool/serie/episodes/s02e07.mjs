// Saison 2, épisode 7 : Le cheval trop grand (leçon 75 : les cités grecques).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), ville = { decor: decor('ville-antique', .6) }, cheval = (p, o = {}) => ob('cheval37', p, 1.75, o), nuage = (p, h = .42, o = {}) => chose('vilain-nuage', h, p, o)
export default {
  titre: 'Le cheval trop grand', voix: REPLIQUES + '/s02e07', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Pigeon': 'pigeon', 'Le Cheval': 'cheval', 'Le Boudeur': 'boudeur', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: { cheval: cheval([.25, 0]), pigeon: bete('pigeon', .3, [2.2, .2, 2]) }, // 1. C'est libre, sur la tête ?
      script: [
        { titre: 'Le cheval trop grand', petit: 'L\'école de Riko · Saison 2 · Épisode 7', d: 3.8 }, { plan: [[-.75, 0, 1.8], [.9, 0, 1.8]], type: 'moyen', avance: .2 }, { attend: 3.4 }, { va: 'pigeon', a: [.42, .12, 1.12], d: 4 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-.7, .1, 1.8], [.9, 0, 1.5]], type: 'taille' }, { regarde: 'pigeon', vers: 'cheval' }, { dit: 'g1', a: false, pause: .4 }, { dit: 'h1', a: false, pause: .4 }, { son: son('papier'), v: .4 }, { va: 'pigeon', a: [-.42, .1, 1.72], d: 1.1 }, { attend: 1.6 },
      ] },
    { ...ville, persos: { cheval: cheval([.5, -.2]), pigeon: bete('pigeon', .3, [-.17, -.1, 1.72]), lina: eleve('lina', [-2.6, .5]), noe: eleve('noe', [-2.2, .6]) }, // 2. Un cadeau sans ruban
      script: [
        { va: 'noe', a: [-.38, .7], d: 1.3 }, { va: 'lina', a: [-1.2, .4], d: 1.5 }, { plan: [[-1.2, .4, 1], [1.1, 0, 1.75]], type: 'taille' }, { attend: 1.5 }, { regarde: 'noe', vers: 'cheval' }, { humeur: 'noe', est: 'joie' }, { dit: 'o1', a: false, geste: 'Hourra', pause: .2 }, { plan: ['lina', 'noe'], type: 'taille' }, { humeur: 'lina', est: 'surpris' }, { dit: 'l1', a: 'noe', geste: 'S_Parle1', pause: .4 }, { plan: [[-1.2, .4, 1], [1.1, 0, 1.75]], type: 'taille' }, { humeur: 'cheval', est: 'gronde' }, { son: son('tampon'), v: .4 }, { tremble: .012, d: 1.2 }, { dit: 'h2', a: false, pause: .5 }, { dit: 'b1', a: false, pause: .5 }, { humeur: 'noe', est: 'surpris' }, { attend: .5 },
      ] },
    { ...ville, persos: { cheval: cheval([.45, -.3]), boudeur: nuage([.55, -.38, .55], .3), noe: eleve('noe', [-1, .4]) }, // 3. Tout le temps la nuit
      script: [
        { plan: [[-1.15, .3, 1], [1, 0, 1.6]], type: 'taille' }, { regarde: 'noe', vers: 'cheval' }, { son: son('jeu-ouvre'), v: .5 }, { humeur: 'cheval', est: 'ouvre' }, { attend: .8 }, { va: 'boudeur', a: [.35, .55, .35], d: 1.3 }, { taille: 'boudeur', a: 1.5, d: 1.3 }, { attend: 1.4 }, { plan: ['noe', 'boudeur'], type: 'taille' }, { regarde: 'boudeur', vers: 'noe' }, { dit: 'b2', a: 'noe', pause: .5 }, { regarde: 'boudeur', vers: 0 }, { plan: ['boudeur'], type: 'taille', angle: 4 }, { dit: 'b3', a: false, pause: .6 }, { humeur: 'noe', est: 'triste' }, { plan: ['noe', 'boudeur'], type: 'taille' }, { va: 'noe', a: [-.45, .5], d: .8 }, { attend: 1.2 },
      ] },
    { ...ville, persos: { lina: eleve('lina', [-.6, .1]), cheval: cheval([.95, -.6]) }, // 4. La ruse d'Ulysse
      script: [
        { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Expliquer', pause: .4 }, { plan: [[-1, .1, 1], [1.1, -.3, 1.7]], type: 'taille', avance: .1 }, { mot: 'La Grèce antique', sur: 'cheval', d: 3, fond: '#ffe07a' }, { dit: 'n2', a: false, pause: .4 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...ville, persos: { cheval: cheval([.2, -.9]), table: ob('table6', [-.1, .35], .42), boudeur: nuage([.62, .1, .42], .45), lina: eleve('lina', [-1.05, .2], joie), noe: eleve('noe', [-.6, -.05], joie), pigeon: bete('pigeon', .26, [.12, .36, .42]), t: ob('tartine12', [-.2, .4, .42], .12) }, // 5. Un goûter
      script: [
        { plan: [[-1.15, .2, 1], [.95, 0, 1.6]], type: 'taille', avance: .1 }, { dit: 'n4', a: false, pause: .4 }, { fx: 'confettis', d: 3 }, { attend: .6 }, { fx: 'halo', sur: 'cheval', y: 1.7, R: 3, d: 5 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 8 : la ville où l\'on levait la main', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
