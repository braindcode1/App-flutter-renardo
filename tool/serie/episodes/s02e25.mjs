// Saison 2, épisode 25 : La porte aux lettres romaines (leçon 69 : les siècles).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const gro = { decor: decor('grotte', .6) }, soir = { decor: decor('portail-temps', .6, { teinte: '#d9ccf5' }) }, porte = (p, h = 1.8, o = {}) => ob('porte69', p, h, o), let_ = (l, c, p, o = {}, h = .5) => ob('lettre63', p, h, { l, c, face: true, ...o })
export default {
  titre: 'La porte aux lettres romaines', voix: REPLIQUES + '/s02e25', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'La Porte': 'porte', 'Le I': 'i3', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...gro, fondu: .6, debut: .8, persos: { porte: porte([.35, -.35]), noe: eleve('noe', [-.75, .3], { humeur: 'surpris' }) }, // 1. La trace d'un nez
      script: [
        { titre: 'La porte aux lettres romaines', petit: 'L\'école de Riko · Saison 2 · Épisode 25', d: 3.8 }, { plan: [[-1.1, .1, 1.8], [1.1, .1, 1.8]], type: 'moyen', avance: .2 }, { regarde: 'noe', vers: 'porte' }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'S_Tend', pause: .5 }, { plan: [[-.3, -.3, 1.9], [1, -.3, 1.9]], type: 'taille' }, { dit: 'p1', a: false, pause: .6 },
      ] },
    { ...gro, persos: { i1: let_('X', '#e8574a', [-.85, .3], { d: 1 }), i2: let_('V', '#4f8fc4', [0, .3], { d: 2 }), i3: let_('I', '#5fa86a', [.85, .3], { d: 3 }) }, // 2. Le I vaut un
      script: [
        { plan: [[-1.15, .2, .8], [1.15, .2, .8]], type: 'taille', avance: .1 }, { mot: '10', sur: 'i1', d: 3.4, fond: '#ffd9e2', retard: 3.4 }, { mot: '5', sur: 'i2', d: 4.6, fond: '#cfeaff', retard: 1.8 }, { mot: '1', sur: 'i3', d: 6, fond: '#d6f5d0', retard: .3 }, { dit: 'n2', a: false, pause: .6 }, { plan: ['i3'], type: 'taille' }, { regarde: 'i3', vers: 0 }, { dit: 'i1', a: false, pause: .5 },
      ] },
    { ...gro, persos: { x: let_('X', '#e8574a', [-2.6, .55], { d: 1 }, .38), v: let_('V', '#4f8fc4', [-2.6, .6], { d: 2 }, .38), i3: let_('I', '#5fa86a', [-2.6, .6], { d: 3 }, .38), i4: let_('I', '#5fa86a', [-2.6, .6], { d: 4 }, .38), i5: let_('I', '#5fa86a', [-2.6, .55], { d: 5 }, .38), porte: porte([.5, -.4], 1.75), lina: eleve('lina', [-.7, .05]) }, // 3. XVIII
      script: [
        { plan: [[-1.1, .1, 1.7], [1.15, .1, 1.7]], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'MontrerEnHaut', pause: .2 }, ...['x', 'v', 'i3', 'i4', 'i5'].map((k, i) => ({ va: k, a: [-.75 + i * .4, .62], d: 1.8, retard: (4 - i) * .15 })), { attend: 2.5 }, { humeur: 'porte', est: 'code' }, { son: son('etoile-3'), v: .6 }, { attend: .5 }, { dit: 'p2', a: false, pause: .1 }, { humeur: 'porte', est: 'ouvre' }, { son: son('jeu-ouvre'), v: .6 }, { fx: 'halo', sur: 'porte', y: .9, R: 3, d: 4 }, { attend: 1.6 },
      ] },
    { ...soir, persos: { porte: porte([.55, -.5], 1.75, { etat: 'code' }), i3: let_('I', '#5fa86a', [.95, .5], {}, .42), lina: eleve('lina', [-.4, .15], joie), noe: eleve('noe', [-1, .35], joie) }, // 4. Merci, en latin
      script: [
        { humeur: 'porte', est: 'ouvre' }, { fx: 'lucioles' }, { plan: [[-1.3, .1, 1.7], [1.3, .1, 1.7]], type: 'taille', avance: .12 }, { mot: 'Gratias !', sur: 'porte', d: 2.8, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .4 }, { fx: 'halo', sur: 'porte', y: .9, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 26 : le géant qui ne trouvait plus sa chaise', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
