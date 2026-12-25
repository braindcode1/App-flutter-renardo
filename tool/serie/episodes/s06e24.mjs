// Saison 6, épisode 24 : Le toboggan trop pointu (leçon 165 : les angles aigu, droit, obtus).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), P = -.55, tob = (humeur, nom = true) => objet('toboggan165_s06', [P, -.2], { humeur, nom }), haut = [P - .16, -.2, 1.01], crabe = (p, o = {}) => bete('crabe', .42, p, { tetu: false, borne: 70, ...o })
const tous = [[-1.35, .1, 2], [1.25, .1, 2]]
export default {
  titre: 'Le toboggan trop pointu', voix: REPLIQUES + '/s06e24', musique: musique('course'), volume: .22,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. En haut, en bas
      ...mer, fondu: .6, debut: .8, persos: { tob: tob('16', false), noe: eleve('noe', haut), tempete: tempete([1.05, -.1], joie) },
      script: [
        { titre: 'Le toboggan trop pointu', petit: 'L\'école de Riko · Saison 6, épisode 24', d: 4 }, { son: local('eau'), v: .15 }, { plan: tous, type: 'large', zoom: 1.1, avance: .1 }, { attend: 3.8 }, { regarde: 'tempete', vers: 'noe' }, { regarde: 'noe', vers: 0 }, { dit: 'n1', a: false, pause: .5 }, { va: 'noe', a: [P + .5, -.1], d: .16 }, { son: local('pouet'), v: .45 }, { attend: .5 }, { regarde: 'noe', vers: 0 }, { dit: 'n2', a: false, pause: .2 }, { geste: 'noe', nom: 'Surpris' }, { dit: 'o1', a: false, pause: .4 },
      ] },
    { // 2. Pointu, comme moi
      ...mer, persos: { tob: tob('16'), tempete: tempete([1.02, .1], joie), lina: eleve('lina', [-1.35, .3]) },
      script: [
        { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { dit: 't1', a: false, pause: .2 }, { plan: tous, type: 'large', zoom: .98, avance: .08 }, { regarde: ['tempete', 'lina'], vers: 'tob' }, { dit: 'n3', a: false, pause: .2 }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .3 },
      ] },
    { // 3. Trop ouvert
      ...mer, persos: { tob: tob('16'), crabe: crabe(haut), tempete: tempete([1.25, .35]) },
      script: [
        { plan: tous, type: 'large', zoom: 1.02 }, { regarde: 'tempete', vers: 'tob' }, { regarde: 'crabe', vers: 0 }, { attend: .3 }, { humeur: 'tob', est: '90' }, { son: effet('porte'), v: .35 }, { attend: .9 }, { va: 'crabe', a: [P + .5, -.2, 1.04], d: .9 }, { attend: .9 }, { regarde: 'crabe', vers: 0 }, { dit: 'n4', a: false, pause: .7 }, { va: 'crabe', a: haut, d: .7 }, { attend: .7 }, { humeur: 'tob', est: '118' }, { son: effet('porte'), v: .35 }, { attend: .5 }, { humeur: 'tempete', est: 'surpris' }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { // 4. Doucement, ensemble
      ...mer, persos: { tob: tob('16'), tempete: tempete([1.3, .3], { humeur: 'triste' }), lina: eleve('lina', [-1.35, .35]) },
      script: [
        { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { dit: 't2', a: false, pause: .3 }, { va: 'lina', a: [.72, .5], d: 1.5 }, { plan: tous, type: 'large', zoom: 1.02 }, { attend: 1.5 }, { regarde: 'lina', vers: 'tempete' }, { regarde: 'tempete', vers: 'tob' }, { humeur: 'tempete', est: 'content' }, { humeur: 'tob', est: '30', retard: 1.5 }, { humeur: 'tob', est: '54', retard: 3 }, { dit: 'l2', a: false, geste: 'Attends', pause: .2 }, { son: son('etoile-2'), v: .45 }, { attend: .6 },
      ] },
    { // 5. Le vieux crabe, deux fois
      ...mer, persos: { tob: tob('54'), crabe: crabe(haut), noe: eleve('noe', [-1.45, .35], joie), tempete: tempete([1.42, -.25], { humeur: 'content' }) },
      script: [
        { plan: tous, type: 'large', zoom: 1.08 }, { regarde: ['noe', 'tempete'], vers: 'crabe' }, { attend: .4 }, { va: 'crabe', a: [P + 1.36, -.15, .06], d: 1.3 }, { son: son('jeu-ouvre'), v: .35 }, { attend: 1.4 }, { regarde: 'crabe', vers: 0 }, { geste: 'crabe', nom: 'Crie_Hourra' }, { attend: .8 }, { va: 'crabe', a: haut, d: .9 }, { dit: 'n6', a: false, pause: -.9 }, { va: 'crabe', a: [P + 1.36, -.15, .06], d: 1.3 }, { attend: 1.4 }, { geste: 'noe', nom: 'Rire' }, { son: effet('applaudissements'), v: .2 }, { attend: .7 },
      ] },
    { // 6. Un peu moins pointue
      ...mer, persos: { tob: tob('54', false), tempete: tempete([P - .16, -.2, 1.01], { humeur: 'content' }), noe: eleve('noe', [-1.45, .35], joie), lina: eleve('lina', [1.5, .1], joie), crabe: crabe([-.75, .55]) },
      script: [
        { plan: [[-1.35, .1, 2.35], [1.35, .1, 2.35]], type: 'large', zoom: 1.12 }, { regarde: ['noe', 'lina', 'crabe'], vers: 'tempete' }, { regarde: 'tempete', vers: 0 }, { dit: 't3', a: false, pause: .1 }, { humeur: 'tempete', est: 'joie' }, { va: 'tempete', a: [P + 1.25, -.1, .05], d: 1.1 }, { regarde: 'tempete', vers: 0 }, { son: local('eau'), v: .4 }, { attend: 1.1 }, { geste: 'noe', nom: 'Hourra' }, { geste: 'lina', nom: 'Hourra' }, { regarde: 'tempete', vers: 0 }, { attend: 1 }, { fx: 'halo', sur: 'tempete', d: 2.5 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 25 : la virgule qui voyage', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
