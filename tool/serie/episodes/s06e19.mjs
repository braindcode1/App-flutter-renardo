// Saison 6, épisode 19 : La phrase qui fait de l'ombre (leçon 250 : le harcèlement, en parler).
import { decor, eleve, prof, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, tri = { humeur: 'triste' }, cour = { decor: decor('ecole-foret', .6) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const bulle = (p, o = {}) => objet('bulle_s06', p, { tetu: false, borne: 60, ...o }), armoire = (p, h) => objet('armoire_s06', p, { humeur: h })
const canards = (x = 1.05) => ({ c1: bete('canard', .5, [x, .1], { tetu: false, borne: 70 }), c2: bete('canard', .44, [x + .42, .3], { tetu: false, borne: 70 }), c3: bete('canard', .47, [x + .16, -.42], { tetu: false, borne: 70 }) })
const tous = [[-1.2, 0, 1.6], [1.2, 0, 1.6]]
export default {
  titre: 'La phrase qui fait de l\'ombre', voix: REPLIQUES + '/s06e19', musique: musique('conte'), volume: .26,
  qui: { Narrateur: '-', Bulle: 'bulle', Lina: 'lina', 'Noé': 'noe', Flore: 'flore', 'Solène': 'solene' },
  scenes: [
    { // 1. Lundi
      ...cour, fondu: .6, debut: .8, persos: { bulle: bulle([-.35, .1]), arm: armoire([.5, -.25], 'phrase') },
      script: [
        { titre: 'La phrase qui fait de l\'ombre', petit: 'L\'école de Riko · Saison 6, épisode 19', d: 4 }, { plan: [[-.9, 0, 1.4], [.9, 0, 1.4]], type: 'large', zoom: 1.1, avance: .15 }, { attend: 3.8 }, { son: son('papier'), v: .4 }, { regarde: 'bulle', vers: 'arm' }, { plan: [[-.8, 0, 1.4], [.9, 0, 1.4]], type: 'large', zoom: .9 }, { dit: 'n1', a: false, pause: .3 },
      ] },
    { // 2. Mardi, mercredi, jeudi
      ...cour, persos: { bulle: bulle([-.35, .1], tri), arm: armoire([.5, -.25], 'phrase') },
      script: [
        { plan: [[-.9, 0, 1.9], [1, 0, 1.9]], type: 'large', zoom: 1, avance: .08 }, { regarde: 'bulle', vers: 'arm' }, { humeur: 'arm', est: 'pousse' }, { son: son('construit'), v: .35, retard: .6 }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'bulle', est: 'cache' }, { plan: ['bulle'], type: 'large', zoom: .62 }, { regarde: 'bulle', vers: 0 }, { attend: .5 }, { dit: 'b1', a: false, pause: .4 },
      ] },
    { // 3. Les rires, et les chaussures
      ...cour, persos: { bulle: bulle([-.05, .1], { humeur: 'cache' }), arm: armoire([-.1, -.55], 'armoire'), ...canards(.85), noe: eleve('noe', [-1.05, .2], tri) },
      script: [
        { regarde: ['c1', 'c2', 'c3'], vers: 'bulle' }, { plan: tous, type: 'large', zoom: 1.05, avance: .08 }, { mot: 'Ha ha !', sur: 'c1', d: 2, fond: '#ffe9b0' }, { attend: .5 }, { dit: 'n3', a: false, pause: .1 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { geste: 'noe', nom: 'Timide' }, { attend: .8 }, { regarde: 'noe', vers: 'bulle' }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { // 4. On le dit à un adulte
      ...cour, persos: { flore: prof('faon', [.55, .05]), noe: eleve('noe', [-2.6, .15], tri), lina: eleve('lina', [-3.1, .3]) },
      script: [
        { va: 'noe', a: [-.35, .15], d: 1.5 }, { va: 'lina', a: [-1.02, .1], d: 1.7 }, { plan: [[-1, 0, 1.45], [.8, 0, 1.45]], type: 'large', zoom: .95 }, { attend: 1.7 }, { regarde: ['noe', 'lina'], vers: 'flore' }, { regarde: 'flore', vers: 'noe' }, { plan: ['noe', 'flore'], type: 'taille' }, { dit: 'o1', a: 'flore', geste: 'Expliquer', pause: .3 }, { dit: 'n5', a: false, pause: .3 }, { humeur: 'noe', est: 'content' }, { regarde: 'flore', vers: 0 }, { plan: ['flore'], type: 'taille' }, { dit: 'f1', a: false, geste: 'Coeur', pause: .3 },
      ] },
    { // 5. On s'assoit à côté
      ...cour, persos: { bulle: bulle([0, .15], { humeur: 'cache' }), arm: armoire([.05, -.55], 'armoire'), lina: eleve('lina', [-2.6, .2]), noe: eleve('noe', [2.6, .2]) },
      script: [
        { va: 'lina', a: [-.72, .2], d: 1.3 }, { plan: tous, type: 'large', zoom: 1.05 }, { attend: 1.3 }, { regarde: 'lina', vers: 'bulle' }, { plan: [[-.95, .1, 1.35], [.45, .1, 1.35]], type: 'large', zoom: .82 }, { regarde: 'bulle', vers: 'lina' }, { dit: 'l1', a: 'bulle', pause: .2 }, { humeur: 'bulle', est: 'content' }, { va: 'noe', a: [.75, .2], d: 1.2 }, { plan: tous, type: 'large', zoom: 1.05 }, { attend: 1 }, { regarde: 'noe', vers: 'bulle' }, { humeur: 'arm', est: 'fond' }, { son: son('etoile-1'), v: .4 }, { dit: 'n6', a: false, pause: .3 },
      ] },
    { // 6. Un tuba
      ...cour, ton: 'soir', persos: { bulle: bulle([0, .15], joie), arm: armoire([.72, -.1], 'petite'), noe: eleve('noe', [-.85, .15], joie), lina: eleve('lina', [1.4, .1], joie) },
      script: [
        { plan: tous, type: 'large', zoom: 1.02 }, { regarde: ['noe', 'lina'], vers: 'bulle' }, { regarde: 'bulle', vers: 'arm' }, { attend: .3 }, { plan: [[-.35, .1, 1.1], [1, .1, 1.1]], type: 'large', zoom: .8 }, { regarde: 'bulle', vers: 0 }, { dit: 'b2', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Surpris', pause: .4 }, { plan: tous, type: 'large', zoom: 1.05, avance: .08 }, { fx: 'lucioles' }, { dit: 'n7', a: false, pause: .3 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 20 : trois chiffres pour une vie', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
