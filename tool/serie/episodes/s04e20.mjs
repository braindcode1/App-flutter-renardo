// Saison 4, épisode 20 : Vingt-quatre images par seconde (leçon 275 : un film est une suite d'images fixes qui défilent très vite ; les frères Lumière, 1895).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const place_ = { ton: 'nuit', decor: decor('scene-fete', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e20', place, o), ...t != null ? { taille: t } : {} }), toile = (x, humeur) => O('toile', [x, -.8], { humeur }), braise = (place, o = {}) => objet('grogne_s04e13', place, { tetu: false, borne: 45, ...o }), vue = (x, z = .92, avance = 0) => ({ plan: [[x - .85, -.75, 1.95], [x + .85, -.75, 1.95]], type: 'moyen', zoom: z, avance, dy: .1 })
export default {
  titre: 'Vingt-quatre images par seconde', voix: REPLIQUES + '/s04e20', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Capitaine Radis': 'toile', 'Grogne-Braise': 'braise', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...place_, fondu: .6, debut: .8, persos: { toile: toile(0, 'film') }, // 1. Un mensonge très gentil
      script: [
        { titre: 'Vingt-quatre images par seconde', petit: 'L\'école de Riko · Saison 4 · Épisode 20', d: 4 }, { ...vue(0, 1.05, .2) }, { son: effet('velo'), v: .25 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .5 }, { humeur: 'toile', est: 'bloque' }, { son: son('tampon'), v: .7 }, { tremble: .02, d: .4 }, { attend: .6 }, { dit: 'n2', a: false, pause: .2 }, { ...vue(0, .72) }, { dit: 'r1', a: false, pause: .4 },
      ] },
    { ...place_, persos: { proj: O('projecteur', [.95, -.15]), noe: eleve('noe', [-.05, .2]), lina: eleve('lina', [-.75, .05]), pel: O('pellicule', [-.2, .55], {}, 0) }, // 2. Des images arrêtées
      script: [
        { regarde: 'noe', vers: 'proj' }, { regarde: 'lina', vers: 'proj' }, { plan: ['lina', 'noe', 'proj'], type: 'taille' }, { attend: 1 }, { mot: 'En panne ?', sur: 'noe', d: 1.4 }, { attend: 1.3 }, { taille: 'pel', a: .8, d: .4 }, { son: son('papier'), v: .6 }, { plan: ['pel'], type: 'moyen', dy: .15, avance: .1 }, { attend: 1.4 }, { dit: 'l1', a: false, pause: .2 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...place_, persos: { toile: toile(-.35, 'bloque'), proj: O('projecteur', [1.15, .1]), noe: eleve('noe', [.7, .5]) }, // 3. C'est long !
      script: [
        { regarde: 'noe', vers: 'proj' }, { geste: 'noe', nom: 'S_Parle2', d: 9 }, { plan: ['toile', 'noe', 'proj'], type: 'moyen' }, { attend: .4 }, { humeur: 'proj', est: 'lent' }, { humeur: 'toile', est: 'lent' }, ...[0, 1.1, 2.2, 3.3, 4.4].map(retard => ({ son: son('carte'), v: .4, retard })), { attend: .8 }, { dit: 'o1', a: false, pause: .4 }, { ...vue(-.35, .85, .1) }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...place_, persos: { braise: braise([1.1, -.2], { humeur: 'triste' }), lina: eleve('lina', [-.55, .1]), noe: eleve('noe', [-1.2, -.05]) }, // 4. C'est moi
      script: [
        { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { regarde: 'braise', vers: -20 }, { plan: ['noe', 'lina', 'braise'], type: 'taille' }, { mot: 'Snif.', sur: 'braise', d: 1.4 }, { attend: 1.2 }, { regarde: 'lina', vers: 'braise' }, { regarde: 'noe', vers: 'braise' }, { va: 'braise', a: [.35, 0], d: 1.2 }, { attend: 1.2 }, { regarde: 'braise', vers: -8 }, { plan: ['braise'], type: 'moyen', avance: .12 }, { dit: 'g1', a: false, pause: .5 }, { regarde: 'braise', vers: 'lina' }, { plan: ['lina', 'braise'], type: 'taille' }, { dit: 'l2', a: 'braise', geste: 'S_Tend', pause: .3 }, { humeur: 'braise', est: 'joie' }, { attend: .8 },
      ] },
    { ...place_, persos: { proj: O('projecteur', [.75, -.1]), braise: braise([-.05, .15], { humeur: 'joie' }), noe: eleve('noe', [-.85, .05], joie), lina: eleve('lina', [-1.45, -.1], joie) }, // 5. Plus vite !
      script: [
        { regarde: 'braise', vers: 'proj' }, { regarde: 'noe', vers: 'proj' }, { regarde: 'lina', vers: 'proj' }, { plan: ['noe', 'braise', 'proj'], type: 'taille' }, { attend: .5 }, { humeur: 'proj', est: 'marche' }, { son: effet('velo'), v: .5 }, { fx: 'poussiere', sur: 'proj', R: .7, h: 1.2, n: 30, d: 4 }, { mot: '24 !', sur: 'proj', d: 2, fond: '#ffe07a', retard: .6 }, { attend: 1.2 }, { dit: 'o2', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { ...place_, persos: { toile: toile(0, 'vite') }, // 6. Le pied se pose
      script: [
        { ...vue(0, .95, .12) }, { son: effet('velo'), v: .25 }, { attend: 2 }, { humeur: 'toile', est: 'fin' }, { son: son('tampon'), v: .5 }, { son: son('etoile-3'), v: .5 }, { ...vue(0, .75) }, { dit: 'r2', a: false, pause: .5 }, { son: effet('applaudissements'), v: .35 }, { ...vue(0, .95) }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...place_, persos: { toile: toile(.2, 'fin'), braise: braise([.25, .4], { humeur: 'triste' }), noe: eleve('noe', [-.5, .3], joie), lina: eleve('lina', [1.05, .3], joie) }, // 7. De la fumée dans l'œil
      script: [
        { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { regarde: 'braise', vers: 0 }, { plan: ['noe', 'braise', 'lina'], type: 'taille', avance: .1 }, { dit: 'n6', a: false, pause: .3 }, { regarde: 'noe', vers: 'braise' }, { regarde: 'lina', vers: 'braise' }, { plan: ['braise'], type: 'moyen', avance: .12 }, { dit: 'g2', a: false, pause: .4 }, { humeur: 'braise', est: 'joie' }, { fx: 'coeur', sur: 'braise', y: .7, d: 1.6 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'toile', y: 1.2, R: 4, o: .35 }, { regarde: 'noe', vers: 5 }, { regarde: 'lina', vers: -5 }, { plan: ['noe', 'braise', 'lina', 'toile'], type: 'moyen', avance: -.08 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Applaudir' }, { geste: 'lina', nom: 'Applaudir' }, { titre: 'À dimanche !', petit: 'Épisode 21 : le caillou vedette', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
