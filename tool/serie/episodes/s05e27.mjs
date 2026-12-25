// Saison 5, épisode 27 : La nuit où il plut des lettres (leçon 230 : l'eau s'évapore, forme des nuages, puis retombe).
import { decor, eleve, objet, prof, son, effet, musique, REPLIQUES } from '../commun.mjs'
const nuit = { decor: decor('foret-nuit', .58) }, Y = .86, goutte = (p, o = {}) => objet('goutte_s05e27', p, { tetu: false, borne: 40, ...o }), branche = () => objet('branche_s05e27', [0, -.32, Y], { tetu: true }), nuage = (p, o = {}) => objet('nuage_s05e10', p, { h: .62, tetu: true, ...o })
const perle = (p, o = {}) => goutte(p, { mot: 'l\'eau', ...o }), mamie = (p, o = {}) => goutte(p, { mot: 'mon château', mamie: true, c: '#8a9cf0', t: 1.4, ...o }), ca = (p, o = {}) => goutte(p, { mot: 'bouge', c: '#3fd0c0', t: 1.25, ...o }), cb = (p, o = {}) => goutte(p, { mot: 'regardez', c: '#5f8cf5', t: 1.25, ...o }), cc = (p, o = {}) => goutte(p, { mot: 'où', c: '#59c8f0', t: 1.1, ...o }), ploc = (p, o = {}) => goutte(p, { mot: 'remonte', c: '#7ad8ff', t: .95, ...o })
export default {
  titre: 'La nuit où il plut des lettres', voix: REPLIQUES + '/s05e27', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Perle: 'perle', 'Mamie Rosée': 'mamie', Ploc: 'ploc', Riko: 'riko', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Il pleut des mots
      ...nuit, fondu: .6, debut: .8, persos: { noe: eleve('noe', [-.95, .1]), cb: cb([-.38, .1, 3.2]), ca: ca([1.02, 0, 3.4]), cc: cc([.52, .25, 3.6]), perle: perle([-.05, .5, 3.8]) },
      script: [
        { titre: 'La nuit où il plut des lettres', petit: 'L\'école de Riko · Saison 5, épisode 27', d: 4 }, { plan: ['noe', [.6, .1, 1]], type: 'taille', zoom: 1, avance: .12 }, { son: effet('pluie'), v: .3 }, { attend: 3.7 }, { va: 'cb', a: [-.38, .1, 0], d: .9 }, { va: 'ca', a: [1.02, 0, 0], d: .9, retard: 1 }, { va: 'cc', a: [.52, .25, 0], d: .9, retard: 2.1 }, { regarde: 'noe', vers: 'ca', retard: 1.2 }, { dit: 'n1', a: false, pause: .2 }, { va: 'perle', a: [-.05, .5, 0], d: .8 }, { attend: .9 }, { regarde: 'noe', vers: 'perle' }, { humeur: 'perle', est: 'joie' }, { dit: 'o1', a: 'perle', geste: 'Surprise', pause: .1 }, { plan: ['perle'], type: 'taille', zoom: 1.15 }, { dit: 'p1', a: false, pause: .4 },
      ] },
    { // 2. Un message mélangé
      ...nuit, persos: { branche: branche(), cb: cb([-.8, -.3, Y]), perle: perle([0, -.3, Y]), ca: ca([.72, -.3, Y]), mamie: mamie([-.45, .25]), cc: cc([.5, .25]) },
      script: [
        { plan: [[-.8, 0, 1.5], [.8, 0, 1.5]], type: 'taille', zoom: 1.02 }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'perle', est: 'joie' }, { dit: 'p2', a: false, pause: .3 }, { humeur: 'perle', est: 'content' }, { dit: 'n3', a: false, pause: .3 }, { humeur: 'cc', est: 'triste', retard: 4 }, { humeur: 'ca', est: 'surpris', retard: 3 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['mamie'], type: 'taille', zoom: 1.1 }, { dit: 'r1', a: false, pause: .4 },
      ] },
    { // 3. Le petit Ploc a le vertige
      ...nuit, persos: { na: nuage([.35, -.35, 1.15]), ploc: ploc([.35, -.2, 1.62], { humeur: 'triste' }), lina: eleve('lina', [-.75, .1]), perle: perle([.15, .45]), riko: prof('riko', [2.9, .1]) },
      script: [
        { regarde: 'lina', vers: 0 }, { plan: ['lina', 'perle'], type: 'taille', zoom: 1 }, { attend: .2 }, { dit: 'l1', a: false, geste: 'JeNeSaisPas', pause: .2 }, { plan: ['na', 'ploc'], type: 'taille', zoom: 1.05 }, { humeur: 'ploc', est: 'triste' }, { dit: 'k1', a: false, pause: .3 }, { plan: ['lina', 'perle', 'ploc'], type: 'taille', zoom: 1 }, { humeur: 'perle', est: 'joie' }, { dit: 'p3', a: false, pause: .2 }, { va: 'riko', a: [.95, .1], d: 1.4 }, { attend: 1.4 }, { plan: ['lina', 'perle', 'riko'], type: 'taille', zoom: 1 }, { regarde: 'lina', vers: 'riko' }, { dit: 'i1', a: 'perle', geste: 'PresenterAGauche', pause: .4 },
      ] },
    { // 4. La théière
      ...nuit, persos: { theiere: objet('theiere_s05e11', [.05, .1], { h: .62, tetu: true }), mamie: mamie([-.75, .3]), perle: perle([.8, .3]), na: nuage([.05, -.35, 1.75]) },
      script: [
        { plan: ['mamie', 'theiere', 'perle'], type: 'taille', zoom: 1.02 }, { dit: 'c1', a: false, pause: .2 }, { va: 'mamie', a: [-.05, .12, .55], d: .7 }, { son: son('jeu-ouvre'), v: .3 }, { attend: .7 }, { humeur: 'mamie', est: 'joie' }, { dit: 'r2', a: false, pause: .2 }, { humeur: 'mamie', est: 'vapeur' }, { va: 'perle', a: [.15, .12, .5], d: .7, retard: .6 }, { humeur: 'perle', est: 'vapeur', retard: 1.8 }, { fx: 'poussiere', sur: 'theiere', R: .5, h: 2, n: 50, d: 7, couleur: '#ffffff' }, { attend: .6 }, { plan: ['theiere', [0, .1, 2]], type: 'taille', zoom: 1 }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { // 5. Dans le nuage
      ...nuit, persos: { na: nuage([0, -.2, .75], { h: 1.05 }), ploc: ploc([0, .1, 1.62], { mot: '' }), mamie: mamie([-2.2, .1, 2.1], { mot: '' }), perle: perle([2.2, .1, 2.1], { mot: '' }), ca: ca([-2.6, -.1, 2.4], { mot: '' }), cb: cb([2.6, -.1, 2.4], { mot: '' }) },
      script: [
        { va: 'mamie', a: [-.42, .1, 1.52], d: 1.2 }, { va: 'perle', a: [.42, .1, 1.52], d: 1.2, retard: .3 }, { va: 'ca', a: [-.72, -.15, 1.4], d: 1.2, retard: .7 }, { va: 'cb', a: [.72, -.15, 1.4], d: 1.2, retard: .9 }, { plan: [[-.75, 0, 1.9], [.75, 0, 1.2]], type: 'taille', zoom: 1 }, { attend: 1.6 }, { regarde: ['mamie', 'perle', 'ploc'], vers: 0 }, { humeur: 'ploc', est: 'surpris' }, { dit: 'k2', a: false, pause: .2 }, { humeur: 'mamie', est: 'joie' }, { dit: 'r3', a: false, pause: .2 }, { humeur: 'ploc', est: 'joie' }, { fx: 'coeur', sur: 'ploc', R: .5, h: .8, n: 10, d: 4 }, { dit: 'n6', a: false, pause: .2 }, { dit: 'p4', a: false, pause: .3 }, { plan: ['ploc'], type: 'taille', zoom: 1.3 }, { dit: 'k3', a: false, pause: .4 },
      ] },
    { // 6. La phrase
      ...nuit, persos: { branche: branche(), mamie: mamie([-.5, -.3, 3.6]), ca: ca([.55, -.3, 3.6]), cb: cb([-.85, .25, 3.6]), cc: cc([-.28, .25, 3.6]), perle: perle([.22, .25, 3.6]), ploc: ploc([.85, .25, 3.6]) },
      script: [
        { plan: [[-.8, 0, 1.5], [.8, 0, 1.5]], type: 'taille', zoom: 1.02 }, { attend: .3 }, { va: 'mamie', a: [-.5, -.3, Y], d: .6 }, { va: 'ca', a: [.55, -.3, Y], d: .6, retard: .5 }, { va: 'cb', a: [-.85, .25, 0], d: .6, retard: 1.3 }, { va: 'cc', a: [-.28, .25, 0], d: .6, retard: 1.8 }, { va: 'perle', a: [.22, .25, 0], d: .6, retard: 2.2 }, { va: 'ploc', a: [.85, .25, 0], d: .6, retard: 2.7 }, { attend: .4 }, { dit: 'n7', a: false, pause: .6 }, { humeur: 'ploc', est: 'joie' }, { son: effet('applaudissements'), v: .25 }, { fx: 'lucioles', sur: 'perle', R: 1.4, h: 1.8, n: 18, d: 5 }, { attend: 1.4 },
      ] },
    { // 7. On remonte ?
      ...nuit, persos: { lina: eleve('lina', [-.9, 0]), noe: eleve('noe', [.95, 0]), perle: perle([-.28, .4], { mot: '' }), ploc: ploc([.3, .45], { mot: '', humeur: 'joie' }) },
      script: [
        { plan: ['lina', 'perle', 'ploc', 'noe'], type: 'taille', zoom: .95 }, { dit: 'l2', a: false, geste: 'Idee', pause: .2 }, { dit: 'n8', a: false, pause: .2 }, { regarde: ['lina', 'noe'], vers: 'perle' }, { dit: 'p5', a: false, pause: .2 }, { dit: 'l3', a: 'perle', geste: 'Saluer', pause: .2 }, { dit: 'o2', a: 'ploc', geste: 'PouceLeve', pause: .2 }, { plan: ['ploc'], type: 'taille', zoom: 1.3 }, { humeur: 'ploc', est: 'joie' }, { dit: 'k4', a: false, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 28 : le caillou dans la baignoire', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
