// Saison 3, épisode 10 : La luciole de métal (leçon 282 : la pile et l'ampoule).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const bois = { ton: 'nuit', decor: decor('foret-nuit', .63) }, joie = { humeur: 'joie' }
const B = (s, place, o = {}) => objet('borne_s03e10', place, { signe: s, borne: 0, ...o }), amp = (p, o = {}) => objet('ampoule_s03e03', p, { tetu: false, borne: 40, dodo: 1.8, h: .62, ...o }), luc = (p, o = {}) => bete('luciole', .42, p, { flotte: .05, ...o })
const pile = (x, z, o = {}) => ({ plus: B('+', [x - .19, z], o), moins: B('-', [x + .19, z], o) }), X = .02, Y = .575
export default {
  titre: 'La luciole de métal', voix: REPLIQUES + '/s03e10', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Ampoule: 'amp', Plus: 'plus', Moins: 'moins', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...bois, fondu: .6, debut: .8, persos: { amp: amp([-.2, .2]), l1: luc([-1.1, -.6, .7]), l2: luc([1.0, -.8, .8]), l3: luc([.6, -1.2, .5]) }, // 1. Une ampoule rêve
      script: [
        { titre: 'La luciole de métal', petit: 'L\'école de Riko · Saison 3 · Épisode 10', d: 4 }, { fx: 'lucioles', n: 40 }, ...[['l1', 1], ['l2', -1], ['l3', 1]].flatMap(([n, s], i) => [{ va: n, a: [s * .9, -.6 - i * .3, .8 - i * .1], d: 6 }, { va: n, a: [-s * 1.1, -.8, .6 + i * .1], d: 7 }]), { plan: ['amp'], type: 'large', avance: .25 }, { attend: 3.6 }, { regarde: 'amp', vers: 20 }, { dit: 'n1', a: false, pause: .3 }, ...[0, 1, 2].flatMap(i => [{ va: 'amp', a: [-.2 + (i + 1) * .16, .2, .28], d: .28, retard: i * .62 }, { va: 'amp', a: [-.2 + (i + 1) * .16 + .04, .2, 0], d: .28, retard: .3 + i * .62 }, { son: son('carte'), v: .4, retard: .58 + i * .62 }]), { regarde: 'amp', vers: 0 }, { plan: ['amp'], type: 'moyen', zoom: 1.15, retard: .2, suit: true }, { attend: .5 }, { dit: 'a1', a: false, pause: .6 },
      ] },
    { ...bois, persos: { ...pile(0, 0, { fache: 1, boude: 1 }), amp: amp([-2.2, .3]) }, // 2. Ils ne se parlent plus
      script: [
        { va: 'amp', a: [-.95, .3], d: 2.2 }, { plan: ['plus', 'moins'], type: 'moyen', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['amp', 'plus', 'moins'], type: 'moyen' }, { regarde: 'amp', vers: 'plus' }, { dit: 'p1', a: false, pause: .3 }, { regarde: 'amp', vers: 'moins' }, { plan: ['plus', 'moins'], type: 'moyen', zoom: 1.1 }, { dit: 'm1', a: false, pause: .4 }, { mot: 'Hmpf.', sur: 'plus', d: 1.2, fond: '#ffd3c4' }, { mot: 'Hmpf.', sur: 'moins', d: 1.2, fond: '#cfe0ff', retard: .5 }, { attend: 1.8 },
      ] },
    { ...bois, persos: { ...pile(0, .1, { fache: 1, boude: 1 }), amp: amp([-.34, .1, .6]), noe: eleve('noe', [-1.0, -.05]), lina: eleve('lina', [2.6, -.1]) }, // 3. Un seul côté, ça ne suffit pas
      script: [
        { regarde: 'noe', vers: 'amp' }, { plan: ['noe', 'plus', 'moins'], type: 'taille' }, { dit: 'o2', a: false, geste: 'S_Tend', pause: .3 }, { mot: 'Rien.', sur: 'amp', d: 1.6, retard: 1 }, { va: 'amp', a: [.18, .1, .78], d: .5, retard: 2 }, { mot: 'Rien.', sur: 'amp', d: 1.6, retard: 2.7 }, { son: son('tampon'), v: .4, retard: 1 }, { son: son('tampon'), v: .4, retard: 2.7 }, { dit: 'o1', a: false, geste: 'S_Parle2', pause: .3 }, { plan: ['amp', 'plus', 'moins'], type: 'moyen' }, { regarde: 'amp', vers: 0 }, { dit: 'a2', a: false, pause: .3 }, { va: 'lina', a: [1.0, -.05], d: 1.8 }, { plan: ['noe', 'plus', 'moins', 'lina'], type: 'taille', suit: true }, { regarde: 'lina', vers: 'amp' }, { attend: 1.9 },
      ] },
    { ...bois, persos: { amp: amp([.1, .25], { h: 1.05 }), lina: eleve('lina', [-.75, .1]), noe: eleve('noe', [1.15, 0]) }, // 4. Le plot et le culot
      script: [
        { plan: ['lina', 'amp', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 'amp' }, { dit: 'n3', a: false, pause: .3 }, { panneau: ['Le plot : la pointe', 'Le culot : le métal'] }, { coche: 0, retard: 1.6 }, { coche: 1, retard: 4 }, { son: son('etoile-1'), v: .35, retard: 1.6 }, { son: son('etoile-2'), v: .35, retard: 4 }, { plan: ['amp'], type: 'moyen', dy: -.22, zoom: 1.1 }, { dit: 'l1', a: false, pause: .4 }, { finPanneau: true }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Non', pause: .4 }, { regarde: 'lina', vers: 5 }, { dit: 'l3', a: false, geste: 'Idee', pause: .3 },
      ] },
    { ...bois, persos: { plus: B('+', [-.19, .1], { fache: 1, boude: 1, calme: 5.2, joint: 14.6, joie: 15 }), moins: B('-', [.19, .1], { fache: 1, boude: 1, calme: 5.2, joint: 14.9, joie: 15 }), amp: amp([-1, .25]), lina: eleve('lina', [1.15, -.05]) }, // 5. Sans toi, moi non plus
      script: [
        { plan: ['amp', 'plus', 'moins', 'lina'], type: 'taille' }, { regarde: 'lina', vers: 'plus' }, { regarde: 'amp', vers: 'plus' }, { dit: 'n4', a: false, pause: .4 }, { plan: ['plus', 'moins'], type: 'moyen', zoom: 1.1, avance: .1 }, { dit: 'p2', a: false, pause: .4 }, { dit: 'm2', a: false, pause: .4 }, { va: 'amp', a: [-.6, .15, .7], d: .5 }, { va: 'amp', a: [X, .1, Y], d: .5 }, { plan: ['amp', 'plus', 'moins'], type: 'moyen', suit: true }, { attend: 1.9 },
      ] },
    { ...bois, persos: { plus: B('+', [-.19, .1], { joint: -1, joie: 0 }), moins: B('-', [.19, .1], { joint: -1, joie: 0 }), amp: amp([X, .1, Y], { allume: 1, joie: 1 }), lina: eleve('lina', [1.0, -.05]), noe: eleve('noe', [-1.0, -.05]), l1: luc([3, .3, 1.5]) }, // 6. Bonsoir
      script: [
        { regarde: 'lina', vers: 'amp' }, { regarde: 'noe', vers: 'amp' }, { plan: ['amp', 'plus', 'moins'], type: 'moyen' }, { attend: .5 }, { son: son('jeu-ouvre'), v: .6 }, { fx: 'halo', sur: 'amp', y: .45, R: 2.8 }, { humeur: ['lina', 'noe'], est: 'joie' }, { attend: .9 }, { plan: ['noe', 'plus', 'amp', 'moins', 'lina'], type: 'taille' }, { dit: 'n5', a: false, pause: .3 }, { plan: ['amp'], type: 'moyen', zoom: 1.2 }, { dit: 'a3', a: false, pause: .4 }, { plan: ['noe', 'plus', 'amp', 'lina'], type: 'taille' }, { dit: 'o3', a: 'amp', geste: 'Hourra', pause: .3 }, { va: 'l1', a: [.62, .25, 1.0], d: 2.8 }, { regarde: 'l1', vers: 'amp', retard: 2.8 }, { regarde: 'amp', vers: 'l1', retard: 2.5 }, { plan: ['amp', 'l1', 'plus', 'moins'], type: 'moyen', suit: true, retard: .8 }, { dit: 'n6', a: false, pause: .2 }, { mot: 'Bonsoir.', sur: 'l1', d: 1.8, fond: '#fff3c9' }, { fx: 'coeur', sur: 'amp', y: .7, d: 2 }, { attend: 1.9 }, { fx: 'lucioles', n: 40 }, { plan: ['noe', 'plus', 'amp', 'lina'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Coeur' }, { titre: 'À dimanche !', petit: 'Épisode 11 : le cercle des amis du courant', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
