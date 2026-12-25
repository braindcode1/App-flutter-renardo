// Saison 3, épisode 21 : Quatre pattes sous la fumée (leçon 374 : si l'alarme sonne). Aucune flamme ne menace personne : Grogne-Braise fume, c'est tout.
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const classe = { decor: decor('bibliotheque', .6) }, cour = { decor: decor('ecole-foret', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e21', place, o), gro = (p, o = {}) => objet('braise_s03e12', p, { tetu: false, borne: 45, ...o }), ala = (p, o = {}) => O('alarme', p, o), bip = (n, r = 0) => Array.from({ length: n }, (_, i) => ({ son: son('tampon'), v: .35, retard: r + i * .45 }))
export default {
  titre: 'Quatre pattes sous la fumée', voix: REPLIQUES + '/s03e21', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Alarme: 'ala', 'Grogne-Braise': 'gro', Cannelle: 'can', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...classe, fondu: .6, debut: .8, persos: { ala: ala([.55, -.5], { sonne: [4.4, 60] }), noe: eleve('noe', [-.95, .2]), lina: eleve('lina', [-.35, .3]) }, // 1. Quatorze heures vingt
      script: [
        { titre: 'Quatre pattes sous la fumée', petit: 'L\'école de Riko · Saison 3 · Épisode 21', d: 4 }, { plan: ['noe', 'lina', 'ala'], type: 'taille', avance: .1 }, { attend: 3.6 }, ...bip(6), { humeur: ['noe', 'lina'], est: 'surpris' }, { regarde: 'noe', vers: 'ala' }, { regarde: 'lina', vers: 'ala' }, { attend: 1.2 }, { dit: 'n1', a: false, pause: .2 }, { plan: [[.55, -.5, 2]], type: 'moyen', dy: .35 }, { dit: 'a1', a: false, pause: .4 },
      ] },
    { ...classe, persos: { gro: gro([.1, .1], { fache: 1 }), fum: O('fumee', [0, 0], { debut: 0, bas: 1.35 }) }, // 2. Quand il s'ennuie, il fume
      script: [
        { regarde: 'gro', vers: 0 }, { plan: ['gro'], type: 'large', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['gro'], type: 'moyen' }, { dit: 'g1', a: false, pause: .5 },
      ] },
    { ...classe, persos: { fum: O('fumee', [0, 0], { bas: 1.3 }), lina: eleve('lina', [-1.0, .2], { courbe: .55 }), noe: eleve('noe', [-1.65, .1], { courbe: .55 }), can: prof('ecureuil', [.35, -.55]) }, // 3. La fumée monte, on passe dessous
      script: [
        { regarde: 'can', vers: 5 }, { plan: ['can'], type: 'taille' }, { dit: 'c1', a: false, geste: 'S_Parle2', pause: .3 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina', 'can'], type: 'taille' }, { dit: 'l1', a: false, geste: 'MontrerEnHaut', pause: .1 }, { regarde: 'can', vers: 'lina' }, { va: 'lina', a: [1.9, .6], d: 4.4 }, { va: 'noe', a: [1.25, .55], d: 4.4 }, { plan: [[-1.4, 0, 1.6], [1.4, 0, 1.6]], type: 'taille' }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'JaiPeur', pause: .2 }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l2', a: 'noe', geste: 'Coeur', pause: .4 },
      ] },
    { ...cour, persos: { can: prof('ecureuil', [.55, .1]), tel: O('mobile', [0, 0], { h: .2, sur: 'can', main: 'D', prise: .06 }), noe: eleve('noe', [-.95, .2]), lina: eleve('lina', [-.35, .1]) }, // 4. Dehors, on appelle
      script: [
        { regarde: 'can', vers: 10 }, { regarde: 'lina', vers: 'can' }, { regarde: 'noe', vers: 'can' }, { plan: ['noe', 'lina', 'can'], type: 'taille' }, { geste: 'can', nom: 'S_Parle1' }, { mot: '18 ou 112', sur: 'can', d: 3, fond: '#ffd3c4', retard: .6 }, { dit: 'n4', a: false, pause: .4 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'S_Parle4', pause: .3 }, { dit: 'o1', a: false, geste: 'Timide', pause: .5 },
      ] },
    { ...cour, persos: { pan: O('rassemblement', [1.35, -.4]), lina: eleve('lina', [-1.1, .1]), noe: eleve('noe', [-.5, .15]), awa: eleve('awa', [.1, .1]), tom: eleve('tom', [.7, .15]), gro: gro([2.8, .5], { doux: 0, joie: 9 }) }, // 5. Il ne manque personne
      script: [
        { plan: ['lina', 'noe', 'awa', 'tom', 'pan'], type: 'taille' }, ...['lina', 'noe', 'awa', 'tom'].flatMap((n, i) => [{ mot: '' + (i + 1), sur: n, d: 1.6, fond: '#cdeccf', retard: .9 + i * .55 }, { son: son('carte'), v: .4, retard: .9 + i * .55 }]), { dit: 'n5', a: false, pause: .3 }, { va: 'gro', a: [1.35, .5], d: 1.4 }, { attend: 1.5 }, { mot: '5', sur: 'gro', d: 1.6, fond: '#ffe07a' }, { son: son('etoile-3'), v: .5 }, ...['tom', 'awa', 'noe', 'lina'].map(n => ({ regarde: n, vers: 'gro' })), { regarde: 'gro', vers: 0 }, { plan: ['tom', 'gro'], type: 'taille' }, { attend: .8 }, { dit: 'g2', a: false, pause: .5 },
      ] },
    { ...classe, persos: { ala: ala([-1.05, -.6], { joie: 0 }), gro: gro([.1, .35], { doux: 0, joie: 0 }), lina: eleve('lina', [.8, .1], joie), noe: eleve('noe', [1.4, .1], joie) }, // 6. Un nouveau métier
      script: [
        { regarde: 'gro', vers: 'lina' }, { regarde: 'lina', vers: 'gro' }, { regarde: 'noe', vers: 'gro' }, { plan: ['gro', 'lina', 'noe'], type: 'taille' }, { dit: 'n6', a: false, pause: .4 }, { plan: [[-1.05, -.6, 2]], type: 'moyen', dy: .35 }, { dit: 'a2', a: false, pause: .4 }, { fx: 'lucioles' }, { regarde: 'gro', vers: 0 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { plan: ['ala', 'gro', 'lina', 'noe'], type: 'taille', avance: -.06 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 22 : la casserole au long nez', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
