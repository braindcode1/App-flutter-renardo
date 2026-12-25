// Saison 6, épisode 23 : Le tapis du palais (leçon 172 : l'aire du rectangle, longueur fois largeur).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, salle = { decor: decor('musee', .56) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), poulpe = (p, o = {}) => objet('poulpe_s06', p, { tetu: false, borne: 60, humeur: 'content', ...o })
const roi = (p, o = {}) => ({ roi: bete('crabe', .52, p, { tetu: false, borne: 70, ...o }), cour: objet('couronne16', [0, 0], { sur: 'roi', haut: .98, h: .13 }) }), sol = humeur => objet('tapis172_s06', [0, -.1], { plat: true, humeur })
const tous = [[-1.3, .1, 1.35], [1.3, .1, 1.35]]
export default {
  titre: 'Le tapis du palais', voix: REPLIQUES + '/s06e23', musique: musique('roi'), volume: .26,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene', 'Monsieur Poulpe': 'poulpe' },
  scenes: [
    { // 1. Un sol glacé
      ...salle, fondu: .6, debut: .8, persos: { sol: sol('froid'), ...roi([-1.9, 0]) },
      script: [
        { titre: 'Le tapis du palais', petit: 'L\'école de Riko · Saison 6, épisode 23', d: 4 }, { plan: tous, type: 'large', zoom: 1.02, avance: .14 }, { attend: 2.4 }, { va: 'roi', a: [0, .1], d: 1.6 }, { attend: 1.6 }, { geste: 'roi', nom: 'Trebuche' }, { son: local('question'), v: .35 }, { regarde: 'roi', vers: 0 }, { plan: [[-.6, .1, .8], [.6, .1, .8]], type: 'large', zoom: .7 }, { dit: 'n1', a: false, pause: .3 }, { va: 'roi', a: [.5, .1], d: .5 }, { attend: .5 }, { va: 'roi', a: [-.3, .1], d: .6 }, { attend: .7 },
      ] },
    { // 2. Vingt-six carreaux
      ...salle, persos: { sol: sol('trop-court'), poulpe: poulpe([1.12, -.3], joie), ...roi([-1, .1]) },
      script: [
        { plan: ['poulpe'], type: 'taille' }, { regarde: 'poulpe', vers: 0 }, { son: son('papier'), v: .4 }, { dit: 'p1', a: false, pause: .2 }, { plan: tous, type: 'large', zoom: .98 }, { regarde: 'poulpe', vers: 'roi' }, { va: 'roi', a: [.28, .15], d: 1.3 }, { attend: 1.1 }, { humeur: 'poulpe', est: 'surpris' }, { son: local('pouet'), v: .3 }, { attend: .4 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 3. Le bord, pas le dedans
      ...salle, persos: { plan: objet('tapis172_s06', [0, -.35], { c: .2 }), poulpe: poulpe([1.36, .3], { humeur: 'triste' }), lina: eleve('lina', [-1.15, .4]) },
      script: [
        { plan: ['poulpe'], type: 'taille', zoom: 1.05 }, { regarde: 'poulpe', vers: 0 }, { son: local('triste'), v: .35 }, { dit: 'p2', a: false, pause: .2 }, { plan: [[-1.15, .1, 1.45], [1.4, .1, 1.45]], type: 'large', zoom: 1.02, avance: .06 }, { regarde: ['lina', 'poulpe'], vers: 'plan' }, { humeur: 'plan', est: 'bord', retard: 1.6 }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .2 }, { regarde: 'poulpe', vers: 'lina' }, { humeur: 'poulpe', est: 'surpris' }, { attend: .5 },
      ] },
    { // 4. Longueur fois largeur
      ...salle, persos: { plan: objet('tapis172_s06', [0, -.35], { c: .2 }), noe: eleve('noe', [-1.15, .4]), poulpe: poulpe([1.36, .3]) },
      script: [
        { regarde: ['noe', 'poulpe'], vers: 'plan' }, { plan: [[-1.15, .1, 1.45], [1.4, .1, 1.45]], type: 'large', zoom: 1.02 }, { dit: 'n3', a: false, pause: .2 }, { dit: 'o1', a: false, geste: 'Idee', pause: .1 }, { son: son('etoile-2'), v: .45 }, { attend: .4 }, { regarde: 'poulpe', vers: 0 }, { humeur: 'poulpe', est: 'triste' }, { plan: ['poulpe'], type: 'taille', zoom: 1.05 }, { dit: 'p3', a: false, pause: .4 },
      ] },
    { // 5. Le bleu de chagrin
      ...salle, persos: { plan: objet('tapis172_s06', [0, -.35], { c: .2 }), pel: objet('pelote172_s06', [-.72, .5]), tempete: tempete([-1.15, .1]), poulpe: poulpe([1.36, .3], { humeur: 'triste' }) },
      script: [
        { plan: [[-1.5, .1, 1.5], [-.4, .3, 1.5]], type: 'large', zoom: .84 }, { regarde: 'tempete', vers: 'poulpe' }, { regarde: 'poulpe', vers: 'tempete' }, { attend: .3 }, { dit: 't1', a: false, pause: .1 }, { va: 'pel', a: [.6, .55], d: .9 }, { plan: [[-1.2, .1, 1.45], [1.4, .1, 1.45]], type: 'large', zoom: 1.02 }, { attend: .9 }, { humeur: 'poulpe', est: 'joie' }, { son: local('merci'), v: .4 }, { humeur: 'plan', est: 'tisse' }, { son: son('construit'), v: .35 }, { regarde: ['tempete', 'poulpe'], vers: 'plan' }, { attend: 2.5 }, { humeur: 'tempete', est: 'joie' }, { son: son('etoile-3'), v: .45 }, { attend: .7 },
      ] },
    { // 6. Le roi traverse sa salle
      ...salle, persos: { sol: sol('entier'), ...roi([-1.05, .15]), tempete: tempete([-1.2, -1.15], { humeur: 'content' }), lina: eleve('lina', [-.35, -1.2], joie), noe: eleve('noe', [.3, -1.2], joie), poulpe: poulpe([1.1, -1.15], joie) },
      script: [
        { plan: tous, type: 'large', zoom: 1.04, avance: .1 }, { regarde: ['tempete', 'lina', 'noe', 'poulpe'], vers: 'roi' }, { va: 'roi', a: [.95, .15], d: 2.2 }, { attend: .3 }, { dit: 'n4', a: false, pause: .1 }, { va: 'roi', a: [-.2, .15], d: 1.4 }, { attend: 1.4 }, { regarde: 'roi', vers: 0 }, { plan: [[-.8, .1, 1], [.5, .1, 1]], type: 'large', zoom: .72 }, { geste: 'roi', nom: 'Rire' }, { son: effet('applaudissements'), v: .22 }, { attend: 1 }, { plan: tous, type: 'large', zoom: 1.02 }, { fx: 'halo', sur: 'tempete', d: 2.5 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 24 : le toboggan trop pointu', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
