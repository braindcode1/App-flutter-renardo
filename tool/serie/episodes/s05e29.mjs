// Saison 5, épisode 29 : La mer à deux étages (leçon 520 : l'huile ne se mélange pas à l'eau et flotte au-dessus).
import { bete, decor, eleve, objet, prof, effet, musique, REPLIQUES } from '../commun.mjs'
const plouf_ = new URL('../plouf.mp3', import.meta.url).pathname, plage = { decor: decor('mer', .62) }, mer = () => objet('mer_s05', [0, .35]), nappe = (o = {}) => objet('nappe_s05e29', [0, .4, .61], { tetu: true, ...o }), mado = (p, o = {}) => bete('mouette', .5, p, { borne: 50, ...o }), tempete = (p, o = {}) => objet('tempete_s05', p, { h: 1.2, tetu: false, borne: 50, ...o }), pieu = p => objet('pieu_s05e29', p, { h: .99, tetu: true }), huile = (p, o = {}) => objet('frere_s05e06', p, { c: 'huile', h: .8, borne: 50, tetu: false, ...o })
export default {
  titre: 'La mer à deux étages', voix: REPLIQUES + '/s05e29', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Mado: 'mado', 'Dame Tempête': 'tempete', Huile: 'huile', Riko: 'riko', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Mado glisse
      ...plage, fondu: .6, debut: .8, persos: { mer: mer(), nappe: nappe({ etat: 'etalee' }), mado: mado([-2.4, .4, 1.5]) },
      script: [
        { titre: 'La mer à deux étages', petit: 'L\'école de Riko · Saison 5, épisode 29', d: 4 }, { plan: [[-.75, .4, 1.4], [.75, .4, 1.4]], type: 'taille', zoom: 1, avance: .1 }, { attend: 3.8 }, { dit: 'n1', a: false, pause: .2 }, { va: 'mado', a: [-.6, .4, .72], d: 1 }, { attend: 1 }, { va: 'mado', a: [3, .4, .72], d: 1.7 }, { dit: 'n2', a: false, pause: .3 }, { va: 'mado', a: [0, .4, 1], d: 1.1 }, { attend: 1.1 }, { regarde: 'mado', vers: 0 }, { plan: ['mado'], type: 'taille', zoom: 1.25 }, { dit: 'm1', a: false, geste: 'Non', pause: .4 },
      ] },
    { // 2. Souffler, mauvaise idée
      ...plage, persos: { mer: mer(), nappe: nappe({ d: 2.4 }), tempete: tempete([2.4, -.25, .55]), pieu: pieu([-.85, -.42]), mado: mado([-.85, -.42, .99]) },
      script: [
        { plan: [[-.85, .35, 1.7], [.85, .35, 1.7]], type: 'taille', zoom: 1 }, { va: 'tempete', a: [.55, -.25, .55], d: 1.3 }, { attend: 1.2 }, { regarde: 'tempete', vers: 0 }, { regarde: 'mado', vers: 'tempete' }, { dit: 't1', a: false, pause: .2 }, { son: effet('vent'), v: .4 }, { humeur: 'tempete', est: 'fache' }, { humeur: 'nappe', est: 'etalee', retard: .6 }, { fx: 'brume', sur: 'nappe', R: 1.4, h: .8, n: 30, d: 3 }, { humeur: 'mado', est: 'surpris' }, { attend: 1.4 }, { dit: 'n3', a: false, pause: .5 }, { humeur: 'tempete', est: 'surpris' }, { plan: ['tempete'], type: 'taille', zoom: 1 }, { dit: 't2', a: false, pause: .5 },
      ] },
    { // 3. La cousine de Huile
      ...plage, persos: { huile: huile([2.6, .2]), riko: prof('riko', [-.95, 0]), lina: eleve('lina', [-.1, 0]) },
      script: [
        { va: 'huile', a: [.8, .2], d: 1.4 }, { attend: 1.2 }, { regarde: ['riko', 'lina'], vers: 'huile' }, { plan: ['riko', 'lina', 'huile'], type: 'taille', zoom: .95 }, { regarde: 'huile', vers: 0 }, { dit: 'h1', a: false, pause: .2 }, { dit: 'c1', a: false, pause: .2 }, { humeur: 'huile', est: 'joie' }, { regarde: ['riko', 'lina'], vers: 0 }, { dit: 'l1', a: false, geste: 'Idee', pause: .1 }, { plan: ['riko'], type: 'taille', zoom: 1.15 }, { dit: 'i1', a: false, geste: 'Parle_Explique', pause: .4 },
      ] },
    { // 4. Le collier de bouées
      ...plage, persos: { mer: mer(), nappe: nappe({ d: 2 }), noe: eleve('noe', [-.95, -.4, .3]), tempete: tempete([.7, -.3, .55]), pieu: pieu([-.18, -.42]), mado: mado([-.18, -.42, .99]) },
      script: [
        { humeur: 'nappe', est: 'petite' }, { humeur: 'nappe', est: 'etalee' }, { plan: [[-.9, .35, 1.7], [.9, .35, 1.7]], type: 'taille', zoom: 1 }, { regarde: ['noe', 'tempete', 'mado'], vers: 0 }, { dit: 'o1', a: false, geste: 'PouceLeve', pause: .1 }, { humeur: 'nappe', est: 'collier', retard: 1 }, { dit: 'n4', a: false, pause: .2 }, { humeur: 'tempete', est: 'content' }, { dit: 't3', a: false, pause: .2 }, { regarde: 'mado', vers: 'tempete' }, { dit: 'm2', a: 'tempete', geste: 'Non', pause: .3 }, { humeur: 'tempete', est: 'surpris' }, { humeur: 'nappe', est: 'serree', retard: 4.6 }, { dit: 'n5', a: false, pause: .5 },
      ] },
    { // 5. On rentre à la maison
      ...plage, persos: { mer: mer(), nappe: nappe({ etat: 'serree', d: 4 }), barque: objet('barque_s05', [-2.6, -.12, .5], { tetu: false, borne: 50 }), huile: huile([-2.6, -.06, .68], { h: .72 }), pieu: pieu([.85, -.42]), mado: mado([.85, -.42, .99]) },
      script: [
        { plan: [[-.85, .35, 1.6], [.85, .35, 1.6]], type: 'taille', zoom: 1 }, { va: 'barque', a: [-.62, -.12, .5], d: 1.6 }, { va: 'huile', a: [-.62, -.06, .68], d: 1.6 }, { attend: 1.6 }, { regarde: ['barque', 'huile'], vers: 0 }, { dit: 'h2', a: false, pause: .3 }, { humeur: 'nappe', est: 'vide' }, { humeur: 'huile', est: 'joie' }, { dit: 'n6', a: false, pause: .8 }, { va: 'mado', a: [.55, .4, .52], d: .8 }, { son: plouf_, v: .5, retard: .6 }, { attend: 1 }, { regarde: 'mado', vers: 0 }, { plan: ['mado'], type: 'taille', zoom: 1.25 }, { dit: 'm3', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { // 6. C'est le vent
      ...plage, persos: { bouees: objet('bouees_s05e29', [-.15, -.15], { h: .8, tetu: true }), lina: eleve('lina', [-2.9, .4]), noe: eleve('noe', [-2.4, .55]), tempete: tempete([2.6, .4]) },
      script: [
        { plan: ['bouees'], type: 'taille', zoom: 1.02, avance: .1 }, { dit: 'n7', a: false, pause: .2 }, { plan: [[-1, .4], [1, .4]], type: 'taille', zoom: .95 }, { va: 'lina', a: [-1, .4], d: 1.3 }, { va: 'noe', a: [-.35, .55], d: 1.3 }, { va: 'tempete', a: [.8, .4], d: 1.3 }, { attend: 1.3 }, { regarde: ['lina', 'noe'], vers: 'tempete' }, { regarde: 'tempete', vers: 0 }, { humeur: 'tempete', est: 'surpris' }, { attend: .8 }, { dit: 't4', a: false, pause: .5 }, { dit: 'n8', a: false, pause: .2 }, { humeur: 'tempete', est: 'content' }, { dit: 'l2', a: 'tempete', geste: 'Coeur', pause: .1 }, { fx: 'coeur', sur: 'tempete', R: .5, h: 1, n: 8, d: 3 }, { dit: 'o2', a: false, geste: 'Rire', pause: .3 }, { titre: 'À dimanche !', petit: 'Épisode 30 : l\'île que l\'on tria', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
