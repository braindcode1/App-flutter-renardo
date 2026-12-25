// Saison 1, épisode 29 : Les éboueurs de l'automne (leçon 508 : les décomposeurs).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
const foret = { decor: decor('foret-automne', .6) }, printemps = { decor: decor('foret-printemps', .6) }, joie = { humeur: 'joie' }
const ver = (p, o = {}) => objet('ver24', p, { h: .85, borne: 40, tetu: false, ...o }), clo = (p, o = {}) => objet('cloporte24', p, { h: .4, borne: 28, tetu: false, ...o }), tas = (p, o = {}) => objet('feuilles24', p, { h: .3, tetu: false, ...o }), table = (p, o = {}) => objet('table29', p, { h: .27, ...o }), chez = (p, o = {}) => objet('pancarte', p, { h: .5, texte: 'Menu', fond: '#b9502a', ...o })
export default {
  titre: 'Les éboueurs de l\'automne', voix: REPLIQUES + '/s01e29', musique: musique('monde'), volume: .3,
  qui: { Narrateur: '-', 'Tire-Bouchon': 'ver', Quatorze: 'clo', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...foret, fondu: .6, debut: .8, persos: { lina: eleve('lina', [-.45, -.1]), noe: eleve('noe', [.5, 0]), rat: objet('rateau29', [.88, .15], { h: 1.05, tetu: false }), t1: tas([-1, .3]), t2: tas([1.25, -.3]), t3: tas([.05, .55], { h: .24 }) }, // 1. Mille deux cent quatre
      script: [
        { fx: 'feuilles', d: 16, n: 90 }, { titre: 'Les éboueurs de l\'automne', petit: 'L\'école de Riko · Épisode 29', d: 3.8 }, { plan: ['lina', 'noe'], type: 'moyen', avance: .15 }, { attend: 3.8 }, ...[0, .7, 1.4, 2.1, 2.8, 3.5].flatMap(r => [{ va: 'rat', a: [.72, .3], d: .3, retard: r }, { va: 'rat', a: [.92, .15], d: .3, retard: r + .32 }]), { son: son('papier'), v: .4 }, { plan: ['lina', 'noe', 'rat'], type: 'taille' }, { dit: 'n1', a: false, pause: .4 }, { humeur: 'noe', est: 'triste' }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'S_etire', pause: .4 }, { plan: ['lina', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 'noe' }, { dit: 'l1', a: 'noe', geste: 'Reflechir', pause: .4 },
      ] },
    { ...foret, persos: { ver: ver([-.55, .3], { humeur: 'rentre' }), lina: eleve('lina', [.3, -.1]), noe: eleve('noe', [.95, -.2]), rat: objet('rateau29', [1.28, 0], { h: 1.05, tetu: false }), t1: tas([-1.05, -.1]) }, // 2. Halte au râteau
      script: [
        { plan: [[-.55, .3, .6], [1, -.2, .9]], type: 'taille' }, { attend: .4 }, { humeur: 'ver', est: 'sort' }, { son: son('rideau'), v: .5 }, { fx: 'feuilles', d: 2, n: 30 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { regarde: 'lina', vers: 'ver' }, { regarde: 'noe', vers: 'ver' }, { attend: .9 }, { plan: ['ver'], type: 'taille' }, { dit: 't1', a: false, pause: .5 }, { plan: [[-.55, .3, .6], [1, -.2, .9]], type: 'taille' }, { taille: 'rat', a: 0, d: .4 }, { son: son('tampon'), v: .4, retard: .3 }, { attend: .7 },
      ] },
    { ...foret, persos: { table: table([0, .35]), clo: clo([-.75, .4]), ver: ver([.85, .1]), chez: chez([-1.05, -.35]), f: objet('bete5', [.42, .55], { bete: 'fourmi', h: .26, borne: 50, tetu: false, ry: -35 }) }, // 3. Le menu
      script: [
        { fx: 'lucioles', couleur: '#ffe7a0', n: 30, d: 20 }, { plan: ['clo', 'table', 'ver'], type: 'taille', avance: .08 }, { attend: .8 }, { plan: ['clo'], type: 'taille', zoom: 1.4 }, { mot: 'Chêne au givre', sur: 'clo', d: 1.8, fond: '#ffe0b8', retard: 1 }, { mot: 'Purée de hêtre', sur: 'clo', d: 1.5, fond: '#ffd0a0', retard: 3 }, { dit: 'q1', a: false, pause: .4 }, { plan: ['clo', 'table', 'ver'], type: 'taille' }, { dit: 'n2', a: false, pause: .4 }, { plan: ['clo'], type: 'taille', zoom: 1.4 }, { dit: 'q2', a: false, pause: .5 },
      ] },
    { ...foret, persos: { ver: ver([-.65, .2]), lina: eleve('lina', [.2, -.1]), noe: eleve('noe', [.95, -.2]), table: table([-.2, .6]) }, // 4. Pas de poubelle
      script: [
        { regarde: 'lina', vers: 'ver' }, { regarde: 'noe', vers: 'ver' }, { plan: ['ver', 'lina', 'noe'], type: 'taille' }, { dit: 'l2', a: 'ver', geste: 'S_Parle1', pause: .3 }, { plan: ['ver'], type: 'taille' }, { regarde: 'ver', vers: 0 }, { dit: 't2', a: false, pause: .4 }, { plan: ['ver', 'lina', 'noe'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Rire' }, { attend: 1 },
      ] },
    { ...foret, persos: { table: table([-.35, .3]), noe: eleve('noe', [.45, 0]), lina: eleve('lina', [1.1, -.3]), cle: objet('cle24', [-.02, .5], { h: .46, bout: 3, taille: 0, tetu: false }) }, // 5. Sous la table
      script: [
        { regarde: 'noe', vers: 'table' }, { regarde: 'lina', vers: 'noe' }, { plan: ['table', 'noe', 'lina'], type: 'taille' }, { taille: 'cle', a: 1, d: .4, retard: .5 }, { va: 'cle', a: [.02, .5, .42], d: 1, retard: 1 }, { son: son('etoile-3'), v: .6, retard: 1 }, { fx: 'halo', sur: 'cle', y: .15, R: 1.3, d: 5, o: .3, retard: .8 }, { attend: .9 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 'o2', a: false, geste: 'S_Tend', pause: .3 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'noe', nom: 'Hourra' }, { geste: 'lina', nom: 'Applaudir' }, { attend: 1.4 },
      ] },
    { ...printemps, persos: { v: objet('violettes29', [0, .45], { h: .26 }), lina: eleve('lina', [-.65, -.1], joie), noe: eleve('noe', [.65, -.1], joie), clo: clo([1.2, .35]), ver: ver([-1.2, .1]) }, // 6. Trois violettes
      script: [
        { plan: [[0, .45, .35]], type: 'taille', zoom: 1.6, avance: .1 }, { dit: 'n3', a: false, pause: .3 }, { plan: ['lina', 'v', 'noe'], type: 'taille' }, { dit: 'n4', a: false, pause: .5 }, { fx: 'halo', sur: 'v', y: 1.6, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 30 : la clé de la première Terre', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
