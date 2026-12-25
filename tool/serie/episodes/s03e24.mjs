// Saison 3, épisode 24 : La lampe gourmande (leçon 543 : l'énergie).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const nuit = (t = '#c4ccff') => ({ ton: 'nuit', decor: decor('ville', .6, { teinte: t }) }), chambre = { ton: 'nuit', decor: decor('terrier', .57, { teinte: '#c8caff' }) }, grotte = { decor: decor('grotte', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e24', place, o), lam = (p, o = {}) => objet('lampe_s03e12', p, { tetu: false, borne: 40, ...o }), vol = (p, o = {}) => objet('volcan_s03e20', p, { tetu: false, borne: 30, ...o }), rue = (o = {}) => objet('rue_s03e11', [0, -1.6], o)
export default {
  titre: 'La lampe gourmande', voix: REPLIQUES + '/s03e24', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Lampe: 'lam', Volcan: 'vol', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...chambre, fondu: .6, debut: .8, persos: { t: objet('souche5', [0, .1], { h: .42 }), lam: lam([0, .1, .42]) }, // 1. Elle mange toute la nuit
      script: [
        { titre: 'La lampe gourmande', petit: 'L\'école de Riko · Saison 3 · Épisode 24', d: 4 }, { plan: ['lam', 't'], type: 'large', avance: .12 }, { attend: 3.4 }, { regarde: 'lam', vers: 0 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['lam'], type: 'large' }, { dit: 'a1', a: false, pause: .5 },
      ] },
    { ...grotte, persos: { vol: vol([-1.05, -.5]), en: O('energie', [.3, .2]), lam: lam([1.5, .1], { h: .8 }) }, // 2. La montagne de feu
      script: [
        { regarde: 'vol', vers: 0 }, { plan: [[-1.6, 0, 1.9], [1.75, 0, 1.9]], type: 'taille', avance: .06 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['vol'], type: 'large' }, { dit: 'v1', a: false, pause: .4 }, { plan: [[-1.6, 0, 1.9], [1.75, 0, 1.9]], type: 'taille' }, { mot: 'Énergie', sur: 'en', d: 2.2, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...chambre, persos: { t: objet('souche5', [.75, .1], { h: .42 }), lam: lam([.75, .1, .42]), noe: eleve('noe', [-.7, .05]), lina: eleve('lina', [-.05, .15]) }, // 3. Le poisson lit, le soir
      script: [
        { regarde: 'noe', vers: 5 }, { regarde: 'lina', vers: 'noe' }, { plan: ['noe', 'lina', 'lam'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Timide', pause: .4 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle3', pause: .4 }, { panneau: ['Pile', 'Muscles', 'Vent', 'Eau', 'Soleil'] }, ...[0, 1, 2, 3, 4].map(i => ({ coche: i, ok: true, retard: 1.1 + i * .65 })), { plan: ['noe', 'lina', 'lam'], type: 'taille', dy: -.1 }, { dit: 'n4', a: false, pause: .5 }, { finPanneau: true },
      ] },
    { ...chambre, persos: { t: objet('souche5', [.55, .1], { h: .42 }), lam: lam([.55, .1, .42], { etats: [[-1, 1], [1.8, 0]], joie: 2.2 }), noe: eleve('noe', [-.35, .05]) }, // 4. Clic
      script: [
        { regarde: 'noe', vers: 'lam' }, { geste: 'noe', nom: 'S_Tend' }, { plan: ['noe', 'lam', 't'], type: 'taille' }, { attend: 1.7 }, { son: son('carte'), v: .7 }, { mot: 'Clic.', sur: 'lam', d: 1.2, fond: '#cfe0ff' }, { attend: 1 }, { regarde: 'lam', vers: 0 }, { plan: ['lam', 't'], type: 'moyen' }, { dit: 'a2', a: false, pause: .4 },
      ] },
    { ...nuit('#8f9ae0'), persos: { et: O('etoiles', [0, 0], { debut: 3.4 }), rue: rue({ eteint: .6 }), lina: eleve('lina', [-.5, .3]), noe: eleve('noe', [.25, .3]) }, // 5. On revoit les étoiles
      script: [
        { regarde: 'lina', vers: 170 }, { regarde: 'noe', vers: 170 }, { plan: [[-1.7, -1, 3.4], [1.7, -1, 3.4]], type: 'large', avance: .06 }, ...[0, 1, 2, 3, 4, 5].map(i => ({ son: son('tampon'), v: .25, retard: .6 + i * .5 })), { dit: 'n5', a: false, pause: .4 }, { regarde: 'lina', vers: 0 }, { regarde: 'noe', vers: 0 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l2', a: false, geste: 'MontrerEnHaut', pause: .2 }, { dit: 'o2', a: false, geste: 'Surpris', pause: .4 },
      ] },
    { ...nuit('#8f9ae0'), persos: { et: O('etoiles', [0, 0], {}), vol: vol([1.0, -1.1], { joie: 0 }), lina: eleve('lina', [-1.0, .2], joie), noe: eleve('noe', [-.35, .2], joie) }, // 6. Bonne nuit, montagne
      script: [
        { regarde: 'vol', vers: 0 }, { plan: ['vol'], type: 'large' }, { dit: 'v2', a: false, pause: .4 }, { mot: 'Rrr… pfff…', sur: 'vol', d: 2, fond: '#cfe0ff' }, { attend: 1.2 }, { plan: [[-1.4, -.5, 3], [1.6, -.5, 3]], type: 'large' }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'Bailler', pause: .4 }, { fx: 'lucioles' }, { plan: ['lina', 'noe', 'vol'], type: 'taille', avance: -.06, haut: .05 }, { dit: 's1', a: false, echo: true, pause: .5 }, { regarde: 'lina', vers: 0 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Saluer' }, { titre: 'À dimanche !', petit: 'Épisode 25 : la poignée pour petites mains', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
