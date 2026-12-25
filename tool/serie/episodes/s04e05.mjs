// Saison 4, épisode 5 : Les trois témoins (leçon 9 : on vérifie une information auprès d'au moins trois sources).
import { decor, eleve, prof, carte, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ville = { decor: decor('ville', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e05', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o })
const chien = (place, o = {}) => bete('saint-bernard', .66, place, { teinte: '#2f7bff', ...joie, ...o }), canard = (place, o = {}) => carte('savoirnager', .85, place, o), micro = () => O('micro', [0, 0], { sur: 'colvert', main: 'D', prise: .06, penche: .15 }, .72), rocky = (place, o = {}) => prof('raton', place, o)
const Y = .745   // le dessus du pont
export default {
  titre: 'Les trois témoins', voix: REPLIQUES + '/s04e05', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Colvert: 'colvert', 'Noé': 'noe', Lina: 'lina', Rocky: 'rocky', 'Écho': 'echo', Aubergina: 'aubergina', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: { pont: O('pont', [0, -.7]), azur: chien([-1.6, -.7, .52]), noe: eleve('noe', [-1.45, .5]) }, // 1. Un chien bleu
      script: [
        { titre: 'Les trois témoins', petit: 'L\'école de Riko · Saison 4 · Épisode 5', d: 4 }, { plan: ['pont'], type: 'moyen', avance: .2 }, { attend: 2.6 }, { va: 'azur', a: [0, -.7, Y], d: 1.7 }, { va: 'azur', a: [1.6, -.7, .52], d: 1.7 }, { son: effet('chien'), v: .4 }, { regarde: 'noe', vers: 'azur' }, { humeur: 'noe', est: 'surpris' }, { attend: .8 }, { dit: 'n1', a: false, avec: true }, { attend: 2.7 }, { regarde: 'noe', vers: 10 }, { plan: ['noe'], type: 'taille' }, { geste: 'noe', nom: 'Surpris' }, { mot: 'Bleu ?!', sur: 'noe', d: 1.6, fond: '#cfe0ff' }, { attend: 1.7 },
      ] },
    { ...ville, persos: { colvert: canard([-.1, .2]), micro: micro(), pig: bete('pigeon', .4, [.75, .35]) }, // 2. La rumeur grandit
      script: [
        { plan: ['colvert'], type: 'taille', avance: .1 }, { son: son('jeu-ouvre'), v: .5 }, { mot: 'FLASH !', sur: 'colvert', d: 1, fond: '#ff6b57', encre: '#fff' }, { attend: .8 }, { dit: 'c1', a: false, geste: 'Parle_Fort', pause: .3 }, { regarde: 'pig', vers: 'colvert' }, { plan: ['colvert', 'pig'], type: 'taille' }, { mot: 'psst… énorme !', sur: 'pig', d: 1.4 }, { regarde: 'colvert', vers: 'pig' }, { geste: 'pig', nom: 'Parle_Secret' }, { attend: 1.4 }, { regarde: 'colvert', vers: 0 }, { plan: ['colvert'], type: 'moyen', avance: .1 }, { dit: 'c2', a: false, geste: 'Parle_Explique', pause: .2 }, { plan: ['colvert', 'pig'], type: 'taille', angle: 10, tourne: -12 }, { dit: 'n2', a: false, pause: .2 }, { mot: 'psst… tombé !', sur: 'pig', d: 1.3 }, { geste: 'pig', nom: 'Parle_Secret' }, { attend: 1.3 }, { regarde: 'colvert', vers: 0 }, { plan: ['colvert'], type: 'taille', avance: .12 }, { dit: 'c3', a: false, geste: 'Peur', pause: .4 },
      ] },
    { ...ville, persos: { noe: eleve('noe', [-.45, .1]), lina: eleve('lina', [-1.9, .15]), colvert: canard([.55, .05]), micro: micro() }, // 3. Tu l'as vu, toi ?
      script: [
        { regarde: 'noe', vers: 8 }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'gros' }, { dit: 'o1', a: false, geste: 'Surpris', pause: .1 }, { humeur: 'noe', est: 'peur' }, { dit: 'o2', a: false, pause: .2 }, { va: 'lina', a: [-1.15, .15], d: 1.2 }, { plan: ['lina', 'noe', 'colvert'], type: 'taille', suit: true }, { attend: 1.2 }, { regarde: 'lina', vers: 'colvert' }, { regarde: 'noe', vers: 'colvert' }, { dit: 'l1', a: 'colvert', geste: 'S_Parle1', pause: .3 }, { regarde: 'colvert', vers: 0 }, { geste: 'colvert', nom: 'Confus' }, { plan: ['colvert'], type: 'taille' }, { mot: 'Euh…', sur: 'colvert', d: 1.5 }, { attend: 1.6 },
      ] },
    { ...ville, persos: { lina: eleve('lina', [-.35, .1]), loupe: O('loupe', [0, 0], { sur: 'lina', main: 'D', prise: .1 }), noe: eleve('noe', [.45, -.05]) }, // 4. Trois sources
      script: [
        { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: 'lina' }, { geste: 'lina', nom: 'S_Parle1', d: 3.2 }, { plan: ['lina', 'noe'], type: 'taille', avance: .1 }, { dit: 'n3', a: false, pause: .2 }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'noe'], type: 'moyen' }, { panneau: ['Un livre', 'Quelqu\'un', 'Un site'] }, { dit: 'l2', a: false, geste: 'S_Parle3', pause: .4 }, { finPanneau: true },
      ] },
    { ...ville, persos: { lina: eleve('lina', [-.3, .1]), livre: { ...objet('livre_s04e03', [0, 0], { sur: 'lina', main: 'D', prise: .12, titre: 'LE PONT', dessin: 'pont' }), taille: .72 }, noe: eleve('noe', [.5, -.05]) }, // 5. Le livre
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 'livre' }, { geste: 'lina', nom: 'S_Ecoute', d: 8 }, { son: son('papier'), v: .6 }, { panneau: ['Le livre', 'Le gardien', 'Le site'] }, { plan: ['lina', 'noe'], type: 'taille', avance: .1 }, { dit: 'l3', a: false, pause: .1 }, { coche: 0 }, { son: son('etoile-1'), v: .5 }, { attend: 1 },
      ] },
    { ...ville, persos: { rocky: rocky([.3, .05]), lina: eleve('lina', [-.55, .1]) }, // 6. Quelqu'un qui sait
      script: [
        { regarde: 'lina', vers: 'rocky' }, { panneau: ['Le livre', 'Le gardien', 'Le site'] }, { coche: 0 }, { plan: ['lina', 'rocky'], type: 'taille' }, { attend: .5 }, { regarde: 'rocky', vers: -12 }, { dit: 'r1', a: false, geste: 'Fort', pause: .1 }, { coche: 1 }, { son: son('etoile-2'), v: .5 }, { attend: 1 },
      ] },
    { ...ville, persos: { echo: echo([.2, .05]), noe: eleve('noe', [-.6, .1]) }, // 7. Un site sérieux
      script: [
        { regarde: 'noe', vers: 'echo' }, { regarde: 'echo', vers: 0 }, { panneau: ['Le livre', 'Le gardien', 'Le site'] }, { coche: 0 }, { coche: 1 }, { humeur: 'echo', est: '=MAIRIE' }, { plan: ['echo'], type: 'moyen', avance: .12 }, { dit: 'e1', a: false, pause: .1 }, { coche: 2 }, { humeur: 'echo', est: 'joie' }, { son: son('etoile-3'), v: .5 }, { plan: ['noe', 'echo'], type: 'taille' }, { humeur: 'noe', est: 'joie' }, { dit: 'n4', a: false, pause: .3 },
      ] },
    { ...ville, persos: { pont: O('pont', [.35, -.8]), noe: eleve('noe', [-3, .45], joie), lina: eleve('lina', [-3.5, .25], joie), colvert: canard([-4, .5]), micro: micro() }, // 8. Il est debout
      script: [
        { va: 'lina', a: [-1.35, .3], d: 2.5 }, { va: 'noe', a: [-.8, .5], d: 2.5 }, { va: 'colvert', a: [-1.95, .5], d: 2.6 }, { plan: ['colvert', 'lina', 'noe'], type: 'taille', suit: true }, { dit: 'l4', a: false, pause: .9 }, { regarde: 'lina', vers: 'pont' }, { regarde: 'noe', vers: 'pont' }, { regarde: 'colvert', vers: 'pont' }, { plan: ['pont', 'noe'], type: 'moyen', avance: .15 }, { dit: 'n5', a: false, pause: .5 }, { regarde: 'colvert', vers: 10 }, { plan: ['colvert'], type: 'taille' }, { dit: 'c4', a: false, geste: 'Parle_Explique', pause: .4 },
      ] },
    { ...ville, ton: 'soir', persos: { pot: O('pot', [1.05, .1], { renverse: 1 }), traces: O('traces', [-.2, .45], { n: 6 }, 1.7), azur: chien([-1.9, .3]), aubergina: prof('aubergine', [2.6, -.05]), noe: eleve('noe', [-.45, -.4], joie), lina: eleve('lina', [-1.15, -.35], joie) }, // 9. Azur
      script: [
        { regarde: 'noe', vers: 'pot' }, { regarde: 'lina', vers: 'pot' }, { plan: ['traces', 'pot'], type: 'moyen', zoom: .72, haut: .4, avance: .15 }, { dit: 'n6', a: false, avec: true }, { attend: 2.3 }, { va: 'azur', a: [.1, .35], d: 2 }, { va: 'aubergina', a: [1.2, -.15], d: 1.8 }, { plan: ['lina', 'noe', 'azur', 'aubergina'], type: 'taille', suit: true }, { attend: 1.9 }, { regarde: 'noe', vers: 'azur' }, { regarde: 'lina', vers: 'azur' }, { dit: 'a1', a: 'azur', geste: 'LeverLesBras', pause: .2 }, { regarde: 'azur', vers: 0 }, { son: effet('chien'), v: .5 }, { plan: ['azur'], type: 'moyen' }, { geste: 'azur', nom: 'Danse_Twist' }, { attend: 1.5 }, { regarde: 'noe', vers: 8 }, { plan: ['lina', 'noe', 'azur'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Hourra', pause: .3 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'noe', y: 1.1, R: 3.4, o: .45 }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'noe', 'azur', 'aubergina'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'PouceLeve' }, { titre: 'À dimanche !', petit: 'Épisode 6 : le coffre des petits secrets', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
