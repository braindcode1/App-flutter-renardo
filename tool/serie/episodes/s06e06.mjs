// Saison 6, épisode 6 : L'affiche qui parlait trop fort (leçon 382 : repérer une publicité).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, ville = { decor: decor('ville', .6) }, tromp = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const affiche = (o = {}) => objet('affiche_s06', [0, -.7], { humeur: 'crie', tetu: false, borne: 25, ...o }), pluie = (o = {}) => objet('pluie_s06', [0, -.2], { trou: [0, -.5, 1, 2.1], ...o }), chau = (p, o = {}) => objet('chaussures_s06', p, o)
const hippo = (p, o = {}) => bete('hippocampe', .72, p, { tetu: false, borne: 60, ...o }), crabe = (p, o = {}) => bete('crabe', .62, p, { tetu: false, borne: 60, ...o }), poulpe = (p, o = {}) => objet('poulpe_s06', p, { tetu: false, borne: 50, ...o }), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o })
const pop = (i, retard = 0) => [{ taille: i, a: 1, d: .3, retard }, { son: son('carte'), v: .35, retard }], cache = (...L) => L.map(i => ({ taille: i, a: 0, d: .01 })), pl = (v, d) => ({ son: effet('pluie'), v, ...d })
export default {
  titre: 'L\'affiche qui parlait trop fort', voix: REPLIQUES + '/s06e06', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'L\'affiche': 'affiche', 'Solène': 'solene' },
  scenes: [
    { // 1. Le bonheur, avec quatre punaises
      ...ville, fondu: .6, debut: .8, persos: { affiche: affiche(), pluie: pluie() },
      script: [
        { titre: 'L\'affiche qui parlait trop fort', petit: 'L\'école de Riko · Saison 6, épisode 6', d: 4 }, pl(.3), { plan: ['affiche'], type: 'large', zoom: 1.05, avance: .25 }, { attend: 3.6 }, { plan: ['affiche'], type: 'taille', angle: -8, avance: .1 }, { tremble: .02, d: .6, retard: .2 }, { dit: 'a1', a: false, pause: .5 }, { plan: ['affiche'], type: 'large', zoom: .95, avance: .15 }, { dit: 'n1', a: false, pause: .6 },
      ] },
    { // 2. Elles ne volent pas
      ...ville, persos: { crabe: crabe([-1.2, .1], { ry: 10 }), c1: chau([-1.2, .42], { s: 1.05, c: '#57a86b' }), poulpe: poulpe([0, 0], { humeur: 'joie' }), p0: chau([-.36, .5], { i: 0 }), p1: chau([-.02, .62], { i: 1 }), p2: chau([.34, .5], { i: 2 }), p3: chau([.62, .16], { i: 3 }), hippo: hippo([1.35, .1], { ry: -10 }), c2: chau([1.35, .42], { s: 1.05, c: '#e8504a' }) },
      script: [
        pl(.12), { plan: ['crabe', 'poulpe', 'hippo'], type: 'large', zoom: .8, avance: .1 }, { attend: 1.6 }, { plan: ['poulpe'], type: 'taille', avance: .15 }, { dit: 'n2', a: false, pause: .7 }, { plan: ['crabe', 'c1'], type: 'taille' }, { humeur: 'c1', est: 'bat' }, { geste: 'crabe', nom: 'Saut_De_Joie', retard: .4 }, { son: tromp('pouet'), v: .3, retard: 1.3 }, { attend: 2.4 }, { humeur: 'c1', est: 'content' }, { regarde: 'crabe', vers: 0 }, { geste: 'crabe', nom: 'Boude' }, { attend: 1.2 },
        { plan: ['hippo', 'c2'], type: 'taille', avance: .1 }, { humeur: 'c2', est: 'bat' }, { geste: 'hippo', nom: 'Saut_De_Joie', retard: .3 }, { dit: 'n3', a: false, pause: .5 }, { humeur: 'c2', est: 'content' }, { son: tromp('pouet'), v: .3 }, { geste: 'hippo', nom: 'Surprise' }, { attend: 1.3 },
      ] },
    { // 3. Noé en veut
      ...ville, persos: { affiche: affiche(), pluie: pluie({ humeur: 'fine' }), noe: eleve('noe', [-3.2, .3], joie), lina: eleve('lina', [-4, .35]), loupe: objet('loupe_s06', [-.05, .35, .02], { ry: 0 }) },
      script: [
        ...cache('loupe'), pl(.1), { va: 'noe', a: [-.95, .1], d: 2.4 }, { va: 'lina', a: [-1.6, .3], d: 2.6 }, { plan: ['noe', 'affiche'], type: 'taille', suit: true }, { attend: 2.4 }, { dit: 'o1', a: 'affiche', geste: 'LeverLesBras', pause: .2 }, { plan: ['affiche'], type: 'taille', angle: -8 }, { dit: 'a2', a: 'noe', pause: .2 }, { plan: ['noe'], type: 'taille' }, { va: 'noe', a: [-.7, .4], d: 1.2 }, { dit: 'o2', a: false, geste: 'LeverLesBras', pause: .1 }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina', 'noe', 'affiche'], type: 'taille' }, { dit: 'l1', a: 'noe', geste: 'Attends', pause: .3 },
        { regarde: 'noe', vers: 'lina' }, { mot: 'Une publicité', sur: 'affiche', d: 2.6, fond: '#cdf3c0' }, { dit: 'l2', a: 'noe', geste: 'Compter', pause: .3 }, { regarde: 'noe', vers: 'affiche' }, { humeur: 'noe', est: 'surpris' }, ...pop('loupe'), { regarde: 'lina', vers: 'affiche' }, { plan: ['loupe'], type: 'large', zoom: .95, avance: .1 }, { dit: 'o3', a: false, pause: .5 }, { humeur: 'affiche', est: 'surpris' }, { plan: ['affiche'], type: 'taille', avance: .1 }, ...cache('loupe', 'noe', 'lina'), { son: tromp('pouet'), v: .25 }, { attend: 1.3 }, { taille: 'noe', a: 1, d: .01 }, { taille: 'lina', a: 1, d: .01 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'n4', a: false, pause: .4 }, { humeur: 'noe', est: 'joie' }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'large', zoom: 1.05 }, { dit: 'o4', a: 'lina', geste: 'MontrerEnBas', pause: .5 },
      ] },
    { // 4. Dix paires, et toujours triste
      ...ville, persos: { affiche: affiche({ humeur: 'surpris' }), pluie: pluie(), noe: eleve('noe', [-1.65, .25], { ry: 30 }), lina: eleve('lina', [-1.05, .3], { ry: 30 }), tempete: tempete([3.4, .1], { humeur: 'triste' }), ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => ['d' + i, chau([.62 + (i % 5) * .34, .72 + Math.floor(i / 5) * .3], { s: .8, c: ['#e8504a', '#57a86b', '#f0a83c', '#8a5cc2', '#2f7fd0'][i % 5] })])) },
      script: [
        ...cache(...Array.from({ length: 10 }, (_, i) => 'd' + i)), pl(.35), { va: 'tempete', a: [1.15, 0], d: 2.4 }, { plan: ['affiche', 'tempete'], type: 'taille', suit: true }, { attend: 2.2 }, ...Array.from({ length: 10 }, (_, i) => pop('d' + i, i * .12)).flat(), { plan: ['tempete', 'd0', 'd9'], type: 'taille' }, { dit: 't1', a: false, pause: .4 }, { humeur: 'affiche', est: 'crie' }, { plan: ['affiche'], type: 'taille', avance: .1 }, { tremble: .03, d: .7 }, { dit: 'a3', a: 'tempete', pause: .4 }, { plan: ['lina', 'affiche'], type: 'taille' }, { dit: 'l3', a: 'affiche', pause: .3 }, { humeur: 'affiche', est: 'surpris' }, { plan: ['affiche'], type: 'taille', avance: .2 }, { attend: .9 }, { dit: 'n5', a: false, pause: .7 }, { humeur: 'affiche', est: 'triste' }, { dit: 'a4', a: 'lina', pause: .8 }, { dit: 'a5', a: false, pause: .8 },
      ] },
    { // 5. Le parapluie
      ...ville, persos: { affiche: affiche({ humeur: 'triste' }), pluie: pluie(), parapluie: objet('parapluie_s06', [.62, -.62], { haut: 2.3, r: 1.15, taille: 0 }), noe: eleve('noe', [-1.55, .2], { ry: 30 }), lina: eleve('lina', [-.95, .3], { ry: 30 }), tempete: tempete([1.5, .1], { humeur: 'triste', ry: -30 }) },
      script: [
        pl(.3), { plan: ['lina', 'affiche'], type: 'taille' }, { dit: 'l4', a: 'affiche', geste: 'Coeur', pause: .2 }, { plan: ['noe', 'lina', 'affiche', 'parapluie', 'tempete'], type: 'large', zoom: .85, avance: .1 }, { taille: 'parapluie', a: 1, d: .5 }, { son: son('surprise'), v: .4 }, { humeur: 'pluie', est: 'abri' }, { humeur: 'affiche', est: 'surpris' }, { attend: 1.1 }, { humeur: 'affiche', est: 'content' }, { dit: 'n6', a: false, pause: .5 }, { plan: ['tempete'], type: 'taille', avance: .1 }, { humeur: 'tempete', est: 'surpris' }, { attend: .5 }, { humeur: 'tempete', est: 'content' }, { dit: 't2', a: 'affiche', pause: .3 }, { humeur: 'pluie', est: 'fine' }, { attend: .5 }, { humeur: 'pluie', est: 'stop' }, { son: son('etoile-1'), v: .4 }, { plan: ['affiche', 'tempete'], type: 'taille' }, { regarde: 'tempete', vers: 'affiche' }, { attend: 1.6 },
      ] },
    { // 6. Les fleurs s'y plaisent
      ...ville, persos: { crabe: crabe([-1.45, -.1], { ry: 20 }), poulpe: poulpe([0, -.2], { humeur: 'joie' }), hippo: hippo([1.45, -.1], { ry: -20 }), ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => ['f' + i, chau([-1.25 + i * .5, .5], { s: 1.05, i, fleur: true, c: ['#2f7fd0', '#57a86b', '#e8504a'][i % 3] })])) },
      script: [
        { plan: ['f1', 'f2', 'f3', 'f4'], type: 'large', zoom: .75, avance: .1 }, { attend: 1.6 }, { plan: ['crabe', 'poulpe', 'hippo'], type: 'large', zoom: .8 }, { geste: 'hippo', nom: 'Danse_Twist' }, { geste: 'crabe', nom: 'Applaudit' }, { dit: 'n7', a: false, pause: .9 },
      ] },
    { // 7. Bonsoir
      decor: decor('ville-nuit', .6), ton: 'nuit', persos: { affiche: affiche({ humeur: 'bonsoir' }), parapluie: objet('parapluie_s06', [.62, -.62], { haut: 2.3, r: 1.15 }), lampe: objet('reverbere_s06', [-1.05, -.6], { humeur: 'allume' }), tempete: tempete([1.75, .0], { humeur: 'content', ry: -30 }) },
      script: [
        { fx: 'lucioles' }, { plan: ['lampe', 'affiche', 'tempete'], type: 'large', zoom: .85, avance: .15 }, { attend: 1.4 }, { plan: ['affiche'], type: 'taille', avance: .1 }, { dit: 'a6', a: false, pause: .8 }, { regarde: 'tempete', vers: 'affiche' }, { plan: ['lampe', 'affiche', 'tempete'], type: 'large', zoom: .9 }, { dit: 's1', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 7 : le bouton doré du jeu', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
