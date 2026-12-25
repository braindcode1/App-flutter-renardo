// Saison 3, épisode 27 : Le bug de minuit (leçon 547 : tester et corriger un programme).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const nuit = { ton: 'nuit', decor: decor('bibliotheque', .6, { teinte: '#9ca6e0' }) }, joie = { humeur: 'joie' }
const til = (p, o = {}) => objet('tilt_s03e18', p, { yeux: -1, tetu: false, borne: 45, ...o }), pro = (p, o = {}) => objet('programme_s03e27', p, o)
export default {
  titre: 'Le bug de minuit', voix: REPLIQUES + '/s03e27', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Tilt: 'til', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { til: til([0, 0]) }, // 1. Minuit pile
      script: [
        { titre: 'Le bug de minuit', petit: 'L\'école de Riko · Saison 3 · Épisode 27', d: 4 }, { plan: ['til'], type: 'large', avance: .14 }, { attend: 3.4 }, { mot: 'Dong !', sur: 'til', d: 1.2, fond: '#ffe07a' }, { attend: 1.1 }, { dit: 'n1', a: false, pause: .4 }, { regarde: 'til', vers: 20 }, { plan: ['til'], type: 'moyen' }, { dit: 't1', a: false, pause: .5 },
      ] },
    { ...nuit, persos: { til: til([.6, -.1]), noe: eleve('noe', [-2, .25]), lina: eleve('lina', [-2.6, 0]) }, // 2. Je suis raté ?
      script: [
        { va: 'noe', a: [-.35, .25], d: 1.8 }, { va: 'lina', a: [-1.05, .05], d: 1.9 }, { regarde: 'til', vers: 'noe' }, { plan: [[-1.05, 0, 1.9], [.7, 0, 1.9]], type: 'taille' }, { attend: 1.8 }, { regarde: 'noe', vers: 'til' }, { regarde: 'lina', vers: 'til' }, { regarde: 'til', vers: 0 }, { plan: ['til'], type: 'moyen' }, { dit: 't2', a: false, pause: .4 }, { regarde: 'noe', vers: 15 }, { plan: ['noe', 'til'], type: 'taille' }, { dit: 'o1', a: false, geste: 'S_Parle3', pause: .4 },
      ] },
    { ...nuit, persos: { pro: pro([.75, -.35]), lina: eleve('lina', [-.75, .1]), til: til([-.05, .3]) }, // 3. Une miette dans le programme
      script: [
        { regarde: 'lina', vers: 10 }, { regarde: 'til', vers: 'lina' }, { plan: ['lina', 'til'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Compter', pause: .4 }, { regarde: 'lina', vers: 'pro' }, { regarde: 'til', vers: 'pro' }, { plan: ['lina', 'til', 'pro'], type: 'taille' }, { dit: 'n2', a: false, pause: .3 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...nuit, persos: { pro: pro([.55, -.3], { lit: [1.2, 2.9, 5], corrige: 9.5 }), noe: eleve('noe', [-.6, .15]) }, // 4. Ligne par ligne
      script: [
        { regarde: 'noe', vers: 'pro' }, { plan: ['pro'], type: 'large' }, { son: son('tampon'), v: .4, retard: 1.2 }, { son: son('tampon'), v: .4, retard: 2.9 }, { son: son('carte'), v: .5, retard: 5 }, { dit: 'n4', a: false, pause: .5 }, { regarde: 'noe', vers: 5 }, { plan: ['noe', 'pro'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Idee', pause: .2 }, { regarde: 'noe', vers: 'pro' }, { geste: 'noe', nom: 'S_Tend' }, { attend: 1 }, { son: son('etoile-3'), v: .5 }, { fx: 'halo', sur: 'pro', y: 1, R: 2.2, d: 1.8 }, { attend: 1.9 },
      ] },
    { ...nuit, persos: { til: til([0, -.1], { joie: 1 }), noe: eleve('noe', [-.95, .1], joie), lina: eleve('lina', [.95, .1], joie) }, // 5. On teste encore
      script: [
        ...['noe', 'lina'].map(q => ({ regarde: q, vers: 'til' })), { regarde: 'til', vers: 0 }, { plan: ['til'], type: 'moyen' }, { dit: 't3', a: false, pause: .5 }, { plan: ['noe', 'til', 'lina'], type: 'taille' }, { fx: 'coeur', sur: 'til', y: .9, d: 1.8 }, { son: effet('applaudissements'), v: .3 }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'S_Danse', pause: .8 },
      ] },
    { ...nuit, persos: { til: til([0, -.1], { joie: 0 }), noe: eleve('noe', [-.95, .1], joie), lina: eleve('lina', [.95, .1], joie) }, // 6. Un petit refrain pour lui
      script: [
        ...['noe', 'lina'].map(q => ({ regarde: q, vers: 'til' })), { regarde: 'til', vers: 0 }, { plan: ['til'], type: 'large', avance: .1 }, { mot: '♪ enul al…', sur: 'til', d: 2, fond: '#cfefff', retard: 3.2 }, { dit: 'n5', a: false, pause: .4 }, { fx: 'lucioles' }, { plan: ['noe', 'til', 'lina'], type: 'taille', avance: -.05 }, { dit: 's1', a: false, echo: true, pause: .5 }, ...['noe', 'lina'].map(q => ({ regarde: q, vers: 0 })), { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 28 : où dorment les vieux jouets', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
