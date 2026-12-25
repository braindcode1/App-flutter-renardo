// Saison 3, épisode 5 : Le caillou de cent kilos (leçon 287 : le levier).
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const route = { decor: decor('montagne', .6) }, mer = { decor: decor('mer', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s03e05', place, o), ...t != null ? { taille: t } : {} }), roc = (place, o = {}) => ({ ...chose('vilain-caillou', 1.02, place), borne: 40, dodo: 1, tetu: false, ...o })
const secousse = (n, t0 = 0) => Array.from({ length: n }, (_, i) => ({ son: son('tampon'), v: .3, retard: t0 + i * .7 }))
export default {
  titre: 'Le caillou de cent kilos', voix: REPLIQUES + '/s03e05', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Caillou: 'roc', Riko: 'riko', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...route, fondu: .6, debut: .8, persos: { roc: roc([0, 0]), lina: eleve('lina', [-3, .1]), noe: eleve('noe', [-3.6, .3]) }, // 1. Un rocher sur la route
      script: [
        { titre: 'Le caillou de cent kilos', petit: 'L\'école de Riko · Saison 3 · Épisode 5', d: 4 }, { plan: ['roc'], type: 'large', avance: .25 }, { son: effet('vent'), v: .25 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'lina', a: [-1, .15], d: 2.4 }, { va: 'noe', a: [-1.65, .3], d: 2.4 }, { plan: ['noe', 'lina', 'roc'], type: 'taille', suit: true }, { attend: 2.3 }, { regarde: 'roc', vers: 0 }, { regarde: 'lina', vers: 'roc' }, { regarde: 'noe', vers: 'roc' }, { plan: ['roc'], type: 'moyen', zoom: 1.15, avance: .1 }, { dit: 'c1', a: false, pause: .4 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille' }, { mot: 'L\'an mille ?', sur: 'lina', d: 1.5 }, { geste: 'noe', nom: 'JeNeSaisPas' }, { attend: 1.6 },
      ] },
    { ...route, persos: { roc: roc([.35, 0]), noe: eleve('noe', [-.42, .15]), lina: eleve('lina', [-1.05, -.05]) }, // 2. On pousse
      script: [
        { regarde: 'noe', vers: 'roc' }, { regarde: 'lina', vers: 'roc' }, { geste: 'noe', nom: 'S_Tend' }, { geste: 'lina', nom: 'S_Tend' }, { plan: ['lina', 'noe', 'roc'], type: 'taille' }, { fx: 'poussiere', sur: 'noe', R: .5, h: .3, n: 20, d: 2.4 }, ...secousse(3, .2), { mot: 'Hiiiisse !', sur: 'noe', d: 1.6, fond: '#ffe07a', retard: .2 }, { attend: 2 }, { regarde: 'roc', vers: 0 }, { plan: ['roc'], type: 'moyen', zoom: 1.2 }, { dit: 'c2', a: false, pause: .3 }, { va: 'noe', a: [-.6, .5], d: 1 }, { va: 'lina', a: [-1.4, .1], d: 1 }, { plan: ['noe', 'roc'], type: 'taille', suit: true }, { attend: 1.1 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Fort', pause: .4 },
      ] },
    { ...route, persos: { roc: roc([.95, -.1]), ...Object.fromEntries([['noe', -.05, .3], ['lina', -.6, .1], ['awa', -.35, -.45], ['hugo', -.95, -.35], ['mei', -1.2, .25], ['tom', -1.55, -.2], ['zoe', -1.85, .3], ['leo', -2.15, -.35], ['jade', -2.45, .15], ['adam', -2.75, -.3]].map(([n, x, z]) => [n, eleve(n, [x - 2.6, z])])) }, // 2 bis. À dix
      script: [
        ...[['noe', -.05, .3], ['lina', -.6, .1], ['awa', -.35, -.45], ['hugo', -.95, -.35], ['mei', -1.2, .25], ['tom', -1.55, -.2], ['zoe', -1.85, .3], ['leo', -2.15, -.35], ['jade', -2.45, .15], ['adam', -2.75, -.3]].flatMap(([n, x, z]) => [{ va: n, a: [x, z], d: 2 }, { geste: n, nom: 'S_Tend', retard: 2 }, { regarde: n, vers: 90 }]), { plan: ['adam', 'mei', 'noe', 'roc'], type: 'taille', suit: true, avance: .12 }, ...secousse(4, 2), { fx: 'poussiere', sur: 'noe', R: .8, h: .3, n: 26 }, { attend: .4 }, { dit: 'n2', a: false, pause: .1 }, { plan: ['roc'], type: 'moyen', zoom: 1.2 }, { mot: 'Aaaah…', sur: 'roc', d: 1.7 }, { attend: 1.7 },
      ] },
    { ...route, persos: { bal: O('levier', [.15, -.35], { bras: [.8, .8], haut: .32, berce: 1, sieges: 1 }), lina: eleve('lina', [-1.15, .1]), riko: prof('riko', [2.8, .05], joie) }, // 3. La balançoire
      script: [
        { plan: ['bal'], type: 'moyen', haut: .04 }, { son: effet('velo'), v: .2 }, { attend: 1.6 }, { regarde: 'lina', vers: 'bal' }, { plan: ['lina', 'bal'], type: 'taille' }, { mot: '!', sur: 'lina', d: 1.1, fond: '#ffe07a' }, { son: son('etoile-1'), v: .4 }, { attend: 1.1 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille', angle: -8, avance: .1 }, { va: 'riko', a: [1.75, .1], d: 2, retard: 1.5 }, { plan: ['lina', 'bal', 'riko'], type: 'taille', suit: true, retard: 3.1 }, { dit: 'l1', a: false, geste: 'Idee', pause: .3 }, { plan: ['riko', 'bal'], type: 'taille' }, { dit: 'r1', a: 'bal', geste: 'PresenterAGauche', pause: .5 },
      ] },
    { ...route, persos: { roc: roc([-1.05, 0]), lev: O('levier', [-.2, .12], { essai: [4.4, 7.4] }), lina: eleve('lina', [.42, -.2]), noe: eleve('noe', [2.6, -.35]) }, // 4. Trop près
      script: [
        { regarde: 'lina', vers: 'roc' }, { plan: ['roc', 'lev', 'lina'], type: 'taille' }, { mot: 'Point d\'appui', sur: 'lev', d: 2.6, fond: '#cfefff', retard: .8 }, { dit: 'n5', a: false, pause: .5 }, { geste: 'lina', nom: 'S_Tend' }, { ...{ mot: 'Rien.', sur: 'roc', d: 1.6 }, retard: 1.4 }, ...secousse(3, .4), { attend: 2.8 }, { regarde: 'roc', vers: 'lina' }, { va: 'noe', a: [1.85, -.3], d: 1.2 }, { plan: ['lina', 'noe'], type: 'taille', suit: true }, { regarde: 'lina', vers: 'noe' }, { attend: 1 }, { dit: 'o2', a: 'lina', geste: 'Attends', pause: .1 }, { mot: 'Plus loin !', sur: 'noe', d: 1.6, fond: '#cdeccf' }, { geste: 'noe', nom: 'S_Tend' }, { attend: 1.5 },
      ] },
    { ...route, persos: { roc: roc([-1.05, 0]), lev: O('levier', [-.2, .12], { pousse: [8.2, 2.6], fin: .1 }), lina: eleve('lina', [.42, -.2]), noe: eleve('noe', [1.95, -.35]) }, // 5. Plus loin, plus léger
      script: [
        { regarde: 'lina', vers: 'roc' }, { regarde: 'noe', vers: 'roc' }, { plan: ['roc', 'lev', 'lina', 'noe'], type: 'taille', suit: true }, { va: 'lina', a: [.8, -.2], d: 1, retard: 1.2 }, { va: 'lina', a: [1.2, -.2], d: 1, retard: 4 }, { va: 'roc', a: [-1.05, 0, .14], d: 2.2, retard: 8.4 }, { geste: 'lina', nom: 'S_Tend', retard: 6.2 }, { son: son('etoile-1'), v: .35, retard: 2.2 }, { son: son('etoile-2'), v: .35, retard: 5 }, { son: son('etoile-3'), v: .45, retard: 8.2 }, { dit: 'n3', a: false, pause: 0 }, { regarde: 'lina', vers: 5 }, { plan: ['lina', 'noe'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'l3', a: false, geste: 'MontrerEnBas', pause: .2 }, { regarde: 'roc', vers: 5 }, { plan: ['roc', 'lev'], type: 'taille', avance: .1 }, { fx: 'coeur', sur: 'roc', y: 1, d: 2 }, { dit: 'c3', a: false, pause: .5 },
      ] },
    { ...route, persos: { roc: roc([-.6, .1], { roule: true }), noe: eleve('noe', [-1.5, 0], joie), lina: eleve('lina', [-2.05, -.15], joie), riko: prof('riko', [-2.65, 0], joie) }, // 6. Il roule
      script: [
        { regarde: 'noe', vers: 'roc' }, { plan: ['lina', 'noe', 'roc'], type: 'taille' }, { va: 'roc', a: [3.6, .1], d: 3.6, retard: .5 }, { plan: ['roc'], type: 'large', suit: true, retard: .9 }, { fx: 'poussiere', sur: 'roc', R: .9, h: .3, n: 30, d: 4 }, { tremble: .012, d: 3.4 }, ...secousse(5, .6), { attend: 1.5 }, { dit: 'n4', a: false, pause: .2 }, { plan: ['riko', 'lina', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { mot: 'Normal.', sur: 'lina', d: 1.3 }, { attend: 1.3 }, { dit: 'o3', a: false, geste: 'Fort', pause: .2 }, { dit: 'r2', a: 'noe', geste: 'Applaudir', pause: .4 },
      ] },
    { ...mer, ton: 'soir', persos: { roc: roc([.1, 0]), lina: eleve('lina', [-3, .15], joie), noe: eleve('noe', [3, .1], joie) }, // 7. La mer
      script: [
        { regarde: 'roc', vers: 0 }, { son: effet('vent'), v: .3 }, { plan: ['roc'], type: 'large', avance: .2 }, { attend: 1.6 }, { plan: ['roc'], type: 'moyen', zoom: 1.1 }, { dit: 'c4', a: false, pause: .5 }, { va: 'lina', a: [-.85, .15], d: 1.8 }, { va: 'noe', a: [1.05, .1], d: 1.8 }, { plan: ['lina', 'roc', 'noe'], type: 'taille', suit: true }, { attend: 1.9 }, { regarde: 'lina', vers: 'roc' }, { regarde: 'noe', vers: 'roc' }, { dit: 'l4', a: 'roc', geste: 'Coeur', pause: .3 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'roc', y: .6, R: 3 }, { plan: ['lina', 'roc', 'noe'], type: 'large', avance: -.12 }, { dit: 's1', a: false, echo: true, pause: .6 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: -5 }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 6 : la charrette aux roues carrées', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
