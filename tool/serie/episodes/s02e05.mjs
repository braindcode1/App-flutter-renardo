// Saison 2, épisode 5 : La lettre dans l'argile (leçon 72 : la Mésopotamie et l'écriture).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), pays = { decor: decor('desert', .6) }, mouton = (p, o = {}) => ob('mouton35', p, .66, o)
export default {
  titre: 'La lettre dans l\'argile', voix: REPLIQUES + '/s02e05', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Nabou: 'nabou', 'La Mouche': 'mouche', Kuri: 'kuri', Nina: 'nina', 'Le Mouton': 'mouton', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...pays, fondu: .6, debut: .8, persos: { nabou: gens('nabou', [-.5, 0], { humeur: 'travaille' }), tab: ob('tablette35', [.3, .15], .62, { texte: 'signes' }), mouche: bete('mouche', .3, [1.9, .15, 1.2]) }, // 1. Une mouche sur un mot
      script: [
        { titre: 'La lettre dans l\'argile', petit: 'L\'école de Riko · Saison 2 · Épisode 5', d: 3.8 }, { plan: [[-.9, .1, 1.1], [.8, .1, 1]], type: 'moyen', avance: .2 }, { regarde: 'nabou', vers: 'tab' }, { attend: 3.4 }, { va: 'mouche', a: [.32, .16, .62], d: 5 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['nabou', 'mouche'], type: 'taille' }, { humeur: 'nabou', est: 'surpris' }, { humeur: 'nabou', est: 'leve' }, { dit: 'k1', a: 'mouche', pause: .3 }, { plan: ['mouche'], type: 'moyen' }, { dit: 'z1', a: 'nabou', pause: .7 },
      ] },
    { ...pays, persos: { kuri: gens('kuri', [-.75, 0]), nina: gens('nina', [.75, 0]), mouton: mouton([0, .25]), m2: mouton([1.5, -.8], { d: 1 }), m3: mouton([-1.5, -.9], { d: 2 }) }, // 2. Trente, ou vingt ?
      script: [
        { plan: [[-1.1, 0, 1.15], [1.1, 0, 1]], type: 'taille' }, { dit: 'n2', a: false, pause: .3 }, { mot: 'Mésopotamie', sur: 'mouton', d: 2.6, fond: '#ffe07a' }, { humeur: 'kuri', est: 'leve' }, { son: son('animal'), v: .4 }, { dit: 'm1', a: 'nina', pause: .2 }, { humeur: 'nina', est: 'leve' }, { dit: 'b1', a: 'kuri', pause: .4 }, { plan: ['mouton'], type: 'taille', avance: .1 }, { regarde: 'mouton', vers: 0 }, { dit: 't1', a: false, pause: .7 },
      ] },
    { ...pays, persos: { nabou: gens('nabou', [.75, -.05]), tab: ob('tablette35', [.05, .2], .62, { texte: 'signes' }), lina: eleve('lina', [-2.3, .1]), noe: eleve('noe', [-2.8, -.2]), mouton: mouton([2.6, .3]) }, // 3. Un coup de roseau, un mouton
      script: [
        { va: 'lina', a: [-.55, .1], d: 1.4 }, { va: 'noe', a: [-1.15, -.2], d: 1.5 }, { plan: [[-1, .1, 1], [1.05, 0, 1.1]], type: 'taille' }, { attend: 1.5 }, { regarde: 'nabou', vers: 'lina' }, { dit: 'l1', a: 'nabou', geste: 'Expliquer', pause: .3 }, { plan: ['nabou', 'tab'], type: 'taille' }, { regarde: 'nabou', vers: 'tab' }, { humeur: 'nabou', est: 'travaille' }, ...[0, .7, 1.4, 2.1].map(r => ({ son: son('tampon'), v: .4, retard: r })), { humeur: 'tab', est: 'dix' }, { dit: 'k2', a: false, pause: .5 }, { va: 'mouton', a: [1.35, .35], d: 1.1 }, { plan: [[-.1, .1, 1], [1.5, .2, 1]], type: 'taille' }, { attend: 1.2 }, { regarde: 'mouton', vers: 'tab' }, { dit: 't2', a: false, pause: .7 }, { humeur: 'nabou', est: 'joie' },
      ] },
    { ...pays, lumiere: .85, persos: { nabou: gens('nabou', [.7, -.05]), tab: ob('tablette35', [.05, .25], .62, { texte: 'signes' }), noe: eleve('noe', [-.65, .05]) }, // 4. Et moi, je peux écrire quoi ?
      script: [
        { plan: ['noe', 'nabou'], type: 'taille' }, { regarde: 'noe', vers: 'tab' }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'noe', vers: 'nabou' }, { dit: 'o1', a: 'nabou', geste: 'MontrerDoigt', pause: .3 }, { plan: ['nabou'], type: 'taille', angle: 4 }, { humeur: 'nabou', est: 'coeur' }, { dit: 'k3', a: 'noe', pause: .5 }, { plan: ['noe', 'tab'], type: 'taille', avance: .15 }, { regarde: 'noe', vers: 'tab' }, { geste: 'noe', nom: 'S_Tend', d: 2 }, { son: son('tampon'), v: .5, retard: .7 }, { attend: .7 }, { humeur: 'tab', est: 'gouter' }, { son: son('etoile-2'), v: .4 }, { humeur: 'noe', est: 'joie' }, { attend: 1.6 },
      ] },
    { decor: decor('musee', .6), persos: { tab: ob('tablette35', [0, -.1], .8, { texte: 'gouter' }), lina: eleve('lina', [-.8, .1], joie), noe: eleve('noe', [.8, .1], joie), mouche: bete('mouche', .3, [1.9, .1, 1.6]) }, // 5. Cinq mille ans plus tard
      script: [
        { plan: ['lina', 'tab', 'noe'], type: 'taille', avance: .1 }, { regarde: 'lina', vers: 'tab' }, { regarde: 'noe', vers: 'tab' }, { dit: 'n4', a: false, pause: .3 }, { va: 'mouche', a: [0, -.09, .81], d: 1.6 }, { attend: 1.8 }, { regarde: 'noe', vers: 0 }, { fx: 'halo', sur: 'tab', y: 1.3, R: 3, d: 5 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 6 : le pharaon qui perdait ses rêves', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
