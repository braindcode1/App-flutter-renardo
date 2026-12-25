// Saison 3, épisode 25 : La poignée pour petites mains (leçon 544 : chercher plusieurs idées).
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ecole = { decor: decor('forge', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e25', place, o), por = (p, o = {}) => O('porte', p, o), tom = (p, o = {}) => eleve('tom', p, { h: .62, ...o }), idee = (n, t, c, p) => O('croquis', p, { n, t, c })
const claque = (t0, n, pas = .62) => Array.from({ length: n }, (_, i) => [t0 + i * pas, t0 + i * pas + .5])
export default {
  titre: 'La poignée pour petites mains', voix: REPLIQUES + '/s03e25', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Porte: 'por', Baptiste: 'bap', Lina: 'lina', 'Amis garçons': 'tom', 'Solène': 'solene' },
  scenes: [
    { ...ecole, fondu: .6, debut: .8, persos: { por: por([.45, -.2]), tom: tom([-.55, .3]) }, // 1. Trop haute
      script: [
        { titre: 'La poignée pour petites mains', petit: 'L\'école de Riko · Saison 3 · Épisode 25', d: 4 }, { plan: ['tom', 'por'], type: 'taille', avance: .1 }, { attend: 3.4 }, { regarde: 'tom', vers: 'por' }, { va: 'tom', a: [.3, .3], d: 1.4, retard: .6 }, { geste: 'tom', nom: 'LeverLesBras', retard: 2.4 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[.45, -.2, 1.9]], type: 'moyen', dy: .12 }, { dit: 'p1', a: false, pause: .4 }, { regarde: 'tom', vers: 5 }, { plan: ['tom'], type: 'taille' }, { dit: 't1', a: false, geste: 'JeNeSaisPas', pause: .4 },
      ] },
    { ...ecole, persos: { por: por([.95, -.3]), bap: prof('castor', [-.55, .1]), tom: tom([.3, .35]), ech: { ...O('echelle', [1.0, .05]), taille: 0 }, fus: { ...chose('fusee-jeu', 1.5, [1.75, .25]), taille: 0 } }, // 2. Une échelle, une fusée
      script: [
        { regarde: 'bap', vers: 5 }, { regarde: 'tom', vers: 'bap' }, { plan: ['bap', 'tom', 'por'], type: 'taille' }, { taille: 'ech', a: 1, d: .4, retard: .4 }, { son: son('construit'), v: .5, retard: .4 }, { taille: 'fus', a: 1, d: .5, retard: 1.9 }, { son: son('jeu-ouvre'), v: .5, retard: 1.9 }, { dit: 'b1', a: false, geste: 'Idee', pause: .5 }, { plan: ['bap', 'tom', 'por', 'fus'], type: 'taille' }, { humeur: 'tom', est: 'surpris' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['tom'], type: 'taille' }, { mot: 'Euh…', sur: 'tom', d: 1.3 }, { attend: 1.3 },
      ] },
    { ...ecole, persos: { lina: eleve('lina', [-.65, .15]), tom: tom([.05, .35]), bap: prof('castor', [.8, .05]) }, // 3. Écoutons d'abord le besoin
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'tom', vers: 'lina' }, { regarde: 'bap', vers: 'lina' }, { plan: ['lina', 'tom'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle3', pause: .4 }, { regarde: 'bap', vers: 5 }, { plan: ['tom', 'bap'], type: 'taille' }, { dit: 'b2', a: false, geste: 'Timide', pause: .4 },
      ] },
    { ...ecole, persos: { e1: idee('1', 'Échelle', '#4fa3e0', [-.62, .4]), e2: idee('2', 'Fusée', '#e98a3c', [0, .4]), e3: idee('3', 'Poignée|basse', '#5fae6a', [.62, .4]), lina: eleve('lina', [-1.25, 0]), bap: prof('castor', [1.3, 0]) }, // 4. Trois idées, on compare
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'bap', vers: 5 }, { plan: ['lina', 'e2', 'bap'], type: 'taille' }, { dit: 'n3', a: false, pause: .3 }, { son: son('papier'), v: .5 }, { mot: 'Il peut tomber', sur: 'e1', d: 1.5, fond: '#ffd3c4', retard: .2 }, { mot: 'Trop fort !', sur: 'e2', d: 1.5, fond: '#ffd3c4', retard: 1.8 }, { mot: 'Tout seul !', sur: 'e3', d: 2.4, fond: '#cdeccf', retard: 3.4 }, { son: son('etoile-3'), v: .5, retard: 3.4 }, { fx: 'halo', sur: 'e3', y: .4, R: 2.2, d: 2.6, retard: 3.4 }, { dit: 'n4', a: false, pause: 1.2 },
      ] },
    { ...ecole, persos: { por: por([.35, -.2], { basse: 1.6, ouvre: claque(8.2, 9), joie: 3 }), bap: prof('castor', [1.75, -.15]), tom: tom([-.4, .45], joie) }, // 5. Dix-neuf fois
      script: [
        { regarde: 'bap', vers: 'por' }, { regarde: 'tom', vers: 'por' }, { geste: 'bap', nom: 'S_Tend' }, { plan: ['tom', 'por', 'bap'], type: 'taille' }, { son: son('construit'), v: .6, retard: 1.4 }, { fx: 'halo', sur: [.7, .1, .42], y: .42, R: 1.4, d: 2, retard: 1.6 }, { attend: 2.4 }, { va: 'tom', a: [.98, .5], d: 1.4 }, { attend: 1.2 }, { plan: [[.2, -.2, 1.9], [.8, -.2, 1.9]], type: 'large' }, { regarde: 'tom', vers: 'por' }, { geste: 'tom', nom: 'S_Tend' }, { dit: 'p2', a: false, pause: .5 }, { plan: ['tom', 'por'], type: 'taille' }, ...Array.from({ length: 9 }, (_, i) => ({ son: effet('porte'), v: .25, retard: .3 + i * .62 })), { mot: '1, 2, 3…', sur: 'tom', d: 1.6, retard: .4 }, { mot: '… 18, 19 !', sur: 'tom', d: 1.8, fond: '#ffe07a', retard: 3.6 }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'tom', vers: 5 }, { plan: ['tom'], type: 'taille' }, { dit: 't2', a: false, geste: 'Fier', pause: .4 },
      ] },
    { ...ecole, persos: { por: por([.45, -.3], { basse: -1, ouvre: [[-2, 99]], joie: 0 }), tom: tom([.35, .25], joie), lina: eleve('lina', [-.6, .1], joie), bap: prof('castor', [1.6, 0], joie) }, // 6. Il était venu pour son manteau
      script: [
        { regarde: 'tom', vers: 170 }, { plan: ['tom', 'por'], type: 'taille' }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'lina', vers: 'tom' }, { regarde: 'tom', vers: 0 }, { plan: ['lina', 'tom'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Applaudir', pause: .2 }, { dit: 't3', a: false, geste: 'Hourra', pause: .4 }, { fx: 'lucioles' }, { plan: ['lina', 'tom', 'por', 'bap'], type: 'taille', avance: -.06 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'lina', vers: 0 }, { regarde: 'bap', vers: 0 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'bap', nom: 'DeuxPouces' }, { titre: 'À dimanche !', petit: 'Épisode 26 : les trois manteaux du bateau', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
