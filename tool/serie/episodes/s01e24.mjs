// Saison 1, épisode 24 : Le royaume sous nos pieds (leçon 496 : les petites bêtes du sol).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const jardin = { decor: decor('potager', .6) }, sous = { decor: decor('terrier', .6) }, joie = { humeur: 'joie' }
const ver = (p, o = {}) => objet('ver24', p, { h: .9, borne: 40, tetu: false, ...o }), clo = (p, o = {}) => objet('cloporte24', p, { h: .4, borne: 28, tetu: false, ...o }), fourmi = (p, o = {}) => objet('bete5', p, { bete: 'fourmi', h: .3, borne: 60, tetu: false, ...o }), tas = (p, o = {}) => objet('feuilles24', p, { h: .28, ...o })
export default {
  titre: 'Le royaume sous nos pieds', voix: REPLIQUES + '/s01e24', musique: musique('conte'), volume: .32,
  qui: { Narrateur: '-', 'Tire-Bouchon': 'ver', Quatorze: 'clo', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...jardin, fondu: .6, debut: .8, persos: { lina: eleve('lina', [-.25, 0]), noe: eleve('noe', [.55, -.1]), pelle: objet('pelle24', [-.62, .22], { h: .95 }) }, // 1. Du pain oublié
      script: [
        { titre: 'Le royaume sous nos pieds', petit: 'L\'école de Riko · Épisode 24', d: 3.8 }, { plan: ['lina', 'noe'], type: 'moyen', avance: .15 }, { attend: 3.8 }, { plan: [[-.4, .2, .7]], type: 'taille', zoom: 1.35, avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['pelle', 'lina', 'noe'], type: 'taille' }, ...[0, .55, 1.1].flatMap(r => [{ va: 'pelle', a: [-.62, .22, .16], d: .25, retard: r }, { va: 'pelle', a: [-.62, .22, 0], d: .12, retard: r + .28 }, { son: son('tampon'), v: .5, retard: r + .4 }]), { tremble: .015, d: 1.6 }, { attend: 1.7 }, { humeur: 'lina', est: 'surpris' }, { dit: 'l1', a: false, geste: 'JeNeSaisPas', pause: .3 }, { fx: 'poussiere', sur: 'noe', R: .6, h: .3, n: 40, d: 1.2, couleur: '#b98a5a' }, { regarde: 'lina', vers: 40 }, { regarde: 'noe', vers: -20 }, { attend: .5 },
      ] },
    { ...jardin, persos: { ver: ver([-.45, .3], { humeur: 'rentre' }), clo: clo([-2.6, .5]), lina: eleve('lina', [.35, -.1]), noe: eleve('noe', [.98, -.3]) }, // 2. Nous partons
      script: [
        { plan: ['ver', 'lina', 'noe'], type: 'taille' }, { attend: .4 }, { humeur: 'ver', est: 'sort' }, { son: son('papier'), v: .6 }, { fx: 'poussiere', sur: 'ver', R: .6, h: .3, n: 60, d: 1.3, couleur: '#8a5a34' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { regarde: 'lina', vers: 'ver' }, { regarde: 'noe', vers: 'ver' }, { attend: 1.1 }, { plan: ['ver'], type: 'taille', angle: -4 }, { dit: 't1', a: false, pause: .4 }, { plan: ['ver', 'lina', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { humeur: 'lina', est: 'triste' }, { dit: 'l3', a: false, geste: 'Timide', pause: .4 },
      ] },
    { ...jardin, persos: { ver: ver([-.95, .1]), f: fourmi([-.38, .35]), clo: clo([.22, .45], { ry: -8 }), noe: eleve('noe', [.95, -.15]) }, // 3. Quatorze
      script: [
        { regarde: 'noe', vers: 'clo' }, { geste: 'noe', nom: 'S_Ecoute', d: 6 }, { plan: ['ver', 'clo', 'noe'], type: 'taille', avance: .08 }, { dit: 'n2', a: false, pause: .2 }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'noe', vers: 'clo' }, { mot: '0 patte', sur: 'ver', d: 1.1, fond: '#ffd0c8', retard: .3 }, { mot: '6 pattes', sur: 'f', d: 1.2, fond: '#ffe07a', retard: 1.7 }, { mot: '14 pattes', sur: 'clo', d: 1.6, fond: '#cfd8ff', retard: 3.2 }, { dit: 'o1', a: 'clo', geste: 'MontrerEnBas', pause: .4 }, { plan: ['clo'], type: 'taille', zoom: 1.5 }, { dit: 'q1', a: false, pause: .4 }, { regarde: 'clo', vers: -25 }, { dit: 'q2', a: false, pause: .7 },
      ] },
    { ...jardin, persos: { lina: eleve('lina', [-.55, 0]), noe: eleve('noe', [.6, 0]), a: tas([-.95, .5], { taille: 0 }), b: tas([.05, .6], { taille: 0 }), c: tas([.95, .5], { taille: 0 }), ver: ver([0, .25], { humeur: 'rentre' }) }, // 4. L'ingénieur en trous
      script: [
        { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l2', a: 'noe', geste: 'S_Parle3', pause: .1 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { geste: 'lina', nom: 'LeverLesBras' }, { geste: 'noe', nom: 'LeverLesBras' }, { fx: 'feuilles', d: 4, n: 60, couleur: '#d9772b' }, { taille: 'a', a: 1, d: .5 }, { taille: 'b', a: 1, d: .5, retard: .4 }, { taille: 'c', a: 1, d: .5, retard: .8 }, { son: son('papier'), v: .6, retard: .2 }, { plan: ['lina', 'noe'], type: 'moyen' }, { attend: 1.9 }, { humeur: 'ver', est: 'sort' }, { son: son('etoile-1'), v: .5 }, { plan: ['ver', 'lina', 'noe'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'joie' }, { attend: .7 }, { mot: 'L\'air entre', sur: 'ver', d: 1.5, fond: '#d5f1ff', retard: .5 }, { mot: 'L\'eau descend', sur: 'ver', d: 1.6, fond: '#a9dcff', retard: 2.4 }, { dit: 't2', a: false, pause: .4 },
      ] },
    { ...jardin, persos: { ver: ver([-.5, .15]), cle: objet('cle24', [-.05, .4], { h: .34, bout: 1, taille: 0, tetu: false }), lina: eleve('lina', [.45, -.1], joie), noe: eleve('noe', [1.05, -.3], joie) }, // 5. Un morceau de clé
      script: [
        { regarde: 'lina', vers: 'ver' }, { plan: ['ver', 'lina', 'noe'], type: 'taille' }, { taille: 'cle', a: 1, d: .5, retard: 3.2 }, { son: son('etoile-3'), v: .6, retard: 3.2 }, { dit: 't3', a: false, pause: .3 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { fx: 'halo', sur: 'cle', y: .2, R: 1.6, d: 2.8, o: .6 }, { plan: ['cle', 'lina'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Surpris', pause: .5 },
      ] },
    { ...jardin, persos: { noe: eleve('noe', [.45, 0], joie), clo: clo([-.45, .35]), coq: objet('coquillage24', [.32, .28, .5], { h: .15, tetu: false }), lina: eleve('lina', [1.05, -.35], joie) }, // 6. La mer, en tout petit
      script: [
        { regarde: 'noe', vers: 'clo' }, { geste: 'noe', nom: 'S_Tend', d: 3 }, { plan: ['clo', 'noe'], type: 'taille' }, { va: 'coq', a: [-.12, .68, 0], d: 1.3, retard: .8 }, { dit: 'o2', a: 'clo', pause: .7 }, { va: 'clo', a: [-.4, .42], d: .5 }, { son: effet('vent'), v: .18 }, { plan: ['clo', 'coq'], type: 'taille', zoom: 1.15 }, { attend: .8 }, { dit: 'q3', a: false, pause: .4 }, { fx: 'coeur', sur: 'clo', d: 2, R: .6 }, { plan: ['clo', 'noe', 'lina'], type: 'taille' }, { dit: 'n4', a: false, pause: .4 }, { fx: 'halo', sur: 'noe', y: 1.4, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .3 }, { humeur: ['lina', 'noe'], est: 'joie' }, { regarde: 'noe', vers: 0 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 25 : le détective des feuilles', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
