// Saison 5, épisode 23 : Le goûter des treize brigands (leçon 149 : partager en parts égales, c'est diviser ; 27 = 13 × 2 + 1).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const grotte = { decor: decor('grotte', .6) }, bande = (p, o = {}) => objet('bande_s05e23', p, { h: .98, tetu: true, borne: 40, ...o }), table = (p, o = {}) => objet('table_s05e23', p, { h: .82, tetu: true, borne: 40, ...o }), bis = (p, o = {}) => objet('biscuit_s05e23', p, { h: .4, tetu: false, borne: 60, ...o })
const chef = (p, o = {}) => objet('bonhomme_s05e17', p, { h: 1.42, corps: '#8a3f3a', ceinture: '#3a2418', boutons: false, cheveux: '#3a2a26', barbe: '#3a2a26', chapeau: 'feutre', couvre: '#2f3350', ruban: '#ffc94a', pantalon: '#4a3a2a', humeur: 'content', borne: 40, tetu: false, ...o })
const petit = (p, o = {}) => objet('bonhomme_s05e17', p, { h: .92, corps: '#3f8f6a', ceinture: '#4a2f1a', boutons: false, cheveux: '#d9743a', chapeau: 'bonnet', couvre: '#e8a92c', pantalon: '#5a4a7a', humeur: 'content', borne: 40, tetu: false, ...o })
export default {
  titre: 'Le goûter des treize brigands', voix: REPLIQUES + '/s05e23', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Chef: 'chef', 'Treizième': 'petit', Biscuit: 'biscuit', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Treize brigands justes
      ...grotte, fondu: .6, debut: .8, persos: { bande: bande([0, -.95]), table: table([0, .1]), chef: chef([-.86, .05]), petit: petit([.82, .2]) },
      script: [
        { titre: 'Le goûter des treize brigands', petit: 'L\'école de Riko · Saison 5, épisode 23', d: 4 }, { plan: ['chef', 'table', 'petit'], type: 'taille', zoom: 1.02, avance: .12 }, { attend: 3.9 }, { dit: 'n1', a: false, pause: .2 }, { plan: ['chef', 'table'], type: 'taille', zoom: .9 }, { regarde: 'chef', vers: 0 }, { dit: 'b1', a: false, pause: .2 }, { humeur: 'bande', est: 'joie' }, { plan: ['table'], type: 'taille', zoom: 1.05 }, { mot: '27 biscuits', sur: 'table', d: 1.6, fond: '#ffe9a8' }, { attend: 1.4 }, { humeur: 'bande', est: 'calme' }, { plan: ['petit'], type: 'taille', zoom: .95 }, { humeur: 'petit', est: 'joie' }, { dit: 't1', a: false, pause: .4 },
      ] },
    { // 2. Un très grand chapeau
      ...grotte, persos: { bande: bande([0, -.95]), table: table([.12, .1]), chef: chef([-.74, .1]), petit: petit([.92, .25]) },
      script: [
        { plan: ['chef'], type: 'taille', zoom: .84 }, { humeur: 'chef', est: 'joie' }, { dit: 'b2', a: false, pause: .3 }, { humeur: 'chef', est: 'surpris' }, { humeur: 'bande', est: 'dispute' }, { son: effet('chien'), v: .12 }, { plan: ['chef', 'bande', 'petit'], type: 'taille', zoom: 1 }, { dit: 'n2', a: false, pause: .1 }, { fx: 'poussiere', sur: 'table', R: 1.3, h: 1.4, n: 40, d: 2.6, couleur: '#d9c2a0' }, { son: effet('porte'), v: .45 }, { humeur: 'petit', est: 'surpris' }, { attend: .5 }, { plan: ['petit', 'table'], type: 'taille', zoom: .9 }, { dit: 't2', a: false, pause: .4 },
      ] },
    { // 3. Chacun son tour
      ...grotte, persos: { bande: bande([0, -.95], { humeur: 'dispute' }), table: table([.1, .05]), chef: chef([.98, -.1], { humeur: 'mefiant' }), noe: eleve('noe', [-2.6, .3]), lina: eleve('lina', [-3, .1]) },
      script: [
        { va: 'noe', a: [-.62, .4], d: 1.6 }, { va: 'lina', a: [-1.15, .05], d: 1.8 }, { attend: 1.7 }, { plan: ['lina', 'noe', 'table', 'chef'], type: 'taille', zoom: .95 }, { humeur: 'bande', est: 'calme' }, { dit: 'o1', a: 'chef', geste: 'Non_Doigt', pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'Idee', pause: .2 }, { dit: 'c1', a: false, pause: .3 }, { humeur: 'chef', est: 'content' }, { plan: ['bande', 'table'], type: 'taille', zoom: 1.35 }, { humeur: 'bande', est: 'b1' }, { humeur: 'table', est: 'n14' }, { dit: 'n3', a: false, pause: .1 }, { humeur: 'bande', est: 'b2' }, { humeur: 'table', est: 'n1' }, { attend: 2.2 }, { plan: ['chef', 'table'], type: 'taille', zoom: .9 }, { humeur: 'chef', est: 'joie' }, { dit: 'b3', a: false, pause: .4 },
      ] },
    { // 4. Et moi ?
      ...grotte, persos: { bande: bande([0, -.95], { b: 2 }), table: table([.02, 0], { n0: 0 }), biscuit: bis([.02, .02, .46], { humeur: 'timide' }), chef: chef([-.82, .05], { humeur: 'joie' }), petit: petit([.84, .2]) },
      script: [
        { plan: ['biscuit'], type: 'taille', zoom: 1.25 }, { attend: .4 }, { dit: 'k1', a: false, pause: .5 }, { humeur: 'chef', est: 'surpris' }, { plan: ['chef', 'biscuit', 'petit'], type: 'taille', zoom: .95 }, { dit: 'n4', a: false, pause: .2 }, { regarde: 'petit', vers: 'biscuit' }, { plan: ['petit', 'biscuit'], type: 'taille', zoom: .9 }, { dit: 't3', a: false, pause: .1 }, { mot: '27 = 13 × 2 + 1', sur: 'biscuit', d: 2.4, fond: '#ffe9a8' }, { attend: 1 }, { humeur: 'chef', est: 'joie' }, { plan: ['chef', 'biscuit'], type: 'taille', zoom: .88 }, { regarde: 'chef', vers: 'biscuit' }, { dit: 'b4', a: false, pause: .2 }, { humeur: 'biscuit', est: 'surpris' }, { plan: ['petit', 'biscuit'], type: 'taille', zoom: .9 }, { dit: 't4', a: 'chef', pause: .3 }, { humeur: 'chef', est: 'mefiant' }, { humeur: 'biscuit', est: 'timide' }, { plan: ['chef', 'biscuit'], type: 'taille', zoom: .8 }, { dit: 'n5', a: false, pause: .6 },
      ] },
    { // 5. Un cadeau
      ...grotte, persos: { bande: bande([0, -.95], { b: 2 }), table: table([-.05, -.05], { n0: 0 }), biscuit: bis([-.05, -.03, .46]), chef: chef([-.84, .05]), noe: eleve('noe', [.72, .25]) },
      script: [
        { regarde: 'noe', vers: 'biscuit' }, { plan: ['biscuit'], type: 'taille', zoom: 1.35 }, { dit: 'n6', a: false, pause: .3 }, { humeur: 'biscuit', est: 'joie' }, { dit: 'k2', a: false, pause: .3 }, { plan: ['chef', 'biscuit', 'noe'], type: 'taille', zoom: .92 }, { regarde: 'chef', vers: 'noe' }, { dit: 'b5', a: 'noe', pause: .2 }, { va: 'biscuit', a: [.27, .42, .52], d: .9 }, { attend: .9 }, { regarde: 'noe', vers: 'chef' }, { dit: 'o2', a: 'chef', geste: 'S_Tend', pause: .2 }, { plan: ['biscuit', 'noe'], type: 'taille', zoom: .82 }, { dit: 'k3', a: false, pause: .3 }, { fx: 'coeur', sur: 'noe', R: .4, h: 1, n: 8, d: 2 }, { attend: .6 },
      ] },
    { // 6. Une réputation
      ...grotte, persos: { bande: bande([0, -.95], { b: 2, humeur: 'joie' }), chef: chef([-.5, -.05]), petit: petit([.18, .35]), noe: eleve('noe', [.82, .1]), lina: eleve('lina', [-1.12, .15]) },
      script: [
        { plan: ['lina', 'chef', 'petit', 'noe'], type: 'taille', zoom: .9 }, { dit: 'n7', a: false, pause: .3 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .2 }, { humeur: 'bande', est: 'calme' }, { plan: ['chef'], type: 'taille', zoom: .84 }, { humeur: 'chef', est: 'mefiant' }, { dit: 'b6', a: false, pause: .4 }, { plan: ['petit'], type: 'taille', zoom: .95 }, { humeur: 'petit', est: 'joie' }, { dit: 't5', a: false, pause: .2 }, { humeur: 'chef', est: 'surpris' }, { son: effet('sonnette'), v: .35 }, { plan: ['lina', 'chef', 'petit', 'noe'], type: 'taille', zoom: .9 }, { attend: .7 }, { humeur: 'bande', est: 'joie' }, { dit: 'l2', a: false, geste: 'Rire', pause: .2 }, { humeur: 'chef', est: 'joie' }, { son: effet('applaudissements'), v: .25 }, { titre: 'À dimanche !', petit: 'Épisode 24 : la pizza de la discorde', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
