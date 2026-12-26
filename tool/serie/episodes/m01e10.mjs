// Miamonde, saison 1, épisode 10 : L’orange qui avait douze enfants (partager en parts justes ; vinaigrette à l’orange).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('jardin-fleurs', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "L’orange qui avait douze enfants", voix: REPLIQUES + '/m01e10', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Orangine: 'hot', Lina: 'lin', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { decor: decor('marche', .6), fondu: .6, debut: .6, persos: { ora: ob('quartiers90', [0, .55, .52], .42), tab: ob('table12', [0, .5], .52), noe: eleve('noe', [-2.3, 0]), hot: prof('orange', [.95, -.1]) }, // 1. Douze quartiers
      script: [
        { titre: "L’orange qui avait douze enfants", petit: 'Miamonde · Saison 1 · Épisode 10', d: 3.6 }, { regarde: 'hot', vers: 'ora' }, { plan: [[-1.1, 0, 1.6], [1.15, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { plan: [[-.5, .5, .75], [.5, .5, .75]], type: 'moyen', avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r1', a: false, geste: 'S_Parle1', pause: .4 },
      ] },
    { decor: decor('marche', .6), persos: { ora: ob('quartiers90', [0, .75, .5], .36), tab: ob('table12', [0, .7], .5), noe: eleve('noe', [-.62, -.05]), lin: eleve('lina', [.62, -.05]), hot: prof('orange', [0, -.6]), car: prof('carotte', [-1.15, -.6]), cit: prof('citron', [1.15, -.6]) }, // 2. Cinq amis
      script: [
        { regarde: ['noe', 'lin', 'hot', 'car', 'cit'], vers: 'ora' }, { plan: [[-1.25, 0, 1.5], [1.25, 0, 1.5]], type: 'large', avance: .1 }, { attend: .8 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Compter', pause: .3 }, { plan: [[-1.2, 0, 1.45], [1.2, 0, 1.45]], type: 'large', avance: .1 }, ...['noe', 'lin', 'car', 'cit', 'hot'].map((q, i) => ({ mot: '2', sur: q, d: 6.4 - i * .8, retard: .2 + i * .8, fond: '#ffe0a8' })), { mot: 'Reste 2', sur: 'ora', d: 2.6, retard: 6.4, fond: '#fff3d6' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'SeGratterLaTete', pause: .4 }, { plan: [[-1.2, 0, 1.45], [1.2, 0, 1.45]], type: 'large' }, { dit: 'n5', a: false, pause: .3 },
      ] },
    { decor: decor('marche', .6), persos: { noe: eleve('noe', [-.85, .05]), lin: eleve('lina', [0, -.15]), hot: prof('orange', [.85, .05]), ora: ob('orange90', [0, .55], .2), fad: nuage([2.7, .1, 1.3]) }, // 3. Fadasse veut tout
      script: [
        { va: 'fad', a: [0, -.3, 1.75], d: 1.8 }, { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .12 }, { son: son('vent', 'effets'), v: .35 }, { regarde: ['noe', 'hot'], vers: 'fad' }, { humeur: ['noe', 'hot'], est: 'surpris' }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', d: 5 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.9, .3, 1.6], d: 2 }, { attend: 1.4 }, { plan: ['lin'], type: 'taille' }, { regarde: 'lin', vers: 0 }, { humeur: 'lin', est: 'joie' }, { dit: 'l1', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), vin: ob('vinaigrette90', [.1, .5, .535], .3), o1: ob('orange90', [-.24, .5, .535], .15) }, // 4. La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Moutarde', 'Vinaigre', 'Orange', 'Huile'] }, ...[0.3, 1.4, 2.2, 3.4].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .4 }, { finPanneau: true }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .5 },
      ] },
    { ...lieu, gris0: .75, persos: { hot: prof('orange', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('vinaigrette90', [.35, .47, .535], .22, { servie: true }) }, // La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'hot', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.1 }, { plan: ['noe'], type: 'taille' }, { va: 'com', a: [.35, .14, .7], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'hot'], est: 'joie' }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 }, { plan: ['hot'], type: 'taille' }, { regarde: 'hot', vers: 0 }, { dit: 'r2', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen' }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), hot: prof('orange', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'hot' }, { regarde: 'hot', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { humeur: 'fad', est: 'surpris' }, { mot: 'Sa part !', sur: 'fad', d: 3.6, fond: '#ffe0a8' }, { dit: 'o4', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .4 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'hot', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : la vinaigrette à l’orange, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
