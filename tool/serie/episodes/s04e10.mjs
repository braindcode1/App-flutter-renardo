// Saison 4, épisode 10 : Le portrait emprunté (leçon 26 : ta photo est à toi, celle des copains est à eux ; on demande toujours avant).
import { decor, eleve, prof, chose, objet, bete, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ville = { decor: decor('ville', .57) }, musee = { decor: decor('musee', .56) }, marche = { decor: decor('marche', .56) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e10', place, o), ...t != null ? { taille: t } : {} }), P = (place, o = {}, t) => O('portrait', place, { pied: 1, ...o }, t), brumeux = (place, o = {}) => ({ ...chose('grand-brumeux', 1.3, place), borne: 40, dodo: 1.1, tetu: false, ...o })
export default {
  titre: 'Le portrait emprunté', voix: REPLIQUES + '/s04e10', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Noé': 'noe', Lina: 'lina', Riko: 'riko', 'Grand Brumeux': 'brumeux', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: { p1: P([-.75, -.3], { fond: '#ffd6e4' }), p2: P([0, -.45], { fond: '#cfe9ff' }), p3: P([.75, -.3], { fond: '#d9f2c4' }) }, // 1. Noé est partout
      script: [
        { titre: 'Le portrait emprunté', petit: 'L\'école de Riko · Saison 4 · Épisode 10', d: 4 }, { plan: ['p1', 'p2', 'p3'], type: 'moyen', avance: .25 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .2 },
      ] },
    { ...marche, persos: { cam: O('camembert', [.35, .1], {}, 1.3), noe: eleve('noe', [-1.9, 0], joie), p1: P([1.35, -.6], { chapeau: 1, fond: '#e6d6ff' }) }, // 2. Un camembert
      script: [
        { plan: ['cam'], type: 'moyen', avance: .1 }, { attend: 1.4 }, { va: 'noe', a: [-.45, .05], d: 1.8 }, { plan: ['noe', 'cam'], type: 'taille', suit: true }, { attend: 1.7 }, { regarde: 'noe', vers: 'cam' }, { dit: 'o1', a: 'cam', geste: 'Saluer', pause: .3 }, { geste: 'noe', nom: 'Rire' }, { attend: 1.3 },
      ] },
    { ...ville, persos: { p1: P([.35, -.3], { moustache: 1, fond: '#ffe9a8' }), p2: P([1, -.45], { chapeau: 1, moustache: 1, fond: '#ffd6e4' }), noe: eleve('noe', [-.5, .1]), lina: eleve('lina', [-1.9, 0]) }, // 3. Des moustaches
      script: [
        { regarde: 'noe', vers: 'p1' }, { plan: ['noe', 'p1', 'p2'], type: 'taille' }, { dit: 'n3', a: false, pause: .2 }, { regarde: 'noe', vers: 10 }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Fache', pause: .3 }, { humeur: 'noe', est: 'triste' }, { dit: 'o3', a: false, geste: 'Triste', pause: .3 }, { va: 'lina', a: [-1.2, .05], d: 1 }, { plan: ['lina', 'noe'], type: 'taille', suit: true }, { attend: 1 }, { regarde: 'lina', vers: 'noe' }, { dit: 'l1', a: 'noe', geste: 'S_Tend', pause: .1 }, { geste: 'noe', nom: 'Non' }, { attend: 1.3 }, { regarde: 'lina', vers: 8 }, { plan: ['lina'], type: 'taille' }, { dit: 'n2', a: false, pause: .2 }, { dit: 'l2', a: false, geste: 'S_Parle3', pause: .3 },
      ] },
    { ...ville, ton: 'brume', persos: { p1: P([.1, 0], { fond: '#cfe0ff' }), brumeux: brumeux([1.15, -.35]), noe: eleve('noe', [-.95, .1]), lina: eleve('lina', [-1.6, -.1]), riko: prof('riko', [-3, .1]) }, // 4. Je n'ai pas de visage
      script: [
        { fx: 'brume', sur: 'brumeux', o: .22 }, { regarde: 'brumeux', vers: 'p1' }, { regarde: 'noe', vers: 'brumeux' }, { regarde: 'lina', vers: 'brumeux' }, { va: 'riko', a: [-2.2, .1], d: 1.2 }, { plan: ['noe', 'p1', 'brumeux'], type: 'taille' }, { mot: '!', sur: 'noe', d: 1.1 }, { attend: 1.5 }, { regarde: 'riko', vers: 'noe' }, { plan: ['riko', 'lina', 'noe'], type: 'taille' }, { dit: 'r1', a: 'noe', geste: 'PouceLeve', pause: .3 }, { regarde: 'brumeux', vers: -12 }, { plan: ['brumeux'], type: 'moyen', zoom: 1.05, avance: .1 }, { dit: 'g1', a: false, pause: .6 }, { regarde: 'noe', vers: 'brumeux' }, { humeur: 'noe', est: 'content' }, { plan: ['noe'], type: 'taille' }, { dit: 'o4', a: false, geste: 'S_Parle1', pause: .4 }, { regarde: 'brumeux', vers: 'noe' }, { plan: ['brumeux'], type: 'moyen', zoom: 1.05 }, { dit: 'g2', a: false, pause: .5 },
      ] },
    { ...ville, persos: { q1: O('portrait', [-.1, .5], { fond: '#ffd6e4' }, 0), q2: O('portrait', [.12, .56], { moustache: 1, fond: '#ffe9a8' }, 0), q3: O('portrait', [.34, .62], { chapeau: 1, fond: '#d9f2c4' }, 0), cam: O('camembert', [2.4, .5]), noe: eleve('noe', [-.75, .1], joie), lina: eleve('lina', [-1.4, -.1], joie), brumeux: brumeux([.95, -.35]) }, // 5. Ils reviennent
      script: [
        { regarde: 'noe', vers: 'q2' }, { regarde: 'lina', vers: 'q2' }, { regarde: 'brumeux', vers: 'q2' }, { plan: ['lina', 'noe', 'q2', 'brumeux'], type: 'taille' }, ...['q1', 'q2', 'q3'].flatMap((q, i) => [{ taille: q, a: .8, d: .3, retard: .3 + i * .7 }, { son: son('carte'), v: .5, retard: .3 + i * .7 }]), { va: 'cam', a: [.75, .5], d: 2.8, retard: 2.2 }, { dit: 'n4', a: false, pause: .5 }, { plan: ['cam', 'q3'], type: 'moyen' }, { son: son('tampon'), v: .4 }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { ...musee, persos: { brumeux: brumeux([.75, -.2]), noe: eleve('noe', [-.35, .15], joie), don: O('portrait', [0, 0], { sur: 'noe', main: 'D', prise: .2, fond: '#fff0b8', cadre: '#f2b93b' }, .62), lina: eleve('lina', [-1.6, -.1], joie) }, // 6. Je dis oui
      script: [
        { regarde: 'noe', vers: 'brumeux' }, { regarde: 'brumeux', vers: 'noe' }, { geste: 'noe', nom: 'S_Tend', d: 2.6 }, { plan: ['noe', 'brumeux'], type: 'taille', avance: .1 }, { dit: 'o5', a: 'brumeux', geste: 'S_Tend', pause: .3 }, { taille: 'brumeux', a: 1.08, d: .4 }, { fx: 'coeur', sur: 'brumeux', y: .8, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { attend: 1.2 }, { regarde: 'lina', vers: 10 }, { plan: ['lina'], type: 'taille' }, { dit: 'l3', a: false, geste: 'LeverLaMain', pause: .3 },
      ] },
    { ...musee, ton: 'soir', persos: { p1: P([-.05, -.35], { qui: 'brumeux', fond: '#cfe0ff', cadre: '#f2b93b' }, 1.15), brumeux: brumeux([.95, -.1]), lina: eleve('lina', [-.75, .1], joie), noe: eleve('noe', [-1.4, -.05], joie) }, // 7. Un peu flou
      script: [
        { regarde: 'brumeux', vers: 'p1' }, { regarde: 'lina', vers: 'brumeux' }, { regarde: 'noe', vers: 'brumeux' }, { plan: ['p1'], type: 'moyen', avance: .12 }, { attend: 1.2 }, { plan: ['lina', 'p1', 'brumeux'], type: 'taille' }, { dit: 'g3', a: false, pause: .5 }, { geste: 'lina', nom: 'Rire' }, { attend: .8 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'p1', y: 1, R: 3, o: .5 }, { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: 8 }, { regarde: 'brumeux', vers: 0 }, { plan: ['noe', 'lina', 'p1', 'brumeux'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Coeur' }, { titre: 'À dimanche !', petit: 'Épisode 11 : l\'écran sans fond', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
