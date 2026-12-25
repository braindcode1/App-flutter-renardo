// Saison 5, épisode 1 : Le verre d'eau qui voyageait (leçon 217 : solide, liquide, gaz).
import { decor, eleve, prof, objet, nature, son, effet, musique, REPLIQUES } from '../commun.mjs'
const pot = { decor: decor('potager', .57) }, T = .51, table = (p = [0, 0]) => objet('table12', p), verre = (p, o = {}) => objet('verre_s05', [...p, T], o), perle = (p, o = {}) => objet('perle_s05', p, { tetu: false, borne: 70, ...o }), glacon = (i, p, o = {}) => objet('glacon_s05', p, { i, s: .15, ...o }), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 70, humeur: 'fache', ...o })
const verdure = [{ glb: nature('buisson-1'), h: .45, x: -2.3, z: -1.7 }, { glb: nature('feuillu-1'), h: 2.8, x: -3, z: -3.4 }, { glb: nature('buisson-2'), h: .5, x: 2.6, z: -2 }]
export default {
  titre: 'Le verre d\'eau qui voyageait', voix: REPLIQUES + '/s05e01', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Perle: 'perle', 'Dame Tempête': 'tempete', Lina: 'lina', 'Noé': 'noe', Riko: 'riko', 'Solène': 'solene' },
  scenes: [
    { // 1. Une goutte dans un verre, et un grand rêve
      ...pot, objets: verdure, fondu: .6, debut: .8, persos: { table: table(), verre: verre([0, 0]), perle: perle([0, 0, T + .05]), g1: glacon(1, [-.3, .12, T]), g2: glacon(2, [-.33, -.1, T]), tempete: tempete([3.4, -1.6], { taille: 0 }) },
      script: [
        { titre: 'Le verre d\'eau qui voyageait', petit: 'L\'école de Riko · Saison 5, épisode 1', d: 4 }, { plan: ['table', 'verre'], type: 'large', avance: .4, tourne: 12 }, { attend: .5 }, { dit: 'n1', a: false, pause: .4 },
        { humeur: 'perle', est: 'joie' }, { plan: ['verre'], type: 'moyen', zoom: 1.15, avance: .15, haut: .05 }, { regarde: 'perle', vers: -35 }, { regarde: 'perle', vers: 35, retard: 1.4 }, { regarde: 'perle', vers: 0, retard: 2.9 }, { dit: 'p1', a: false, pause: .5 },
        { humeur: 'perle', est: 'surpris' }, { taille: 'tempete', a: 1, d: .1 }, { gris: .35, d: 1.5 }, { son: effet('vent'), v: .5 }, { va: 'tempete', a: [1.05, -.75], d: 2.6 }, { regarde: 'tempete', vers: 'perle' }, { regarde: 'perle', vers: 'tempete', retard: 1.4 }, { plan: ['verre', [1.1, -.75, 1.3]], type: 'taille', angle: -8, avance: .12 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { // 2. Dame Tempête mélange tout
      ...pot, objets: verdure, persos: { table: table(), verre: verre([0, 0]), perle: perle([0, 0, T + .05], { humeur: 'surpris' }), g1: glacon(1, [-.3, .12, T]), g2: glacon(2, [-.33, -.1, T]), g3: glacon(3, [.31, .14, T], { s: .12 }), vapeur: objet('vapeur_s05', [-1.42, .3, 3.6]), tempete: tempete([1.15, -.6]), lina: eleve('lina', [-3.4, .1]), noe: eleve('noe', [-4.2, .1]) },
      script: [
        { regarde: 'tempete', vers: 'perle' }, { regarde: 'perle', vers: 'tempete' }, { plan: ['tempete'], type: 'taille', avance: .15, haut: -.06 }, { va: 'lina', a: [-.8, -.1], d: 3.4 }, { va: 'noe', a: [-1.42, .15], d: 3.6 }, { dit: 'd1', a: 'perle', pause: .1 },
        { eclat: true }, { son: son('monde'), v: .5 }, { tremble: .03, d: 1 }, { fx: 'poussiere', sur: 'table', R: 2.2, h: 1.4, n: 70, d: 6, couleur: '#8fd0ff' }, { va: 'g1', a: [-.45, .12, 1.45], d: 2.4 }, { va: 'g2', a: [-.12, -.2, 1.62], d: 2.8 }, { va: 'g3', a: [.35, .1, 1.35], d: 2.2 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { regarde: 'lina', vers: 'g1' }, { regarde: 'noe', vers: 'g1' }, { plan: ['table', 'lina', 'noe', [.4, 0, 1.6]], type: 'moyen', angle: 6 }, { attend: 1.6 }, { va: 'vapeur', a: [-1.42, .34, 0], d: .8 }, { son: son('carte'), retard: .7 }, { attend: .9 }, { regarde: 'noe', vers: 'vapeur' },
        { plan: ['noe'], type: 'moyen', angle: 8 }, { dit: 'o1', a: 'lina', geste: 'Surpris', pause: .3 },
        { humeur: 'perle', est: 'glace' }, { humeur: 'perle', est: 'surpris' }, { son: son('construit'), v: .5 }, { regarde: 'perle', vers: 0 }, { plan: ['verre'], type: 'moyen', zoom: 1.05, avance: .12 }, { attend: .5 }, { dit: 'p2', a: false, pause: .6 },
      ] },
    { // 3. Rappeler à chacune ce qu'elle est
      ...pot, objets: verdure, persos: { table: table(), verre: verre([0, 0]), perle: perle([0, 0, T + .05], { habit: 'glace' }), g1: glacon(1, [-.42, .12, 1.45]), g2: glacon(2, [-.12, -.2, 1.62]), g3: glacon(3, [.35, .1, 1.35], { s: .12 }), vapeur: objet('vapeur_s05', [-1.42, .34]), lina: eleve('lina', [-.8, -.1]), noe: eleve('noe', [-1.42, .15]), riko: prof('riko', [3.6, 0]) },
      script: [
        { gris: .25, d: .1 }, { va: 'riko', a: [.95, -.1], d: 2.1 }, { plan: ['riko'], type: 'moyen', suit: true, angle: -12 }, { attend: 1.7 }, { regarde: 'lina', vers: 'riko' }, { regarde: 'noe', vers: 'riko' }, { plan: ['riko', 'table'], type: 'taille', angle: -6 }, { dit: 'r1', a: 'lina', geste: 'S_Parle2', pause: .2 },
        { panneau: ['Solide', 'Liquide', 'Gaz'] }, { plan: ['lina', 'table', 'riko'], type: 'moyen', haut: .02, avance: .1 }, { coche: 0, retard: 1.3 }, { coche: 1, retard: 3 }, { coche: 2, retard: 6 }, { dit: 'n3', a: false, pause: .5 }, { finPanneau: true },
        { plan: ['lina'], type: 'gros', angle: 6 }, { humeur: 'lina', est: 'joie' }, { dit: 'l1', a: 'noe', geste: 'Idee', pause: .1 }, { regarde: 'lina', vers: 'g1' }, { plan: ['lina', 'table', [.2, 0, 1.75]], type: 'taille', angle: -6 }, { mot: 'Solide', sur: 'g2', d: 3, fond: '#d7f1ff', retard: .6 }, { dit: 'l2', a: false, geste: 'MontrerEnHaut' },
        { va: 'g1', a: [-.3, .12, T], d: .5 }, { va: 'g2', a: [-.33, -.1, T], d: .6 }, { va: 'g3', a: [.31, .14, T], d: .7 }, { son: son('carte'), retard: .45 }, { son: son('carte'), retard: .65 }, { attend: .9 },
        { gris: 0, d: 2 }, { fx: 'halo', sur: 'perle', y: .3, R: 1.6, o: .55, d: 4.5 }, { plan: ['verre'], type: 'moyen', zoom: 1.1, avance: .1 }, { attend: .5 }, { regarde: 'perle', vers: 0 }, { humeur: 'perle', est: 'goutte' }, { humeur: 'perle', est: 'joie' }, { son: effet('pluie'), v: .25 }, { mot: 'Liquide', sur: 'verre', d: 5, fond: '#bfe6ff', retard: .5 }, { attend: .6 }, { dit: 'p3', a: false }, { dit: 'n4', a: false, pause: .3 },
        { plan: ['noe', 'vapeur'], type: 'moyen', angle: 10 }, { regarde: 'noe', vers: 'vapeur' }, { mot: 'Gaz', sur: 'vapeur', d: 2.6, fond: '#eef2ff', retard: .4 }, { dit: 'o2', a: 'vapeur', geste: 'Attends', pause: .1 }, { humeur: 'vapeur', est: 'libre' }, { son: effet('vent'), v: .3 }, { humeur: 'noe', est: 'joie' }, { attend: 1.7 },
      ] },
    { // 4. Perle s'envole, et on ne la voit plus
      ...pot, objets: verdure, persos: { table: table(), verre: verre([0, 0]), perle: perle([0, 0, T + .05], { humeur: 'joie' }), g1: glacon(1, [-.3, .12, T]), g2: glacon(2, [-.33, -.1, T]), lina: eleve('lina', [-.8, -.1]), noe: eleve('noe', [.85, 0]), riko: prof('riko', [1.55, -.45]) },
      script: [
        { regarde: 'lina', vers: 'perle' }, { regarde: 'noe', vers: 'perle' }, { fx: 'halo', sur: 'table', y: 1.7, R: 3.2, o: .5 }, { plan: ['lina', 'table', 'noe'], type: 'taille', avance: .1 }, { attend: 1.2 }, { humeur: 'perle', est: 'surpris' }, { va: 'perle', a: [0, 0, 1.12], d: 3.2 }, { plan: ['verre', [0, 0, 1.45]], type: 'taille' }, { dit: 'p4', a: false, pause: .1 }, { humeur: 'perle', est: 'vapeur' }, { son: son('etoile-1'), v: .4 }, { attend: 1.1 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { va: 'perle', a: [.85, -.35, 1], d: .6 },
        { plan: ['noe'], type: 'taille', angle: -4 }, { regarde: 'noe', vers: -45 }, { regarde: 'noe', vers: 45, retard: .8 }, { dit: 'o3', a: false, geste: 'JeNeSaisPas' }, { fx: 'poussiere', sur: 'noe', R: 1.1, h: .9, n: 45, d: 5, couleur: '#a9e2ff' }, { regarde: 'noe', vers: -50 }, { regarde: 'noe', vers: 50, retard: .9 }, { regarde: 'noe', vers: 0, retard: 2 }, { dit: 'p5', a: false, pause: .1 }, { humeur: 'noe', est: 'joie' }, { geste: 'noe', nom: 'Rire' }, { attend: .8 },
        { humeur: 'lina', est: 'joie' }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'table', 'noe'], type: 'taille', angle: -8, avance: .1 }, { mot: 'Gaz : on ne le voit pas', sur: 'verre', d: 4, fond: '#eef2ff', retard: .4 }, { dit: 'l3', a: 'noe', geste: 'S_Parle3', pause: .5 },
      ] },
    { // 5. Trois habits, et une question de Dame Tempête
      ...pot, objets: verdure, persos: { table: table(), verre: verre([0, 0], { etat: 'plein' }), perle: perle([0, .16, T + .32], { habit: 'vapeur', humeur: 'joie' }), g1: glacon(1, [-.3, .12, T]), lina: eleve('lina', [-.85, -.1], { humeur: 'joie' }), noe: eleve('noe', [-1.5, -.35], { humeur: 'joie' }), tempete: tempete([3.4, -.9], { humeur: 'triste' }) },
      script: [
        { regarde: 'lina', vers: 'perle' }, { regarde: 'noe', vers: 'perle' }, { va: 'perle', a: [0, .3, T], d: .6 }, { humeur: 'perle', est: 'goutte' }, { son: son('etoile-2'), v: .4 }, { plan: ['verre'], type: 'moyen', zoom: 1.35, avance: .15 }, { attend: .9 }, { regarde: 'perle', vers: 0 }, { humeur: 'perle', est: 'glace' }, { dit: 'p6', a: false, avec: true }, { attend: 1.1 }, { humeur: 'perle', est: 'goutte' }, { attend: 1.7 }, { humeur: 'perle', est: 'joie' }, { attend: 3.4 },
        { va: 'tempete', a: [.95, -.45], d: 2.6 }, { regarde: 'tempete', vers: 'perle' }, { plan: ['tempete'], type: 'moyen', suit: true }, { attend: 2.3 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { plan: ['tempete'], type: 'taille', angle: -14, avance: .14 }, { dit: 'd2', a: 'perle', pause: .5 }, { regarde: 'perle', vers: 'tempete' }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['lina', 'perle', 'tempete'], type: 'taille', avance: .1 }, { dit: 'p7', a: 'tempete', pause: .4 },
        { humeur: 'tempete', est: 'content' }, { plan: ['tempete'], type: 'taille', angle: 8 }, { dit: 'd3', a: 'perle', pause: .1 }, { humeur: 'tempete', est: 'surpris' }, { va: 'tempete', a: [4.2, -1.2], d: 2.4, dehors: true }, { plan: ['perle', 'tempete'], type: 'moyen', suit: true }, { attend: 1.5 },
      ] },
    { // 6. Le petit mot
      ...pot, ton: 'soir', objets: verdure, persos: { table: table(), billet: objet('billet_s05', [0, .12, T], { lignes: [['Parti', 84], ['en vacances.', 84], ['— Le verre', 58]] }), lina: eleve('lina', [-.85, .05], { ry: 45 }), noe: eleve('noe', [.85, .05], { ry: -45 }) },
      script: [
        { regarde: 'lina', vers: 'billet' }, { regarde: 'noe', vers: 'billet' }, { fx: 'lucioles' }, { plan: ['lina', 'table', 'noe'], type: 'taille', zoom: .82 }, { plan: ['billet'], type: 'large', zoom: 1.05, avance: .2, retard: 1.9 }, { dit: 'n5', a: false, pause: .3 }, { humeur: ['lina', 'noe'], est: 'joie' }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { geste: 'noe', nom: 'Rire' }, { plan: ['lina', 'table', 'noe'], type: 'taille', zoom: .82, angle: 6 }, { fx: 'halo', sur: 'table', y: 1.1, R: 3 }, { dit: 's1', a: false, echo: true, pause: .4 },
      ] },
    { // 7. En vacances
      decor: decor('mer', .62), persos: { verre: objet('verre_s05', [-.25, 0], { vacances: true, h: .95 }), perle: perle([.42, .15], { h: .52, humeur: 'joie', flotte: .03 }) }, objets: [{ glb: nature('palmier'), h: 2.6, x: -1.5, z: -1.4 }],
      script: [{ son: son('etoile-3'), v: .4 }, { plan: ['verre', 'perle'], type: 'large', zoom: .95, avance: .15, haut: .04 }, { titre: 'À dimanche !', petit: 'Épisode 2 : le lac qui retenait son souffle', d: 3.6 }, { attend: 3.6 }] },
  ],
}
