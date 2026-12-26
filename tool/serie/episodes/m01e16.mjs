// Miamonde, saison 1, épisode 16 : Le maïs qui racontait le Mexique (cuisiner ce qui pousse près de chez soi ; maïs poêlé au citron vert).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('desert', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "Le maïs qui racontait le Mexique", voix: REPLIQUES + '/m01e16', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Cornelio: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { boi: ob('boite96', [0, .4], .62), noe: eleve('noe', [-2.3, 0]), hot: prof('mais', [1.0, -.1]) }, // 1. La boîte de conserve
      script: [
        { titre: "Le maïs qui racontait le Mexique", petit: 'Miamonde · Saison 1 · Épisode 16', d: 3.6 }, { regarde: 'hot', vers: 0 }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { dit: 'n1', a: false, pause: .3 }, { va: 'noe', a: [-.95, 0], d: 1.7 }, { attend: 1.8 }, { dit: 'o1', a: 'hot', geste: 'Hourra', pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'Repos_Mains_Hanches', pause: .4 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.95, .05]), hot: prof('mais', [.95, .05]), boi: ob('boite96', [0, -.2], .8) }, // 2. Il y avait dormi
      script: [
        { regarde: 'noe', vers: 'boi' }, { regarde: 'hot', vers: 'noe' }, { humeur: 'hot', est: 'triste' }, { plan: [[-1.05, 0, 1.4], [1.05, 0, 1.4]], type: 'moyen', avance: .12 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'SeGratterLaTete', pause: .3 }, { plan: [[-1.05, 0, 1.4], [1.05, 0, 1.4]], type: 'moyen' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 's1', a: false, pause: .4 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.95, .05]), hot: prof('mais', [.95, .05]), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { humeur: ['noe', 'hot'], est: 'triste' }, { attend: 1.8 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25], joie), tab: ob('table12', [0, .45], .55), pla: ob('mais96', [-.06, .5, .535], .16) }, // La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Maïs', 'Paprika', 'Citron vert'] }, ...[0.4, 4.6, 5.8].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .4 }, { finPanneau: true }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .5 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('mais', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('mais96', [.35, .47, .535], .15, { servi: true }) }, // La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 }, { mot: '¡Qué rico!', sur: 'hot', d: 3, fond: '#ffe08a' }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r2', a: false, geste: 'Saut_De_Joie', pause: .3 }, { dit: 'r3', a: false, geste: 'S_Parle1', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o4', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { ...lieu, persos: { gt: ob('table12', [0, .35], .5), pl: ob('mais96', [0, .4, .5], .22, { servi: true }), noe: eleve('noe', [-.6, .1], joie), lin: eleve('lina', [.6, .1], joie), hot: prof('mais', [0, -.5], joie), aub: prof('aubergine', [-1.15, -.4], joie), tom: prof('tomate', [1.15, -.4], joie) }, // Sept langues
      script: [
        { plan: [[-1.25, 0, 1.6], [1.25, 0, 1.6]], type: 'large', avance: .12 }, ...[['noe', 'Miam !'], ['lin', 'Lecker!'], ['hot', '¡Rico!'], ['aub', 'Buono!'], ['tom', 'Yummy!']].map(([q, t], i) => ({ mot: t, sur: q, d: 1.05, retard: .2 + i * .95, fond: ['#ffe0a8', '#cdeeff', '#ffe08a', '#e6d2ff', '#ffd9d2'][i] })), { geste: 'noe', nom: 'Hourra', d: 3 }, { geste: 'lin', nom: 'Hourra', d: 3, retard: .6 }, { geste: 'hot', nom: 'Hourra', d: 3, retard: 1 }, { dit: 'n3', a: false, pause: .6 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('mais', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : le maïs au citron vert, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
