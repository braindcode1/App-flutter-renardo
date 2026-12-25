// Saison 2, épisode 22 : Les noms sur les écoles (leçon 63 : l'école gratuite et obligatoire).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const cour = { decor: decor('village-champignons', .6) }, soir = { decor: decor('village-champignons', .6, { teinte: '#d9ccf5' }) }, eco = (p, h = 1.55, o = {}) => ob('ecole63', p, h, o), let_ = (l, c, p, o = {}, h = .3) => ob('lettre63', p, h, { l, c, ...o }), pie = (p, h = .62, o = {}) => ob('pie63', p, h, o)
export default {
  titre: 'Les noms sur les écoles', voix: REPLIQUES + '/s02e22', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', "L'École": 'eco', 'La Pie': 'pie', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...cour, fondu: .6, debut: .8, persos: { eco: eco([0, -.4]), a: let_('A', '#e8574a', [-.85, .6], { penche: .3 }), i: let_('I', '#4f8fc4', [-.35, .8], { penche: -.4 }), e: let_('E', '#5fa86a', [.4, .7], { penche: .5 }), u: let_('U', '#8f6fc4', [.9, .55], { penche: -.2 }) }, // 1. Il a plu des lettres
      script: [
        { titre: 'Les noms sur les écoles', petit: 'L\'école de Riko · Saison 2 · Épisode 22', d: 3.8 }, { plan: [[-1.1, .1, 1.5], [1.1, .1, 1.5]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['eco'], type: 'taille' }, { dit: 'e1', a: false, pause: .6 },
      ] },
    { ...cour, persos: { eco: eco([.45, -.7]), lina: eleve('lina', [-2.4, .2]), noe: eleve('noe', [-2.9, .4]), i: let_('I', '#4f8fc4', [.35, .75], { penche: -.4 }), u: let_('U', '#8f6fc4', [.9, .55], { penche: .3 }) }, // 2. Une savante
      script: [
        { plan: [[-1.35, .1, 1.4], [1.15, -.2, 1.4]], type: 'taille' }, { va: 'lina', a: [-.5, .25], d: 1.5 }, { va: 'noe', a: [-1.1, .4], d: 1.5 }, { attend: 1.5 }, { regarde: 'lina', vers: 'eco' }, { plan: ['lina'], type: 'taille' }, { regarde: 'lina', vers: 0, retard: .3 }, { dit: 'l1', a: false, geste: 'S_Parle2', pause: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'JeNeSaisPas', pause: .6 },
      ] },
    { ...cour, persos: { pie: pie([.4, .2], .8), lina: eleve('lina', [-.65, .1]) }, // 3. Je croyais que c'était une lune
      script: [
        { plan: [[-.95, .1, 1.2], [.9, .1, 1.2]], type: 'taille' }, { regarde: 'lina', vers: 'pie' }, { attend: .5 }, { plan: ['pie'], type: 'taille' }, { regarde: 'pie', vers: 0 }, { dit: 'p1', a: false, pause: .1 }, { humeur: 'pie', est: 'rend' }, { son: son('carte'), v: .5 }, { plan: [[-.95, .1, 1.2], [.9, .1, 1.2]], type: 'taille' }, { humeur: 'lina', est: 'joie' }, { attend: 1.1 },
      ] },
    { ...cour, persos: { eco: eco([0, -.35]), lina: eleve('lina', [-1.05, .5]), noe: eleve('noe', [1.05, .5]) }, // 4. Gratuite et obligatoire
      script: [
        { plan: [[-1.1, .1, 1.5], [1.1, .1, 1.5]], type: 'taille', avance: .1 }, { regarde: 'lina', vers: 'eco' }, { regarde: 'noe', vers: 'eco' }, { dit: 'n3', a: false, pause: .3 }, { dit: 'n2', a: false, pause: .4 }, { humeur: 'eco', est: 'nom' }, { son: son('etoile-3'), v: .6 }, { fx: 'confettis' }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { humeur: ['lina', 'noe'], est: 'joie' }, { attend: .8 }, { plan: ['eco'], type: 'taille' }, { dit: 'e2', a: false, pause: .6 },
      ] },
    { ...soir, persos: { eco: eco([.15, -.6], 1.6, { etat: 'nom' }), pie: pie([.95, .3], .55, { lettre: false }), lina: eleve('lina', [-.55, .3], joie), noe: eleve('noe', [-1.1, .45], joie) }, // 5. Une photo de classe
      script: [
        { fx: 'lucioles' }, { plan: [[-1.35, .1, 1.5], [1.25, .1, 1.5]], type: 'taille', avance: .12 }, { dit: 'n4', a: false, pause: .4 }, { fx: 'halo', sur: 'eco', y: 1.5, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 23 : le train qui prenait son élan', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
