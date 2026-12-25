// Saison 3, épisode 14 : La prise qui chuchotait (leçon 286 : le danger des prises). Personne ne touche jamais la prise, à l'image non plus.
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const salon = { decor: decor('terrier', .57) }, nuit = { ton: 'nuit', decor: decor('terrier', .57, { teinte: '#c8caff' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e14', place, o), bru = (p, h = .95, o = {}) => ({ ...chose('grand-brumeux', h, p), borne: 45, dodo: 1.2, tetu: false, flotte: .05, ...o })
export default {
  titre: 'La prise qui chuchotait', voix: REPLIQUES + '/s03e14', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Grand Brumeux': 'bru', Bruno: 'ours', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { mur: O('mur', [0, -.8], { x: .6 }), noe: eleve('noe', [-2.6, .2]), bru: bru([3.6, -1.5]) }, // 1. Un petit visage au mur
      script: [
        { titre: 'La prise qui chuchotait', petit: 'L\'école de Riko · Saison 3 · Épisode 14', d: 4 }, { plan: [[.6, -.8, 1]], type: 'moyen', avance: .15 }, { attend: 3.4 }, { va: 'noe', a: [-.75, .2], d: 2.2, retard: 1 }, { plan: ['noe', [.6, -.8, 1]], type: 'taille', suit: true, retard: 2.4 }, { dit: 'n1', a: false, pause: .3 }, { va: 'bru', a: [1.75, -.3], d: 5 }, { son: effet('vent'), v: .3 }, { fx: 'poussiere', sur: 'bru', R: 1, h: .8, n: 26, couleur: '#cbb8ff' }, { plan: ['noe', [.6, -.8, 1], 'bru'], type: 'taille', suit: true }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...nuit, persos: { mur: O('mur', [0, -.8], { x: .35 }), noe: eleve('noe', [-.7, .15]), bru: bru([1.45, -.25]) }, // 2. Non
      script: [
        { regarde: 'noe', vers: 60 }, { regarde: 'bru', vers: 'noe' }, { plan: ['bru', [.35, -.8, 1]], type: 'taille' }, { dit: 'b1', a: false, echo: true, pause: .5 }, { regarde: 'noe', vers: 5 }, { humeur: 'noe', est: 'peur' }, { plan: ['noe'], type: 'taille', avance: .1 }, { attend: 1.4 }, { plan: ['noe', [.35, -.8, 1], 'bru'], type: 'taille' }, { va: 'noe', a: [-1.35, .3], d: 1.6 }, { son: son('tampon'), v: .5, retard: 1.4 }, { dit: 'n5', a: false, pause: .3 }, { humeur: 'noe', est: 'content' }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Non', pause: .2 }, { regarde: 'noe', vers: 'bru' }, { dit: 'o1', a: false, geste: 'Fache', pause: .4 }, { regarde: 'bru', vers: 0 }, { plan: ['bru'], type: 'moyen' }, { mot: 'Oh.', sur: 'bru', d: 1.2 }, { attend: 1.3 },
      ] },
    { ...salon, persos: { mur: O('mur', [0, -.8], { x: -.2 }), noe: eleve('noe', [-1.0, .15]), lina: eleve('lina', [2.8, .1]) }, // 3. Les trois dangers
      script: [
        { va: 'lina', a: [.55, .1], d: 1.8 }, { plan: ['noe', [-.2, -.8, 1], 'lina'], type: 'taille', suit: true }, { attend: 1.8 }, { regarde: 'noe', vers: 5 }, { dit: 'o2', a: 'lina', geste: 'S_Parle2', pause: .4 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Non', pause: .4 }, { panneau: ['Prise', 'Eau', 'Fil abîmé'] }, { coche: 0, ok: false, retard: .8 }, { coche: 1, ok: false, retard: 5.6 }, { coche: 2, ok: false, retard: 10.6 }, { plan: ['noe', [-.2, -.8, 1], 'lina'], type: 'taille', dy: -.15 }, { dit: 'n3', a: false, pause: .3 }, { plan: ['noe', 'lina'], type: 'taille', dy: -.12 }, { geste: 'noe', nom: 'S_Ecoute' }, { dit: 'n4', a: false, pause: 1.2 }, { finPanneau: true },
      ] },
    { ...salon, persos: { mur: O('mur', [0, -.8], { x: 1.2, cache: 12 }), fil: O('fil', [-.35, .25], { repare: 8.2 }), lam: objet('lampe_s03e12', [.75, .1], { h: .7, borne: 30, tetu: false, etats: [[-1, 0], [8.6, 1]], joie: 8.6 }), noe: eleve('noe', [-1.6, .1]), ours: prof('ours', [3.2, .3]) }, // 4. On appelle un adulte
      script: [
        { regarde: 'noe', vers: 'fil' }, { plan: ['noe', 'fil', 'lam'], type: 'taille' }, { mot: 'Fil abîmé !', sur: 'fil', d: 1.6, fond: '#ffd3c4' }, { attend: 1 }, { va: 'ours', a: [1.55, .3], d: 1.4 }, { plan: ['noe', 'fil', 'lam', 'ours'], type: 'taille', suit: true }, { attend: 1.1 }, { regarde: 'ours', vers: 5 }, { dit: 'u1', a: 'noe', geste: 'PouceLeve', pause: .3 }, { son: son('construit'), v: .5 }, { plan: ['fil', 'lam'], type: 'moyen' }, { attend: 1.6 }, { regarde: 'ours', vers: 160 }, { plan: [[1.2, -.8, 1], 'ours'], type: 'taille' }, { va: 'ours', a: [2.05, .2], d: .8 }, { son: son('tampon'), v: .6, retard: 1.8 }, { fx: 'coeur', sur: [1.2, -.6, .7], y: .3, d: 1.5, retard: 2 }, { dit: 'n6', a: false, pause: .5 },
      ] },
    { ...nuit, persos: { mur: O('mur', [0, -1.1], { x: 1.6, cache: -1 }), bru: bru([.55, -.1]), noe: eleve('noe', [-.55, -.1]), lina: eleve('lina', [-1.35, .2]) }, // 5. Cache-cache dans le brouillard
      script: [
        { regarde: 'bru', vers: 20 }, { plan: ['bru'], type: 'moyen' }, { dit: 'b2', a: false, echo: true, pause: .5 }, { regarde: 'lina', vers: 'bru' }, { regarde: 'noe', vers: 'bru' }, { plan: ['lina', 'noe', 'bru'], type: 'taille' }, { regarde: 'noe', vers: 'bru', retard: .1 }, { dit: 'l2', a: 'bru', geste: 'S_Tend', pause: .3 }, { humeur: ['lina', 'noe'], est: 'joie' }, { fx: 'coeur', sur: 'bru', y: .9, d: 1.6 }, { son: son('etoile-2'), v: .5 }, { regarde: 'bru', vers: 0 }, { dit: 'l3', a: false, geste: 'Chut', pause: .1 }, { va: 'lina', a: [-3, -.3], d: 1.6 }, { va: 'bru', a: [1.6, .1], d: 1.4 }, { fx: 'poussiere', sur: 'bru', R: 1.6, h: 1.2, n: 60, couleur: '#cbb8ff' }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o4', a: false, geste: 'Compter', pause: .2 }, { regarde: 'noe', vers: 'bru' }, { plan: ['noe', 'bru'], type: 'taille' }, { mot: 'Hi hi…', sur: 'bru', d: 1.8 }, { fx: 'lucioles' }, { attend: 1.4 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'noe', vers: 0 }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 15 : le mode d\'emploi du géant', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
