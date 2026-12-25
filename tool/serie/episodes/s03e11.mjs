// Saison 3, épisode 11 : Le cercle des amis du courant (leçon 283 : le circuit fermé).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ville = { ton: 'nuit', decor: decor('ville', .6, { teinte: '#c4ccff' }) }, noir = { ton: 'nuit', decor: decor('ville', .6, { teinte: '#7c86c8' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e11', place, o), eti = (p, o = {}) => O('etincelle', p, { tetu: false, borne: 45, ...o })
const N = ['lina', 'awa', 'tom', 'noe', 'mei', 'leo'], R = 1.05, rond = i => { const a = -Math.PI / 2 + i * Math.PI / 3 + Math.PI / 6; return [Math.cos(a) * R, Math.sin(a) * R * .8] }
const tour = (i0, n, d) => Array.from({ length: n }, (_, k) => { const [x, z] = rond(i0 + k); return { va: 'eti', a: [x * .72, z * .72, .35], d, retard: 0 } })
export default {
  titre: 'Le cercle des amis du courant', voix: REPLIQUES + '/s03e11', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Étincelle': 'eti', Baptiste: 'bap', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: { rue: O('rue', [0, -1.6]), eti: eti([-2.6, .3]) }, // 1. Un courant très sociable
      script: [
        { titre: 'Le cercle des amis du courant', petit: 'L\'école de Riko · Saison 3 · Épisode 11', d: 4 }, { plan: ['rue'], type: 'large', avance: .1 }, { va: 'eti', a: [.05, .3], d: 3.4, retard: 1 }, { attend: 3.4 }, { plan: ['eti'], type: 'large', suit: true }, { regarde: 'eti', vers: 20 }, { regarde: 'eti', vers: -20, retard: 2.4 }, { dit: 'n1', a: false, pause: .2 }, { regarde: 'eti', vers: 0 }, { plan: ['eti'], type: 'moyen', avance: .1 }, { dit: 'e1', a: false, pause: .4 },
      ] },
    { ...ville, persos: { bo: O('boucle', [0, 0], { ouverts: [[13, 60]] }), eti: eti([1.75, .1]) }, // 2. La boucle et le trou
      script: [
        { regarde: 'eti', vers: 'bo' }, { plan: [[-1.2, 0, 1.7], [1.2, 0, 1.7]], type: 'taille', avance: .06 }, { attend: 1.2 }, { dit: 'n3', a: false, pause: .5 }, { plan: [[-1.2, 0, 1.7], [1.7, 0, 1.7]], type: 'taille' }, { attend: 1 }, { va: 'eti', a: [1.05, .3, .5], d: 1.3, retard: 1.4 }, { regarde: 'eti', vers: 0 }, { attend: 4.4 }, { son: son('papier'), v: .6, retard: -.4 }, { mot: 'Crac !', sur: 'bo', d: 1.2, fond: '#ffd3c4' }, { attend: 1.2 }, { plan: ['eti'], type: 'moyen', suit: true }, { dit: 'e2', a: false, pause: .4 },
      ] },
    { ...noir, persos: { rue: O('rue', [0, -1.6], { eteint: 1 }), lina: eleve('lina', [-3, .2]), noe: eleve('noe', [-3.6, .1]), eti: eti([1.0, .3]) }, // 3. La ville s'éteint
      script: [
        { plan: ['rue'], type: 'moyen' }, ...[0, 1, 2, 3, 4, 5].map(i => ({ son: son('tampon'), v: .35, retard: 1 + i * .5 })), { dit: 'n2', a: false, pause: .3 }, { va: 'lina', a: [-.5, .2], d: 2 }, { va: 'noe', a: [-1.1, .1], d: 2 }, { plan: ['noe', 'lina', 'eti'], type: 'taille', suit: true }, { attend: 1.8 }, { humeur: 'noe', est: 'peur' }, { dit: 'o3', a: false, geste: 'JaiPeur', pause: .3 }, { regarde: 'lina', vers: 'eti' }, { plan: ['lina', 'eti'], type: 'taille' }, { attend: 1.2 }, { regarde: 'lina', vers: 5 }, { dit: 'l3', a: false, geste: 'Idee', pause: .3 },
      ] },
    { ...ville, persos: { ...Object.fromEntries(N.map((n, i) => { const [x, z] = rond(i); return [n, eleve(n, [x * 2.4, z], joie)] })), eti: { ...eti([0, 0, .35], { h: .5 }), taille: 0 } }, // 4. La ronde
      script: [
        ...N.flatMap((n, i) => [{ va: n, a: rond(i), d: 1.6 }, { geste: n, nom: 'PresenterEcran', retard: 7 }]), { plan: ['tom', 'awa', 'lina', 'mei', 'leo', 'noe'], type: 'taille', haut: .12, suit: true }, { attend: 1.8 }, { dit: 'l1', a: false, geste: 'S_Parle3', pause: .4 }, { taille: 'eti', a: 1, d: .4 }, { son: son('jeu-ouvre'), v: .5 }, { fx: 'lucioles' }, ...tour(0, 13, .55), { mot: 'Le courant passe !', sur: 'eti', d: 2.4, fond: '#ffe07a' }, { plan: ['tom', 'awa', 'lina', 'mei', 'leo', 'noe'], type: 'taille', haut: .2, tourne: 14 }, { attend: 7 }, { taille: 'eti', a: 0, d: .2 }, { son: son('tampon'), v: .6 }, { gris: .45, d: .4 }, { geste: 'noe', nom: 'GrimaceJoues' }, { regarde: 'noe', vers: 0 }, { dit: 'l2', a: 'noe', pause: .3 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Timide', pause: .5 },
      ] },
    { ...ville, persos: { bo: O('boucle', [.25, -.1], { ouverts: [[-1, 13.4]] }), bap: prof('castor', [3, .25]), lina: eleve('lina', [-1.45, .15]) }, // 5. On appelle un adulte
      script: [
        { plan: ['lina', [1.4, 0, 1.6]], type: 'taille' }, { dit: 'n4', a: false, pause: .3 }, { plan: ['lina'], type: 'taille' }, { dit: 'l4', a: false, geste: 'Non', pause: .2 }, { va: 'bap', a: [1.75, .25], d: 1.4 }, { plan: ['lina', [2, 0, 1.4]], type: 'taille' }, { attend: 1.2 }, { dit: 'b1', a: false, geste: 'DeuxPouces', pause: .1 }, { regarde: 'bap', vers: 'bo' }, { geste: 'bap', nom: 'S_Tend' }, { plan: [[-.95, 0, 1.7], [1.75, 0, 1.7]], type: 'taille' }, { son: son('construit'), v: .6, retard: -.2 }, { fx: 'halo', sur: 'bo', y: 1.5, R: 2, d: 4 }, { mot: 'Clic !', sur: 'bo', d: 1.3, fond: '#cdeccf' }, { attend: 1.8 },
      ] },
    { ...ville, persos: { rue: O('rue', [0, -1.6], { noir: 1, allume: 3.6 }), eti: eti([-1.4, .5], { joie: 0 }), lina: eleve('lina', [-.55, 0], joie), noe: eleve('noe', [.35, 0], joie), bap: prof('castor', [1.15, -.1], joie) }, // 6. Fenêtre après fenêtre
      script: [
        { regarde: 'eti', vers: 0 }, { plan: ['eti', 'lina'], type: 'taille' }, { dit: 'e3', a: false, pause: .1 }, { va: 'eti', a: [3, .5], d: 2.6 }, { plan: ['rue'], type: 'moyen' }, ...[0, 1, 2, 3, 4, 5].map(i => ({ son: son('etoile-' + (1 + i % 3)), v: .3, retard: .1 + i * .35 })), { dit: 'n5', a: false, pause: .2 }, { va: 'eti', a: [3, .3, 1.7], d: .5 }, { va: 'eti', a: [-3, -.9, 1.9], d: 5 }, { plan: ['lina', 'noe', 'bap', 'rue'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Hourra', pause: .2 }, { va: 'eti', a: [-3, .5, .2], d: .5 }, { va: 'eti', a: [-1.25, .45], d: 2 }, { fx: 'lucioles' }, { dit: 'n6', a: false, pause: .3 }, { plan: ['eti', 'lina', 'noe', 'bap'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 12 : le doigt qui commandait la lumière', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
