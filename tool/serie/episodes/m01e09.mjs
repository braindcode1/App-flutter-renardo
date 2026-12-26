// Miamonde, saison 1, épisode 9 : Le champignon qui écoutait la pluie (on ne cueille jamais un champignon seul ; omelette aux champignons).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('village-champignons', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "Le champignon qui écoutait la pluie", voix: REPLIQUES + '/m01e09', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Champi: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { cha: ob('champis89', [-.1, .45], .42), noe: eleve('noe', [-2.2, .05]), hot: prof('champignon', [1.05, -.05]) }, // 1. La pluie
      script: [
        { titre: "Le champignon qui écoutait la pluie", petit: 'Miamonde · Saison 1 · Épisode 9', d: 3.6 }, { son: son('pluie', 'effets'), v: .22 }, { regarde: 'hot', vers: 0 }, { geste: 'hot', nom: 'Ecoute', d: 9 }, { plan: [[-1.1, 0, 1.6], [1.2, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { dit: 'n1', a: false, pause: .3 }, { va: 'noe', a: [-1.0, .05], d: 1.6 }, { attend: 1.8 }, { regarde: 'noe', vers: 'cha' }, { attend: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'joie' }, { dit: 'o1', a: false, geste: 'S_Parle1', pause: .2 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { son: son('tampon'), v: .4 }, { dit: 'r1', a: false, geste: 'Non_Doigt', pause: .4 },
      ] },
    { ...lieu, persos: { cha: ob('champis89', [0, .5], .46), noe: eleve('noe', [-.95, -.05]), hot: prof('champignon', [.95, -.05]) }, // 2. Beaux, et dangereux
      script: [
        { regarde: ['noe', 'hot'], vers: 'cha' }, { plan: [[-.85, 0, 1.2], [.85, 0, 1.2]], type: 'moyen', avance: .15 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'SeGratterLaTete', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { mot: 'Jamais tout seul', sur: 'hot', d: 3, retard: 3.4, fond: '#ffd9d2' }, { dit: 'r2', a: false, geste: 'S_Parle1', pause: .5 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.9, .05]), hot: prof('champignon', [.9, .05]), cha: ob('champis89', [0, .45], .4), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: .8 }, { humeur: 'noe', est: 'peur' }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r4', a: false, geste: 'S_Parle1', pause: .4 }, { dit: 'r3', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), ome: ob('omelette89', [.12, .5, .535], .3, { cru: true }) }, // 4. La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 's1', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Œufs', 'Champignons', 'Gruyère', 'Beurre'] }, ...[0.2, 1.2, 2.2, 3.2].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .4 }, { finPanneau: true }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .5 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('champignon', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('omelette89', [.35, .47, .535], .13) }, // La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen' }, { dit: 'n3', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o4', a: false, geste: 'S_Parle2', pause: .5 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('champignon', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : l’omelette aux champignons du marché, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
