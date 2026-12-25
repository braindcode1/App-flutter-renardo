// Saison 6, épisode 26 : La recette pour la baleine (leçon 170 : la proportionnalité).
import { decor, eleve, prof, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, cote = { tetu: false, borne: 62 }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), poele = (humeur, p = [-.15, 0]) => objet('poele170_s06', p, { humeur }), baleine = p => bete('baleineau', 1.85, p, { ...cote, humeur: 'content' }), bruno = p => ({ ...prof('ours', p), ...cote })
const tous = [[-1.3, .1, 1.6], [1.3, .1, 1.6]]
export default {
  titre: 'La recette pour la baleine', voix: REPLIQUES + '/s06e26', musique: musique('conte'), volume: .26,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Bruno: 'bruno', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Personne n'a osé demander
      ...mer, fondu: .6, debut: .8, persos: { poele: poele('vide'), bruno: bruno([1.25, -.15]), bal: baleine([-3.4, -.9]) },
      script: [
        { titre: 'La recette pour la baleine', petit: 'L\'école de Riko · Saison 6, épisode 26', d: 4 }, { son: local('eau'), v: .15 }, { plan: tous, type: 'large', zoom: 1.08, avance: .1 }, { attend: 3.8 }, { regarde: 'bruno', vers: 'poele' }, { dit: 'n1', a: false, pause: .4 }, { va: 'bal', a: [-.95, -.75], d: 1.6 }, { son: local('eau'), v: .4 }, { attend: 1.3 }, { regarde: 'bruno', vers: 'bal' }, { geste: 'bruno', nom: 'Surpris' }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 2. Des œufs, encore des œufs
      ...mer, persos: { poele: poele('vide', [-.05, 0]), bruno: bruno([1.3, -.1]) },
      script: [
        { plan: [[-1.1, .1, 1.5], [1.35, .1, 1.5]], type: 'large', zoom: .98 }, { regarde: 'bruno', vers: 'poele' }, { humeur: 'poele', est: 'oeufs', retard: .8 }, { dit: 'b1', a: false, geste: 'LeverLesBras', pause: .6 }, { humeur: 'poele', est: 'fuite', retard: 2.4 }, { dit: 'n3', a: false, pause: .1 }, { geste: 'bruno', nom: 'Surpris' }, { regarde: 'bruno', vers: [-3, .5] }, { son: local('pouet'), v: .35 }, { dit: 'b2', a: false, pause: .4 },
      ] },
    { // 3. On demande
      ...mer, persos: { bal: baleine([.65, -.45]), noe: eleve('noe', [-2.4, .3]) },
      script: [
        { va: 'noe', a: [-.75, .35], d: 1.1 }, { plan: [[-1, .1, 1.5], [1, .1, 1.5]], type: 'large', zoom: .9 }, { regarde: 'bal', vers: 'noe' }, { attend: 1.1 }, { regarde: 'noe', vers: 'bal' }, { dit: 'o1', a: false, geste: 'S_Tend', pause: .3 }, { geste: 'bal', nom: 'Crie_Hourra' }, { son: effet('sonnette'), v: .2 }, { attend: 1.1 }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Compter', pause: .4 },
      ] },
    { // 4. Dix fois plus de tout
      ...mer, persos: { rec: objet('recette170_s06', [0, -.35], { humeur: '1' }), lina: eleve('lina', [-1.2, .35]), bruno: bruno([1.25, .15]) },
      script: [
        { regarde: ['lina', 'bruno'], vers: 'rec' }, { plan: [[-1.2, .1, 1.65], [1.25, .1, 1.65]], type: 'large', zoom: 1.02, avance: .08 }, { humeur: 'rec', est: '2', retard: 1.6 }, { dit: 'n4', a: false, pause: .2 }, { regarde: 'lina', vers: 'bruno' }, { humeur: 'rec', est: '3', retard: 1 }, { son: son('carte'), v: .4 }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .2 }, { son: son('etoile-2'), v: .45 }, { geste: 'bruno', nom: 'Idee' }, { attend: .9 },
      ] },
    { // 5. Elle saute
      ...mer, persos: { poele: poele('pate', [-.15, 0]), bruno: bruno([1.2, -.15]), bal: baleine([-1.15, -.9]), lina: eleve('lina', [.45, -1.2], joie) },
      script: [
        { plan: [[-1.25, .1, 2], [1.25, .1, 2]], type: 'large', zoom: 1.08 }, { regarde: ['bruno', 'bal', 'lina'], vers: 'poele' }, { attend: .8 }, { geste: 'bruno', nom: 'LeverLesBras' }, { humeur: 'poele', est: 'crepe' }, { son: son('jeu-ouvre'), v: .4 }, { attend: 1.4 }, { son: son('tampon'), v: .5 }, { geste: 'bal', nom: 'Crie_Hourra' }, { geste: 'lina', nom: 'Hourra' }, { son: effet('applaudissements'), v: .22 }, { attend: 1.3 },
      ] },
    { // 6. Une part de plus
      ...mer, persos: { bal: baleine([-.95, -.75]), part: objet('part170_s06', [-.35, .45], { k: 1 }), tempete: tempete([1.2, 0], { humeur: 'triste' }), lina: eleve('lina', [-1.5, .4], joie), noe: eleve('noe', [2.7, .5], joie) },
      script: [
        { plan: tous, type: 'large', zoom: 1.04 }, { regarde: ['bal', 'lina'], vers: 'part' }, { dit: 'n5', a: false, pause: .2 }, { regarde: ['bal', 'lina'], vers: 'tempete' }, { va: 'part', a: [.62, .5], d: 1 }, { attend: 1 }, { regarde: 'tempete', vers: 'part' }, { humeur: 'tempete', est: 'surpris' }, { plan: [[.1, .1, 1.45], [1.6, .1, 1.45]], type: 'large', zoom: .84 }, { attend: .4 }, { dit: 't1', a: false, pause: .1 }, { humeur: 'tempete', est: 'content' }, { son: local('merci'), v: .4 }, { attend: .6 }, { plan: tous, type: 'large', zoom: 1.04 }, { geste: 'bal', nom: 'Coucou' }, { fx: 'halo', sur: 'tempete', d: 2.5 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 27 : un dé qui ne sait rien', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
