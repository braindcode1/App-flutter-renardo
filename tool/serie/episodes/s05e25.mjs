// Saison 5, épisode 25 : La soupe de dix litres (leçon 156 : la contenance se mesure en litres ; un litre, c'est cent centilitres).
import { decor, eleve, objet, effet, musique, REPLIQUES } from '../commun.mjs'
const fete = { decor: decor('scene-fete', .58) }, marmite = (p, o = {}) => objet('marmite_s05e25', p, { h: .98, tetu: true, borne: 40, ...o }), louche = (p, o = {}) => objet('louche_s05e25', p, { h: .86, tetu: false, borne: 50, ...o }), bol = (p, o = {}) => objet('bol_s05e25', p, { h: .22, tetu: true, ...o })
export default {
  titre: 'La soupe de dix litres', voix: REPLIQUES + '/s05e25', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Louche: 'louche', Marmite: 'marmite', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Une cuillère courageuse
      ...fete, fondu: .6, debut: .8, persos: { marmite: marmite([.32, 0], { humeur: 'dort' }), louche: louche([-2.6, .2]) },
      script: [
        { titre: 'La soupe de dix litres', petit: 'L\'école de Riko · Saison 5, épisode 25', d: 4 }, { plan: ['marmite'], type: 'taille', zoom: 1.15, avance: .12 }, { attend: 3.9 }, { va: 'louche', a: [-.66, .2], d: 1.8, retard: 1.4 }, { dit: 'n1', a: false, pause: .2 }, { regarde: 'louche', vers: 0 }, { plan: ['louche', 'marmite'], type: 'taille', zoom: .95 }, { humeur: 'louche', est: 'joie' }, { dit: 'u1', a: false, pause: .3 }, { humeur: 'louche', est: 'content' }, { humeur: 'marmite', est: 'oeil', retard: .6 }, { plan: ['marmite'], type: 'taille', zoom: .92 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 2. Dix, ou cent ?
      ...fete, persos: { marmite: marmite([.32, 0]), louche: louche([-.66, .2]) },
      script: [
        { plan: ['marmite'], type: 'taille', zoom: .92 }, { dit: 'm1', a: false, pause: .2 }, { plan: ['louche', 'marmite'], type: 'taille', zoom: .95 }, { regarde: 'louche', vers: 0 }, { humeur: 'louche', est: 'joie' }, { dit: 'u2', a: false, pause: .2 }, { humeur: 'marmite', est: 'surpris' }, { plan: ['marmite'], type: 'taille', zoom: .85 }, { dit: 'm2', a: false, pause: .3 }, { humeur: 'louche', est: 'surpris' }, { plan: ['louche', 'marmite'], type: 'taille', zoom: .95 }, { mot: '100 ?', sur: 'louche', d: 3.2, fond: '#ffe9a8' }, { mot: '10 ?', sur: 'marmite', d: 3.2, fond: '#ffe9a8', retard: 1.4 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { // 3. Pas de la même chose
      ...fete, persos: { marmite: marmite([.32, 0], { humeur: 'fache' }), louche: louche([-.62, .2], { humeur: 'fache' }), lina: eleve('lina', [-2.7, .1]) },
      script: [
        { regarde: 'louche', vers: 'marmite' }, { plan: ['louche', 'marmite'], type: 'taille', zoom: .92 }, { attend: .3 }, { dit: 'u3', a: false }, { dit: 'm3', a: false, pause: .1 }, { va: 'lina', a: [-1.18, -.1], d: 1.6 }, { dit: 'n4', a: false, pause: .2 }, { plan: ['lina', 'louche', 'marmite'], type: 'taille', zoom: .95 }, { regarde: 'lina', vers: 'marmite' }, { dit: 'l1', a: 'marmite', geste: 'MontrerEnHaut', pause: .2 }, { humeur: 'louche', est: 'content' }, { humeur: 'marmite', est: 'content' }, { dit: 'c1', a: false, pause: .2 }, { mot: '1 litre = 100 centilitres', sur: 'marmite', d: 5, fond: '#ffe9a8' }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { // 4. Enchantée, Litre
      ...fete, persos: { marmite: marmite([.32, 0]), louche: louche([-.62, .2], { etat: 'pleine' }), lina: eleve('lina', [-1.22, -.1]) },
      script: [
        { regarde: 'louche', vers: 0 }, { humeur: 'louche', est: 'surpris' }, { plan: ['louche'], type: 'taille', zoom: 1.25 }, { mot: '100 cl = 1 l', sur: 'louche', d: 3, fond: '#ffe9a8' }, { dit: 'u4', a: false, pause: .3 }, { humeur: 'louche', est: 'joie' }, { plan: ['lina', 'louche', 'marmite'], type: 'taille', zoom: .95 }, { dit: 'm4', a: false, pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'Idee', pause: .4 },
      ] },
    { // 5. Dix voyages
      ...fete, persos: { marmite: marmite([.32, 0], { humeur: 'content' }), louche: louche([-.62, .2], { etat: 'pleine' }), noe: eleve('noe', [1.25, .1]) },
      script: [
        { regarde: 'noe', vers: 'marmite' }, { plan: [[-.35, .1, 1.35], 'marmite', 'noe'], type: 'taille', zoom: .95 }, { va: 'louche', a: [-.08, .02, .78], d: .7 }, { attend: .7 }, { regarde: 'louche', vers: 0 }, { humeur: 'louche', est: 'verse' }, { humeur: 'marmite', est: 'l5', retard: .3 }, { humeur: 'louche', est: 'pleine', retard: 1.2 }, { humeur: 'louche', est: 'verse', retard: 1.5 }, { humeur: 'louche', est: 'pleine', retard: 2.7 }, { humeur: 'louche', est: 'verse', retard: 3 }, { dit: 'o1', a: 'marmite', geste: 'Compter', pause: .3 }, { plan: ['marmite'], type: 'taille', zoom: .95 }, { mot: '5 litres', sur: 'marmite', d: 2, fond: '#ffe9a8' }, { humeur: 'louche', est: 'pleine', retard: 1.3 }, { humeur: 'louche', est: 'verse', retard: 2.6 }, { humeur: 'marmite', est: 'l10', retard: 2.8 }, { humeur: 'louche', est: 'pleine', retard: 3.8 }, { humeur: 'louche', est: 'verse', retard: 4.1 }, { dit: 'n6', a: false, pause: .4 }, { humeur: 'louche', est: 'vide' }, { va: 'louche', a: [-.62, .25], d: .7 }, { attend: .7 }, { regarde: 'louche', vers: 0 }, { humeur: 'louche', est: 'fatigue' }, { plan: ['louche', 'marmite'], type: 'taille', zoom: .9 }, { dit: 'u5', a: false, pause: .5 },
      ] },
    { // 6. Le dernier bol
      ...fete, persos: { marmite: marmite([.12, -.35], { l: 10 }), louche: louche([-.55, .05]), lina: eleve('lina', [-1.15, .05]), noe: eleve('noe', [.98, .05]), bol: bol([.24, .62], { nom: 'Solène' }), bol1: bol([-.36, .72], { couleur: '#4f9ad9', h: .2 }), bol2: bol([.86, .74], { couleur: '#5aa845', h: .2 }) },
      script: [
        { regarde: ['lina', 'noe'], vers: 0 }, { plan: ['lina', 'louche', 'marmite', 'noe'], type: 'taille', zoom: .92 }, { dit: 'o2', a: false, geste: 'JaiFaim', pause: .1 }, { dit: 'n7', a: false, pause: .2 }, { regarde: 'noe', vers: 'bol' }, { plan: ['marmite', 'bol'], type: 'taille', zoom: .95 }, { dit: 'm5', a: false, pause: .3 }, { plan: ['bol'], type: 'taille', zoom: 1.7 }, { fx: 'lucioles', sur: 'bol', R: .5, h: .7, n: 12, d: 6 }, { dit: 'n8', a: false, pause: .5 }, { plan: ['marmite', 'bol'], type: 'taille', zoom: .95 }, { dit: 'm6', a: false, pause: .4 }, { regarde: ['noe', 'louche'], vers: 0 }, { humeur: 'louche', est: 'joie' }, { plan: ['lina', 'louche', 'marmite', 'noe'], type: 'taille', zoom: .92 }, { dit: 'o3', a: false, geste: 'PouceLeve', pause: .2 }, { son: effet('applaudissements'), v: .25 }, { titre: 'À dimanche !', petit: 'Épisode 26 : le tableau des poissons de lundi', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
