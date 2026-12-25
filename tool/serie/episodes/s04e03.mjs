// Saison 4, épisode 3 : L'erreur de la dame de fer (leçon 6 : une IA peut se tromper avec beaucoup d'assurance ; on vérifie toujours).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ville = { decor: decor('ville', .57) }, mer = { decor: decor('mer', .6) }, joie = { humeur: 'joie' }, PI = Math.PI
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e03', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o })
const tour = (place, o = {}) => O('tour', place, { tetu: false, borne: 28, cadre: 1, ...o }), mouette = (place, o = {}) => bete('mouette', .3, place, { ...joie, ...o }), pas = (n, t0 = 0) => Array.from({ length: n }, (_, i) => ({ son: son('tampon'), v: .35, retard: t0 + i * .55 }))
const V = 1.45   // hauteur du visage de la tour, pour la caméra
export default {
  titre: 'L\'erreur de la dame de fer', voix: REPLIQUES + '/s04e03', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Écho': 'echo', 'Noé': 'noe', 'Dame de fer': 'tour', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: { echo: echo([0, .3]), noe: eleve('noe', [-2, .3]), tour: tour([1.25, -1.5]) }, // 1. Très vite, et très sûre
      script: [
        { titre: 'L\'erreur de la dame de fer', petit: 'L\'école de Riko · Saison 4 · Épisode 3', d: 4 }, { plan: ['echo', 'tour'], type: 'moyen', avance: .15 }, { attend: 3.4 }, { plan: ['echo'], type: 'moyen', avance: .1 }, { mot: 'Quatre !', sur: 'echo', d: .9, fond: '#ffe07a' }, { mot: 'Bleu !', sur: 'echo', d: .9, retard: 1, fond: '#cfefff' }, { mot: 'Mardi !', sur: 'echo', d: 1.1, retard: 2, fond: '#cdeccf' }, { humeur: 'echo', est: 'sur' }, { dit: 'n1', a: false, pause: .3 }, { humeur: 'echo', est: 'content' }, { va: 'noe', a: [-.8, .3], d: 1.6 }, { plan: ['noe', 'echo'], type: 'taille', suit: true }, { attend: 1.5 }, { regarde: 'noe', vers: 'echo' }, { regarde: 'echo', vers: 'noe' }, { dit: 'o1', a: 'echo', geste: 'S_Parle1', pause: .1 }, { humeur: 'echo', est: 'sur' }, { son: son('etoile-3'), v: .4 }, { plan: ['echo'], type: 'moyen', zoom: 1.02, angle: -10 }, { dit: 'e1', a: false, pause: .4 }, { regarde: 'tour', vers: 0 }, { mot: '!', sur: 'tour', d: 1 }, { plan: ['tour'], type: 'moyen' }, { attend: .9 }, { plan: [[1.25, -1.2, V]], type: 'moyen', zoom: .85, dy: .28, avance: .1 }, { dit: 't1', a: false, pause: .4 },
      ] },
    { ...ville, persos: { tour: tour([.7, -.5], { sac: 1, borne: 55 }), pig: bete('pigeon', .3, [1.5, .5]) }, // 2. Elle part
      script: [
        { regarde: 'pig', vers: 'tour' }, { regarde: 'tour', vers: -40 }, { va: 'tour', a: [-2.6, -.4], d: 6, retard: .8 }, { plan: ['tour', 'pig'], type: 'moyen' }, ...pas(9, 1.1), { tremble: .015, d: 6 }, { fx: 'poussiere', sur: 'tour', R: 1.1, h: .25, n: 30, d: 7 }, { plan: ['tour'], type: 'moyen', suit: true, retard: 2.4 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...mer, persos: { eau: O('eau', [0, .1], { R: 1.35 }), tour: tour([0, -.05], { sac: 1 }), m1: mouette([.36, .12, .815]), m2: mouette([-.4, .1, .815]), m3: mouette([1.7, .5]) }, // 3. Les goélands sont ravis
      script: [
        { son: effet('vent'), v: .3 }, { plan: ['tour', 'eau'], type: 'large', avance: .25 }, { va: 'm3', a: [.9, .55], d: 1.6 }, { regarde: 'm3', vers: 'tour' }, { attend: 1.8 }, { regarde: 'tour', vers: 0 }, { plan: [[0, .2, V]], type: 'moyen', zoom: .95, dy: .28, avance: .1 }, { geste: 'm1', nom: 'Danse_Twist' }, { geste: 'm2', nom: 'Saut_De_Joie' }, { regarde: 'tour', vers: 25, retard: 1.6 }, { dit: 't2', a: false, pause: .5 }, { regarde: 'tour', vers: 0 }, { mot: 'Kriii !', sur: 'm1', d: 1.2 }, { mot: 'Kriii !', sur: 'm2', d: 1.2, retard: .5 }, { attend: 1.4 },
      ] },
    { ...ville, persos: { trous: O('trous', [0, 0]), pig: bete('pigeon', .34, [0, .02], { humeur: 'triste' }), noe: eleve('noe', [-2.3, -.1]), lina: eleve('lina', [-2.9, .1]) }, // 4. Quatre trous et un pigeon
      script: [
        { geste: 'pig', nom: 'Cherche' }, { plan: ['pig', 'trous'], type: 'large', haut: .22, avance: .15 }, { dit: 'n3', a: false, pause: .1 }, { regarde: 'pig', vers: 0 }, { geste: 'pig', nom: 'Triste' }, { va: 'noe', a: [-.85, -.2], d: 1.9 }, { va: 'lina', a: [-1.5, 0], d: 1.9 }, { plan: ['lina', 'noe', 'pig'], type: 'taille', suit: true }, { attend: 1.9 }, { humeur: ['noe', 'lina'], est: 'surpris' }, { regarde: 'noe', vers: 'pig' }, { regarde: 'lina', vers: 'pig' }, { attend: .5 }, { regarde: 'noe', vers: 12 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'o2', a: 'lina', geste: 'JeNeSaisPas', pause: .2 }, { regarde: 'lina', vers: 5 }, { humeur: 'lina', est: 'content' }, { dit: 'l1', a: false, geste: 'Attends', pause: .3 },
      ] },
    { ...ville, persos: { carte: O('carte', [.65, -.35], { humeur: 'marseille' }), lina: eleve('lina', [-.45, .05]), livre: O('livre', [0, 0], { sur: 'lina', main: 'D', prise: .1 }, .72), noe: eleve('noe', [-1.2, -.1]) }, // 5. On vérifie
      script: [
        { regarde: 'lina', vers: 15 }, { regarde: 'noe', vers: 'lina' }, { geste: 'lina', nom: 'S_Ecoute', d: 2.6 }, { plan: ['noe', 'lina', 'carte'], type: 'taille' }, { son: son('papier'), v: .6 }, { humeur: 'carte', est: 'paris' }, { son: son('etoile-2'), v: .4 }, { plan: ['carte'], type: 'moyen', zoom: .82, retard: 2.3 }, { humeur: 'livre', est: 'postale', retard: 4.1 }, { plan: ['lina'], type: 'taille', retard: 4.3 }, { dit: 'l2', a: false, pause: .3 },
      ] },
    { ...ville, persos: { echo: echo([.35, .05], { humeur: 'sur' }), lina: eleve('lina', [-.5, .1]), noe: eleve('noe', [-1.2, -.1]) }, // 6. Le même ton
      script: [
        { regarde: 'echo', vers: 0 }, { regarde: 'lina', vers: 'echo' }, { regarde: 'noe', vers: 'echo' }, { plan: ['lina', 'echo'], type: 'taille' }, { dit: 'n4', a: false, pause: .2 }, { humeur: 'echo', est: 'pense' }, { plan: ['echo'], type: 'moyen', avance: .15 }, { attend: .5 }, { humeur: 'echo', est: 'sur' }, { dit: 'e2', a: false, pause: .4 }, { humeur: 'echo', est: 'triste' }, { dit: 'e3', a: false, pause: .2 }, { regarde: 'lina', vers: 8 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l3', a: false, geste: 'S_Parle3', pause: .2 }, { plan: ['noe', 'lina', 'echo'], type: 'taille' }, { mot: 'Vérifier !', sur: 'lina', d: 1.6, fond: '#cdeccf' }, { son: son('tampon'), v: .5 }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...mer, persos: { eau: O('eau', [.75, -.35], { R: 1.35 }), tour: tour([.75, -.5], { sac: 1 }), m1: mouette([1.11, -.33, .815]), m2: mouette([.35, -.35, .815]), noe: eleve('noe', [-2.4, .5], joie), lina: eleve('lina', [-2.9, .2]) }, // 7. La Seine a bien grandi
      script: [
        { va: 'noe', a: [-.25, .6], d: 2.2 }, { va: 'lina', a: [-1, .3], d: 2.2 }, { plan: ['lina', 'noe', 'tour'], type: 'moyen', suit: true }, { attend: 2 }, { regarde: 'noe', vers: 10 }, { dit: 'o4', a: false, geste: 'Hourra', pause: .2 }, { regarde: 'lina', vers: 'tour' }, { geste: 'lina', nom: 'MontrerEnHaut' }, { mot: 'C\'est à Paris !', sur: 'lina', d: 1.9 }, { attend: 1.9 }, { regarde: 'tour', vers: -8 }, { plan: [[.75, -.3, V]], type: 'moyen', zoom: .95, dy: .28, avance: .1 }, { dit: 't3', a: false, pause: .4 }, { regarde: 'tour', vers: 50 }, { va: 'tour', a: [4, -.5], d: 5 }, { va: 'm1', a: [4.36, -.33, .815], d: 5 }, { va: 'm2', a: [.2, 1, .2], d: 1.4 }, ...pas(5, .4), { geste: 'lina', nom: 'Saluer' }, { geste: 'noe', nom: 'Saluer' }, { plan: ['lina', 'noe', 'tour'], type: 'moyen', suit: true, zoom: .9 }, { attend: 2.8 },
      ] },
    { ...ville, ton: 'nuit', decor: decor('ville', .57, { teinte: '#7f86c4' }), persos: { tour: tour([.35, -.6], { joie: 0, humeur: 'brille' }), m1: mouette([.71, -.43, .815]), pig: bete('pigeon', .34, [-.02, -.38, .815], joie), noe: eleve('noe', [-1.15, .35], joie), lina: eleve('lina', [-1.8, .15], joie) }, // 8. Bonsoir, Paris
      script: [
        { regarde: 'tour', vers: 0 }, { regarde: 'pig', vers: 'm1' }, { regarde: 'm1', vers: 'pig' }, { fx: 'lucioles', n: 30 }, { plan: ['noe', 'tour'], type: 'large', avance: .2 }, { dit: 'n6', a: false, pause: .3 }, { geste: 'm1', nom: 'Coucou' }, { plan: [[.35, -.3, V]], type: 'moyen', zoom: .95, dy: .28, avance: .1 }, { dit: 't4', a: false, pause: .5 }, { fx: 'halo', sur: 'tour', y: 1.6, R: 4, o: .5 }, { regarde: 'noe', vers: 10 }, { regarde: 'lina', vers: 10 }, { plan: ['lina', 'noe', 'tour'], type: 'moyen', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 4 : la question en trois morceaux', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
