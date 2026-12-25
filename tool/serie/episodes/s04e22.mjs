// Saison 4, épisode 22 : La route qui rapetissait (leçon 571 : la perspective ; ce qui est loin est dessiné plus petit, les bords se rejoignent au point de fuite).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const mont = { decor: decor('montagne', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e22', place, o), ...t != null ? { taille: t } : {} }), souris = (place, o = {}) => bete('souris', .5, place, { ...joie, ...o })
// Entrer dans le tableau : plus ils avancent, plus ils sont petits, et plus ils montent vers le point de fuite (hauteur 1,37)
const loin = (qui, x, d, k0 = 1, k1 = .16, dx = .06) => [{ va: qui, a: [x + dx, -.42, .1 + 1.27 * (1 - k1)], d }, { taille: qui, a: k1, d }]
export default {
  titre: 'La route qui rapetissait', voix: REPLIQUES + '/s04e22', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Souris: 'souris', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...mont, fondu: .6, debut: .8, persos: { tab: O('tableau', [0, -.6], { humeur: 'plat' }), noe: eleve('noe', [-2.6, .3], joie), lina: eleve('lina', [-3.2, .1], joie) }, // 1. Un tableau tout plat
      script: [
        { titre: 'La route qui rapetissait', petit: 'L\'école de Riko · Saison 4 · Épisode 22', d: 4 }, { plan: ['tab'], type: 'large', avance: .3 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'noe', a: [-.35, .1], d: 2 }, { va: 'lina', a: [-1.25, .25], d: 2 }, { plan: ['lina', 'noe', 'tab'], type: 'moyen', suit: true }, { attend: 2 }, { va: 'noe', a: [-.1, -.25], d: .5 }, { attend: .5 }, { mot: 'Boum !', sur: 'noe', d: 1.1, fond: '#ffe07a' }, { son: son('tampon'), v: .7 }, { tremble: .03, d: .4 }, { humeur: 'noe', est: 'surpris' }, { va: 'noe', a: [-.25, .3], d: .6 }, { attend: .8 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'JouesGonflees', pause: .3 },
      ] },
    { ...mont, persos: { tab: O('tableau', [.45, -.6], { humeur: 'plat' }), lina: eleve('lina', [-.95, .05]), noe: eleve('noe', [-1.6, -.05]) }, // 2. Une échelle
      script: [
        { regarde: 'lina', vers: 'tab' }, { regarde: 'noe', vers: 'tab' }, { plan: [[-1.6, 0, 1], [1.75, -.6, 2.2]], type: 'moyen' }, { dit: 'r1', a: 'tab', pause: .3 }, { mot: 'Qui parle ?', sur: 'noe', d: 1.5 }, { attend: 1.5 }, { regarde: 'lina', vers: 10 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle2', pause: .4 }, { plan: [[-1.6, 0, 1], [1.75, -.6, 2.2]], type: 'moyen' }, { regarde: 'noe', vers: 'tab' }, { dit: 'o4', a: false, geste: 'LeverLesBras', pause: .1 }, { va: 'noe', a: [-1.3, .55], d: .6 }, { va: 'noe', a: [.3, -.2], d: 1.1 }, { regarde: 'lina', vers: 'noe' }, { attend: 1.7 }, { mot: 'Boum !', sur: 'noe', d: 1.1, fond: '#ffe07a' }, { son: son('tampon'), v: .7 }, { tremble: .04, d: .4 }, { va: 'noe', a: [.2, .35], d: .5 }, { attend: .7 }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'triste' }, { mot: 'Toujours plat.', sur: 'noe', d: 1.6 }, { attend: 1.8 },
      ] },
    { ...mont, persos: { tab: O('tableau', [.3, -.6], { humeur: 'plat' }), lina: eleve('lina', [-1.3, 0]) }, // 3. Le point de fuite
      script: [
        { regarde: 'lina', vers: 'tab' }, { geste: 'lina', nom: 'PresenterAGauche' }, { plan: [[-1.6, 0, 1], [1.6, -.6, 2.2]], type: 'moyen' }, { attend: .5 }, { son: son('papier'), v: .5 }, { humeur: 'tab', est: 'lignes' }, { dit: 'n2', a: false, pause: .3 }, { plan: [[-.75, -.6, 2.2], [1.35, -.6, 2.2]], type: 'moyen', avance: .1 }, { son: son('etoile-1'), v: .4 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...mont, persos: { tab: O('tableau', [0, -.6], { humeur: 'lignes' }), noe: eleve('noe', [-.4, .25], joie), lina: eleve('lina', [.45, .25], joie) }, // 4. Il se creuse
      script: [
        { regarde: 'noe', vers: 'tab' }, { regarde: 'lina', vers: 'tab' }, { plan: ['noe', 'lina', 'tab'], type: 'moyen' }, { humeur: 'tab', est: 'creuse' }, { son: son('etoile-3'), v: .5 }, { son: effet('vent'), v: .35 }, { fx: 'poussiere', sur: 'tab', R: 1.2, h: 1.8, n: 40, d: 3, couleur: '#ffe9a0' }, { attend: 1.4 }, { dit: 'l3', a: false, pause: .1 }, { va: 'noe', a: [-.32, -.42, .1], d: 1 }, { va: 'lina', a: [.3, -.42, .1], d: 1, retard: .3 }, { attend: 1.3 }, { plan: [[-1.1, -.6, 2.25], [1.1, -.6, 2.25]], type: 'moyen', avance: .22 }, ...loin('noe', 0, 6, 1, .17, -.06), ...loin('lina', 0, 6, 1, .3, .09), { dit: 'n4', a: false, pause: .1 }, { dit: 'o2', a: false, pause: .1 }, { dit: 'l2', a: false, pause: .9 },
      ] },
    { ...mont, persos: { maison: O('maison', [.35, -.75]), souris: souris([.95, .1]), noe: eleve('noe', [-2.4, .1], joie), lina: eleve('lina', [-3, -.05], joie) }, // 5. De près
      script: [
        { va: 'noe', a: [-.35, .1], d: 2 }, { va: 'lina', a: [-1, 0], d: 2 }, { plan: ['lina', 'noe', 'maison', 'souris'], type: 'moyen', suit: true }, { attend: 2 }, { regarde: 'souris', vers: -15 }, { regarde: 'noe', vers: 'souris' }, { regarde: 'lina', vers: 'souris' }, { geste: 'souris', nom: 'Coucou' }, { plan: ['souris'], type: 'moyen' }, { dit: 'r2', a: false, pause: .4 }, { plan: ['lina', 'noe'], type: 'taille' }, { regarde: 'lina', vers: 8 }, { dit: 'l4', a: false, geste: 'Surpris', pause: .3 }, { plan: [[-1.2, 0, 1], [1.2, -.75, 2]], type: 'moyen', avance: .1 }, { regarde: 'lina', vers: 'maison' }, { regarde: 'noe', vers: 'maison' }, { attend: 1.8 },
      ] },
    { ...mont, persos: { petit: O('tableau', [.95, -.35], { humeur: 'montagne' }, .34), noe: eleve('noe', [-.75, .05]), lina: eleve('lina', [-.05, 0]) }, // 6. Leur montagne, là-bas
      script: [
        { regarde: 'noe', vers: 'petit' }, { regarde: 'lina', vers: 'petit' }, { plan: ['petit'], type: 'moyen', avance: -.3 }, { dit: 'n5', a: false, avec: true }, { attend: 2.6 }, { plan: ['noe', 'lina', 'petit'], type: 'taille' }, { humeur: ['noe', 'lina'], est: 'surpris' }, { geste: 'lina', nom: 'S_Tend' }, { attend: 3.8 },
      ] },
    { ...mont, ton: 'nuit', decor: decor('montagne', .6, { teinte: '#8f98d0' }), persos: { maison: O('maison', [.25, -.8], { humeur: 'nuit' }), souris: souris([1.05, .1]), noe: eleve('noe', [-1.15, .1], joie), lina: eleve('lina', [-.5, .2], joie) }, // 7. On peut y dormir
      script: [
        { regarde: 'noe', vers: 8 }, { regarde: 'lina', vers: 6 }, { regarde: 'souris', vers: -8 }, { fx: 'lucioles' }, { plan: ['noe', 'lina', 'maison', 'souris'], type: 'moyen', avance: .1 }, { attend: .6 }, { dit: 'o3', a: false, geste: 'Bailler', pause: .3 }, { dit: 'r3', a: false, geste: 'Coucou', pause: .4 }, { dit: 's1', a: false, echo: true, pause: .3 }, { geste: 'lina', nom: 'Saluer' }, { geste: 'noe', nom: 'Saluer' }, { titre: 'À dimanche !', petit: 'Épisode 23 : le géant raide', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
