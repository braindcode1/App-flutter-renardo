// Le film d'entrée du pays Gourmand (les quatre phrases du jeu, jeux-src/aventure-gourmand.js), avec les personnages du studio.
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
export default {
  titre: 'Le pays Gourmand', voix: REPLIQUES + '/gourmand', musique: musique('monde'), volume: .4, qui: { Narrateur: '-' },
  scenes: [
    { decor: decor('foret-printemps', .6), fondu: .8, debut: .6, persos: { f1: ob('fraise84', [-1.0, -.5], 1.55), f2: ob('fraise84', [1.15, -.9], 1.8), f3: ob('fraise84', [.95, .65], .5), p1: ob('pain91', [-.8, .75], .36), noe: eleve('noe', [-2.6, .3], joie), lin: eleve('lina', [-3.2, .15], joie) },
      script: [
        { titre: 'Le pays Gourmand', petit: 'Bienvenue à table', d: 3.4 }, { fx: 'lucioles' }, { va: 'noe', a: [-.1, .3], d: 3.4 }, { va: 'lin', a: [.42, .1], d: 3.8, retard: .2 }, { plan: [[-1.3, 0, 2.0], [1.3, 0, 2.0]], type: 'large', avance: .2 }, { attend: 3.6 }, { regarde: 'noe', vers: 'f1' }, { regarde: 'lin', vers: 'f2' }, { humeur: ['noe', 'lin'], est: 'surpris' }, { dit: 'g1', a: false, pause: .5 },
      ] },
    { decor: decor('jardin-fleurs', .6), persos: { pie: ob('pierre91', [0, -.15], .75), noe: eleve('noe', [-.95, .1], joie), pot: prof('citrouille', [.95, .05], joie), ome: ob('omelette89', [0, .15, .55], .16, { borne: 40, tetu: true }) },
      script: [
        { taille: 'ome', a: 0, d: .01 }, { regarde: ['noe', 'pot'], vers: 'pie' }, { plan: [[-1.1, 0, 1.6], [1.1, 0, 1.6]], type: 'moyen', avance: .15 }, { son: son('etoile-3'), v: .45, retard: 1.6 }, { fx: 'halo', sur: 'pie', y: .5, R: 1.6, d: 6 }, { taille: 'ome', a: 1.4, d: .7, retard: 1.6 }, { va: 'ome', a: [0, .3, .95], d: .9, retard: 1.6 }, { geste: 'noe', nom: 'Hourra', d: 2.4, retard: 1.9 }, { geste: 'pot', nom: 'Pouce_Leve', d: 2.8, retard: 3 }, { dit: 'g2', a: false, pause: .5 },
      ] },
    { decor: decor('marche', .6), persos: { pan: ob('panier85', [0, .5], .5), noe: eleve('noe', [-.8, .05], joie), pom: prof('pomme', [.75, 0], joie) },
      script: [
        { regarde: 'noe', vers: 'pan' }, { regarde: 'pom', vers: 'noe' }, { plan: [[-.95, 0, 1.5], [.95, 0, 1.5]], type: 'moyen', avance: .15 }, { panneau: ['Pommes', 'Citron', 'Cannelle'] }, ...[.5, 1.1, 1.7].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .3, retard: t }]), { geste: 'pom', nom: 'Coucou', d: 2.4 }, { dit: 'g3', a: false, pause: .2 }, { finPanneau: true },
      ] },
    { decor: decor('potager', .6), persos: { car: prof('carotte', [-1.0, -.1], joie), tom: prof('tomate', [-.34, .15], joie), pis: prof('petitpois', [.34, .15], joie), bro: prof('brocoli', [1.0, -.1], joie) },
      script: [
        { plan: [[-1.15, 0, 1.5], [1.15, 0, 1.5]], type: 'large', avance: .2 }, { geste: 'car', nom: 'Coucou', d: 2.6 }, { geste: 'tom', nom: 'Saut_De_Joie', d: 2.6 }, { geste: 'pis', nom: 'Coucou', d: 2.6, retard: .3 }, { geste: 'bro', nom: 'Applaudit', d: 2.6, retard: .2 }, { attend: 3 },
      ] },
    { decor: decor('ciel', .6), persos: { cha: ob('chateau91', [0, -1.5], 2.1), noe: eleve('noe', [-.62, .5], joie), lin: eleve('lina', [.62, .5], joie), pot: prof('citrouille', [-1.25, .05], joie), fra: prof('fraise', [1.25, .05], joie) },
      script: [
        { regarde: ['noe', 'lin'], vers: 'cha' }, { plan: [[-1.3, 0, 2.5], [1.3, 0, 2.5]], type: 'large', avance: .18 }, { fx: 'confettis' }, { dit: 'g4', a: false, pause: .2 }, { regarde: ['noe', 'lin'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'lin', nom: 'Hourra', d: 3 }, { geste: 'pot', nom: 'Coucou', d: 3 }, { geste: 'fra', nom: 'Saut_De_Joie', d: 3 }, { son: son('or'), v: .4 }, { titre: 'À table !', petit: 'Dans le jeu des 6 éléments', d: 3.4 }, { attend: 3.4 },
      ] },
  ],
}
