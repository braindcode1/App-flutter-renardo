// Saison 4, épisode 30 : La lumière du Feu (leçon 276 : le collage). Fin de la saison.
import { decor, eleve, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const temple = { decor: decor('temple', .6) }, forge = { decor: decor('forge', .57) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e30', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o }), grogne = (place, o = {}) => objet('grogne_s04e13', place, { h: 1, humeur: 'triste', borne: 60, tetu: false, ...o })
const colle = n => [{ humeur: 'col', est: n }, { son: son('papier'), v: .6 }]
export default {
  titre: 'La lumière du Feu', voix: REPLIQUES + '/s04e30', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Grogne-Braise': 'grogne', 'Écho': 'echo', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...temple, ton: 'soir', fondu: .6, debut: .8, persos: { cendre: O('cendre', [.35, .2]), grogne: grogne([-.45, 0]) }, // 1. Dans la cendre
      script: [
        { titre: 'La lumière du Feu', petit: 'L\'école de Riko · Saison 4 · Épisode 30', d: 4 }, { regarde: 'grogne', vers: 'cendre' }, { plan: ['grogne', 'cendre'], type: 'moyen', avance: .15 }, { attend: 3.4 }, { va: 'grogne', a: [-.35, .05], d: 1 }, { dit: 'n1', a: false, pause: .4 }, { regarde: 'grogne', vers: 0 }, { plan: ['grogne'], type: 'moyen' }, { dit: 'b1', a: false, pause: .6 },
      ] },
    { decor: decor('ville', .57, { teinte: '#7f86c4' }), ton: 'nuit', persos: { l1: { ...chose('lanterne', .75, [-1.05, -.4]), ...{} }, l2: chose('lanterne', .75, [0, -.55]), l3: chose('lanterne', .75, [1.05, -.4]), grogne: grogne([-2.3, .3]) }, // 2. Éteindre la ville
      script: [
        { plan: ['l1', 'l2', 'l3'], type: 'moyen' }, { fx: 'halo', sur: 'l1', y: .45, R: 1.2, o: .5, d: 2.6, couleur: '#ffd080' }, { fx: 'halo', sur: 'l2', y: .45, R: 1.2, o: .5, d: 3.6, couleur: '#ffd080' }, { fx: 'halo', sur: 'l3', y: .45, R: 1.2, o: .5, d: 4.6, couleur: '#ffd080' }, { va: 'grogne', a: [1.5, .35], d: 5 }, { dit: 'n2', a: false, avec: true }, { son: effet('vent'), v: .4, retard: 2.4 }, { attend: 5.1 }, { regarde: 'grogne', vers: -15 }, { attend: 1 },
      ] },
    { ...temple, ton: 'soir', persos: { grogne: grogne([.65, .05]), noe: eleve('noe', [-2.2, .15]), lina: eleve('lina', [-2.8, .05]) }, // 3. Le refaire ensemble
      script: [
        { regarde: 'grogne', vers: 40 }, { va: 'noe', a: [-.05, .15], d: 2 }, { va: 'lina', a: [-.75, .05], d: 2 }, { plan: ['lina', 'noe', 'grogne'], type: 'taille', suit: true }, { attend: 2 }, { regarde: 'noe', vers: 'grogne' }, { regarde: 'lina', vers: 'grogne' }, { dit: 'o1', a: 'grogne', geste: 'S_Tend', pause: .3 }, { regarde: 'grogne', vers: 'noe' }, { regarde: 'lina', vers: 5 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l1', a: false, geste: 'S_Parle1', pause: .4 },
      ] },
    { ...forge, persos: { col: O('collage', [.05, -.4], { humeur: '0' }), lina: eleve('lina', [-1.15, .1], joie), noe: eleve('noe', [-1.75, -.1], joie), echo: echo([1.2, .15]) }, // 4. Un morceau de chacun
      script: [
        { regarde: 'lina', vers: 'col' }, { regarde: 'noe', vers: 'col' }, { regarde: 'echo', vers: 'col' }, { plan: ['noe', 'lina', 'col', 'echo'], type: 'moyen' }, { dit: 'n3', a: false, pause: .2 }, { plan: [[-.75, -.4, 1.8], [.85, -.4, 1.8]], type: 'moyen', avance: .08 }, { dit: 'n4', a: false, avec: true }, { attend: .5 }, ...colle('1'), { attend: 1.4 }, ...colle('2'), { attend: 1.4 }, ...colle('3'), { attend: 1.7 }, { regarde: 'echo', vers: 0 }, { humeur: 'echo', est: 'joie' }, { plan: ['echo'], type: 'moyen' }, { dit: 'e1', a: false, pause: .4 },
      ] },
    { ...forge, persos: { col: O('collage', [.55, -.45], { humeur: '3' }), grogne: grogne([-.65, .1], { joie: 6 }) }, // 5. Mon sourire
      script: [
        { regarde: 'grogne', vers: 'col' }, { plan: ['grogne', 'col'], type: 'moyen' }, { attend: .8 }, { regarde: 'grogne', vers: 12 }, { dit: 'b2', a: false, pause: .5 }, ...colle('4'), { eclat: true }, { son: son('etoile-3'), v: .5 }, { plan: [[-.25, -.45, 1.8], [1.35, -.45, 1.8]], type: 'moyen' }, { attend: 1.8 }, { humeur: 'grogne', est: 'joie' }, { plan: ['grogne'], type: 'moyen' }, { attend: 1.5 },
      ] },
    { ...forge, ton: 'soir', persos: { chem: O('cheminee', [0, -.8], { humeur: 'eteint' }), col: O('collage', [0, -.62, 1.3], { humeur: '4' }, .5), grogne: grogne([.95, .15], { humeur: 'joie', joie: 0 }), lina: eleve('lina', [-.55, .3], joie), noe: eleve('noe', [-1.15, .2], joie), echo: echo([1.75, .05]) }, // 6. Un feu de cheminée
      script: [
        { regarde: 'lina', vers: 'chem' }, { regarde: 'noe', vers: 'chem' }, { plan: ['noe', 'lina', 'chem', 'grogne'], type: 'moyen' }, { attend: .5 }, { humeur: 'chem', est: 'allume' }, { son: son('etoile-1'), v: .4 }, { fx: 'halo', sur: 'chem', y: .6, R: 3, o: .45, couleur: '#ffb050' }, { dit: 'n5', a: false, pause: .3 }, { regarde: 'grogne', vers: 0 }, { plan: ['grogne'], type: 'moyen' }, { dit: 'b3', a: false, pause: .3 }, { regarde: 'noe', vers: 8 }, { regarde: 'lina', vers: 5 }, { plan: ['noe', 'lina', 'chem', 'grogne'], type: 'moyen' }, { dit: 'o2', a: false, geste: 'Rire', pause: .2 }, { humeur: 'echo', est: 'coeur' }, { regarde: 'echo', vers: 0 }, { plan: ['grogne', 'echo'], type: 'moyen' }, { dit: 'e2', a: false, pause: .4 },
      ] },
    { decor: decor('chateau-brumes', .57, { teinte: '#8f98d0' }), ton: 'nuit', persos: { l: chose('lanterne', .8, [0, 0]) }, // 7. Dans la tour
      script: [
        { fx: 'halo', sur: 'l', y: .5, R: 2.4, o: .55, couleur: '#ff9a50' }, { fx: 'lucioles', couleur: '#ffb060' }, { plan: ['l'], type: 'large', avance: .3 }, { attend: .8 }, { dit: 'n6', a: false, pause: .5 }, { dit: 's1', a: false, echo: true, pause: .6 }, { son: son('etoile-3'), v: .4 }, { titre: 'À dimanche !', petit: 'Saison 5 : le verre d\'eau qui voyageait', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
