// Saison 3, épisode 22 : La casserole au long nez (leçon 372 : la cuisine sans accident). Personne ne se brûle et rien ne tombe, à l'image non plus.
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const cuisine = { decor: decor('terrier', .57) }, joie = { humeur: 'joie' }, H = .54, feu = p => ({ four: objet('fourneau_s03e16', p, { feu: -1, droite: true }) })
const cas = (p, o = {}) => objet('casserole_s03e16', p, { tetu: false, borne: 25, eau: -1, ...o }), bru = (p, h = .85, o = {}) => ({ ...chose('grand-brumeux', h, p), borne: 45, dodo: 1.2, tetu: false, flotte: .05, ...o })
export default {
  titre: 'La casserole au long nez', voix: REPLIQUES + '/s03e22', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Casserole: 'cas', 'Grand Brumeux': 'bru', Cannelle: 'can', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...cuisine, fondu: .6, debut: .8, persos: { ...feu([-.2, 0]), cas: cas([-.02, 0, H]) }, // 1. Son plus beau profil
      script: [
        { titre: 'La casserole au long nez', petit: 'L\'école de Riko · Saison 3 · Épisode 22', d: 4 }, { plan: ['four', 'cas'], type: 'moyen', avance: .1 }, { attend: 3.4 }, { mot: 'Elle dépasse !', sur: 'cas', d: 2.2, fond: '#ffd3c4', retard: 1.6 }, { dit: 'n1', a: false, pause: .3 }, { regarde: 'cas', vers: 0 }, { plan: ['cas'], type: 'large' }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { ...cuisine, persos: { ...feu([-.35, 0]), cas: cas([-.17, 0, H]), tab: objet('souche5', [1.1, .1], { h: .34 }), bru: bru([2.7, .1], .8) }, // 2. Juste une goutte
      script: [
        { son: effet('vent'), v: .3 }, { va: 'bru', a: [1.75, .15], d: 1.8 }, { va: 'bru', a: [1.1, .1, .34], d: 1.4, retard: 3 }, { plan: ['four', 'cas', 'tab', [1.3, 0, 1.2]], type: 'taille' }, { dit: 'n2', a: false, pause: .4 }, { regarde: 'bru', vers: 'cas' }, { plan: ['cas', 'bru'], type: 'taille' }, { dit: 'b1', a: 'cas', pause: .4 }, { mot: 'Oh oh…', sur: 'cas', d: 1.2 }, { attend: 1.1 },
      ] },
    { ...cuisine, persos: { ...feu([.35, -.1]), cas: cas([.53, -.1, H], { queue: 9.6 }), tab: objet('souche5', [1.6, 0], { h: .34 }), bru: bru([1.6, 0, .34], .8), lina: eleve('lina', [-2.8, .3]), can: prof('ecureuil', [-3.4, .1]) }, // 3. Un geste du poignet
      script: [
        { va: 'lina', a: [-.6, .35], d: 1.3 }, { va: 'bru', a: [2.2, .2], d: 1, retard: 3.2 }, { plan: [[-.8, 0, 1.3], [1.7, 0, 1.3]], type: 'taille' }, { attend: 1.2 }, { regarde: 'lina', vers: 'bru' }, { dit: 'l1', a: false, geste: 'Stop', pause: .1 }, { va: 'can', a: [-.35, -.05], d: 1.8 }, { va: 'lina', a: [-1.15, .3], d: .9 }, { attend: 1.1 }, { regarde: 'can', vers: 'cas' }, { plan: ['can', 'cas', 'four'], type: 'taille' }, { geste: 'can', nom: 'S_Tend', retard: 1 }, { dit: 'k1', a: false, pause: .4 }, { son: son('carte'), v: .5, retard: -.6 }, { plan: ['cas', 'four'], type: 'moyen' }, { mot: 'Vers l\'intérieur', sur: 'cas', d: 3, fond: '#cdeccf' }, { dit: 'n3', a: false, pause: .4 }, { regarde: 'cas', vers: 0 }, { dit: 'c2', a: false, pause: .4 },
      ] },
    { ...cuisine, persos: { ...feu([.75, -.1]), cas: cas([.75, -.1, H], { queue: -1, joie: 0 }), can: prof('ecureuil', [.02, 0], joie), lina: eleve('lina', [-.95, .25]) }, // 4. Personne n'applaudit. Lina, si.
      script: [
        { regarde: 'can', vers: 0 }, { regarde: 'lina', vers: 'can' }, { plan: ['lina', 'can', 'four'], type: 'taille' }, { dit: 'n5', a: false, pause: .2 }, { regarde: 'lina', vers: 5 }, { humeur: 'lina', est: 'joie' }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Applaudir', pause: .3 }, { panneau: ['Le four', 'Le couteau', 'Le feu'] }, { plan: ['lina', 'can', 'four'], type: 'taille', dy: -.1 }, { mot: 'Avec un adulte', sur: 'can', d: 2.6, fond: '#ffe07a', retard: .5 }, { coche: 0, ok: true, retard: .4 }, { coche: 1, ok: true, retard: 1.1 }, { coche: 2, ok: true, retard: 1.8 }, { dit: 'n4', a: false, pause: .7 }, { finPanneau: true },
      ] },
    { ...cuisine, ton: 'soir', persos: { tab: objet('souche5', [.1, .35], { h: .42 }), bol: objet('bol_s03e22', [.1, .35, .42], { h: .2 }), bru: bru([.95, .15], .85), can: prof('ecureuil', [1.75, -.2], joie), noe: eleve('noe', [-.6, .15], joie), lina: eleve('lina', [-1.2, 0], joie) }, // 5. À table
      script: [
        { regarde: 'noe', vers: 5 }, { plan: ['noe', 'tab'], type: 'taille' }, { dit: 'o1', a: false, geste: 'PresenterADroite', pause: .4 }, { regarde: 'bru', vers: 0 }, { plan: ['bru', 'tab'], type: 'taille' }, { dit: 'b2', a: false, pause: .4 }, { fx: 'coeur', sur: 'bru', y: .9, d: 1.6 }, { regarde: 'noe', vers: 'bru' }, { plan: ['lina', 'noe', 'tab', 'bru', 'can'], type: 'taille' }, { dit: 'o2', a: false, pause: .4 }, { fx: 'lucioles' }, { dit: 'n6', a: false, pause: .4 }, { plan: ['lina', 'noe', 'tab', 'bru', 'can'], type: 'taille', avance: -.06 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 23 : les bouteilles déguisées', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
