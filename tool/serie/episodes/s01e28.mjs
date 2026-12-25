// Saison 1, épisode 28 : La pomme qui se souvenait d'une fleur (leçon 507 : de la fleur au fruit).
import { decor, eleve, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const verger = { decor: decor('jardin-fleurs', .6) }, joie = { humeur: 'joie' }
const roi = (p, o = {}) => ({ ...chose('vilain-caillou', .85, p), borne: 42, dodo: 1.07, tetu: false, ...o }), couronne = (o = {}) => objet('couronne16', [0, 0], { sur: 'roi', haut: .9, h: .22, ...o }), arbre = (p, o = {}) => objet('pommier18', p, { h: 1.75, ...o }), bourdon = (p, o = {}) => ({ ...objet('bourdon18', p, { h: .32, n: 1 }), borne: 55, dodo: 3, tetu: false, flotte: .03, ...o }), pom = (p, o = {}) => objet('pomme28', p, { h: .24, tetu: false, ...o })
export default {
  titre: 'La pomme qui se souvenait d\'une fleur', voix: REPLIQUES + '/s01e28', musique: musique('conte'), volume: .32,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', Bourdon: 'bourdon', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...verger, fondu: .6, debut: .8, persos: { arbre: arbre([-.35, -.2]), pomme: pom([.35, .5]), demi: pom([.35, .5], { coupee: true, h: .3, taille: 0 }), roi: roi([2.7, .1]), couronne: couronne() }, // 1. Le secret
      script: [
        { titre: 'La pomme qui se souvenait d\'une fleur', petit: 'L\'école de Riko · Épisode 28', d: 3.8 }, { plan: ['arbre', 'pomme'], type: 'moyen', avance: .15 }, { attend: 3.8 }, { plan: [[.35, .5, .3]], type: 'taille', zoom: 1.5 }, { taille: 'pomme', a: 0, d: .15, retard: 2.6 }, { taille: 'demi', a: 1, d: .3, retard: 2.7 }, { son: son('ciseaux'), v: .5, retard: 2.55 }, { son: son('etoile-2'), v: .5, retard: 3.6 }, { dit: 'n1', a: false, pause: .5 }, { taille: 'demi', a: 0, d: .2 }, { va: 'roi', a: [.62, .1], d: 1.5 }, { plan: [[-.35, -.2, .9], [.62, .1, .5]], type: 'taille' }, { attend: 1.5 }, { regarde: 'roi', vers: 0 }, { dit: 'k1', a: false, pause: .4 },
      ] },
    { ...verger, persos: { arbre: arbre([-.75, -.35]), roi: roi([.1, .1]), couronne: couronne(), lina: eleve('lina', [2.5, .1]), noe: eleve('noe', [3, -.2]) }, // 2. Attends !
      script: [
        { regarde: 'roi', vers: 'arbre' }, { va: 'roi', a: [-.15, .1], d: .8 }, { va: 'lina', a: [.85, .05], d: 1.1 }, { va: 'noe', a: [1.35, -.3], d: 1.2 }, { plan: [[-.75, -.3, .9], [.95, 0, .8]], type: 'taille' }, { attend: 1 }, { regarde: 'lina', vers: 'roi' }, { regarde: 'noe', vers: 'roi' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 'l1', a: 'roi', geste: 'Attends', pause: .4 }, { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { dit: 'k2', a: false, pause: .5 },
      ] },
    { ...verger, persos: { arbre: arbre([.35, -.25]), bourdon: bourdon([-1.3, .5, .9]), g1: objet('orbe', [0, 0], { h: .05, couleur: '#ffd23a', taille: 0 }) }, // 3. Le facteur
      script: [
        { son: effet('abeille'), v: .13 }, { plan: [[-.1, 0, .9], [.6, 0, .9]], type: 'taille' }, { va: 'bourdon', a: [.08, .45, .82], d: 1.6 }, { attend: 1.4 }, { fx: 'poussiere', sur: 'bourdon', R: .4, h: .25, n: 50, d: 6, couleur: '#ffd23a' }, { mot: 'Le pollen', sur: 'bourdon', d: 1.7, fond: '#ffe07a', retard: .8 }, { va: 'bourdon', a: [.6, .4, .95], d: 1.4, retard: 2 }, { dit: 'n2', a: false, pause: .4 }, { va: 'bourdon', a: [-.35, .5, .55], d: 1.2 }, { attend: 1 }, { plan: [[-.35, .5, .7]], type: 'taille', zoom: 1.6 }, { dit: 'z1', a: false, pause: .4 },
      ] },
    { ...verger, persos: { roi: roi([-.6, 0]), couronne: couronne(), noe: eleve('noe', [.3, 0]), lina: eleve('lina', [.95, -.2]) }, // 4. Je suis un rocher
      script: [
        { regarde: 'noe', vers: 'roi' }, { regarde: 'lina', vers: 'roi' }, { plan: ['roi', 'noe', 'lina'], type: 'taille' }, { dit: 'n3', a: false, pause: .4 }, { regarde: 'noe', vers: 'lina' }, { dit: 'o1', a: 'lina', geste: 'S_Parle1', pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'S_Parle2', pause: .7 }, { plan: ['roi'], type: 'taille', angle: -4 }, { regarde: 'roi', vers: 0 }, { dit: 'k3', a: false, pause: .8 },
      ] },
    { ...verger, persos: { fleurs: arbre([-.45, -.2]), fruits: arbre([-.45, -.2], { fruits: true, taille: 0 }), roi: roi([.55, .05]), couronne: couronne(), ois: objet('papillon18', [-1.6, .2, 1.3], { h: .22, tetu: false, borne: 60 }) }, // 5. Il a attendu
      script: [
        { plan: [[-.45, -.2, .9], [.6, .1, .5]], type: 'taille', avance: .1 }, { son: effet('pluie'), v: .25 }, { mot: 'Avril', sur: 'fleurs', d: 1.2, fond: '#ffd3e0' }, { mot: 'Juillet', sur: 'fleurs', d: 1.2, fond: '#ffe07a', retard: 1.8 }, { mot: 'Septembre', sur: 'fleurs', d: 1.6, fond: '#ffc9a0', retard: 3.6 }, { va: 'ois', a: [.05, .3, 1.25], d: 2.6 }, { fx: 'halo', sur: 'fleurs', y: 1.6, R: 3, d: 2.4, retard: 1.7 }, { taille: 'fleurs', a: 0, d: .15, retard: 3.7 }, { taille: 'fruits', a: 1, d: .3, retard: 3.7 }, { son: son('vegefruit'), v: .5, retard: 3.7 }, { dit: 'n4', a: false, pause: 1.2 },
      ] },
    { ...verger, persos: { arbre: arbre([-1.05, -.6], { fruits: true }), roi: roi([-.5, .05]), couronne: couronne(), lina: eleve('lina', [.45, 0], joie), noe: eleve('noe', [1.1, -.25], joie), demi: pom([.25, .25, .55], { coupee: true, h: .32 }) }, // 6. Il a gardé l'étoile
      script: [
        { regarde: 'lina', vers: 'roi' }, { regarde: 'noe', vers: 'roi' }, { geste: 'lina', nom: 'S_Tend', d: 3 }, { plan: ['roi', 'lina', 'noe'], type: 'taille' }, { va: 'demi', a: [-.02, .5, .12], d: 1.2, retard: .3 }, { attend: 1.4 }, { plan: ['roi', 'demi'], type: 'taille' }, { fx: 'halo', sur: 'demi', y: .15, R: 1.1, d: 3, o: .5 }, { dit: 'k4', a: false, pause: .5 }, { taille: 'demi', a: 0, d: .3, retard: 1 }, { son: son('etoile-3'), v: .5, retard: 1 }, { plan: ['roi', 'lina', 'noe'], type: 'taille' }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'JaiFaim', pause: .4 }, { fx: 'halo', sur: 'lina', y: 1.4, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { regarde: 'lina', vers: 0 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 29 : les éboueurs de l\'automne', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
