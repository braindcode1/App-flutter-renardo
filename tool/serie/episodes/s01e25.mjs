// Saison 1, épisode 25 : Le détective des feuilles (leçon 497 : la clé de détermination).
import { decor, eleve, bete, objet, son, musique, REPLIQUES } from '../commun.mjs'
const foret = { decor: decor('foret-automne', .6) }, joie = { humeur: 'joie' }
const tas = (p, o = {}) => objet('tas25', p, { h: .62, borne: 40, tetu: false, ...o }), chap = o => objet('chapeau25', [0, 0], { sur: 'lina', haut: .9, h: .2, ...o }), loupe = (p, o = {}) => objet('loupe22', p, { h: .42, tetu: false, ...o }), piq = (p, o = {}) => bete('herisson', .62, p, { ...o })
const atch = [{ humeur: 'piq', est: 'atchoum' }, { fx: 'feuilles', d: 1.8, n: 26, couleur: '#d9772b', retard: .45 }]
export default {
  titre: 'Le détective des feuilles', voix: REPLIQUES + '/s01e25', musique: musique('monde'), volume: .3,
  qui: { Narrateur: '-', Piquante: 'piq', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...foret, fondu: .6, debut: .8, persos: { piq: tas([0, .15]), t2: objet('feuilles24', [-.85, -.2], { h: .3 }), t3: objet('feuilles24', [.85, -.25], { h: .32 }), lina: eleve('lina', [-2.6, .1]), noe: eleve('noe', [2.7, .1]) }, // 1. Un tas en trop
      script: [
        { titre: 'Le détective des feuilles', petit: 'L\'école de Riko · Épisode 25', d: 3.8 }, { plan: [[0, 0, .7]], type: 'large', zoom: 1.5, avance: .15 }, { attend: 3.8 }, { plan: ['piq', 't2', 't3'], type: 'taille' }, { ...atch[0], retard: 3.4 }, { ...atch[1], retard: 3.9 }, { dit: 'n1', a: false, pause: .5 }, { plan: ['piq'], type: 'taille' }, ...atch, { dit: 'p1', a: false, pause: .5 },
      ] },
    { ...foret, persos: { piq: tas([-.45, .2]), lina: eleve('lina', [2.4, .1]), chap: chap(), noe: eleve('noe', [2.9, -.2]), loupe: loupe([.2, .45], { taille: 0 }) }, // 2. Pas de chance, mystère
      script: [
        { va: 'lina', a: [.45, 0], d: 1.4 }, { va: 'noe', a: [1.05, -.25], d: 1.5 }, { plan: [[-.45, .2, .6], [1, -.2, .9]], type: 'taille' }, { attend: 1.4 }, { regarde: 'lina', vers: 'piq' }, { regarde: 'noe', vers: 'piq' }, { taille: 'loupe', a: 1, d: .3 }, { son: son('carte'), v: .4 }, { dit: 'l1', a: 'piq', geste: 'S_Tend', pause: .3 }, { va: 'loupe', a: [-.42, .62, .02], d: .9 }, { plan: ['piq'], type: 'taille' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['noe', 'lina'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'joie' }, { dit: 'o1', a: false, geste: 'S_Parle3', pause: .4 },
      ] },
    { ...foret, persos: { piq: tas([-.45, .2]), lina: eleve('lina', [.45, 0]), chap: chap(), noe: eleve('noe', [1.05, -.25]) }, // 3. Une question à la fois
      script: [
        { regarde: 'lina', vers: 'noe' }, { plan: ['piq', 'lina', 'noe'], type: 'taille' }, { mot: 'Des ailes ?', sur: 'lina', d: 1.8, fond: '#cfeaff', retard: 1.6 }, { dit: 'l2', a: 'noe', geste: 'Non_Doigt', pause: .1 }, { regarde: 'lina', vers: 'piq' }, { plan: ['piq'], type: 'taille' }, { mot: 'Non', sur: 'piq', d: 1.1, fond: '#ffd0c8' }, { dit: 'p2', a: false, pause: .6 }, { plan: ['piq', 'lina', 'noe'], type: 'taille' }, { mot: 'Huit pattes ?', sur: 'lina', d: 1.6, fond: '#cfeaff' }, { dit: 'l3', a: 'piq', geste: 'S_Parle2', pause: .2 }, { mot: 'Quatre pattes', sur: 'piq', d: 2, fond: '#cdf5b4', retard: .5 }, { dit: 'p3', a: false, pause: .4 },
      ] },
    { ...foret, persos: { piq: tas([-.4, .2]), noe: eleve('noe', [1.05, .1]), lina: eleve('lina', [-1.05, -.2]), chap: chap() }, // 4. Aïe !
      script: [
        { regarde: 'lina', vers: 'piq' }, { va: 'noe', a: [.22, .05], d: .8 }, { plan: ['lina', 'piq', 'noe'], type: 'taille' }, { attend: .8 }, { regarde: 'noe', vers: 'piq' }, { geste: 'noe', nom: 'S_Tend', d: 1 }, { attend: .6 }, { son: son('etoile-1'), v: .5 }, { humeur: 'noe', est: 'surpris' }, { va: 'noe', a: [.62, .05, .22], d: .18 }, { va: 'noe', a: [.75, .05, 0], d: .2, retard: .2 }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Surpris', pause: .3 }, { mot: 'Des piquants !', sur: 'piq', d: 1.9, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .4 }, { plan: ['lina', 'piq'], type: 'taille' }, { humeur: 'lina', est: 'joie' }, { dit: 'l4', a: 'piq', geste: 'MontrerDoigt', pause: 0 },
      ], fin: .2 },
    { ...foret, persos: { tas: tas([-.4, .2]), piq: piq([-.4, .12], { taille: 0 }), lina: eleve('lina', [-1.05, -.2]), chap: chap(), noe: eleve('noe', [.5, -.1]) }, // 5. Depuis mardi
      script: [
        { plan: ['lina', 'piq', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 'piq' }, { regarde: 'noe', vers: 'piq' }, { attend: .3 }, { humeur: 'tas', est: 'vole' }, { son: son('papier'), v: .7 }, { taille: 'piq', a: 1, d: .25 }, { son: son('etoile-2'), v: .5, retard: .3 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { attend: 1.5 }, { plan: ['piq'], type: 'taille' }, { dit: 'p4', a: false, geste: 'Timide', pause: .8 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'piq', 'noe'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'o3', a: 'piq', geste: 'S_Parle1', pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'l5', a: false, geste: 'Hourra', pause: .2 }, { plan: ['piq'], type: 'taille' }, { dit: 'p5', a: false, geste: 'S_Parle2', pause: .3 },
      ] },
    { ...foret, persos: { piq: piq([-.15, .55], { humeur: 'joie' }), pf: objet('feuille25', [0, 0], { sur: 'piq', haut: .98, h: .17 }), noe: eleve('noe', [.75, -.1], joie), lina: eleve('lina', [-.95, -.1], joie), chap: chap() }, // 6. Onze fois
      script: [
        { regarde: 'noe', vers: 'piq' }, { regarde: 'lina', vers: 'piq' }, { geste: 'noe', nom: 'MontrerDoigt' }, { plan: ['lina', 'piq', 'noe'], type: 'taille' }, { mot: '11 !', sur: 'piq', d: 1.6, fond: '#ffe07a', retard: .7 }, { fx: 'confettis', d: 3, n: 40, retard: 1 }, { geste: 'piq', nom: 'Danse_Hop', d: 4, retard: 1 }, { dit: 'n4', a: false, pause: .5 }, { fx: 'halo', sur: 'piq', y: 1.3, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'piq', nom: 'Coucou', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 26 : la mare aux mille voisins', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
