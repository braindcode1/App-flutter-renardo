// Saison 3, épisode 28 : Où dorment les vieux jouets (leçon 551 : la vie d'un objet). Rien ne brûle à l'image : Grogne-Braise fume, c'est tout.
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
const ile = { decor: decor('mer', .58) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e28', place, o), our = (p, o = {}) => O('ours', p, { tetu: false, borne: 35, ...o }), tas = (p, h = 1.7) => O('jouets', p, { h }), gro = (p, o = {}) => objet('braise_s03e12', p, { tetu: false, borne: 45, ...o })
const fumee = o => objet('fumee_s03e21', [0, 0], { bas: 1.75, ...o }), carte = (n, t, c, p) => objet('etape_s03e16', p, { n, t, c, h: .62 }), cachee = (...a) => ({ ...carte(...a), taille: 0 }), tom = (p, o = {}) => eleve('tom', p, { h: .62, ...o })
export default {
  titre: 'Où dorment les vieux jouets', voix: REPLIQUES + '/s03e28', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Ours: 'our', 'Grogne-Braise': 'gro', Lina: 'lina', 'Noé': 'noe', 'Amis garçons': 'tom', 'Solène': 'solene' },
  scenes: [
    { ...ile, fondu: .6, debut: .8, persos: { tas: tas([.55, -.7], 1.9), our: our([-.45, .35]) }, // 1. Une île de choses presque neuves
      script: [
        { titre: 'Où dorment les vieux jouets', petit: 'L\'école de Riko · Saison 3 · Épisode 28', d: 4 }, { plan: ['our', 'tas'], type: 'taille', avance: .1 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['our'], type: 'large' }, { dit: 'u1', a: false, pause: .5 },
      ] },
    { ...ile, persos: { tas: tas([-.75, -.8], 1.7), gro: gro([.55, .1], { fache: 1 }), fum: fumee({ debut: 1 }) }, // 2. Grogne-Braise veut faire le ménage
      script: [
        { regarde: 'gro', vers: -30 }, { plan: ['gro'], type: 'large' }, { dit: 'g1', a: false, pause: .3 }, { regarde: 'gro', vers: 0 }, { plan: ['tas', 'gro'], type: 'taille', haut: .1 }, { dit: 'n2', a: false, pause: .4 }, { mot: 'Kof, kof !', sur: 'gro', d: 1.4 }, { attend: 1.3 },
      ] },
    { ...ile, persos: { c1: cachee('1', 'On|fabrique', '#4fa3e0', [-.95, .3]), c2: cachee('2', 'On|utilise', '#5fae6a', [-.32, .3]), c3: cachee('3', 'On|répare', '#e98a3c', [.32, .3]), c4: cachee('4', 'On|recycle', '#8f6ae8', [.95, .3]), lina: eleve('lina', [-1.0, -.55]), gro: gro([1.0, -.55], { fache: 1 }) }, // 3. La vie d'un objet
      script: [
        { regarde: 'lina', vers: 5 }, { regarde: 'gro', vers: 'lina' }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Stop', pause: .3 }, { regarde: 'gro', vers: 0 }, { plan: ['c1', 'c2', 'c3', 'c4'], type: 'taille', haut: .1 }, ...['c1', 'c2', 'c3', 'c4'].flatMap((q, i) => [{ taille: q, a: 1, d: .4, retard: .1 + i * 1.3 }, { son: son('carte'), v: .4, retard: .1 + i * 1.3 }]), { fx: 'halo', sur: 'c1', y: .4, R: 1.4, d: 1.1, retard: .4 }, { fx: 'halo', sur: 'c2', y: .4, R: 1.4, d: 1.1, retard: 1.7 }, { fx: 'halo', sur: 'c3', y: .4, R: 1.4, d: 1.1, retard: 3 }, { fx: 'halo', sur: 'c4', y: .4, R: 1.4, d: 1.1, retard: 4.3 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...ile, persos: { our: our([.5, .25], { oeil: 8.4, joie: 9 }), noe: eleve('noe', [-.45, .1]) }, // 4. Le bouton du manteau
      script: [
        { regarde: 'noe', vers: 5 }, { regarde: 'our', vers: -20 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Idee', pause: .3 }, { regarde: 'noe', vers: 'our' }, { geste: 'noe', nom: 'S_Tend' }, { regarde: 'our', vers: 0 }, { plan: ['noe', 'our'], type: 'taille' }, { dit: 'n4', a: false, pause: .4 }, { son: son('etoile-3'), v: .5 }, { plan: ['our'], type: 'moyen' }, { fx: 'halo', sur: 'our', y: .7, R: 1.4, d: 1.4 }, { regarde: 'our', vers: -10 }, { dit: 'u2', a: false, pause: .5 },
      ] },
    { ...ile, persos: { tas: tas([1.4, -1.1], 1.6), our: our([.3, .25], { oeil: -1, joie: 0 }), tom: tom([-1.9, .35], joie), noe: eleve('noe', [1.15, 0], joie) }, // 5. Puis il a retrouvé un enfant
      script: [
        { va: 'tom', a: [-.4, .35], d: 2.2 }, { regarde: 'our', vers: -20 }, { regarde: 'noe', vers: 'tom' }, { plan: [[-.6, .3, 1.5], [1.1, 0, 1.9]], type: 'taille' }, { attend: 2.2 }, { regarde: 'tom', vers: 15 }, { plan: ['tom', 'our'], type: 'taille' }, { dit: 't1', a: false, geste: 'Coucou', pause: .3 }, { fx: 'coeur', sur: 'our', d: 1.4, R: 1.3, y: 1 }, { regarde: 'tom', vers: 'our' }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...ile, persos: { gro: gro([.75, -.05], { fache: 5.5, joie: 5.5 }), t1: O('tasse', [.12, .5], { h: .3 }), t2: O('tasse', [.42, .62], { h: .3 }), lina: eleve('lina', [-.55, .05], joie), noe: eleve('noe', [-1.2, .1], joie), our: our([1.5, .3], { oeil: -1, joie: 0, h: .75 }) }, // 6. Le gardien du chocolat
      script: [
        { regarde: 'gro', vers: 0 }, ...['noe', 'lina'].map(q => ({ regarde: q, vers: 'gro' })), { plan: ['gro'], type: 'large' }, { dit: 'g2', a: false, pause: .3 }, { regarde: 'lina', vers: 10 }, { plan: ['lina', 'gro'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Applaudir', pause: .3 }, { plan: ['noe', 'lina', 'gro', 'our'], type: 'taille' }, { dit: 'n6', a: false, pause: .4 }, { fx: 'lucioles' }, { plan: ['noe', 'lina', 'gro', 'our'], type: 'taille', avance: -.05 }, { dit: 's1', a: false, echo: true, pause: .5 }, ...['noe', 'lina'].map(q => ({ regarde: q, vers: 0 })), { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 29 : la liste du dragon exigeant', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
