// Saison 4, épisode 17 : Les tournesols de minuit (leçon 265 : Van Gogh, beaucoup de jaune, la peinture en épaisseur, des coups de pinceau visibles ; peints pour la chambre de son ami).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const nuit = { ton: 'nuit', decor: decor('potager', .6, { teinte: '#7f8cd0' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e17', place, o), ...t != null ? { taille: t } : {} }), tab = (place, o) => O('tournesols', place, { humeur: o }), pin = (sur, main = 'D') => ({ ...objet('pinceau_s04e15', [0, 0], { sur, main, prise: .2, couleur: '#ffc21a' }), taille: .85 })
export default {
  titre: 'Les tournesols de minuit', voix: REPLIQUES + '/s04e17', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Tournesols: 'tab', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { tab: tab([.3, -.3], 'fane'), lina: eleve('lina', [-1.9, .1]), noe: eleve('noe', [-2.5, -.05]) }, // 1. Ils ont fané
      script: [
        { titre: 'Les tournesols de minuit', petit: 'L\'école de Riko · Saison 4 · Épisode 17', d: 4 }, { fx: 'lucioles' }, { plan: ['tab'], type: 'moyen', avance: .25 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'lina', a: [-.75, .1], d: 1.6 }, { va: 'noe', a: [-1.4, -.05], d: 1.6 }, { plan: ['noe', 'lina', 'tab'], type: 'taille', suit: true }, { attend: 1.6 }, { regarde: 'lina', vers: 'tab' }, { regarde: 'noe', vers: 'tab' }, { humeur: ['lina', 'noe'], est: 'triste' }, { plan: ['tab'], type: 'moyen', zoom: .75, dy: .2, avance: .1 }, { dit: 't1', a: false, pause: .5 },
      ] },
    { ...nuit, persos: { tab: tab([.35, -.3], 'fane'), lina: eleve('lina', [-.65, .1]), pin: pin('lina'), noe: eleve('noe', [-1.35, -.05]) }, // 2. Sans dépasser
      script: [
        { fx: 'lucioles' }, { regarde: 'lina', vers: 'tab' }, { regarde: 'noe', vers: 'tab' }, { plan: ['noe', 'lina', 'tab'], type: 'taille' }, { dit: 'n2', a: false, pause: .2 }, { geste: 'lina', nom: 'S_Parle1', d: 3.4 }, { dit: 'l1', a: 'tab', pause: .1 }, { humeur: 'tab', est: 'plat' }, { son: son('construit'), v: .4 }, { attend: 1.5 }, { plan: ['tab'], type: 'moyen', zoom: .75, dy: .2 }, { dit: 't2', a: false, pause: .5 }, { regarde: 'lina', vers: 8 }, { humeur: 'lina', est: 'triste' }, { plan: ['lina'], type: 'taille' }, { geste: 'lina', nom: 'Triste' }, { attend: 1.4 },
      ] },
    { ...nuit, persos: { pot: O('potpeinture', [.12, .45], {}), tab: tab([.75, -.45], 'plat'), noe: eleve('noe', [-1.6, .3]), lina: eleve('lina', [-.8, -.1]) }, // 3. Tout le pot
      script: [
        { fx: 'lucioles' }, { regarde: 'lina', vers: 'tab' }, { va: 'noe', a: [-.18, .35], d: 1.3 }, { plan: ['lina', 'noe', 'pot'], type: 'taille', suit: true }, { attend: 1.25 }, { humeur: 'pot', est: 'tombe' }, { son: son('tampon'), v: .7 }, { humeur: 'noe', est: 'surpris' }, { attend: .5 }, { regarde: 'noe', vers: 5 }, { dit: 'o1', a: false, geste: 'Timide', pause: .2 }, { plan: ['pot'], type: 'large', haut: .15 }, { dit: 'o2', a: false, pause: .4 }, { regarde: 'lina', vers: 'pot' }, { humeur: 'lina', est: 'joie' }, { plan: ['lina', 'noe', 'pot'], type: 'taille' }, { dit: 'l2', a: 'pot', geste: 'Idee', pause: .3 },
      ] },
    { ...nuit, persos: { tab: tab([.35, -.3], 'plat'), lina: eleve('lina', [-.65, .1], joie), pin: pin('lina') }, // 4. En épaisseur
      script: [
        { fx: 'lucioles' }, { regarde: 'lina', vers: 8 }, { plan: ['lina', 'tab'], type: 'taille' }, { dit: 'l3', a: false, geste: 'S_Parle2', pause: .1 }, { regarde: 'lina', vers: 'tab' }, { geste: 'lina', nom: 'S_Parle2', d: 7 }, { attend: .4 }, { humeur: 'tab', est: 'vif' }, { son: son('etoile-3'), v: .5 }, { fx: 'poussiere', sur: 'tab', R: 1, h: 1.4, n: 50, d: 4 }, { attend: 1 }, { plan: ['tab'], type: 'moyen', zoom: .7, dy: .25, avance: .15 }, { dit: 'n3', a: false, pause: .6 },
      ] },
    { ...nuit, persos: { tab: tab([.55, -.3], 'vif'), noe: eleve('noe', [-.4, .1]), lina: eleve('lina', [-1.05, -.05]) }, // 5. Pour un ami
      script: [
        { fx: 'lucioles' }, { regarde: 'noe', vers: 'tab' }, { regarde: 'lina', vers: 'tab' }, { plan: ['lina', 'noe', 'tab'], type: 'taille', avance: .1 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['tab'], type: 'moyen', zoom: .7, dy: .25 }, { dit: 't3', a: false, pause: .3 }, { son: son('etoile-1'), v: .4 }, { regarde: 'noe', vers: 8 }, { humeur: ['noe', 'lina'], est: 'joie' }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Coeur', pause: .3 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'noe'], type: 'taille' }, { geste: 'lina', nom: 'S_Tend' }, { fx: 'coeur', sur: 'noe', y: .9, d: 1.6 }, { attend: 1.6 },
      ] },
    { ...nuit, persos: { tab: tab([0, -.5], 'vif'), noe: eleve('noe', [.95, .1], joie), lina: eleve('lina', [-.95, .1], joie) }, // 6. Un peu de vent
      script: [
        { fx: 'lucioles' }, { regarde: 'noe', vers: 'tab' }, { regarde: 'lina', vers: 'tab' }, { son: effet('vent'), v: .35 }, { fx: 'poussiere', sur: 'tab', R: 1.8, h: 1.4, n: 50, couleur: '#ffd95a', dz: -.4 }, { plan: ['lina', 'tab', 'noe'], type: 'moyen', avance: .12 }, { dit: 'n5', a: false, pause: .5 }, { fx: 'halo', sur: 'tab', y: 1.2, R: 3.6, o: .4 }, { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: -8 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Hourra' }, { geste: 'lina', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 18 : le pont vert et les nénuphars', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
