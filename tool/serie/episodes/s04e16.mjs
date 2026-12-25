// Saison 4, épisode 16 : Le visage qui manquait au musée (leçon 262 : un portrait représente une personne, son visage et son humeur ; se dessiner soi-même, c'est un autoportrait).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const musee = { decor: decor('musee', .56) }, soir = { ton: 'soir', decor: decor('musee', .56, { teinte: '#d8c0e0' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e16', place, o), ...t != null ? { taille: t } : {} }), cadre = (place, o = {}) => O('cadre', place, { ...o }), gard = (place, o = {}) => bete('chouette-effraie', .92, place, o), casq = () => O('casquette', [0, 0], { sur: 'gard', haut: .93 }, 1.12)
export default {
  titre: 'Le visage qui manquait au musée', voix: REPLIQUES + '/s04e16', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Cadre: 'cadre', Gardienne: 'gard', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...musee, fondu: .6, debut: .8, persos: { cadre: cadre([.35, -.4], { humeur: 'vide' }), noe: eleve('noe', [-1.9, .1]), lina: eleve('lina', [-2.5, -.1]) }, // 1. Un cadre vide
      script: [
        { titre: 'Le visage qui manquait au musée', petit: 'L\'école de Riko · Saison 4 · Épisode 16', d: 4 }, { plan: ['cadre'], type: 'moyen', avance: .25 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'noe', a: [-.65, .1], d: 1.6 }, { va: 'lina', a: [-1.3, -.1], d: 1.6 }, { plan: ['lina', 'noe', 'cadre'], type: 'taille', suit: true }, { attend: 1.5 }, { regarde: 'noe', vers: 'cadre' }, { regarde: 'lina', vers: 'cadre' }, { plan: [[.35, -.4, 1.95]], type: 'moyen', zoom: .55, dy: .5 }, { dit: 'c1', a: false, pause: .4 },
      ] },
    { ...musee, persos: { gard: gard([1.9, .1]), cas: casq(), noe: eleve('noe', [-.45, .1]), lina: eleve('lina', [-1.1, -.1]) }, // 2. La gardienne
      script: [
        { va: 'gard', a: [.45, .1], d: 2 }, { plan: ['lina', 'noe', 'gard'], type: 'taille', suit: true }, { attend: 1.9 }, { regarde: 'noe', vers: 'gard' }, { regarde: 'lina', vers: 'gard' }, { regarde: 'gard', vers: -10 }, { plan: ['gard'], type: 'taille' }, { mot: '5 h 40', sur: 'gard', d: 2, fond: '#ffe07a' }, { dit: 'g1', a: false, geste: 'Non_Doigt', pause: .3 }, { va: 'gard', a: [2.4, -.2], d: 1.9 }, { regarde: 'noe', vers: 8 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'noe', est: 'joie' }, { dit: 'o1', a: false, geste: 'LeverLesBras', pause: .3 },
      ] },
    { ...musee, persos: { cadre: cadre([.4, -.4], { humeur: 'vide' }), noe: eleve('noe', [-.6, .1], joie), lina: eleve('lina', [-1.25, -.1]) }, // 3. Un autoportrait au sandwich
      script: [
        { regarde: 'noe', vers: 'cadre' }, { regarde: 'lina', vers: 'cadre' }, { plan: ['noe', 'cadre'], type: 'moyen' }, { geste: 'noe', nom: 'S_Parle1', d: 2 }, { attend: 1 }, { humeur: 'cadre', est: 'noe' }, { son: son('papier'), v: .6 }, { fx: 'poussiere', sur: 'cadre', R: .8, h: 1.2, n: 30, d: 1.6 }, { attend: 1 }, { regarde: 'noe', vers: 8 }, { dit: 'o2', a: false, geste: 'DeuxPouces', pause: .1 }, { plan: ['cadre'], type: 'moyen', avance: .12 }, { dit: 'n3', a: false, pause: .3 }, { dit: 'c2', a: false, pause: .4 },
      ] },
    { ...soir, persos: { cadre: cadre([-.75, -.75], { humeur: 'vide' }), gard: gard([.75, .1]), cas: casq(), noe: eleve('noe', [-.35, .15]), lina: eleve('lina', [-1.05, .1]) }, // 4. Quelqu'un, c'est vous
      script: [
        { regarde: 'gard', vers: 'cadre' }, { regarde: 'noe', vers: 'gard' }, { regarde: 'lina', vers: 'gard' }, { mot: '5 h 55', sur: 'gard', d: 1.8, fond: '#ffd0a0' }, { plan: ['lina', 'noe', 'gard'], type: 'taille' }, { attend: .6 }, { dit: 'n5', a: false, pause: .3 }, { regarde: 'noe', vers: 12 }, { humeur: 'noe', est: 'joie' }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: 'gard', geste: 'MontrerEnHaut', pause: .3 }, { regarde: 'gard', vers: -8 }, { plan: ['gard'], type: 'taille', avance: .1 }, { dit: 'g2', a: false, geste: 'Timide', pause: .5 },
      ] },
    { ...soir, persos: { gard: gard([.55, 0]), cas: casq(), noe: eleve('noe', [-.35, .1]), lina: eleve('lina', [-1, 0]) }, // 5. Une humeur
      script: [
        { regarde: 'gard', vers: -10 }, { regarde: 'noe', vers: 'gard' }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe', 'gard'], type: 'taille' }, { dit: 'l1', a: 'noe', geste: 'Chut', pause: .2 }, { regarde: 'gard', vers: 0 }, { plan: ['gard'], type: 'gros', avance: .15 }, { dit: 'n4', a: false, pause: .3 }, { humeur: 'gard', est: 'joie' }, { plan: ['noe', 'gard'], type: 'taille' }, { dit: 'o4', a: 'gard', geste: 'S_Parle1', pause: .4 }, { son: son('papier'), v: .5 }, { geste: 'noe', nom: 'S_Parle2', d: 1.8 }, { attend: 1.4 },
      ] },
    { ...soir, persos: { cadre: cadre([.45, -.5], { humeur: 'vide', joie: 1 }), gard: gard([-.55, .1]), cas: casq(), noe: eleve('noe', [-1.2, 0]), lina: eleve('lina', [-1.8, -.15]) }, // 6. J'ai l'air gentille
      script: [
        { regarde: 'gard', vers: 'cadre' }, { regarde: 'noe', vers: 'cadre' }, { regarde: 'lina', vers: 'cadre' }, { plan: ['gard', 'cadre'], type: 'taille' }, { attend: .5 }, { humeur: 'cadre', est: 'gardienne' }, { eclat: true }, { son: son('etoile-3'), v: .5 }, { plan: ['cadre'], type: 'moyen', avance: .15, retard: .9 }, { attend: 2 }, { dit: 'c3', a: false, pause: .4 }, { regarde: 'gard', vers: 12 }, { humeur: 'gard', est: 'joie' }, { plan: ['gard'], type: 'taille', avance: .1 }, { dit: 'g3', a: false, geste: 'Emerveille', pause: .6 },
      ] },
    { ...soir, ton: 'nuit', persos: { cadre: cadre([.75, -.55], { humeur: 'gardienne', joie: 0 }), gard: gard([.05, .1], joie), cas: casq(), noe: eleve('noe', [-.6, .1], joie), lina: eleve('lina', [-1.25, 0], joie) }, // 7. Six heures dix
      script: [
        { regarde: 'gard', vers: 'cadre' }, { regarde: 'noe', vers: 8 }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'noe', 'gard', 'cadre'], type: 'taille', avance: .1 }, { mot: '6 h 10', sur: 'gard', d: 2.2, fond: '#cdeccf', retard: 1.4 }, { dit: 'n6', a: false, pause: .4 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'cadre', y: 1.2, R: 3, o: .45 }, { regarde: 'gard', vers: 0 }, { plan: ['lina', 'noe', 'gard', 'cadre'], type: 'moyen', avance: -.08 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'gard', nom: 'Reverence' }, { titre: 'À dimanche !', petit: 'Épisode 17 : les tournesols de minuit', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
