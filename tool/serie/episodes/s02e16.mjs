// Saison 2, épisode 16 : Le peintre qui voulait voler (leçon 56 : la Renaissance).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const atelier = { decor: decor('laboratoire', .6) }, riv = { decor: decor('riviere', .6) }, soir = { decor: decor('riviere', .6, { teinte: '#d9ccf5' }) }, mac = (p, h = .85) => ob('machine46', p, h, { tetu: true, droit: true }), leo = (p, o) => gens('leonard', p, o), col = (p, h = .34) => bete('colombe', h, p)
export default {
  titre: 'Le peintre qui voulait voler', voix: REPLIQUES + '/s02e16', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Léonard': 'leo', 'La Colombe': 'col', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...atelier, fondu: .6, debut: .8, persos: { leo: leo([-.75, .1]), mac: mac([.35, .05]) }, // 1. Il ne manque que le départ
      script: [
        { titre: 'Le peintre qui voulait voler', petit: 'L\'école de Riko · Saison 2 · Épisode 16', d: 3.8 }, { plan: [[-1.1, .1, 1.2], [1.1, .1, 1.2]], type: 'moyen', avance: .2 }, { regarde: 'leo', vers: 'mac' }, { humeur: 'leo', est: 'travaille' }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { humeur: 'leo', est: 'content' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['leo'], type: 'taille' }, { regarde: 'leo', vers: 0 }, { humeur: 'leo', est: 'tend' }, { dit: 'e1', a: false, pause: .5 },
      ] },
    { ...atelier, persos: { leo: leo([-.7, .1]), mac: mac([.55, -.1]), table: ob('colonne40', [.0, .45], .42), col: col([.0, .45, .43]) }, // 2. Il faut sauter
      script: [
        { plan: [[-1, .1, 1.1], [.95, .1, 1.1]], type: 'taille' }, { regarde: 'col', vers: 'leo' }, { son: son('animal'), v: .3 }, { attend: .4 }, { regarde: 'col', vers: 0 }, { regarde: 'leo', vers: 'col' }, { plan: [[-.4, .45, .85], [.4, .45, .85]], type: 'taille', angle: 3 }, { dit: 'c1', a: false, pause: .5 }, { plan: [[-1, .1, 1.7], [.95, .1, 1.7]], type: 'taille' }, { son: son('vent', 'effets'), v: .5 }, { humeur: 'mac', est: 'vole' }, { va: 'mac', a: [.55, -.1, .8], d: 1 }, { va: 'mac', a: [2.4, -.3, 1.7], d: 1.4, retard: 1 }, { humeur: 'leo', est: 'surpris' }, { attend: .7 }, { plan: ['leo'], type: 'taille' }, { regarde: 'leo', vers: 0 }, { dit: 'e2', a: false, pause: .4 },
      ] },
    { ...riv, persos: { mac: mac([-1.6, -.5, 1.0], .75), col: col([-2.2, -.2, 1.1], .32), lina: eleve('lina', [-.6, .25]), noe: eleve('noe', [.35, .25]) }, // 3. Et elle sourit
      script: [
        { humeur: 'mac', est: 'vole' }, { plan: [[-1.1, 0, 2], [1.1, 0, 2]], type: 'taille' }, { va: 'mac', a: [.2, -.5, 1.25], d: 2.4 }, { va: 'mac', a: [1.0, -.5, 1.05], d: 3, retard: 2.4 }, { son: son('vent', 'effets'), v: .4 }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'joie' }, { attend: .9 }, { dit: 'o1', a: false, geste: 'MontrerEnHaut', pause: .4 }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'MontrerEnHaut', pause: .2 }, { va: 'col', a: [.35, -.15, 1.35], d: 1.4 }, { va: 'col', a: [1.0, -.3, 1.75], d: 1, retard: 1.4 }, { va: 'mac', a: [.2, -.4, .7], d: 1.6, retard: 1.2 }, { attend: 2.8 },
      ] },
    { ...soir, persos: { mac: mac([.75, .0], .75), leo: leo([-.15, .1]), col: col([1.2, .45], .3), lina: eleve('lina', [-.85, .15], joie), noe: eleve('noe', [-1.35, .4], joie) }, // 4. Je note
      script: [
        { humeur: 'mac', est: 'pose' }, { plan: [[-1.5, .2, 1.1], [1.35, .1, 1.1]], type: 'taille', avance: .12 }, { regarde: 'leo', vers: 'mac' }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'leo', vers: 0 }, { humeur: 'leo', est: 'joie' }, { dit: 'e3', a: false, pause: .5 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'mac', y: 1.3, R: 3, d: 5 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'leo', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 17 : le roi qui voulait être un soleil', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
