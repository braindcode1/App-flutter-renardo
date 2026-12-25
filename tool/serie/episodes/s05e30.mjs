// Saison 5, épisode 30 : L'île que l'on tria (leçon 236 : trier permet de recycler ; le verre redevient bouteille). Fin de la cinquième saison.
import { decor, eleve, objet, prof, son, effet, musique, REPLIQUES } from '../commun.mjs'
const plage = { decor: decor('mer', .62) }, mer = () => objet('mer_s05', [0, .35]), fourbi = (p, o = {}) => objet('fourbi_s05e30', p, { h: 1.3, tetu: false, borne: 30, ...o }), tempete = (p, o = {}) => objet('tempete_s05', p, { h: 1.2, tetu: false, borne: 50, ...o }), bacs = (p, o = {}) => objet('bacs_s05e30', p, { tetu: true, ...o })
export default {
  titre: 'L\'île que l\'on tria', voix: REPLIQUES + '/s05e30', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Fourbi: 'fourbi', 'Dame Tempête': 'tempete', Riko: 'riko', 'Solène': '-', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Une île très polie
      ...plage, fondu: .6, debut: .8, persos: { mer: mer(), fourbi: fourbi([0, .15, .42]) },
      script: [
        { titre: 'L\'île que l\'on tria', petit: 'L\'école de Riko · Saison 5, épisode 30', d: 4 }, { plan: ['fourbi'], type: 'large', zoom: .85, avance: .14 }, { attend: 3.8 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['fourbi'], type: 'taille', zoom: 1.05 }, { humeur: 'fourbi', est: 'joie' }, { dit: 'f1', a: false, pause: .3 }, { humeur: 'fourbi', est: 'content' }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'fourbi', est: 'triste' }, { dit: 'f2', a: false, pause: .5 },
      ] },
    { // 2. On ne la souffle pas, on la trie
      ...plage, persos: { fourbi: fourbi([0, -.75], { h: 1.05 }), tempete: tempete([.92, .1]), riko: prof('riko', [-.9, .1]) },
      script: [
        { regarde: 'tempete', vers: 0 }, { regarde: 'riko', vers: 'tempete' }, { plan: ['riko', 'fourbi', 'tempete'], type: 'taille', zoom: .95 }, { humeur: 'fourbi', est: 'surpris' }, { dit: 't1', a: false, pause: .3 }, { dit: 'i1', a: 'tempete', geste: 'Non_Doigt', pause: .3 }, { humeur: 'tempete', est: 'surpris' }, { regarde: 'riko', vers: 0 }, { humeur: 'fourbi', est: 'content' }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { // 3. Verre, papier, chaussette
      ...plage, persos: { fourbi: fourbi([0, -.85, .5], { h: 1.15 }), bacs: bacs([0, .15]), lina: eleve('lina', [-2.7, .15]), noe: eleve('noe', [2.7, .15]) },
      script: [
        { plan: [[-1, 0], [1, 0]], type: 'taille', zoom: .95 }, { va: 'lina', a: [-1.12, .15], d: 1.3 }, { va: 'noe', a: [1.12, .15], d: 1.3 }, { attend: 1.2 }, { regarde: ['lina', 'noe'], vers: 0 }, { geste: 'lina', nom: 'S_Tend' }, { humeur: 'bacs', est: 'b1', retard: 1 }, { humeur: 'bacs', est: 'b2', retard: 3 }, { humeur: 'fourbi', est: 'colline', retard: 3 }, { son: son('jeu-ouvre'), v: .3, retard: 1 }, { dit: 'n3', a: false, pause: .2 }, { dit: 'o1', a: false, geste: 'Rire', pause: .1 }, { humeur: 'fourbi', est: 'joie' }, { dit: 'f3', a: false, pause: .3 }, { humeur: 'bacs', est: 'b3' }, { humeur: 'fourbi', est: 'tabouret', retard: 2 }, { dit: 'n4', a: false, pause: .5 },
      ] },
    { // 4. Où est-ce que je serai ?
      ...plage, persos: { fourbi: fourbi([.5, .3], { h: .72, etat: 'tabouret', nu: true, humeur: 'triste' }), riko: prof('riko', [-.6, .1]) },
      script: [
        { humeur: 'fourbi', est: 'triste' }, { plan: ['riko', 'fourbi'], type: 'taille', zoom: .95 }, { regarde: 'riko', vers: 'fourbi' }, { dit: 'f4', a: false, pause: .4 }, { mot: 'un cahier', sur: 'riko', d: 1.6, retard: 1.1, fond: '#d9e8ff' }, { dit: 'i2', a: 'fourbi', geste: 'Parle_Explique', pause: .3 }, { plan: ['fourbi'], type: 'taille', zoom: 1.35 }, { humeur: 'fourbi', est: 'surpris' }, { attend: .4 }, { humeur: 'fourbi', est: 'joie', retard: 1.6 }, { dit: 'f5', a: false, pause: .4 }, { humeur: 'fourbi', est: 'vide', retard: .8 }, { fx: 'lucioles', sur: 'fourbi', R: .8, h: 1, n: 22, d: 6 }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { // 5. L'escalier
      ...plage, persos: { mer: objet('mer_s05', [0, .35], { H: .85 }), escalier: objet('escalier_s05e30', [-.05, .35], { h: 1.12, tetu: true }), noe: eleve('noe', [-1.05, .3, 1.07]), lina: eleve('lina', [-.6, .38, 1.07]) },
      script: [
        { plan: [[-1, .3], [1.1, .3]], type: 'taille', zoom: 1, avance: .1 }, { son: effet('pluie'), v: .1 }, { fx: 'lucioles', sur: 'escalier', R: 1.2, h: 1.4, n: 18, d: 9 }, { dit: 'n6', a: false, pause: .3 }, { regarde: ['lina', 'noe'], vers: 0 }, { dit: 'l2', a: false, geste: 'Surprise', pause: .4 },
      ] },
    { // 6. Du courrier
      ...plage, persos: { fourbi: objet('bouteille_s05', [-.1, .35], { mot: 'Lettre', h: .85, tetu: false, borne: 40 }), lina: eleve('lina', [-.95, .1]), tempete: tempete([.85, .1]) },
      script: [
        { regarde: ['lina', 'tempete'], vers: 'fourbi' }, { regarde: 'fourbi', vers: 0 }, { plan: ['lina', 'fourbi', 'tempete'], type: 'taille', zoom: .95 }, { humeur: 'fourbi', est: 'joie' }, { dit: 'f6', a: false, pause: .4 }, { son: son('carte'), v: .5 }, { fx: 'lucioles', sur: 'fourbi', R: .7, h: 1.2, n: 20, d: 6 }, { dit: 's1', a: false, pause: .5 }, { regarde: 'tempete', vers: 0 }, { humeur: 'tempete', est: 'content' }, { dit: 't2', a: false, pause: .3 }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { // 7. Une marche après l'autre
      ...plage, persos: { mer: objet('mer_s05', [0, .35], { H: .85 }), escalier: objet('escalier_s05e30', [-.05, .35], { h: 1.12, tetu: true }), noe: eleve('noe', [-.6, .38, 1.07]), lina: eleve('lina', [-1.05, .3, 1.07]) },
      script: [
        { plan: [[-1, .3], [1.1, .3]], type: 'taille', zoom: 1, avance: .1 }, { va: 'noe', a: [.12, .38, .72], d: 3.4, retard: .6 }, { va: 'lina', a: [-.44, .38, .98], d: 3.4, retard: 1 }, { va: 'noe', a: [.7, .38, .37], d: 3.6, retard: 4 }, { va: 'lina', a: [.12, .38, .72], d: 3.6, retard: 4.4 }, { fx: 'lucioles', sur: 'escalier', R: 1.2, h: 1.4, n: 18, d: 12 }, { dit: 'n7', a: false, pause: .8 }, { titre: 'À bientôt sous la mer !', petit: 'Fin de la cinquième saison', d: 4 }, { attend: 4 },
      ] },
  ],
}
