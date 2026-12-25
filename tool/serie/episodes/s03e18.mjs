// Saison 3, épisode 18 : Le robot qui n'osait pas avancer (leçon 294 : les capteurs du robot).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const labo = { decor: decor('laboratoire', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e18', place, o), til = (p, o = {}) => O('tilt', p, { tetu: false, borne: 45, ...o }), mur = (p, o = {}) => O('murface', p, { tetu: false, borne: 30, ...o })
export default {
  titre: 'Le robot qui n\'osait pas avancer', voix: REPLIQUES + '/s03e18', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Tilt: 'til', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...labo, fondu: .6, debut: .8, persos: { til: til([-1.1, .3], { boums: [15.5] }), mur: mur([1.1, .1]) }, // 1. Peur des murs
      script: [
        { titre: 'Le robot qui n\'osait pas avancer', petit: 'L\'école de Riko · Saison 3 · Épisode 18', d: 4 }, { plan: ['til', 'mur'], type: 'taille', avance: .1 }, { attend: 3.4 }, { regarde: 'til', vers: 0 }, { plan: ['til'], type: 'large' }, { dit: 'n1', a: false, pause: .3 }, { va: 'til', a: [.2, .2], d: 6.6 }, { plan: ['til', 'mur'], type: 'taille' }, { dit: 'n2', a: false, pause: .5 }, { son: son('tampon'), v: .7 }, { mot: 'Boum.', sur: 'til', d: 1.2, fond: '#ffd3c4' }, { attend: .8 }, { dit: 't1', a: false, pause: .4 },
      ] },
    { ...labo, persos: { til: til([.1, .15]), lina: eleve('lina', [-.65, .1]), noe: eleve('noe', [.95, .1]) }, // 2. Ferme les yeux, Noé
      script: [
        ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'til' })), { regarde: 'til', vers: 0 }, { plan: ['til'], type: 'large' }, { dit: 't2', a: false, pause: .3 }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'til', 'noe'], type: 'taille' }, { dit: 'l2', a: 'noe', geste: 'S_Parle3', pause: .2 }, { regarde: 'noe', vers: 20 }, { plan: ['noe'], type: 'taille' }, { humeur: 'noe', est: 'ferme' }, { mot: 'Yeux fermés', sur: 'noe', d: 1.6, fond: '#cfe0ff' }, { attend: 1.7 }, { dit: 'o2', a: false, geste: 'JaiPeur', pause: .3 }, { humeur: 'noe', est: 'content' }, { plan: ['lina', 'til', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 'til' }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { ...labo, persos: { t: objet('souche5', [.55, .2], { h: .42 }), bis: O('biscuits', [.55, .2, .42], { ouvre: 1.6 }), noe: eleve('noe', [-.25, .1]), lina: eleve('lina', [-.95, 0]) }, // 3. La boîte à biscuits
      script: [
        ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'bis' })), { plan: ['lina', 'noe', 't'], type: 'taille' }, { geste: 'noe', nom: 'S_Tend' }, { attend: 1.5 }, { son: effet('porte'), v: .4 }, { plan: ['bis', 't'], type: 'large' }, { mot: 'Oh !', sur: 'bis', d: 1.3 }, { attend: 1.7 }, { regarde: 'noe', vers: 0 }, { plan: ['noe', 't'], type: 'taille' }, { dit: 'o1', a: false, geste: 'S_Parle4', pause: .4 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { panneau: ['Capteurs', 'Programme', 'Moteurs'] }, { coche: 0, ok: true, retard: 1 }, { coche: 1, ok: true, retard: 2.6 }, { coche: 2, ok: true, retard: 4 }, { dit: 'l1', a: false, geste: 'Compter', pause: .5 }, { finPanneau: true },
      ] },
    { ...labo, persos: { til: til([.05, .2], { yeux: 1.7, joie: 1.7 }), lina: eleve('lina', [-.75, .1]), noe: eleve('noe', [.9, .1]) }, // 4. Il voit
      script: [
        ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'til' })), { regarde: 'til', vers: 0 }, { plan: ['lina', 'til', 'noe'], type: 'taille' }, { geste: 'lina', nom: 'S_Tend' }, { attend: 1 }, { plan: ['til'], type: 'large', avance: .1 }, { attend: .6 }, { son: son('jeu-ouvre'), v: .6 }, { fx: 'halo', sur: 'til', y: .5, R: 2.4, d: 3 }, { mot: 'Clic !', sur: 'til', d: 1.3, fond: '#cdeccf' }, { attend: 1.2 }, { dit: 'l3', a: false, pause: .3 }, { plan: ['lina', 'til', 'noe'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...labo, persos: { til: til([-1.6, .4], { yeux: -1, joie: 0 }), mur: mur([1.15, -.1], { joie: 6 }), noe: eleve('noe', [-.3, -.6], joie) }, // 5. Pour le plaisir de ne pas se cogner
      script: [
        { regarde: 'noe', vers: 'til' }, { va: 'til', a: [.35, .35], d: 1.8 }, { plan: [[-1.3, 0, 1.2], [1.6, 0, 1.2]], type: 'taille' }, { attend: 1.7 }, { regarde: 'til', vers: 20 }, { dit: 't3', a: false, pause: .1 }, { va: 'til', a: [.35, 1.0], d: .8 }, { va: 'til', a: [-1.4, 1.0], d: 1.6, retard: .9 }, { va: 'til', a: [-1.4, .4], d: .7, retard: 2.6 }, { va: 'til', a: [.35, .35], d: 1.6, retard: 3.4 }, { va: 'til', a: [.35, 1.0], d: .7, retard: 5.1 }, { va: 'til', a: [-.9, 1.0], d: 1.2, retard: 5.9 }, { plan: [[-1.5, 0, 1.2], [1.6, 0, 1.2]], type: 'taille', haut: .14 }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { ...labo, persos: { til: til([.05, .5], { yeux: -1, joie: 0 }), mur: mur([1.3, -.1], { joie: 0 }), lina: eleve('lina', [-.65, .2], joie), noe: eleve('noe', [-1.3, .1], joie) }, // 6. Le mur a l'air soulagé
      script: [
        { regarde: 'mur', vers: 0 }, { plan: ['mur'], type: 'large', avance: .08 }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'til', vers: 0 }, { fx: 'lucioles' }, { plan: ['noe', 'lina', 'til', 'mur'], type: 'taille', avance: -.08 }, { dit: 's1', a: false, echo: true, pause: .5 }, ...['lina', 'noe'].map(q => ({ regarde: q, vers: 0 })), { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 19 : la tour, la souris et l\'écran', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
