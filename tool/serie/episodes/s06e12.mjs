// Saison 6, épisode 12 : Le mot coincé dans la gorge (leçon 238 : dire ce que je ressens, en commençant par « je »).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, camp = { decor: decor('foret-nuit', .6), ton: 'nuit' }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const mot = (h, o = {}) => ({ mot: objet('mot_s06', [0, 0], { sur: 'noe', haut: .56, humeur: h, ...o }) })
const table = (v = {}) => ({ table: objet('table6', [0, -.25], { l: 1.5 }), b1: objet('bol_s06', [-.42, -.22, .42], v), b2: objet('bol_s06', [.42, -.22, .42], { c: '#e8786a', ...v }), feu: objet('feu_s06', [-1.25, -1.1]) })
export default {
  titre: 'Le mot coincé dans la gorge', voix: REPLIQUES + '/s06e12', musique: musique('foret'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Bruno: 'bruno', 'Solène': 'solene' },
  scenes: [
    { // 1. C'est super
      ...camp, fondu: .6, debut: .8, persos: { ...table(), lina: eleve('lina', [-.5, -.75], { ry: 25, ...joie }), noe: eleve('noe', [.5, -.75], { ry: -25 }), ...mot('rien') },
      script: [
        { fx: 'lucioles' }, { titre: 'Le mot coincé dans la gorge', petit: 'L\'école de Riko · Saison 6, épisode 12', d: 4 }, { plan: [[-.75, -.6, 1], [.75, -.6, 1]], type: 'large', zoom: 1.1, avance: .2 }, { attend: 4 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: [[-.75, -.6, 1], [.75, -.6, 1]], type: 'large', zoom: .88 }, { dit: 'l1', a: 'noe', geste: 'S_Parle3', pause: .7 }, { plan: ['noe'], type: 'taille', angle: -10, avance: .12 }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'surpris' }, { attend: .7 }, { humeur: 'noe', est: 'triste' }, { dit: 'n1', a: false, pause: .1 }, { dit: 'o1', a: false, geste: 'Triste', pause: .3 }, { humeur: 'mot', est: 'g1' }, { son: local('pouet'), v: .35 }, { attend: .4 }, { dit: 'n2', a: false, pause: .3 },
      ] },
    { // 2. Un mot avalé, ça grossit
      ...camp, persos: { ...table({ humeur: 'vide' }), noe: eleve('noe', [.35, .25], { humeur: 'triste' }), ...mot('g1'), lina: eleve('lina', [-.5, .2], { ry: 30 }), tasse: objet('tasse_s06', [0, .4, .3], { c: '#7fd0ff' }) },
      script: [
        { taille: 'tasse', a: 0, d: .01 }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe'], type: 'taille', avance: .08 }, { geste: 'noe', nom: 'Timide' }, { humeur: 'mot', est: 'g3', retard: 2.4 }, { son: son('jeu-ouvre'), v: .4, retard: 2.4 }, { dit: 'n3', a: false, pause: .4 },
        { plan: ['lina', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 'lina' }, { dit: 'l2', a: 'noe', geste: 'S_Tend', pause: .2 }, { regarde: 'noe', vers: 0 }, { son: local('eau'), v: .5 }, { geste: 'noe', nom: 'Mange' }, { attend: .9 }, { humeur: 'mot', est: 'nage' }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'taille' }, { dit: 'n4', a: false, pause: .5 },
        { plan: ['lina', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 'lina' }, { dit: 'l3', a: 'noe', geste: 'LeverLesBras', pause: .1 }, { regarde: 'noe', vers: 0 }, { geste: 'noe', nom: 'Saut_De_Joie' }, { attend: .7 }, { humeur: 'mot', est: 'rebond' }, { son: local('pouet'), v: .4, retard: .3 }, { attend: 1 }, { plan: ['noe'], type: 'taille' }, { dit: 'n5', a: false, pause: .6 }, { humeur: 'mot', est: 'g4' }, { humeur: 'noe', est: 'triste' }, { attend: .8 },
      ] },
    { // 3. Comme sur une plume
      ...camp, persos: { feu: objet('feu_s06', [-1.0, -.75]), bruno: prof('ours', [2.6, -.3], { ry: -40 }), noe: eleve('noe', [-.45, .15], { ry: 20, humeur: 'triste' }), ...mot('g4'), plume: objet('plume_s06', [.1, .32, .85]) },
      script: [
        { fx: 'lucioles' }, { taille: 'plume', a: 0, d: .01 }, { va: 'bruno', a: [.72, -.05], d: 2.2 }, { plan: [[-.7, 0, 1], [.8, 0, 1.2]], type: 'large', zoom: .9 }, { attend: 2.1 }, { regarde: 'noe', vers: 'bruno' }, { regarde: 'bruno', vers: 'noe' }, { dit: 'n6', a: false, pause: .3 }, { taille: 'plume', a: 1, d: .4 }, { plan: ['noe', 'bruno'], type: 'taille', avance: .08 }, { dit: 'b1', a: 'noe', geste: 'Expliquer', pause: .3 }, { regarde: ['noe', 'bruno'], vers: 'plume' }, { plan: ['noe', 'plume'], type: 'taille', avance: .1 }, { humeur: 'plume', est: 'souffle' }, { son: effet('vent'), v: .12 }, { humeur: 'mot', est: 'g2', retard: 1.4 }, { attend: 3 }, { dit: 'n7', a: false, pause: .3 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille', avance: .1 }, { dit: 'o2', a: false, pause: .4 },
      ] },
    { // 4. Reste
      ...camp, persos: { feu: objet('feu_s06', [-.05, -1.2]), noe: eleve('noe', [.5, .1], { ry: -30, humeur: 'triste' }), ...mot('g2'), lina: eleve('lina', [-.5, .1], { ry: 30 }) },
      script: [
        { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe'], type: 'taille', avance: .08 }, { dit: 'o3', a: 'lina', geste: 'Coeur' }, { humeur: 'mot', est: 'sort' }, { humeur: 'noe', est: 'surpris', retard: .5 }, { son: son('etoile-2'), v: .5 }, { regarde: 'noe', vers: 0 }, { plan: ['noe', [.5, .1, 1.7]], type: 'large', zoom: .85, avance: .08 }, { attend: 1.6 }, { dit: 'n8', a: false, pause: .5 },
      ] },
    { // 5. Le mot de Lina
      ...camp, persos: { feu: objet('feu_s06', [-.05, -1.2]), noe: eleve('noe', [.5, .1], { ry: -30 }), lina: eleve('lina', [-.5, .1], { ry: 30 }), mot2: objet('mot_s06', [0, 0], { sur: 'lina', haut: .56, humeur: 'rien', mot: 'viens', c: '#ffb52e' }) },
      script: [
        { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe'], type: 'taille' }, { humeur: 'mot2', est: 'g2' }, { dit: 'l4', a: 'noe', geste: 'Timide', pause: .5 }, { plan: ['lina', [-.5, .1, 1.7]], type: 'large', zoom: .85, avance: .08 }, { regarde: 'lina', vers: 0 }, { humeur: 'mot2', est: 'sort' }, { son: son('etoile-3'), v: .5 }, { attend: .5 }, { dit: 'l5', a: false, geste: 'LeverLesBras', pause: .7 }, { humeur: ['noe', 'lina'], est: 'joie' }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe'], type: 'taille' }, { fx: 'coeur', sur: 'noe', d: 1.6, R: 1 }, { geste: 'noe', nom: 'Hourra' }, { attend: 1.2 }, { dit: 'l6', a: 'noe', geste: 'Compter', pause: .5 },
      ] },
    { // 6. Moi, c'est la soupe
      ...camp, persos: { feu: objet('feu_s06', [-.95, -.6]), bruno: prof('ours', [.05, .05]), bol: objet('bol_s06', [.62, .3], { humeur: 'vide' }), noe: eleve('noe', [-1.0, .2], { ry: 40, ...joie }), lina: eleve('lina', [1.05, .15], { ry: -40, ...joie }) },
      script: [
        { regarde: ['noe', 'lina'], vers: 'bruno' }, { plan: [[-1.1, 0, 1], [1.1, 0, 1.2]], type: 'large', zoom: .9 }, { attend: .5 }, { son: local('pouet'), v: .7 }, { geste: 'bruno', nom: 'Surpris' }, { attend: 1.3 }, { plan: ['bruno'], type: 'taille' }, { dit: 'b2', a: false, pause: .2 }, { plan: [[-1.1, 0, 1], [1.1, 0, 1.2]], type: 'large', zoom: .9, avance: -.1 }, { geste: 'noe', nom: 'Rire' }, { geste: 'lina', nom: 'Rire', retard: .2 }, { attend: 1.8 }, { fx: 'lucioles' }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 13 : le petit mot magique du batelier', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
