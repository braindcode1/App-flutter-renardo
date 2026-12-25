// Saison 6, épisode 7 : Le bouton doré du jeu (leçon 383 : les achats dans les jeux et sur Internet).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, ici = { decor: decor('terrier', .6) }, tromp = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const jeu = (o = {}) => objet('tablette_s06', [.35, -.35], o), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o })
const coin = (o = {}, b = {}) => ({ jeu: jeu(o), caisse: objet('caisse_s06', [1.2, -.3]), bourse: objet('bourse_s06', [1.2, -.3, .44], { n: 10, vers: -.75, ...b }) })
const gling = (retard = 0) => ({ son: son('etoile-1'), v: .3, retard }), appuie = [{ humeur: 'jeu', est: 'appuie' }, { son: son('ui-touche'), v: .7 }]
export default {
  titre: 'Le bouton doré du jeu', voix: REPLIQUES + '/s06e07', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', Bruno: 'bruno', 'Solène': 'solene' },
  scenes: [
    { // 1. Il a mal aux yeux
      ...ici, fondu: .6, debut: .8, persos: coin(),
      script: [
        { titre: 'Le bouton doré du jeu', petit: 'L\'école de Riko · Saison 6, épisode 7', d: 4 }, { plan: ['jeu'], type: 'large', zoom: 1, avance: .25 }, gling(1), gling(2.1), gling(3.2), { attend: 3.8 }, { plan: [[.35, -.3, .66]], type: 'large', zoom: .9, avance: .2 }, { dit: 'n1', a: false, pause: .4 }, gling(), gling(.8), { attend: 1.5 },
      ] },
    { // 2. C'est pour de faux
      ...ici, persos: { ...coin(), noe: eleve('noe', [-2.6, .3], joie) },
      script: [
        { va: 'noe', a: [-.35, -.05], d: 2.2 }, { plan: ['noe', 'jeu'], type: 'taille', suit: true }, { attend: 2.3 }, { regarde: 'noe', vers: 'jeu' }, { plan: ['noe'], type: 'taille', angle: 8 }, { dit: 'o1', a: false, geste: 'LeverLesBras', pause: .2 }, { humeur: 'jeu', est: 'costume' }, { son: son('carte'), v: .4 }, { plan: ['jeu'], type: 'large', zoom: .95, avance: .15 }, { attend: 1.5 }, { plan: ['noe', 'jeu'], type: 'taille' }, { dit: 'o2', a: 'jeu', geste: 'Reflechir', pause: .2 }, { geste: 'noe', nom: 'S_Tend' }, { attend: .5 }, ...appuie, { attend: .5 },
        { humeur: 'bourse', est: 'vide' }, { humeur: 'jeu', est: 'requin' }, { plan: ['bourse', 'jeu'], type: 'large', zoom: .85 }, { son: son('argent'), v: .6, retard: .2 }, { son: son('argent'), v: .5, retard: 1.1 }, { attend: 2.8 }, { son: tromp('triste'), v: .35 }, { plan: ['bourse'], type: 'large', zoom: 1.05 }, { dit: 'n2', a: false, pause: .6 },
      ] },
    { // 3. Encore, encore !
      ...ici, persos: { ...coin({ humeur: 'requin' }, { humeur: 'vide' }), noe: eleve('noe', [-.35, -.05], joie), tempete: tempete([-3.4, .1], { humeur: 'content' }), lina: eleve('lina', [-4, .4]) },
      script: [
        { regarde: 'noe', vers: 'jeu' }, { plan: ['jeu'], type: 'large', zoom: .95, avance: .1 }, { humeur: 'jeu', est: 'vite', retard: 1 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'jeu', est: 'vite' }, gling(), gling(.4), gling(.8), { son: effet('vent'), v: .25 }, { va: 'tempete', a: [-1.75, -.3], d: 2 }, { plan: ['tempete', 'noe', 'jeu'], type: 'taille', suit: true }, { attend: 2 }, { regarde: 'tempete', vers: 'jeu' }, { dit: 't1', a: 'noe', pause: .1 }, { plan: ['noe', 'jeu'], type: 'taille' }, { geste: 'noe', nom: 'S_Tend' }, { attend: .5 }, { va: 'lina', a: [-.95, .45], d: 1.2 }, { dit: 'l1', a: 'noe', geste: 'Attends', pause: .1 }, { humeur: 'noe', est: 'surpris' }, { regarde: 'noe', vers: 'lina' },
        { plan: ['lina', 'noe', 'jeu'], type: 'taille' }, { dit: 'l2', a: 'noe', geste: 'Compter', pause: .2 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille', avance: .15 }, { attend: .8 }, { mot: '5 × 2 = 10', sur: 'noe', d: 2.6, fond: '#ffe9a8' }, { dit: 'o3', a: 'bourse', geste: 'Surpris', pause: .3 }, { humeur: 'noe', est: 'triste' }, { plan: ['noe', 'jeu', 'bourse'], type: 'taille' }, { regarde: 'noe', vers: 'bourse' }, { dit: 'n4', a: false, pause: .5 }, { regarde: 'noe', vers: 0 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'o4', a: 'lina', pause: .3 }, { dit: 'l3', a: 'noe', geste: 'Coeur', pause: .4 },
      ] },
    { // 4. Le plus difficile
      ...ici, persos: { bruno: prof('ours', [.75, 0], { ry: -20 }), bourse: objet('bourse_s06', [.2, .55], { humeur: 'vide', taille: 0 }), noe: eleve('noe', [-2.8, .15], { humeur: 'triste' }), lina: eleve('lina', [-3.4, .1]) },
      script: [
        { va: 'noe', a: [-.35, .15], d: 2.6 }, { va: 'lina', a: [-1.05, 0], d: 2.6 }, { plan: ['noe', 'bruno'], type: 'taille', suit: true }, { regarde: 'bruno', vers: 'noe' }, { attend: 2.6 }, { taille: 'bourse', a: 1, d: .3 }, { dit: 'o5', a: 'bruno', geste: 'Timide', pause: .3 }, { regarde: 'bruno', vers: 'bourse' }, { plan: ['bruno'], type: 'taille' }, { attend: 1 }, { plan: ['noe'], type: 'taille', avance: .1 }, { dit: 'o6', a: 'bruno', pause: .6 }, { plan: ['noe', 'bruno'], type: 'taille', angle: 6 }, { dit: 'b1', a: 'noe', pause: .3 }, { humeur: 'noe', est: 'surpris' }, { attend: .5 }, { humeur: ['noe', 'lina'], est: 'joie' }, { plan: ['bruno'], type: 'taille', angle: -6 }, { dit: 'b2', a: 'noe', pause: .3 }, { plan: ['lina', 'noe', 'bruno'], type: 'taille' }, { geste: 'noe', nom: 'DeuxPouces' }, { attend: 1.4 },
      ] },
    { // 5. Il ferme les yeux
      ...ici, persos: { ...coin({ humeur: 'vite' }, { humeur: 'vide', taille: 0 }), noe: eleve('noe', [-.4, -.05]), lina: eleve('lina', [-1.05, -.05]), tempete: tempete([1.45, .1], { humeur: 'content', ry: -30 }) },
      script: [
        { taille: 'caisse', a: 0, d: .01 }, { regarde: 'noe', vers: 'jeu' }, { regarde: 'lina', vers: 'jeu' }, { regarde: 'tempete', vers: 'jeu' }, { plan: ['noe', 'jeu'], type: 'taille' }, gling(), gling(.6), { attend: 1 }, { geste: 'noe', nom: 'S_Tend' }, { attend: .5 }, ...appuie, { humeur: 'jeu', est: 'dort' }, { plan: ['jeu'], type: 'large', zoom: .95, avance: .15 }, { attend: 1 }, { dit: 'n5', a: false, pause: .4 }, { plan: [[.35, -.3, .7]], type: 'large', zoom: .9, avance: .1 }, { attend: 1.8 }, { plan: ['lina', 'noe', 'jeu', 'tempete'], type: 'large', zoom: .8 }, { dit: 't2', a: false, pause: .5 }, { geste: 'lina', nom: 'Chut' }, { geste: 'noe', nom: 'Chut', retard: .3 }, { attend: 1.5 },
      ] },
    { // 6. Zéro coquillage
      ...ici, persos: { noe: eleve('noe', [-.5, .3], joie), requin: objet('requin_s06', [0, 0], { sur: 'noe', haut: .93 }), bruno: prof('ours', [.6, -.6], { ry: -20 }), lina: eleve('lina', [1.35, .2], { ry: -30 }) },
      script: [
        { regarde: 'noe', vers: 0 }, { plan: ['noe', 'bruno'], type: 'taille', avance: .1 }, { geste: 'noe', nom: 'Fort' }, { dit: 'n6', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { dit: 'o7', a: 'lina', geste: 'LeverLesBras', pause: .1 }, { plan: ['noe', 'bruno', 'lina'], type: 'large', zoom: .85 }, { va: 'lina', a: [3.4, .5], d: 2.4 }, { va: 'noe', a: [2.8, .6], d: 2.8, retard: .2 }, { humeur: 'lina', est: 'joie' }, { dit: 'l4', a: false, pause: .2 }, { geste: 'bruno', nom: 'Rire' }, { attend: 1.4 },
      ] },
    { // 7. Prends ton temps
      decor: decor('mer-nuit', .62), ton: 'nuit', persos: { quai: objet('quai_s06', [0, 0], { n: 16 }), lampe: objet('reverbere_s06', [.85, -.15, .2], { humeur: 'allume' }), noe: eleve('noe', [-.1, .1, .225], { ry: 15, ...joie }), tempete: tempete([-.85, 0, .16], { humeur: 'content', ry: 25 }) },
      script: [
        { fx: 'lucioles' }, { plan: ['tempete', 'noe', 'lampe'], type: 'taille', avance: .15 }, { attend: 1 }, { regarde: 'tempete', vers: 'noe' }, { attend: .8 }, { dit: 's1', a: false, echo: true, pause: .6 }, { titre: 'À dimanche !', petit: 'Épisode 8 : le café des choses cassées', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
