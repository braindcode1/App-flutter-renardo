// Saison 4, épisode 8 : L'histoire à deux voix (leçon 19 : le héros, le lieu, le problème et la solution ; l'IA donne des idées, l'auteur c'est toi).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const bib = { ton: 'soir', decor: decor('bibliotheque', .57) }, reve = { ton: 'nuit', decor: decor('montagne', .6, { teinte: '#8a94e6' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e08', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o }), hist = (place, o = {}) => O('histoire', place, { tetu: false, borne: 45, ...o }), patate = (place, o = {}) => O('patate', place, { tetu: false, borne: 45, ...o }), lune = (x, y, t = 1.1) => ({ ...O('lune', [x, -.9, y]), taille: t })
export default {
  titre: 'L\'histoire à deux voix', voix: REPLIQUES + '/s04e08', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Petite Histoire': 'hist', 'Écho': 'echo', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...bib, fondu: .6, debut: .8, persos: { hist: hist([0, .1], { humeur: 'fatigue' }), lina: eleve('lina', [-1.6, 0]), noe: eleve('noe', [1.5, .1]) }, // 1. Et soudain, quoi ?
      script: [
        { titre: 'L\'histoire à deux voix', petit: 'L\'école de Riko · Saison 4 · Épisode 8', d: 4 }, { plan: ['hist'], type: 'large', avance: .3 }, { attend: 3.4 }, { va: 'hist', a: [.35, .1], d: 1.6 }, { va: 'hist', a: [-.2, .1], d: 2 }, { plan: ['hist'], type: 'moyen', suit: true }, { dit: 'n1', a: false, pause: .2 }, { regarde: 'hist', vers: 0 }, { humeur: 'hist', est: 'content' }, { dit: 'h1', a: false, pause: .3 }, { va: 'lina', a: [-.9, 0], d: 1.2 }, { va: 'noe', a: [.55, .1], d: 1.4 }, { plan: ['lina', 'hist', 'noe'], type: 'taille', suit: true }, { attend: 1.5 }, { regarde: 'noe', vers: 'hist' }, { regarde: 'lina', vers: 'hist' }, { dit: 'o1', a: 'hist', geste: 'Coeur', pause: .3 },
      ] },
    { ...bib, persos: { echo: echo([.55, 0]), hist: hist([-.4, .1]) }, // 2. Huit cents fins
      script: [
        { regarde: 'hist', vers: 'echo' }, { regarde: 'echo', vers: 'hist' }, { humeur: 'echo', est: 'sur' }, { plan: ['hist', 'echo'], type: 'moyen', avance: .1 }, { mot: 'Fin nº 1', sur: 'echo', d: .9, fond: '#cfefff' }, { mot: 'Fin nº 2', sur: 'echo', d: .9, retard: 1.6, fond: '#ffe07a' }, { mot: 'Fin nº 3', sur: 'echo', d: 1.2, retard: 3.2, fond: '#cdeccf' }, { dit: 'e1', a: false, pause: .3 }, { regarde: 'hist', vers: 8 }, { humeur: 'hist', est: 'fatigue' }, { plan: ['hist'], type: 'moyen', zoom: 1.1 }, { dit: 'h2', a: false, pause: .4 },
      ] },
    { ...bib, persos: { lina: eleve('lina', [-.45, .1]), noe: eleve('noe', [.35, 0]), hist: hist([-1.15, .15]), echo: echo([1.15, -.15]) }, // 3. Les idées de Lina
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 'lina' }, { plan: ['hist', 'lina', 'noe', 'echo'], type: 'taille' }, { panneau: ['Le héros', 'Le lieu', 'Le problème', 'La fin'] }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'lina', est: 'joie' }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle2', pause: 0 }, { coche: 0 }, { coche: 1, retard: .4 }, { son: son('etoile-1'), v: .4 }, { son: son('etoile-2'), v: .4, retard: .4 }, { attend: .7 }, { regarde: 'noe', vers: 8 }, { dit: 'o2', a: false, geste: 'Idee', pause: 0 }, { coche: 2 }, { son: son('etoile-3'), v: .4 }, { attend: .8 }, { finPanneau: true },
      ] },
    { ...reve, persos: { lune: lune(.75, 1.55), pat: patate([-1.9, .2]) }, // 4. La patate et la lune
      script: [
        { fx: 'lucioles' }, { va: 'pat', a: [-.2, .2], d: 2.4 }, { plan: ['pat', 'lune'], type: 'moyen', suit: true }, { dit: 'n4', a: false, pause: .2 }, { regarde: 'pat', vers: 20 }, { humeur: 'pat', est: 'haut' }, { plan: ['pat', 'lune'], type: 'moyen', avance: .12 }, { mot: 'Trop haut !', sur: 'pat', d: 1.4 }, { attend: 1.6 },
      ] },
    { ...reve, persos: { lune: lune(.75, 1.7), ech: O('echelle', [.55, -.3], { n: 4 }), pat: patate([-.25, .1]) }, // 5. L'échelle trop courte
      script: [
        { fx: 'lucioles' }, { regarde: 'pat', vers: 'ech' }, { plan: ['pat', 'ech', 'lune'], type: 'moyen' }, { va: 'pat', a: [.55, -.12], d: 1 }, { va: 'pat', a: [.55, -.18, .8], d: 1.9 }, { humeur: 'pat', est: 'haut', }, { dit: 'n5', a: false, pause: .1 }, { regarde: 'pat', vers: 0 }, { humeur: 'pat', est: 'peur' }, { plan: ['pat'], type: 'moyen' }, { mot: 'Oh là là…', sur: 'pat', d: 1.4 }, { attend: 1.6 },
      ] },
    { ...bib, persos: { echo: echo([.6, -.05]), lina: eleve('lina', [-.35, .1]), hist: hist([-1.1, .1], { humeur: 'content' }) }, // 6. Un pot de quoi ?
      script: [
        { regarde: 'echo', vers: 'lina' }, { regarde: 'lina', vers: 'echo' }, { humeur: 'echo', est: 'pense' }, { plan: ['lina', 'echo'], type: 'taille' }, { attend: .5 }, { humeur: 'echo', est: 'content' }, { dit: 'e2', a: 'lina', pause: .3 }, { regarde: 'lina', vers: 8 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'S_Parle3', pause: .2 }, { plan: ['hist', 'lina', 'echo'], type: 'taille' }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...reve, persos: { lune: lune(.35, 1.6), pot: O('confiture', [.1, -.2], {}, 1.05), pat: patate([-1.2, .3]) }, // 7. Le plus grand pot du monde
      script: [
        { fx: 'lucioles' }, { regarde: 'pat', vers: 'pot' }, { plan: ['pat', 'pot', 'lune'], type: 'moyen' }, { va: 'pat', a: [-.45, .25], d: 1.2 }, { va: 'pat', a: [0, -.15, 1.04], d: 1.5 }, { son: son('construit'), v: .4, retard: 2.6 }, { humeur: 'pat', est: 'joie' }, { regarde: 'pat', vers: 10 }, { fx: 'halo', sur: 'pat', y: .55, R: 1.5, o: .5 }, { dit: 'n6', a: false, pause: .5 },
      ] },
    { ...reve, persos: { lune: lune(.35, 1.6), pot: O('confiture', [.1, -.2], { nom: 1 }, 1.05), pat: patate([0, -.15, 1.04], { humeur: 'joie', joie: 0 }), lina: eleve('lina', [-.95, .35], joie) }, // 8. Confiture !
      script: [
        { fx: 'lucioles' }, { regarde: 'lina', vers: 10 }, { plan: ['lina', 'pot', 'pat'], type: 'taille' }, { attend: .3 }, { dit: 'l3', a: false, geste: 'LeverLesBras', pause: .1 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'pat', y: .4, d: 1.8 }, { plan: ['pot', 'pat', 'lune'], type: 'moyen', avance: .1 }, { attend: 1.8 },
      ] },
    { ...bib, ton: 'nuit', decor: decor('bibliotheque', .57, { teinte: '#a9b2e8' }), persos: { hist: hist([0, .2], { humeur: 'fatigue', joie: 0 }), lina: eleve('lina', [-.75, 0], joie), noe: eleve('noe', [.75, 0], joie), echo: echo([1.45, -.15]) }, // 9. Bonne nuit
      script: [
        { fx: 'lucioles', n: 26 }, { regarde: 'hist', vers: 0 }, { regarde: 'lina', vers: 'hist' }, { regarde: 'noe', vers: 'hist' }, { regarde: 'echo', vers: 'hist' }, { plan: ['hist'], type: 'moyen', avance: .12 }, { dit: 'h3', a: false, pause: .1 }, { humeur: 'hist', est: 'dort' }, { humeur: 'echo', est: 'dort' }, { mot: 'Zzz…', sur: 'hist', d: 1.8, retard: 1 }, { attend: 1.6 }, { geste: 'lina', nom: 'Chut' }, { plan: ['lina', 'hist', 'noe', 'echo'], type: 'taille', avance: -.1 }, { attend: .8 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 9 : la photo du poisson volant', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
