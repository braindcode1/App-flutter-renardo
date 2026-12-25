// Saison 2, épisode 21 : Le chapeau de l'Empereur (leçon 62 : Napoléon).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const bib = { decor: decor('bibliotheque', .6) }, soir = { decor: decor('bibliotheque', .6, { teinte: '#d9ccf5' }) }, cha = (p, o = {}, h = 1.0) => ob('chaise62', p, h, o), chap = (p, h = .42, o = {}) => ob('chapeau62', p, h, o)
export default {
  titre: 'Le chapeau de l\'Empereur', voix: REPLIQUES + '/s02e21', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Chapeau': 'chap', 'La Chaise': 'c1', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...bib, fondu: .6, debut: .8, persos: { c0: cha([0, .25], { face: false }), chap: chap([0, .3, .5]), c1: cha([-.8, -.1], { d: 1 }), c2: cha([.8, -.1], { d: 2, c: '#b87a4a', t: '#5f8fc4' }) }, // 1. De travers, sur une chaise
      script: [
        { titre: 'Le chapeau de l\'Empereur', petit: 'L\'école de Riko · Saison 2 · Épisode 21', d: 3.8 }, { plan: [[-1.15, .1, 1.1], [1.15, .1, 1.1]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['chap'], type: 'taille', zoom: .8 }, { regarde: 'chap', vers: 0 }, { dit: 'k1', a: false, pause: .3 }, { plan: [[-1.15, .1, 1.2], [1.15, .1, 1.2]], type: 'taille' }, { son: son('tampon'), v: .5 }, { humeur: ['c1', 'c2'], est: 'rang' }, { va: 'c1', a: [-.75, .25], d: .5 }, { va: 'c2', a: [.75, .25], d: .5 }, { attend: 1 }, { plan: ['c1'], type: 'taille' }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { ...bib, persos: { c0: cha([.6, .15], { face: false }), chap: chap([.6, .2, .5]), lina: eleve('lina', [-2.4, .1]), noe: eleve('noe', [-2.9, .3]) }, // 2. Il y avait quelqu'un, dessous
      script: [
        { plan: [[-1.3, .1, 1.3], [1.15, .1, 1.3]], type: 'taille' }, { va: 'lina', a: [-.35, .1], d: 1.5 }, { va: 'noe', a: [-.95, .3], d: 1.6 }, { attend: 1.4 }, { regarde: 'noe', vers: 'chap' }, { dit: 'o1', a: 'chap', geste: 'MontrerDoigt', pause: .4 }, { plan: ['chap'], type: 'taille', zoom: .8 }, { dit: 'k2', a: false, pause: .5 }, { plan: ['lina', 'chap'], type: 'taille' }, { regarde: 'lina', vers: 'chap' }, { dit: 'l1', a: 'chap', geste: 'Reflechir', pause: .6 },
      ] },
    { ...bib, persos: { livre: ob('livre5', [-.15, -.35], .3), chap: chap([.6, .3], .5), lina: eleve('lina', [-1.15, .2]) }, // 3. Des lois, et des guerres
      script: [
        { plan: [[-1.2, .1, 1.1], [1.15, .1, 1.1]], type: 'taille', avance: .1 }, { regarde: 'lina', vers: 'livre' }, { dit: 'n2', a: false, pause: .4 }, { son: son('papier'), v: .6 }, { fx: 'halo', sur: 'livre', y: .5, R: 2.2, couleur: '#ffd76a', d: 4 }, { dit: 'n3', a: false, pause: .4 }, { plan: ['chap'], type: 'taille', zoom: .8 }, { dit: 'k3', a: false, pause: .2 }, { humeur: 'chap', est: 'dort' }, { attend: 1.3 },
      ] },
    { ...soir, persos: { livre: ob('livre5', [.15, -.5], .28), chap: chap([.15, .35], .42, { humeur: 'dort' }), c1: cha([.85, .0], { d: 1 }), lina: eleve('lina', [-.6, .1], joie), noe: eleve('noe', [-1.15, .3], joie) }, // 4. Les chaises se rassoient
      script: [
        { humeur: 'chap', est: 'dort' }, { fx: 'lucioles' }, { plan: [[-1.4, .1, 1.2], [1.2, .1, 1.2]], type: 'taille', avance: .12 }, { dit: 'n4', a: false, pause: .4 }, { fx: 'halo', sur: 'livre', y: 1.3, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 22 : les noms sur les écoles', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
