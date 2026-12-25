// Saison 2, épisode 26 : Le géant qui ne trouvait plus sa chaise (leçon 297 : le plan de la classe).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const cl = { decor: decor('ecole-foret', .6) }, soir = { decor: decor('ecole-foret', .6, { teinte: '#d9ccf5' }) }, pup = (p, h = .62, c) => ob('pupitre70', p, h, { c, tetu: true }), geant = (p, o) => gens('geant', p, o), craie = (p, h = .95) => ob('craie70', p, h), plan = (p, h = 1.5, o = {}) => ob('plan70', p, h, o)
export default {
  titre: 'Le géant qui ne trouvait plus sa chaise', voix: REPLIQUES + '/s02e26', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Géant': 'geant', 'La Craie': 'craie', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...cl, fondu: .6, debut: .8, persos: { a: pup([-.7, .3], .5), b: pup([.7, .3], .5, '#c9905a'), c: pup([-.7, -.6], .5, '#c9905a'), d: pup([.7, -.6], .5), geant: geant([0, -1], { humeur: 'triste' }) }, // 1. Où est ma chaise ?
      script: [
        { titre: 'Le géant qui ne trouvait plus sa chaise', petit: 'L\'école de Riko · Saison 2 · Épisode 26', d: 3.8 }, { plan: [[-1.4, 0, 2.3], [1.4, 0, 2.3]], type: 'moyen', avance: .15 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['geant'], type: 'taille' }, { regarde: 'geant', vers: 0 }, { tremble: .02, d: 1 }, { dit: 'g1', a: false, pause: .5 },
      ] },
    { ...cl, persos: { craie: craie([.75, -.1], 1.7), gom: ob('gomme70', [-.75, -.5], .55), noe: eleve('noe', [-.35, .4], { h: .55 }), lina: eleve('lina', [.15, .4], { h: .55 }) }, // 2. Tout petits
      script: [
        { plan: [[-1.3, .1, 1.7], [1.2, .1, 1.7]], type: 'taille', avance: .1 }, { dit: 'n3', a: false, pause: .4 }, { plan: [[-.75, .4, .62], [.15, .4, .62]], type: 'taille' }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 'noe' }, { dit: 'o1', a: false, geste: 'LeverLesBras', pause: .5 },
      ] },
    { ...cl, persos: { plan: plan([.35, -.2]), craie: craie([1.12, .3], .8), lina: eleve('lina', [-.65, .2]) }, // 3. Comme au plafond
      script: [
        { plan: [[-1, .1, 1.5], [1.25, .1, 1.5]], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'MontrerEnHaut', pause: .3 }, { regarde: 'lina', vers: 'plan' }, { humeur: 'plan', est: 'dessine' }, { humeur: 'craie', est: 'use' }, { son: son('papier'), v: .6 }, { regarde: 'craie', vers: 0 }, { dit: 'k1', a: false, pause: .3 }, { plan: [[-.35, -.2, 1.5], [1.05, -.2, 1.5]], type: 'taille' }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...cl, persos: { ch: ob('chaise62', [.35, -.95], 1.35, { face: false }), geant: geant([.35, -.6], { h: 2.1 }), lina: eleve('lina', [-.8, .3], { h: .62 }), noe: eleve('noe', [-1.2, .4], { h: .62 }) }, // 4. Il était assis dessus
      script: [
        { plan: [[-1.4, .1, 2.1], [1.3, 0, 2.1]], type: 'taille' }, { regarde: 'lina', vers: 'geant' }, { regarde: 'noe', vers: 'geant' }, { dit: 'n4', a: false, pause: .3 }, { humeur: 'geant', est: 'surpris' }, { plan: ['geant'], type: 'taille' }, { regarde: 'geant', vers: 0 }, { dit: 'g2', a: false, pause: .6 },
      ] },
    { ...soir, persos: { plan: plan([.45, -.45], 1.45, { etat: 'plein' }), craie: craie([1.1, .35], .6), lina: eleve('lina', [-.45, .2], joie), noe: eleve('noe', [-1.05, .4], joie) }, // 5. Même quand vous êtes grands
      script: [
        { fx: 'lucioles' }, { plan: [[-1.35, .1, 1.5], [1.3, .1, 1.5]], type: 'taille', avance: .12 }, { fx: 'halo', sur: 'plan', y: 1.3, R: 3, d: 6 }, { attend: .4 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 27 : la boussole amoureuse du nord', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
