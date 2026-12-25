// Saison 3, épisode 13 : Le pont de cuivre (leçon 285 : conducteurs et isolants).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const grotte = { decor: decor('grotte', .58) }, joie = { humeur: 'joie' }, Y = .36
const O = (n, place, o = {}) => objet(n + '_s03e13', place, o), eti = (p, o = {}) => objet('etincelle_s03e11', p, { tetu: false, borne: 45, ...o }), rav = () => ({ rav: O('ravin', [0, 0]) }), VUE = [[-1.9, 0, 1.3], [1.9, 0, 1.3]]
export default {
  titre: 'Le pont de cuivre', voix: REPLIQUES + '/s03e13', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Étincelle': 'eti', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...grotte, fondu: .6, debut: .8, persos: { ...rav(), coffre: O('coffre', [1.75, 0, Y]), eti: eti([-1.35, .5, Y]), lina: eleve('lina', [-3.4, .1, Y]), noe: eleve('noe', [-4, -.1, Y]) }, // 1. Un trésor, un trou, une étincelle
      script: [
        { titre: 'Le pont de cuivre', petit: 'L\'école de Riko · Saison 3 · Épisode 13', d: 4 }, { plan: ['coffre'], type: 'large', avance: .15 }, { fx: 'halo', sur: 'coffre', y: .3, R: 2 }, { attend: 3.4 }, { plan: VUE, type: 'taille', haut: .1 }, { regarde: 'eti', vers: 'coffre' }, { dit: 'n1', a: false, pause: .2 }, { va: 'lina', a: [-1.95, .1, Y], d: 1.8 }, { va: 'noe', a: [-2.5, -.1, Y], d: 1.8 }, { regarde: 'eti', vers: 0 }, { plan: ['eti'], type: 'moyen' }, { dit: 'e1', a: false, pause: .4 }, { humeur: 'noe', est: 'joie' }, { plan: ['noe', 'lina', 'eti'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { ...grotte, persos: { ...rav(), eti: eti([-1.45, -.72, Y]), lina: eleve('lina', [-2.1, .1, Y]), noe: eleve('noe', [-2.7, -.1, Y]) }, // 2. Polie, mais bloquée
      script: [
        { plan: VUE, type: 'taille', haut: .16 }, { va: 'eti', a: [-1.12, -.72, Y], d: .7, retard: .5 }, { va: 'eti', a: [-1.4, -.72, Y], d: .5, retard: 1.6 }, { son: son('tampon'), v: .4, retard: 1.2 }, { va: 'eti', a: [-1.4, 0, Y], d: .9, retard: 2.4 }, { va: 'eti', a: [-1.12, 0, Y], d: .6, retard: 3.4 }, { va: 'eti', a: [-1.4, 0, Y], d: .5, retard: 4.4 }, { son: son('tampon'), v: .4, retard: 4 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'eti', vers: 0 }, { plan: ['eti'], type: 'moyen', suit: true }, { dit: 'e2', a: false, pause: .4 }, { regarde: 'lina', vers: 'eti' }, { plan: ['noe', 'lina', 'eti'], type: 'taille' }, { geste: 'lina', nom: 'Reflechir' }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...grotte, persos: { fil: objet('fil_s03e14', [.45, .3, .35], { repare: -1 }), t: objet('souche5', [.45, .3], { h: .36 }), lina: eleve('lina', [-.45, .1]), noe: eleve('noe', [1.35, .05]) }, // 3. Le manteau des fils
      script: [
        { panneau: ['Bois', 'Plastique', 'Cuivre'] }, { coche: 0, ok: false, retard: .8 }, { coche: 1, ok: false, retard: 1.6 }, { coche: 2, ok: true, retard: 2.4 }, { son: son('etoile-3'), v: .4, retard: 2.4 }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'fil', 't', 'noe'], type: 'taille', dy: -.12 }, { dit: 'n3', a: false, pause: .4 }, { finPanneau: true }, { plan: ['lina', 'fil', 't'], type: 'taille' }, { dit: 'l1', a: false, geste: 'PresenterADroite', pause: .5 }, { regarde: 'noe', vers: 'fil' }, { plan: ['fil', 'noe', 't'], type: 'taille' }, { mot: 'Un manteau !', sur: 't', d: 1.8, fond: '#cfefff' }, { attend: 1.9 },
      ] },
    { ...grotte, persos: { ...rav(), eti: eti([-1.45, .72, Y], { joie: 1 }), lina: eleve('lina', [-2.3, -.72, Y]), noe: eleve('noe', [-2.9, -.72, Y]), coffre: O('coffre', [2.2, 0, Y]) }, // 4. Chacun son chemin
      script: [
        { regarde: 'eti', vers: 0 }, { plan: ['eti'], type: 'moyen' }, { dit: 'e3', a: false, pause: .1 }, { va: 'eti', a: [1.5, .72, Y + .04], d: 1.4 }, { son: son('etoile-3'), v: .5 }, { mot: 'Zzzip !', sur: 'eti', d: 1.4, fond: '#ffe07a' }, { plan: VUE, type: 'taille', haut: .1 }, { attend: 1.8 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Non', pause: .3 }, { va: 'lina', a: [1.6, -.72, Y + .03], d: 6 }, { va: 'noe', a: [.95, -.72, Y + .03], d: 6, retard: .5 }, { plan: VUE, type: 'taille', haut: .1 }, { dit: 'n5', a: false, pause: 0 }, { dit: 'o2', a: false, pause: .5 },
      ] },
    { ...grotte, persos: { coffre: O('coffre', [.1, 0], { ouvre: 2.2 }), lam: { ...objet('lampe_s03e12', [.1, 0, .12], { h: .75, tetu: false, borne: 40, etats: [[-1, 0], [15.6, 1]], joie: 15.6 }), taille: 0 }, eti: eti([1.0, .3], { joie: 0 }), lina: eleve('lina', [-.85, .1], joie), noe: eleve('noe', [-1.45, -.1], joie) }, // 5. Ce qu'il y avait dans le coffre
      script: [
        { regarde: 'lina', vers: 'coffre' }, { regarde: 'noe', vers: 'coffre' }, { regarde: 'eti', vers: 'coffre' }, { plan: ['noe', 'lina', 'coffre', 'eti'], type: 'taille' }, { attend: 1.4 }, { son: effet('porte'), v: .5 }, { taille: 'lam', a: 1, d: .6, retard: .7 }, { attend: 1.1 }, { dit: 'o3', a: false, geste: 'Surpris', pause: .2 }, { plan: ['coffre', 'lam'], type: 'moyen', avance: .1 }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'eti', vers: 0 }, { plan: ['lam', 'eti'], type: 'moyen' }, { dit: 'e4', a: 'lam', pause: .3 }, { va: 'eti', a: [.42, .2, .62], d: 1 }, { attend: .9 }, { son: son('jeu-ouvre'), v: .6 }, { fx: 'halo', sur: 'lam', y: .6, R: 3 }, { fx: 'coeur', sur: 'lam', y: .9, d: 2 }, { attend: 1.6 }, { fx: 'lucioles' }, { plan: ['noe', 'lina', 'coffre', 'lam', 'eti'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 14 : la prise qui chuchotait', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
