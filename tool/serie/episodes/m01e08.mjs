// Miamonde, saison 1, épisode 8 : La poire qui était mûre à minuit (un fruit mûrit ; poires pochées à la vanille).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('jardin-fleurs', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "La poire qui était mûre à minuit", voix: REPLIQUES + '/m01e08', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Poirella: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { poi: ob('poire88', [0, .55, .52], .3), tab: ob('table12', [0, .5], .52), noe: eleve('noe', [-2.2, -.1]), hot: prof('poire', [1.1, -.15]) }, // 1. Lundi, mercredi
      script: [
        { titre: "La poire qui était mûre à minuit", petit: 'Miamonde · Saison 1 · Épisode 8', d: 3.6 }, { regarde: 'hot', vers: 'poi' }, { plan: [[-1.1, 0, 1.6], [1.25, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { plan: [[-.55, .7, .55], [.55, .7, .55]], type: 'moyen', avance: .1 }, { mot: 'Lundi', sur: 'poi', d: 2, retard: .3, fond: '#d8f5b0' }, { mot: 'Mercredi', sur: 'poi', d: 2.2, retard: 4, fond: '#ffe0b8' }, { humeur: 'poi', est: 'molle', retard: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-1.1, 0, 1.4], [1.25, 0, 1.4]], type: 'large' }, { va: 'noe', a: [-.8, -.1], d: 1.9 }, { attend: 2.1 },
      ] },
    { ...lieu, persos: { poi: ob('poire88', [0, .55, .52], .3), tab: ob('table12', [0, .5], .52), noe: eleve('noe', [-.8, -.1]), hot: prof('poire', [.85, -.15]), ban: ob('banane88', [2.6, .55, .52], .2, { borne: 40, tetu: true }) }, // 2. Comment savoir
      script: [
        { regarde: ['noe', 'hot'], vers: 'poi' }, { plan: ['noe'], type: 'taille' }, { mot: 'Toc !', sur: 'poi', d: 1.1, fond: '#fff3d6' }, { son: son('papier'), v: .4 }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'S_Parle1', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'Non_Doigt', pause: .3 }, { plan: [[-.95, 0, 1.4], [1, 0, 1.4]], type: 'moyen' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'o2', a: 'hot', geste: 'SeGratterLaTete', pause: .3 }, { dit: 'r2', a: 'noe', geste: 'S_Parle2', pause: .3 }, { va: 'ban', a: [.2, .55, .52], d: .9 }, { son: son('etoile-1'), v: .4 }, { dit: 'r3', a: 'noe', geste: 'S_Parle1', pause: .5 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.8, .05]), hot: prof('poire', [.8, .05]), poi: ob('poire88', [0, .5], .3), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: 1.2 }, { humeur: ['noe', 'hot'], est: 'triste' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { attend: 1.2 },
      ] },
    { decor: decor('foret-nuit', .75), ton: 'nuit', gris0: .5, persos: { noe: eleve('noe', [-.75, 0]), hot: prof('poire', [.8, -.05]), poi: ob('poire88', [0, .5], .3), hor: ob('horloge68', [.05, -.75], 1.3, { minuit: true, etat: 'aiguilles' }) }, // 4. Minuit moins une
      script: [
        { regarde: 'noe', vers: 'poi' }, { regarde: 'hot', vers: 'poi' }, { fx: 'lucioles' }, { plan: [[-1.05, 0, 2.0], [1.05, 0, 2.0]], type: 'large', avance: .1 }, { dit: 'n2', a: false, geste: 'S_etire', pause: .5 }, { gris: 0, d: 2, retard: 1.5 }, { plan: [[-.6, .2, .95], [.6, .2, .95]], type: 'moyen', avance: .1 }, { fx: 'halo', sur: 'poi', y: .2, R: 1.2, d: 6 }, { son: son('etoile-3'), v: .5, retard: 1.6 }, { humeur: 'poi', est: 'mure', retard: 1.6 }, { dit: 'n3', a: false, pause: .6 },
      ] },
    { ...cuisine, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25], joie), tab: ob('table12', [0, .45], .55), p1: ob('poire88', [-.2, .52, .535], .24, { est: 'mure', nu: true }), p2: ob('poire88', [.2, .52, .535], .24, { est: 'mure', nu: true }) }, // 5. La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Eau', 'Sucre', 'Vanille', 'Gingembre'] }, ...[0.2, 0.9, 1.7, 2.8].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .3 }, { dit: 'p2', a: false, geste: 'S_Parle2', pause: .3 }, { dit: 's1', a: false, pause: .4 }, { finPanneau: true },
      ] },
    { ...lieu, persos: { hot: prof('poire', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('pochees88', [.35, .47, .535], .22) }, // La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 }, { plan: ['hot', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 'hot' }, { dit: 'o4', a: 'hot', geste: 'S_Parle1', pause: .3 }, { geste: 'hot', nom: 'Rire', d: 2 }, { attend: 1.6 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('poire', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : les poires à la vanille, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
