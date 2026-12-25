// Saison 6, épisode 30 : La lumière de l'Eau (leçon 230 : le cycle de l'eau).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, nuit = { decor: decor('mer-nuit', .62), ton: 'nuit' }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const vague = humeur => objet('vague230_s06', [0, -1.1], { humeur, l: 6 }), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), pluie = humeur => objet('pluie_s06', [0, .1], { humeur, l: 4.5, p: 1.8 })
const tous = [[-1.35, .1, 1.9], [1.35, .1, 1.9]], haute = [[-1.5, .1, 3], [1.5, .1, 3]]
export default {
  titre: 'La lumière de l\'Eau', voix: REPLIQUES + '/s06e30', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Une mer de larmes
      ...mer, fondu: .6, debut: .8, persos: { vague: vague('calme'), tempete: tempete([0, .1], { humeur: 'triste' }) },
      script: [
        { titre: 'La lumière de l\'Eau', petit: 'L\'école de Riko · Saison 6, épisode 30', d: 4 }, { son: local('eau'), v: .18 }, { plan: tous, type: 'large', zoom: 1.12, avance: .16 }, { attend: 3.8 }, { regarde: 'tempete', vers: 0 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['tempete'], type: 'taille' }, { humeur: 'tempete', est: 'fache' }, { dit: 't1', a: false, pause: .3 },
      ] },
    { // 2. Haute comme une cathédrale
      ...mer, persos: { vague: vague('calme'), tempete: tempete([.95, .1], { humeur: 'fache' }), crabe: bete('crabe', .4, [-.7, .45], { tetu: false, borne: 60 }), bouee: objet('bouee230_s06', [0, 0], { sur: 'crabe', haut: .42, taille: 0 }) },
      script: [
        { plan: haute, type: 'large', zoom: 1.02, avance: .06 }, { humeur: 'vague', est: 'monte' }, { son: effet('vent'), v: .22 }, { regarde: 'crabe', vers: 'vague' }, { taille: 'bouee', a: 1, d: .3, retard: 3.7 }, { dit: 'n2', a: false, pause: .1 }, { son: local('pouet'), v: .35 }, { regarde: 'crabe', vers: 0 }, { attend: 1 },
      ] },
    { // 3. L'eau voyage
      ...mer, persos: { cycle: objet('cycle230_s06', [0, -.35], { humeur: '1' }), lina: eleve('lina', [-1.18, .35], joie), noe: eleve('noe', [1.18, .35]) },
      script: [
        { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'cycle' }, { plan: [[-1.18, .1, 1.6], [1.18, .1, 1.6]], type: 'large', zoom: 1, avance: .06 }, { dit: 'l1', a: false, geste: 'Idee', pause: .2 }, { regarde: 'lina', vers: 'cycle' }, { humeur: 'cycle', est: '2' }, { humeur: 'cycle', est: '3', retard: 1.5 }, { humeur: 'cycle', est: '4', retard: 3 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'cycle', est: 'tourne' }, { son: son('etoile-2'), v: .4 }, { dit: 'n4', a: false, pause: .2 }, { attend: 1.6 },
      ] },
    { // 4. En pluie douce
      ...mer, persos: { vague: vague('tient'), tempete: tempete([.85, .15], { humeur: 'fache' }), noe: eleve('noe', [-.45, .4]), lina: eleve('lina', [-1.15, .25]) },
      script: [
        { regarde: ['noe', 'lina'], vers: 'tempete' }, { regarde: 'tempete', vers: 'noe' }, { plan: haute, type: 'large', zoom: 1.02 }, { attend: .9 }, { plan: tous, type: 'large', zoom: .92 }, { dit: 'o1', a: false, geste: 'S_Tend', pause: .3 }, { humeur: 'tempete', est: 'triste' }, { plan: ['tempete'], type: 'taille' }, { dit: 't2', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { humeur: 'noe', est: 'joie' }, { dit: 'o2', a: false, geste: 'Rire', pause: .4 },
      ] },
    { // 5. La troisième lumière
      ...mer, persos: { vague: vague('tient'), pluie: pluie('stop'), lampe: objet('lumiere230_s06', [0, .15], { humeur: 'eteinte' }), tempete: tempete([1, .1], { humeur: 'surpris' }), noe: eleve('noe', [-.6, .25], joie), lina: eleve('lina', [-1.2, .15], joie) },
      script: [
        { regarde: ['noe', 'lina', 'tempete'], vers: 'vague' }, { plan: haute, type: 'large', zoom: 1.02, avance: .1 }, { humeur: 'vague', est: 'retombe' }, { humeur: 'pluie', est: 'fine', retard: 1.5 }, { son: effet('pluie'), v: .16 }, { humeur: 'lampe', est: 'allumee', retard: 3.4 }, { son: son('etoile-3'), v: .5, retard: 3.4 }, { dit: 'n5', a: false, pause: .2 }, { plan: tous, type: 'large', zoom: .95 }, { humeur: 'tempete', est: 'joie' }, { regarde: ['noe', 'lina', 'tempete'], vers: 0 }, { fx: 'halo', sur: 'lampe', y: 1.1, d: 3 }, { geste: 'noe', nom: 'Hourra' }, { geste: 'lina', nom: 'Hourra' }, { attend: 1.8 },
      ] },
    { // 6. Solène retrouve sa voix
      ...nuit, persos: { tour: objet('tour230_s06', [0, -.3], { humeur: 'attend' }) },
      script: [
        { fx: 'lucioles' }, { plan: [[-1.1, .1, 3], [1.1, .1, 3]], type: 'large', zoom: 1, avance: .1 }, { humeur: 'tour', est: 'goutte', retard: 1.2 }, { son: local('eau'), v: .2, retard: 2.4 }, { humeur: 'tour', est: 'boit', retard: 2.9 }, { dit: 'n6', a: false, pause: .1 }, { humeur: 'tour', est: 'chante' }, { son: son('etoile-1'), v: .5 }, { plan: [[-.7, 1, 2.4], [.7, 1, 2.4]], type: 'large', zoom: 1 }, { attend: .6 }, { dit: 's1', a: false, pause: .5 }, { titre: 'Fin de la saison 6', petit: 'La lumière de l\'Eau est allumée', d: 3.4 }, { attend: 3.4 },
      ] },
  ],
}
