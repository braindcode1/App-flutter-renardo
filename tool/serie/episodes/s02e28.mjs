// Saison 2, épisode 28 : Le tableau par la fenêtre (leçon 306 : lire un paysage).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const pre = { decor: decor('montagne', .6) }, soir = { decor: decor('montagne', .6, { teinte: '#d9ccf5' }) }, mon = (p, h = .8, o = {}) => ob('montagne71', p, h, o), mai = (p, h = .5, o = {}) => ob('maison71', p, h, { tetu: true, ...o }), fen = p => ob('fenetre71', p, 1.85, { tetu: true }), arb = (p, h = 1) => chose('feuillu-1', h, p), roi = (p, o) => chose('vilain-caillou', .75, p, o)
export default {
  titre: 'Le tableau par la fenêtre', voix: REPLIQUES + '/s02e28', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', 'La Montagne': 'mon', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...pre, fondu: .6, debut: .8, persos: { fen: fen([0, .1]), ch: ob('chaise62', [0, -.35], .85, { face: false }), mon: mon([0, -.3, .42], .72), arb: arb([-.55, -.5], .8), m1: mai([.55, -.35], .4) }, // 1. Tout au même endroit
      script: [
        { titre: 'Le tableau par la fenêtre', petit: 'L\'école de Riko · Saison 2 · Épisode 28', d: 3.8 }, { plan: [[-1.15, .1, 1.8], [1.15, .1, 1.8]], type: 'moyen', avance: .2 }, { humeur: 'ch', est: 'ecrase' }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['mon'], type: 'taille' }, { regarde: 'mon', vers: 0 }, { dit: 'm1', a: false, pause: .6 },
      ] },
    { ...pre, persos: { roi: roi([.55, .15]), noe: eleve('noe', [-.65, .2]) }, // 2. Il a peur que les choses partent
      script: [
        { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { dit: 'k1', a: false, pause: .5 }, { plan: [[-1, .1, 1.3], [1.05, .1, 1.3]], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Coeur', pause: .6 },
      ] },
    { ...pre, persos: { arb: arb([.95, .3], 1.35), m1: mai([.35, -1.1], .55), m2: mai([.0, -1.3], .5, { c: '#e8c9a0', t: '#5f8fb5' }), mon: mon([-.2, -.5], .8), lina: eleve('lina', [-.75, .35]) }, // 3. Du plus près au plus loin
      script: [
        { plan: [[-1.1, .1, 1.5], [1.2, .1, 1.5]], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'n2', a: false, pause: .3 }, { va: 'mon', a: [-.55, -3.2], d: 3.5, retard: 2.6 }, { taille: 'mon', a: 1.9, d: 3.5, retard: 2.6 }, { mot: '1er plan', sur: 'arb', d: 2, fond: '#d6f5d0' }, { mot: '2e plan', sur: 'm1', d: 2, fond: '#fff0b8', retard: 1.9 }, { mot: 'Arrière-plan', sur: 'mon', d: 2.4, fond: '#cfeaff', retard: 4 }, { dit: 'l1', a: false, geste: 'PresenterAGauche', pause: .8 }, { plan: ['mon'], type: 'moyen' }, { regarde: 'mon', vers: 0 }, { dit: 'm2', a: false, pause: .6 },
      ] },
    { ...soir, persos: { arb: arb([1.15, -.1], 1.4), mon: mon([.35, -2.2], 1.5), roi: roi([.6, .2], { humeur: 'joie' }), lina: eleve('lina', [-.4, .2], joie), noe: eleve('noe', [-1, .4], joie) }, // 4. Tout au fond, une fenêtre
      script: [
        { fx: 'lucioles' }, { plan: [[-1.3, .1, 1.4], [1.25, .1, 1.4]], type: 'taille', avance: .12 }, { dit: 'n3', a: false, pause: .4 }, { fx: 'halo', sur: 'mon', y: 1, R: 3, d: 7 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 29 : la colère de la montagne', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
