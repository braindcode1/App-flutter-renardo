// Saison 3, épisode 7 : L'horloge qui avait le hoquet (leçon 289 : les engrenages).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const place = { decor: decor('ville', .6) }, dedans = { decor: decor('forge', .57, { teinte: '#c9a68c' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s03e07', place, o), ...t != null ? { taille: t } : {} }), hor = (p, o = {}) => O('horloge', p, { tetu: false, borne: 25, ...o })
const tic = (n, t0 = 0, v = .3) => Array.from({ length: n }, (_, i) => ({ son: son('carte'), v: i % 2 ? v * .7 : v, retard: t0 + i })), hic = t => [{ son: son('tampon'), v: .6, retard: t }, { mot: 'Hic !', sur: 'hor', d: .9, fond: '#ffe07a', retard: t }]
export default {
  titre: 'L\'horloge qui avait le hoquet', voix: REPLIQUES + '/s03e07', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Horloge: 'hor', Pico: 'pico', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...place, fondu: .6, debut: .8, persos: { hor: hor([0, 0], { heure: 11.9, hics: [3.6, 10.6, 13] }), lina: eleve('lina', [-3, .15]), noe: eleve('noe', [-3.6, 0]) }, // 1. Tic, tac, hic
      script: [
        { titre: 'L\'horloge qui avait le hoquet', petit: 'L\'école de Riko · Saison 3 · Épisode 7', d: 4 }, ...tic(14), { plan: ['hor'], type: 'large', avance: .2 }, ...hic(2.8), { attend: 3.6 }, { dit: 'n1', a: false, pause: .5 }, ...hic(.9), { dit: 'h1', a: false, pause: .3 }, { va: 'lina', a: [-1.05, .15], d: 2 }, { va: 'noe', a: [-1.65, 0], d: 2 }, { plan: ['noe', 'lina', 'hor'], type: 'taille', suit: true }, { attend: 1.9 }, { regarde: 'lina', vers: 'hor' }, { regarde: 'noe', vers: 'hor' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 'n2', a: false, pause: .5 }, { regarde: 'noe', vers: 5 }, { humeur: 'noe', est: 'joie' }, { geste: 'noe', nom: 'Hourra' }, { plan: ['noe'], type: 'taille' }, { attend: 1.4 },
      ] },
    { ...place, persos: { hor: hor([.45, 0], { heure: 11.9, hics: [4.4, 15.4] }), noe: eleve('noe', [2.6, .2]), lina: eleve('lina', [-.55, .1]) }, // 2. Les remèdes
      script: [
        ...tic(18), { regarde: 'lina', vers: 5 }, { plan: ['lina', 'hor'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Chut', pause: .2 }, { va: 'noe', a: [1.35, .2], d: .8 }, { attend: .6 }, { geste: 'noe', nom: 'LeverLesBras' }, { regarde: 'noe', vers: 'hor' }, { plan: ['hor', 'noe'], type: 'taille', suit: true }, { dit: 'o1', a: 'hor', pause: .5 }, ...hic(-.2), { attend: .6 }, { regarde: 'hor', vers: 'noe' }, { plan: ['hor'], type: 'moyen', haut: .02 }, { dit: 'h2', a: false, pause: .4 }, { mot: 'À l\'envers !', sur: 'lina', d: 2.2 }, { plan: ['lina', 'hor', 'noe'], type: 'taille' }, { geste: 'lina', nom: 'MontrerEnBas' }, { attend: 2.2 }, { plan: ['hor'], type: 'moyen', haut: .02 }, { dit: 'h3', a: false, pause: .3 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: false, geste: 'JeNeSaisPas', pause: .4 },
      ] },
    { ...dedans, persos: { hor: O('roues', [.1, 0], { vite: 1.3, arret: 15.07 }), lina: eleve('lina', [-1.35, .1]), noe: eleve('noe', [1.5, .05]) }, // 3. Derrière la petite porte
      script: [
        { son: effet('porte'), v: .5 }, { plan: ['hor'], type: 'moyen', avance: .12 }, { dit: 'n3', a: false, pause: .3 }, ...hic(.2), { regarde: 'lina', vers: 'hor' }, { regarde: 'noe', vers: 'hor' }, { plan: ['lina', 'hor', 'noe'], type: 'taille' }, { dit: 'l2', a: 'hor', geste: 'PresenterADroite', pause: .4 }, { plan: ['hor'], type: 'moyen', dx: .15, zoom: 1.15 }, { dit: 'n6', a: false, pause: .5 }, { plan: ['lina'], type: 'taille', angle: 14 }, { geste: 'lina', nom: 'Compter' }, { attend: 1.2 }, { dit: 'l3', a: false, pause: .2 }, { plan: ['hor'], type: 'moyen', dx: .15, zoom: 1.25 }, { mot: 'Il y a un trou !', sur: 'hor', d: 1.7, fond: '#ffe07a' }, { son: son('etoile-1'), v: .4 }, { attend: 1.8 }, { humeur: 'noe', est: 'joie' }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Rire', pause: .4 },
      ] },
    { ...dedans, persos: { lina: eleve('lina', [-1.25, .05]), noe: eleve('noe', [-1.85, -.15]), pico: prof('souris', [2.8, .1]), dent: O('dent', [0, 0], { h: .18, sur: 'pico', main: 'D', prise: .06 }) }, // 4. La petite souris
      script: [
        { va: 'pico', a: [.35, .15], d: 2.2 }, { plan: ['noe', 'lina', 'pico'], type: 'taille', suit: true }, { attend: 2.2 }, { regarde: 'lina', vers: 'pico' }, { regarde: 'noe', vers: 'pico' }, { regarde: 'pico', vers: 0 }, { plan: ['pico'], type: 'taille' }, { fx: 'halo', sur: 'dent', y: .1, R: .8, d: 4 }, { son: son('etoile-2'), v: .5 }, { dit: 'p1', a: false, geste: 'S_Parle2', pause: .3 }, { plan: ['noe', 'lina', 'pico'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'joie' }, { son: son('argent'), v: .5, retard: .6 }, { dit: 'p2', a: 'lina', geste: 'S_Tend', pause: .3 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l4', a: false, geste: 'Idee', pause: .3 },
      ] },
    { ...dedans, persos: { hor: O('roues', [.1, 0], { arret: 0, dent: 1.6 }), dent: O('dent', [.95, .45, .3], { h: .16 }), lina: eleve('lina', [-1.35, .1]), pico: prof('souris', [1.6, .05], joie) }, // 5. Clic
      script: [
        { plan: ['hor'], type: 'moyen', dx: .1 }, { va: 'dent', a: [.85, .1, .66], d: 1.3, retard: .1 }, { taille: 'dent', a: 0, d: .2, retard: 1.05 }, { son: son('tampon'), v: .7, retard: 1.1 }, { fx: 'halo', sur: 'hor', y: .7, R: 1.6, d: 3 }, { mot: 'Clic !', sur: 'hor', d: 1.4, fond: '#cdeccf', retard: 1.1 }, { attend: 1.6 }, { plan: ['lina', 'hor', 'pico'], type: 'taille' }, { dit: 'n7', a: false, pause: .4 },
      ] },
    { ...dedans, persos: { hor: O('roues', [0, 0], { entier: 1, vite: .9, fleches: 1 }), lina: eleve('lina', [-1.45, .1], joie), noe: eleve('noe', [1.5, .05], joie) }, // 6. Elles dansent
      script: [
        ...tic(16, 0, .25), { fx: 'lucioles' }, { plan: ['hor'], type: 'moyen', haut: .02 }, { dit: 'n4', a: false, pause: .3 }, { regarde: 'lina', vers: 5 }, { plan: ['lina', 'hor', 'noe'], type: 'taille' }, { geste: 'noe', nom: 'Danser' }, { dit: 'l5', a: false, geste: 'Danser', pause: .3 }, { plan: ['hor'], type: 'moyen', tourne: 16 }, { mot: '20 dents : 1 tour · 10 dents : 2 tours', sur: 'hor', d: 4.4, fond: '#fff3c9' }, { dit: 'n5', a: false, pause: .6 },
      ] },
    { ...place, persos: { hor: hor([.1, -.05], { heure: 11.95, avance: [3, 3, 1], guerie: 0, joie: 0, sonne: 6.4, dure: 14 }), lina: eleve('lina', [-.95, .1], joie), noe: eleve('noe', [1.1, .1], joie), pico: prof('souris', [1.75, -.15], joie), awa: eleve('awa', [-3, -.2], joie), tom: eleve('tom', [3.4, -.35], joie) }, // 7. Il est midi
      script: [
        ...tic(6, 0, .35), { regarde: 'hor', vers: 0 }, { plan: ['hor'], type: 'moyen', haut: .02, avance: .12 }, { attend: 1 }, { dit: 'h5', a: false, pause: .8 }, { va: 'awa', a: [-1.6, -.2], d: 2 }, { va: 'tom', a: [2.35, -.35], d: 2 }, { attend: 1.2 }, ...Array.from({ length: 12 }, (_, i) => ({ son: effet('sonnette'), v: .28, retard: i * 1.05 })), { mot: 'Ding ! Dong !', sur: 'hor', d: 2.4, fond: '#ffe07a' }, { plan: ['awa', 'lina', 'hor', 'noe', 'pico'], type: 'taille', suit: true }, { attend: 1.6 }, { fx: 'lucioles' }, { dit: 'n8', a: false, pause: .5 }, { plan: ['hor', 'noe', 'pico'], type: 'taille' }, { dit: 'o4', a: 'hor', geste: 'Applaudir', pause: .3 }, { plan: ['awa', 'lina', 'hor', 'noe'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { titre: 'À dimanche !', petit: 'Épisode 8 : l\'éléphant au sixième étage', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
