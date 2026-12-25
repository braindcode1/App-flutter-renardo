// Saison 5, épisode 2 : Le lac qui retenait son souffle (leçon 218 : la glace et la fusion).
import { decor, eleve, carte, objet, nature, son, effet, musique, REPLIQUES } from '../commun.mjs'
const neige = { decor: decor('foret-hiver', .6) }, CX = .75, CZ = -.75, lac = (o = {}) => objet('lac_s05', [CX, CZ], o), canard = (y, o = {}) => carte('savoirnager', .8, [CX, CZ + .12, y], { borne: 45, ...o }), barque = (y, o = {}) => objet('barque_s05', [CX + .95, CZ - .28, y], { ry: 12, ...o }), perle = (o = {}) => objet('perle_s05', [CX - .72, CZ + .3, -.06], { tetu: false, borne: 60, ...o }), thermo = o => objet('thermo_s05', [-1.55, -.75], { h: 1.05, ...o })
const sapins = [{ glb: nature('sapin'), h: 2.5, x: -2.7, z: -2.6 }, { glb: nature('sapin'), h: 3, x: 3.1, z: -3.2 }, { glb: nature('sapin'), h: 1.6, x: -3.2, z: -1.4 }]
export default {
  titre: 'Le lac qui retenait son souffle', voix: REPLIQUES + '/s05e02', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Colvert: 'colvert', Lina: 'lina', 'Noé': 'noe', Perle: 'perle', 'Solène': 'solene' },
  scenes: [
    { // 1. Un canard dans un lac
      ...neige, objets: sapins, fondu: .6, debut: .8, persos: { lac: lac(), colvert: canard(-.3), barque: barque(-.09), tartine: objet('tartine12', [CX + .42, CZ + .3, .02], { h: .16 }) },
      script: [
        { titre: 'Le lac qui retenait son souffle', petit: 'L\'école de Riko · Saison 5, épisode 2', d: 4 }, { fx: 'poussiere', sur: 'lac', R: 3.6, h: 1.8, n: 60, couleur: '#ffffff' }, { plan: ['colvert', 'barque', [-.7, -.75, .5]], type: 'large', zoom: .68, avance: .3, haut: .16, tourne: 12 }, { attend: .5 }, { regarde: 'colvert', vers: -40 }, { regarde: 'colvert', vers: 30, retard: 4 }, { plan: ['colvert'], type: 'moyen', zoom: 1.3, haut: .1, avance: .2, retard: 6.4 }, { dit: 'n1', a: false, pause: .4 },
        { regarde: 'colvert', vers: 0 }, { plan: ['colvert'], type: 'taille', avance: .12 }, { dit: 'c1', a: false, geste: 'Saluer', pause: .5 },
      ] },
    { // 2. Noé veut courir sur la glace
      ...neige, objets: sapins, persos: { lac: lac(), colvert: canard(-.3, { ry: -45 }), barque: barque(-.09), tartine: objet('tartine12', [CX + .42, CZ + .3, .02], { h: .16 }), lina: eleve('lina', [-3.9, .2]), noe: eleve('noe', [-3.2, .1]) },
      script: [
        { va: 'noe', a: [-.95, .1], d: 2 }, { va: 'lina', a: [-1.75, .2], d: 2.4 }, { plan: ['noe', 'lina'], type: 'moyen', suit: true, angle: 14 }, { dit: 'o1', a: 'colvert', geste: 'LeverLesBras', pause: 0 }, { va: 'lina', a: [-.35, .35], d: .9 }, { humeur: 'noe', est: 'surpris' }, { regarde: 'lina', vers: 'noe', retard: .8 }, { regarde: 'noe', vers: 'lina', retard: .8 }, { plan: ['noe', 'lina'], type: 'taille', angle: 6, suit: true }, { attend: .5 }, { dit: 'l1', a: 'noe', geste: 'Attends' },
        { regarde: 'lina', vers: 'colvert' }, { regarde: 'noe', vers: 'colvert' }, { plan: ['colvert', [1.2, -.7, .4]], type: 'moyen', haut: .1, avance: .15 }, { dit: 'c2', a: 'lina', geste: 'Parle_Explique', pause: .3 }, { humeur: 'noe', est: 'content' }, { plan: ['noe'], type: 'taille', angle: 8 }, { dit: 'o2', a: 'lina', geste: 'Idee', pause: .2 }, { plan: ['colvert'], type: 'taille' }, { regarde: 'colvert', vers: 0 }, { attend: 1 },
      ] },
    { // 3. Le thermomètre, le soleil, le miroir
      ...neige, objets: sapins, persos: { lac: lac(), colvert: canard(-.3, { ry: -40 }), barque: barque(-.09), perle: perle({ habit: 'glace' }), thermo: thermo({ niv: -2 }), lina: eleve('lina', [-.95, .05]), noe: eleve('noe', [-.42, -.2], { ry: 20 }), miroir: { ...objet('miroir_s05', [-.72, .28, .42], { h: .4 }), taille: 0 } },
      script: [
        { regarde: 'lina', vers: 'thermo' }, { regarde: 'noe', vers: 'thermo' }, { plan: ['thermo', 'lina'], type: 'taille', angle: -6, avance: .12 }, { mot: '−2 °C', sur: 'thermo', d: 2.4, fond: '#cfe9ff', retard: .3 }, { taille: 'miroir', a: 1, d: .4, retard: 3.6 }, { son: son('jeu-ouvre'), retard: 3.6 }, { dit: 'l2', a: false, geste: 'Montrer', pause: .2 }, { regarde: 'lina', vers: 'colvert' }, { regarde: 'noe', vers: 'colvert' },
        { fx: 'halo', sur: 'miroir', y: .2, R: .8, o: .7, d: 60 }, { fx: 'halo', sur: 'colvert', y: 1.1, R: 2.8, o: .5 }, { plan: ['lina', 'colvert'], type: 'moyen', angle: -8, avance: .1 }, { humeur: 'thermo', est: '0' }, { dit: 'n2', a: false, pause: .4 },
        { plan: ['colvert'], type: 'taille', avance: .1 }, { dit: 'c3', a: 'lina', geste: 'Ecoute_Tete', pause: .3 }, { plan: ['perle'], type: 'large', haut: .12, zoom: .85, angle: 12 }, { humeur: 'perle', est: 'surpris' }, { attend: .6 }, { humeur: 'perle', est: 'content' }, { regarde: 'perle', vers: 0 }, { dit: 'p1', a: false, pause: .4 },
      ] },
    { // 4. Attendre
      ...neige, ton: 'soir', objets: sapins, persos: { lac: lac(), colvert: canard(-.3, { ry: -40 }), barque: barque(-.09), thermo: thermo({ niv: 0 }), lina: eleve('lina', [-1, .1], { ry: 40 }), noe: eleve('noe', [-.35, .35], { ry: 40 }) },
      script: [
        { regarde: 'lina', vers: 'colvert' }, { regarde: 'noe', vers: 'colvert' }, { fx: 'halo', sur: 'colvert', y: 1.2, R: 3.4, o: .55 }, { plan: ['lina', 'noe', 'colvert', 'thermo'], type: 'taille', zoom: .85, avance: .2, haut: .06, tourne: 10 }, { geste: 'noe', nom: 'Reflechir' }, { dit: 'n3', a: false, pause: .9 },
        { plan: ['thermo', 'lina'], type: 'taille', angle: -8 }, { humeur: 'thermo', est: '1' }, { regarde: 'lina', vers: 'thermo' }, { son: son('etoile-1'), v: .4, retard: .8 }, { attend: 1.2 }, { mot: '1 °C', sur: 'thermo', d: 2.6, fond: '#ffe3a8' }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'l3', a: 'noe', geste: 'Hourra' },
        { regarde: 'lina', vers: 'colvert' }, { regarde: 'noe', vers: 'colvert' }, { humeur: 'lac', est: 'craque' }, { son: son('ciseaux'), v: .6 }, { son: son('construit'), v: .5, retard: .5 }, { tremble: .02, d: .8 }, { plan: ['colvert', [1.2, -.7, .4]], type: 'large', zoom: .85, haut: .24, avance: .1 }, { attend: 1.5 }, { humeur: 'lac', est: 'fondu' }, { son: effet('pluie'), v: .3 }, { va: 'colvert', a: [CX, CZ + .12, -.16], d: 1.6 }, { va: 'barque', a: [CX + .95, CZ - .28, -.03], d: 1.6 }, { mot: 'La fusion', sur: 'colvert', d: 3.4, fond: '#bfe6ff' }, { dit: 'n4', a: false, pause: .3 },
      ] },
    { // 5. Le canard remercie tout le monde
      ...neige, ton: 'soir', objets: sapins, persos: { lac: lac({ etat: 'fondu' }), colvert: canard(-.16, { ry: -30 }), barque: barque(-.03), perle: perle({ place: [CX - .72, CZ + .3, 0], humeur: 'joie', flotte: .02 }), lina: eleve('lina', [-1.1, .1], { ry: 40, humeur: 'joie' }), noe: eleve('noe', [-.45, .35], { ry: 40, humeur: 'joie' }) },
      script: [
        { regarde: 'lina', vers: 'colvert' }, { regarde: 'noe', vers: 'colvert' }, { plan: ['colvert'], type: 'moyen', avance: .1, haut: .06 }, { dit: 'c4', a: false, geste: 'Surprise', pause: .3 }, { va: 'colvert', a: [CX - .25, CZ + .3, -.16], d: 1.4 }, { plan: ['colvert', 'noe', 'lina'], type: 'taille', angle: 10, suit: true }, { regarde: 'colvert', vers: 'lina' }, { regarde: 'colvert', vers: 'noe', retard: 1.4 }, { regarde: 'colvert', vers: [1.2, 2, 2.4], retard: 2.8 }, { regarde: 'colvert', vers: 0, retard: 4.2 }, { dit: 'c5', a: false, geste: 'Saluer', pause: .4 },
        { plan: ['noe'], type: 'gros', angle: 8 }, { humeur: 'noe', est: 'content' }, { dit: 'o3', a: 'lina', geste: 'JeNeSaisPas', pause: .3 }, { fx: 'halo', sur: 'noe', y: .9, R: 2.6 }, { fx: 'lucioles' }, { humeur: 'noe', est: 'surpris' }, { regarde: 'noe', vers: [.6, 1.6, 2] }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'noe', est: 'joie' }, { attend: .4 },
        { plan: ['colvert', 'noe', 'lina', 'perle'], type: 'taille', zoom: .9, haut: .14, avance: -.2 }, { regarde: 'noe', vers: 'colvert' }, { va: 'colvert', a: [CX + .3, CZ + .1, -.16], d: 3 }, { dit: 'n5', a: false, pause: .3 }, { titre: 'À dimanche !', petit: 'Épisode 3 : la bouteille qui n\'était pas vide', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
