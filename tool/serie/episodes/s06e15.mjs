// Saison 6, épisode 15 : Le chantier de la capitaine (leçon 241 : filles et garçons, mêmes droits).
import { decor, eleve, bete, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, Q = .225, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const cap = (p, o = {}) => ({ capi: bete('pelican', 1, p, { tetu: false, borne: 60, ...o }), casq: objet('marin_s06', [0, 0], { sur: 'capi', haut: .96 }) }), nuage = (p, o = {}) => ({ ...chose('vilain-nuage', .5, p), borne: 70, tetu: false, flotte: .05, ...o })
const port = (o = {}, x = .15) => ({ quai: objet('quai_s06', [0, 0], { n: 24 }), bateau: objet('voilier_s06', [x, -1.05, -.05], o) }), papier = (p, t = 'pour les|garçons', c = '#fff27a', o = {}) => objet('papier_s06', p, { t, c, r: .08, ...o })
export default {
  titre: 'Le chantier de la capitaine', voix: REPLIQUES + '/s06e15', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Capitaine: 'capi', 'La Brume': 'nuage', 'Solène': 'solene' },
  scenes: [
    { // 1. L'affiche
      ...mer, fondu: .6, debut: .8, persos: { ...port({ humeur: 'trou' }, -.2), offre: objet('offre_s06', [.85, -.2, Q]), ...cap([-.35, .05, Q]), lina: eleve('lina', [2.9, .2, Q]), noe: eleve('noe', [3.4, .1, Q]) },
      script: [
        { titre: 'Le chantier de la capitaine', petit: 'L\'école de Riko · Saison 6, épisode 15', d: 4 }, { son: local('eau'), v: .15 }, { plan: [[-1.2, -.6, 1.6], [1.2, -.2, 1.2]], type: 'large', zoom: 1, avance: .15 }, { attend: 3.8 }, { plan: ['offre'], type: 'large', zoom: .85 }, { dit: 'n1', a: false, pause: .2 }, { va: 'lina', a: [.5, .25, Q], d: 2 }, { va: 'noe', a: [1.05, .2, Q], d: 2 }, { plan: [[-.8, 0, 1.3], [1.2, .2, 1.3]], type: 'large', zoom: .92 }, { attend: 2.1 }, { regarde: ['lina', 'noe'], vers: 'capi' }, { regarde: 'capi', vers: 'lina' }, { dit: 'c1', a: 'lina', pause: .2 }, { geste: 'lina', nom: 'Hourra' }, { geste: 'noe', nom: 'Hourra' }, { attend: .9 },
      ] },
    { // 2. Les petits papiers
      ...mer, persos: { ...port({ humeur: 'nue' }, .3), moteur: objet('moteur_s06', [-.62, -.05, Q]), voile: objet('voile_s06', [.42, -.2, Q], { humeur: 'trou', pied: true, h: 1.25, l: .8 }), pap1: papier([-.62, .16, .72]), pap2: papier([.78, -.1, .62], 'pour les|filles', '#ffc2dc', { r: -.06 }), lina: eleve('lina', [-3, .3, Q]), noe: eleve('noe', [3, .3, Q]) },
      script: [
        { plan: ['moteur', 'voile'], type: 'large', zoom: .95, avance: .12 }, { attend: .5 }, { dit: 'n2', a: false, pause: .2 }, { va: 'lina', a: [-1.15, .2, Q], d: 1.8 }, { va: 'noe', a: [1.4, .2, Q], d: 1.8 }, { plan: ['pap1'], type: 'large', zoom: 1.9 }, { attend: 1.4 }, { plan: ['pap2'], type: 'large', zoom: 1.9 }, { attend: 1.4 }, { regarde: 'lina', vers: 'moteur' }, { regarde: 'noe', vers: 'voile' }, { humeur: ['lina', 'noe'], est: 'triste' }, { plan: ['lina', 'moteur'], type: 'taille' }, { dit: 'l1', a: false, pause: .1 }, { plan: ['voile', 'noe'], type: 'large', zoom: .85 }, { dit: 'o1', a: false, pause: .3 },
      ] },
    { // 3. Même sur la capitaine
      ...mer, persos: { ...port({ humeur: 'trou' }, -.3), ...cap([0, .1, Q]), pap: papier([.02, .52, .68]), nuage: nuage([2.6, .1, 1.15]) },
      script: [
        { regarde: 'capi', vers: 0 }, { plan: ['capi'], type: 'taille', avance: .1 }, { dit: 'n3', a: false, pause: .4 }, { son: local('question'), v: .4 }, { dit: 'c2', a: false, pause: .3 }, { va: 'nuage', a: [.8, .15, 1.1], d: 1.4 }, { plan: [[-.3, .1, 1.3], [.8, .1, 1.3]], type: 'large', zoom: .95 }, { attend: 1.5 }, { regarde: 'capi', vers: 'nuage' }, { regarde: 'nuage', vers: 'capi' }, { dit: 'b1', a: 'capi', pause: .3 }, { dit: 'c3', a: 'nuage', pause: .3 }, { son: son('papier'), v: .6 }, { humeur: 'pap', est: 'decolle' }, { attend: 1 },
      ] },
    { // 4. On décolle tout
      ...mer, persos: { ...port({ humeur: 'nue' }, .3), moteur: objet('moteur_s06', [-.62, -.05, Q]), voile: objet('voile_s06', [.42, -.2, Q], { humeur: 'trou', pied: true, h: 1.25, l: .8 }), pap1: papier([-.62, .16, .72]), pap2: papier([.78, -.1, .62], 'pour les|filles', '#ffc2dc', { r: -.06 }), lina: eleve('lina', [-1.15, .2, Q]), noe: eleve('noe', [1.4, .2, Q]) },
      script: [
        { plan: [[-1.1, .1, 1.3], [1.3, .1, 1.3]], type: 'large', zoom: .98 }, { regarde: 'lina', vers: 'moteur' }, { regarde: 'noe', vers: 'voile' }, { geste: 'lina', nom: 'S_Tend' }, { attend: .5 }, { son: son('papier'), v: .6 }, { humeur: 'pap1', est: 'decolle' }, { geste: 'noe', nom: 'S_Tend' }, { attend: .5 }, { son: son('papier'), v: .6 }, { humeur: 'pap2', est: 'decolle' }, { dit: 'n4', a: false, pause: .2 }, { humeur: ['lina', 'noe'], est: 'joie' }, { son: son('construit'), v: .5 }, { plan: ['lina', 'moteur'], type: 'taille', avance: .08 }, { dit: 'n5', a: false, geste: 0, pause: 0 }, { fx: 'poussiere', sur: 'moteur' }, { humeur: 'moteur', est: 'marche' }, { son: effet('velo'), v: .3 }, { attend: .5 }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'Hourra', pause: .2 }, { humeur: 'voile', est: 'coeur' }, { plan: ['voile', 'noe'], type: 'large', zoom: .85 }, { son: son('etoile-2'), v: .4 }, { attend: .5 }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Fier', pause: .3 },
      ] },
    { // 5. Un métier pour un nuage
      ...mer, persos: { ...port({ humeur: 'coeur' }, .1), ...cap([-.55, .1, Q]), nuage: nuage([.6, .1, 1.05], { humeur: 'triste' }) },
      script: [
        { regarde: 'nuage', vers: 'capi' }, { regarde: 'capi', vers: 'nuage' }, { plan: ['capi', 'nuage'], type: 'large', zoom: .9, avance: .08 }, { attend: .4 }, { dit: 'b2', a: 'capi', pause: .5 }, { plan: ['capi'], type: 'taille' }, { dit: 'c4', a: 'nuage', pause: .2 }, { plan: ['nuage'], type: 'taille' }, { fx: 'halo', sur: 'nuage' }, { son: son('etoile-3'), v: .4 }, { attend: 1.1 },
      ] },
    { // 6. En mer
      ...mer, persos: { fleuve: objet('fleuve_s06', [0, 1.3], { p: 6, l: 14 }), bateau: objet('voilier_s06', [0, -.4, .02], { humeur: 'coeur', vogue: true }), ...cap([-.95, -.4, .1], { ry: 40 }), lina: eleve('lina', [-.45, -.42, .1], { ...joie, borne: 55 }), noe: eleve('noe', [.75, -.42, .1], { ...joie, borne: 55 }), nuage: nuage([-1.35, -.55, 1.75], { ry: 60 }) },
      script: [
        { son: effet('vent'), v: .35 }, { son: local('eau'), v: .25 }, { plan: [[-1.3, -.4, 2], [1.3, -.4, 1.5]], type: 'large', zoom: 1.02, avance: .1 }, { attend: 1 }, { geste: 'noe', nom: 'Saluer' }, { dit: 'n6', a: false, pause: .4 }, { plan: ['capi', 'lina', 'noe'], type: 'large', zoom: .95 }, { geste: 'lina', nom: 'SuperHeros' }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 16 : le pont de cordes', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
