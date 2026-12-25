// Saison 3, épisode 23 : Les bouteilles déguisées (leçon 373 : les produits dangereux). Personne ne touche ni ne goûte le bidon : seule Cannelle, l'adulte, le range.
import { bruit, decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const cuisine = { decor: decor('terrier', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e23', place, o), bid = (p, o = {}) => O('bidon', p, { tetu: false, borne: 30, ...o }), bou = (p, o = {}) => ({ ...chose('vilain-chataigne', .72, p), borne: 45, dodo: 1.4, tetu: false, ...o })
export default {
  titre: 'Les bouteilles déguisées', voix: REPLIQUES + '/s03e23', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Bidon: 'bid', 'Le Boudeur': 'bou', Cannelle: 'can', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...cuisine, fondu: .6, debut: .8, persos: { ev: O('evier', [0, -.4]), bid: bid([0, -.3, .055]) }, // 1. Très mal imité
      script: [
        { titre: 'Les bouteilles déguisées', petit: 'L\'école de Riko · Saison 3 · Épisode 23', d: 4 }, { plan: ['ev'], type: 'large', avance: .15 }, { attend: 3.4 }, { regarde: 'bid', vers: 0 }, { plan: ['bid'], type: 'large', avance: .08 }, { dit: 'n1', a: false, pause: .3 }, { dit: 'b1', a: false, pause: .5 },
      ] },
    { ...cuisine, persos: { ev: O('evier', [.75, -.4]), bid: bid([.65, -.3, .055]), bou: bou([-2.6, .95]), noe: eleve('noe', [-3.6, .75]) }, // 2. Le Boudeur a soif
      script: [
        { va: 'bou', a: [-.2, .95], d: 3 }, { plan: [[-1, 0, 1.4], [1.4, 0, 1.4]], type: 'taille' }, { dit: 'n2', a: false, pause: .2 }, { regarde: 'bou', vers: 0 }, { plan: ['bou'], type: 'moyen' }, { dit: 'g1', a: false, pause: .3 }, { regarde: 'bou', vers: 'bid' }, { va: 'noe', a: [-1.0, .75], d: 1.3 }, { plan: ['noe', 'bou', 'bid'], type: 'taille', suit: true }, { attend: 1.3 }, { dit: 'o2', a: false, geste: 'Stop', pause: .3 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Reflechir', pause: .4 },
      ] },
    { ...cuisine, persos: { bid: bid([.75, .1], { demasque: 2.6 }), bou: bou([-.1, .3]), lina: eleve('lina', [-.85, .2]) }, // 3. Démasqué
      script: [
        { regarde: 'lina', vers: 'bid' }, { regarde: 'bou', vers: 'bid' }, { regarde: 'bid', vers: 0 }, { plan: ['lina', 'bou', 'bid'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Non', pause: .3 }, { plan: ['bid'], type: 'moyen', avance: .06 }, { son: son('papier'), v: .6, retard: .8 }, { attend: 2.4 }, { fx: 'halo', sur: 'bid', y: .2, R: 1.8, d: 3 }, { dit: 'n4', a: false, pause: .4 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Non', pause: .3 }, { plan: ['bid'], type: 'moyen' }, { dit: 'b2', a: false, pause: .5 },
      ] },
    { ...cuisine, persos: { pla: O('placard', [.65, -.4], { ferme: 7.4 }), bid: bid([.65, -.35, 1.575], { demasque: -1, joie: 0, h: .66 }), can: prof('ecureuil', [-.35, .15]), lina: eleve('lina', [-1.05, .25]) }, // 4. Tout en haut, à clé
      script: [
        { regarde: 'can', vers: 5 }, { regarde: 'lina', vers: 'can' }, { plan: ['lina', 'can'], type: 'taille' }, { dit: 'k1', a: 'lina', geste: 'PouceLeve', pause: .4 }, { regarde: 'can', vers: 150 }, { plan: ['lina', 'can', [.8, 0, 2.4]], type: 'taille' }, { son: effet('porte'), v: .5, retard: 3.4 }, { son: son('carte'), v: .5, retard: 4.2 }, { mot: 'Clic, à clé !', sur: 'can', d: 1.8, fond: '#cdeccf', retard: 4.2 }, { dit: 'n5', a: false, pause: .8 }, { plan: [[.65, -.35, 2.4]], type: 'large' }, { panneau: ['Ne pas toucher', 'Ne pas goûter', 'Prévenir'] }, { coche: 0, ok: true, retard: .8 }, { coche: 1, ok: true, retard: 2 }, { coche: 2, ok: true, retard: 3.2 }, { dit: 'n3', a: false, pause: .5 }, { finPanneau: true },
      ] },
    { ...cuisine, ton: 'soir', persos: { tab: objet('souche5', [.1, .3], { h: .36 }), ver: objet('verre14', [.1, .3, .36], { h: .32 }), bou: bou([.85, .3]), noe: eleve('noe', [-.6, .15], joie), lina: eleve('lina', [-1.2, 0], joie) }, // 5. Un grand verre d'eau
      script: [
        { regarde: 'noe', vers: 5 }, { plan: ['noe', 'tab'], type: 'taille' }, { dit: 'o3', a: false, geste: 'JaiFaim', pause: .3 }, { regarde: 'noe', vers: 'bou' }, { regarde: 'bou', vers: 'ver' }, { plan: ['noe', 'tab', 'bou'], type: 'taille' }, { son: bruit('eau'), v: .3 }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'bou', vers: 0 }, { plan: ['tab', 'bou'], type: 'taille' }, { dit: 'g2', a: false, pause: .5 }, { fx: 'lucioles' }, { plan: ['lina', 'noe', 'tab', 'bou'], type: 'taille', avance: -.06 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 24 : la lampe gourmande', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
