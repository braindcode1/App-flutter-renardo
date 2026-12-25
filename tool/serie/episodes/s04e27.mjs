// Saison 4, épisode 27 : Le chef d'orchestre sous le chapeau (leçon 344 : le cerveau reçoit les messages des sens et commande les muscles, par les nerfs).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const fete = { decor: decor('scene-fete', .6) }, parc = { decor: decor('ecole-foret', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e27', place, o), ...t != null ? { taille: t } : {} }), chef = (place, o = {}) => O('cerveau', place, { tetu: false, borne: 40, ...o })
export default {
  titre: 'Le chef d\'orchestre sous le chapeau', voix: REPLIQUES + '/s04e27', musique: musique('foret'), volume: .3,
  qui: { Narrateur: '-', Cerveau: 'chef', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...fete, fondu: .6, debut: .8, persos: { chef: chef([0, 0], { humeur: 'dirige' }), so: O('souliers', [-.9, .2], { humeur: 'marche' }), nez: O('nez', [.9, .15]) }, // 1. Il ne salue jamais
      script: [
        { titre: 'Le chef d\'orchestre sous le chapeau', petit: 'L\'école de Riko · Saison 4 · Épisode 27', d: 4 }, { plan: ['so', 'chef', 'nez'], type: 'moyen', avance: .2 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .8 },
      ] },
    { ...parc, persos: { noe: eleve('noe', [0, .1], joie), lina: eleve('lina', [-1.9, 0]) }, // 2. Il a voulu marcher
      script: [
        { regarde: 'noe', vers: 10 }, { plan: ['noe'], type: 'taille' }, { dit: 'n2', a: false, pause: .4 }, { geste: 'noe', nom: 'JouesGonflees' }, { attend: .6 }, { son: effet('vent'), v: .4 }, { tremble: .03, d: .4 }, { humeur: 'noe', est: 'surpris' }, { dit: 'o1', a: false, geste: 'Surpris', pause: .3 }, { plan: ['noe'], type: 'moyen', zoom: 1.1 }, { dit: 'n3', a: false, avec: true }, { attend: 1.6 }, { mot: 'Bonjour !', sur: 'noe', d: 1.8, fond: '#cdeccf' }, { va: 'noe', a: [.12, .1, .06], d: .25 }, { va: 'noe', a: [0, .1, 0], d: .25 }, { va: 'noe', a: [-.12, .1, .06], d: .25 }, { va: 'noe', a: [0, .1, 0], d: .25 }, { attend: 2 }, { va: 'lina', a: [-.65, 0], d: 1.1 }, { plan: ['lina', 'noe'], type: 'taille', suit: true }, { attend: 1 }, { regarde: 'noe', vers: 'lina' }, { dit: 'o2', a: 'lina', geste: 'S_Tend', pause: .4 },
      ] },
    { ...fete, persos: { chef: chef([.1, -.15], { humeur: 'perdu', fache: 1 }), m1: O('message', [-1.3, .35, .4], { mot: 'JAMBES', couleur: '#3f9a55', flotte: .06 }), m2: O('message', [-.6, .5, .75], { mot: 'NEZ', couleur: '#e8432e', flotte: .05 }), m3: O('message', [1.25, .4, 1.1], { mot: 'BRAS', couleur: '#3a86d8', flotte: .07 }) }, // 3. Les ordres mélangés
      script: [
        { plan: [[-1.1, 0, 1.4], [1.1, 0, 1.4]], type: 'moyen' }, { son: son('papier'), v: .5 }, { va: 'm1', a: [.9, .5, 1], d: 2 }, { va: 'm2', a: [-1.1, .4, .5], d: 1.8 }, { va: 'm3', a: [-.4, .6, .3], d: 2 }, { attend: 1.2 }, { dit: 'c1', a: false, pause: .4 }, { va: 'm1', a: [-.9, .4, .7], d: 1.8 }, { va: 'm3', a: [1.2, .4, .9], d: 1.8 }, { attend: 1.2 },
      ] },
    { ...parc, persos: { lina: eleve('lina', [-.45, .05]), noe: eleve('noe', [.3, .05], { humeur: 'triste' }) }, // 4. Ils se trompent de porte
      script: [
        { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'noe'], type: 'taille' }, { attend: .4 }, { regarde: 'lina', vers: 5 }, { dit: 'l1', a: false, geste: 'S_Parle2', pause: .5 },
      ] },
    { ...fete, persos: { chef: chef([0, -.1], { humeur: 'dirige' }), so: O('souliers', [-1.05, .2]), nez: O('nez', [1.05, .15]), m1: O('message', [-.3, .45, 1.1], { mot: 'JAMBES', couleur: '#3f9a55' }), m2: O('message', [.3, .5, .8], { mot: 'NEZ', couleur: '#e8432e' }) }, // 5. Les jambes, à vous
      script: [
        { plan: ['so', 'chef', 'nez'], type: 'moyen' }, { dit: 'n4', a: false, avec: true }, { attend: 1.4 }, { va: 'm1', a: [-1.05, .3, .5], d: 1.4 }, { va: 'm2', a: [1.05, .3, .65], d: 1.4 }, { taille: 'm1', a: 0, d: .3, retard: 1.4 }, { taille: 'm2', a: 0, d: .3, retard: 1.4 }, { son: son('etoile-1'), v: .4, retard: 1.4 }, { attend: 3.3 }, { plan: ['chef'], type: 'moyen', avance: .1 }, { dit: 'c2', a: false, pause: .2 }, { humeur: 'so', est: 'marche' }, { son: son('etoile-3'), v: .5 }, { plan: ['so', 'chef', 'nez'], type: 'moyen' }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { ...parc, persos: { noe: eleve('noe', [-1.3, .1], joie), lina: eleve('lina', [-1.95, 0], joie) }, // 6. La poussière
      script: [
        { plan: [[-1.3, 0, 1.2], [1.2, 0, 1.2]], type: 'moyen' }, { dit: 'l2', a: false, pause: .1 }, { va: 'noe', a: [.35, .1], d: 2.4 }, { va: 'lina', a: [-.35, 0], d: 2.4 }, { dit: 'n6', a: false, avec: true }, { attend: 2.4 }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', R: .6, h: 1.1, n: 30, d: 3, couleur: '#e8dcc0' }, { plan: ['lina', 'noe'], type: 'taille' }, { attend: 2.4 }, { dit: 'o4', a: false, geste: 'Surpris', pause: .4 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { ...fete, ton: 'nuit', persos: { chef: chef([0, 0], { humeur: 'content', joie: 2 }), so: O('souliers', [-.9, .2], { humeur: 'marche' }), nez: O('nez', [.9, .15]) }, // 7. Quel public
      script: [
        { fx: 'lucioles' }, { plan: ['chef'], type: 'moyen', avance: .1 }, { dit: 'c3', a: false, pause: .4 }, { son: effet('applaudissements'), v: .4 }, { humeur: 'chef', est: 'dirige' }, { plan: ['so', 'chef', 'nez'], type: 'moyen', avance: -.08 }, { attend: 1 }, { dit: 's1', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 28 : l\'eau du champion', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
