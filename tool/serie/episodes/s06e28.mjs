// Saison 6, épisode 28 : Le palais plié en deux (leçon 155 : l'axe de symétrie).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), palais = (humeur, p = [0, -.7]) => objet('palais155_s06', p, { humeur, fissure: true })
const tous = [[-1.3, .1, 2], [1.3, .1, 2]]
export default {
  titre: 'Le palais plié en deux', voix: REPLIQUES + '/s06e28', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Elles se regardent
      ...mer, fondu: .6, debut: .8, persos: { pal: palais('entier'), crabe: bete('crabe', .36, [-.9, .35], { tetu: false, borne: 60 }) },
      script: [
        { titre: 'Le palais plié en deux', petit: 'L\'école de Riko · Saison 6, épisode 28', d: 4 }, { son: local('eau'), v: .15 }, { plan: tous, type: 'large', zoom: 1.1, avance: .16 }, { attend: 3.8 }, { regarde: 'crabe', vers: 'pal' }, { dit: 'n1', a: false, pause: .4 },
      ] },
    { // 2. Elle a claqué la porte
      ...mer, persos: { pal: palais('entier'), tempete: tempete([1.05, .55], { humeur: 'fache' }) },
      script: [
        { plan: tous, type: 'large', zoom: 1.06 }, { regarde: 'tempete', vers: 'pal' }, { dit: 'n2', a: false, pause: .1 }, { son: effet('porte'), v: .7 }, { tremble: .5 }, { humeur: 'pal', est: 'casse' }, { son: son('construit'), v: .6 }, { attend: 1.5 }, { humeur: 'tempete', est: 'surpris' }, { attend: .4 }, { son: local('triste'), v: .4 }, { regarde: 'tempete', vers: 0 }, { humeur: 'tempete', est: 'triste' }, { plan: ['tempete'], type: 'taille' }, { dit: 't1', a: false, pause: .4 },
      ] },
    { // 3. On n'a pas le plan
      ...mer, persos: { pal: palais('ruine'), noe: eleve('noe', [.2, .45]), lina: eleve('lina', [-1.2, .45]), tempete: tempete([1.35, -.1], { humeur: 'triste' }) },
      script: [
        { plan: [[-1.3, .1, 1.9], [1.3, .1, 1.9]], type: 'large', zoom: 1.02 }, { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { dit: 'o1', a: false, geste: 'Attends', pause: .2 }, { regarde: 'lina', vers: 'pal' }, { humeur: 'pal', est: 'axe' }, { son: son('etoile-1'), v: .4 }, { attend: .6 }, { regarde: 'noe', vers: 'pal' }, { dit: 'l1', a: false, geste: 'Idee', pause: .4 },
      ] },
    { // 4. On plie
      ...mer, persos: { pli: objet('pliage155_s06', [0, -.35]), lina: eleve('lina', [-1.18, .35]), noe: eleve('noe', [1.18, .35]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'pli' }, { plan: [[-1.18, .1, 1.6], [1.18, .1, 1.6]], type: 'large', zoom: 1, avance: .08 }, { attend: .4 }, { humeur: 'pli', est: 'plie', retard: 1.6 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'pli', est: 'points' }, { son: son('etoile-2'), v: .4 }, { attend: .7 }, { son: son('etoile-3'), v: .4 }, { attend: 1 },
      ] },
    { // 5. Comme dans un miroir
      ...mer, persos: { pal: palais('ruine'), tempete: tempete([1.35, .1], { humeur: 'content' }), lina: eleve('lina', [-1.3, .45], joie) },
      script: [
        { plan: tous, type: 'large', zoom: 1.1, avance: .06 }, { regarde: ['tempete', 'lina'], vers: 'pal' }, { humeur: 'pal', est: 'construit' }, { son: son('construit'), v: .35 }, { dit: 't2', a: false, pause: .1 }, { attend: .6 }, { son: son('construit'), v: .35 }, { attend: .5 }, { humeur: 'tempete', est: 'joie' }, { geste: 'lina', nom: 'Hourra' }, { attend: .9 },
      ] },
    { // 6. Une petite fissure
      ...mer, persos: { pal: palais('fini'), tempete: tempete([1.4, .15], { humeur: 'content' }), lina: eleve('lina', [-1.6, .3], joie), noe: eleve('noe', [-1.15, -.2], joie), crabe: bete('crabe', .36, [.55, .5], { tetu: false, borne: 60 }) },
      script: [
        { plan: [[-.75, .1, 1.05], [.75, .1, 1.05]], type: 'large', zoom: .72 }, { regarde: ['tempete', 'lina', 'noe', 'crabe'], vers: 'pal' }, { humeur: 'pal', est: 'fissure', retard: 2.6 }, { dit: 'n4', a: false, pause: .2 }, { son: local('pouet'), v: .3 }, { plan: tous, type: 'large', zoom: 1.1 }, { geste: 'crabe', nom: 'Rire' }, { regarde: ['lina', 'noe', 'tempete'], vers: 0 }, { geste: 'noe', nom: 'Hourra' }, { humeur: 'tempete', est: 'joie' }, { attend: 1.1 }, { fx: 'halo', sur: 'pal', d: 2.5 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 29 : le coffre à trois questions', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
