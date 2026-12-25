// Saison 4, épisode 23 : Le géant raide (leçon 337 : on s'échauffe environ dix minutes ; chevilles, genoux, épaules, tout doucement).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const mont = { decor: decor('montagne', .6) }, joie = { humeur: 'joie' }
const geant = (place, o = {}) => objet('geant_s04e23', place, { tetu: false, borne: 60, ...o }), pas = (n, t0, e) => Array.from({ length: n }, (_, i) => ({ son: son('tampon'), v: .7, retard: t0 + i * e }))
export default {
  titre: 'Le géant raide', voix: REPLIQUES + '/s04e23', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Géant': 'geant', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...mont, fondu: .6, debut: .8, persos: { geant: geant([0, -.4], { humeur: 'dort' }) }, // 1. Il se réveille
      script: [
        { titre: 'Le géant raide', petit: 'L\'école de Riko · Saison 4 · Épisode 23', d: 4 }, { plan: ['geant'], type: 'moyen', zoom: 1.15 }, { attend: 3.4 }, { mot: 'Rrr… Pfff…', sur: 'geant', d: 1.8 }, { attend: 1.9 }, { humeur: 'geant', est: 'leve' }, { mot: 'Crac !', sur: 'geant', d: 1.2, retard: .5, fond: '#ffe07a' }, { son: son('construit'), v: .5, retard: .5 }, { tremble: .02, d: 1.4 }, { dit: 'n1', a: false, pause: .3 }, { plan: [[0, -.2, 2.05]], type: 'moyen', zoom: .95 }, { dit: 'g1', a: false, pause: .3 },
      ] },
    { ...mont, persos: { geant: geant([-.9, -.4], { humeur: 'raide' }) }, // 2. Trois pas
      script: [
        { plan: ['geant'], type: 'moyen', suit: true }, { va: 'geant', a: [.7, -.4], d: 4.2, retard: .3 }, ...pas(3, .9, 1.35), { tremble: .03, d: 4 }, { fx: 'poussiere', sur: 'geant', R: .9, h: .3, n: 30, d: 4.5 }, { dit: 'n2', a: false, pause: .1 }, { mot: 'Aïe !', sur: 'geant', d: 1.2, fond: '#ffc4b0' }, { humeur: 'geant', est: 'mal' }, { regarde: 'geant', vers: 0 }, { attend: .9 }, { plan: [[.7, -.2, 2.05]], type: 'moyen', zoom: .95 }, { dit: 'g2', a: false, pause: .4 },
      ] },
    { ...mont, persos: { geant: geant([.75, -.6], { humeur: 'mal' }), noe: eleve('noe', [-2.6, .3]), lina: eleve('lina', [-3.2, .15]) }, // 3. Il est froid
      script: [
        { va: 'noe', a: [-.95, .3], d: 1.9 }, { va: 'lina', a: [-.25, .45], d: 2.2 }, { plan: ['noe', 'lina', 'geant'], type: 'moyen', suit: true }, { attend: 2.2 }, { regarde: 'geant', vers: -20 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'o1', a: 'lina', pause: .2 }, { regarde: 'lina', vers: 6 }, { dit: 'l1', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[.75, -.4, 2.05]], type: 'moyen', zoom: .95 }, { regarde: 'geant', vers: -10 }, { dit: 'g3', a: false, pause: .4 },
      ] },
    { ...mont, persos: { geant: geant([.55, -.6], { humeur: 'raide' }), noe: eleve('noe', [-1.15, .3]), lina: eleve('lina', [-.45, .4]) }, // 4. La cheville, le genou, les épaules
      script: [
        { regarde: 'noe', vers: 5 }, { regarde: 'lina', vers: 8 }, { regarde: 'geant', vers: -5 }, { plan: ['noe', 'lina', 'geant'], type: 'moyen' }, { dit: 'n3', a: false, pause: .3 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'S_Parle3', pause: .3 }, { plan: ['noe', 'lina', 'geant'], type: 'moyen', avance: .1 }, { humeur: 'geant', est: 'cheville' }, { geste: 'noe', nom: 'LeverLesBras' }, { geste: 'lina', nom: 'LeverLesBras' }, { dit: 'n4', a: false, avec: true }, { attend: 2.4 }, { humeur: 'geant', est: 'genou' }, { geste: 'noe', nom: 'Coeur' }, ...pas(3, .4, .85).map(s => ({ ...s, v: .3 })), { attend: 2.7 }, { humeur: 'geant', est: 'epaules' }, { son: effet('vent'), v: .4 }, { geste: 'lina', nom: 'Fort' }, { attend: 2.8 },
      ] },
    { ...mont, persos: { geant: geant([0, -.4], { humeur: 'souple', joie: 0 }) }, // 5. Une nouille
      script: [
        { plan: ['geant'], type: 'moyen', avance: .1 }, { son: son('etoile-3'), v: .5 }, { dit: 'n5', a: false, pause: .3 }, { plan: [[0, -.2, 2.05]], type: 'moyen', zoom: .95 }, { dit: 'g4', a: false, pause: .5 },
      ] },
    { ...mont, persos: { geant: geant([-1.15, -.7], { humeur: 'souple', joie: 0 }), noe: eleve('noe', [-.2, .35], joie), lina: eleve('lina', [.5, .25], joie) }, // 6. Il court
      script: [
        { regarde: 'geant', vers: 20 }, { regarde: 'noe', vers: 10 }, { regarde: 'lina', vers: 5 }, { plan: ['geant', 'noe', 'lina'], type: 'moyen' }, { attend: .4 }, { dit: 'g5', a: false, pause: .1 }, { humeur: 'geant', est: 'court' }, { va: 'geant', a: [3.6, -.9], d: 3.6 }, { va: 'noe', a: [3.6, .35], d: 4.8 }, { va: 'lina', a: [4, .25], d: 4.8 }, ...pas(9, .1, .35), { tremble: .03, d: 4 }, { fx: 'poussiere', sur: 'geant', R: 1, h: .4, n: 40, d: 4 }, { dit: 'n6', a: false, avec: true }, { attend: 3.2 },
      ] },
    { decor: decor('ville', .57), persos: { tasses: objet('tasses_s04e23', [0, 0]) }, // 7. Les tasses
      script: [
        { plan: ['tasses'], type: 'moyen', haut: .1 }, { tremble: .02, d: 4 }, { son: effet('applaudissements'), v: .35 }, { dit: 'n7', a: false, pause: .6 },
      ] },
    { ...mont, ton: 'soir', persos: { geant: geant([.55, -.6], { humeur: 'souple', joie: 0 }), noe: eleve('noe', [-1.15, .3], joie), lina: eleve('lina', [-.45, .4], joie) }, // 8. Les lustres
      script: [
        { regarde: 'geant', vers: -10 }, { regarde: 'noe', vers: 10 }, { regarde: 'lina', vers: 5 }, { plan: ['noe', 'lina', 'geant'], type: 'moyen', avance: .08 }, { dit: 'o2', a: false, geste: 'Fort', pause: .3 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 24 : le triathlon des trois torches', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
