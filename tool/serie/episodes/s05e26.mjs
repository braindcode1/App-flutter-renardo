// Saison 5, épisode 26 : Le tableau des poissons de lundi (leçon 151 : un tableau range en lignes et en colonnes, un diagramme en barres montre en dessin).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const plage = { decor: decor('mer', .62) }, tableau = (p, o = {}) => objet('tableau_s05e26', p, { h: 1.34, tetu: true, ...o }), dame = (p, o = {}) => objet('tempete_s05', p, { h: 1.3, humeur: 'content', borne: 50, tetu: false, ...o }), poisson = (p, c, c2, o = {}) => objet('poisson_s05e08', p, { h: .4, c, c2, tetu: false, borne: 60, ...o })
const marius = (p, o = {}) => objet('bonhomme_s05e17', p, { h: 1.2, corps: '#f2b62e', cheveux: '#c9c2ba', barbe: '#c9c2ba', sourcils: '#a9a29a', chapeau: 'bonnet', couvre: '#2f6fa8', pantalon: '#2f4a6a', souliers: '#3f8f6a', humeur: 'content', borne: 40, tetu: false, ...o })
export default {
  titre: 'Le tableau des poissons de lundi', voix: REPLIQUES + '/s05e26', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Marius: 'marius', 'Dame Tempête': 'dame', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Un pêcheur très poli
      ...plage, fondu: .6, debut: .8, persos: { mer: objet('mer_s05', [0, .35]), barque: objet('barque_s05', [-.42, .3, .5], { tetu: true }), marius: marius([-.42, .3, .56]), p1: poisson([.42, .3, -.45], '#ff9d4d', '#e6742a'), p2: poisson([.82, .42, -.45], '#5b9bd8', '#3a6fb0') },
      script: [
        { titre: 'Le tableau des poissons de lundi', petit: 'L\'école de Riko · Saison 5, épisode 26', d: 4 }, { plan: ['marius', [.55, .3, 1.2]], type: 'taille', zoom: 1, avance: .12 }, { attend: 3.4 }, { va: 'p1', a: [.42, .35, .42], d: .6 }, { va: 'p2', a: [.82, .4, .38], d: .6, retard: .5 }, { son: effet('pluie'), v: .2 }, { regarde: 'marius', vers: 'p1' }, { attend: .5 }, { regarde: ['p1', 'p2'], vers: 'marius' }, { dit: 'n1', a: false, pause: .3 }, { va: 'p1', a: [.45, .35, -.45], d: .5, retard: .4 }, { va: 'p2', a: [.95, .4, -.45], d: .5, retard: .9 }, { regarde: 'marius', vers: 0 }, { humeur: 'marius', est: 'joie' }, { plan: ['marius'], type: 'taille', zoom: .9 }, { dit: 'm1', a: false, pause: .3 },
      ] },
    { // 2. Une page, et toutes les autres
      ...plage, persos: { tableau: tableau([.35, -.15], { etat: 'lundi' }), marius: marius([-.68, .1]), dame: dame([3, -.1]) },
      script: [
        { plan: ['marius', 'tableau'], type: 'taille', zoom: .95 }, { dit: 'n2', a: false, pause: .2 }, { va: 'dame', a: [1.42, .15], d: 1.4 }, { son: effet('vent'), v: .3 }, { attend: 1.4 }, { plan: ['marius', 'tableau', 'dame'], type: 'taille', zoom: .88 }, { regarde: 'marius', vers: 'dame' }, { dit: 'd1', a: 'tableau', pause: .2 }, { humeur: 'tableau', est: 'melange' }, { son: effet('vent'), v: .6 }, { fx: 'poussiere', sur: 'tableau', R: 1.2, h: 1.4, n: 40, d: 4, couleur: '#ffffff' }, { humeur: 'marius', est: 'surpris' }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'dame', est: 'triste' }, { regarde: 'dame', vers: 0 }, { plan: ['dame'], type: 'taille', zoom: 1 }, { dit: 'd2', a: false, pause: .4 },
      ] },
    { // 3. Le neuf fait le poirier
      ...plage, persos: { tableau: tableau([.35, -.15], { etat: 'melange' }), marius: marius([-.68, .1], { humeur: 'triste' }), noe: eleve('noe', [-2.8, .3]) },
      script: [
        { humeur: 'tableau', est: 'melange' }, { plan: ['tableau'], type: 'taille', zoom: 1.02 }, { dit: 'n4', a: false, pause: .2 }, { plan: ['marius', 'tableau'], type: 'taille', zoom: .95 }, { regarde: 'marius', vers: 'tableau' }, { dit: 'm2', a: 'tableau', pause: .2 }, { regarde: 'marius', vers: 0 }, { plan: ['marius'], type: 'taille', zoom: .88 }, { dit: 'm3', a: false, pause: .3 }, { va: 'noe', a: [-1.45, .3], d: 1.2 }, { attend: 1.2 }, { plan: ['noe', 'marius'], type: 'taille', zoom: .92 }, { regarde: 'marius', vers: 'noe' }, { dit: 'o1', a: 'marius', geste: 'Coeur', pause: .4 },
      ] },
    { // 4. Chaque chiffre dans sa case
      ...plage, persos: { tableau: tableau([.35, -.15]), lina: eleve('lina', [-.62, .15]), dame: dame([1.45, .15]) },
      script: [
        { plan: ['lina', 'tableau'], type: 'taille', zoom: .95 }, { attend: .3 }, { dit: 'l1', a: false, geste: 'Idee', pause: .2 }, { regarde: 'lina', vers: 'tableau' }, { dit: 'c1', a: false, pause: .2 }, { plan: ['tableau'], type: 'taille', zoom: 1.02 }, { humeur: 'tableau', est: 'table', retard: 1.8 }, { son: son('tampon'), v: .35, retard: 1.8 }, { son: son('tampon'), v: .35, retard: 2.8 }, { son: son('tampon'), v: .35, retard: 3.8 }, { dit: 'n5', a: false, pause: .5 }, { plan: ['lina', 'tableau', 'dame'], type: 'taille', zoom: .88 }, { dit: 'd3', a: 'lina', pause: .3 }, { mot: 'Les nuages !', sur: 'dame', d: 2, fond: '#ffe9a8' }, { regarde: 'lina', vers: 'dame' }, { dit: 'l2', a: 'dame', geste: 'Rire', pause: .4 },
      ] },
    { // 5. La plus haute barre
      ...plage, persos: { tableau: tableau([.35, -.15], { etat: 'table' }), marius: marius([-.68, .1]), noe: eleve('noe', [1.42, .25]) },
      script: [
        { regarde: ['marius', 'noe'], vers: 'tableau' }, { plan: ['marius', 'tableau', 'noe'], type: 'taille', zoom: .88 }, { attend: .2 }, { humeur: 'tableau', est: 'barres', retard: .3 }, { son: son('carte'), v: .5, retard: .4 }, { dit: 'c2', a: false, pause: .2 }, { plan: ['tableau'], type: 'taille', zoom: 1.02 }, { dit: 'n6', a: false, pause: .2 }, { plan: ['tableau', 'noe'], type: 'taille', zoom: .95 }, { dit: 'o2', a: 'tableau', geste: 'MontrerEnHaut', pause: .2 }, { humeur: 'marius', est: 'joie' }, { plan: ['marius', 'tableau'], type: 'taille', zoom: .95 }, { dit: 'm4', a: false, pause: .4 },
      ] },
    { // 6. Dix bonjours
      ...plage, persos: { mer: objet('mer_s05', [0, .35]), barque: objet('barque_s05', [-.5, .3, .5], { tetu: true }), marius: marius([-.5, .3, .56], { humeur: 'joie' }), p1: poisson([.3, .2, .4], '#ff9d4d', '#e6742a'), p2: poisson([.65, .3, .42], '#5b9bd8', '#3a6fb0'), p3: poisson([1, .22, .4], '#6cc48a', '#3f9a62'), p4: poisson([.35, -.05, .5], '#ff7aa2', '#d9527d'), p5: poisson([.85, -.05, .5], '#ffcf4a', '#e0a52a'), p10: poisson([3.2, .5, .42], '#b48ae0', '#8a5fc0', { h: .3 }) },
      script: [
        { regarde: ['p1', 'p2', 'p3', 'p4', 'p5'], vers: 'marius' }, { plan: ['marius', 'p1', 'p3'], type: 'taille', zoom: .95 }, { va: 'p10', a: [.8, .55, .5], d: 1.6, retard: 6.6 }, { dit: 'n7', a: false, pause: .2 }, { regarde: 'marius', vers: 'p3' }, { dit: 'm5', a: false, pause: .3 }, { mot: '10', sur: 'p10', d: 1.8, fond: '#ffe9a8' }, { son: effet('applaudissements'), v: .2 }, { attend: 1.2 },
      ] },
    { // 7. Un sourire, jeudi
      ...plage, persos: { tableau: tableau([.38, -.15], { etat: 'barres' }), marius: marius([-.62, .1]), dame: dame([1.45, .15], { humeur: 'content' }), noe: eleve('noe', [-1.42, .1]) },
      script: [
        { plan: ['tableau'], type: 'taille', zoom: 1.02 }, { humeur: 'tableau', est: 'sourires', retard: .3 }, { dit: 'n8', a: false, pause: .3 }, { plan: ['tableau', 'dame'], type: 'taille', zoom: .95 }, { dit: 'd4', a: 'tableau', pause: .3 }, { plan: ['marius', 'tableau', 'dame'], type: 'taille', zoom: .88 }, { regarde: 'marius', vers: 'dame' }, { humeur: 'marius', est: 'joie' }, { dit: 'm6', a: 'dame', pause: .2 }, { fx: 'coeur', sur: 'dame', R: .5, h: 1, n: 10, d: 4 }, { regarde: 'noe', vers: 0 }, { plan: ['noe', 'marius', 'tableau', 'dame'], type: 'taille', zoom: .88 }, { dit: 'o3', a: false, geste: 'Applaudir', pause: .2 }, { titre: 'À dimanche !', petit: 'Épisode 27 : la nuit où il plut des lettres', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
