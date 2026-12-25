// Saison 2, épisode 27 : La boussole amoureuse du nord (leçon 301 : les points cardinaux).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const foret = { decor: decor('foret-automne', .6) }, pal = { decor: decor('chateau-brumes', .6, { teinte: '#d9ccf5' }) }, bou = (p, h = .7) => ob('boussole48', p, h), brou = (p, h = .6, o = {}) => ({ ...chose('vilain-nuage', h, p), tetu: false, borne: 60, flotte: .05, ...o })
export default {
  titre: 'La boussole amoureuse du nord', voix: REPLIQUES + '/s02e27', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'La Boussole': 'bou', 'Petit Brouillard': 'brou', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...foret, fondu: .6, debut: .8, persos: { bou: bou([0, .3], .85) }, // 1. Il a un pôle magnifique
      script: [
        { titre: 'La boussole amoureuse du nord', petit: 'L\'école de Riko · Saison 2 · Épisode 27', d: 3.8 }, { plan: [[-.85, .2, 1], [.85, .2, 1]], type: 'moyen', avance: .2 }, { humeur: 'bou', est: 'calme' }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['bou'], type: 'taille' }, { regarde: 'bou', vers: 0 }, { dit: 'b1', a: false, pause: .5 },
      ] },
    { ...foret, persos: { brou: brou([2.6, -.1, .6], .62), noe: eleve('noe', [-.6, .2]) }, // 2. Moi, je suis partout
      script: [
        { fx: 'brume' }, { plan: [[-1, .1, 1.3], [1.05, .1, 1.3]], type: 'taille' }, { va: 'brou', a: [.6, -.05, .55], d: 1.6 }, { attend: 1.6 }, { regarde: 'noe', vers: 'brou' }, { regarde: 'brou', vers: 0 }, { dit: 'p1', a: false, pause: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: [-2, 0] }, { regarde: 'noe', vers: [2, 0], retard: .5 }, { regarde: 'noe', vers: 0, retard: 1 }, { attend: 1.2 }, { dit: 'o1', a: false, geste: 'JeNeSaisPas', pause: .5 },
      ] },
    { ...foret, persos: { bou: bou([.6, .35], .75), lina: eleve('lina', [-.55, .15]) }, // 3. Le nord, jamais
      script: [
        { humeur: 'bou', est: 'calme' }, { plan: [[-.95, .1, 1.3], [1, .1, 1.3]], type: 'taille', avance: .1 }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'PresenterAGauche', pause: .4 }, { regarde: 'lina', vers: 'bou' }, { mot: 'Est', sur: 'bou', d: 2.2, fond: '#fff0b8' }, { mot: 'Nord', sur: 'bou', d: 2.4, fond: '#ffd9e2', retard: 3 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['bou'], type: 'taille' }, { dit: 'b2', a: false, pause: .5 },
      ] },
    { ...pal, persos: { brou: brou([1.05, -.5, 1.1], .4), bou: bou([.6, .4], .6), lina: eleve('lina', [-.4, .15], joie), noe: eleve('noe', [-1, .35], joie) }, // 4. Derrière, un palais
      script: [
        { humeur: 'bou', est: 'calme' }, { fx: 'brume', d: 4 }, { plan: [[-1.3, .1, 1.5], [1.2, .1, 1.5]], type: 'taille', avance: .12 }, { va: 'brou', a: [1.75, -.7, 1.3], d: 5 }, { dit: 'n3', a: false, pause: .4 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'bou', y: 1.3, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 28 : le tableau par la fenêtre', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
