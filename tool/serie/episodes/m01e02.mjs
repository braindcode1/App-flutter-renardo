// Miamonde, saison 1, épisode 2 : La carotte qui cherchait sa lumière (racine, feuille, fleur ; compote de carotte et d'orange).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, ...o })
const cuisine = { decor: decor('terrier', .6) }, potager = { decor: decor('potager', .6) }
const rang = { r1: ob('carotte81', [-1.35, -.75], .42, { plante: true, n: 3 }), r2: ob('carotte81', [1.35, -.75], .42, { plante: true, n: 3 }) }
export default {
  titre: 'La carotte qui cherchait sa lumière', voix: REPLIQUES + '/m01e02', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Carotin: 'car', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...cuisine, fondu: .6, debut: .6, persos: { pla: ob('placard80', [.62, -.75], 1.6, { ouvre: 9.8 }), noe: eleve('noe', [-1.9, .15]) }, // 1. Le goûter
      script: [
        { titre: 'La carotte qui cherchait sa lumière', petit: 'Miamonde · Saison 1 · Épisode 2', d: 3.6 }, { va: 'noe', a: [-.45, .15], d: 3 }, { plan: [[-.9, 0, 1.2], [1, -.4, 1.5]], type: 'moyen', avance: .15 }, { attend: 3.1 }, { regarde: 'noe', vers: 0 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Triste', pause: .2 }, { regarde: 'noe', vers: 'pla' }, { plan: [[-.5, .1, 1.2], [.9, -.6, 1.5]], type: 'taille', avance: .15 }, { fx: 'halo', sur: 'pla', y: .9, R: 3, d: 5 }, { son: son('jeu-ouvre'), v: .5 }, { humeur: 'noe', est: 'joie' }, { attend: 1.3 }, { va: 'noe', a: [.5, -.25], d: 1.3 }, { eclat: true, retard: 1 }, { son: son('monde'), v: .5, retard: .7 }, { attend: 1.4 },
      ] },
    { ...potager, persos: { ...rang, noe: eleve('noe', [-2, .1], joie), fan: ob('carotte81', [.45, .1], .5, { plante: true }), car: { ...prof('carotte', [.45, .05]), taille: 0 } }, // 2. Les cheveux de Carotin
      script: [
        { titre: 'Miamonde', petit: 'le potager des racines', d: 3.4 }, { va: 'noe', a: [-.3, .1], d: 2.6 }, { plan: [[-1.2, 0, 1.3], [1.2, 0, 1.3]], type: 'large', avance: .2 }, { attend: 1 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'noe', vers: 'fan' }, { humeur: 'noe', est: 'surpris' }, { plan: [[-.55, .1, 1.1], [.6, .1, .7]], type: 'taille' }, { dit: 'o2', a: false, geste: 'Surpris', pause: .1 }, { son: son('tampon'), v: .5 }, { fx: 'poussiere', sur: 'car', R: 1.6, h: 1.3, n: 90 }, { taille: 'fan', a: 0, d: .2 }, { taille: 'car', a: 1, d: .5 }, { regarde: 'noe', vers: 'car' }, { regarde: 'car', vers: 'noe' }, { plan: ['noe', 'car'], type: 'taille' }, { attend: .7 }, { dit: 'c1', a: 'noe', geste: 'S_Parle3', pause: .3 }, { dit: 'o3', a: 'car', geste: 'Timide', pause: .4 },
      ] },
    { ...potager, persos: { ...rang, car: prof('carotte', [-.7, .05]), noe: eleve('noe', [.7, .05]), fad: nuage([2.6, .1, 1.3]) }, // 3. Fadasse range le orange
      script: [
        { va: 'fad', a: [0, -.3, 1.15], d: 1.8 }, { son: son('vent', 'effets'), v: .35 }, { regarde: 'car', vers: 'fad' }, { regarde: 'noe', vers: 'fad' }, { humeur: ['car', 'noe'], est: 'surpris' }, { plan: [[-.9, 0, 1.6], [.9, 0, 1.6]], type: 'moyen', avance: .12 }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: 1, d: 1.4 }, { fx: 'brume', sur: 'car', d: 4 }, { plan: [[-1, 0, 1.5], [1, 0, 1.5]], type: 'moyen' }, { va: 'fad', a: [2.8, -.3, 1.7], d: 1.8, dehors: true }, { attend: 1.5 }, { regarde: 'car', vers: 0 }, { humeur: 'car', est: 'triste' }, { plan: ['car'], type: 'taille' }, { dit: 'c2', a: false, geste: 'Triste', pause: .4 },
      ] },
    { decor: decor('terrier', .6), ton: 'nuit', gris0: .35, persos: { dod: ob('carotte81', [0, .1], .95, { n: 5, dort: true }) }, // 4. Sous la terre
      script: [
        { plan: [[-.42, .1, .95], [.42, .1, .95]], type: 'taille', avance: .15 }, { mot: 'Zzz', sur: 'dod', d: 2.4, retard: 1.2 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...potager, gris0: .75, persos: { car: prof('carotte', [-.95, -.15]), noe: eleve('noe', [.95, -.15]), tab: ob('table12', [0, .4], .5), a1: ob('carotte81', [-.33, .4, .485], .3), a2: ob('salade81', [0, .4, .485], .22), a3: ob('brocoli81', [.33, .4, .485], .28) }, // 5. Racine, feuille, fleur
      script: [
        { regarde: 'noe', vers: 'car' }, { regarde: 'car', vers: 'noe' }, { plan: ['noe'], type: 'taille' }, { dit: 'o4', a: 'car', geste: 'Reflechir', pause: .3 }, { humeur: 'car', est: 'content' }, { regarde: 'car', vers: 0 }, { regarde: 'noe', vers: 'a2' }, { plan: [[-1, 0, 1.3], [1, 0, 1.3]], type: 'moyen', avance: .1 }, { mot: 'Racine', sur: 'a1', d: 2, retard: .2 }, { mot: 'Feuille', sur: 'a2', d: 1.9, retard: 2.9 }, { mot: 'Fleur', sur: 'a3', d: 2, retard: 5.2 }, { dit: 'c3', a: false, geste: 'S_Parle2', pause: .3 }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'content' }, { dit: 'n6', a: false, pause: .4 },
      ] },
    { ...cuisine, gris0: .75, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), cas: ob('casserole81', [-.2, .45, .535], .32), ora: ob('orange81', [.28, .5, .535], .2) }, // 6. La recette
      script: [
        { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Carottes', '2 oranges', 'Un peu d\'eau', 'Cannelle'] }, ...[.3, 1, 1.9, 2.9].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .6 }, { finPanneau: true }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: ['pot', 'noe'], type: 'taille' }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'n5', a: false, pause: .2 }, { dit: 'p2', a: 'noe', geste: 'Non', pause: .2 }, { humeur: 'noe', est: 'joie' }, { geste: 'noe', nom: 'Rire', d: 1.4 }, { attend: 1.3 },
      ] },
    { ...potager, gris0: .75, persos: { ...rang, car: prof('carotte', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), com: ob('compote81', [.35, .47, .535], .24) }, // 7. La bouchée
      script: [
        { regarde: 'noe', vers: 'com' }, { regarde: 'car', vers: 'noe' }, { plan: [[-.9, 0, 1.3], [.8, 0, 1.3]], type: 'moyen', avance: .1 }, { attend: 1 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o5', a: false, geste: 'S_Parle2', pause: .2 }, { va: 'com', a: [.35, .12, .74], d: .7 }, { attend: 1 }, { taille: 'com', a: 0, d: .2 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'car'], est: 'joie' }, { attend: .7 }, { dit: 'o6', a: false, geste: 'Hourra', pause: .3 }, { plan: ['car', 'noe'], type: 'taille' }, { fx: 'halo', sur: 'car', y: .7, R: 2.4, d: 5 }, { dit: 'c4', a: 'noe', geste: 'Coeur', pause: .5 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), car: prof('carotte', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // 8. La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'car' }, { regarde: 'car', vers: 'noe' }, { dit: 'n7', a: false, pause: .4 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: 'noe', vers: 0 }, { regarde: 'car', vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'car', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : la compote de carotte, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
