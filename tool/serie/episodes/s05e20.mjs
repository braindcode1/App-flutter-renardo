// Saison 5, épisode 20 : Le sucre cassé en mille (leçon 515 : la masse totale ne change pas quand on garde tous les morceaux).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const place = { decor: decor('marche', .56) }, pain = (p, o = {}) => objet('pain_s05e20', p, { h: .62, tetu: false, borne: 60, ...o }), bal = (p, o = {}) => objet('balance_s05e20', p, { h: .92, tetu: true, borne: 60, ...o }), mou = (p, o = {}) => objet('mouche_s05e20', p, { h: .2, tetu: false, borne: 60, ...o }), tas = (p, o = {}) => objet('pain_s05e20', p, { tas: true, h: .5, tetu: false, borne: 60, humeur: 'triste', ...o })
const marchand = (p, o = {}) => objet('bonhomme_s05e17', p, { h: 1.2, corps: '#c7562e', tablier: '#f3e2c0', moustache: '#4a2c1a', cheveux: '#4a2c1a', chapeau: 'beret', couvre: '#2f5fa8', humeur: 'content', borne: 40, tetu: false, ...o })
export default {
  titre: 'Le sucre cassé en mille', voix: REPLIQUES + '/s05e20', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', 'Pain de sucre': 'pain', Marchand: 'marchand', Balance: 'balance', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Un monument
      ...place, fondu: .6, debut: .8, persos: { balance: bal([-.12, 0]), pain: pain([-.12, 0, .905]), marchand: marchand([2.7, -.1]) },
      script: [
        { titre: 'Le sucre cassé en mille', petit: 'L\'école de Riko · Saison 5, épisode 20', d: 4 }, { plan: ['pain', 'balance'], type: 'taille', zoom: 1.1, avance: .15 }, { humeur: 'balance', est: 'g1000' }, { attend: 3.9 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['pain'], type: 'taille', zoom: .95 }, { dit: 'p1', a: false, pause: .4 }, { va: 'marchand', a: [.82, .05], d: 1.5 }, { attend: 1.3 }, { plan: ['balance', 'marchand', 'pain'], type: 'taille', zoom: .9 }, { attend: .4 }, { regarde: 'marchand', vers: 'pain' }, { humeur: 'marchand', est: 'joie' }, { dit: 'm1', a: 'pain', pause: .3 }, { humeur: 'balance', est: 'joie' }, { plan: ['balance'], type: 'taille', zoom: .95 }, { dit: 'b1', a: false, pause: .4 },
      ] },
    { // 2. Une toute petite mouche
      ...place, persos: { balance: bal([0, -.15], { g: 1000 }), pain: pain([0, -.15, .905]), mouche: mou([1.7, .1, 1.5], { vole: true }), marchand: marchand([.98, -.1], { humeur: 'content' }), noe: eleve('noe', [-1.0, -.1]) },
      script: [
        { regarde: ['noe', 'marchand'], vers: 'pain' }, { va: 'mouche', a: [-.42, .1, 1.05], d: 1.8 }, { plan: ['noe', 'balance', 'pain'], type: 'taille', zoom: .95 }, { attend: 1.9 }, { plan: ['mouche'], type: 'taille', zoom: 1.6 }, { dit: 'n2', a: false, pause: 0 }, { humeur: 'mouche', est: 'eternue' }, { attend: .9 }, { son: effet('faux-depart'), v: .3 }, { plan: ['balance', 'pain'], type: 'taille', zoom: 1.05 }, { va: 'pain', a: [0, .55, 0], d: .7 }, { humeur: 'balance', est: 'g0' }, { humeur: 'balance', est: 'surpris' }, { attend: .5 }, { humeur: 'pain', est: 'casse' }, { humeur: 'pain', est: 'surpris' }, { son: effet('porte'), v: .5 }, { fx: 'poussiere', sur: 'pain', R: .6, h: .6, n: 34, d: 2, couleur: '#ffffff' }, { attend: 1.3 }, { plan: ['pain'], type: 'taille', zoom: 1.3 }, { dit: 'p2', a: false, pause: .3 }, { plan: ['noe', 'balance', 'marchand', 'pain'], type: 'taille' }, { regarde: ['noe', 'marchand'], vers: 'pain' }, { humeur: 'marchand', est: 'surpris' }, { dit: 'o1', a: false, geste: 'Surpris', pause: .4 },
      ] },
    { // 3. Il y en a moins
      ...place, persos: { pain: tas([-.08, .35], { h: .62 }), marchand: marchand([.72, 0], { humeur: 'mefiant' }), lina: eleve('lina', [-2.5, 0]) },
      script: [
        { va: 'lina', a: [-.78, .05], d: 1.6 }, { regarde: 'marchand', vers: 'pain' }, { plan: ['marchand', 'pain'], type: 'taille', zoom: .95 }, { attend: .4 }, { dit: 'm2', a: false, pause: .3 }, { plan: ['pain'], type: 'taille', zoom: 1.15 }, { dit: 'p3', a: false, pause: .5 }, { plan: ['lina', 'pain', 'marchand'], type: 'taille', zoom: .92 }, { regarde: 'lina', vers: 'marchand' }, { dit: 'l1', a: 'marchand', geste: 'Idee', pause: .3 }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'S_Tend', pause: .2 }, { attend: .7 },
      ] },
    { // 4. Je pèse
      ...place, persos: { balance: bal([0, -.1]), pain: tas([-.55, .55]), noe: eleve('noe', [-.95, .1]), lina: eleve('lina', [.95, .1]), mouche: mou([.5, .6]), },
      script: [
        { regarde: ['noe', 'lina'], vers: 'pain' }, { plan: ['noe', 'balance', 'lina'], type: 'taille', zoom: .95 }, { geste: 'noe', nom: 'MontrerEnBas' }, { dit: 'o2', a: 'pain', pause: .1 }, { va: 'pain', a: [-.3, .3, 1.15], d: .9 }, { va: 'pain', a: [0, -.1, .905], d: .7, retard: .9 }, { dit: 'n3', a: false, pause: .3 }, { regarde: ['noe', 'lina', 'mouche'], vers: 'balance' }, { plan: ['balance', 'pain'], type: 'taille', zoom: 1 }, { dit: 'b2', a: false, pause: .3 }, { humeur: 'balance', est: 'mefiant' }, { humeur: 'balance', est: 'g998' }, { son: effet('compte-a-rebours'), v: .3 }, { attend: 1.5 }, { dit: 'b3', a: false, pause: .4 },
      ] },
    { // 5. La moustache
      ...place, persos: { balance: bal([-.42, -.15], { g: 998, humeur: 'mefiant' }), pain: tas([-.42, -.15, .905]), marchand: marchand([.6, .15], { humeur: 'content' }), miettes: objet('miettes_s05e20', [.6, .43, .68], { h: .06, tetu: true }), mouche: mou([-.45, .7]) },
      script: [
        { plan: ['balance', 'marchand', 'mouche'], type: 'taille', zoom: .95 }, { dit: 'n4', a: false, pause: .1 }, { regarde: 'mouche', vers: 'marchand' }, { attend: .5 }, { humeur: 'marchand', est: 'surpris' }, { plan: ['marchand'], type: 'taille', zoom: .72 }, { attend: .8 }, { dit: 'm3', a: false, pause: .4 }, { humeur: 'marchand', est: 'triste' }, { plan: ['balance', 'marchand', 'pain'], type: 'taille', zoom: .95 }, { va: 'miettes', a: [.1, .2, 1.5], d: .6 }, { va: 'miettes', a: [-.42, .02, .96], d: .5, retard: .6 }, { son: son('carte'), v: .5 }, { attend: 1.1 }, { humeur: 'balance', est: 'g1000' }, { humeur: 'balance', est: 'joie' }, { son: son('tampon'), v: .5, retard: .9 }, { attend: 1.2 }, { plan: ['balance', 'pain'], type: 'taille', zoom: 1 }, { dit: 'b4', a: false, pause: .3 }, { humeur: 'pain', est: 'joie' }, { dit: 'n5', a: false, pause: .2 }, { dit: 'c1', a: false, pause: .3 }, { plan: ['pain'], type: 'taille', zoom: 1.15 }, { dit: 'p4', a: false, pause: .4 },
      ] },
    { // 6. Les copains
      ...place, persos: { pain: tas([-.02, .55], { h: .6, humeur: 'joie' }), marchand: marchand([.6, -.15], { humeur: 'content' }), lina: eleve('lina', [-.36, -.45]), noe: eleve('noe', [-.98, -.1]), mouche: mou([.6, .75], { h: .26 }) },
      script: [
        { plan: ['noe', 'lina', 'pain', 'marchand'], type: 'taille', zoom: .92 }, { regarde: ['noe', 'lina'], vers: 'marchand' }, { regarde: 'marchand', vers: 'lina' }, { attend: .3 }, { dit: 'm4', a: 'lina', pause: .2 }, { dit: 'o4', a: 'marchand', geste: 'PouceLeve', pause: .2 }, { dit: 'l3', a: 'marchand', geste: 'Rire', pause: .2 }, { regarde: ['noe', 'lina', 'marchand'], vers: 0 }, { dit: 'n6', a: false, pause: .3 }, { humeur: 'mouche', est: 'eternue' }, { plan: ['pain', 'mouche'], type: 'taille', zoom: 1.25 }, { attend: 1.2 }, { dit: 'p5', a: false, pause: .3 }, { plan: ['noe', 'lina', 'pain', 'marchand'], type: 'taille', zoom: .92 }, { son: effet('applaudissements'), v: .25 }, { titre: 'À dimanche !', petit: 'Épisode 21 : le tailleur de la baleine', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
