// Saison 4, épisode 25 : L'équipe des derniers choisis (leçon 341 : coopérer, respecter les règles, dire bravo).
import { decor, eleve, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const ville = { decor: decor('ville', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e25', place, o), ...t != null ? { taille: t } : {} }), ballon = (place, o = {}) => objet('ballon_s04e11', place, { taille: .55, ...o }), brume = (h, place, o = {}) => ({ ...chose('vilain-nuage', h, place, { tetu: false, borne: 60, flotte: .05 }), ...o })
// Les onze : Lina et Noé au milieu, devant
const ONZE = [['adam', -1.35, -.75], ['awa', -.8, -.85], ['kenji', -.27, -.8], ['emma', .27, -.85], ['hugo', .8, -.8], ['ines', 1.35, -.75], ['chloe', -1.1, -.1], ['noe', -.55, .05], ['lina', 0, .1], ['samuel', .55, .05], ['mei', 1.1, -.1]]
const onze = o => Object.fromEntries(ONZE.map(([n, x, z]) => [n, eleve(n, [x, z], o)])), tous = f => ONZE.map(([n], i) => f(n, i))
const passe = (a, b, d = .5) => [{ son: son('tampon'), v: .4 }, { va: 'ballon', a: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .15, .35], d: d / 2 }, { va: 'ballon', a: [b[0], b[1] + .15, 0], d: d / 2 }, { attend: d + .12 }]
export default {
  titre: 'L\'équipe des derniers choisis', voix: REPLIQUES + '/s04e25', musique: musique('course'), volume: .28,
  qui: { Narrateur: '-', 'La Brume': 'brume', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...ville, fondu: .6, debut: .8, persos: onze({ humeur: 'triste' }), // 1. Ils sont onze
      script: [
        { titre: 'L\'équipe des derniers choisis', petit: 'L\'école de Riko · Saison 4 · Épisode 25', d: 4 }, { plan: ['adam', 'lina', 'ines'], type: 'moyen', avance: .12 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille' }, { humeur: 'noe', est: 'joie' }, { dit: 'o1', a: 'lina', geste: 'S_Tend', pause: .3 }, ...tous(n => ({ humeur: n, est: 'joie' })), { regarde: 'noe', vers: 0 }, { plan: ['adam', 'lina', 'ines'], type: 'moyen' }, ...tous((n, i) => ({ geste: n, nom: i % 2 ? 'Hourra' : 'LeverLesBras' })), { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...ville, persos: { b2: brume(.55, [2.3, -.5]), brume: brume(.75, [2.9, 0]), b3: brume(.5, [3.5, -.3]), ballon: ballon([-.15, .35]), hugo: eleve('hugo', [-.7, 0], joie) }, // 2. L'équipe de la brume
      script: [
        { plan: ['hugo', 'ballon'], type: 'taille' }, { attend: .6 }, { va: 'brume', a: [.35, .1], d: 1.1 }, { va: 'b2', a: [.95, -.5], d: 1.2 }, { va: 'b3', a: [1.35, .05], d: 1.3 }, { son: effet('vent'), v: .5 }, { plan: ['hugo', 'brume', 'b3'], type: 'taille', suit: true }, { attend: 1 }, { va: 'hugo', a: [-1.15, -.05], d: .4 }, { humeur: 'hugo', est: 'surpris' }, { mot: 'Hé !', sur: 'hugo', d: 1 }, { va: 'ballon', a: [-.3, .5], d: .5 }, { attend: 1 }, { regarde: 'brume', vers: 0 }, { regarde: 'b2', vers: 0 }, { regarde: 'b3', vers: -10 }, { plan: ['brume'], type: 'moyen' }, { dit: 'u1', a: false, pause: .3 },
      ] },
    { ...ville, persos: { ballon: ballon([0, .5]), noe: eleve('noe', [-1.1, .2]), awa: eleve('awa', [1.1, .2]), kenji: eleve('kenji', [-.75, -.55]), emma: eleve('emma', [.75, -.55]), lina: eleve('lina', [1.7, -.3]) }, // 3. Chacun pour soi
      script: [
        { plan: ['noe', 'kenji', 'emma', 'awa'], type: 'moyen' }, { va: 'noe', a: [-.45, .3], d: .8 }, { va: 'awa', a: [.45, .3], d: .8 }, { va: 'kenji', a: [-.12, -.3], d: .8 }, { va: 'emma', a: [.95, -.35], d: .8 }, { attend: .7 }, { dit: 'o2', a: false, geste: 'LeverLesBras', pause: .1 }, { mot: 'Moi !', sur: 'awa', d: 1 }, { mot: 'Moi !', sur: 'kenji', d: 1, retard: .3 }, { mot: 'Moi !', sur: 'emma', d: 1, retard: .6 }, { son: son('tampon'), v: .6, retard: .5 }, { tremble: .02, d: .8 }, { va: 'ballon', a: [.2, 1.5], d: 1 }, { attend: 1.7 }, { va: 'lina', a: [1, .35], d: .9 }, { va: 'awa', a: [.4, -.05], d: .7 }, { attend: 1 }, { regarde: 'lina', vers: -8 }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...ville, persos: { but: O('but', [1.05, -1]), brume: brume(.7, [1.05, -.45]), ballon: ballon([-1.3, .4]), lina: eleve('lina', [-1.35, .1], joie), kenji: eleve('kenji', [-.75, -.6], joie), awa: eleve('awa', [-.3, .15], joie), noe: eleve('noe', [.35, -.1], joie) }, // 4. On se passe le ballon
      script: [
        { regarde: 'brume', vers: -25 }, { regarde: 'lina', vers: 'kenji' }, { regarde: 'kenji', vers: 'lina' }, { regarde: 'awa', vers: 'lina' }, { regarde: 'noe', vers: 'awa' }, { plan: ['lina', 'kenji', 'awa', 'noe', 'but'], type: 'moyen' }, { dit: 'n3', a: false, avec: true }, { attend: .8 }, ...passe([-1.3, .25], [-.75, -.45]), { attend: .4 }, ...passe([-.75, -.45], [-.3, .3]), { attend: .4 }, { regarde: 'awa', vers: 'noe' }, ...passe([-.3, .3], [.35, .1]), { attend: 1 }, { regarde: 'noe', vers: 'but' }, { dit: 'l2', a: false, geste: 'S_Tend', pause: .1 }, { son: son('tampon'), v: .6 }, { va: 'brume', a: [.45, -.6], d: .4 }, { va: 'ballon', a: [1.15, -.4, .6], d: .35 }, { va: 'ballon', a: [1.5, -1.15, .1], d: .3 }, { attend: .7 }, { eclat: true }, { son: effet('applaudissements'), v: .4 }, { regarde: 'noe', vers: 0 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .1 }, { geste: 'awa', nom: 'Hourra' }, { geste: 'kenji', nom: 'Hourra' }, { geste: 'lina', nom: 'Hourra' }, { attend: 1.4 },
      ] },
    { ...ville, persos: { score: O('score', [.45, -.5], { humeur: '3-3' }), noe: eleve('noe', [-1.05, .1]), lina: eleve('lina', [-.45, .15]) }, // 5. D'un point
      script: [
        { regarde: 'noe', vers: 'score' }, { regarde: 'lina', vers: 'score' }, { plan: ['noe', 'lina', 'score'], type: 'moyen', avance: .1 }, { attend: 1.3 }, { humeur: 'score', est: '3-4' }, { son: son('construit'), v: .5 }, { attend: .9 }, { dit: 'n4', a: false, pause: .5 }, { regarde: 'noe', vers: 8 }, { regarde: 'lina', vers: 5 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'n5', a: false, pause: .2 }, { dit: 'o4', a: false, geste: 'Applaudir', pause: .3 },
      ] },
    { ...ville, ton: 'soir', persos: onze(joie), // 6. La fête
      script: [
        { fx: 'lucioles', n: 40, couleur: '#ffd95a' }, { son: effet('applaudissements'), v: .4 }, { plan: ['adam', 'lina', 'ines'], type: 'moyen', avance: .15 }, ...tous((n, i) => ({ geste: n, nom: ['Hourra', 'Coeur', 'LeverLesBras', 'Applaudir'][i % 4], retard: i % 3 * .3 })), { dit: 'n6', a: false, pause: .2 }, ...tous((n, i) => ({ geste: n, nom: ['Coeur', 'Hourra', 'Rire', 'LeverLesBras'][i % 4], retard: i % 3 * .3 })), { attend: 2 },
      ] },
    { ...ville, ton: 'soir', persos: { brume: brume(.75, [.75, .05]), b2: brume(.5, [1.35, -.4]), noe: eleve('noe', [-.85, 0], joie), lina: eleve('lina', [-.2, .1], joie), ballon: ballon([.25, .5]) }, // 7. Nous aussi ?
      script: [
        { regarde: 'brume', vers: -12 }, { regarde: 'b2', vers: -12 }, { regarde: 'lina', vers: 'brume' }, { regarde: 'noe', vers: 'brume' }, { plan: ['brume', 'b2'], type: 'moyen' }, { dit: 'u2', a: false, pause: .4 }, { plan: ['noe', 'lina', 'brume'], type: 'taille' }, { dit: 'l3', a: 'brume', geste: 'S_Tend', pause: .4 }, { plan: ['brume'], type: 'moyen', avance: .1 }, { dit: 'u3', a: false, pause: .4 }, { va: 'ballon', a: [.36, .4], d: .7 }, { son: son('etoile-2'), v: .4 }, { regarde: 'noe', vers: 8 }, { regarde: 'lina', vers: 5 }, { plan: ['noe', 'lina', 'brume', 'b2'], type: 'taille', avance: -.08 }, { fx: 'lucioles', n: 40, couleur: '#ffd95a' }, { geste: 'noe', nom: 'Hourra' }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Applaudir' }, { titre: 'À dimanche !', petit: 'Épisode 26 : le cœur du volcan', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
