// Saison 2, épisode 10 : Le bain le plus bavard de Rome (leçon 50 : Rome).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), thermes = { decor: decor('ville-antique', .6) }, mont = { decor: decor('montagne', .6) }, bassin = (p, o = {}) => ob('bassin40', p, .3, o), col = p => ob('colonne40', p, 1.75), goutte = (p, h = .42, o = {}) => ob('goutte40', p, h, o), aq = (o = {}) => ob('aqueduc40', [0, -.5], 1.5, o)
export default {
  titre: 'Le bain le plus bavard de Rome', voix: REPLIQUES + '/s02e10', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Cornélia': 'corn', Marcus: 'marcus', 'La Goutte': 'goutte', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...thermes, fondu: .6, debut: .8, persos: { bassin: bassin([0, .35]), corn: gens('cornelia', [-.4, 0]), marcus: gens('marcus', [.42, 0]), c1: col([-1.15, -.5]), c2: col([1.15, -.5]) }, // 1. On se raconte tout
      script: [
        { titre: 'Le bain le plus bavard de Rome', petit: 'L\'école de Riko · Saison 2 · Épisode 10', d: 3.8 }, { plan: [[-1.05, .1, 1.3], [1.05, .1, 1.3]], type: 'moyen', avance: .2 }, { regarde: 'corn', vers: 'marcus' }, { regarde: 'marcus', vers: 'corn' }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['corn', 'marcus'], type: 'taille' }, { humeur: 'corn', est: 'tend' }, { dit: 'c1', a: 'marcus', pause: .3 }, { humeur: 'marcus', est: 'surpris' }, { dit: 'm1', a: 'corn', pause: .4 }, { plan: [[-.9, .1, 1], [.9, .1, 1]], type: 'taille' }, { humeur: 'bassin', est: 'vide' }, { son: son('rideau'), v: .5 }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...thermes, persos: { bassin: bassin([.3, .3]), corn: gens('cornelia', [.05, -.05], { humeur: 'surpris' }), marcus: gens('marcus', [.8, -.05], { humeur: 'triste' }), noe: eleve('noe', [-2.3, .2]), lina: eleve('lina', [-2.8, 0]) }, // 2. Elle vient d'où, l'eau ?
      script: [
        { humeur: 'bassin', est: 'vide' }, { plan: ['corn', 'marcus'], type: 'taille' }, { regarde: 'corn', vers: 0 }, { humeur: 'corn', est: 'leve' }, { dit: 'c2', a: false, pause: .4 }, { regarde: 'marcus', vers: 0 }, { va: 'noe', a: [-.75, .2], d: 1.5 }, { va: 'lina', a: [-1.25, -.05], d: 1.6 }, { dit: 'm2', a: false, pause: .4 }, { plan: [[-1.35, .1, 1], [1, 0, 1.1]], type: 'taille' }, { regarde: 'noe', vers: 'bassin' }, { dit: 'o1', a: 'lina', geste: 'Reflechir', pause: .5 },
      ] },
    { ...mont, persos: { aq: aq(), lina: eleve('lina', [-1, .35]), noe: eleve('noe', [-.25, .35]) }, // 3. Un long pont pour l'eau
      script: [
        { plan: [[-1, 0, 1.6], [1, 0, 1.6]], type: 'taille', avance: .1 }, { regarde: 'noe', vers: 'aq' }, { dit: 'l1', a: 'noe', geste: 'MontrerDoigt', pause: .3 }, { mot: 'Aqueduc', sur: 'aq', d: 2.6, fond: '#ffe07a' }, { dit: 'n2', a: false, pause: .3 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...mont, persos: { aq: aq(), goutte: goutte([-.55, .45]), g2: goutte([-1, .1], .34, { d: 1 }), chevre: bete('chevre', .75, [.42, .2]), noe: eleve('noe', [2.3, .4]) }, // 4. Une chèvre très propre
      script: [
        { plan: [[-1.1, .2, 1.3], [.95, .1, 1.5]], type: 'taille' }, { regarde: 'goutte', vers: 0 }, { dit: 'g1', a: false, pause: .4 }, { son: son('pluie', 'effets'), v: .35 }, { regarde: 'goutte', vers: 'chevre' }, { regarde: 'goutte', vers: 0, retard: 2.6 }, { dit: 'g2', a: false, pause: .4 }, { son: son('animal'), v: .4 }, { va: 'noe', a: [.98, .4], d: 1.1 }, { attend: 1.2 }, { son: son('tampon'), v: .5 }, { humeur: 'aq', est: 'bouche' }, { humeur: 'noe', est: 'joie' }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Fier', pause: .6 }, { regarde: 'chevre', vers: 'noe' }, { attend: .5 },
      ] },
    { ...thermes, persos: { bassin: bassin([0, .4]), corn: gens('cornelia', [-.3, .05]), marcus: gens('marcus', [.42, .05]), lina: eleve('lina', [-1.05, -.05], joie), noe: eleve('noe', [1.12, -.05], joie) }, // 5. Un léger goût de chaussette
      script: [
        { plan: [[-1.2, 0, 1.1], [1.25, 0, 1.1]], type: 'taille' }, { humeur: 'bassin', est: 'vide' }, { attend: .2 }, { humeur: 'bassin', est: 'plein' }, { son: son('pluie', 'effets'), v: .35 }, { dit: 'n5', a: false, pause: .4 }, { plan: ['corn', 'marcus'], type: 'taille' }, { dit: 'm3', a: 'corn', pause: .3 }, { humeur: 'corn', est: 'joie' }, { regarde: 'corn', vers: 0 }, { dit: 'c3', a: false, pause: .5 }, { humeur: 'marcus', est: 'surpris' }, { attend: .5 }, { plan: [[-1.2, 0, 1.1], [1.25, 0, 1.1]], type: 'taille' }, { fx: 'halo', sur: 'corn', y: 1.7, R: 3, d: 5 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 11 : la route toute droite', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
