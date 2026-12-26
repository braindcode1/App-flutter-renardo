// Miamonde, saison 1, épisode 11 : L'aubergine qui n'osait pas chanter (goûter un petit morceau, et avoir le droit de ne pas aimer ; aubergine au romarin).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('scene-fete', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "L'aubergine qui n'osait pas chanter", voix: REPLIQUES + '/m01e11', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Aubergina: 'hot', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, persos: { ri1: ob('rideau', [-1.02, -.62], 2.1), ri2: ob('rideau', [1.02, -.62], 2.1), mic: ob('micro_s04e05', [0, .1, 0], 1.0), noe: eleve('noe', [-2.3, .3]), hot: prof('aubergine', [.78, -.9]) }, // 1. Derrière le rideau
      script: [
        { titre: "L'aubergine qui n'osait pas chanter", petit: 'Miamonde · Saison 1 · Épisode 11', d: 3.6 }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { regarde: 'hot', vers: 'mic' }, { attend: 3.2 }, { dit: 'n1', a: false, pause: .3 }, { va: 'noe', a: [-.75, .3], d: 1.8 }, { attend: 1.9 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { va: 'hot', a: [.55, .25], d: 1.6 }, { attend: 1.7 }, { humeur: 'hot', est: 'triste' }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'Timide', pause: .4 },
      ] },
    { ...lieu, persos: { ri1: ob('rideau', [-1.02, -.62], 2.1), ri2: ob('rideau', [1.02, -.62], 2.1), noe: eleve('noe', [-.8, .1]), hot: prof('aubergine', [.8, .1]) }, // 2. Le secret de Noé
      script: [
        { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { humeur: 'noe', est: 'triste' }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { dit: 'o2', a: 'hot', geste: 'Timide', pause: .3 }, { humeur: ['noe', 'hot'], est: 'content' }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r2', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 's1', a: false, pause: .4 },
      ] },
    { ...lieu, persos: { ri1: ob('rideau', [-1.02, -.62], 2.1), ri2: ob('rideau', [1.02, -.62], 2.1), noe: eleve('noe', [-.9, .05]), hot: prof('aubergine', [.9, .05]), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse
      script: [
        { va: 'fad', a: [0, -.35, 1.15], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.45], [1, 0, 1.45]], type: 'moyen', avance: .1 }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 }, { attend: .8 }, { humeur: 'noe', est: 'ferme' }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o5', a: false, geste: 'Non_Doigt', pause: .4 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25], joie), tab: ob('table12', [0, .45], .55), pla: ob('des91', [0, .5, .535], .15, { cru: true }) }, // La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Aubergine', 'Huile', 'Romarin'] }, ...[0.3, 1.3, 2.0].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .4 }, { finPanneau: true }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .5 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('aubergine', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('des91', [.35, .47, .535], .15) }, // La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r3', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { ...lieu, persos: { ri1: ob('rideau', [-1.15, -.62], 2.1), ri2: ob('rideau', [1.15, -.62], 2.1), hot: prof('aubergine', [0, -.1], joie), mic: ob('micro_s04e05', [.27, .12, 0], .74), noe: eleve('noe', [-1.0, .3], joie), lin: eleve('lina', [1.0, .3], joie) }, // Le concert
      script: [
        { regarde: 'hot', vers: 0 }, { regarde: ['noe', 'lin'], vers: 'hot' }, { plan: [[-1.1, 0, 1.6], [1.1, 0, 1.6]], type: 'moyen', avance: .15 }, { fx: 'confettis' }, { geste: 'hot', nom: 'Hourra', d: 3 }, { geste: 'noe', nom: 'Applaudit', d: 3 }, { geste: 'lin', nom: 'Hourra', d: 3 }, { mot: 'La la la !', sur: 'hot', d: 3, fond: '#e6d2ff' }, { son: son('or'), v: .4 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('aubergine', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : les dés d’aubergine au romarin, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
