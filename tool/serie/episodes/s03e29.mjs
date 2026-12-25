// Saison 3, épisode 29 : La liste du dragon exigeant (leçon 548 : le cahier des charges).
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const mont = { decor: decor('foret-printemps', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e29', place, o), dra = (p, h = 1.35, o = {}) => ({ ...chose('dragon-bois', h, p), borne: 60, tetu: false, ...o })
export default {
  titre: 'La liste du dragon exigeant', voix: REPLIQUES + '/s03e29', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Dragon: 'dra', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...mont, fondu: .6, debut: .8, persos: { rav: O('ravin', [1.6, -.4]), dra: dra([-.35, .1]) }, // 1. Le dragon voulait un pont
      script: [
        { titre: 'La liste du dragon exigeant', petit: 'L\'école de Riko · Saison 3 · Épisode 29', d: 4 }, { regarde: 'dra', vers: 25 }, { plan: [[-1, 0, 1.7], [1.3, 0, 1.7]], type: 'large', avance: .1 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { regarde: 'dra', vers: 0 }, { plan: ['dra'], type: 'large' }, { dit: 'd1', a: false, pause: .5 },
      ] },
    { ...mont, persos: { p1: { ...O('pont', [-1.05, .75], { c: '#e2553f', h: .36 }), taille: 0 }, p2: { ...O('pont', [0, .75], { c: '#4cc06c', h: .36 }), taille: 0 }, p3: { ...O('pont', [1.05, .75], { c: '#ffd21f', h: .36 }), taille: 0 }, noe: eleve('noe', [-1.15, -.2]), dra: dra([.3, -.75], 1.45) }, // 2. Trois ponts, aucun bleu
      script: [
        { regarde: 'noe', vers: 5 }, { regarde: 'dra', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'DeuxPouces', pause: .3 }, { plan: [[-1.35, .6, 1.7], [1.35, .6, 1.7]], type: 'taille', haut: .06 }, ...['p1', 'p2', 'p3'].flatMap((q, i) => [{ taille: q, a: 1, d: .4, retard: .3 + i * .7 }, { son: son('construit'), v: .5, retard: .3 + i * .7 }]), { regarde: 'noe', vers: 'p2' }, { dit: 'n2', a: false, pause: .4 }, { regarde: 'dra', vers: 0 }, { plan: ['dra'], type: 'large' }, { dit: 'd2', a: false, pause: .5 },
      ] },
    { ...mont, persos: { cah: O('cahier', [.62, .05]), lina: eleve('lina', [-.45, .1]), dra: dra([2, -.6]) }, // 3. Le cahier des charges
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'dra', vers: 'cah' }, { plan: ['lina', 'cah'], type: 'taille' }, { dit: 'l1', a: false, geste: 'PresenterADroite', pause: .4 }, { regarde: 'lina', vers: 'cah' }, { plan: ['cah'], type: 'large' }, { son: son('papier'), v: .5 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...mont, persos: { cah: O('cahier', [.95, -.1], { coche: [3.4, 4.7, 6, 7.3] }), pt: { ...O('pont', [-.55, .1], { c: '#3f9cf0' }), taille: 0 }, bap: prof('castor', [-1.5, -.55]), lina: eleve('lina', [.1, -.6]) }, // 4. Ligne par ligne
      script: [
        { regarde: 'bap', vers: 'pt' }, { regarde: 'lina', vers: 'cah' }, { plan: [[-1.5, 0, 1.8], [1.4, 0, 1.8]], type: 'taille' }, { taille: 'pt', a: 1, d: .6, retard: .8 }, { son: son('construit'), v: .6, retard: .8 }, { geste: 'bap', nom: 'Applaudir', retard: 1.4 }, ...[3.4, 4.7, 6, 7.3].map((r, i) => ({ son: son(i < 3 ? 'tampon' : 'etoile-3'), v: .4, retard: r })), { dit: 'n4', a: false, pause: .2 }, { plan: ['cah'], type: 'large' }, { attend: 3.4 },
      ] },
    { ...mont, persos: { rav: O('ravin', [0, -.4]), pt: O('pont', [0, 0], { c: '#3f9cf0' }), dra: dra([1.35, .1], 1.25), lina: eleve('lina', [-1.3, .1], joie), noe: eleve('noe', [-1.85, .3], joie) }, // 5. Seize heures vingt-neuf
      script: [
        { regarde: 'dra', vers: 'pt' }, ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'pt' })), { plan: [[-1.7, 0, 1.8], [1.6, 0, 1.8]], type: 'taille' }, { mot: '16 h 29', sur: 'pt', d: 2, fond: '#ffe07a', retard: 3 }, { son: effet('sonnette'), v: .25, retard: 3 }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'dra', vers: 0 }, { plan: ['dra'], type: 'large' }, { fx: 'coeur', sur: 'dra', y: 1.3, R: 1.2, d: 2 }, { dit: 'd3', a: false, pause: .5 },
      ] },
    { ...mont, persos: { pt: O('pont', [-2.1, -.7], { c: '#3f9cf0' }), gou: O('gouter', [.05, .4]), dra: dra([.95, -.25], 1.35), noe: eleve('noe', [-1.15, .15], joie), lina: eleve('lina', [-.6, -.1], joie) }, // 6. Le goûter
      script: [
        ...['noe', 'lina', 'dra'].map(q => ({ regarde: q, vers: 'gou' })), { plan: [[-1.2, 0, 1.8], [1.5, 0, 1.8]], type: 'taille' }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'noe', vers: 10 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'o2', a: false, geste: 'JaiFaim', pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'l2', a: false, geste: 'Applaudir', pause: .3 }, { fx: 'lucioles' }, { regarde: 'dra', vers: 0 }, { plan: [[-1.2, 0, 1.8], [1.5, 0, 1.8]], type: 'taille', avance: -.05 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'noe', vers: 0 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 30 : la forge s\'éveille', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
