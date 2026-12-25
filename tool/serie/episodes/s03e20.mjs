// Saison 3, épisode 20 : Le croquis au dos d'un ticket (leçon 295 : concevoir un objet).
import { bruit, decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const atelier = { decor: decor('forge', .57) }, grotte = { decor: decor('grotte', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e20', place, o), vol = (p, o = {}) => O('volcan', p, { tetu: false, borne: 30, ...o }), bat = (p, sorte, o = {}) => O('bateau', p, { sorte, ...o })
export default {
  titre: 'Le croquis au dos d\'un ticket', voix: REPLIQUES + '/s03e20', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Baptiste: 'bap', Volcan: 'vol', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...atelier, fondu: .6, debut: .8, persos: { bap: prof('castor', [-.6, .1]), t: objet('souche5', [.5, .25], { h: .42 }), tic: O('ticket', [.5, .25, .42], { dessin: 100 }) }, // 1. Au dos d'un ticket
      script: [
        { titre: 'Le croquis au dos d\'un ticket', petit: 'L\'école de Riko · Saison 3 · Épisode 20', d: 4 }, { plan: ['bap', 't'], type: 'taille', avance: .1 }, { attend: 3.4 }, { regarde: 'bap', vers: 'tic' }, { dit: 'n1', a: false, pause: .3 }, { regarde: 'bap', vers: 0 }, { plan: ['bap'], type: 'taille' }, { dit: 'b1', a: false, geste: 'S_Parle3', pause: .4 },
      ] },
    { ...grotte, persos: { lave: O('lave', [0, 0]), vol: vol([.75, -1.75]), noe: eleve('noe', [-1.2, 1.35]), lina: eleve('lina', [-.55, 1.45]) }, // 2. Le volcan fête ses mille ans
      script: [
        ...['noe', 'lina'].map(q => ({ regarde: q, vers: 'vol' })), { regarde: 'vol', vers: 0 }, { plan: [[-1.5, 0, 1.9], [1.5, 0, 1.9]], type: 'taille', haut: .12, avance: .08 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['vol'], type: 'large' }, { dit: 'v1', a: false, pause: .5 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Stop', pause: .4 },
      ] },
    { ...atelier, persos: { t: objet('souche5', [.55, .25], { h: .42 }), tic: O('ticket', [.55, .25, .42], { dessin: 6.2, dure: 5 }), bap: prof('castor', [1.45, .05]), lina: eleve('lina', [-.35, .1]) }, // 3. Un dessin, avec des légendes
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'bap', vers: 'tic' }, { plan: ['lina', 't'], type: 'taille' }, { dit: 'l1', a: false, geste: 'PresenterADroite', pause: .4 }, { plan: ['tic'], type: 'large', avance: .1 }, { son: son('papier'), v: .5 }, { son: son('papier'), v: .4, retard: 1.6 }, { son: son('papier'), v: .4, retard: 3.2 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...grotte, persos: { lave: O('lave', [0, 0]), b1: bat([-.75, .45, .04], 'plat', { verse: 2.3, coule: 3.2 }), b2: { ...bat([-.75, .45, .04], 'lourd', { coule: 6.6 }), taille: 0 }, lina: eleve('lina', [-1.1, 1.3]), noe: eleve('noe', [1.05, 1.3]) }, // 4. Le premier coule, le deuxième aussi
      script: [
        ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'b1' })), { plan: [[-1.05, .4, 1.2], [1.05, .4, 1.2]], type: 'taille', haut: .16 }, { va: 'b1', a: [0, .45, .04], d: 2 }, { mot: 'Essai 1', sur: 'b1', d: 1.6, fond: '#cfefff' }, { son: bruit('eau'), v: .5, retard: 2.3 }, { attend: 4.4 }, { taille: 'b2', a: 1, d: .3 }, { va: 'b2', a: [0, .45, .04], d: 1.9 }, { mot: 'Essai 2', sur: 'b2', d: 1.6, fond: '#cfefff' }, { son: bruit('eau'), v: .5, retard: 2.2 }, { attend: 4 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'JeNeSaisPas', pause: .3 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { geste: 'lina', nom: 'Reflechir' }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...atelier, persos: { t: objet('souche5', [.6, .25], { h: .42 }), tic: O('ticket', [1.35, .1], {}), b3: { ...bat([.6, .25, .42], 'creux', { gateau: false }), taille: 0 }, bap: prof('castor', [-.35, .1]) }, // 5. Creux comme un bol
      script: [
        { regarde: 'bap', vers: 'tic' }, { plan: ['bap', 't', 'tic'], type: 'taille' }, { son: son('construit'), v: .5, retard: 3 }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'bap', vers: 5 }, { plan: ['bap', 't'], type: 'taille' }, { son: son('construit'), v: .5, retard: 2.4 }, { taille: 'b3', a: 1, d: .5, retard: 3.8 }, { son: son('jeu-ouvre'), v: .5, retard: 3.8 }, { dit: 'b2', a: false, geste: 'Compter', pause: .6 }, { plan: ['b3', 't'], type: 'large' }, { mot: 'Essai 3', sur: 'b3', d: 1.5, fond: '#cdeccf' }, { attend: 1.5 },
      ] },
    { ...grotte, persos: { lave: O('lave', [0, 0]), vol: vol([.75, -1.75], { joie: 4, larme: 11 }), b3: bat([-1.4, .5, .02], 'creux'), noe: eleve('noe', [-1.3, 1.45], joie), lina: eleve('lina', [-.65, 1.55], joie), bap: prof('castor', [1.95, 1.2], joie) }, // 6. Le troisième chante
      script: [
        ...['noe', 'lina', 'bap'].map(q => ({ regarde: q, vers: 'b3' })), { regarde: 'vol', vers: 0 }, { va: 'b3', a: [.6, -.35, .02], d: 6 }, { plan: [[-1.4, 0, 1.9], [1.9, 0, 1.9]], type: 'taille', haut: .12 }, { mot: 'La la la…', sur: 'b3', d: 2.2, fond: '#ffe07a', retard: 1.8 }, { son: son('etoile-1'), v: .4, retard: 1.8 }, { son: son('etoile-2'), v: .4, retard: 2.3 }, { son: son('etoile-3'), v: .4, retard: 2.8 }, { dit: 'n6', a: false, pause: .3 }, { plan: ['vol'], type: 'large' }, { dit: 'v2', a: false, pause: .5 }, ...['noe', 'lina', 'bap'].map(q => ({ regarde: q, vers: 0 })), { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Hourra', pause: .1 }, { dit: 'o3', a: false, geste: 'Applaudir', pause: .3 }, { fx: 'lucioles' }, { regarde: 'vol', vers: 0 }, { plan: [[-1.4, 0, 1.9], [2, 0, 1.9]], type: 'taille', haut: .1, avance: -.05 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { geste: 'bap', nom: 'DeuxPouces' }, { titre: 'À dimanche !', petit: 'Épisode 21 : quatre pattes sous la fumée', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
