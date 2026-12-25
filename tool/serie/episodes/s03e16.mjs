// Saison 3, épisode 16 : La recette qui perdait ses étapes (leçon 292 : l'algorithme).
import { bruit, decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const cuisine = { decor: decor('terrier', .57) }, joie = { humeur: 'joie' }, H = .54
const O = (n, place, o = {}) => objet(n + '_s03e16', place, o), toq = (p, o = {}) => O('toque', p, { tetu: false, borne: 45, ...o }), cas = (p, o = {}) => O('casserole', p, { tetu: false, borne: 40, ...o })
const ET = [['Bouillir|l\'eau', '#4fa3e0'], ['Plonger|l\'œuf', '#e98a3c'], ['Attendre|3 min', '#5fae6a']], eta = (n, i, p) => O('etape', p, { n, t: ET[i][0], c: ET[i][1], phase: i * 2 })
export default {
  titre: 'La recette qui perdait ses étapes', voix: REPLIQUES + '/s03e16', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Toque: 'toq', Casserole: 'cas', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...cuisine, fondu: .6, debut: .8, persos: { four: O('fourneau', [.75, -.1]), oeuf: { ...O('coque', [.75, -.1, H]) }, toq: toq([-.55, .15]) }, // 1. Il faut d'abord un œuf
      script: [
        { titre: 'La recette qui perdait ses étapes', petit: 'L\'école de Riko · Saison 3 · Épisode 16', d: 4 }, { plan: ['toq', 'four'], type: 'taille', avance: .1 }, { attend: 3.4 }, { regarde: 'toq', vers: 'oeuf' }, { plan: ['oeuf'], type: 'large', avance: .1 }, { dit: 'n1', a: false, pause: .2 }, { plan: ['toq'], type: 'moyen' }, { regarde: 'toq', vers: 0 }, { mot: 'Un œuf ?', sur: 'toq', d: 1.6 }, { attend: 1.7 },
      ] },
    { ...cuisine, persos: { e1: eta('1', 0, [-.62, .4]), e2: eta('2', 1, [0, .4]), e3: eta('3', 2, [.62, .4]), toq: toq([0, -.55]) }, // 2. Un courant d'air
      script: [
        { plan: ['e1', 'e2', 'e3'], type: 'taille', avance: .05 }, { son: effet('vent'), v: .5, retard: 1.8 }, { fx: 'poussiere', sur: 'e2', R: 2, h: 1, n: 30, d: 3, retard: 1.8 }, { va: 'e1', a: [0, .75], d: 1, retard: 2.2 }, { va: 'e3', a: [-.62, .4], d: 1.4, retard: 2.2 }, { va: 'e2', a: [.62, .4], d: 1.4, retard: 2.2 }, { va: 'e1', a: [0, .4], d: .4, retard: 3.3 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['e1', 'e2', 'e3', 'toq'], type: 'taille' }, { mot: 'Tout est mélangé !', sur: 'toq', d: 1.7, fond: '#ffd3c4' }, { attend: 1.7 },
      ] },
    { ...cuisine, persos: { four: O('fourneau', [.55, -.1]), cas: cas([.55, -.1, H], { epluche: 4.6 }), toq: toq([-.4, .1], { gestes: [[4.6, 9]] }), lina: eleve('lina', [-3, .2]), noe: eleve('noe', [-3.6, .1]) }, // 3. Éplucher la casserole
      script: [
        { regarde: 'toq', vers: 20 }, { plan: ['toq', 'four'], type: 'taille' }, { dit: 't1', a: false, pause: .1 }, { regarde: 'toq', vers: 'cas' }, { son: son('ciseaux'), v: .5 }, { son: son('ciseaux'), v: .5, retard: .7 }, { regarde: 'cas', vers: 0 }, { plan: ['cas'], type: 'large' }, { dit: 'c1', a: false, pause: .5 }, { va: 'lina', a: [-1.15, .2], d: 1.7 }, { va: 'noe', a: [-1.75, .05], d: 1.7 }, { plan: [[-1.75, 0, 1.2], [1, 0, 1.2]], type: 'taille' }, { attend: 1.7 }, { regarde: 'toq', vers: 0 }, { plan: ['toq'], type: 'moyen' }, { dit: 't2', a: false, pause: .4 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle3', pause: .3 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Timide', pause: .4 },
      ] },
    { ...cuisine, persos: { e3: eta('3', 2, [-.62, .4]), e1: eta('1', 0, [0, .4]), e2: eta('2', 1, [.62, .4]), lina: eleve('lina', [-.62, -.45]), noe: eleve('noe', [.62, -.45]) }, // 4. Chaque étape, dans le bon ordre
      script: [
        { plan: ['e1', 'e2', 'e3'], type: 'taille', dy: .05 }, { attend: .4 }, { va: 'e3', a: [-.1, .8], d: .7 }, { va: 'e1', a: [-.62, .4], d: .9, retard: .4 }, { va: 'e2', a: [0, .4], d: .9, retard: .9 }, { va: 'e3', a: [.62, .4], d: .8, retard: 1.6 }, { son: son('carte'), v: .5, retard: 1.2 }, { son: son('carte'), v: .5, retard: 1.8 }, { son: son('etoile-3'), v: .5, retard: 2.5 }, { dit: 'n3', a: false, pause: .4 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 5 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'PouceLeve' }, { geste: 'noe', nom: 'Compter' }, { dit: 'n4', a: false, pause: .5 },
      ] },
    { ...cuisine, persos: { four: O('fourneau', [.5, -.1], { feu: .8 }), cas: cas([.5, -.1, H], { eau: 1, bout: 2.2, oeuf: 3.0 }), toq: toq([-.5, .1], { joie: 1, gestes: [[.8, 3.6]] }), noe: eleve('noe', [-1.25, .05]) }, // 5. Trois minutes, c'est long
      script: [
        { regarde: 'toq', vers: 'cas' }, { regarde: 'noe', vers: 'cas' }, { plan: ['toq', 'four', 'cas'], type: 'taille', haut: .12 }, { son: bruit('eau'), v: .3, retard: .8 }, { dit: 't3', a: false, pause: .3 }, { panneau: ['1 min', '2 min', '3 min'] }, { coche: 0, ok: true, retard: 1.4 }, { coche: 1, ok: true, retard: 3 }, { coche: 2, ok: true, retard: 4.6 }, { son: son('etoile-1'), v: .3, retard: 1.4 }, { son: son('etoile-2'), v: .3, retard: 3 }, { son: son('etoile-3'), v: .4, retard: 4.6 }, { plan: ['noe', 'toq', 'four'], type: 'taille' }, { dit: 'n5', a: false, pause: .5 }, { finPanneau: true }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'JaiFaim', pause: .3 },
      ] },
    { ...cuisine, persos: { t: objet('souche5', [0, .3], { h: .4 }), oeuf: O('coque', [0, .3, .4]), cas: cas([.75, .3], { pansement: 4.3, joie: 8 }), toq: toq([1.75, -.2], { joie: 0 }), lina: eleve('lina', [-.7, .1], joie), noe: eleve('noe', [-1.35, 0], joie) }, // 6. Deux pansements
      script: [
        { regarde: 'lina', vers: 5 }, { plan: ['noe', 'lina', 't'], type: 'taille' }, { dit: 'l2', a: false, geste: 'PresenterADroite', pause: .5 }, { regarde: 'cas', vers: 0 }, { plan: ['cas'], type: 'large', avance: .06 }, { son: son('papier'), v: .5, retard: 2.6 }, { son: son('papier'), v: .5, retard: 3.1 }, { dit: 'n6', a: false, pause: .2 }, { dit: 'c2', a: false, pause: .3 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Rire', pause: .3 }, { fx: 'lucioles' }, { regarde: 'toq', vers: 0 }, { plan: ['noe', 'lina', 't', 'cas', 'toq'], type: 'taille', avance: -.08 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 17 : trois pas à droite de la lune', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
