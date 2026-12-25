// Saison 5, épisode 7 : Le sucre fantôme (leçon 223 : le sucre se dissout, on ne le voit plus, mais il est toujours là).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const salle = { decor: decor('terrier', .6) }, T = .418, joie = { humeur: 'joie' }, vivant = { tetu: false, borne: 60 }
const table = () => ({ table: objet('table6', [0, 0], { l: 2.1 }) }), tasse = (o = {}) => objet('tasse_s05e07', [0, .05, T], o), sucre = (p, o = {}) => objet('sucre_s05e07', p, { ...vivant, ...o }), cuil = (p, o = {}) => objet('cuillere_s05e07', p, { h: .52, ...vivant, ...o })
const petits = [[-.9, .3, 1.5], [.85, .35, 1.75], [-.75, .5, .35], [.8, .5, .4], [0, -.9, 1.75], [-1, .1, .95], [1.05, 0, 1.1], [-.45, -.4, 2.05], [.45, -.3, 2.1], [0, -1.1, .4]]
export default {
  titre: 'Le sucre fantôme', voix: REPLIQUES + '/s05e07', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Sucre: 'sucre', 'Cuillère': 'cuil', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { // 1. Le bain
      ...salle, ton: 'soir', fondu: .6, debut: .8, persos: { ...table(), tasse: tasse(), sucre: sucre([-.75, .05, T]), cuil: cuil([.6, .05, T], { ry: -25 }) },
      script: [
        { titre: 'Le sucre fantôme', petit: 'L\'école de Riko · Saison 5, épisode 7', d: 4 }, { plan: ['sucre', 'tasse', 'cuil'], type: 'taille', zoom: .95, avance: .15, tourne: 6 }, { va: 'sucre', a: [-.4, .1, T], d: 2.2, retard: 1.6 }, { attend: 4 }, { plan: ['sucre'], type: 'moyen', avance: .1 }, { regarde: 'sucre', vers: 0 }, { dit: 's1', a: false, pause: .3 },
        { plan: ['sucre', 'tasse'], type: 'moyen', zoom: 1 }, { regarde: 'sucre', vers: 'tasse' }, { va: 'sucre', a: [-.2, .08, T + .42], d: .4 }, { va: 'sucre', a: [0, .05, T + .1], d: .3, retard: .4 }, { son: son('tampon'), v: .5, retard: .6 }, { son: effet('pluie'), v: .25, retard: .7 }, { fx: 'poussiere', sur: 'tasse', R: .3, h: .5, n: 20, d: 1.2, couleur: '#bfe8ff', retard: .7 }, { taille: 'sucre', a: 0, d: 3.2, retard: 1.5 }, { regarde: 'cuil', vers: 'tasse', retard: 1 }, { attend: 2 }, { dit: 'n1', a: false, pause: .2 }, { humeur: 'cuil', est: 'nerveuse' }, { plan: ['cuil', 'tasse'], type: 'moyen' }, { regarde: 'cuil', vers: 35, retard: .4 }, { attend: 1.7 },
      ] },
    { // 2. Le détective Noé interroge la cuillère
      ...salle, ton: 'soir', persos: { ...table(), tasse: tasse(), cuil: cuil([.55, .1, T], { humeur: 'nerveuse' }), noe: eleve('noe', [-3, .1]), lina: eleve('lina', [-3.7, -.1]) },
      script: [
        { va: 'noe', a: [-.45, -.7], d: 2.4 }, { va: 'lina', a: [-1.05, -.6], d: 2.6 }, { plan: [[-.8, -.65, 1], 'tasse'], type: 'taille', avance: .1 }, { attend: 2.5 }, { regarde: 'noe', vers: 'cuil' }, { regarde: 'lina', vers: 'cuil' }, { plan: ['noe', 'tasse'], type: 'taille', angle: 6 }, { dit: 'o1', a: 'cuil', geste: 'LeverLaMain', pause: .2 }, { plan: ['cuil'], type: 'moyen', avance: .08 }, { regarde: 'cuil', vers: 0 }, { dit: 'c1', a: false, pause: .5 }, { regarde: 'cuil', vers: 60 }, { attend: .9 },
        { plan: ['noe', 'cuil'], type: 'taille', angle: -6 }, { geste: 'noe', nom: 'Reflechir' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'noe', vers: 'tasse' }, { va: 'noe', a: [-.22, -.52], d: .7 }, { plan: ['noe', 'tasse'], type: 'moyen', zoom: 1.25 }, { attend: .9 }, { dit: 'o2', a: 'lina', geste: 'Surpris', pause: .3 },
      ] },
    { // 3. Il faut goûter… mais pas n'importe quoi
      ...salle, ton: 'soir', persos: { ...table(), tasse: tasse(), cuil: cuil([.55, .1, T], { humeur: 'nerveuse' }), noe: eleve('noe', [-.3, -.62]), lina: eleve('lina', [-1, -.55]) },
      script: [
        { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'noe', 'tasse'], type: 'taille', angle: 6 }, { dit: 'l4', a: 'noe', geste: 'Idee', pause: .2 }, { plan: ['lina', 'tasse'], type: 'taille', angle: -6 }, { dit: 'l2', a: 'noe', geste: 'PresenterAGauche', pause: .3 }, { regarde: 'noe', vers: 0 }, { va: 'tasse', a: [-.3, -.18, .62], d: .8 }, { geste: 'noe', nom: 'S_Tend' }, { plan: ['noe'], type: 'taille', zoom: 1.15 }, { attend: .9 }, { humeur: 'tasse', est: 'bois' }, { attend: 1.4 }, { va: 'tasse', a: [0, .05, T], d: .7 }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'gros', angle: 4 }, { dit: 'o3', a: false, geste: 'Surpris', pause: .2 }, { humeur: 'noe', est: 'joie' }, { plan: ['noe', 'lina', 'tasse'], type: 'taille' }, { dit: 'o4', a: 'lina', geste: 'LeverLesBras', pause: .3 },
        { regarde: 'noe', vers: 'tasse' }, { regarde: 'lina', vers: 'tasse' }, { plan: ['tasse'], type: 'moyen', avance: .15 }, { mot: 'dissous', sur: 'tasse', d: 4, fond: '#fff0b8', retard: .4 }, { dit: 'n3', a: false, pause: .3 }, { plan: ['noe', 'lina'], type: 'taille', angle: 8 }, { dit: 'o5', a: 'lina', geste: 'Idee', pause: .3 },
      ] },
    { // 4. Dans la tasse, tout petits
      ...salle, decor: decor('terrier', .6), persos: { eau: objet('decor_eau_s05e07', [0, 0]), sucre: sucre([0, .1, .75], { petit: true, h: .42, f: 1 }), ...Object.fromEntries(petits.map(([x, z, y], i) => ['p' + i, sucre([x, z - .3, y], { petit: true, h: .2 + (i % 3) * .05, f: i * 1.3, tetu: true })])) },
      script: [
        { son: effet('pluie'), v: .12 }, { plan: [[0, 0, 1.05], [-.7, 0, .7], [.7, 0, .7]], type: 'taille', avance: .3, tourne: 8 }, { dit: 'n4', a: false, pause: .4 }, { plan: [[0, .1, 1.12]], type: 'taille', zoom: .9, avance: .1 }, { attend: .5 }, { dit: 's2', a: false, pause: .4 }, { plan: [[0, 0, 1.05], [-.7, 0, .7], [.7, 0, .7]], type: 'taille', avance: -.2, tourne: -8 }, { son: son('etoile-3'), v: .4 }, { attend: 2 },
      ] },
    { // 5. Les aveux
      ...salle, ton: 'soir', persos: { ...table(), tasse: tasse(), cuil: cuil([.5, .1, T], { humeur: 'nerveuse' }), noe: eleve('noe', [-.35, -.62], joie), lina: eleve('lina', [-1, -.55], joie) },
      script: [
        { regarde: 'noe', vers: 'cuil' }, { regarde: 'lina', vers: 'cuil' }, { plan: ['lina', 'noe', 'cuil'], type: 'taille' }, { attend: 1.4 }, { plan: ['cuil'], type: 'moyen', avance: .1 }, { regarde: 'cuil', vers: 30 }, { attend: .7 }, { regarde: 'cuil', vers: 0 }, { dit: 'c2', a: false, pause: .3 }, { humeur: 'cuil', est: 'content' }, { va: 'cuil', a: [.08, .06, T + .08], d: .6 }, { plan: ['cuil', 'tasse'], type: 'moyen', zoom: 1.1 }, ...Array.from({ length: 8 }, (_, i) => ({ va: 'cuil', a: [.08 * Math.cos(i * 1.57), .05 + .05 * Math.sin(i * 1.57), T + .08], d: .22 })), { son: son('etoile-1'), v: .4 }, { attend: 2.6 },
        { plan: ['noe'], type: 'taille', zoom: 1.15, angle: 4 }, { regarde: 'noe', vers: 0 }, { dit: 'o6', a: false, geste: 'PouceLeve', pause: .3 }, { plan: ['lina', 'noe'], type: 'taille', angle: 8 }, { dit: 'o8', a: 'lina', geste: 'Rire', pause: .4 },
      ] },
    { // 6. Une semaine plus tard
      ...salle, persos: { ...table(), tasse: tasse({ vide: true, cristaux: true }), sucre: { ...sucre([0, .06, T + .05], { h: .2 }), taille: 0 }, lina: eleve('lina', [-2.9, -.1]), noe: eleve('noe', [2.9, -.1]) },
      script: [
        { taille: 'sucre', a: 0, d: .01 }, { fx: 'poussiere' }, { plan: ['tasse'], type: 'moyen', haut: .1, avance: .15 }, { attend: .4 }, { dit: 'n5', a: false, pause: .3 }, { va: 'lina', a: [-.68, -.62], d: 1.8 }, { va: 'noe', a: [.68, -.62], d: 1.8 }, { plan: [[-.68, -.62, 1], [.68, -.62, 1], 'tasse'], type: 'taille', zoom: .85 }, { attend: 1.7 }, { regarde: 'noe', vers: 'tasse' }, { dit: 'l3', a: 'tasse', geste: 'PresenterAGauche', pause: .1 }, { taille: 'sucre', a: 1, d: .6 }, { son: son('carte'), v: .5 }, { va: 'sucre', a: [0, .1, T + .27], d: .6 }, { plan: ['tasse', 'sucre'], type: 'moyen', zoom: 1.1, haut: .08 }, { attend: .9 }, { dit: 's3', a: false, pause: .5 },
        { humeur: ['lina', 'noe'], est: 'joie' }, { plan: [[-.68, -.62, 1], [.68, -.62, 1], 'tasse'], type: 'taille', zoom: .85, avance: -.15 }, { fx: 'halo', sur: 'tasse', y: .3, R: 1.5 }, { dit: 'sol', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 8 : la rivière en colère', d: 3.2 }, { attend: 3.1 },
      ] },
  ],
}
