// Saison 2, épisode 23 : Le train qui prenait son élan (leçon 64 : la machine à vapeur).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const pre = { decor: decor('montagne', .6) }, soir = { decor: decor('montagne', .6, { teinte: '#d9ccf5' }) }, tr = (p, h = 1.2, o = {}) => ob('train64', p, h, { tetu: true, droit: true, ...o }), va_ = (p, h = 1) => ob('vache64', p, h), gus = (p, o) => gens('gustave', p, o)
export default {
  titre: 'Le train qui prenait son élan', voix: REPLIQUES + '/s02e23', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Le Train': 'tr', Gustave: 'gus', 'La Vache': 'va', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...pre, fondu: .6, debut: .8, persos: { tr: tr([-2.4, -.3]), gus: gus([.75, .3]) }, // 1. Je n'ai plus de tchou
      script: [
        { titre: 'Le train qui prenait son élan', petit: 'L\'école de Riko · Saison 2 · Épisode 23', d: 3.8 }, { plan: [[-1.2, .1, 1.3], [1.2, .1, 1.3]], type: 'moyen', avance: .2 }, { va: 'tr', a: [-.3, -.3], d: 4 }, { attend: 3.6 }, { humeur: 'gus', est: 'salue' }, { dit: 'n1', a: false, pause: .4 }, { plan: ['tr'], type: 'taille' }, { dit: 't1', a: false, pause: .5 }, { plan: ['gus'], type: 'taille' }, { humeur: 'gus', est: 'triste' }, { regarde: 'gus', vers: 0 }, { dit: 'g1', a: false, pause: .5 },
      ] },
    { ...pre, persos: { va: va_([0, .2]) }, // 2. Je broute à l'heure
      script: [
        { plan: ['va'], type: 'taille', avance: .1 }, { regarde: 'va', vers: 0 }, { attend: .9 }, { dit: 'v1', a: false, pause: .9 },
      ] },
    { ...pre, persos: { tr: tr([.35, -.5]), lina: eleve('lina', [-.5, .3]), noe: eleve('noe', [-1.1, .45]), gus: gus([1.05, .3]) }, // 3. Le couvercle de la soupe
      script: [
        { plan: [[-1.35, .1, 1.3], [1.3, .1, 1.3]], type: 'taille' }, { regarde: 'lina', vers: 'tr' }, { dit: 'l1', a: false, geste: 'MontrerDoigt', pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Reflechir', pause: .4 }, { plan: ['tr'], type: 'taille' }, { humeur: 'tr', est: 'roule' }, { son: son('vent', 'effets'), v: .5 }, { fx: 'brume', d: 3 }, { attend: .8 }, { dit: 't2', a: false, pause: .5 },
      ] },
    { ...pre, persos: { tr: tr([-3, -.3], 1.25, { etat: 'roule' }) }, // 4. Trains et usines
      script: [
        { plan: [[-1.2, .1, 1.4], [1.2, .1, 1.4]], type: 'taille' }, { va: 'tr', a: [2.9, -.3], d: 6.5 }, { attend: .5 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...pre, persos: { l: ob('livres22', [.0, .5], .22), e1: eleve('lina', [-.65, .15]), e2: eleve('noe', [.65, .15]) }, // 5. Des lois pour les enfants
      script: [
        { plan: [[-1, .1, 1.2], [1, .1, 1.2]], type: 'taille', avance: .1 }, { regarde: 'e1', vers: 'l' }, { regarde: 'e2', vers: 'l' }, { humeur: ['e1', 'e2'], est: 'triste' }, { dit: 'n3', a: false, pause: .3 }, { humeur: ['e1', 'e2'], est: 'joie' }, { attend: .6 },
      ] },
    { ...soir, persos: { tr: tr([-.1, -.75], 1.15, { etat: 'roule' }), va: va_([.95, .1], .9), gus: gus([.35, .1], joie), lina: eleve('lina', [-.45, .2], joie), noe: eleve('noe', [-1.05, .4], joie) }, // 6. Quatre minutes d'avance
      script: [
        { fx: 'lucioles' }, { plan: [[-1.35, .1, 1.3], [1.25, .1, 1.3]], type: 'taille', avance: .12 }, { humeur: 'gus', est: 'salue' }, { dit: 'n4', a: false, pause: .4 }, { fx: 'halo', sur: 'tr', y: 1.4, R: 3, d: 6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 24 : l\'horloge sans aiguilles', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
