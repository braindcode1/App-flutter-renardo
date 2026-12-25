// Saison 4, épisode 15 : Le lac froid et la maison chaude (leçon 259 : rouge, orange, jaune sont des couleurs chaudes ; bleu, vert, violet des couleurs froides).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const atelier = { decor: decor('village-champignons', .57) }, bleu = { ton: 'nuit', decor: decor('riviere', .56, { teinte: '#8fb0ff' }) }, chaud = { ton: 'soir', decor: decor('riviere', .56, { teinte: '#ffd0a0' }) }, joie = { humeur: 'joie' }
const T = (place, o = {}) => objet('tableau_s04e13', place, o), O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e15', place, o), ...t != null ? { taille: t } : {} }), croco = (place, o = {}) => objet('croco10', place, { h: 1, borne: 50, tetu: false, ...o }), bonnet = t => ({ ...objet('bonnet10', [0, 0], { sur: 'croco', haut: .985 }), taille: t ?? 1 })
export default {
  titre: 'Le lac froid et la maison chaude', voix: REPLIQUES + '/s04e15', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Croco: 'croco', Aubergina: 'aub', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...atelier, fondu: .6, debut: .8, persos: { tab: T([.45, -.4], { humeur: 'froid' }), aub: prof('aubergine', [-.65, .05], { humeur: 'triste' }), lina: eleve('lina', [-2.1, .1]), noe: eleve('noe', [-2.7, -.05]) }, // 1. J'ai perdu mon été
      script: [
        { titre: 'Le lac froid et la maison chaude', petit: 'L\'école de Riko · Saison 4 · Épisode 15', d: 4 }, { plan: ['tab'], type: 'moyen', avance: .25 }, { attend: 3.6 }, { regarde: 'aub', vers: -8 }, { plan: ['aub', 'tab'], type: 'taille' }, { dit: 'a1', a: false, geste: 'Triste', pause: .3 }, { va: 'lina', a: [-1.3, .1], d: 1.2 }, { va: 'noe', a: [-1.9, -.05], d: 1.2 }, { plan: ['noe', 'lina', 'aub', 'tab'], type: 'taille', suit: true }, { attend: 1.3 }, { regarde: 'lina', vers: 'tab' }, { regarde: 'noe', vers: 'tab' }, { mot: 'Il grelotte ?', sur: 'lina', d: 1.4 }, { attend: .9 }, { va: 'lina', a: [.2, .1], d: 1.4 }, { va: 'noe', a: [-.2, .4], d: 1.6 }, { eclat: true }, { son: son('monde'), v: .4 }, { attend: 1 },
      ] },
    { ...bleu, persos: { croco: croco([.45, 0], { humeur: 'doudoune' }), bon: bonnet(), lina: eleve('lina', [-1.8, .1]), noe: eleve('noe', [-2.4, -.05]) }, // 2. Dans le tableau
      script: [
        { regarde: 'croco', vers: 0 }, { fx: 'poussiere', sur: 'croco', R: 2.2, h: 1.4, n: 40, dz: -1.6, couleur: '#eaf4ff' }, { son: effet('vent'), v: .35 }, { plan: ['croco'], type: 'large', avance: .2 }, { dit: 'n1', a: false, pause: .2 }, { va: 'lina', a: [-.45, .1], d: 1.7 }, { va: 'noe', a: [-1.1, -.05], d: 1.7 }, { plan: ['noe', 'lina', 'croco'], type: 'taille', suit: true }, { attend: 1.6 }, { dit: 'l1', a: false, geste: 'S_Ecoute', pause: .2 }, { regarde: 'lina', vers: 'croco' }, { regarde: 'noe', vers: 'croco' }, { regarde: 'croco', vers: -14 }, { plan: ['croco'], type: 'taille' }, { dit: 'c1', a: false, pause: .4 }, { plan: ['noe', 'lina', 'croco'], type: 'taille', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'lina', vers: 8 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { ...bleu, persos: { abr: O('abricot', [-.05, .5], {}, 0), noe: eleve('noe', [-.45, .1], joie), lina: eleve('lina', [-1.1, -.05]), croco: croco([.65, -.1], { humeur: 'doudoune' }), bon: bonnet() }, // 3. Un abricot
      script: [
        { regarde: 'lina', vers: 'noe' }, { regarde: 'croco', vers: 'noe' }, { regarde: 'noe', vers: 8 }, { plan: ['lina', 'noe', 'croco'], type: 'taille' }, { taille: 'abr', a: 1.5, d: .4, retard: .5 }, { son: son('etoile-1'), v: .5, retard: .5 }, { dit: 'o1', a: false, geste: 'S_Tend', pause: .1 }, { fx: 'halo', sur: 'abr', y: .15, R: 1.4, o: .8, couleur: '#ffb050' }, { plan: ['abr'], type: 'large', zoom: 1.6 }, { attend: 1.4 }, { plan: ['lina', 'noe', 'croco'], type: 'taille' }, { mot: 'Orange !', sur: 'lina', d: 1.6, fond: '#ffc48a' }, { geste: 'lina', nom: 'Idee' }, { attend: 1.6 },
      ] },
    { ...atelier, persos: { tab: T([.5, -.4], { humeur: 'froid' }), aub: prof('aubergine', [-.4, 0]), pin: O('pinceau', [0, 0], { sur: 'aub', main: 'G', prise: .2 }), abr: O('abricot', [-.05, .5], {}, 1.4) }, // 4. Un trait d'orange
      script: [
        { regarde: 'aub', vers: 'tab' }, { geste: 'aub', nom: 'S_Parle2', d: 7 }, { plan: ['aub', 'tab'], type: 'taille' }, { dit: 'n3', a: false, avec: true }, { attend: 1 }, { humeur: 'tab', est: 'chaud' }, { son: son('etoile-3'), v: .5 }, { fx: 'poussiere', sur: 'tab', R: 1.1, h: 1.3, n: 50, d: 3, couleur: '#ffb050' }, { attend: 1.2 }, { plan: ['tab'], type: 'moyen', avance: .15 }, { attend: 2.3 },
      ] },
    { ...chaud, persos: { croco: croco([.4, 0], { humeur: 'doudoune' }), bon: bonnet(), noe: eleve('noe', [-.45, .1], joie), lina: eleve('lina', [-1.1, -.05], joie) }, // 5. Quelqu'un enlève son bonnet
      script: [
        { regarde: 'croco', vers: 0 }, { regarde: 'noe', vers: 'croco' }, { regarde: 'lina', vers: 'croco' }, { fx: 'halo', sur: 'croco', y: 1.2, R: 4, o: .5, couleur: '#ffb060' }, { plan: ['lina', 'noe', 'croco'], type: 'taille', avance: .1 }, { dit: 'n4', a: false, avec: true }, { attend: 3.9 }, { taille: 'bon', a: 0, d: .3 }, { son: son('carte'), v: .5 }, { humeur: 'croco', est: 'joie' }, { attend: 1.6 }, { regarde: 'croco', vers: -8 }, { plan: ['croco'], type: 'taille' }, { dit: 'c2', a: false, pause: .4 }, { regarde: 'noe', vers: 8 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'LeverLesBras', pause: .3 }, { regarde: 'croco', vers: 'noe' }, { plan: ['noe', 'croco'], type: 'taille' }, { dit: 'c3', a: 'noe', pause: .4 },
      ] },
    { ...atelier, ton: 'soir', persos: { tab: T([.6, -.5], { humeur: 'chaud' }), aub: prof('aubergine', [-.15, -.05], joie), lina: eleve('lina', [-.8, .1], joie), noe: eleve('noe', [-1.4, -.05], joie) }, // 6. Ça chauffe les yeux
      script: [
        { regarde: 'aub', vers: 'tab' }, { regarde: 'lina', vers: 'tab' }, { regarde: 'noe', vers: 'tab' }, { plan: ['noe', 'lina', 'aub', 'tab'], type: 'taille', avance: .1 }, { dit: 'n5', a: false, pause: .4 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'tab', y: 1, R: 3.4, o: .45 }, { regarde: 'aub', vers: 5 }, { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: 8 }, { plan: ['noe', 'lina', 'aub', 'tab'], type: 'taille', avance: -.08 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Hourra' }, { geste: 'aub', nom: 'Reverence' }, { titre: 'À dimanche !', petit: 'Épisode 16 : le visage qui manquait au musée', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
