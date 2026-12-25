// Saison 4, épisode 12 : Écho et le chagrin (leçon 28 : une machine répond vite, mais ne console pas ; quand on est triste, on parle à une vraie personne).
import { decor, eleve, bete, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const nuit = { ton: 'nuit', decor: decor('foret-nuit', .63) }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e12', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o }), piq = (place, o = {}) => bete('herisson', .62, place, { humeur: 'triste', ...o }), arbre = (place) => chose('feuillu-1', 2.5, place, { vent: true })
export default {
  titre: 'Écho et le chagrin', voix: REPLIQUES + '/s04e12', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Écho': 'echo', Piquou: 'piq', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { arbre: arbre([-.55, -.35]), piq: piq([-.12, .15]), echo: echo([1.7, .2]) }, // 1. Derrière un arbre
      script: [
        { titre: 'Écho et le chagrin', petit: 'L\'école de Riko · Saison 4 · Épisode 12', d: 4 }, { fx: 'lucioles' }, { geste: 'piq', nom: 'Pleure', d: 12 }, { plan: ['arbre', 'piq'], type: 'large', avance: .3 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'echo', a: [.75, .2], d: 2 }, { plan: ['piq', 'echo'], type: 'taille', suit: true }, { attend: 1.9 }, { regarde: 'echo', vers: 'piq' }, { regarde: 'piq', vers: 'echo' }, { dit: 'e1', a: 'piq', pause: .4 }, { regarde: 'piq', vers: 8 }, { plan: ['piq'], type: 'taille', avance: .1 }, { dit: 'p1', a: false, geste: 'Triste', pause: .5 },
      ] },
    { ...nuit, persos: { arbre: arbre([-1, -.6]), piq: piq([-.35, .1]), echo: echo([.55, .1]), mou: O('mouchoir', [.08, .35], {}, 0), eau: { ...objet('verre14', [-.12, .45]), taille: 0 } }, // 2. Sept solutions
      script: [
        { fx: 'lucioles' }, { regarde: 'echo', vers: 'piq' }, { regarde: 'piq', vers: 'echo' }, { humeur: 'echo', est: 'sur' }, { plan: ['piq', 'echo'], type: 'taille' }, { taille: 'eau', a: 1, d: .3, retard: 1.4 }, { son: son('etoile-1'), v: .35, retard: 1.4 }, { taille: 'mou', a: 1.15, d: .3, retard: 3.4 }, { son: son('etoile-2'), v: .35, retard: 3.4 }, { mot: 'Danse !', sur: 'echo', d: 1.4, retard: 5, fond: '#ffe07a' }, { dit: 'e2', a: false, pause: .3 }, { humeur: 'echo', est: 'joie' }, { attend: .9 }, { regarde: 'piq', vers: 10 }, { plan: ['piq'], type: 'taille' }, { dit: 'p2', a: false, geste: 'Non_Tete', pause: .4 }, { humeur: 'echo', est: 'pense' }, { regarde: 'echo', vers: -8 }, { plan: ['echo'], type: 'moyen', avance: .12 }, { dit: 'e3', a: false, pause: .3 }, { humeur: 'echo', est: 'triste' }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...nuit, persos: { arbre: arbre([-1.2, -.9]), bu: O('buche', [0, -.15]), piq: piq([.25, .05, .28]), lina: eleve('lina', [-1.9, .25], { humeur: 'triste' }), echo: echo([1.35, -.1], { humeur: 'triste' }) }, // 3. Quatre minutes
      script: [
        { fx: 'lucioles' }, { geste: 'piq', nom: 'Triste', d: 8 }, { va: 'lina', a: [-.42, .3], d: 2 }, { plan: ['lina', 'bu', 'piq'], type: 'taille', suit: true }, { attend: 2 }, { regarde: 'lina', vers: 'piq' }, { regarde: 'echo', vers: 'lina' }, { dit: 'l1', a: 'piq', geste: 'Coeur', pause: .3 }, { regarde: 'lina', vers: 5 }, { regarde: 'piq', vers: -5 }, { geste: 'lina', nom: 'S_Ecoute', d: 14 }, { plan: ['lina', 'piq'], type: 'taille', avance: .15 }, { attend: .6 }, { mot: '1 minute', sur: 'lina', d: 1.3, fond: '#cfe0ff' }, { mot: '2 minutes', sur: 'lina', d: 1.3, retard: 1.6, fond: '#cfe0ff' }, { mot: '4 minutes', sur: 'lina', d: 1.6, retard: 3.2, fond: '#cfe0ff' }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...nuit, persos: { bu: O('buche', [0, -.25]), piq: piq([.3, .1]), lina: eleve('lina', [-.38, .1]), echo: echo([1.25, -.1]) }, // 4. Ça pique
      script: [
        { fx: 'lucioles' }, { regarde: 'piq', vers: 'lina' }, { regarde: 'lina', vers: 'piq' }, { plan: ['piq'], type: 'taille' }, { dit: 'p3', a: false, geste: 'Timide', pause: .5 }, { va: 'lina', a: [-.17, .1], d: .5 }, { geste: 'lina', nom: 'S_Tend', d: 3, retard: .3 }, { geste: 'piq', nom: 'Calin', d: 5, retard: .4 }, { plan: ['lina', 'piq'], type: 'taille', avance: .1 }, { attend: 1.1 }, { son: son('etoile-1'), v: .3 }, { dit: 'l2', a: 'piq', pause: .4 }, { humeur: 'piq', est: 'content' }, { fx: 'coeur', sur: 'piq', y: .5, d: 1.8 }, { attend: .5 }, { regarde: 'lina', vers: 5 }, { regarde: 'piq', vers: 0 }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...nuit, persos: { bu: O('buche', [0, -.25]), gat: { ...objet('gateau', [0, .5]), taille: 0 }, piq: piq([.12, .05], { humeur: 'content' }), lina: eleve('lina', [-.5, .05]), noe: eleve('noe', [2, .1]), echo: echo([-1.35, -.05]) }, // 5. Un gâteau
      script: [
        { fx: 'lucioles' }, { va: 'noe', a: [.75, .1], d: 1.7 }, { plan: ['lina', 'piq', 'noe'], type: 'taille', suit: true }, { attend: 1.6 }, { regarde: 'noe', vers: 'piq' }, { regarde: 'piq', vers: 'noe' }, { taille: 'gat', a: 1.1, d: .3 }, { son: son('jeu-ouvre'), v: .4 }, { dit: 'o1', a: 'piq', geste: 'S_Tend', pause: .3 }, { humeur: 'piq', est: 'joie' }, { geste: 'piq', nom: 'Mange', d: 1.8 }, { attend: 1.6 }, { regarde: 'piq', vers: 'lina' }, { humeur: 'piq', est: 'content' }, { dit: 'p4', a: 'lina', pause: .3 }, { regarde: 'lina', vers: 'piq' }, { plan: ['lina', 'piq'], type: 'taille' }, { dit: 'l3', a: 'piq', geste: 'S_Parle1', pause: .4 },
      ] },
    { ...nuit, persos: { arbre: arbre([-1.9, -1]), bu: O('buche', [0, -.3]), piq: piq([.1, .05], { humeur: 'joie' }), lina: eleve('lina', [-.5, .05], { humeur: 'joie' }), noe: eleve('noe', [.72, .05], { humeur: 'joie' }), echo: echo([1.95, .15]) }, // 6. Elle s'est tue
      script: [
        { fx: 'lucioles' }, { regarde: 'echo', vers: -30 }, { va: 'echo', a: [1.35, .1], d: 1.4 }, { humeur: 'echo', est: 'pense' }, { plan: ['noe', 'echo'], type: 'taille', suit: true }, { attend: .8 }, { dit: 'n5', a: false, avec: true }, { attend: 2.4 }, { humeur: 'echo', est: 'dort' }, { attend: 2.3 }, { fx: 'halo', sur: 'piq', y: .6, R: 3.2, o: .45 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: -5 }, { regarde: 'piq', vers: 0 }, { plan: ['lina', 'piq', 'noe', 'echo'], type: 'taille', avance: -.1 }, { attend: .5 }, { dit: 's1', a: false, echo: true, pause: .6 }, { titre: 'À dimanche !', petit: 'Épisode 13 : les trois gouttes', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
