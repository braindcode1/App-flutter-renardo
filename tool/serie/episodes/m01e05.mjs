// Miamonde, saison 1, épisode 5 : La pomme qui ne roulait pas droit (sauver les fruits cabossés ; chips de pomme à la cannelle).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('foret-automne', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "La pomme qui ne roulait pas droit", voix: REPLIQUES + '/m01e05', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Pommeline: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...marche, fondu: .6, debut: .6, persos: { pan: ob('panier85', [0, .45], .5), a: ob('pomme85', [-.42, .72], .19, { bosse: true, visage: true, pleure: true, p: 1 }), b: ob('pomme85', [0, .85], .19, { bosse: true, visage: true, pleure: true, p: 3, c: '#a9b83f' }), c: ob('pomme85', [.42, .72], .19, { bosse: true, visage: true, pleure: true, p: 5, c: '#c8553a' }), noe: eleve('noe', [-2.2, -.1]), hot: prof('pomme', [1.3, -.2]) }, // 1. Le fond du panier
      script: [
        { titre: "La pomme qui ne roulait pas droit", petit: 'Miamonde · Saison 1 · Épisode 5', d: 3.6 }, { regarde: 'hot', vers: 'b' }, { plan: [[-1.1, 0, 1.6], [1.5, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { plan: [[-.5, .7, .4], [.5, .7, .4]], type: 'moyen', avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.4], [1.5, 0, 1.4]], type: 'large' }, { va: 'noe', a: [-.85, -.1], d: 1.9 }, { attend: 2 }, { regarde: 'noe', vers: 'b' }, { attend: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'SeGratterLaTete', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'S_Parle1', pause: .4 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.95, -.2]), hot: prof('pomme', [.95, -.2]), a: ob('pomme85', [-.55, .35], .22, { roule: true }), b: ob('pomme85', [-.3, .75], .22, { bosse: true, roule: true }) }, // 2. La course des pommes
      script: [
        { regarde: ['noe', 'hot'], vers: 'a' }, { plan: [[-1.05, 0, 1.4], [1.05, 0, 1.4]], type: 'moyen', avance: .1 }, { va: 'a', a: [2.4, .35], d: 2.6, retard: 1.4, dehors: true }, { regarde: ['noe', 'hot'], vers: 'b', retard: 4.4 }, ...[[.45, 1.0], [.6, .5], [0, .3], [-.5, .6], [-.05, .85]].map((q, i) => ({ va: 'b', a: q, d: 1, retard: 5 + i })), { dit: 'n2', a: false, pause: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'DeuxPouces', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r2', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...marche, persos: { noe: eleve('noe', [-.8, .05]), hot: prof('pomme', [.8, .05]), pan: ob('panier85', [0, .4], .5), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse trie
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: 1.2 }, { humeur: ['noe', 'hot'], est: 'triste' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 's1', a: false, pause: .5 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), p1: ob('pomme85', [-.22, .5, .535], .17, { bosse: true }), p2: ob('pomme85', [0, .56, .535], .17), p3: ob('citron83', [.26, .5, .535], .13, { coupe: true }) }, // 4. La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['3 pommes', 'Citron', 'Cannelle'] }, ...[0.3, 1.9, 3.1].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .5 }, { finPanneau: true }, { plan: ['pot', 'noe'], type: 'taille' }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .4 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('pomme', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('chips85', [.35, .47, .535], .22) }, // 5. La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { mot: 'Crounch !', sur: 'noe', d: 1.4, fond: '#ffe08a' }, { dit: 'o3', a: false, geste: 'Hourra', pause: .3 }, { humeur: 'noe', est: 'ferme' }, { dit: 'n3', a: false, pause: .3 }, { humeur: 'noe', est: 'joie' }, { plan: ['hot', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 'hot' }, { fx: 'halo', sur: 'hot', y: .7, R: 2.4, d: 5 }, { dit: 'r3', a: 'noe', geste: 'Coeur', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o4', a: false, geste: 'S_Parle2', pause: .5 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('pomme', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : les chips de pomme, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
