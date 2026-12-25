// Saison 5, épisode 18 : La bouteille trop pleine de l'hiver (leçon 511 : en gelant, l'eau prend plus de place, mais sa masse ne change pas).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const hiver = { decor: decor('foret-hiver', .56) }, bou = (p, o = {}) => objet('eau_s05e18', p, { sorte: 'bouteille', h: .92, tetu: false, borne: 60, ...o }), gou = (p, o = {}) => objet('eau_s05e18', p, { sorte: 'gourde', h: .72, tetu: false, borne: 60, ...o }), th = (p, o = {}) => objet('thermometre_s05e11', p, { min: -10, max: 15, niv: 4, h: 1.05, tetu: false, borne: 50, ...o })
export default {
  titre: 'La bouteille trop pleine de l\'hiver', voix: REPLIQUES + '/s05e18', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', 'Bouteille d\'eau': 'bouteille', Gourde: 'gourde', 'Thermomètre': 'thermo', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Oubliées dehors
      ...hiver, fondu: .6, debut: .8, persos: { bouteille: bou([-.42, 0], { humeur: 'triste' }), gourde: gou([.45, .1]) },
      script: [
        { titre: 'La bouteille trop pleine de l\'hiver', petit: 'L\'école de Riko · Saison 5, épisode 18', d: 4 }, { plan: ['bouteille', 'gourde'], type: 'taille', zoom: .95, avance: .15 }, { attend: 3.9 }, { dit: 'n1', a: false, pause: .3 }, { humeur: 'bouteille', est: 'fier' }, { plan: ['bouteille'], type: 'taille', zoom: .9 }, { dit: 'b1', a: false, pause: .4 }, { regarde: 'gourde', vers: 'bouteille' }, { regarde: 'bouteille', vers: 'gourde' }, { plan: ['bouteille', 'gourde'], type: 'taille', zoom: .95 }, { dit: 'g1', a: 'bouteille', pause: .4 }, { regarde: 'bouteille', vers: 0 }, { humeur: 'bouteille', est: 'fier' }, { son: effet('vent'), v: .4 }, { attend: 1.4 },
      ] },
    { // 2. Moins six
      ...hiver, persos: { bouteille: bou([-.55, 0]), gourde: gou([.62, .1]), thermo: th([.02, -.55]) },
      script: [
        { son: effet('vent'), v: .45 }, { plan: ['thermo'], type: 'taille', zoom: .95 }, { attend: 1 }, { humeur: 'thermo', est: 'joie' }, { humeur: 'thermo', est: 'd0' }, { humeur: 'thermo', est: 'd-2', retard: 1.6 }, { humeur: 'thermo', est: 'd-4', retard: 3 }, { dit: 't1', a: false, pause: .4 }, { plan: ['bouteille', 'thermo', 'gourde'], type: 'taille' }, { regarde: ['bouteille', 'gourde'], vers: 'thermo' }, { humeur: 'bouteille', est: 'surpris' }, { attend: .9 }, { humeur: 'thermo', est: 'd-6' }, { son: son('tampon'), v: .5 }, { dit: 't2', a: false, pause: .4 }, { regarde: ['bouteille', 'gourde'], vers: 0 }, { plan: ['bouteille'], type: 'taille', zoom: 1 }, { humeur: 'bouteille', est: 'gele' }, { attend: 1 }, { dit: 'b2', a: false, pause: .4 }, { humeur: 'gourde', est: 'gele' }, { plan: ['gourde'], type: 'taille', zoom: 1 }, { attend: 2 }, { humeur: 'gourde', est: 'joie' }, { attend: .9 },
      ] },
    { // 3. Une drôle de tête
      ...hiver, persos: { bouteille: bou([-.28, .1], { gelee: true, humeur: 'triste' }), gourde: gou([.38, .2], { gelee: true, h: .66 }), noe: eleve('noe', [-2.7, -.2]), lina: eleve('lina', [2.7, -.2]) },
      script: [
        { son: effet('coq'), v: .3 }, { plan: ['bouteille'], type: 'taille', zoom: 1.05 }, { va: 'noe', a: [-.98, -.15], d: 1.8 }, { va: 'lina', a: [1.02, -.15], d: 1.8 }, { attend: 1.9 }, { plan: ['noe', 'bouteille', 'gourde', 'lina'], type: 'taille', zoom: .8 }, { regarde: ['noe', 'lina'], vers: 'bouteille' }, { dit: 'l1', a: 'bouteille', geste: 'Surprise', pause: .4 }, { plan: ['bouteille'], type: 'taille', zoom: .95 }, { dit: 'b3', a: false, pause: .5 }, { plan: ['noe', 'bouteille', 'gourde', 'lina'], type: 'taille', zoom: .8 }, { regarde: 'gourde', vers: 'bouteille' }, { regarde: 'bouteille', vers: 'gourde' }, { dit: 'g2', a: 'bouteille', pause: .4 }, { regarde: ['bouteille', 'gourde'], vers: 0 }, { mot: 'Glace !', sur: 'bouteille', d: 2, fond: '#cfe9ff' }, { dit: 'c1', a: false, pause: .2 }, { mot: 'Même masse', sur: 'bouteille', d: 3, fond: '#ffe9a8' }, { dit: 'c2', a: false, pause: .4 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { dit: 'o1', a: 'lina', geste: 'JeNeSaisPas', pause: .3 },
      ] },
    { // 4. Crac
      ...hiver, persos: { rocher: objet('rocher_s05e18', [0, -.75], { h: 1.75, tetu: true }), bouteille: bou([0, .55], { gelee: true, h: .7 }), noe: eleve('noe', [-2.6, .15]), lina: eleve('lina', [2.6, .15]) },
      script: [
        { va: 'noe', a: [-.85, .15], d: 1.7 }, { va: 'lina', a: [.88, .15], d: 1.7 }, { plan: ['rocher', 'bouteille'], type: 'taille' }, { attend: 1.8 }, { regarde: ['noe', 'lina', 'bouteille'], vers: 'rocher' }, { plan: ['noe', 'rocher', 'lina'], type: 'taille' }, { dit: 'l2', a: 'rocher', geste: 'MontrerEnHaut', pause: .3 }, { dit: 'n3', a: false, pause: .1 }, { humeur: 'rocher', est: 'crac' }, { son: son('tampon'), v: .7 }, { son: effet('porte'), v: .5, retard: .3 }, { fx: 'poussiere', sur: 'rocher', R: .8, h: .8, n: 30, d: 2, couleur: '#f4fbff' }, { attend: 2.2 }, { fx: 'lumieres', sur: 'rocher', R: .7, h: 1.2, n: 16, d: 5 }, { geste: 'noe', nom: 'Surpris' }, { geste: 'lina', nom: 'Surprise' }, { attend: 1.4 }, { dit: 'l3', a: 'rocher', geste: 'Hourra', pause: .3 }, { regarde: 'bouteille', vers: 0 }, { humeur: 'bouteille', est: 'surpris' }, { plan: ['bouteille', 'rocher'], type: 'taille', zoom: .9 }, { dit: 'b4', a: false, pause: .2 }, { humeur: 'bouteille', est: 'joie' }, { attend: 1.4 },
      ] },
    { // 5. Une petite place
      decor: decor('terrier', .56), persos: { bouteille: bou([.05, .2], { gelee: true }), gourde: gou([.58, .15]), noe: eleve('noe', [-.8, 0]) },
      script: [
        { plan: ['noe', 'bouteille', 'gourde'], type: 'taille' }, { mot: 'Près du feu', sur: 'bouteille', d: 2, fond: '#ffd9a8' }, { attend: .6 }, { humeur: 'bouteille', est: 'degel' }, { attend: 2.8 }, { son: son('carte'), v: .5 }, { humeur: 'bouteille', est: 'content' }, { regarde: 'bouteille', vers: 'noe' }, { regarde: 'noe', vers: 'bouteille' }, { plan: ['noe', 'bouteille'], type: 'taille', zoom: .95 }, { dit: 'b5', a: 'noe', pause: .3 }, { dit: 'o2', a: 'bouteille', geste: 'S_Tend', pause: .2 }, { geste: 'noe', nom: 'Mange' }, { humeur: 'bouteille', est: 'gorgee', retard: .8 }, { attend: 2 }, { humeur: 'bouteille', est: 'joie' }, { regarde: 'bouteille', vers: 'gourde' }, { regarde: 'gourde', vers: 'bouteille' }, { humeur: 'gourde', est: 'joie' }, { plan: ['bouteille', 'gourde'], type: 'taille', zoom: .9 }, { attend: 1.4 },
      ] },
    { // 6. Entrez
      ...hiver, persos: { bouteille: bou([-.35, .1], { bue: true }), gourde: gou([.38, .15]), thermo: th([.02, -.75], { niv: -6, humeur: 'joie' }) },
      script: [
        { son: effet('vent'), v: .4 }, { plan: ['bouteille', 'thermo', 'gourde'], type: 'taille' }, { attend: .8 }, { son: effet('porte'), v: .35 }, { dit: 'n4', a: false, pause: .4 }, { humeur: 'bouteille', est: 'joie' }, { humeur: 'gourde', est: 'joie' }, { titre: 'À dimanche !', petit: 'Épisode 19 : trois minutes de sable', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
