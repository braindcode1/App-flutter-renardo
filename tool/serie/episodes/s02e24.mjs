// Saison 2, épisode 24 : L'horloge sans aiguilles (leçon 68 : mesurer le temps).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const por = { decor: decor('portail-temps', .6) }, soir = { decor: decor('portail-temps', .6, { teinte: '#d9ccf5' }) }, hor = (p, h = 1.6, o = {}) => ob('horloge68', p, h, o), sab = (p, h = .8) => ob('sablier68', p, h)
export default {
  titre: 'L\'horloge sans aiguilles', voix: REPLIQUES + '/s02e24', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', "L'Horloge": 'hor', 'Le Sablier': 'sab', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...por, fondu: .6, debut: .8, persos: { hor: hor([0, .1]) }, // 1. Il est maintenant
      script: [
        { titre: 'L\'horloge sans aiguilles', petit: 'L\'école de Riko · Saison 2 · Épisode 24', d: 3.8 }, { plan: [[-.95, .1, 1.7], [.95, .1, 1.7]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-.45, .1, 1.7], [.45, .1, 1.7]], type: 'taille' }, { regarde: 'hor', vers: 0 }, { dit: 'h1', a: false, pause: .6 },
      ] },
    { ...por, persos: { hor: hor([.75, -.3]), noe: eleve('noe', [-2.4, .2]), g: ob('tartine12', [.05, .6], .2) }, // 2. Et le goûter ?
      script: [
        { plan: [[-1, .1, 1.5], [1.15, .1, 1.5]], type: 'taille' }, { va: 'noe', a: [-.45, .25], d: 1.5 }, { attend: 1.5 }, { regarde: 'noe', vers: 'hor' }, { attend: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'triste' }, { dit: 'o1', a: false, geste: 'JeNeSaisPas', pause: .6 },
      ] },
    { ...por, persos: { sab: sab([.35, .3], .95), hor: hor([1.15, -.4], 1.5), lina: eleve('lina', [-.7, .2]) }, // 3. Je compte par grains
      script: [
        { plan: ['sab'], type: 'taille' }, { regarde: 'sab', vers: 0 }, { dit: 'b1', a: false, pause: .1 }, { humeur: 'sab', est: 'tourne' }, { son: son('carte'), v: .5 }, { attend: 1.1 }, { plan: [[-1, .1, 1.3], [1.2, .1, 1.3]], type: 'taille', avance: .1 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...por, persos: { hor: hor([.3, -.2]), lina: eleve('lina', [-.65, .2]) }, // 4. Tic. Oh. Tac !
      script: [
        { plan: [[-.95, .1, 1.7], [1, .1, 1.7]], type: 'taille' }, { regarde: 'lina', vers: 0 }, { mot: 'Décennie : 10 ans', sur: 'hor', d: 1.8, fond: '#fff0b8' }, { mot: 'Siècle : 100 ans', sur: 'hor', d: 1.8, fond: '#cfeaff', retard: 1.9 }, { mot: 'Millénaire : 1 000', sur: 'hor', d: 2.4, fond: '#ffd9e2', retard: 3.8 }, { dit: 'l1', a: false, geste: 'Compter', pause: .5 }, { regarde: 'lina', vers: 'hor' }, { humeur: 'hor', est: 'aiguilles' }, { son: son('etoile-2'), v: .6 }, { plan: [[-.15, -.1, 1.7], [.75, -.1, 1.7]], type: 'taille' }, { attend: 1.5 }, { dit: 'h2', a: false, pause: .6 },
      ] },
    { ...soir, persos: { hor: hor([.65, -.4], 1.6, { etat: 'aiguilles' }), sab: sab([1.1, .35], .6), t: ob('tartine12', [.2, .6], .2), lina: eleve('lina', [-.45, .15], joie), noe: eleve('noe', [-1.05, .35], joie) }, // 5. À l'heure du goûter
      script: [
        { fx: 'lucioles' }, { plan: [[-1.35, .1, 1.5], [1.3, .1, 1.5]], type: 'taille', avance: .12 }, { dit: 'n3', a: false, pause: .4 }, { fx: 'halo', sur: 'hor', y: 1.4, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 25 : la porte aux lettres romaines', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
