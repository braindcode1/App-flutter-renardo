// Miamonde, saison 1, épisode 13 : La myrtille qui tachait les secrets (se laver les mains ; compote de myrtille et de banane).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('foret-printemps', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "La myrtille qui tachait les secrets", voix: REPLIQUES + '/m01e13', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Myrtillou: 'hot', Lina: 'lin', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { bol: ob('compote93', [0, .55, .53], .26, { vide: true }), tab: ob('table12', [0, .5], .53), noe: eleve('noe', [-2.2, -.05]), hot: prof('myrtille', [2.3, -.1]) }, // 1. Le bol vide
      script: [
        { titre: "La myrtille qui tachait les secrets", petit: 'Miamonde · Saison 1 · Épisode 13', d: 3.6 }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { plan: [[-.5, .5, .85], [.5, .5, .85]], type: 'moyen', avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { va: 'hot', a: [.85, -.1], d: 1.5 }, { va: 'noe', a: [-.85, -.05], d: 1.7 }, { attend: 1.8 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'Non_Doigt', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'DeuxPouces', pause: .4 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-1.0, 0]), lin: eleve('lina', [-.15, -.2]), hot: prof('myrtille', [.95, .05]) }, // 2. L'interrogatoire
      script: [
        { regarde: ['noe', 'lin'], vers: 'hot' }, { regarde: 'hot', vers: 'lin' }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { mot: 'Bleue !', sur: 'noe', d: 3, retard: 1.8, fond: '#cfd8ff' }, { mot: 'Bleue !', sur: 'lin', d: 2.4, retard: 3.4, fond: '#cfd8ff' }, { dit: 'r2', a: false, geste: 'S_Parle1', pause: .3 }, { plan: ['lin'], type: 'taille' }, { regarde: 'lin', vers: 0 }, { dit: 'l1', a: false, geste: 'Hourra', pause: .3 }, { humeur: 'hot', est: 'surpris' }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { mot: 'Bleue aussi !', sur: 'hot', d: 3, fond: '#cfd8ff' }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...lieu, persos: { noe: eleve('noe', [-.9, .05]), hot: prof('myrtille', [.9, .05]), bol: ob('compote93', [0, .45], .26, { vide: true }), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse efface tout
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: .6 }, { humeur: 'hot', est: 'triste' }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r3', a: false, geste: 'SeGratterLaTete', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25], joie), tab: ob('table12', [0, .45], .55), pla: ob('compote93', [0, .5, .535], .24) }, // La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 's1', a: false, pause: .6 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Myrtilles', 'Citron', 'Bananes'] }, ...[0.3, 1.1, 2.4].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .4 }, { finPanneau: true }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .5 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('myrtille', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('compote93', [.35, .47, .535], .2) }, // La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r4', a: false, geste: 'Ecoute', pause: .3 }, { plan: [[-.95, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { regarde: ['noe', 'hot'], vers: 0 }, { dit: 'n3', a: false, pause: .4 }, { humeur: ['noe', 'hot'], est: 'surpris' }, { plan: ['noe'], type: 'taille' }, { dit: 'o4', a: false, geste: 'Hourra', pause: .5 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('myrtille', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : la compote de myrtille et de banane, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
