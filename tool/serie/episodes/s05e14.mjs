// Saison 5, épisode 14 : Le tour du monde d'une goutte (leçon 230 : le cycle de l'eau ; elle s'évapore, forme des nuages, retombe, rejoint la mer et recommence).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ciel = { decor: decor('ciel', .56) }, riv = { decor: decor('riviere', .56) }, tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 50, ...o }), nuage = (p, o = {}) => objet('nuage_s05e10', p, { h: .55, tetu: true, ...o }), perle = (p, o = {}) => objet('perle_s05', p, { h: .42, tetu: false, borne: 60, ...o }), soleil = (p, o = {}) => objet('soleil_s05e10', p, { h: .62, tetu: false, borne: 40, ...o })
const flaque = (o = {}) => objet('flaque_s05e10', [0, .1], { tetu: true, ...o })
export default {
  titre: 'Le tour du monde d\'une goutte', voix: REPLIQUES + '/s05e14', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', 'Dame Tempête': 'tempete', Perle: 'perle', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. La collection
      ...ciel, fondu: .6, debut: .8, persos: { na: nuage([-.95, -.5, .95]), nb: nuage([0, -.6, 1.25]), nc: nuage([.95, -.5, .95]), tempete: tempete([2.6, .1]) },
      script: [
        { titre: 'Le tour du monde d\'une goutte', petit: 'L\'école de Riko · Saison 5, épisode 14', d: 4 }, { plan: ['na', 'nb', 'nc'], type: 'taille', zoom: .95, avance: .15 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { va: 'tempete', a: [0, .2], d: 2.2 }, { plan: ['tempete'], type: 'taille', suit: true, zoom: .9 }, { attend: 2.2 }, { mot: 'N° 1', sur: 'na', d: 3.6 }, { mot: 'N° 2', sur: 'nb', d: 3, retard: .6 }, { mot: 'N° 3', sur: 'nc', d: 2.4, retard: 1.2 }, { son: son('tampon'), v: .4 }, { son: son('tampon'), v: .4, retard: .6 }, { son: son('tampon'), v: .4, retard: 1.2 }, { regarde: 'tempete', vers: 'na' }, { plan: ['na', 'tempete', 'nc'], type: 'taille' }, { attend: 1 }, { regarde: 'tempete', vers: 'nc' }, { attend: 1.4 }, { regarde: 'tempete', vers: 0 }, { plan: ['tempete'], type: 'taille', avance: .1 }, { dit: 'd1', a: false, pause: .5 },
      ] },
    { // 2. La dernière goutte
      ...riv, persos: { flaque: flaque(), perle: perle([0, .12], { humeur: 'triste' }), noe: eleve('noe', [-.95, -.15], { ry: 25 }), lina: eleve('lina', [.95, -.15], { ry: -25 }), soleil: soleil([1.9, -1, 2.6]) },
      script: [
        { plan: ['noe', 'perle', 'lina'], type: 'taille', avance: .1 }, { attend: 1.2 }, { dit: 'o1', a: false, geste: 'JaiFaim', pause: .3 }, { regarde: 'lina', vers: 0 }, { plan: ['lina', 'perle'], type: 'taille' }, { dit: 'l1', a: false, geste: 'LeverLesBras', pause: .4 }, { regarde: ['lina', 'noe'], vers: 'perle' }, { humeur: 'perle', est: 'joie' }, { plan: ['perle'], type: 'taille', zoom: .9 }, { dit: 'p1', a: false, pause: .4 }, { va: 'soleil', a: [.6, -1, 1.45], d: 1.8 }, { plan: ['noe', 'perle', 'lina'], type: 'taille' }, { attend: 1.9 }, { dit: 'n2', a: false, pause: .1 }, { humeur: 'perle', est: 'vapeur' }, { mot: 'Vapeur d’eau', sur: 'perle', d: 3.4, fond: '#ffe9a8' }, { taille: 'flaque', a: .35, d: 2 }, { va: 'perle', a: [0, .1, 1.5], d: 3 }, { plan: ['noe', 'soleil', 'lina'], type: 'taille', zoom: .9 }, { attend: 1 }, { dit: 'o2', a: false, geste: 'MontrerEnHaut', pause: .2 }, { dit: 'l2', a: false, geste: 'Coucou', pause: .6 },
      ] },
    { // 3. On revient toujours
      ...ciel, persos: { tempete: tempete([.55, -.1]), perle: perle([-.75, .1, -1.1]), nb: nuage([1.35, -.7, 1.25]), na: nuage([-1.1, -.8, 1.35]) },
      script: [
        { va: 'perle', a: [-.6, .1, .45], d: 2.2 }, { plan: ['perle', 'tempete'], type: 'taille' }, { attend: 2.1 }, { regarde: 'tempete', vers: 'perle' }, { regarde: 'perle', vers: 'tempete' }, { dit: 'd2', a: 'perle', pause: .3 }, { humeur: 'perle', est: 'surpris' }, { plan: ['na', 'tempete', 'nb'], type: 'taille', zoom: .9 }, { attend: 1.6 }, { humeur: 'perle', est: 'joie' }, { plan: ['perle'], type: 'taille', zoom: .9 }, { dit: 'p2', a: 'tempete', pause: .3 }, { va: 'perle', a: [.55, .75, .45], d: 1 }, { va: 'perle', a: [1.25, .1, .45], d: 1, retard: 1 }, { plan: ['perle', 'tempete'], type: 'taille', suit: true, zoom: .9 }, { attend: 2.1 }, { humeur: 'tempete', est: 'surpris' }, { plan: ['tempete'], type: 'taille', avance: .15 }, { dit: 'd3', a: 'perle', pause: .8 }, { humeur: 'tempete', est: 'content' }, { regarde: 'tempete', vers: 'na' }, { plan: ['na', 'tempete', 'nb'], type: 'taille', zoom: .9 }, { attend: .8 }, { humeur: 'na', est: 'pleut' }, { son: effet('pluie'), v: .4 }, { humeur: 'nb', est: 'pleut', retard: .5 }, { attend: 2 },
      ] },
    { // 4. Il pleut !
      ...riv, persos: { riviere: objet('riviere_s05e08', [.05, -.75], { h: 1.15, claire: true, tetu: true }), na: nuage([-.45, -.5, 1.5], { h: .7, humeur: 'pleut' }), perle: perle([.05, .3, 2.6]), noe: eleve('noe', [-.9, .1]), lina: eleve('lina', [.98, .1]) },
      script: [
        { son: effet('pluie'), v: .45 }, { humeur: 'na', est: 'pleut' }, { plan: ['noe', 'na', 'lina'], type: 'taille', zoom: .9 }, { attend: 1.2 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .3 }, { plan: ['noe', 'riviere', 'lina'], type: 'taille' }, { va: 'perle', a: [.05, .3, 0], d: 1 }, { son: son('carte'), v: .5, retard: .9 }, { humeur: 'perle', est: 'joie', retard: 1 }, { attend: 1.5 }, { plan: ['perle', 'riviere'], type: 'taille' }, { regarde: ['lina', 'noe'], vers: 'perle' }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'lina', 'perle'], type: 'taille' }, { dit: 'o4', a: 'lina', geste: 'Saut_De_Joie', pause: .1 }, { geste: 'lina', nom: 'Saut_De_Joie' }, { attend: 1.6 }, { va: 'perle', a: [3, -.4], d: 2.2 }, { regarde: ['lina', 'noe'], vers: 'perle' }, { attend: 1.6 },
      ] },
    { // 5. Bonjour, la mer
      decor: decor('mer', .56), persos: { mer: objet('mer_s05', [0, -.3]), perle: perle([-2.4, .25, .15]), soleil: soleil([1.1, -1, 1.35]) },
      script: [
        { va: 'perle', a: [-.2, .35, .15], d: 2 }, { plan: ['perle'], type: 'taille', suit: true, zoom: .8 }, { attend: 2 }, { regarde: 'perle', vers: 0 }, { dit: 'p3', a: false, pause: .4 }, { regarde: 'perle', vers: 'soleil' }, { plan: ['perle', 'soleil'], type: 'taille', zoom: .9 }, { dit: 'n4', a: false, pause: .1 }, { humeur: 'perle', est: 'vapeur' }, { mot: 'Et ça recommence !', sur: 'soleil', d: 2.4, fond: '#ffe9a8' }, { va: 'perle', a: [.1, .2, 1.9], d: 2.8 }, { attend: 2.4 },
      ] },
    { // 6. Toutes revenues
      ...ciel, persos: { tempete: tempete([0, 0], { humeur: 'triste' }), na: nuage([-2.8, -.5, 1.2]), nc: nuage([2.8, -.5, 1.2]), perle: perle([.75, .3, -1.2]) },
      script: [
        { plan: ['tempete'], type: 'taille', avance: .1 }, { regarde: 'tempete', vers: -35 }, { attend: 1 }, { regarde: 'tempete', vers: 35 }, { attend: 1.1 }, { va: 'na', a: [-.95, -.5, 1.2], d: 1.8 }, { va: 'nc', a: [.95, -.5, 1.2], d: 1.8, retard: .4 }, { va: 'perle', a: [.72, .3, .35], d: 1.8, retard: .8 }, { humeur: 'tempete', est: 'surpris', retard: .8 }, { attend: 1.7 }, { plan: ['tempete', 'perle'], type: 'taille', suit: true, zoom: .9 }, { attend: 1.4 }, { humeur: 'tempete', est: 'content' }, { plan: ['tempete', 'perle'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { dit: 'd4', a: false, pause: .2 }, { regarde: 'tempete', vers: 'perle' }, { regarde: 'perle', vers: 'tempete' }, { humeur: 'perle', est: 'joie' }, { attend: 1 }, { plan: ['na', 'tempete', 'nc'], type: 'taille', zoom: .9 }, { regarde: 'tempete', vers: 0 }, { dit: 'n5', a: false, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 15 : le robinet et le grand voyage', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
