// Saison 2, épisode 2 : Le musée de la poussière (leçon 47 : les traces du passé).
import { decor, eleve, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
const musee = { decor: decor('musee', .6) }, joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const ger = (p, o = {}) => ob('poussiere32', p, .42, { dodo: 1.1, ...o }), brume = (p, o = {}) => chose('vilain-nuage', .75, p, o), pot = (p, o = {}) => ob('pot32', p, .8, o)
export default {
  titre: 'Le musée de la poussière', voix: REPLIQUES + '/s02e02', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Germaine: 'ger', 'La Brume': 'brume', Lina: 'lina', 'Noé': 'noe', 'Théodore': 'theo', 'Solène': 'solene' },
  scenes: [
    { ...musee, fondu: .6, debut: .8, persos: { ger: ger([0, .2], { h: .55 }), v: ob('vitrine32', [-1.1, -.7], 1.2), p: pot([1.05, -.6]) }, // 1. Germaine
      script: [
        { titre: 'Le musée de la poussière', petit: 'L\'école de Riko · Saison 2 · Épisode 2', d: 3.8 }, { plan: [[-.95, -.3, 1.2], [.95, -.3, 1.2]], type: 'moyen', avance: .2 }, { attend: 3.4 }, { plan: ['ger'], type: 'moyen' }, { dit: 'n1', a: false, pause: .3 }, { plan: ['ger'], type: 'taille' }, { dit: 'g1', a: false, pause: .5 },
      ] },
    { ...musee, persos: { ger: ger([.35, .3]), brume: brume([-2.4, .1], { sol: .5 }), p: pot([.95, -.5]) }, // 2. Le grand ménage
      script: [
        { plan: [[-.8, .2, 1.2], [.9, -.1, 1.1]], type: 'taille' }, { son: son('vent', 'effets'), v: .5 }, { va: 'brume', a: [-.45, .1], d: 1.3 }, { humeur: 'ger', est: 'peur', retard: .5 }, { fx: 'poussiere', sur: 'ger', d: 2.5, retard: .9 }, { attend: .9 }, { dit: 'g2', a: false, pause: .1 }, { va: 'ger', a: [2.6, .3], d: .7 }, { taille: 'p', a: 0, d: .3, retard: .3 }, { attend: .9 }, { fx: 'halo', sur: 'brume', y: .3, R: 1.6, d: 1.6 }, { plan: ['brume'], type: 'taille' }, { regarde: 'brume', vers: 0 }, { dit: 'f1', a: false, pause: .5 },
      ] },
    { ...musee, persos: { lina: eleve('lina', [-2.2, .1]), noe: eleve('noe', [-2.8, .2]), brume: brume([.75, -.1], { sol: .5 }), a: ob('pot32', [-.3, .75], .13, { morceau: 1 }), b: ob('pot32', [.05, .85], .13, { morceau: 3 }) }, // 3. Plus rien
      script: [
        { va: 'lina', a: [-.15, .1], d: 1.4 }, { va: 'noe', a: [-.85, .15], d: 1.5 }, { plan: [[-.95, .2, 1], [.95, 0, 1.1]], type: 'taille' }, { attend: 1.5 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'JeNeSaisPas', pause: .4 }, { regarde: 'brume', vers: 'lina' }, { plan: ['lina', 'brume'], type: 'moyen', avance: .1 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...musee, persos: { noe: eleve('noe', [-.55, .05]), ger: ger([.35, .3], { h: .5 }), a: ob('pot32', [-.15, .8], .13, { morceau: 1 }), b: ob('pot32', [.7, .75], .13, { morceau: 3 }) }, // 4. Le mot témoin
      script: [
        { regarde: 'noe', vers: 'ger' }, { regarde: 'ger', vers: 'noe' }, { plan: ['noe', 'ger'], type: 'taille' }, { dit: 'n3', a: false, pause: .3 }, { dit: 'o1', a: 'ger', geste: 'Reflechir', pause: .3 }, { plan: ['ger'], type: 'taille' }, { dit: 'g3', a: 'noe', pause: .5 }, { plan: ['noe'], type: 'taille' }, { dit: 'n4', a: false, pause: .3 }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'JeNeSaisPas', pause: .4 },
      ] },
    { ...musee, persos: { noe: eleve('noe', [-.95, .05], joie), theo: pot([.05, .15], { h: 1, taille: 0 }), lina: eleve('lina', [1.05, .05], joie) }, // 5. Trois cent douze olives
      script: [
        { plan: ['noe', 'theo', 'lina'], type: 'taille' }, { regarde: 'noe', vers: 'theo' }, { regarde: 'lina', vers: 'theo' }, { son: son('etoile-3'), v: .5, retard: .3 }, { fx: 'halo', sur: 'theo', y: .5, R: 1.8, d: 1.8, retard: .2 }, { taille: 'theo', a: 1, d: .5, retard: .3 }, { attend: 1.4 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { plan: ['theo'], type: 'taille' }, { dit: 't1', a: false, pause: .5 }, { plan: ['theo'], type: 'taille', angle: 6, avance: .2 }, { dit: 't2', a: false, pause: .6 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['noe', 'theo', 'lina'], type: 'taille' }, { geste: 'noe', nom: 'Rire', d: 1.4 }, { attend: 1.2 },
      ] },
    { ...musee, persos: { v: ob('vitrine32', [.55, 0], 1.45), brume: brume([-.75, 0], { sol: .45 }), lina: eleve('lina', [-1.5, .1]) }, // 6. Un rond de buée
      script: [
        { regarde: 'brume', vers: 0 }, { regarde: 'lina', vers: 'brume' }, { plan: ['brume'], type: 'taille' }, { dit: 'f2', a: false, pause: .4 }, { plan: [[-1.45, .1, .95], [.75, 0, 1.3]], type: 'taille' }, { dit: 'l2', a: 'brume', geste: 'MontrerDoigt', pause: .2 }, { regarde: 'brume', vers: 'v' }, { va: 'brume', a: [.05, .5], d: .7 }, { son: son('vent', 'effets'), v: .3, retard: .5 }, { attend: .8 }, { humeur: 'v', est: 'buee' }, { va: 'brume', a: [-.6, .1], d: .8, retard: .4 }, { plan: ['v'], type: 'taille', retard: .5 }, { attend: 2 }, { fx: 'coeur', sur: 'v', d: 1.8, R: .6 }, { attend: 1.2 },
      ] },
    { ...musee, persos: { v: ob('vitrine32', [0, -.35], 1.4, { plein: true }), theo: pot([-.72, .1], { h: .75 }), ger: ger([.62, .35], { h: .4 }), lina: eleve('lina', [1.2, -.05], joie), noe: eleve('noe', [-1.3, -.05], joie) }, // 7. Un mardi
      script: [
        { plan: ['noe', 'v', 'lina'], type: 'taille', avance: .1 }, { regarde: 'noe', vers: 'v' }, { regarde: 'lina', vers: 'v' }, { dit: 'n5', a: false, pause: .5 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { fx: 'halo', sur: 'v', y: 1.7, R: 3, d: 5 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 3 : le feu des mille hivers', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
