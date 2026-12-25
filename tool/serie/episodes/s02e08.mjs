// Saison 2, épisode 8 : La ville où l'on levait la main (leçon 76 : Athènes et la démocratie).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), ville = { decor: decor('ville-antique', .6) }, soir = { decor: decor('ville-antique', .6, { teinte: '#b9a6ee' }) }, soupe = p => ob('marmite38', p, .42), roi = (p, o = {}) => chose('vilain-caillou', 1.05, p, o), chouette = p => bete('chouette', .42, p), col = (p, h) => ob('colonne40', p, h), A = (p, o = {}) => gens('marcus', p, { coiffe: '', habit: '#dfeaf5', bord: '#3f7fb5', ceinture: '#3f7fb5', coupe: 'court', ...o }), B = (p, o = {}) => gens('cornelia', p, { habit: '#f3dfae', bord: '#c5703a', coupe: 'court', cheveux: '#2b1a14', barbe: '#2b1a14', ...o })
export default {
  titre: 'La ville où l\'on levait la main', voix: REPLIQUES + '/s02e08', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', 'Athéna': 'chouette', Chrysis: 'chrysis', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: { roi: roi([2.6, .1]), a: A([-.95, -.1]), b: B([-.3, -.35]), noe: eleve('noe', [.25, .1]), soupe: soupe([-.3, .55]) }, // 1. Soupe de cailloux pour tout le monde
      script: [
        { titre: 'La ville où l\'on levait la main', petit: 'L\'école de Riko · Saison 2 · Épisode 8', d: 3.8 }, { plan: [[-1.1, .1, 1.1], [1.05, .1, 1]], type: 'moyen', avance: .2 }, { regarde: 'a', vers: 'b' }, { regarde: 'b', vers: 'a' }, { attend: 3.4 }, { geste: 'noe', nom: 'Reflechir', d: 3 }, { humeur: 'a', est: 'leve' }, { humeur: 'b', est: 'tend' }, { dit: 'n1', a: false, pause: .2 }, { va: 'roi', a: [.95, .1], d: 1.1 }, { attend: 1 }, { plan: [[-1.1, .1, 1.1], [1.25, .1, 1]], type: 'taille' }, { humeur: ['a', 'b'], est: 'bas' }, { humeur: ['a', 'b'], est: 'surpris' }, { son: son('tampon'), v: .6 }, { regarde: 'roi', vers: 'soupe' }, { regarde: 'roi', vers: 0, retard: 1.4 }, { dit: 'k1', a: false, pause: .3 }, { plan: ['noe', 'roi'], type: 'taille' }, { dit: 'o1', a: 'roi', geste: 'Non', pause: .5 },
      ] },
    { ...ville, persos: { col: col([-.5, -.2], .8), chouette: chouette([-.5, -.05, .8]), roi: roi([.65, 0]) }, // 2. Voter, c'est quoi ?
      script: [
        { plan: [[-.85, 0, 1.3], [.95, 0, 1]], type: 'taille' }, { regarde: 'chouette', vers: 0 }, { son: son('animal'), v: .4 }, { dit: 'c1', a: false, pause: .4 }, { plan: ['roi'], type: 'taille', angle: 4 }, { dit: 'k2', a: false, pause: .4 }, { plan: [[-.85, 0, 1.3], [.95, 0, 1]], type: 'taille' }, { mot: 'Démocratie', sur: 'roi', d: 3, fond: '#ffe07a' }, { regarde: 'roi', vers: 'chouette' }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...ville, persos: { col: col([.05, -.6], .85), chouette: chouette([.05, -.45, .85]), a: A([-1, .05]), b: B([-.5, -.15]), roi: roi([1.05, 0]), soupe: soupe([.15, .4]) }, // 3. Qui veut de la soupe de cailloux ?
      script: [
        { plan: [[-1.2, .1, 1.1], [1.2, .1, 1.2]], type: 'taille' }, { dit: 'c2', a: false, pause: .9 }, { regarde: 'a', vers: 'b' }, { regarde: 'b', vers: 'a' }, { dit: 'n4', a: false, pause: .3 }, { plan: ['roi'], type: 'taille' }, { va: 'roi', a: [.75, .2], d: .5 }, { regarde: 'roi', vers: 'soupe', retard: .5 }, { regarde: 'roi', vers: 0, retard: 1.2 }, { attend: .8 }, { dit: 'k3', a: false, pause: .6 }, { plan: [[-1.2, .1, 1.1], [1.2, .1, 1.2]], type: 'taille' }, { humeur: ['a', 'b'], est: 'joie' }, { attend: .9 },
      ] },
    { ...ville, persos: { chrysis: gens('chrysis', [.45, 0], { humeur: 'triste' }), col: col([1.15, -.6], 1.6), lina: eleve('lina', [-2.3, .1]) }, // 4. Une main dans une poche
      script: [
        { plan: [[-.9, .1, 1], [.85, 0, 1.1]], type: 'taille' }, { dit: 'n3', a: false, pause: .3 }, { va: 'lina', a: [-.5, .1], d: 1.3 }, { attend: 1.3 }, { regarde: 'lina', vers: 'chrysis' }, { plan: ['chrysis'], type: 'taille' }, { regarde: 'chrysis', vers: 0 }, { dit: 'x1', a: false, pause: .4 }, { regarde: 'chrysis', vers: 'lina' }, { dit: 'x2', a: 'lina', pause: .5 }, { plan: ['lina', 'chrysis'], type: 'taille', avance: .12 }, { dit: 'l1', a: 'chrysis', geste: 'S_Tend', pause: .3 }, { humeur: 'chrysis', est: 'content' }, { humeur: 'chrysis', est: 'joie' }, { humeur: 'chrysis', est: 'leve' }, { attend: .9 },
      ] },
    { ...soir, persos: { chrysis: gens('chrysis', [0, 0], { humeur: 'leve' }), chouette: chouette([.75, -.05, .8]), col: col([.75, -.2], .8), lina: eleve('lina', [-.8, .1], joie) }, // 5. Beaucoup d'avance
      script: [
        { fx: 'lucioles' }, { plan: [[-1, .1, 1], [.95, 0, 1.2]], type: 'taille', avance: .12 }, { dit: 'n5', a: false, pause: .5 }, { fx: 'halo', sur: 'chrysis', y: 1.5, R: 3, d: 5 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'chrysis', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 9 : le chaudron du forgeron celte', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
