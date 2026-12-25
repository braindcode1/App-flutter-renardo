// Saison 2, épisode 29 : La colère de la montagne (leçon 538 : le séisme).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const vil = { decor: decor('village-champignons', .6) }, soir = { decor: decor('village-champignons', .6, { teinte: '#d9ccf5' }) }, pre = { decor: decor('montagne', .6) }, mon = (p, h = 1.2, o = {}) => ob('montagne71', p, h, o), tab = (p, h = 1.3, o = {}) => ob('table72', p, h, o)
export default {
  titre: 'La colère de la montagne', voix: REPLIQUES + '/s02e29', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'La Montagne': 'mon', 'La Table': 'tab', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...pre, fondu: .6, debut: .8, persos: { mon: mon([0, -.1], 1.35) }, // 1. J'ai mal dormi
      script: [
        { titre: 'La colère de la montagne', petit: 'L\'école de Riko · Saison 2 · Épisode 29', d: 3.8 }, { plan: [[-1, .1, 1.5], [1, .1, 1.5]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { humeur: 'mon', est: 'bouge' }, { tremble: .03, d: 1.6 }, { attend: 1.4 }, { humeur: 'mon', est: 'calme' }, { plan: ['mon'], type: 'taille' }, { regarde: 'mon', vers: 0 }, { dit: 'm1', a: false, pause: .5 },
      ] },
    { ...vil, persos: { tab: tab([.3, -.15]), lina: eleve('lina', [-1, .3]), noe: eleve('noe', [-2.4, .4]) }, // 2. Sous la table !
      script: [
        { humeur: 'tab', est: 'bouge' }, { plan: [[-1.35, .1, 1.4], [1.25, .1, 1.4]], type: 'taille' }, { tremble: .02, d: 14 }, { va: 'noe', a: [-.5, .55], d: 1.2 }, { regarde: 'lina', vers: 'tab' }, { dit: 't1', a: false, pause: .3 }, { regarde: 'lina', vers: 0 }, { humeur: 'lina', est: 'surpris' }, { dit: 'l1', a: false, geste: 'MontrerDoigt', pause: .3 }, { va: 'lina', a: [-.15, -.3], d: 1.1 }, { va: 'noe', a: [.45, -.3], d: 1.2 }, { attend: 1.3 },
      ] },
    { ...vil, persos: { tab: tab([.0, -.1]), lina: eleve('lina', [-.38, -.15], { h: .92 }), noe: eleve('noe', [.38, -.15], { h: .92 }) }, // 3. J'ai peur, mais je sais quoi faire
      script: [
        { humeur: 'tab', est: 'bouge' }, { plan: [[-.95, 0, 1.3], [.95, 0, 1.3]], type: 'taille' }, { tremble: .014, d: 7.5 }, { humeur: 'noe', est: 'triste' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, pause: .5 }, { humeur: 'tab', est: 'calme' }, { plan: ['lina', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'Ecouter', pause: .5 },
      ] },
    { ...vil, persos: { tab: tab([.75, -.6], 1.15), noe: eleve('noe', [-.75, .1]), lina: eleve('lina', [-.15, .2]), riko: prof('riko', [-1.25, -.1]) }, // 4. On compte tout le monde
      script: [
        { plan: [[-1.5, .1, 1.5], [1.35, .1, 1.5]], type: 'taille', avance: .1 }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...soir, persos: { fis: ob('fissure72', [.1, .45], 1), tab: tab([.75, -.7], 1.1), lina: eleve('lina', [-.5, -.05], joie), noe: eleve('noe', [-1.1, .1], joie) }, // 5. Une fissure de lumière
      script: [
        { plan: [[-1.35, .1, 1.3], [1.25, .1, 1.3]], type: 'taille', avance: .12 }, { regarde: 'lina', vers: 'fis' }, { regarde: 'noe', vers: 'fis' }, { attend: .4 }, { humeur: 'fis', est: 'ouvre' }, { son: son('etoile-3'), v: .5 }, { dit: 'n4', a: false, pause: .4 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'fis', y: .3, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 30 : la lumière de la Terre', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
