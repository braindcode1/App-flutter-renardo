// Miamonde, saison 1, épisode 6 : Le petit pois qui comptait ses frères (le retour à l’unité ; petits pois étuvés à la menthe).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('potager', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "Le petit pois qui comptait ses frères", voix: REPLIQUES + '/m01e06', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Pisette: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { cos: ob('cosse86', [0, .65, .12], .33, { n: 7 }), noe: eleve('noe', [-2.2, -.1]), hot: prof('petitpois', [.95, -.15]) }, // 1. Sept
      script: [
        { titre: "Le petit pois qui comptait ses frères", petit: 'Miamonde · Saison 1 · Épisode 6', d: 3.6 }, { regarde: 'hot', vers: 'cos' }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { plan: [[-.75, .6, .75], [.75, .6, .75]], type: 'moyen', avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'Compte_Doigts', pause: .3 }, { plan: [[-1.1, 0, 1.4], [1.15, 0, 1.4]], type: 'large' }, { va: 'noe', a: [-.95, -.1], d: 1.9 }, { attend: 2 }, { regarde: 'noe', vers: 'cos' }, { attend: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Compter', pause: .4 },
      ] },
    { ...lieu, persos: { cos: ob('cosse86', [0, .65, .12], .33, { n: 7 }), noe: eleve('noe', [-.95, -.15]), hot: prof('petitpois', [.95, -.15]) }, // 2. Recompter
      script: [
        { regarde: ['noe', 'hot'], vers: 'cos' }, { plan: [[-1.05, 0, 1.35], [1.05, 0, 1.35]], type: 'moyen', avance: .18 }, ...[2, 4.6, 9.4].map(retard => ({ mot: '7', sur: 'cos', d: 1.1, retard, fond: '#d8f5b0' })), { geste: 'hot', nom: 'Compte_Doigts', d: 9 }, { dit: 'n2', a: false, pause: .6 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.85, .05]), hot: prof('petitpois', [.85, .05]), cos: ob('cosse86', [0, .5, .08], .36, { n: 7 }), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: 1.2 }, { humeur: ['noe', 'hot'], est: 'triste' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { attend: 1.4 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), mar: ob('plat86', [0, .48, .535], .32, { grande: true }) }, // 4. Pour dix
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { regarde: 'noe', vers: 'pot' }, { regarde: 'pot', vers: 'noe' }, { dit: 's1', a: false, pause: .2 }, { regarde: 'pot', vers: 0 }, { panneau: ['Pour 4 : 600 g', 'Pour 1 : 150 g', 'Pour 10 : 1 500 g'] }, { coche: 0, retard: .8 }, { coche: 1, retard: 3.6 }, { son: son('tampon'), v: .35, retard: .8 }, { son: son('tampon'), v: .35, retard: 3.6 }, { dit: 'p1', a: false, geste: 'S_Parle1', pause: .3 }, { coche: 2, retard: 3 }, { son: son('tampon'), v: .35, retard: 3 }, { dit: 'p2', a: false, geste: 'S_Parle2', pause: .5 }, { finPanneau: true }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: ['pot', 'noe'], type: 'taille' }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p3', a: 'noe', geste: 'Non', pause: .4 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('petitpois', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('plat86', [.35, .47, .535], .22), poi: ob('pois86', [.35, -.1, .5], .12, { borne: 40 }) }, // 5. La bouchée, et le huitième
      script: [
        { taille: 'poi', a: 0, d: .01 }, { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'S_Parle2', pause: .4 }, { taille: 'poi', a: 1, d: .4, retard: .6 }, { va: 'poi', a: [.1, .3, .62], d: .8, retard: .6 }, { son: son('etoile-1'), v: .5, retard: .6 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'noe', est: 'surpris' }, { dit: 'o4', a: false, geste: 'Timide', pause: .3 }, { plan: ['hot', 'noe'], type: 'taille' }, { regarde: ['hot', 'noe'], vers: 'poi' }, { fx: 'halo', sur: 'hot', y: .7, R: 2.4, d: 5 }, { dit: 'r2', a: false, geste: 'Crie_Hourra', pause: .3 }, { humeur: 'noe', est: 'joie' }, { attend: 1 },
      ] },
    { ...lieu, persos: { cos: ob('cosse86', [0, .65, .12], .33), noe: eleve('noe', [-.95, -.15], joie), hot: prof('petitpois', [.95, -.15], joie) }, // 6. Huit !
      script: [
        { regarde: ['noe', 'hot'], vers: 'cos' }, { plan: [[-1.05, 0, 1.35], [1.05, 0, 1.35]], type: 'moyen', avance: .12 }, { mot: '8 !', sur: 'cos', d: 2.2, retard: .4, fond: '#d8f5b0' }, { son: son('or'), v: .45, retard: .4 }, { fx: 'confettis' }, { geste: 'noe', nom: 'Hourra', d: 2.4, retard: .4 }, { geste: 'hot', nom: 'Saut_De_Joie', d: 2.4, retard: .4 }, { attend: 3 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('petitpois', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : les petits pois à la menthe, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
