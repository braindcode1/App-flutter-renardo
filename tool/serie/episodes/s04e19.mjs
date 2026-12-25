// Saison 4, épisode 19 : Le cheval sur le mur (leçon 272 : Lascaux, environ 18 000 ans ; charbon, terres de couleur, lampes à graisse ; la vraie grotte est fermée, on visite une copie).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const grotte = { ton: 'nuit', decor: decor('grotte', .57, { teinte: '#b8a0c0' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e19', place, o), ...t != null ? { taille: t } : {} }), paroi = (x, humeur, o = {}) => O('paroi', [x, -.55], { humeur, ...o }), lampe = (sur, main = 'D') => O('lampe', [0, 0], { sur, main, prise: .02 }, .9), lueur = sur => ({ fx: 'halo', sur, y: .75, R: 2.4, o: .5, couleur: '#ffb050' }), face = (z, avance = 0) => ({ plan: [[-1, -.4, 1.75], [1, -.4, 1.75]], type: 'moyen', zoom: z, avance })
export default {
  titre: 'Le cheval sur le mur', voix: REPLIQUES + '/s04e19', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Cheval: 'cheval', Lupo: 'lupo', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...grotte, fondu: .6, debut: .8, persos: { cheval: paroi(0, 'court') }, // 1. Il court depuis dix-huit mille ans
      script: [
        { titre: 'Le cheval sur le mur', petit: 'L\'école de Riko · Saison 4 · Épisode 19', d: 4 }, { fx: 'halo', sur: 'cheval', y: 1, R: 4.5, o: .25, dz: .6, couleur: '#ffb050' }, { ...face(1.1, .25) }, { son: effet('cheval'), v: .3, retard: 1 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { fx: 'brume', sur: 'cheval', o: .3, d: 5, dz: 1.2 }, { son: effet('vent'), v: .4 }, { attend: 1.4 }, { humeur: 'cheval', est: 'deux' }, { attend: 1.3 }, { humeur: 'cheval', est: 'zero' }, { ...face(.8) }, { attend: 1.4 }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { ...grotte, persos: { lina: eleve('lina', [-1.9, .15]), la: lampe('lina'), noe: eleve('noe', [-2.5, 0]), lupo: prof('loup', [-3.1, .1]) }, // 2. La copie
      script: [
        { va: 'lina', a: [.35, .15], d: 2.8 }, { va: 'noe', a: [-.3, 0], d: 2.8 }, { va: 'lupo', a: [-1, .1], d: 2.8 }, { ...lueur('lina') }, { plan: ['lupo', 'noe', 'lina'], type: 'taille', suit: true }, { attend: 1.2 }, { dit: 'l1', a: false, pause: .6 }, { regarde: 'lupo', vers: 10 }, { regarde: 'noe', vers: 'lupo' }, { regarde: 'lina', vers: 'lupo' }, { plan: ['lupo'], type: 'taille' }, { dit: 'p1', a: false, geste: 'S_Parle1', pause: .3 }, { plan: ['lupo', 'noe', 'lina'], type: 'taille' }, { dit: 'n2', a: false, pause: .2 }, { regarde: 'noe', vers: 8 }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Surpris', pause: .4 },
      ] },
    { ...grotte, persos: { cheval: paroi(.45, 'zero', { tous: 1 }), lina: eleve('lina', [-1, .25]), la: lampe('lina'), noe: eleve('noe', [-1.6, .1]) }, // 3. Son nom
      script: [
        { regarde: 'lina', vers: 'cheval' }, { regarde: 'noe', vers: 'cheval' }, { ...lueur('lina') }, { plan: ['noe', 'lina', 'cheval'], type: 'moyen' }, { dit: 'n3', a: false, pause: .3 }, { plan: [[-.35, -.4, 1.75], [1.25, -.4, 1.75]], type: 'moyen', zoom: .85, avance: .12 }, { dit: 'c2', a: false, pause: .6 }, { regarde: 'lina', vers: 10 }, { humeur: 'lina', est: 'triste' }, { plan: ['noe', 'lina'], type: 'taille' }, { attend: 1.2 },
      ] },
    { ...grotte, persos: { cheval: paroi(.45, 'zero'), lina: eleve('lina', [-.75, .25]), ch: O('charbon', [0, 0], { sur: 'lina', main: 'G', prise: .1 }), noe: eleve('noe', [-1.4, .1]), la: lampe('noe') }, // 4. Une patte, et encore une
      script: [
        { regarde: 'lina', vers: 'cheval' }, { regarde: 'noe', vers: 'cheval' }, { ...lueur('noe') }, { plan: ['noe', 'lina', 'cheval'], type: 'moyen', avance: .1 }, { dit: 'n4', a: false, pause: .3 }, { geste: 'lina', nom: 'S_Parle2', d: 6 }, { humeur: 'cheval', est: 'une' }, { son: son('papier'), v: .5 }, { dit: 'l2', a: false, avec: true }, { attend: 1.1 }, { humeur: 'cheval', est: 'deux' }, { son: son('papier'), v: .5 }, { attend: 1.1 }, { humeur: 'cheval', est: 'trois' }, { son: son('papier'), v: .5 }, { attend: 1 }, { humeur: 'cheval', est: 'tout' }, { son: son('etoile-3'), v: .5 }, { plan: [[-.35, -.4, 1.75], [1.25, -.4, 1.75]], type: 'moyen', zoom: .85 }, { attend: 1.3 }, { dit: 'c3', a: false, pause: .2 }, { humeur: 'cheval', est: 'court' }, { son: effet('cheval'), v: .5 }, { tremble: .015, d: 1.4 }, { fx: 'poussiere', sur: 'cheval', R: 1.4, h: .5, n: 40, d: 3, couleur: '#e8c08a' }, { attend: 1.8 },
      ] },
    { ...grotte, persos: { lina: eleve('lina', [.05, .15], joie), la: lampe('lina'), noe: eleve('noe', [-.6, 0], joie), lupo: prof('loup', [.75, -.05]) }, // 5. On sait ce qu'il aimait
      script: [
        { ...lueur('lina') }, { regarde: 'lina', vers: 'lupo' }, { regarde: 'noe', vers: 'lina' }, { regarde: 'lupo', vers: 'lina' }, { plan: ['noe', 'lina', 'lupo'], type: 'taille' }, { attend: .4 }, { regarde: 'lina', vers: 8 }, { plan: ['lina'], type: 'taille', avance: .12 }, { dit: 'l3', a: false, geste: 'S_Ecoute', pause: .7 },
      ] },
    { ...grotte, persos: { cheval: paroi(.1, 'court', { tous: 1 }), lina: eleve('lina', [-1.35, .3], joie), noe: eleve('noe', [1.5, .3], joie), la: lampe('lina') }, // 6. Merci
      script: [
        { regarde: 'lina', vers: 'cheval' }, { regarde: 'noe', vers: 'cheval' }, { ...lueur('lina') }, { fx: 'lucioles', couleur: '#ffc070' }, { ...face(1, .15) }, { dit: 'n5', a: false, pause: .5 }, { son: son('etoile-1'), v: .3 }, { plan: ['lina', 'cheval', 'noe'], type: 'moyen', avance: -.08 }, { regarde: 'lina', vers: 12 }, { regarde: 'noe', vers: -12 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Saluer' }, { titre: 'À dimanche !', petit: 'Épisode 20 : vingt-quatre images par seconde', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
