// Miamonde, saison 1, épisode 7 : Le brocoli qui se prenait pour une forêt (on mange aussi les fleurs ; brocolis poêlés à l’ail).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('foret-printemps', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "Le brocoli qui se prenait pour une forêt", voix: REPLIQUES + '/m01e07', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Broco: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { f: ob('foret87', [-.15, .25], .62, { n: 9 }), pan: ob('pancarte87', [.3, .85], .5), noe: eleve('noe', [-2.3, .1]), hot: prof('brocoli', [1.0, .1]) }, // 1. Défense de manger la forêt
      script: [
        { titre: "Le brocoli qui se prenait pour une forêt", petit: 'Miamonde · Saison 1 · Épisode 7', d: 3.6 }, { regarde: 'hot', vers: 0 }, { geste: 'hot', nom: 'Repos_Mains_Hanches', d: 12 }, { plan: [[-1.2, 0, 1.6], [1.2, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { dit: 'n1', a: false, pause: .3 }, { va: 'noe', a: [-1.15, -.1], d: 1.6 }, { attend: 1.7 }, { regarde: 'noe', vers: 'hot' }, { plan: ['hot'], type: 'taille' }, { dit: 'r1', a: false, geste: 'Non_Doigt', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'SeGratterLaTete', pause: .3 },
      ] },
    { ...lieu, persos: { f: ob('foret87', [0, .3], .6, { n: 7 }), noe: eleve('noe', [-1.0, .05]), hot: prof('brocoli', [1.0, .05]), lp: ob('loupe22', [.12, .75, .15], .42, { borne: 40, tetu: true }) }, // 2. De tout près
      script: [
        { regarde: ['noe', 'hot'], vers: 'f' }, { plan: [[-1.05, 0, 1.4], [1.05, 0, 1.4]], type: 'moyen', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { plan: [[-.6, .3, .85], [.6, .3, .85]], type: 'moyen', avance: .12 }, { mot: 'Des fleurs fermées', sur: 'f', d: 2.4, retard: 2.4, fond: '#d8f5b0' }, { dit: 'r2', a: 'noe', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'surpris' }, { dit: 'o2', a: false, geste: 'S_Parle1', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { humeur: 'hot', est: 'triste' }, { dit: 'r3', a: false, geste: 'S_Parle1', pause: .4 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.95, .05]), hot: prof('brocoli', [.95, .05]), f: ob('foret87', [0, .4], .45, { n: 5 }), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse
      script: [
        { va: 'fad', a: [0, -.35, 1.2], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: 1.2 }, { humeur: ['noe', 'hot'], est: 'triste' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { attend: 1.2 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), f: ob('foret87', [0, .48, .535], .25, { n: 5, plat: true }) }, // 4. La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: ['pot', 'noe'], type: 'taille' }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .3 }, { regarde: ['pot', 'noe'], vers: 0 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Brocoli', 'Ail', 'Huile', 'Piment doux'] }, ...[0.4, 1.4, 2.5, 3.6].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .5 }, { finPanneau: true },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('brocoli', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('foret87', [.35, .47, .535], .24, { n: 5, plat: true }) }, // 5. La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { attend: .2 },
      ] },
    { ...lieu, persos: { ...Object.fromEntries([[-.95,.5],[-.3,.75],[.4,.7],[1,.45],[-1.3,-.1],[1.35,-.1],[-.75,-.6],[.8,-.6]].map(([x, z], i) => ['f' + i, ob('foret87', [x, z], .2, { n: 7 + i % 3 })])), noe: eleve('noe', [0, -.1], joie) }, // 6. Le géant
      script: [
        { regarde: 'noe', vers: 0 }, { taille: 'noe', a: 1.5, d: 1.6 }, { son: son('or'), v: .4, retard: .3 }, { plan: [[-.8, 0, 1.95], [.8, 0, 1.95]], type: 'large', avance: .1 }, { dit: 'n3', a: false, pause: .2 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .6 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.6, 0]), hot: prof('brocoli', [.6, 0], joie) }, // 7. On a le droit
      script: [
        { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { plan: ['noe'], type: 'taille' }, { dit: 'o4', a: 'hot', geste: 'Timide', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r4', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[-.8, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { regarde: ['noe', 'hot'], vers: 0 }, { dit: 's1', a: false, pause: .4 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('brocoli', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : les petits arbres à l’ail, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
