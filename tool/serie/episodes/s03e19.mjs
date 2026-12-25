// Saison 3, épisode 19 : La tour, la souris et l'écran (leçon 296 : les pièces de l'ordinateur).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const biblio = { decor: decor('bibliotheque', .6) }, joie = { humeur: 'joie' }, H = .535
const O = (n, place, o = {}) => objet(n + '_s03e19', place, o), sou = (p, o = {}) => O('souris', p, { tetu: false, borne: 45, ...o }), ecr = (p, o = {}) => O('ecran', p, { tetu: false, borne: 20, ...o })
const poste = (x, z, o = {}) => ({ bur: O('bureau', [x, z]), tou: O('tour', [x - .85, z - .1, H], o), ecr: ecr([x - .05, z - .15, H], o), sou: sou([x + .72, z + .25, H + .01], o.s || {}) })
export default {
  titre: 'La tour, la souris et l\'écran', voix: REPLIQUES + '/s03e19', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Écran': 'ecr', Souris: 'sou', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...biblio, fondu: .6, debut: .8, persos: { ...poste(0, 0) }, // 1. Une souris qui n'aime pas le fromage
      script: [
        { titre: 'La tour, la souris et l\'écran', petit: 'L\'école de Riko · Saison 3 · Épisode 19', d: 4 }, { plan: ['bur', 'ecr'], type: 'taille', avance: .1, haut: .1 }, { attend: 3.4 }, { regarde: 'sou', vers: 0 }, { plan: ['sou'], type: 'large', avance: .08 }, { dit: 'n1', a: false, pause: .2 }, { dit: 's1', a: false, pause: .4 },
      ] },
    { ...biblio, persos: { ...poste(.45, 0), noe: eleve('noe', [-1.15, .25]) }, // 2. Un poème sans la fin
      script: [
        { regarde: 'noe', vers: 'ecr' }, { plan: ['noe', 'bur', 'ecr'], type: 'taille', haut: .1 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'ecr', vers: 0 }, { plan: ['ecr'], type: 'large' }, { dit: 'e1', a: false, pause: .4 }, { regarde: 'noe', vers: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'Timide', pause: .3 }, { regarde: 'sou', vers: 'ecr' }, { plan: ['sou', 'ecr'], type: 'taille' }, { son: son('carte'), v: .5 }, { son: son('carte'), v: .5, retard: .5 }, { son: son('carte'), v: .5, retard: 1 }, { dit: 's2', a: 'ecr', pause: .4 },
      ] },
    { ...biblio, persos: { ...poste(.5, -.1), lina: eleve('lina', [-1.05, .3]) }, // 3. À chacun son travail
      script: [
        { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'LeverLaMain', pause: .4 }, { regarde: 'sou', vers: 0 }, { plan: ['sou'], type: 'large' }, { plan: ['lina', 'bur', 'ecr'], type: 'taille', haut: .12, retard: 2.7 }, { fx: 'halo', sur: 'sou', y: .2, R: 1.6, d: 2.4 }, { mot: 'Ça entre', sur: 'sou', d: 1.8, fond: '#cfefff', retard: .6 }, { fx: 'halo', sur: 'ecr', y: .55, R: 2.4, d: 2.2, retard: 2.8 }, { mot: 'Ça sort', sur: 'ecr', d: 2, fond: '#ffe07a', retard: 2.8 }, { dit: 'n3', a: false, pause: .5 }, { plan: ['tou'], type: 'large', avance: .08 }, { mot: 'Le processeur', sur: 'tou', d: 3, fond: '#cdeccf', retard: .3 }, { dit: 'n4', a: false, pause: .5 }, { regarde: 'lina', vers: 5 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Compter', pause: .4 },
      ] },
    { ...biblio, persos: { tou: O('tour', [-.55, 0], { allume: 5 }), cab: O('cable', [0, .05], { branche: 4.6 }), ecr: ecr([.75, -.05], { allume: 5, joie: 5 }), bap: prof('castor', [-3, .35]), noe: eleve('noe', [1.7, 0]) }, // 4. Un fil débranché, c'est tout
      script: [
        { regarde: 'noe', vers: 'cab' }, { plan: ['tou', 'cab', 'ecr'], type: 'taille' }, { mot: 'Débranché !', sur: 'tou', d: 2, fond: '#ffd3c4' }, { va: 'bap', a: [-1.35, .3], d: 1.8 }, { attend: 2.2 }, { plan: ['bap', 'tou', 'ecr'], type: 'taille' }, { regarde: 'bap', vers: 'cab' }, { geste: 'bap', nom: 'S_Tend' }, { attend: .4 }, { son: son('construit'), v: .6, retard: 1.6 }, { son: son('jeu-ouvre'), v: .5, retard: 2.2 }, { fx: 'halo', sur: 'ecr', y: .55, R: 3, d: 3, retard: 2.4 }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'bap', vers: 0 }, { humeur: ['bap', 'noe'], est: 'joie' }, { geste: 'bap', nom: 'DeuxPouces' }, { attend: 1.2 },
      ] },
    { ...biblio, ton: 'soir', persos: { ...poste(.35, -.45, { allume: -1, joie: 0, s: { joie: 0 } }), lina: eleve('lina', [-1.5, .1], joie), noe: eleve('noe', [-.95, .35], joie) }, // 5. Le poème
      script: [
        ...['lina', 'noe'].map(q => ({ regarde: q, vers: 'ecr' })), { plan: ['noe', 'ecr', 'bur'], type: 'taille', haut: .08 }, { dit: 'o2', a: false, pause: .5 }, { regarde: 'ecr', vers: 0 }, { plan: ['ecr'], type: 'large', avance: .12 }, { fx: 'lucioles' }, { dit: 'e2', a: false, pause: .8 }, { plan: ['lina', 'noe', 'bur', 'ecr'], type: 'taille' }, { dit: 'n6', a: false, pause: .3 }, { regarde: 'noe', vers: 5 }, { regarde: 'lina', vers: 5 }, { plan: ['lina', 'noe'], type: 'taille' }, { geste: 'lina', nom: 'Applaudir' }, { dit: 'o3', a: false, geste: 'Applaudir', pause: .4 }, { plan: ['lina', 'noe', 'bur', 'ecr'], type: 'taille', avance: -.06 }, { dit: 'r1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 20 : le croquis au dos d\'un ticket', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
