// Saison 4, épisode 29 : Le pacte de la machine (leçon 30 : demander à un adulte, garder ses secrets, vérifier, réfléchir, faire des pauses).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const temple = { decor: decor('temple', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e29', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o }), grogne = (place, o = {}) => objet('grogne_s04e13', place, { h: 1, humeur: 'fache', borne: 60, tetu: false, ...o })
export default {
  titre: 'Le pacte de la machine', voix: REPLIQUES + '/s04e29', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Grogne-Braise': 'grogne', 'Écho': 'echo', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...temple, fondu: .6, debut: .8, persos: { porte: O('porte', [0, -.9]), pacte: O('pacte', [.75, .1], { humeur: '0' }) }, // 1. Un papier et une plume
      script: [
        { titre: 'Le pacte de la machine', petit: 'L\'école de Riko · Saison 4 · Épisode 29', d: 4 }, { plan: [[-1.1, -.9, 2.3], [1.35, -.3, 2.3]], type: 'moyen', avance: .1 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['pacte'], type: 'moyen' }, { attend: 1.6 },
      ] },
    { ...temple, persos: { grogne: grogne([-.55, .05]), echo: echo([.5, .05]) }, // 2. Des bêtises
      script: [
        { regarde: 'grogne', vers: 'echo' }, { regarde: 'echo', vers: 'grogne' }, { plan: ['grogne', 'echo'], type: 'moyen' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'grogne', vers: 20 }, { plan: ['grogne'], type: 'moyen' }, { dit: 'b1', a: false, pause: .3 }, { regarde: 'echo', vers: 0 }, { humeur: 'echo', est: '=FEU' }, { plan: ['echo'], type: 'moyen' }, { attend: .9 }, { humeur: 'echo', est: 'triste' }, { dit: 'e1', a: false, pause: .5 },
      ] },
    { ...temple, persos: { echo: echo([.35, .1]), lina: eleve('lina', [-2.3, .1]), noe: eleve('noe', [-2.9, 0]), grogne: grogne([1.25, -.2]) }, // 3. Tu connais les règles
      script: [
        { va: 'lina', a: [-.45, .1], d: 1.8 }, { va: 'noe', a: [-1.1, 0], d: 1.8 }, { plan: ['noe', 'lina', 'echo', 'grogne'], type: 'taille', suit: true }, { attend: 1.7 }, { regarde: 'echo', vers: 'lina' }, { humeur: 'echo', est: 'joie' }, { dit: 'e2', a: 'lina', pause: .2 }, { dit: 'n3', a: false, pause: .3 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Compter', pause: .3 }, { regarde: 'noe', vers: 8 }, { plan: ['noe', 'lina'], type: 'taille' }, { dit: 'o1', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...temple, persos: { pacte: O('pacte', [.15, -.2], { humeur: '0' }), lina: eleve('lina', [-.65, .1], joie), plume: O('plume', [0, 0], { sur: 'lina', main: 'G', prise: .12 }), noe: eleve('noe', [-1.3, 0], joie), echo: echo([.95, .1]) }, // 4. On signe
      script: [
        { regarde: 'lina', vers: 'pacte' }, { regarde: 'noe', vers: 'pacte' }, { regarde: 'echo', vers: 'pacte' }, { plan: ['noe', 'lina', 'pacte', 'echo'], type: 'moyen' }, { geste: 'lina', nom: 'S_Parle2' }, { dit: 'n4', a: false, avec: true }, { attend: .8 }, { humeur: 'pacte', est: '1' }, { son: son('papier'), v: .6 }, { plan: ['pacte'], type: 'moyen', zoom: 1.05 }, { attend: 1.3 }, { humeur: 'pacte', est: '2' }, { son: son('papier'), v: .6 }, { attend: 2 }, { humeur: 'pacte', est: '3' }, { eclat: true }, { son: son('etoile-3'), v: .5 }, { attend: 1.4 }, { regarde: 'echo', vers: 0 }, { humeur: 'echo', est: 'coeur' }, { plan: ['echo'], type: 'moyen' }, { dit: 'e3', a: false, pause: .3 }, { plan: ['noe', 'lina', 'pacte', 'echo'], type: 'moyen' }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...temple, persos: { grogne: grogne([.1, .1], { humeur: 'triste' }) }, // 5. Personne n'en a signé avec moi
      script: [
        { regarde: 'grogne', vers: 25 }, { plan: ['grogne'], type: 'moyen', avance: .15 }, { attend: .7 }, { dit: 'b2', a: false, pause: .9 },
      ] },
    { ...temple, persos: { porte: O('porte', [.2, -.95]), noe: eleve('noe', [-1.15, .3], joie), lina: eleve('lina', [-.5, .35], joie), echo: echo([1.3, .3]) }, // 6. Comme du chocolat
      script: [
        { regarde: 'noe', vers: 'porte' }, { regarde: 'lina', vers: 'porte' }, { regarde: 'echo', vers: 'porte' }, { plan: ['noe', 'lina', 'porte', 'echo'], type: 'moyen' }, { attend: .6 }, { humeur: 'porte', est: 'fond' }, { son: effet('porte'), v: .5 }, { fx: 'halo', sur: 'porte', y: 1.1, R: 3.4, o: .4, couleur: '#ffd080' }, { dit: 'n6', a: false, pause: .4 }, { regarde: 'noe', vers: 10 }, { mot: 'C\'en est ?', sur: 'noe', d: 1.8, fond: '#e8c9a0' }, { attend: 1.9 }, { regarde: 'lina', vers: 5 }, { regarde: 'echo', vers: -5 }, { humeur: 'echo', est: 'joie' }, { dit: 's1', a: false, echo: true, pause: .4 }, { geste: 'lina', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 30 : la lumière du Feu', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
