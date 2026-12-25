// Saison 1, épisode 30 : La clé de la première Terre (leçon 504 : agir pour le vivant). Fin de la première saison.
import { decor, eleve, prof, chose, objet, son, musique, REPLIQUES } from '../commun.mjs'
const temple = { decor: decor('temple', .6) }, foret = { decor: decor('foret-printemps', .6) }, joie = { humeur: 'joie' }
const roi = (p, o = {}) => ({ ...chose('vilain-caillou', .95, p), borne: 42, dodo: 1.07, tetu: false, ...o }), fleurs = () => objet('couronne28', [0, 0], { sur: 'roi', haut: .91, h: .09 }), porte = (o = {}) => objet('porte30', [0, -.75], { h: 2, borne: 10, tetu: false, ...o }), bout = (n, p, o = {}) => objet('cle24', p, { h: .34, bout: n, tetu: false, ...o }), cle = (p, o = {}) => objet('cle24', p, { h: .62, entiere: true, tetu: false, ...o })
export default {
  titre: 'La clé de la première Terre', voix: REPLIQUES + '/s01e30', musique: musique('monde'), volume: .32,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', Riko: 'riko', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...temple, fondu: .6, debut: .8, persos: { porte: porte(), lina: eleve('lina', [-.8, .1]), noe: eleve('noe', [.8, .1]), b1: bout(1, [-.35, .4, .5], { taille: 0 }), b2: bout(2, [0, .4, .5], { taille: 0 }), b3: bout(3, [.35, .4, .5], { taille: 0 }), cle: cle([0, .4, .35], { taille: 0 }) }, // 1. Trois morceaux
      script: [
        { titre: 'La clé de la première Terre', petit: 'L\'école de Riko · Épisode 30', d: 3.8 }, { plan: ['lina', 'porte', 'noe'], type: 'moyen', zoom: 1.2, avance: .1 }, { attend: 3.8 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['lina', 'cle', 'noe'], type: 'taille' }, ...[1, 2, 3].flatMap(i => [{ taille: `b${i}`, a: 1, d: .25, retard: (i - 1) * .55 }, { son: son(`etoile-${i}`), v: .5, retard: (i - 1) * .55 }, { va: `b${i}`, a: [0, .4, .5], d: .45, retard: 2 }, { taille: `b${i}`, a: 0, d: .15, retard: 2.35 }]), { taille: 'cle', a: 1, d: .35, retard: 2.4 }, { son: son('or'), v: .6, retard: 2.4 }, { fx: 'halo', sur: 'cle', y: .3, R: 2.4, d: 3, retard: 2.3 }, { attend: .5 }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'o1', a: false, geste: 'S_Tend', pause: .6 },
      ] },
    { ...temple, persos: { porte: porte(), roi: roi([0, -.1]), fl: fleurs(), lina: eleve('lina', [-2.4, .2]), noe: eleve('noe', [2.4, .2]) }, // 2. C'est la règle
      script: [
        { va: 'lina', a: [-.95, .3], d: 1.3 }, { va: 'noe', a: [.95, .3], d: 1.3 }, { plan: [[-.95, .2, .8], [.95, .2, .8]], type: 'taille' }, { attend: 1.3 }, { regarde: 'lina', vers: 'roi' }, { regarde: 'noe', vers: 'roi' }, { son: son('tampon'), v: .5 }, { tremble: .02, d: .5 }, { plan: ['roi'], type: 'taille' }, { dit: 'k1', a: false, pause: .4 }, { plan: ['lina', 'roi', 'noe'], type: 'taille' }, { dit: 'l1', a: 'roi', geste: 'S_Parle1', pause: .5 }, { plan: ['roi'], type: 'taille', angle: -4 }, { regarde: 'roi', vers: 0 }, { dit: 'k2', a: false, pause: .5 },
      ] },
    { ...temple, persos: { porte: porte(), roi: roi([.35, -.1]), fl: fleurs(), lina: eleve('lina', [-.6, .15]) }, // 3. Une princesse
      script: [
        { regarde: 'lina', vers: 'roi' }, { plan: ['lina', 'roi'], type: 'taille' }, { dit: 'l2', a: 'roi', geste: 'S_Parle2', pause: .6 }, { regarde: 'roi', vers: 0 }, { plan: ['roi'], type: 'taille' }, { fx: 'lucioles', couleur: '#cfe0ff', n: 50, d: 14 }, { dit: 'k3', a: false, pause: .8 }, { fx: 'halo', sur: 'roi', y: 1.5, R: 3.2, d: 5, couleur: '#a9c8ff' }, { humeur: 'lina', est: 'surpris' }, { plan: ['lina', 'roi'], type: 'taille' }, { dit: 's1', a: false, echo: true, pause: .8 }, { plan: ['roi'], type: 'taille', angle: 4 }, { dit: 'k4', a: false, pause: .4 }, { fx: 'coeur', sur: 'roi', d: 2.2, R: .9 }, { attend: 1.2 },
      ] },
    { ...foret, persos: { roi: roi([-.35, .05]), fl: fleurs(), lina: eleve('lina', [.6, .05], joie), c: objet('papillon18', [-1.5, .3, 1.2], { h: .22, tetu: false, borne: 60, couleur: '#5b86f0' }) }, // 4. Garder sans fermer
      script: [
        { regarde: 'lina', vers: 'roi' }, { plan: ['roi', 'lina'], type: 'taille' }, { dit: 'l3', a: 'roi', geste: 'S_Parle3', pause: .4 }, { va: 'c', a: [-.3, .15, .92], d: 2.5 }, { mot: 'J\'observe', sur: 'roi', d: 1.3, fond: '#cfeaff', retard: 1.3 }, { mot: 'Je choisis', sur: 'roi', d: 1.3, fond: '#cdf5b4', retard: 2.8 }, { mot: 'Je demande', sur: 'roi', d: 1.3, fond: '#ffe07a', retard: 4.3 }, { mot: 'Je compare', sur: 'roi', d: 1.6, fond: '#ffd0e6', retard: 5.8 }, { dit: 'n2', a: false, pause: .4 }, { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { dit: 'k5', a: false, pause: .6 },
      ] },
    { ...temple, persos: { porte: porte(), cle: cle([-.35, .5, .3]), roi: roi([-1.0, -.1]), fl: fleurs(), lina: eleve('lina', [.75, .25], joie), noe: eleve('noe', [1.3, .05], joie) }, // 5. La porte s'ouvre
      script: [
        { regarde: 'lina', vers: 'porte' }, { regarde: 'noe', vers: 'porte' }, { regarde: 'roi', vers: 'porte' }, { plan: ['porte'], type: 'moyen', avance: .2 }, { va: 'cle', a: [0, -.35, .55], d: 1.3 }, { attend: 1.3 }, { taille: 'cle', a: 0, d: .4 }, { son: son('or'), v: .6 }, { attend: .4 }, { humeur: 'porte', est: 'ouvre' }, { son: son('monde'), v: .6 }, { tremble: .015, d: 2 }, { fx: 'halo', sur: 'porte', y: .8, R: 3.4, d: 6, couleur: '#a9c8ff' }, { fx: 'poussiere', sur: 'porte', R: 1.3, h: 1.4, n: 110, d: 4, couleur: '#ffe9a0' }, { attend: 1 }, { dit: 'n3', a: false, pause: .5 }, { plan: [[.75, .25, .8], [1.3, .05, .8]], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Hourra', pause: .4 },
      ] },
    { ...temple, persos: { porte: porte({ humeur: 'ouvre' }), roi: roi([-.62, .0], {}), fl: fleurs(), riko: prof('riko', [.72, -.25], joie), lina: eleve('lina', [-.05, .3], joie), noe: eleve('noe', [1.25, .2], joie) }, // 6. Fin de la première saison
      script: [
        { fx: 'confettis', d: 12, n: 90 }, { plan: ['roi', 'lina', 'riko', 'noe'], type: 'taille' }, { geste: 'lina', nom: 'Applaudir', d: 3 }, { geste: 'noe', nom: 'Applaudir', d: 3 }, { dit: 'r1', a: false, geste: 'Applaudir', pause: .6 }, { fx: 'halo', sur: 'porte', y: 1.1, R: 3.4, d: 5.5, couleur: '#a9c8ff' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's2', a: false, echo: true, pause: .5 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['roi', 'lina', 'riko', 'noe'], type: 'moyen', avance: -.1 }, { dit: 'n4', a: false, pause: .3 }, { geste: 'lina', nom: 'Saluer', d: 3.4 }, { geste: 'noe', nom: 'Saluer', d: 3.4 }, { geste: 'riko', nom: 'Saluer', d: 3.4 }, { titre: 'Fin de la saison 1', petit: 'Saison 2 : l\'escalier qui descendait hier', d: 3.6 }, { attend: 3.4 },
      ] },
  ],
}
