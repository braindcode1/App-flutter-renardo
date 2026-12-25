// Saison 2, épisode 4 : Le premier jardin du monde (leçon 49 : le Néolithique, cultiver, élever, bâtir).
import { decor, eleve, objet, bete, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const champ = { decor: decor('montagne', .6) }, joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), grain = (p, o = {}) => ob('grain34', p, .34, { dodo: 1.1, ...o })
export default {
  titre: 'Le premier jardin du monde', voix: REPLIQUES + '/s02e04', musique: musique('monde'), volume: .3,
  qui: { Narrateur: '-', Tamar: 'tamar', Lina: 'lina', 'Noé': 'noe', 'Petit Grain': 'g', Biquette: 'biq', 'Solène': 'solene' },
  scenes: [
    { ...champ, fondu: .6, debut: .8, persos: { tamar: gens('tamar', [-1.6, .1]), g: grain([.55, .5]) }, // 1. Regarder par terre
      script: [
        { titre: 'Le premier jardin du monde', petit: 'L\'école de Riko · Saison 2 · Épisode 4', d: 3.8 }, { va: 'tamar', a: [-.35, .1], d: 3 }, { plan: [[-.85, .1, 1.1], [.85, .1, 1.1]], type: 'moyen', avance: .2 }, { attend: 3.4 }, { regarde: 'tamar', vers: 'g' }, { dit: 'n1', a: false, pause: .4 }, { plan: ['tamar'], type: 'taille' }, { regarde: 'tamar', vers: 0 }, { humeur: 'tamar', est: 'coeur' }, { dit: 't1', a: false, pause: .5 },
      ] },
    { ...champ, persos: { g: grain([0, .45], { h: .42 }), noe: eleve('noe', [-.75, -.05]), lina: eleve('lina', [.75, -.05]), biq: bete('chevre', .95, [1.75, -.3]) }, // 2. Pas une tartine
      script: [
        { regarde: 'noe', vers: 'g' }, { regarde: 'lina', vers: 'g' }, { regarde: 'biq', vers: 'g' }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Surpris', pause: .3 }, { plan: ['g'], type: 'taille' }, { humeur: 'g', est: 'peur' }, { dit: 'g1', a: false, pause: .4 }, { va: 'biq', a: [.95, .1], d: .9 }, { plan: [[-.9, 0, 1], [.95, 0, 1.1]], type: 'taille' }, { va: 'lina', a: [-1.4, -.4], d: .8 }, { attend: 1 }, { plan: ['biq'], type: 'taille' }, { regarde: 'biq', vers: 0 }, { dit: 'b1', a: false, pause: .5 },
      ] },
    { ...champ, persos: { lina: eleve('lina', [-.5, .05]), tamar: gens('tamar', [.5, .05]), g: grain([0, .6]) }, // 3. Une bouchée ou un champ
      script: [
        { regarde: 'lina', vers: 'tamar' }, { regarde: 'tamar', vers: 'lina' }, { plan: ['lina', 'tamar'], type: 'taille' }, { dit: 'l1', a: 'tamar', geste: 'Idee', pause: .3 }, { plan: ['tamar'], type: 'taille' }, { humeur: 'tamar', est: 'triste' }, { dit: 't2', a: false, pause: .5 },
      ] },
    { ...champ, persos: { noe: eleve('noe', [-.45, .1], { humeur: 'triste' }), pain: ob('tartine16', [-.2, .4, .45], .11), tamar: gens('tamar', [.65, .1]) }, // 4. La tartine
      script: [
        { plan: ['noe'], type: 'taille' }, { dit: 'n4', a: false, pause: .4 }, { regarde: 'noe', vers: 'tamar' }, { plan: ['noe', 'tamar'], type: 'taille' }, { va: 'pain', a: [.35, .45, .42], d: 1.2, retard: 1.6 }, { humeur: 'tamar', est: 'tend', retard: 1.4 }, { dit: 'o2', a: 'tamar', geste: 'S_Tend', pause: .3 }, { humeur: 'tamar', est: 'joie' }, { fx: 'coeur', sur: 'tamar', d: 1.8, R: .6 }, { attend: 1.4 },
      ] },
    { ...champ, persos: { g: grain([0, .35], { h: .42 }), ble: ob('ble34', [0, 0], .85, { cache: true }), tamar: gens('tamar', [-1.15, -.1]), lina: eleve('lina', [1.15, -.1]) }, // 5. Vous me raconterez le printemps
      script: [
        { regarde: 'tamar', vers: 'g' }, { regarde: 'lina', vers: 'g' }, { plan: ['g'], type: 'taille' }, { dit: 'g2', a: false, pause: .3 }, { va: 'g', a: [0, .35, -.6], d: 1.2 }, { son: son('tampon'), v: .4, retard: .9 }, { plan: ['tamar', 'g', 'lina'], type: 'taille' }, { attend: 1.2 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Cultiver', sur: 'tamar', d: 2.6, fond: '#cdf5b4' }, { dit: 'n2', a: false, pause: .3 }, { humeur: 'ble', est: 'pousse' }, { son: son('etoile-3'), v: .5 }, { humeur: 'tamar', est: 'leve' }, { humeur: ['tamar', 'lina'], est: 'joie' }, { geste: 'lina', nom: 'Hourra', d: 2.2 }, { attend: 2.3 }, { va: 'g', a: [0, .75, 0], d: .5 }, { humeur: 'g', est: 'joie' }, { plan: ['g'], type: 'moyen', retard: .3 }, { attend: .5 }, { dit: 'g3', a: false, pause: .5 },
      ] },
    { ...champ, persos: { tamar: gens('tamar', [-.3, .2]), ble: ob('ble34', [.7, -.3], .75), h: ob('hutte34', [-.95, -.8], 1.7, { taille: 0 }) }, // 6. La moitié pour demain
      script: [
        { plan: [[-1.1, -.2, 1.5], [1.1, -.2, 1.3]], type: 'taille' }, { regarde: 'tamar', vers: 0 }, { humeur: 'tamar', est: 'tend' }, { dit: 't3', a: false, pause: .4 }, { regarde: 'tamar', vers: 'h' }, { humeur: 'tamar', est: 'travaille' }, { son: son('tampon'), v: .4, retard: .2 }, { son: son('tampon'), v: .4, retard: .7 }, { taille: 'h', a: 1, d: 1.2, retard: .3 }, { attend: 1.2 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...champ, persos: { h: ob('hutte34', [-.15, -.9], 1.7), tamar: gens('tamar', [-.55, .05], joie), ble: ob('ble34', [1.35, -.8], .75, { l: 1 }), noe: eleve('noe', [.15, .05], joie), lina: eleve('lina', [.85, .05], joie), biq: bete('chevre', .85, [-1.3, -.2]) }, // 7. Quelqu'un à attendre
      script: [
        { plan: [[-1.35, -.1, 1.5], [1.05, -.1, 1.5]], type: 'taille', avance: .1 }, { regarde: 'tamar', vers: 'noe' }, { regarde: 'noe', vers: 'tamar' }, { dit: 'n5', a: false, pause: .5 }, { regarde: 'noe', vers: 0 }, { regarde: 'tamar', vers: 0 }, { fx: 'halo', sur: 'h', y: 1.8, R: 3, d: 5 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'tamar', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 5 : la lettre dans l\'argile', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
