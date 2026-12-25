// Saison 5, épisode 10 : La flaque qui a disparu à midi (leçon 226 : l'évaporation).
import { carte, decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const cour = { decor: decor('ecole-foret', .6) }, joie = { humeur: 'joie' }, F = [.35, .25]
const flaque = (o = {}) => objet('flaque_s05e10', F, { tetu: true, ...o }), canard = (p, o = {}) => carte('savoirnager', .72, p, { borne: 45, ...o }), soleil = (o = {}) => objet('soleil_s05e10', [.98, -.5, 1.02], { h: .62, tetu: false, borne: 30, ...o }), nuage = (p, o = {}) => objet('nuage_s05e10', p, { h: .62, tetu: true, ...o })
export default {
  titre: 'La flaque qui a disparu à midi', voix: REPLIQUES + '/s05e10', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Colvert: 'colvert', Soleil: 'soleil', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { // 1. Huit heures, midi
      ...cour, fondu: .6, debut: .8, persos: { flaque: flaque({ d: 3.4, craie: true }), colvert: canard([F[0], F[1], 0], { ry: -20 }), soleil: { ...soleil(), taille: 0 } },
      script: [
        { titre: 'La flaque qui a disparu à midi', petit: 'L\'école de Riko · Saison 5, épisode 10', d: 4 }, { plan: ['colvert', [F[0], F[1], .1]], type: 'taille', zoom: .8, avance: .15 }, { attend: 4 }, { taille: 'soleil', a: 1, d: 1, retard: 1.5 }, { humeur: 'flaque', est: 'seche', retard: 2.4 }, { plan: [[F[0] - .1, F[1], .25], 'soleil'], type: 'taille', zoom: .95 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['colvert', [F[0], F[1], .1]], type: 'taille', zoom: .85 }, { attend: .6 }, { regarde: 'colvert', vers: 60 }, { attend: .6 }, { regarde: 'colvert', vers: -60 }, { attend: .7 }, { regarde: 'colvert', vers: 0 }, { humeur: 'colvert', est: 'surpris' }, { plan: ['colvert'], type: 'moyen' }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { // 2. Les suspects
      ...cour, persos: { flaque: flaque({ vide: true, craie: true }), colvert: canard([F[0], F[1], 0], { humeur: 'fache' }), soleil: soleil(), lina: eleve('lina', [-.75, .05]), noe: eleve('noe', [-1.35, -.15]) },
      script: [
        { regarde: 'colvert', vers: 'lina' }, { regarde: ['lina', 'noe'], vers: 'colvert' }, { plan: ['lina', 'colvert'], type: 'taille' }, { attend: .5 }, { dit: 'c2', a: 'lina', pause: .2 }, { plan: ['lina'], type: 'taille', zoom: 1.1 }, { dit: 'l1', a: 'colvert', geste: 'Non', pause: .3 }, { plan: [[F[0] - .1, F[1], .25], 'soleil'], type: 'taille', zoom: .95 }, { regarde: 'colvert', vers: 'soleil' }, { dit: 'c3', a: 'soleil', pause: .3 }, { plan: ['soleil'], type: 'moyen', avance: .06 }, { regarde: 'soleil', vers: 0 }, { dit: 's1', a: false, pause: .3 }, { plan: [[F[0] - .1, F[1], .25], 'soleil'], type: 'taille' }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { // 3. La craie et l'air
      ...cour, persos: { flaque: flaque({ vide: true, craie: true }), colvert: canard([.95, -.25, 0]), soleil: soleil(), lina: eleve('lina', [-.95, -.3]), noe: eleve('noe', [-.4, -.1]) },
      script: [
        { regarde: 'noe', vers: 'colvert' }, { regarde: 'colvert', vers: 'noe' }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'colvert', [F[0], F[1], .05]], type: 'taille', zoom: .95 }, { attend: .3 }, { dit: 'o1', a: 'colvert', geste: 'MontrerEnBas', pause: .3 }, { regarde: ['noe', 'lina', 'colvert'], vers: 'flaque' }, { plan: [[F[0] - .3, F[1], .3], 'colvert'], type: 'taille', zoom: 1.1 }, { mot: 'évaporation', sur: 'flaque', d: 4.5, fond: '#d3f0ff' }, { fx: 'poussiere', sur: 'flaque', R: .5, h: 1.3, n: 40, d: 6, couleur: '#cfefff' }, { dit: 'n3', a: false, pause: .2 }, { plan: [[F[0] - .1, F[1], .25], 'soleil'], type: 'taille', zoom: .95 }, { son: effet('vent'), v: .2 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['lina', 'noe'], type: 'taille', angle: 6 }, { regarde: 'lina', vers: 'colvert' }, { dit: 'l2', a: 'colvert', geste: 'MontrerEnHaut', pause: .3 }, { plan: ['colvert'], type: 'moyen' }, { regarde: 'colvert', vers: 0 }, { humeur: 'colvert', est: 'surpris' }, { dit: 'c4', a: false, pause: .5 },
      ] },
    { // 4. Un nuage en forme de flaque
      ...cour, persos: { flaque: flaque({ vide: true, craie: true }), colvert: canard([.55, .1, 0]), lina: eleve('lina', [-.75, -.1]), noe: eleve('noe', [-1.3, -.3]), nuage: { ...nuage([.45, -.5, 1.15]), taille: 0 } },
      script: [
        { taille: 'nuage', a: 1, d: 2.2, retard: .5 }, { plan: ['lina', 'colvert', [.45, -.5, 1.4]], type: 'taille', zoom: .95 }, { regarde: ['lina', 'noe'], vers: 'colvert' }, { attend: 2 }, { dit: 'l3', a: 'colvert', geste: 'MontrerEnHaut', pause: .5 }, { regarde: ['lina', 'noe'], vers: 'colvert' }, { regarde: 'colvert', vers: 0 }, { plan: ['nuage'], type: 'moyen', zoom: .85, avance: .12 }, { son: son('etoile-2'), v: .4 }, { attend: 1.6 }, { plan: ['colvert'], type: 'moyen' }, { humeur: 'colvert', est: 'content' }, { dit: 'c5', a: false, pause: .3 }, { plan: ['colvert', 'nuage'], type: 'taille' }, { dit: 'o2', a: 'nuage', pause: .5 },
      ] },
    { // 5. Le soir, il plut
      ...cour, ton: 'soir', persos: { flaque: flaque({ vide: true, craie: true, d: 4.5 }), colvert: canard([F[0], F[1], 0], { ry: -10 }), nuage: nuage([F[0], F[1] - .15, 1.1], { haut: 1.75 }), lina: eleve('lina', [-.75, -.15], joie), noe: eleve('noe', [-1.3, -.3], joie) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'colvert' }, { regarde: 'colvert', vers: 15 }, { plan: ['lina', 'colvert', 'nuage'], type: 'taille', zoom: .95 }, { attend: .5 }, { humeur: 'nuage', est: 'pleut' }, { son: effet('pluie'), v: .3 }, { humeur: 'flaque', est: 'remplit', retard: 1 }, { dit: 'n5', a: false, pause: .5 }, { plan: ['colvert', [F[0], F[1], .1]], type: 'taille', zoom: .85, avance: .1 }, { attend: 1.4 }, { regarde: 'colvert', vers: 0 }, { humeur: 'colvert', est: 'content' }, { dit: 'c6', a: false, pause: .7 }, { plan: ['lina', 'noe', 'colvert'], type: 'taille' }, { dit: 'o3', a: 'lina', geste: 'Rire', pause: .3 }, { fx: 'lucioles', sur: 'colvert', R: 1.6, h: 1.6, n: 30 }, { dit: 'sol', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 11 : le thermomètre qui avait chaud', d: 3.2 }, { attend: 3.1 },
      ] },
  ],
}
