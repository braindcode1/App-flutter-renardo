// Saison 2, épisode 9 : Le chaudron du forgeron celte (leçon 77 : les Celtes).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), forge = { decor: decor('forge', .6) }, pre = { decor: decor('montagne', .6) }, merle = (p, h = .32) => bete('merle', h, p), roue = (p, o = {}) => ob('roue39', p, .66, { tetu: true, droit: true, ...o }), enclume = p => ob('enclume39', p, .58)
export default {
  titre: 'Le chaudron du forgeron celte', voix: REPLIQUES + '/s02e09', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Bran: 'bran', 'Le Merle': 'merle', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...forge, fondu: .6, debut: .8, persos: { bran: gens('bran', [-.5, 0], { humeur: 'travaille' }), enclume: enclume([.1, .15]), tonneau: ob('marmite38', [.95, -.1], .5, { eau: '#4fb8f0' }), merle: merle([.95, .1, .5]) }, // 1. Le merle a plus de rythme
      script: [
        { titre: 'Le chaudron du forgeron celte', petit: 'L\'école de Riko · Saison 2 · Épisode 9', d: 3.8 }, { plan: [[-.85, .1, 1.1], [1.2, .1, 1]], type: 'moyen', avance: .2 }, { regarde: 'bran', vers: 'enclume' }, ...[0, .8, 1.6, 2.4, 3.6, 4.4, 5.2, 7].map(r => ({ son: son('construit'), v: .3, retard: r })), ...[1.2, 4.8, 7.4].map(r => ({ son: son('animal'), v: .3, retard: r })), { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['bran'], type: 'taille' }, { regarde: 'bran', vers: 0 }, { humeur: 'bran', est: 'triste' }, { humeur: 'bran', est: 'leve' }, { dit: 'b1', a: false, pause: .4 }, { plan: [[.55, .1, .95], [1.35, .1, .95]], type: 'moyen' }, { regarde: 'merle', vers: 'bran' }, { dit: 'm1', a: false, pause: .6 },
      ] },
    { ...pre, persos: { roue: roue([-2.4, .1]), noe: eleve('noe', [-3.4, .2]), lina: eleve('lina', [-3.9, -.1]), h1: ob('hutte34', [1.1, -1.6], 1.1), h2: ob('hutte34', [-1.1, -1.9], 1) }, // 2. Ça roule toujours vers le bas
      script: [
        { plan: [[-1.1, 0, 1], [1.1, 0, 1]], type: 'taille' }, { mot: 'Les Celtes', sur: 'h2', d: 2.6, fond: '#ffe07a' }, { dit: 'n2', a: false, pause: .1 }, { humeur: 'roue', est: 'roule' }, { va: 'roue', a: [2.6, .3], d: 2.9 }, { va: 'noe', a: [.2, .15], d: 1.7, retard: .7 }, { va: 'lina', a: [-.75, 0], d: 1.9 }, { attend: 2.4 }, { regarde: 'noe', vers: 'lina' }, { dit: 'o1', a: 'lina', geste: 'MontrerDoigt', pause: .5 }, { humeur: 'roue', est: 'arret' }, { regarde: 'lina', vers: 70 }, { regarde: 'noe', vers: 70 }, { attend: .7 },
      ] },
    { ...forge, persos: { bran: gens('bran', [.8, -.1], { humeur: 'triste' }), roue: roue([.1, .2]), lina: eleve('lina', [-.75, .05]) }, // 3. Quand il a chaud, il grandit
      script: [
        { humeur: 'roue', est: 'petit' }, { plan: ['lina', 'bran'], type: 'taille' }, { regarde: 'bran', vers: 'roue' }, { regarde: 'bran', vers: 0, retard: 2 }, { dit: 'b2', a: false, pause: .4 }, { humeur: 'lina', est: 'joie' }, { dit: 'l1', a: 'bran', geste: 'Expliquer', pause: .3 }, { humeur: 'bran', est: 'surpris' }, { plan: ['roue', 'bran'], type: 'taille', avance: .1 }, { regarde: 'bran', vers: 'roue' }, { humeur: 'roue', est: 'chaud' }, { fx: 'halo', sur: 'roue', y: .35, R: 1.6, d: 2.6, couleur: '#ff8a3a' }, { son: son('vent', 'effets'), v: .4 }, { humeur: 'bran', est: 'travaille' }, { attend: 2.2 }, { humeur: 'roue', est: 'serre' }, { son: son('pluie', 'effets'), v: .5 }, { fx: 'brume', d: 2.5 }, { attend: .6 }, { humeur: 'bran', est: 'joie' }, { humeur: 'bran', est: 'coeur' }, { regarde: 'bran', vers: 0 }, { dit: 'b3', a: false, pause: .6 },
      ] },
    { ...forge, persos: { bran: gens('bran', [.8, -.1]), roue: roue([.05, .1], { merle: true }), merle: merle([-2, .2, 1.4], .36) }, // 4. J'ai gravé quelqu'un
      script: [
        { plan: [[-.95, .1, 1], [1.05, 0, 1.1]], type: 'taille' }, { humeur: 'bran', est: 'salue' }, { va: 'merle', a: [-.7, .25, 0], d: 1.6 }, { dit: 'b4', a: false, pause: .5 }, { regarde: 'merle', vers: 'roue' }, { plan: ['merle', 'roue'], type: 'taille', avance: .12 }, { attend: .9 }, { regarde: 'merle', vers: 0 }, { dit: 'm2', a: false, pause: .8 }, { humeur: 'bran', est: 'joie' },
      ] },
    { ...pre, persos: { char: ob('charrette39', [-2.6, -.1], .72, { tetu: true, droit: true }), merle: merle([-2.5, .1, .62], .28), noe: eleve('noe', [.35, .35], joie), lina: eleve('lina', [1.1, .2], joie), h1: ob('hutte34', [1.15, -1.9], 1) }, // 5. Elle siffle juste
      script: [
        { va: 'char', a: [-.65, -.1], d: 6 }, { va: 'merle', a: [-.55, .1, .62], d: 6 }, { regarde: 'noe', vers: 'char' }, { regarde: 'lina', vers: 'char' }, { plan: [[-1.1, .1, 1], [1.15, .1, 1]], type: 'taille' }, { dit: 'n3', a: false, pause: .4 }, { son: son('animal'), v: .4 }, { dit: 'n4', a: false, pause: .5 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { fx: 'halo', sur: 'noe', y: 1.7, R: 3, d: 5 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 10 : le bain le plus bavard de Rome', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
