// Saison 5, épisode 8 : La rivière en colère (leçon 224 : filtrer ; claire ne veut pas dire bonne à boire).
import { decor, eleve, objet, nature, son, effet, musique, REPLIQUES } from '../commun.mjs'
const riv = { decor: decor('riviere', .56) }, joie = { humeur: 'joie' }, X = .85, Z = -.55, vivant = { tetu: false, borne: 60 }
const herbes = [{ glb: nature('buisson-1'), h: .4, x: -2.4, z: -1.3 }, { glb: nature('buisson-2'), h: .5, x: 2.9, z: -1.9 }, { glb: nature('feuillu-1'), h: 2.8, x: -3.1, z: -3.6 }]
const riviere = (o = {}) => objet('riviere_s05e08', [X, Z], { h: 1, borne: 50, tetu: false, humeur: 'fache', ...o }), eau = (o = {}) => objet('ruisseau', [X, 0], { l: 1.25, trouble: 1, ...o })
const gaston = (p, o = {}) => objet('poisson_s05e08', p, { ...vivant, h: .55, c: '#5b9bd8', c2: '#3a6fb0', moustache: true, lunettes: true, f: .4, ...o }), berthe = (p, o = {}) => objet('poisson_s05e08', p, { ...vivant, h: .52, c: '#ff9d4d', c2: '#e6742a', noeud: true, f: 1.7, ...o })
const filtre = (o = {}) => objet('filtre_s05e08', [.12, -.25], { h: 1.05, ...o })
export default {
  titre: 'La rivière en colère', voix: REPLIQUES + '/s05e08', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Rivière': 'riviere', Gaston: 'gaston', Berthe: 'berthe', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { // 1. Personne ne doit la regarder
      ...riv, objets: herbes, fondu: .6, debut: .8, persos: { eau: eau(), riviere: riviere(), lina: eleve('lina', [-3.2, .1]), noe: eleve('noe', [-3.8, -.1]) },
      script: [
        { son: effet('pluie'), v: .15 }, { titre: 'La rivière en colère', petit: 'L\'école de Riko · Saison 5, épisode 8', d: 4 }, { plan: ['riviere'], type: 'taille', zoom: .8, avance: .25, tourne: 5 }, { regarde: 'riviere', vers: 25 }, { attend: 4 }, { dit: 'n1', a: false, pause: .3 },
        { va: 'lina', a: [-.75, .1], d: 2.2 }, { va: 'noe', a: [-1.3, -.15], d: 2.4 }, { plan: [[-1.1, 0, 1], [X + .45, Z, .8]], type: 'taille', zoom: .95 }, { attend: 2.3 }, { regarde: 'lina', vers: 'riviere' }, { regarde: 'noe', vers: 'riviere' }, { dit: 'o5', a: 'riviere', geste: 'Saluer', pause: .1 }, { plan: ['riviere'], type: 'moyen', avance: .08 }, { regarde: 'riviere', vers: 0 }, { dit: 'r1', a: false, pause: .2 }, { regarde: 'riviere', vers: 60 }, { son: effet('vent'), v: .3 }, { attend: .9 },
      ] },
    { // 2. Sous l'eau trouble
      ...riv, persos: { fond: objet('eau_s05e08', [0, 0]), gaston: gaston([-1.5, 0, .85], { ry: 60 }), berthe: berthe([1.5, 0, .9], { ry: -60 }), caillou: { ...objet('pierre_s05e08', [.02, .1, .62], { h: .62 }), taille: 0 } },
      script: [
        { plan: [[0, 0, 1.4], [-.38, 0, .8], [.38, 0, .8]], type: 'taille', zoom: 1.25, avance: .12 }, { va: 'gaston', a: [-.27, 0, .85], d: 1.8, retard: 1.2 }, { va: 'berthe', a: [.27, 0, .9], d: 1.8, retard: 1.2 }, { son: son('tampon'), v: .6, retard: 2.95 }, { humeur: ['gaston', 'berthe'], est: 'surpris', retard: 3 }, { va: 'gaston', a: [-.42, 0, .85], d: .25, retard: 3 }, { va: 'berthe', a: [.42, 0, .9], d: .25, retard: 3 }, { dit: 'n2', a: false, pause: .2 }, { humeur: ['gaston', 'berthe'], est: 'content' }, { regarde: 'gaston', vers: 25 }, { regarde: 'berthe', vers: -25 }, { dit: 'g1', a: false, pause: .2 }, { dit: 'b1', a: false, pause: .2 },
        { va: 'berthe', a: [1.7, 0, 1], d: 1.4 }, { taille: 'caillou', a: 1, d: .01, retard: .9 }, { attend: 1.4 }, { plan: ['gaston', [.05, .1, 1.1]], type: 'taille', zoom: 1.15 }, { va: 'gaston', a: [-.33, .1, .72], d: .7 }, { attend: .7 }, { son: son('tampon'), v: .6 }, { humeur: 'gaston', est: 'surpris' }, { va: 'gaston', a: [-.48, .1, .72], d: .25 }, { attend: .5 }, { humeur: 'gaston', est: 'content' }, { regarde: 'gaston', vers: 25 }, { dit: 'g2', a: false, pause: .6 },
      ] },
    { // 3. Le filtre
      ...riv, objets: herbes, persos: { eau: eau(), riviere: riviere({ ry: 30 }), filtre: filtre(), lina: eleve('lina', [-.5, -.2]), noe: eleve('noe', [-1.1, -.35]) },
      script: [
        { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina', 'filtre'], type: 'taille', zoom: .92 }, { attend: .5 }, { dit: 'l1', a: 'noe', geste: 'Idee', pause: .2 }, { regarde: 'lina', vers: 'filtre' }, { regarde: 'noe', vers: 'filtre' }, { plan: ['lina', 'filtre'], type: 'taille', angle: 6 }, { dit: 'l2', a: 'filtre', geste: 'PresenterAGauche', pause: .2 }, { humeur: 'filtre', est: 'coule' }, { son: effet('pluie'), v: .25 }, { plan: ['filtre'], type: 'moyen', zoom: .9, avance: .12 }, { attend: 1.4 }, { mot: 'filtrer', sur: 'filtre', d: 4, fond: '#d3f0ff' }, { dit: 'n3', a: false, pause: .5 },
        { plan: ['filtre', 'riviere'], type: 'taille', zoom: 1.05 }, { humeur: 'riviere', est: 'surpris' }, { regarde: 'riviere', vers: 'filtre' }, { attend: 1 }, { dit: 'l3', a: 'riviere', geste: 'PresenterAGauche', pause: .2 }, { plan: ['riviere'], type: 'moyen', avance: .1 }, { dit: 'r2', a: false, pause: .5 },
      ] },
    { // 4. Claire, mais pas bonne à boire
      ...riv, objets: herbes, persos: { eau: eau(), riviere: riviere({ ry: -20, humeur: 'surpris' }), filtre: filtre({ plein: true }), lina: eleve('lina', [-.95, -.15]), noe: eleve('noe', [-.4, -.2]) },
      script: [
        { regarde: 'noe', vers: 'filtre' }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'filtre'], type: 'taille', angle: 5 }, { attend: .4 }, { dit: 'o1', a: 'filtre', geste: 'LeverLaMain', pause: .1 }, { plan: ['lina', 'noe', 'filtre'], type: 'taille', zoom: .95 }, { dit: 'l4', a: 'noe', geste: 'Non', pause: .1 }, { regarde: 'noe', vers: 'lina' }, { dit: 'l5', a: 'noe', geste: 'Parle_Explique', pause: .3 }, { plan: ['filtre'], type: 'moyen', zoom: 1.05, avance: .1 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['noe'], type: 'taille', zoom: 1.1 }, { dit: 'o3', a: false, geste: 'PouceLeve', pause: .3 },
      ] },
    { // 5. Sous l'eau, on y voit
      ...riv, persos: { fond: objet('eau_s05e08', [0, 0]), gaston: gaston([-.42, 0, .85], { ry: 25 }), berthe: berthe([.42, 0, .9], { ry: -25 }), caillou: objet('pierre_s05e08', [1.05, -.25, .02], { h: .55 }) },
      script: [
        { plan: [[0, 0, 1.4], [-.38, 0, .8], [.38, 0, .8]], type: 'taille', zoom: 1.25, avance: .12 }, { humeur: 'fond', est: 'claire', retard: 1 }, { son: son('etoile-2'), v: .4, retard: 2.6 }, { dit: 'n5', a: false, pause: .3 }, { humeur: ['gaston', 'berthe'], est: 'surpris' }, { attend: .6 }, { plan: ['gaston', 'berthe'], type: 'taille', zoom: 1.1 }, { dit: 'g3', a: false, pause: .2 }, { humeur: 'berthe', est: 'content' }, { plan: ['berthe'], type: 'moyen' }, { dit: 'b2', a: false, pause: .3 }, { plan: ['berthe', 'gaston', [.85, -.2, .5]], type: 'taille', zoom: 1.2 }, { regarde: 'gaston', vers: 'caillou' }, { attend: 1.5 }, { regarde: 'gaston', vers: 'berthe' }, { humeur: 'gaston', est: 'content' }, { attend: .8 },
      ] },
    { // 6. On peut regarder
      ...riv, ton: 'soir', objets: herbes, persos: { eau: eau({ trouble: 0 }), riviere: riviere({ claire: true, ry: -10, humeur: 'joie' }), lina: eleve('lina', [-.35, .05], { ry: 30, ...joie }), noe: eleve('noe', [-.95, -.1], { ry: 30, ...joie }), gaston: gaston([X - .45, .35, -.75], { h: .34 }), berthe: berthe([X + .35, .3, -.75], { h: .32 }) },
      script: [
        { regarde: 'lina', vers: 'riviere' }, { regarde: 'noe', vers: 'riviere' }, { plan: ['lina', 'riviere'], type: 'taille', zoom: .9, avance: .1 }, { attend: 1.2 }, { plan: ['riviere'], type: 'moyen', avance: .1 }, { regarde: 'riviere', vers: 0 }, { dit: 'r3', a: false, pause: .2 }, { va: 'gaston', a: [X - .45, .35, .16], d: .5 }, { va: 'gaston', a: [X - .3, .4, -.75], d: .5, retard: .6 }, { va: 'berthe', a: [X + .35, .3, .14], d: .5, retard: .5 }, { va: 'berthe', a: [X + .2, .35, -.75], d: .5, retard: 1.1 }, { son: effet('pluie'), v: .2 }, { plan: ['noe', 'lina', [X + .45, Z, .8]], type: 'taille', zoom: .95 }, { attend: 1.3 }, { dit: 'o4', a: 'lina', geste: 'Rire', pause: .3 },
        { fx: 'lucioles', sur: 'riviere', R: 1.6, h: 1.6, n: 30 }, { dit: 'sol', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 9 : la patience de la boue', d: 3.2 }, { attend: 3.1 },
      ] },
  ],
}
