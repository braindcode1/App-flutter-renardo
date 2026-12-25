// Saison 3, épisode 9 : La colline du facteur (leçon 291 : le plan incliné).
import { decor, eleve, carte, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const vil = { decor: decor('village-champignons', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e09', place, o), fac = (p, o = {}) => objet('bourdon18', p, { h: .62, n: 1, borne: 40, dodo: 3, tetu: false, ...o }), hul = (p, o = {}) => carte('hulotte', .8, p, o)
export default {
  titre: 'La colline du facteur', voix: REPLIQUES + '/s03e09', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Bourdon: 'fac', 'Papi Hulot': 'hul', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...vil, fondu: .6, debut: .8, persos: { col: O('colline', [-.35, -.3]), fac: fac([-3, .3]), colis: O('colis', [-2.35, .3], { force: [4, 9] }) }, // 1. Un facteur et un escalier
      script: [
        { titre: 'La colline du facteur', petit: 'L\'école de Riko · Saison 3 · Épisode 9', d: 4 }, { plan: [[-1, 0, 1], [1.9, 0, 1.6]], type: 'taille', avance: .12 }, { son: effet('abeille'), v: .3, retard: 2 }, { va: 'fac', a: [-1.75, .3], d: 5, retard: 2 }, { va: 'colis', a: [-1.1, .3], d: 5, retard: 2 }, { attend: 3.6 }, { plan: ['fac', 'colis', [1.6, 0, 1.6]], type: 'taille', suit: true }, { dit: 'n1', a: false, pause: .2 }, { regarde: 'fac', vers: 5 }, { plan: ['fac', 'colis'], type: 'moyen' }, { dit: 'b1', a: false, pause: .4 }, { plan: [[.2, 0, 1], [1.9, 0, 1.9]], type: 'taille' }, { attend: 1.6 },
      ] },
    { ...vil, persos: { col: O('colline', [-.35, -.1]), fac: fac([-1.55, -.3]), colis: O('colis', [-.9, -.3]) }, // 2. À la troisième marche
      script: [
        { plan: ['fac', 'colis', [1.6, 0, 1.6]], type: 'taille' }, ...[0, 1, 2].flatMap(i => { const x = -.62 + i * .25 + .02, y = .15 * (i + 1); return [{ va: 'colis', a: [x, -.3, y], d: .45, retard: .4 + i * 1.7 }, { va: 'fac', a: [x - .62, -.3, Math.max(0, y - .37)], d: .45, retard: .7 + i * 1.7 }, { son: son('tampon'), v: .6, retard: .85 + i * 1.7 }] }), { plan: ['fac', 'colis'], type: 'moyen', suit: true, retard: 1.6 }, { dit: 'n2', a: false, pause: .4 }, { va: 'fac', a: [-.1, -.3, .85], d: .6 }, { attend: .7 }, { regarde: 'fac', vers: 5 }, { plan: ['fac', 'colis'], type: 'moyen' }, { dit: 'b2', a: false, pause: .5 },
      ] },
    { ...vil, persos: { col: O('colline', [-.35, -.1]), colis: O('colis', [-1.1, .5], { force: [2.6, 7.6] }), fac: fac([-2.5, .75]), noe: eleve('noe', [-1.72, .5]), lina: eleve('lina', [-3.3, .2]) }, // 3. On pousse, on tire
      script: [
        { regarde: 'noe', vers: 0 }, { plan: ['noe', 'colis'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Hourra', pause: .4 }, { regarde: 'noe', vers: 'colis' }, { geste: 'noe', nom: 'S_Tend' }, { fx: 'poussiere', sur: 'noe', R: .5, h: .3, n: 18, d: 4 }, { son: son('tampon'), v: .35, retard: .4 }, { son: son('tampon'), v: .35, retard: 1.3 }, { son: son('tampon'), v: .35, retard: 2.2 }, { dit: 'o4', a: false, pause: .5 }, { va: 'lina', a: [-.25, .75], d: 2.2 }, { regarde: 'noe', vers: 'lina' }, { plan: ['fac', 'noe', 'colis', 'lina'], type: 'taille', suit: true }, { dit: 'o1', a: 'lina', geste: 'S_Tend', pause: 1.2 }, { regarde: 'lina', vers: 'col' }, { attend: .8 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Idee', pause: .4 },
      ] },
    { ...vil, persos: { col: O('colline', [-.35, -.1], { rampe: 3.2 }), lina: eleve('lina', [-2.35, .35]), noe: eleve('noe', [-2.95, .15]) }, // 4. Une planche en pente
      script: [
        { regarde: 'lina', vers: 'col' }, { regarde: 'noe', vers: 'col' }, { plan: ['lina', [1.7, 0, 1.6]], type: 'taille' }, { dit: 'l1', a: false, geste: 'PresenterADroite', pause: .4 }, { son: son('construit'), v: .6, retard: -.6 }, { plan: [[-1.9, 0, 1], [1.9, 0, 1.6]], type: 'taille', avance: .08 }, { mot: 'Escalier : court, mais dur', sur: 'col', d: 2.6, fond: '#ffd3c4', retard: .2 }, { attend: 2.9 }, { mot: 'Pente : long, mais doux', sur: 'col', d: 2.8, fond: '#cdeccf' }, { son: son('etoile-2'), v: .4 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...vil, persos: { col: O('colline', [-.35, -.1], { rampe: -1 }), colis: O('colis', [-1.4, .48, .23]), fac: fac([-2.05, .48, .03]), lina: eleve('lina', [-2.75, .95]), noe: eleve('noe', [-3.3, .55]) }, // 5. Le colis monte
      script: [
        { va: 'colis', a: [.75, .48, .92], d: 9.5, retard: .6 }, { va: 'fac', a: [.1, .48, .72], d: 9.5, retard: .6 }, { son: effet('abeille'), v: .25 }, { plan: ['noe', 'fac', 'colis', [1.6, 0, 1.6]], type: 'taille' }, { regarde: 'noe', vers: 'fac' }, { regarde: 'lina', vers: 'fac' }, { va: 'lina', a: [-2.3, 1.1], d: 1.4, retard: 2 }, { attend: .8 }, { dit: 'n4', a: false, pause: .2 }, { plan: ['fac', 'colis'], type: 'moyen', suit: true }, { dit: 'b3', a: false, pause: .3 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille', suit: true }, { dit: 'l3', a: false, geste: 'S_Parle2', pause: .3 }, { va: 'colis', a: [1.05, .3, .92], d: .8 }, { va: 'fac', a: [.5, .4, .92], d: 1 }, { plan: ['fac', 'colis', [1.9, 0, 1.6]], type: 'taille', suit: true }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...vil, persos: { col: O('colline', [-1.4, -.6, -.92], { rampe: -1 }), fac: fac([-.25, .2]), colis: O('colis', [.4, .2], { ouvre: 11.4 }), hul: hul([1.15, .05], joie), lina: eleve('lina', [-.9, 0]) }, // 6. Papi Hulot ouvre son colis
      script: [
        { son: effet('sonnette'), v: .4 }, { regarde: 'hul', vers: 'colis' }, { plan: ['fac', 'colis', 'hul'], type: 'taille' }, { attend: .9 }, { regarde: 'fac', vers: 5 }, { dit: 'b4', a: 'hul', pause: .3 }, { regarde: 'hul', vers: 0 }, { plan: ['hul'], type: 'taille' }, { dit: 'h1', a: false, geste: 'Applaudit', pause: .6 }, { plan: ['fac', 'colis', 'hul'], type: 'taille', dy: .12 }, { son: son('papier'), v: .6, retard: .2 }, { son: son('etoile-3'), v: .5, retard: .8 }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'fac', vers: 'colis' }, { regarde: 'lina', vers: 'colis' }, { humeur: 'lina', est: 'surpris' }, { plan: ['lina', 'fac', 'colis', 'hul'], type: 'taille' }, { mot: '…', sur: 'fac', d: 1.4 }, { attend: 1.6 }, { regarde: 'hul', vers: 0 }, { plan: ['hul'], type: 'taille' }, { dit: 'h2', a: false, geste: 'Boude', pause: .4 },
      ] },
    { ...vil, ton: 'soir', persos: { col: O('colline', [-.25, -.35], { rampe: -1 }), fac: fac([-2.3, .8], { dodo: 9 }), noe: eleve('noe', [.25, 1.2], joie), lina: eleve('lina', [.9, 1.1], joie), hul: hul([1.0, .1, .92], joie) }, // 7. Il rit encore
      script: [
        { plan: ['fac', 'noe', 'lina', [1.6, 0, 1.6]], type: 'taille' }, { dit: 'o3', a: 'fac', geste: 'Rire', pause: .2 }, { geste: 'lina', nom: 'Rire' }, { mot: 'Bzz, bzz, bzz !', sur: 'fac', d: 2.6, fond: '#ffe07a' }, { son: effet('abeille'), v: .4 }, { plan: ['fac'], type: 'moyen', avance: .1, retard: 2 }, { dit: 'n7', a: false, pause: .5 }, { va: 'hul', a: [.75, .13, .92], d: .6 }, { va: 'hul', a: [-1.3, .13, .26], d: 2.4 }, { plan: ['fac', 'noe', 'lina', [1.6, 0, 1.6]], type: 'taille' }, { mot: 'Youhou !', sur: 'hul', d: 1.8, fond: '#cdeccf', retard: .6 }, { attend: 2.6 }, { fx: 'lucioles' }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 10 : la luciole de métal', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
