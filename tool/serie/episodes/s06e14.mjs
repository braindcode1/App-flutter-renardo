// Saison 6, épisode 14 : La cour sans règles (leçon 239 : les règles de la classe).
import { decor, eleve, prof, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, cour = { decor: decor('ecole-foret', .6) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), poulpe = (p, o = {}) => objet('poulpe_s06', p, { tetu: false, borne: 60, ...o }), lapin = (p, o = {}) => bete('lapereau', .72, p, { tetu: false, borne: 60, ...o })
const panneau = (h, p = [0, -.95]) => objet('panneau_s06', p, { humeur: h }), balle = (p, o = {}) => objet('ballecour_s06', p, o)
export default {
  titre: 'La cour sans règles', voix: REPLIQUES + '/s06e14', musique: musique('course'), volume: .26,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Flore: 'flore', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Le vent emporte les règles
      ...cour, fondu: .6, debut: .8, persos: { panneau: panneau('5'), noe: eleve('noe', [2.8, .1]), lina: eleve('lina', [3.3, .0]) },
      script: [
        { titre: 'La cour sans règles', petit: 'L\'école de Riko · Saison 6, épisode 14', d: 4 }, { plan: ['panneau'], type: 'large', zoom: 1.05, avance: .15 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .1, retard: 0 }, { son: effet('vent'), v: .6 }, { humeur: 'panneau', est: 'vole' }, { attend: 1.8 }, { va: 'noe', a: [-.35, .1], d: 1.8 }, { va: 'lina', a: [.45, .0], d: 1.8 }, { plan: [[-.5, .1, 1], [.6, .1, 1]], type: 'large', zoom: .9 }, { attend: 1.9 }, { regarde: ['noe', 'lina'], vers: 0 }, { humeur: 'noe', est: 'surpris' }, { attend: .5 }, { humeur: 'noe', est: 'joie' }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { // 2. Dix heures
      ...cour, persos: { panneau: panneau('0', [0, -1.6]), poulpe: poulpe([.95, .0]), noe: eleve('noe', [-.45, .1]), lapin: lapin([-1.05, .3]), balle: balle([.1, .35]) },
      script: [
        { mot: '10 h', sur: 'panneau', d: 2, fond: '#ffe9b8' }, { regarde: ['noe', 'poulpe', 'lapin'], vers: 'balle' }, { plan: [[-1, .2, .9], [1, .2, .9]], type: 'large', zoom: .92 }, { attend: 1 }, { mot: 'À moi !', sur: 'noe', d: 1.2, fond: '#d8f5c8' }, { mot: 'À moi !', sur: 'poulpe', d: 1.2, retard: .5, fond: '#ffd7e4' }, { mot: 'À moi !', sur: 'lapin', d: 1.2, retard: 1, fond: '#cfe9fb' }, { va: 'noe', a: [-.2, .2], d: .8 }, { va: 'poulpe', a: [.78, .0], d: .8 }, { va: 'lapin', a: [-.5, .5], d: .8 }, { attend: 1.4 }, { son: local('pouet'), v: .5 }, { va: 'balle', a: [2.6, -2.2, 3], d: 1.1 }, { fx: 'poussiere', sur: 'balle' }, { attend: 1.1 }, { humeur: 'noe', est: 'surpris' }, { regarde: ['noe', 'poulpe', 'lapin'], vers: 0 }, { son: local('question'), v: .4 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { // 3. Onze heures, midi
      ...cour, persos: { table: objet('table14', [0, -.35], { h: .5 }), noe: eleve('noe', [-.85, .35], { humeur: 'triste', borne: 80, ry: -70 }), lina: eleve('lina', [.85, .35], { humeur: 'triste', borne: 80, ry: 70 }), poulpe: poulpe([1.25, -1.1], { borne: 90, ry: 60 }), lapin: lapin([-1.2, -1.0], { borne: 90, ry: -60 }) },
      script: [
        { mot: '11 h', sur: 'table', d: 2, fond: '#ffe9b8' }, { plan: [[-1, 0, 1], [1, 0, 1]], type: 'large', zoom: 1.12, avance: .1 }, { son: local('triste'), v: .35 }, { attend: .5 }, { dit: 'n3', a: false, pause: .8 }, { mot: 'Midi', sur: 'table', d: 2, fond: '#ffe9b8' }, { regarde: ['noe', 'lina', 'poulpe', 'lapin'], vers: 'table' }, { plan: ['table', 'noe'], type: 'large', zoom: .8 }, { dit: 'n4', a: false, pause: .3 }, { regarde: 'noe', vers: 0 }, { son: local('ventre'), v: .6 }, { plan: ['noe'], type: 'taille' }, { attend: 1.5 },
      ] },
    { // 4. Flore
      ...cour, persos: { panneau: panneau('0'), noe: eleve('noe', [-.95, .2], { humeur: 'triste' }), lina: eleve('lina', [.75, .2]), flore: prof('faon', [2.8, .0]) },
      script: [
        { va: 'flore', a: [-.1, .0], d: 1.9 }, { plan: [[-.8, .1, 1], [.7, .1, 1]], type: 'large', zoom: .95 }, { attend: 2 }, { regarde: ['noe', 'lina'], vers: 'flore' }, { regarde: 'flore', vers: 'noe' }, { plan: ['noe', 'flore'], type: 'taille' }, { dit: 'f1', a: 'noe', geste: 'Expliquer', pause: .3 }, { humeur: 'noe', est: 'content' }, { regarde: 'flore', vers: 0 }, { plan: [[-.8, .1, 1], [.7, .1, 1]], type: 'large', zoom: .92 }, { dit: 'f2', a: false, geste: 'LeverLesBras', pause: .3 },
      ] },
    { // 5. Cinq règles
      ...cour, persos: { panneau: panneau('0'), noe: eleve('noe', [-.98, -.1]), lina: eleve('lina', [.98, -.1]), tempete: tempete([3, .1], { humeur: 'triste' }) },
      script: [
        { regarde: ['noe', 'lina'], vers: 0 }, { plan: ['panneau', 'noe', 'lina'], type: 'large', zoom: .95 }, { geste: 'lina', nom: 'LeverLesBras' }, { dit: 'l1', a: false, pause: .1 }, { son: son('tampon'), v: .5 }, { humeur: 'panneau', est: '1' }, { attend: .5 }, { dit: 'o2', a: false, geste: 'S_Pouce', pause: .1 }, { son: son('tampon'), v: .5 }, { humeur: 'panneau', est: '2' }, { attend: .5 }, { dit: 'l2', a: false, geste: 'Hourra', pause: .1 }, { son: son('tampon'), v: .5 }, { humeur: 'panneau', est: '3' }, { attend: .6 }, { va: 'lina', a: [-.35, .25], d: 1.2 }, { va: 'tempete', a: [.75, .2], d: 2 }, { son: effet('vent'), v: .25 }, { plan: [[-.9, .1, 1], [.8, .2, 1]], type: 'large', zoom: .92 }, { attend: 2 }, { regarde: ['noe', 'lina'], vers: 'tempete' }, { regarde: 'tempete', vers: 'lina' }, { plan: ['tempete'], type: 'taille' }, { dit: 't1', a: 'lina', pause: .4 }, { dit: 't2', a: 'lina', pause: .1 }, { va: 'tempete', a: [1.05, .0], d: .9 }, { va: 'lina', a: [-1.0, .15], d: .9 }, { va: 'noe', a: [-1.45, .0], d: .7 }, { plan: ['panneau'], type: 'large', zoom: 1.18 }, { son: son('tampon'), v: .5 }, { humeur: 'panneau', est: '4' }, { attend: .7 }, { son: son('tampon'), v: .5 }, { humeur: 'panneau', est: '5' }, { dit: 'n6', a: false, pause: .4 },
      ] },
    { // 6. Le ballon revient
      ...cour, persos: { panneau: panneau('5', [-.2, -1.3]), balle: balle([3, .3], { humeur: 'saute' }), noe: eleve('noe', [-.95, .1], joie), lina: eleve('lina', [-.4, .0], joie), tempete: tempete([.95, .0], { humeur: 'content' }), lapin: lapin([1.5, .45]), poulpe: poulpe([-1.75, -.2]) },
      script: [
        { plan: [[-1, .1, 1], [1.1, .1, 1]], type: 'large', zoom: .92 }, { son: local('pouet'), v: .3 }, { va: 'balle', a: [.25, .4], d: 2 }, { attend: .8 }, { regarde: ['noe', 'lina', 'tempete', 'lapin', 'poulpe'], vers: 'balle' }, { dit: 'n7', a: false, pause: .3 }, { geste: 'noe', nom: 'Hourra' }, { geste: 'lina', nom: 'Applaudir' }, { son: effet('applaudissements'), v: .2 }, { attend: 1.2 }, { regarde: 'tempete', vers: 'lina' }, { regarde: 'lina', vers: 'tempete' }, { plan: ['lina', 'balle', 'tempete'], type: 'large', zoom: .85 }, { humeur: 'tempete', est: 'triste' }, { dit: 't3', a: 'lina', pause: .2 }, { dit: 'n8', a: false, pause: .2 }, { humeur: 'tempete', est: 'joie' }, { fx: 'coeur', sur: 'tempete' }, { attend: 1.1 }, { va: 'balle', a: [-.85, .5], d: .9 }, { regarde: ['noe', 'lina', 'tempete'], vers: 'balle' }, { plan: [[-1, .1, 1], [1.1, .1, 1]], type: 'large', zoom: .92 }, { attend: .9 }, { va: 'balle', a: [.4, .5], d: .9 }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { // 7. Règle numéro six
      ...cour, ton: 'soir', persos: { panneau: panneau('5', [0, -1.3]), noe: eleve('noe', [-.45, .1], joie), lina: eleve('lina', [.45, .1], joie), balle: balle([1, .4], { humeur: 'content' }) },
      script: [
        { regarde: ['noe', 'lina'], vers: 0 }, { plan: ['noe', 'lina'], type: 'taille', avance: .08 }, { dit: 'o3', a: false, geste: 'SuperHeros', pause: .2 }, { regarde: 'lina', vers: 'noe' }, { geste: 'lina', nom: 'Rire' }, { attend: 1 }, { plan: [[-.8, -.2, 1.1], [.9, .2, 1.1]], type: 'large', zoom: 1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 15 : le chantier de la capitaine', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
