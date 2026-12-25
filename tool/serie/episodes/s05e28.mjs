// Saison 5, épisode 28 : Le caillou dans la baignoire (leçon 516 : on plonge l'objet, l'eau monte de son volume).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const plouf_ = new URL('../plouf.mp3', import.meta.url).pathname, labo = { decor: decor('laboratoire', .6) }, temple = { decor: decor('temple', .6) }, biscornu = (p, o = {}) => objet('biscornu_s05e28', p, { h: .62, tetu: false, borne: 45, ...o }), cuve = (o = {}) => objet('cuve_s05e28', [0, -.1], { h: 1.1, tetu: true, ...o }), porte = (o = {}) => objet('porte_s05e28', [0, -.5], { h: 2.1, tetu: true, ...o })
const savant = (p, o = {}) => objet('bonhomme_s05e17', p, { h: 1.2, corps: '#f4f0fa', tablier: '#7fc9e8', cheveux: '#f2f2f6', moustache: '#e4e4ec', sourcils: '#c9c9d4', lunettes: '#3f7fc0', pantalon: '#4a5a8a', humeur: 'content', borne: 40, tetu: false, ...o })
export default {
  titre: 'Le caillou dans la baignoire', voix: REPLIQUES + '/s05e28', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', 'Professeur Plouf': 'savant', Biscornu: 'biscornu', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Un bain très intéressant
      ...labo, fondu: .6, debut: .8, persos: { bain: objet('baignoire_s05e13', [0, .1], { h: .82, tetu: true }), savant: savant([0, -.02, .95], { corps: '#ffb3a0', tablier: undefined, borne: 30 }) },
      script: [
        { titre: 'Le caillou dans la baignoire', petit: 'L\'école de Riko · Saison 5, épisode 28', d: 4 }, { plan: ['bain', [0, 0, 1.6]], type: 'taille', zoom: 1.05, avance: .12 }, { attend: 3.9 }, { va: 'savant', a: [0, -.02, .2], d: .7 }, { son: plouf_, v: .5, retard: .5 }, { fx: 'poussiere', sur: 'bain', R: 1, h: .9, n: 30, d: 3, couleur: '#8fd8ff' }, { humeur: 'savant', est: 'joie' }, { attend: .5 }, { dit: 'n1', a: false, pause: .3 }, { va: 'savant', a: [0, -.02, .45], d: .8, retard: 1.6 }, { va: 'savant', a: [0, -.02, .2], d: .8, retard: 3.6 }, { dit: 's1', a: false, pause: .4 },
      ] },
    { // 2. Biscornu
      ...labo, persos: { lina: eleve('lina', [-2.8, .05]), noe: eleve('noe', [2.8, .05]), biscornu: biscornu([-2.2, .3]) },
      script: [
        { plan: [[-.8, 0, 1.1], [.8, 0, 1.1]], type: 'taille', zoom: 1 }, { va: 'lina', a: [-.8, .05], d: 1.4 }, { va: 'noe', a: [.85, .05], d: 1.4 }, { va: 'biscornu', a: [0, .3], d: 1.6 }, { dit: 'n2', a: false, pause: .1 }, { regarde: 'biscornu', vers: 0 }, { regarde: ['lina', 'noe'], vers: 'biscornu' }, { dit: 'l1', a: 'biscornu', geste: 'PresenterAGauche', pause: .1 }, { plan: ['biscornu'], type: 'taille', zoom: 1.05 }, { dit: 'b1', a: false, pause: .3 }, { humeur: 'biscornu', est: 'triste' }, { dit: 'b2', a: false, pause: .3 }, { plan: ['lina', 'biscornu', 'noe'], type: 'taille', zoom: 1 }, { dit: 'l2', a: 'biscornu', geste: 'Coeur', pause: .4 },
      ] },
    { // 3. Le ruban veut rentrer
      ...labo, persos: { savant: savant([-.72, 0]), biscornu: biscornu([.12, .25]), ruban: objet('ruban_s05e21', [.75, .4], { h: .55, tetu: false, borne: 60 }), noe: eleve('noe', [2.9, 0]) },
      script: [
        { regarde: 'savant', vers: 'biscornu' }, { plan: ['savant', 'biscornu', 'ruban'], type: 'taille', zoom: .95 }, { humeur: 'ruban', est: 'l100' }, { son: son('carte'), v: .5 }, { dit: 's2', a: 'biscornu', pause: .2 }, { humeur: 'savant', est: 'surpris' }, { humeur: 'ruban', est: 'l12' }, { humeur: 'ruban', est: 'fache' }, { va: 'ruban', a: [3, .5], d: 1.6, retard: 3.2 }, { dit: 'n3', a: false, pause: .2 }, { va: 'noe', a: [.95, 0], d: 1.2 }, { attend: 1.2 }, { plan: ['savant', 'biscornu', 'noe'], type: 'taille', zoom: .95 }, { regarde: ['savant', 'biscornu'], vers: 'noe' }, { dit: 'o1', a: false, geste: 'Idee', pause: .4 },
      ] },
    { // 4. Plouf !
      ...labo, persos: { cuve: cuve(), savant: savant([-.98, .1]), biscornu: biscornu([.92, .25]) },
      script: [
        { regarde: 'savant', vers: 'biscornu' }, { plan: ['savant', 'cuve', 'biscornu'], type: 'taille', zoom: .95 }, { humeur: 'biscornu', est: 'surpris' }, { dit: 'b3', a: false, pause: .2 }, { dit: 's3', a: 'biscornu', pause: .3 }, { regarde: 'savant', vers: 0 }, { mot: '5 litres', sur: 'cuve', d: 5, fond: '#ffe9a8' }, { dit: 'c1', a: false, pause: .3 }, { va: 'biscornu', a: [.1, -.1, 1.45], d: .6 }, { attend: .65 }, { plan: ['cuve'], type: 'taille', zoom: 1.05 }, { va: 'biscornu', a: [-.08, -.1, .08], d: .6 }, { son: plouf_, v: .7, retard: .3 }, { humeur: 'cuve', est: 'n7', retard: .35 }, { attend: 1.6 }, { humeur: 'biscornu', est: 'content' }, { regarde: 'biscornu', vers: 0 }, { mot: '7 litres', sur: 'cuve', d: 3, fond: '#ffe9a8' }, { attend: 1 }, { plan: ['savant', 'cuve'], type: 'taille', zoom: .95 }, { humeur: 'savant', est: 'joie' }, { dit: 's4', a: false, pause: .3 }, { mot: '7 − 5 = 2 litres', sur: 'cuve', d: 3.5, fond: '#ffe9a8' }, { humeur: 'biscornu', est: 'joie' }, { dit: 'b4', a: false, pause: .5 },
      ] },
    { // 5. Un creux qui lui ressemble
      ...temple, persos: { porte: porte(), biscornu: biscornu([-2.6, .75], { h: .5 }), noe: eleve('noe', [1.15, .2]) },
      script: [
        { plan: ['porte'], type: 'taille', zoom: 1.02, avance: .12 }, { va: 'biscornu', a: [-.55, .75], d: 1.6, retard: 5 }, { dit: 'n4', a: false, pause: .2 }, { regarde: 'biscornu', vers: 'porte' }, { humeur: 'biscornu', est: 'surpris' }, { plan: ['biscornu', 'porte'], type: 'taille', zoom: .9 }, { regarde: 'biscornu', vers: 0 }, { dit: 'b5', a: false, pause: .3 }, { va: 'biscornu', a: [0, -.4, .74], d: 1.1 }, { attend: 1 }, { regarde: 'biscornu', vers: 0 }, { son: son('tampon'), v: .6, retard: .9 }, { humeur: 'porte', est: 'clic', retard: 1 }, { dit: 'n5', a: false, pause: .3 }, { humeur: 'biscornu', est: 'content' }, { plan: [[-.4, -.4, 1.35], [.4, -.4, 1.35]], type: 'taille', zoom: .95 }, { dit: 'b6', a: false, pause: .5 },
      ] },
    { // 6. On entend la mer
      ...temple, persos: { porte: porte({ etat: 'clic' }), biscornu: biscornu([0, -.4, .74], { h: .5, humeur: 'joie' }), lina: eleve('lina', [-1.05, .3]), noe: eleve('noe', [1.05, .3]), savant: savant([2.9, .6]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'porte' }, { plan: ['lina', 'porte', 'noe'], type: 'taille', zoom: .95 }, { fx: 'lucioles', sur: 'porte', R: 1.2, h: 2, n: 20, d: 8 }, { son: effet('pluie'), v: .12 }, { dit: 'n6', a: false, pause: .3 }, { regarde: ['lina', 'noe'], vers: 0 }, { dit: 'l3', a: false, geste: 'Surprise', pause: .1 }, { dit: 'o2', a: false, geste: 'Applaudir', pause: .1 }, { va: 'savant', a: [.35, .75], d: 1.4 }, { attend: 1.4 }, { regarde: 'savant', vers: 0 }, { plan: ['lina', 'savant', 'noe'], type: 'taille', zoom: .95 }, { dit: 's5', a: false, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 29 : la mer à deux étages', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
