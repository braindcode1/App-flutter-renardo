// Saison 1, épisode 23 : Le bras de fer du Roi Caillasse (leçon 495 : le biceps et le triceps).
import { decor, eleve, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const grotte = { decor: decor('grotte', .6) }, joie = { humeur: 'joie' }
const roi = (p, o = {}) => ({ ...chose('vilain-caillou', .95, p), borne: 42, dodo: 1.07, tetu: false, ...o }), couronne = () => objet('couronne16', [0, 0], { sur: 'roi', haut: .9, h: .24 }), bras = (p, o = {}) => objet('bras23', p, { h: .92, borne: 40, ...o })
const b = (e, retard) => ({ humeur: 'bras', est: e, retard })
export default {
  titre: 'Le bras de fer du Roi Caillasse', voix: REPLIQUES + '/s01e23', musique: musique('roi'), volume: .3,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...grotte, fondu: .6, debut: .8, persos: { roi: roi([-.5, -.25]), couronne: couronne(), bras: bras([.3, .1]), lina: eleve('lina', [2.6, .2]), noe: eleve('noe', [3.1, -.1]) }, // 1. Mille victoires
      script: [
        { titre: 'Le bras de fer du Roi Caillasse', petit: 'L\'école de Riko · Épisode 23', d: 3.8 }, { plan: ['roi', 'bras'], type: 'moyen', avance: .15 }, { attend: 3.8 }, { plan: ['roi', 'bras'], type: 'taille' }, { mot: '1 000 victoires', sur: 'roi', d: 2.2, fond: '#ffe07a', retard: .4 }, { dit: 'n1', a: false, pause: .3 }, { va: 'lina', a: [1.0, .05], d: 1.4 }, { va: 'noe', a: [1.45, -.25], d: 1.5 }, { plan: ['roi', 'bras', 'lina'], type: 'taille', suit: true }, { attend: 1.3 }, { regarde: 'lina', vers: 'roi' }, { regarde: 'noe', vers: 'roi' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { son: son('tampon'), v: .6 }, { tremble: .03, d: .5 }, { plan: ['roi'], type: 'taille', angle: -5 }, { dit: 'k1', a: 'lina', pause: .4 },
      ] },
    { ...grotte, persos: { roi: roi([-.75, -.3]), couronne: couronne(), bras: bras([-.05, .1]), noe: eleve('noe', [.62, .1], { ry: -60 }), lina: eleve('lina', [1.15, -.3]) }, // 2. Rien ne bouge
      script: [
        b('biceps'), { regarde: 'noe', vers: 'bras' }, { regarde: 'lina', vers: 'noe' }, { humeur: 'noe', est: 'effort' }, { plan: ['roi', 'bras', 'noe'], type: 'taille' }, { geste: 'noe', nom: 'S_Tend', d: 5 }, { tremble: .012, d: 3 }, { dit: 'o1', a: 'bras', pause: .3 }, { va: 'noe', a: [.62, .1, .5], d: .15 }, { va: 'noe', a: [1.0, .3, 0], d: .35, retard: .15 }, { son: son('tampon'), v: .7, retard: .4 }, { geste: 'noe', nom: 'Trebuche' }, { attend: 1.1 }, { plan: ['roi'], type: 'taille' }, { dit: 'k2', a: false, pause: .3 }, { regarde: 'noe', vers: 'lina' }, { humeur: 'noe', est: 'triste' }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'o2', a: 'lina', geste: 'S_Parle1', pause: .4 },
      ] },
    { ...grotte, persos: { bras: bras([0, .1]), lina: eleve('lina', [-.85, -.1]), noe: eleve('noe', [.95, -.1]) }, // 3. Il en faut deux
      script: [
        { regarde: 'lina', vers: 'bras' }, { regarde: 'noe', vers: 'bras' }, { geste: 'lina', nom: 'Reflechir', d: 3 }, { plan: ['lina', 'bras', 'noe'], type: 'taille', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['bras'], type: 'taille' }, b('biceps'), { mot: 'Biceps', sur: 'bras', d: 2.2, fond: '#ffd0c8', retard: .3 }, { dit: 'n3', a: false, pause: .3 }, b('triceps'), { mot: 'Triceps', sur: 'bras', d: 2.5, fond: '#ffe0b8', retard: .3 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['lina', 'bras', 'noe'], type: 'taille' }, { geste: 'noe', nom: 'Fort', d: 3 }, { regarde: 'noe', vers: 0 }, b('repos'), { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...grotte, persos: { roi: roi([-.7, -.3]), couronne: couronne(), bras: bras([0, .1]), lina: eleve('lina', [.95, 0], { ry: -40 }) }, // 4. Et si tu le tendais ?
      script: [
        { regarde: 'lina', vers: 'roi' }, { plan: ['roi', 'bras', 'lina'], type: 'taille' }, { dit: 'l1', a: 'roi', geste: 'S_Parle2', pause: .3 }, { plan: ['roi'], type: 'taille', angle: -4 }, { regarde: 'roi', vers: 0 }, { dit: 'k3', a: false, pause: .4 }, { plan: ['lina'], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'l3', a: false, geste: 'S_Parle3', pause: .2 }, { regarde: 'lina', vers: 'roi' }, { plan: ['roi', 'bras', 'lina'], type: 'taille' }, b('triceps'), b('tend', .2), { son: effet('porte'), v: .3 }, { tremble: .01, d: 1.6 }, { fx: 'poussiere', sur: 'bras', R: .8, h: .8, n: 70, d: 2.4, couleur: '#d8cfc2' }, { mot: 'Triceps', sur: 'bras', d: 2, fond: '#ffe0b8', retard: .6 }, { dit: 'k4', a: false, pause: .6 },
      ] },
    { ...grotte, persos: { roi: roi([-.7, -.3]), couronne: couronne(), bras: bras([-.1, .1], { humeur: 'tend' }), lina: eleve('lina', [.78, .1], { ry: -50, ...joie }), noe: eleve('noe', [1.3, -.25], joie) }, // 5. Une main
      script: [
        b('tend'), { plan: ['roi', 'bras', 'lina'], type: 'taille' }, { attend: 1.2 }, { regarde: 'lina', vers: 'bras' }, { geste: 'lina', nom: 'S_Tend', d: 6 }, { attend: .5 }, b('serre'), { son: son('etoile-2'), v: .5 }, { fx: 'coeur', sur: 'bras', d: 2.6, R: .7 }, { dit: 'l2', a: 'roi', pause: .4 }, { plan: ['roi'], type: 'taille' }, { fx: 'halo', sur: 'roi', y: .5, R: 2.4, d: 3, o: .4 }, { dit: 'k5', a: 'lina', pause: .5 }, { plan: ['roi', 'bras', 'lina', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { ...grotte, persos: { roi: roi([0, -.1]), couronne: couronne(), lina: eleve('lina', [-.85, .05], joie), noe: eleve('noe', [.85, .05], joie), bras: bras([.42, -.45], { humeur: 'tend' }) }, // 6. Devinez laquelle
      script: [
        b('tend'), { plan: ['lina', 'roi', 'noe'], type: 'taille', avance: .1 }, { regarde: 'roi', vers: 0 }, { geste: 'lina', nom: 'Rire' }, { dit: 'n6', a: false, pause: .5 }, { fx: 'halo', sur: 'roi', y: 1.3, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, b('serre'), { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 24 : le royaume sous nos pieds', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
