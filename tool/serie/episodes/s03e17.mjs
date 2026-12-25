// Saison 3, épisode 17 : Trois pas à droite de la lune (leçon 293 : programmer un déplacement).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ciel = { decor: decor('ciel', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e17', place, o), tor = (p, o = {}) => O('tortue', p, { tetu: false, borne: 45, h: .78, ...o }), sol = (o = {}) => ({ sol: O('damier', [0, 0], o) }), lune = (o = {}) => O('lune', [-1.25, -1.2, .85], { tetu: false, ...o }), VUE = [[-1.35, 0, 1.6], [1.35, 0, 1.6]]
const A = [-1.25, -.25], DX = .5
export default {
  titre: 'Trois pas à droite de la lune', voix: REPLIQUES + '/s03e17', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Tortue: 'tor', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...ciel, fondu: .6, debut: .8, persos: { ...sol(), lune: lune({ joie: 0 }), tor: tor([-.25, .25]) }, // 1. Elle obéit à tout
      script: [
        { titre: 'Trois pas à droite de la lune', petit: 'L\'école de Riko · Saison 3 · Épisode 17', d: 4 }, { plan: VUE, type: 'taille', avance: .1, haut: .12 }, { attend: 3.4 }, { regarde: 'tor', vers: 0 }, { plan: ['tor'], type: 'large', avance: .1 }, { dit: 'n1', a: false, pause: .3 }, { mot: 'Avance !', sur: 'tor', d: 1.3, fond: '#ffe07a' }, { attend: 1.2 }, { va: 'tor', a: [1.4, .25], d: 5, retard: .9 }, { dit: 't1', a: false, pause: .2 }, { plan: VUE, type: 'taille', haut: .12 }, { attend: 1.4 },
      ] },
    { ...ciel, persos: { ...sol(), lune: lune(), tor: tor([-2.6, .25]), lina: eleve('lina', [-.4, -.75]), noe: eleve('noe', [.35, -.75]) }, // 2. Le tour du ciel
      script: [
        { va: 'tor', a: [2.6, .25], d: 3.4 }, { va: 'tor', a: [-2.6, .4], d: .1, retard: 3.5 }, { va: 'tor', a: [.95, .4], d: 3.6, retard: 3.7 }, ...['lina', 'noe'].map(q => ({ regarde: q, vers: 0 })), { plan: VUE, type: 'taille', haut: .1 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'noe', vers: 'tor' }, { dit: 'o2', a: false, geste: 'Stop', pause: .3 }, { mot: 'Arrête !', sur: 'noe', d: 1.2, fond: '#ffd3c4' }, { regarde: 'tor', vers: 0 }, { plan: ['tor'], type: 'large' }, { attend: .5 }, { dit: 't2', a: false, pause: .4 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...ciel, persos: { ...sol({ fleches: 1 }), lune: lune({ joie: 0 }), btn: O('touche', [.25, .75]), tor: tor(A), lina: eleve('lina', [1.35, -.55]) }, // 3. Un ordre à la fois
      script: [
        { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'S_Parle4', pause: .3 }, { plan: VUE, type: 'taille', haut: .3 }, { panneau: ['Avancer 3', 'Tourner à droite', 'Avancer 2'] }, { coche: 0, ok: true, retard: 1 }, { coche: 1, ok: true, retard: 2.4 }, { coche: 2, ok: true, retard: 3.8 }, { dit: 'l1', a: false, geste: 'Compter', pause: .4 }, { dit: 'n3', a: false, pause: .4 }, { finPanneau: true },
      ] },
    { ...ciel, persos: { ...sol({ fleches: 1 }), lune: lune({ joie: 5 }), btn: O('touche', [.25, .75], { appui: 6.4 }), tor: tor(A, { joie: 6.4 }), lina: eleve('lina', [1.35, -.55]), noe: eleve('noe', [.85, -.75]) }, // 4. Un, deux, trois
      script: [
        { regarde: 'tor', vers: 90 }, ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'tor' })), { plan: VUE, type: 'taille', haut: .3 }, ...[1, 2, 3].flatMap((n, i) => [{ va: 'tor', a: [A[0] + n * DX, A[1]], d: .6, retard: .3 + i * .8 }, { mot: '' + n, sur: 'tor', d: .7, retard: .4 + i * .8, fond: '#cfefff' }, { son: son('carte'), v: .4, retard: .8 + i * .8 }]), ...[1, 2].flatMap((n, i) => [{ va: 'tor', a: [.25, A[1] + n * DX - (i ? .12 : 0)], d: .7, retard: 4 + i * .9 }, { mot: '' + n, sur: 'tor', d: .7, retard: 4.1 + i * .9, fond: '#cfefff' }, { son: son('carte'), v: .4, retard: 4.5 + i * .9 }]), { mot: 'À droite', sur: 'tor', d: 1, retard: 2.9, fond: '#ffe07a' }, { attend: .4 }, { dit: 't3', a: false, pause: 1.9 }, { son: son('jeu-ouvre'), v: .6, retard: .3 }, { attend: 1.4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['noe', 'lina'], type: 'taille' }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 5 }, { dit: 'l3', a: false, geste: 'Applaudir', pause: .3 },
      ] },
    { ...ciel, persos: { ...sol(), pas: O('passerelle', [-1.5, -1.25], { deplie: .9 }), lune: O('lune', [1.75, -1.4, .75], { tetu: false, joie: 0 }), tor: tor([-.6, .5], { joie: 0 }), lina: eleve('lina', [.45, .35], joie), noe: eleve('noe', [1.1, .35], joie) }, // 5. Le pont des nuages
      script: [
        ...['lina', 'noe'].map(q => ({ regarde: q, vers: 160 })), { plan: [[-1.4, -.5, 1.7], [1.8, -.5, 1.7]], type: 'taille', haut: .1 }, { son: son('papier'), v: .6, retard: .9 }, { son: son('construit'), v: .4, retard: 1.6 }, { mot: 'Zzzzip !', sur: 'pas', d: 1.6, fond: '#ffd1e3', retard: 1 }, { dit: 'n5', a: false, pause: .2 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Hourra', pause: .3 }, { va: 'tor', a: [-.6, .15], d: .6 }, { va: 'tor', a: [-1.1, .15], d: .6, retard: .8 }, { va: 'tor', a: [-1.1, .65], d: .6, retard: 1.6 }, { va: 'tor', a: [-.6, .65], d: .6, retard: 2.4 }, { plan: [[-1.4, 0, 1.1], [.4, 0, 1.1]], type: 'taille', haut: .3 }, { mot: 'Encore, encore !', sur: 'tor', d: 2, retard: .6 }, { dit: 'n4', a: false, pause: .6 },
      ] },
    { ...ciel, ton: 'soir', persos: { ...sol(), lune: lune({ joie: 0 }), tor: tor([.05, .55], { dodo: 0, joie: 0 }), lina: eleve('lina', [-.65, .2], joie), noe: eleve('noe', [.75, .2], joie) }, // 6. Repose-toi
      script: [
        { regarde: 'tor', vers: 0 }, { regarde: 'lina', vers: 'tor' }, { regarde: 'noe', vers: 'tor' }, { plan: ['lina', 'tor', 'noe'], type: 'taille', avance: .08 }, { dit: 'n6', a: false, pause: .2 }, { mot: 'Zzz…', sur: 'tor', d: 2.4 }, { attend: 1 }, { fx: 'lucioles' }, { plan: VUE, type: 'taille', haut: .1, avance: -.06 }, { dit: 's1', a: false, echo: true, pause: .5 }, ...['lina', 'noe'].map(q => ({ regarde: q, vers: 0 })), { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Chut' }, { titre: 'À dimanche !', petit: 'Épisode 18 : le robot qui n\'osait pas avancer', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
