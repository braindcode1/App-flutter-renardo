// Saison 6, épisode 13 : Le petit mot magique du batelier (leçon 240 : la politesse).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, rive = { decor: decor('riviere', .56) }, W = -1.05, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), crabe = (p, o = {}) => bete('crabe', .62, p, { tetu: false, borne: 60, ...o }), poulpe = (p, o = {}) => objet('poulpe_s06', p, { tetu: false, borne: 60, ...o })
const capy = (p, o = {}) => bete('capybara', .92, p, { tetu: false, borne: 60, ...o }), eau = (o = {}) => ({ fleuve: objet('fleuve_s06', [0, W - .1], { p: 1.7, l: 11, ...o }), ros1: objet('roseaux_s06', [-2.1, W + .55], { d: 1 }), ros2: objet('roseaux_s06', [2.3, W + .5], { d: 5 }) })
const barque = (o = {}, x = 0) => ({ barque: objet('barque_s06', [x, W, .03], o), capy: capy([x - .45, W, .1], { ry: 10, ...(o.capy || {}) }) })
export default {
  titre: 'Le petit mot magique du batelier', voix: REPLIQUES + '/s06e13', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', Batelier: 'capy', 'Solène': 'solene' },
  scenes: [
    { // 1. Il attend quelque chose
      ...rive, fondu: .6, debut: .8, persos: { ...eau(), ...barque(), lina: eleve('lina', [2.8, .0], { borne: 78 }), noe: eleve('noe', [3.4, .1], { borne: 78 }) },
      script: [
        { son: local('eau'), v: .2 }, { titre: 'Le petit mot magique du batelier', petit: 'L\'école de Riko · Saison 6, épisode 13', d: 4 }, { plan: [[-1, W, 1], [1, W, 1]], type: 'large', zoom: .95, avance: .2 }, { attend: 4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'lina', a: [.45, .0], d: 2.4 }, { va: 'noe', a: [1.05, .1], d: 2.4 }, { plan: [[-1, 0, 1], [1, -.4, 1]], type: 'large', zoom: .95 }, { attend: 2.5 }, { regarde: ['lina', 'noe'], vers: 'capy' }, { plan: ['capy'], type: 'taille', avance: .12 }, { attend: .9 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 2. Un ticket ? Un gâteau ?
      ...rive, persos: { ...eau(), ...barque({ capy: { ry: 30 } }), noe: eleve('noe', [.5, -.1], { borne: 78, ry: -78 }), poulpe: poulpe([3, .3]), crabe: crabe([3.6, .35]), tempete: tempete([4.6, .1]) },
      script: [
        { regarde: 'noe', vers: 'capy' }, { regarde: 'capy', vers: 'noe' }, { plan: ['capy', 'noe'], type: 'taille' }, { geste: 'capy', nom: 'Non', }, { dit: 'o1', a: 'capy', geste: 'S_Tend', pause: .2 }, { geste: 'capy', nom: 'Non' }, { attend: 1.3 }, { va: 'poulpe', a: [1.9, -.1], d: 2 }, { va: 'crabe', a: [.75, .45], d: 2 }, { va: 'noe', a: [-1.6, .1], d: 1.8 }, { va: 'tempete', a: [1.15, -.05], d: 2.6 }, { plan: [[-1.3, .1, 1], [1.7, .1, 1]], type: 'large', zoom: .9 }, { attend: 2.5 }, { humeur: 'tempete', est: 'fache' }, { regarde: ['tempete', 'poulpe', 'crabe', 'noe'], vers: 'capy' }, { plan: ['tempete', 'capy'], type: 'large', zoom: .85 }, { dit: 't1', a: 'capy', pause: .1 }, { son: effet('vent'), v: .5 }, { humeur: 'barque', est: 'recule' }, { va: 'capy', a: [-1.05, W, .1], d: 1.3 }, { son: local('pouet'), v: .4, retard: .3 }, { attend: 1.4 }, { regarde: 'capy', vers: 'tempete' }, { plan: [[-1.3, W, .9], [.55, W, .9]], type: 'large', zoom: .85 }, { dit: 'n3', a: false, pause: .3 },
      ] },
    { // 3. Dix-sept langues
      ...rive, persos: { ...eau(), ...barque(), noe: eleve('noe', [-1.1, .3], { borne: 150, ry: 150 }), poulpe: poulpe([1.35, .1], { borne: 150, ry: 190 }), crabe: crabe([.05, .5], { borne: 180, ry: 180 }), tempete: tempete([.6, .0], { borne: 90, ry: -80, humeur: 'fache' }), lina: eleve('lina', [2.8, .75]) },
      script: [
        { plan: [[-1.1, .2, 1], [1.35, .2, 1.1]], type: 'large', zoom: .95, avance: .15 }, { geste: 'noe', nom: 'LeverLesBras' }, { geste: 'crabe', nom: 'Hourra' }, { mot: 'Vite !', sur: 'noe', d: 1.4, fond: '#ffd7d0' }, { mot: '¡Rápido!', sur: 'poulpe', d: 1.5, retard: .7, fond: '#ffe9b8' }, { mot: 'Schnell!', sur: 'crabe', d: 1.5, retard: 1.5, fond: '#d8f5c8' }, { mot: 'Hurry up!', sur: 'tempete', d: 1.6, retard: 2.3, fond: '#cfe9fb' }, { mot: 'Presto!', sur: 'noe', d: 1.4, retard: 3.1, fond: '#ffd7d0' }, { dit: 'n4', a: false, pause: .4 }, { plan: ['capy'], type: 'taille', avance: .08 }, { geste: 'capy', nom: 'Bailler' }, { attend: 1.6 }, { va: 'lina', a: [1.35, .75], d: 1.6 }, { plan: [[.2, .4, 1], [1.5, .7, 1]], type: 'large', zoom: .9 }, { attend: 1.7 }, { regarde: 'lina', vers: 'tempete' }, { regarde: ['tempete', 'poulpe', 'crabe', 'noe'], vers: 'lina' }, { dit: 'l1', a: 'tempete', geste: 'Reflechit', pause: .3 },
      ] },
    { // 4. Bonjour
      ...rive, persos: { ...eau(), ...barque({ capy: { ry: 40 } }), lina: eleve('lina', [.55, -.15], { borne: 58, ry: -58 }), noe: eleve('noe', [1.15, .1], { borne: 76, ry: -76 }) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'capy' }, { regarde: 'capy', vers: 'lina' }, { plan: ['capy', 'lina'], type: 'taille', avance: .06 }, { attend: .4 }, { dit: 'l2', a: 'capy', geste: 'Saluer', pause: .4 }, { son: son('etoile-2'), v: .4 }, { regarde: 'capy', vers: 0 }, { plan: ['capy'], type: 'taille', avance: .15 }, { geste: 'capy', nom: 'Surpris' }, { attend: .5 }, { dit: 'n5', a: false, pause: .3 }, { regarde: 'capy', vers: 'lina' }, { humeur: 'capy', est: 'joie' }, { dit: 'b1', a: 'lina', pause: .3 }, { plan: ['capy', 'lina', 'noe'], type: 'large', zoom: .9 }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'o2', a: 'capy', geste: 'Hourra', pause: .3 },
      ] },
    { // 5. Il reste une place
      ...rive, persos: { ...eau(), ...barque({ capy: { ry: 30, humeur: 'joie' } }), lina: eleve('lina', [.05, W, .1], joie), noe: eleve('noe', [.5, W - .05, .1], joie), tempete: tempete([1.75, .1], { humeur: 'triste', borne: 90, ry: -70 }) },
      script: [
        { regarde: ['lina', 'noe', 'capy'], vers: 'tempete' }, { regarde: 'tempete', vers: 'capy' }, { plan: [[-.8, W, 1], [1.8, 0, 1]], type: 'large', zoom: .9, avance: .1 }, { attend: 1 }, { plan: ['tempete'], type: 'taille' }, { dit: 't2', a: 'capy', pause: .5 }, { plan: ['capy', 'lina', 'noe'], type: 'large', zoom: .85 }, { dit: 'b2', a: 'tempete', pause: .3 }, { humeur: 'tempete', est: 'content' }, { plan: ['tempete'], type: 'taille' }, { attend: 1 },
      ] },
    { // 6. La traversée
      ...rive, persos: { fleuve: objet('fleuve_s06', [0, -.3], { p: 3.2, l: 12 }), r1: objet('roseaux_s06', [0, -1.6], { v: .55, d: 0 }), r2: objet('roseaux_s06', [0, -1.6], { v: .55, d: 2.7 }), r3: objet('roseaux_s06', [0, .85], { v: .75, d: 5.2 }), barque: objet('barque_s06', [0, -.4, .03], { humeur: 'rame' }), capy: capy([-.62, -.4, .1], { ry: 25, humeur: 'joie' }), lina: eleve('lina', [-.2, -.42, .1], { ...joie, borne: 55 }), noe: eleve('noe', [.2, -.4, .1], { ...joie, borne: 55 }), tempete: tempete([.66, -.72, .16], { humeur: 'content' }) },
      script: [
        { son: local('eau'), v: .3 }, { plan: ['barque', [0, -.4, 1.2]], type: 'large', zoom: 1, avance: .12 }, { attend: 1 }, { geste: 'noe', nom: 'Saluer' }, { dit: 'n6', a: false, pause: .3 }, { plan: ['capy', 'lina', 'noe', 'tempete'], type: 'large', zoom: .8 }, { geste: 'lina', nom: 'Applaudir' }, { dit: 'n7', a: false, pause: .6 },
      ] },
    { // 7. Au revoir
      ...rive, ton: 'soir', persos: { ...eau(), ...barque({ capy: { ry: 20, humeur: 'joie' } }), lina: eleve('lina', [.5, .1], { borne: 74, ry: -74, ...joie }), noe: eleve('noe', [1.1, .2], { borne: 74, ry: -74, ...joie }) },
      script: [
        { plan: [[-.9, W, 1], [1.3, .1, 1]], type: 'large', zoom: .92, avance: .1 }, { regarde: 'capy', vers: 'lina' }, { geste: 'capy', nom: 'Saluer' }, { dit: 'b3', a: 'lina', pause: .2 }, { geste: 'lina', nom: 'Saluer' }, { geste: 'noe', nom: 'Coucou' }, { attend: 1.4 }, { regarde: 'capy', vers: 0 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 14 : la cour sans règles', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
