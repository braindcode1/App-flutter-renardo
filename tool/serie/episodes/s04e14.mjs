// Saison 4, épisode 14 : Le violet qui n'existait pas (leçon 258 : rouge + jaune = orange, jaune + bleu = vert, bleu + rouge = violet).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const jardin = { decor: decor('potager', .6) }, joie = { humeur: 'joie' }, JA = '#ffcf1e', BL = '#2f6fe8', RO = '#e8302f'
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e14', place, o), ...t != null ? { taille: t } : {} }), goutte = (couleur, place, o = {}) => objet('goutte_s04e13', place, { couleur, tetu: false, borne: 60, ...o }), prune = (place, o = {}) => O('prune', place, { tetu: false, borne: 45, h: .85, ...o })
export default {
  titre: 'Le violet qui n\'existait pas', voix: REPLIQUES + '/s04e14', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Prune: 'prune', Rouge: 'ro', Bleu: 'bl', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...jardin, fondu: .6, debut: .8, persos: { prune: prune([.35, 0]), noe: eleve('noe', [-1.7, .1], joie) }, // 1. Une prune sans couleur
      script: [
        { titre: 'Le violet qui n\'existait pas', petit: 'L\'école de Riko · Saison 4 · Épisode 14', d: 4 }, { plan: ['prune'], type: 'large', avance: .3 }, { attend: 3.4 }, { va: 'prune', a: [.1, .05], d: 1.2 }, { va: 'prune', a: [.45, 0], d: 1.6 }, { plan: ['prune'], type: 'moyen', suit: true }, { dit: 'n1', a: false, pause: .2 }, { va: 'noe', a: [-.45, .1], d: 1.6 }, { plan: ['noe', 'prune'], type: 'taille', suit: true }, { attend: 1.5 }, { regarde: 'noe', vers: 'prune' }, { regarde: 'prune', vers: 'noe' }, { dit: 'o1', a: 'prune', geste: 'Saluer', pause: .4 }, { regarde: 'prune', vers: -10 }, { plan: ['prune'], type: 'moyen' }, { dit: 'r1', a: false, pause: .2 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Timide', pause: .3 },
      ] },
    { ...jardin, persos: { prune: prune([.55, 0]), noe: eleve('noe', [-.85, -.05]), bl: goutte(BL, [-.3, .45]), ro: goutte(RO, [.05, .55], { k: 2 }) }, // 2. En bleu, en rouge
      script: [
        { regarde: 'bl', vers: 'prune' }, { regarde: 'ro', vers: 'prune' }, { regarde: 'noe', vers: 'prune' }, { plan: ['noe', 'bl', 'ro', 'prune'], type: 'taille' }, { attend: .5 }, { regarde: 'prune', vers: -6 }, { humeur: 'prune', est: 'bleue' }, { son: son('construit'), v: .4 }, { plan: ['prune'], type: 'moyen', avance: .1, retard: .6 }, { dit: 'r2', a: false, avec: true, retard: .7 }, { attend: 3.2 }, { humeur: 'prune', est: 'rouge' }, { son: son('construit'), v: .4 }, { attend: 3 }, { humeur: 'prune', est: 'grise' }, { attend: .9 },
      ] },
    { ...jardin, persos: { ro: goutte(RO, [-.35, .15], { humeur: 'boude', fache: 1 }), bl: goutte(BL, [.3, .15], { humeur: 'boude', fache: 1, k: 2 }), ja: goutte(JA, [.9, 0], { k: 1 }), lina: eleve('lina', [-1.9, -.05]) }, // 3. Non, non !
      script: [
        { regarde: 'ro', vers: -50 }, { regarde: 'bl', vers: 50 }, { regarde: 'ja', vers: 'bl' }, { plan: ['ro', 'bl', 'ja'], type: 'moyen', avance: .1 }, { dit: 'n2', a: false, pause: .2 }, { regarde: 'ro', vers: 0 }, { dit: 'u1', a: false, pause: .1 }, { regarde: 'bl', vers: 0 }, { dit: 'v1', a: false, pause: .3 }, { regarde: 'ro', vers: -50 }, { regarde: 'bl', vers: 50 }, { va: 'lina', a: [-1, -.05], d: 1.2 }, { plan: ['lina', 'ro', 'bl'], type: 'taille', suit: true }, { attend: 1.1 }, { regarde: 'lina', vers: 'ro' }, { dit: 'l1', a: 'ro', geste: 'S_Parle2', pause: .4 },
      ] },
    { ...jardin, persos: { fo: O('flaque', [-.62, .3], { couleur: '#cfe6ee' }), fv: O('flaque', [.62, .3], { couleur: '#cfe6ee' }), ro: goutte(RO, [-.9, .25], { humeur: 'danse', joie: 0 }), ja: goutte(JA, [-.35, .25], { humeur: 'danse', joie: 0, k: 1 }), ja2: goutte(JA, [.35, .25], { humeur: 'danse', joie: 0, k: 1 }), bl: goutte(BL, [.9, .25], { humeur: 'danse', joie: 0, k: 2 }) }, // 4. Orange et vert
      script: [
        { plan: ['ro', 'ja', 'ja2', 'bl'], type: 'moyen', haut: .16 }, { fx: 'poussiere', sur: 'fo', R: .6, h: .5, n: 26, d: 5, couleur: '#ffb04a' }, { fx: 'poussiere', sur: 'fv', R: .6, h: .5, n: 26, d: 5, couleur: '#8ae86a' }, { humeur: 'fo', est: 'orange' }, { mot: 'Orange !', sur: 'ro', d: 2, retard: .7, fond: '#ffc48a' }, { son: son('etoile-1'), v: .4, retard: .7 }, { humeur: 'fv', est: 'vert' }, { mot: 'Vert !', sur: 'bl', d: 2, retard: 3, fond: '#c4f0b0' }, { son: son('etoile-2'), v: .4, retard: 3 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...jardin, persos: { fl: O('flaque', [0, .3], { couleur: '#cfe6ee' }, 1.3), ro: goutte(RO, [-.5, .2]), bl: goutte(BL, [.5, .2], { k: 2 }), lina: eleve('lina', [-1.15, -.1]) }, // 5. On danse !
      script: [
        { regarde: 'lina', vers: 'fl' }, { regarde: 'ro', vers: 'bl' }, { regarde: 'bl', vers: 'ro' }, { plan: ['ro', 'bl'], type: 'moyen' }, { attend: .5 }, { dit: 'u2', a: 'bl', pause: .1 }, { dit: 'v2', a: 'ro', pause: .1 }, { humeur: 'ro', est: 'danse' }, { humeur: 'bl', est: 'danse' }, { va: 'ro', a: [-.2, .45], d: .8 }, { va: 'bl', a: [.2, .1], d: .8 }, { va: 'ro', a: [.25, .2], d: .8 }, { va: 'bl', a: [-.25, .35], d: .8 }, { va: 'ro', a: [-.28, .25], d: .9 }, { va: 'bl', a: [.28, .25], d: .9 }, { plan: ['ro', 'bl', 'fl'], type: 'moyen', haut: .18, avance: .1 }, { attend: 1.4 }, { humeur: 'fl', est: 'violet' }, { son: son('etoile-3'), v: .5 }, { fx: 'poussiere', sur: 'fl', R: .8, h: .8, n: 50, d: 4, couleur: '#b06bff' }, { attend: 1 }, { plan: ['lina', 'ro', 'bl'], type: 'taille' }, { dit: 'l2', a: 'fl', geste: 'MontrerEnBas', pause: .1 }, { dit: 'v3', a: 'fl', pause: .1 }, { plan: ['fl', 'ro', 'bl'], type: 'moyen', haut: .3 }, { dit: 'n4', a: false, pause: .2 }, { dit: 'u3', a: false, pause: .3 },
      ] },
    { ...jardin, persos: { prune: prune([.1, 0], { humeur: 'grise' }), ro: goutte(RO, [-.6, .3], { joie: 0 }), bl: goutte(BL, [.8, .3], { joie: 0, k: 2 }) }, // 6. Sublime
      script: [
        { regarde: 'ro', vers: 'prune' }, { regarde: 'bl', vers: 'prune' }, { regarde: 'prune', vers: 0 }, { plan: ['ro', 'prune', 'bl'], type: 'moyen' }, { attend: .6 }, { humeur: 'prune', est: 'violette' }, { fx: 'poussiere', sur: 'prune', R: .8, h: .9, n: 50, d: 3, couleur: '#c08aff' }, { eclat: true }, { son: son('etoile-3'), v: .5 }, { attend: 1.4 }, { plan: ['prune'], type: 'moyen', avance: .12 }, { dit: 'r3', a: false, pause: .5 },
      ] },
    { ...jardin, ton: 'soir', decor: decor('potager', .6, { teinte: '#e8c8f0' }), persos: { fl: O('flaque', [.35, .5], { couleur: '#8fd0ee' }, 1.2), prune: prune([.35, -.05], { humeur: 'violette', joie: 0 }), lina: eleve('lina', [-.45, 0], joie), noe: eleve('noe', [-1.1, .1], joie), ro: goutte(RO, [1.05, .1], { joie: 0 }), bl: goutte(BL, [1.45, .15], { joie: 0, k: 2 }) }, // 7. Jusqu'au soir
      script: [
        { regarde: 'prune', vers: 'fl' }, { regarde: 'lina', vers: 'prune' }, { regarde: 'noe', vers: 'prune' }, { regarde: 'ro', vers: 'bl' }, { regarde: 'bl', vers: 'ro' }, { plan: ['prune', 'fl'], type: 'large', haut: .2, avance: .12 }, { dit: 'n5', a: false, pause: .3 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'prune', y: .6, R: 3, o: .45, couleur: '#d0a0ff' }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 8 }, { regarde: 'prune', vers: 0 }, { plan: ['noe', 'lina', 'prune', 'ro', 'bl'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 15 : le lac froid et la maison chaude', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
