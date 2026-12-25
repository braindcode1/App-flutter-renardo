// Saison 3, épisode 6 : La charrette aux roues carrées (leçon 288 : la roue et son axe).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const forge = { decor: decor('forge', .57) }, chemin = { decor: decor('foret-automne', .6) }, marche = { decor: decor('marche', .56) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s03e06', place, o), ...t != null ? { taille: t } : {} }), char = (place, o = {}) => O('charrette', place, { legumes: true, ...o })
const cogne = (n, d, t0 = 0, v = .45) => Array.from({ length: n }, (_, i) => ({ son: son('tampon'), v, retard: t0 + i * d }))
export default {
  titre: 'La charrette aux roues carrées', voix: REPLIQUES + '/s03e06', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Baptiste: 'bap', Charrette: 'char', Pommeline: 'pomme', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...forge, fondu: .6, debut: .8, persos: { char: char([.35, 0], { roue: 'carree', fache: 1 }), bap: prof('castor', [-2.9, .15], joie) }, // 1. Une invention
      script: [
        { titre: 'La charrette aux roues carrées', petit: 'L\'école de Riko · Saison 3 · Épisode 6', d: 4 }, { plan: ['char'], type: 'large', avance: .2, haut: .04 }, { attend: 3 }, { va: 'bap', a: [-.75, .15], d: 2.4 }, { plan: ['bap', 'char'], type: 'taille', suit: true, retard: .6 }, { dit: 'n1', a: false, pause: .2 }, { regarde: 'bap', vers: 5 }, { plan: ['bap'], type: 'taille' }, { dit: 'b1', a: false, geste: 'Hourra', pause: .3 }, { regarde: 'bap', vers: 'char' }, { plan: ['char'], type: 'moyen', zoom: 1.05 }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { ...chemin, persos: { char: char([-1.7, .1], { roue: 'carree', fache: 1 }), bap: prof('castor', [-2.75, .1], joie), lina: eleve('lina', [3.2, -.25]), noe: eleve('noe', [3.8, -.1]) }, // 2. Quatre coins, quatre aïe
      script: [
        { va: 'char', a: [.9, .1], d: 10.5 }, { va: 'bap', a: [-.15, .1], d: 10.5 }, ...cogne(16, .62, .4), { tremble: .008, d: 9.5 }, { plan: ['char'], type: 'large', suit: true, zoom: 1.1 }, { attend: 1.2 }, { dit: 'c2', a: false, pause: .3 }, { va: 'lina', a: [1.8, -.3], d: 2 }, { va: 'noe', a: [2.4, -.15], d: 2 }, { plan: ['bap', 'char', 'lina'], type: 'taille', suit: true }, { dit: 'n2', a: false, pause: .3 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { regarde: 'lina', vers: 'char' }, { regarde: 'noe', vers: 'char' }, { plan: ['lina', 'noe'], type: 'taille' }, { mot: 'Boum. Boum.', sur: 'noe', d: 1.5, fond: '#ffe07a' }, { attend: 1.6 },
      ] },
    { ...marche, persos: { etal: O('etal', [1.25, -.55], { vide: 1 }), pomme: prof('pomme', [1.2, .1]), char: char([-.2, .15], { roue: 'carree', puree: -1 }), noe: eleve('noe', [-1.15, .1]), bap: prof('castor', [-1.85, -.1]) }, // 3. De la purée
      script: [
        { regarde: 'pomme', vers: 'char' }, { plan: ['noe', 'char', 'pomme'], type: 'taille' }, { dit: 'n3', a: false, pause: .2 }, { plan: ['char'], type: 'moyen', haut: .14, retard: -2.6 }, { humeur: 'pomme', est: 'surpris' }, { regarde: 'pomme', vers: 5 }, { plan: ['pomme'], type: 'taille' }, { dit: 'p1', a: false, geste: 'Fache', pause: .4 }, { humeur: 'noe', est: 'joie' }, { regarde: 'noe', vers: 0 }, { plan: ['noe', 'char'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Hourra', pause: .3 }, { humeur: 'bap', est: 'triste' }, { regarde: 'bap', vers: 10 }, { plan: ['bap'], type: 'taille' }, { dit: 'b2', a: false, geste: 'Triste', pause: .5 },
      ] },
    { ...forge, persos: { char: char([-1.5, .15], { roue: 'triangle', legumes: false, fache: 1 }), noe: eleve('noe', [-2.55, .1], joie), lina: eleve('lina', [1.55, -.1]) }, // 4. Trois coins
      script: [
        { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Compter', pause: .2 }, { va: 'char', a: [.5, .15], d: 6.4 }, { va: 'noe', a: [-.55, .1], d: 6.4 }, ...cogne(9, .7, .3), { tremble: .01, d: 6 }, { plan: ['noe', 'char'], type: 'taille', suit: true }, { dit: 'n4', a: false, pause: .1 }, { plan: ['char'], type: 'moyen', suit: true }, { dit: 'c3', a: false, pause: .4 }, { regarde: 'lina', vers: 'char' }, { plan: ['lina'], type: 'taille' }, { mot: '!', sur: 'lina', d: 1, fond: '#ffe07a' }, { dit: 'l3', a: false, geste: 'Idee', pause: .3 }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'char', 'lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle3', pause: .4 },
      ] },
    { ...forge, persos: { r4: O('roue', [-.85, .1], { forme: 'carree' }), r3: O('roue', [0, .1], { forme: 'triangle' }), r1: O('roue', [.85, .1], { forme: 'ronde' }, 0), char: { ...char([-1.6, .1], { roue: 'decentree', legumes: false }), taille: 0 }, lina: eleve('lina', [1.75, -.1]), noe: eleve('noe', [-1.75, -.1]) }, // 5. Rond, mais pas au milieu
      script: [
        { plan: ['r4', 'r3', 'r1'], type: 'moyen', haut: .03 }, { mot: '4 coins', sur: 'r4', d: 2.6, fond: '#ffd3c4', retard: .3 }, { mot: '3 coins', sur: 'r3', d: 2.2, fond: '#ffe3b0', retard: .9 }, { taille: 'r1', a: 1, d: .5, retard: 1.6 }, { son: son('etoile-2'), v: .5, retard: 1.6 }, { mot: '0 coin !', sur: 'r1', d: 1.8, fond: '#cdeccf', retard: 1.8 }, { attend: 3.4 }, { taille: 'r4', a: 0, d: .3 }, { taille: 'r3', a: 0, d: .3 }, { taille: 'r1', a: 0, d: .3 }, { taille: 'char', a: 1, d: .5, retard: .3 }, { son: son('construit'), v: .5, retard: .3 }, { va: 'char', a: [.6, .1], d: 6.5, retard: .9 }, { plan: ['char'], type: 'large', suit: true, zoom: 1.1, retard: .4 }, { attend: 2.8 }, { dit: 'c4', a: false, pause: .2 }, { regarde: 'lina', vers: 'char' }, { regarde: 'noe', vers: 'char' }, { plan: ['noe', 'char', 'lina'], type: 'taille', suit: true }, { dit: 'l4', a: 'char', geste: 'Attends', pause: .4 }, { plan: ['char'], type: 'moyen', zoom: 1, dy: -.1, suit: true }, { dit: 'n5', a: false, pause: .2 }, { regarde: 'lina', vers: 10 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'MontrerEnBas', pause: .4 },
      ] },
    { ...chemin, persos: { char: char([-1.6, .1], { roue: 'ronde', joie: 1 }), lina: eleve('lina', [-2.5, 0], joie), noe: eleve('noe', [-3.1, .15], joie), bap: prof('castor', [-3.7, -.1], joie) }, // 6. Le sol est doux
      script: [
        { va: 'char', a: [.4, .1], d: 3.8 }, { va: 'lina', a: [-.65, 0], d: 3.8 }, { plan: ['char'], type: 'large', suit: true, zoom: 1.1 }, { fx: 'lucioles' }, { son: son('etoile-1'), v: .4 }, { dit: 'c5', a: false, pause: .3 }, { va: 'char', a: [3.4, .1], d: 6.2 }, { va: 'lina', a: [2.3, 0], d: 6.2 }, { va: 'noe', a: [1.7, .15], d: 6.2 }, { va: 'bap', a: [1.05, -.1], d: 6.2 }, { plan: ['bap', 'noe', 'lina', 'char'], type: 'taille', suit: true }, { dit: 'n7', a: false, pause: .1 }, { dit: 'o3', a: false, pause: .2 }, { dit: 'n6', a: false, pause: .4 },
      ] },
    { ...marche, persos: { etal: O('etal', [1.25, -.55]), pomme: prof('pomme', [1.2, .1], joie), char: char([-2.3, .15], { roue: 'ronde', joie: 0 }), lina: eleve('lina', [-3.2, 0], joie) }, // 7. À l'heure
      script: [
        { va: 'char', a: [.05, .15], d: 2.6 }, { va: 'lina', a: [-.95, 0], d: 2.6 }, { plan: ['lina', 'char', 'pomme'], type: 'taille', suit: true }, { attend: 2.6 }, { son: effet('sonnette'), v: .4 }, { regarde: 'pomme', vers: 5 }, { dit: 'p2', a: false, geste: 'Applaudir', pause: .3 }, { fx: 'coeur', sur: 'char', y: .7, d: 1.6 }, { plan: ['char'], type: 'moyen', avance: .1 }, { attend: 1.4 },
      ] },
    { ...forge, ton: 'soir', persos: { bap: prof('castor', [-.95, -.05], { humeur: 'triste' }), table: O('roue', [0, .2], { forme: 'carree', table: 1 }), gateau: objet('gateau', [0, .2, .41], { h: .26 }), noe: eleve('noe', [2.6, 0]), lina: eleve('lina', [3.2, -.2], joie), char: char([-2, -.6], { roue: 'ronde', joie: 0, legumes: false }) }, // 8. Une très belle table
      script: [
        { regarde: 'bap', vers: 'table' }, { plan: ['bap', 'table'], type: 'taille' }, { va: 'noe', a: [.95, 0], d: 2 }, { va: 'lina', a: [1.55, -.25], d: 2.2 }, { dit: 'n8', a: false, pause: .2 }, { humeur: 'bap', est: 'joie' }, { regarde: 'bap', vers: 0 }, { plan: ['bap', 'table', 'noe'], type: 'taille' }, { dit: 'b3', a: false, geste: 'S_Parle2', pause: .2 }, { dit: 'o4', a: 'gateau', geste: 'Hourra', pause: .3 }, { fx: 'lucioles' }, { plan: ['char', 'bap', 'table', 'noe', 'lina'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'bap', nom: 'Rire' }, { titre: 'À dimanche !', petit: 'Épisode 7 : l\'horloge qui avait le hoquet', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
