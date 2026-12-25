// Saison 6, épisode 2 : D'où viennent les pièces ? (leçon 378).
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ville = { decor: decor('ville', .58) }, nuit = { decor: decor('ville-nuit', .58), ton: 'nuit' }, joie = { humeur: 'joie' }
const nuage = (p, o = {}) => ({ ...chose('vilain-nuage', .5, p), borne: 70, tetu: false, flotte: .05, ...o }), banque = (p = [0, -1.1], o = {}) => objet('banque_s06', p, o)
/** Le nuage salue : il plonge un peu, puis il remonte (il n'a pas de mains, il est poli quand même). */
const salue = ([x, z, y], r = 0) => [{ va: 'nuage', a: [x, z, y - .16], d: .35, retard: r }, { va: 'nuage', a: [x, z, y], d: .45, retard: r + .4 }]
const allume = (id, r = 0) => [{ humeur: id, est: 'allume' }, { son: son('etoile-' + (1 + id.length % 3)), v: .4, retard: r }]
export default {
  titre: 'D\'où viennent les pièces ?', voix: REPLIQUES + '/s06e02', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'La Brume': 'nuage', Lina: 'lina', 'Noé': 'noe', Riko: 'riko', 'Solène': 'solene' },
  scenes: [
    { // 1. Un mur qui donne de l'argent
      ...ville, fondu: .6, debut: .8, persos: { banque: banque(), bruno: prof('ours', [-1.9, -.2]), nuage: nuage([1.75, -.25, .55], { ry: -30 }), c0: { ...objet('coquillage_s06', [.05, -.62, .62], { i: 0, r: .09 }), taille: 0 } },
      script: [
        { titre: 'D\'où viennent les pièces ?', petit: 'L\'école de Riko · Saison 6, épisode 2', d: 4 }, { va: 'bruno', a: [-.42, -.52], d: 2.6 }, { plan: ['banque', 'nuage'], type: 'taille', avance: .2, tourne: 10 }, { attend: 2.8 }, { regarde: 'bruno', vers: 135 }, { geste: 'bruno', nom: 'S_Tend' }, { humeur: 'banque', est: 'code' }, { son: son('carte'), v: .5 }, { attend: 1.5 },
        { plan: ['banque'], type: 'moyen', haut: -.02, avance: .15 }, { humeur: 'banque', est: 'donne' }, { son: son('argent'), v: .6 }, { regarde: 'nuage', vers: 'banque' }, { attend: 1.7 }, { regarde: 'bruno', vers: 0 }, { humeur: 'bruno', est: 'joie' }, { plan: ['nuage'], type: 'large', avance: .3, angle: -6 }, ...salue([1.75, -.25, .55], .2), { attend: 1.4 },
        { humeur: 'banque', est: 'rien' }, { va: 'bruno', a: [-2.6, .1], d: 2.6 }, { plan: ['banque', 'nuage', 'bruno'], type: 'taille' }, { va: 'nuage', a: [.55, -.2, .55], d: 2.8, retard: .8 }, { dit: 'n1', a: false, pause: .3 },
        { regarde: 'nuage', vers: -35 }, { plan: ['nuage', 'banque'], type: 'taille', angle: 8, avance: .15 }, ...salue([.55, -.2, .55]), { attend: .5 }, { dit: 'b1', a: false, pause: .4 }, { plan: ['banque'], type: 'moyen', haut: -.02 }, { attend: 1.7 }, { plan: ['nuage'], type: 'large', angle: 6 }, { regarde: 'nuage', vers: 0 }, { attend: 1.1 },
      ] },
    { // 2. Il essaie d'autres murs, et Noé plante sa pièce
      decor: decor('village-champignons', .6), persos: { mur: objet('mur7', [-.75, -.75]), nuage: nuage([-3.2, .1, .45], { ry: 40 }), pot: objet('pot_s06', [1, .35], { quoi: 'piece' }), noe: eleve('noe', [1.1, -.3]), lina: eleve('lina', [3, -.1]) },
      script: [
        { va: 'nuage', a: [-1.75, .05, .5], d: 2.2 }, { plan: ['mur', 'nuage'], type: 'taille', suit: true, angle: -6 }, { attend: 2.1 }, ...salue([-1.75, .05, .5]), { attend: 1 }, { dit: 'b1', a: false, pause: .6 }, { son: effet('vent'), v: .25 }, { plan: ['nuage', 'mur'], type: 'moyen', avance: .15 }, { regarde: 'nuage', vers: 0 }, { attend: 1.3 },
        { regarde: 'noe', vers: 'pot' }, { regarde: 'nuage', vers: 'noe' }, { plan: ['noe', 'pot'], type: 'taille', angle: -8, avance: .12 }, { geste: 'noe', nom: 'MontrerEnBas' }, { dit: 'o1', a: 'pot', geste: 'S_Parle2', pause: .3 },
        { va: 'nuage', a: [.62, .4, .95], d: 1.8 }, { plan: ['pot', 'noe', 'nuage'], type: 'taille', suit: true, angle: 6 }, { attend: 1.7 }, ...[0, .5, 1].map(retard => ({ fx: 'poussiere', sur: 'pot', R: .2, h: .55, n: 9, d: 1.6, couleur: '#7fc8ff', retard })), { son: effet('pluie'), v: .35 }, { attend: 2.2 }, { regarde: 'nuage', vers: 'pot' }, { plan: ['pot'], type: 'large', zoom: .9, avance: .2 }, { va: 'nuage', a: [.1, .15, .6], d: 1.2 }, { attend: 1.4 }, { plan: ['noe', 'pot'], type: 'taille', angle: -4 }, { dit: 'o2', a: 'pot', geste: 'Reflechir', pause: .3 },
        { va: 'lina', a: [1.85, .1], d: 1.8 }, { plan: ['noe', 'lina', 'nuage'], type: 'taille', suit: true, angle: 4 }, { attend: 1.6 }, { regarde: 'lina', vers: 'pot' }, { humeur: 'lina', est: 'joie' }, { dit: 'l1', a: 'noe', geste: 'Rire', pause: .3 }, { humeur: 'noe', est: 'surpris' }, { plan: ['pot', 'noe', 'lina'], type: 'taille', haut: .04 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 3. D'où vient l'argent
      ...ville, persos: { banque: banque(), lina: eleve('lina', [-.75, -.2], { ry: 15 }), noe: eleve('noe', [-1.4, .1], { ry: 20 }), nuage: nuage([.85, -.1, .55], { ry: -20 }), bruno: prof('ours', [2.75, -.5]), etal: objet('etal_s06', [2.75, -.95], { vend: 'pain' }), c0: { ...objet('coquillage_s06', [2.45, -.1, .62], { i: 0, r: .09 }), taille: 0 }, c1: { ...objet('coquillage_s06', [2.75, -.08, .62], { i: 1, r: .09 }), taille: 0 }, c2: { ...objet('coquillage_s06', [3.05, -.1, .62], { i: 2, r: .09 }), taille: 0 } },
      script: [
        { regarde: 'lina', vers: 'nuage' }, { regarde: 'noe', vers: 'banque' }, { plan: ['lina', 'banque', 'nuage'], type: 'taille', avance: .15 }, { attend: .7 }, { geste: 'lina', nom: 'PresenterAGauche', retard: .5 }, { dit: 'l2', a: 'nuage', geste: 'S_Parle1', pause: .3 }, { plan: ['nuage'], type: 'large', angle: -8 }, { regarde: 'nuage', vers: 'banque' }, { attend: 1.2 },
        { plan: ['bruno', 'etal'], type: 'taille', angle: -4, avance: .2 }, { geste: 'bruno', nom: 'Fort' }, { mot: 'Le salaire', sur: 'bruno', d: 3.6, fond: '#ffe9a0', retard: 1.4 }, ...[0, 1, 2].flatMap(i => [{ taille: 'c' + i, a: 1, d: .3, retard: 2 + i * .35 }, { son: son('argent'), v: .25, retard: 2 + i * .35 }]), { dit: 'n3', a: false, pause: .5 }, ...[0, 1, 2].flatMap(i => [{ va: 'c' + i, a: [.05, -.85, .62], d: 1.6 }, { taille: 'c' + i, a: 0, d: .2, retard: 1.5 }]), { plan: ['banque'], type: 'taille', angle: 6 }, { humeur: 'banque', est: 'code' }, { attend: 1.9 }, { son: son('tampon'), v: .4 }, { dit: 'n4', a: false, pause: .4 },
        { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille', angle: -6 }, { dit: 'o3', a: 'lina', geste: 'Idee', pause: .4 }, { regarde: 'nuage', vers: 0 }, { plan: ['nuage'], type: 'large', avance: .2 }, { dit: 'b2', a: false, pause: .6 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { plan: ['lina', 'noe', 'nuage'], type: 'taille' }, { geste: 'lina', nom: 'Reflechir' }, { geste: 'noe', nom: 'Reflechir', retard: .3 }, { attend: 2 },
      ] },
    { // 4. La nuit tombe
      ...nuit, persos: { r1: objet('reverbere_s06', [-1.25, -.55]), r22: objet('reverbere_s06', [.15, -1], { i: 1 }), r333: objet('reverbere_s06', [1.5, -.55], { i: 2 }), lina: eleve('lina', [-.55, .25]), noe: eleve('noe', [.3, .15]), nuage: nuage([2.6, .1, .7]), riko: prof('riko', [-3, .1]) },
      script: [
        { gris: .35, d: .3 }, { regarde: 'lina', vers: 40 }, { regarde: 'noe', vers: -40 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { plan: ['lina', 'noe', 'r22'], type: 'taille', avance: .15 }, { attend: .9 }, { dit: 'o4', a: 'lina', geste: 'Timide', pause: .1 }, { dit: 'l4', a: 'noe', geste: 'Timide', pause: .4 },
        { va: 'nuage', a: [1.45, -.3, .95], d: 2 }, { plan: ['nuage', 'r333'], type: 'taille', suit: true }, { attend: 2.1 }, { regarde: 'nuage', vers: 'r333' }, { va: 'nuage', a: [1.28, -.3, 1.15], d: .8 }, { attend: .9 }, ...allume('r333'), { gris: .2, d: 1 }, { attend: 1 }, { regarde: 'nuage', vers: 0 }, { dit: 'b3', a: false, pause: .4 },
        { humeur: ['lina', 'noe'], est: 'joie' }, { regarde: 'lina', vers: 'nuage' }, { regarde: 'noe', vers: 'nuage' }, { plan: ['lina', 'noe', 'r333'], type: 'taille', angle: -8 }, { dit: 'l3', a: 'nuage', geste: 'Idee', pause: .3 },
        { va: 'nuage', a: [.2, -.55, 1.2], d: 1.5 }, { plan: ['r1', 'r22', 'r333', 'lina', 'noe'], type: 'taille', avance: .15 }, { attend: 1.6 }, ...allume('r22'), { gris: .1, d: .8 }, { attend: .5 }, { va: 'nuage', a: [-1.15, -.25, 1.2], d: 1.7 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { attend: 1.8 }, ...allume('r1'), { gris: 0, d: .8 }, { attend: .7 }, { geste: 'lina', nom: 'Applaudir' }, { dit: 'o5', a: false, geste: 'Applaudir', pause: .3 }, { dit: 'l5', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { // 5. Son premier salaire
      ...nuit, persos: { r1: objet('reverbere_s06', [-1.25, -.75], { humeur: 'allume' }), r2: objet('reverbere_s06', [1.35, -.75], { humeur: 'allume', i: 2 }), riko: prof('riko', [-1.6, .1], { ry: 40 }), nuage: nuage([.4, .1, .55], { ry: -30 }), lina: eleve('lina', [1.05, -.2], { ry: -30, ...joie }), noe: eleve('noe', [1.65, .05], { ry: -30, ...joie }), piece: { ...objet('coquillage_s06', [-.3, .42, .62], { i: 0, r: .08 }), taille: 0 }, arc: { ...objet('arc14', [.4, -.45, .35], { r: .8 }), taille: 0 } },
      script: [
        { va: 'riko', a: [-.5, .12], d: 1.7 }, { plan: ['riko', 'nuage'], type: 'taille', suit: true }, { attend: 1.7 }, { regarde: 'riko', vers: 'nuage' }, { taille: 'piece', a: 1, d: .3 }, { son: son('argent'), v: .6 }, { dit: 'r1', a: 'nuage', geste: 'S_Tend', pause: .3 }, { va: 'piece', a: [.4, .16, .4], d: 1 }, { attend: 1.1 }, { regarde: 'nuage', vers: 0 }, { plan: ['nuage', 'piece'], type: 'moyen', avance: .15 }, { attend: .9 },
        { taille: 'arc', a: 1, d: 1.4 }, { plan: ['nuage', 'piece'], type: 'large', avance: -.1 }, { son: son('etoile-3'), v: .4 }, { dit: 'b4', a: false, pause: .5 }, { plan: ['riko', 'nuage', 'lina', 'noe'], type: 'taille', avance: .12, tourne: 10 }, { geste: 'lina', nom: 'Hourra' }, { geste: 'noe', nom: 'Applaudir' }, { geste: 'riko', nom: 'Applaudir' }, { attend: 2.2 },
      ] },
    { // 6. Une fleur pour le mur
      ...ville, ton: 'soir', persos: { banque: banque([0, -1]), nuage: nuage([1.9, .1, .6], { ry: -40 }), fleur: objet('pot_s06', [1.75, .4, .5], { quoi: 'fleur' }) },
      script: [
        { va: 'nuage', a: [.5, -.2, .8], d: 2.6 }, { va: 'fleur', a: [.42, .06, .55], d: 2.6 }, { plan: ['banque', 'nuage', 'fleur'], type: 'taille', suit: true }, { dit: 'n7', a: false, pause: .1 }, { va: 'fleur', a: [-.32, -.55, 0], d: 1.2 }, { regarde: 'nuage', vers: 'banque' }, { plan: ['banque', 'fleur'], type: 'taille', avance: .2 }, { attend: 1.9 }, { humeur: 'banque', est: 'merci' }, { son: son('etoile-1'), v: .5 }, { attend: 1.7 }, { regarde: 'nuage', vers: 0 }, { plan: ['nuage', 'banque', 'fleur'], type: 'taille', angle: 8 }, ...salue([.5, -.2, .8], .2), { attend: 2 },
      ] },
    { // 7. Une lanterne de plus
      decor: decor('mer-nuit', .62), ton: 'nuit', persos: { quai: objet('quai_s06', [0, 0], { n: 14 }), tempete: objet('tempete_s05', [-.35, 0, .16], { tetu: false, borne: 60, humeur: 'triste', ry: 25 }), lampe: objet('reverbere_s06', [.6, -.15, .2]), nuage: nuage([2.3, .1, 1.2], { ry: -30 }) },
      script: [
        { plan: ['tempete', 'lampe'], type: 'large', avance: .15 }, { attend: 1 }, { va: 'nuage', a: [.98, 0, 1.45], d: 1.8 }, { attend: 1.9 }, ...allume('lampe'), { attend: .8 }, { humeur: 'tempete', est: 'surpris' }, { regarde: 'tempete', vers: 'nuage' }, { attend: .9 }, { va: 'nuage', a: [2.6, .1, 1.5], d: 2.2 }, { plan: ['tempete', 'lampe'], type: 'taille', angle: -6, avance: .15 }, { regarde: 'tempete', vers: 10, retard: 1.4 }, { humeur: 'tempete', est: 'content' }, { fx: 'lucioles' }, { attend: 1.6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 3 : les deux étiquettes', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
