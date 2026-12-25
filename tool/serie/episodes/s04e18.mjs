// Saison 4, épisode 18 : Le pont vert et les nénuphars (leçon 266 : Monet, Giverny, la lumière qui change sur l'eau).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const D = teinte => decor('riviere', .56, { teinte }), gris = { decor: D('#c2ccd6') }, matin = { decor: D('#eef7ff') }, or = { ton: 'soir', decor: D('#fff0cf') }, rose = { ton: 'soir', decor: D('#ffdde6') }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e18', place, o), ...t != null ? { taille: t } : {} }), etang = o => O('etang', [.1, -.9], { humeur: o }), pont = () => O('pontvert', [.35, -1.75]), pause = (place, o = {}) => objet('escargot7', place, { h: .72, borne: 95, tetu: false, dodo: 1.2, ...o }), gre = (place, o = {}) => bete('grenouille', .42, place, o)
export default {
  titre: 'Le pont vert et les nénuphars', voix: REPLIQUES + '/s04e18', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Pause: 'pause', 'Noé': 'noe', Lina: 'lina', Grenouille: 'gre', 'Solène': 'solene' },
  scenes: [
    { ...gris, gris0: .45, fondu: .6, debut: .8, persos: { et: etang('fige'), pont: pont(), gre: gre([.75, .25]) }, // 1. Plus rien ne bouge
      script: [
        { titre: 'Le pont vert et les nénuphars', petit: 'L\'école de Riko · Saison 4 · Épisode 18', d: 4 }, { plan: ['pont', [-.6, -.3, .3], [1.1, -.3, .3]], type: 'moyen', haut: .12, avance: .25 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['gre'], type: 'large', haut: .12, avance: .1 }, { dit: 'n2', a: false, pause: .2 }, { mot: 'Co…', sur: 'gre', d: 1.5 }, { attend: 1.6 },
      ] },
    { ...gris, gris0: .45, persos: { et: etang('fige'), pont: pont(), noe: eleve('noe', [-.05, .45]), lina: eleve('lina', [-.8, .4]) }, // 2. Souffler, pousser
      script: [
        { regarde: 'noe', vers: 60 }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe', 'pont'], type: 'moyen' }, { geste: 'noe', nom: 'JouesGonflees' }, { son: effet('vent'), v: .5 }, { mot: 'Fffff…', sur: 'noe', d: 1.4 }, { attend: 1.5 }, { geste: 'noe', nom: 'S_Tend' }, { mot: 'Hiiisse !', sur: 'noe', d: 1.4, fond: '#ffe07a' }, { attend: 1.6 }, { regarde: 'noe', vers: 8 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'JeNeSaisPas', pause: .4 },
      ] },
    { ...gris, gris0: .45, persos: { et: etang('fige'), pont: pont(), pause: pause([1.9, .5], { ry: -80 }), noe: eleve('noe', [-.3, .45]), lina: eleve('lina', [-.95, .4]) }, // 3. Pause
      script: [
        { regarde: 'noe', vers: 'pause' }, { regarde: 'lina', vers: 'pause' }, { va: 'pause', a: [.65, .5], d: 6 }, { plan: ['lina', 'noe', 'pause'], type: 'taille', suit: true }, { attend: 1.6 }, { mot: '…', sur: 'noe', d: 1.4 }, { attend: 2 }, { mot: '……', sur: 'lina', d: 1.4 }, { attend: 2.4 }, { regarde: 'pause', vers: -10 }, { plan: ['pause'], type: 'moyen', avance: .1 }, { dit: 'p1', a: false, pause: .3 }, { dit: 'p2', a: false, pause: .4 }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Ecoute', pause: .3 },
      ] },
    { ...matin, persos: { et: etang('fige'), pont: pont(), noe: eleve('noe', [0, .4]), lina: eleve('lina', [-.65, .35]), pause: pause([.7, .45], { ry: 0 }) }, // 4. Cinq minutes, une heure
      script: [
        { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { regarde: 'pause', vers: 0 }, { geste: 'noe', nom: 'S_Ecoute', d: 5 }, { geste: 'lina', nom: 'S_Ecoute', d: 9 }, { plan: ['lina', 'noe', 'pause', 'pont'], type: 'moyen', avance: .1 }, { mot: '5 minutes', sur: 'noe', d: 1.7, fond: '#cfe9ff' }, { mot: '1 heure', sur: 'noe', d: 2.2, retard: 2, fond: '#cfe9ff' }, { dit: 'n5', a: false, pause: .1 }, { humeur: 'et', est: 'bleu' }, { son: son('etoile-1'), v: .4 }, { plan: [[-.6, -.6, .3], [.9, -.6, .3]], type: 'moyen', haut: .35, avance: .12 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...or, persos: { et: etang('bleu'), pont: pont(), noe: eleve('noe', [-.05, .4]), lina: eleve('lina', [-.75, .35], joie), gre: gre([.75, .35]) }, // 5. Elle a changé
      script: [
        { humeur: 'et', est: 'dore' }, { son: son('etoile-2'), v: .4 }, { regarde: 'noe', vers: 'et' }, { regarde: 'lina', vers: 'et' }, { plan: [[-.6, -.6, .3], [.9, -.6, .3]], type: 'moyen', haut: .35, avance: .12 }, { attend: 1.8 }, { dit: 'l2', a: false, pause: .2 }, { regarde: 'noe', vers: 8 }, { humeur: 'noe', est: 'joie' }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Surpris', pause: .3 }, { regarde: 'gre', vers: 0 }, { plan: ['gre'], type: 'large', haut: .06 }, { dit: 'q1', a: false, geste: 'Saut_De_Joie', pause: .3 }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'noe', 'gre'], type: 'taille' }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...rose, persos: { et: etang('dore'), pont: pont(), noe: eleve('noe', [0, .4], joie), lina: eleve('lina', [-.65, .35], joie), pause: pause([.7, .45]), gre: gre([1.3, .4], joie) }, // 6. Dix-huit heures sept
      script: [
        { humeur: 'et', est: 'rose' }, { son: son('etoile-3'), v: .4 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { regarde: 'pause', vers: 0 }, { fx: 'halo', sur: 'pont', y: .8, R: 4, o: .4, couleur: '#ff9ec4' }, { plan: ['pont', [-.6, -.3, .3], [1.1, -.3, .3]], type: 'moyen', haut: .15, avance: .15 }, { mot: '18 h 07', sur: 'pont', d: 2.4, fond: '#ffd6e4' }, { dit: 'n6', a: false, pause: .4 }, { plan: ['pause'], type: 'moyen' }, { dit: 'p3', a: false, pause: .4 }, { fx: 'lucioles', couleur: '#ffd6e4' }, { plan: ['lina', 'noe', 'pause', 'gre'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'gre', nom: 'Danse_Twist' }, { geste: 'lina', nom: 'Coeur' }, { titre: 'À dimanche !', petit: 'Épisode 19 : le cheval sur le mur', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
