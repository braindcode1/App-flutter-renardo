// Saison 6, épisode 21 : Les mille et une lanternes (leçon 147 : les nombres jusqu'à 10 000).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, nuit = { decor: decor('mer-nuit', .62), ton: 'nuit' }, Q = .225, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), mer = { quai: objet('quai_s06', [0, .5], { n: 26 }), eau: objet('fleuve_s06', [0, -1.75], { p: 3.4, l: 14 }) }, flotte = h => ({ voiles: objet('voiles_s06', [0, -1.2, .03], { humeur: h }) }), lampion = (p, o = {}) => objet('lampion_s06', p, o)
const loin = [[-1.75, -1, 1.7], [1.75, -1, 1.7]]
export default {
  titre: 'Les mille et une lanternes', voix: REPLIQUES + '/s06e21', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Dix voiles
      ...nuit, fondu: .6, debut: .8, persos: { ...mer, ...flotte('manque'), lina: eleve('lina', [-.45, .45, Q], { ry: 180, borne: 180 }), noe: eleve('noe', [.35, .5, Q], { ry: 180, borne: 180 }) },
      script: [
        { son: local('eau'), v: .25 }, { humeur: 'voiles', est: 'compte' }, { titre: 'Les mille et une lanternes', petit: 'L\'école de Riko · Saison 6, épisode 21', d: 4 }, { plan: loin, type: 'large', zoom: 1.02, avance: .12 }, { attend: 4.1 }, { dit: 'n1', a: false, pause: .3 }, { regarde: 'lina', vers: 35 }, { regarde: 'noe', vers: 'lina' }, { plan: [[-1.1, .4, 1.6], [.9, .4, 1.6]], type: 'large', zoom: .9 }, { dit: 'l1', a: false, geste: 'Compter', pause: .2 }, { plan: loin, type: 'large', zoom: .95 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 2. Il en manque une
      ...nuit, persos: { ...mer, voile: objet('voiles_s06', [-.5, -.5, .03], { seul: 1 }), tab: objet('tableau_s06', [.45, .1, Q], { humeur: '999' }) },
      script: [
        { plan: [[-1, 0, 1.55], [1.15, 0, 1.55]], type: 'large', zoom: .92 }, { attend: .4 }, { dit: 'n3', a: false, pause: .2 }, { plan: [[-.85, -.4, 1.45], [-.15, -.4, 1.45]], type: 'large', zoom: .62, avance: .1 }, { son: son('ciseaux'), v: .2 }, { attend: 1.5 },
      ] },
    { // 3. La mer tape du pied
      ...nuit, persos: { ...mer, ...flotte('manque'), tempete: tempete([.0, .35, Q], { humeur: 'triste' }), crabe: bete('crabe', .5, [-.95, .5, Q], { tetu: false, borne: 60 }) },
      script: [
        { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { attend: .3 }, { humeur: 'tempete', est: 'fache' }, { dit: 't1', a: false, pause: .2 }, { regarde: 'crabe', vers: 'tempete' }, { plan: [[-1.3, .3, 1.6], [1.1, .3, 1.6]], type: 'large', zoom: 1 }, { va: 'eau', a: [0, -1.75, .12], d: .5 }, { son: local('eau'), v: .5 }, { attend: .5 }, { va: 'eau', a: [0, -1.75, 0], d: .5 }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { // 4. La sienne
      ...nuit, persos: { ...mer, ...flotte('manque'), noe: eleve('noe', [-.42, .45, Q], { ry: 20 }), lina: eleve('lina', [.62, .45, Q]), petit: lampion([-.12, .72, .72]) },
      script: [
        { regarde: 'lina', vers: 'noe' }, { plan: [[-.85, .5, 1.45], [.35, .5, 1.45]], type: 'large', zoom: .85 }, { attend: .6 }, { regarde: 'noe', vers: 'petit' }, { dit: 'o1', a: false, pause: .4 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: 'noe', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 'petit' }, { attend: .9 }, { regarde: 'noe', vers: 'voiles' }, { humeur: 'noe', est: 'joie' }, { regarde: 'noe', vers: 20 }, { dit: 'o2', a: false, pause: .5 },
      ] },
    { // 5. Mille
      ...nuit, persos: { ...mer, voile: objet('voiles_s06', [-.5, -.5, .03], { seul: 1 }), tab: objet('tableau_s06', [.45, .1, Q], { humeur: '999' }), petit: lampion([-1.6, .3, .7], {}) },
      script: [
        { plan: [[-1, 0, 1.55], [1.15, 0, 1.55]], type: 'large', zoom: .92 }, { va: 'petit', a: [-.25, -.42, .54], d: 2 }, { attend: 2 }, { taille: 'petit', a: 0, d: .3 }, { humeur: 'voile', est: 'plein' }, { humeur: 'tab', est: '1000' }, { son: son('etoile-3'), v: .5 }, { attend: .3 }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { // 6. Et une
      ...nuit, persos: { ...mer, ...flotte('plein'), noe: eleve('noe', [-.45, .3, Q], joie), lina: eleve('lina', [-1.05, .35, Q], joie), tempete: tempete([.45, .1, Q], joie), tortue: bete('tortue', .5, [2.6, .65, Q], { tetu: false, borne: 70 }), lum: lampion([2.3, .75, .72]) },
      script: [
        { plan: loin, type: 'large', zoom: 1 }, { attend: 1 }, { va: 'tortue', a: [1.15, .65, Q], d: 4 }, { va: 'lum', a: [.86, .75, .72], d: 4 }, { dit: 'n6', a: false, pause: .3 }, { regarde: ['noe', 'lina', 'tempete'], vers: 'tortue' }, { attend: .6 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'LeverLesBras', pause: .3 }, { plan: loin, type: 'large', zoom: 1.02, avance: .1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 22 : la clôture du champ d\'algues', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
