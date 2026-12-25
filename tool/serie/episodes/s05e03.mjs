// Saison 5, épisode 3 : La bouteille qui n'était pas vide (leçon 219 : l'air prend de la place).
import { decor, eleve, prof, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const labo = { decor: decor('laboratoire', .57) }, T = .51, table = (p = [0, 0]) => objet('table12', p), bout = (o = {}) => objet('bouteille_s05', [0, 0, T], { h: .72, tetu: false, borne: 60, ...o }), entonnoir = (o = {}) => objet('entonnoir_s05', [0, 0, T + .63], { h: .27, ...o }), boudeur = (p, o = {}) => ({ ...chose('vilain-chataigne', .62, p), borne: 65, dodo: 1.6, tetu: false, ...o })
export default {
  titre: 'La bouteille qui n\'était pas vide', voix: REPLIQUES + '/s05e03', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Bouteille: 'bout', 'Le Boudeur': 'boudeur', Lina: 'lina', 'Noé': 'noe', Citronella: 'citronella', Perle: 'perle', 'Solène': 'solene' },
  scenes: [
    { // 1. Une bouteille qui s'appelle Rien
      ...labo, fondu: .6, debut: .8, persos: { table: table(), bout: bout({ humeur: 'triste' }), boudeur: boudeur([3.4, .1]), entonnoir: { ...entonnoir(), taille: 0 } },
      script: [
        { humeur: 'bout', est: 'triste' }, { titre: 'La bouteille qui n\'était pas vide', petit: 'L\'école de Riko · Saison 5, épisode 3', d: 4 }, { plan: ['table', 'bout'], type: 'moyen', avance: .35, tourne: 12 }, { attend: .5 }, { plan: ['bout'], type: 'moyen', avance: .15, retard: 4.2 }, { dit: 'n1', a: false, pause: .4 }, { dit: 'b1', a: false, pause: .4 },
        { va: 'boudeur', a: [.85, .15], d: 2.6 }, { regarde: 'boudeur', vers: 'bout' }, { regarde: 'bout', vers: 'boudeur', retard: 1.5 }, { humeur: 'bout', est: 'surpris' }, { plan: ['table', [.95, .15, 1.25]], type: 'taille', angle: 6, avance: .1 }, { taille: 'entonnoir', a: 1, d: .4, retard: 4 }, { son: son('jeu-ouvre'), retard: 4 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 2. Le jus refuse d'entrer
      ...labo, persos: { table: table(), bout: bout(), entonnoir: entonnoir(), boudeur: boudeur([.85, .15]), lina: eleve('lina', [-3.3, .05]), noe: eleve('noe', [-4, -.1]) },
      script: [
        { regarde: 'boudeur', vers: 'bout' }, { regarde: 'bout', vers: 0 }, { plan: ['bout', 'entonnoir'], type: 'moyen' }, { attend: .7 }, { humeur: 'bout', est: 'hoquet' }, { va: 'entonnoir', a: [0, 0, T + .85], d: .15 }, { va: 'entonnoir', a: [0, 0, T + .63], d: .25 }, { humeur: 'bout', est: 'surpris' }, { son: son('tampon'), v: .6 }, { dit: 'b2', a: false, pause: .3 }, { plan: ['boudeur'], type: 'taille', zoom: 1.2, angle: -10 }, { va: 'lina', a: [-.85, .05], d: 2.4 }, { va: 'noe', a: [-1.45, -.2], d: 2.6 }, { dit: 'g1', a: 'bout', pause: .2 },
        { plan: ['noe', 'lina', 'bout', 'boudeur'], type: 'taille', zoom: .95 }, { regarde: 'lina', vers: 'bout' }, { attend: .6 }, { va: 'noe', a: [-.72, -.5], d: .9 }, { va: 'lina', a: [-1.15, .15], d: .8 }, { attend: .7 }, { plan: ['noe', 'bout', 'entonnoir'], type: 'taille', angle: -6 }, { regarde: 'noe', vers: 'entonnoir' }, { dit: 'o1', a: 'entonnoir', geste: 'JeNeSaisPas', pause: .4 },
      ] },
    { // 3. L'expérience du verre renversé
      ...labo, persos: { table: table(), cuve: objet('cuve_s05', [0, 0, T]), plongeur: objet('plongeur_s05', [0, 0, T + .62]), citronella: prof('citron', [2.8, -.2]), lina: eleve('lina', [-.95, -.05]), noe: eleve('noe', [-1.5, -.45]) },
      script: [
        { va: 'citronella', a: [.9, -.1], d: 1.8 }, { plan: ['citronella'], type: 'moyen', suit: true, angle: -12 }, { attend: 1.4 }, { regarde: 'lina', vers: 'citronella' }, { regarde: 'noe', vers: 'citronella' }, { plan: ['citronella', 'table'], type: 'taille', angle: -6 }, { dit: 'c1', a: 'lina', geste: 'Idee', pause: .3 },
        { regarde: 'lina', vers: 'plongeur' }, { regarde: 'noe', vers: 'plongeur' }, { regarde: 'citronella', vers: 'plongeur' }, { plan: ['cuve', 'plongeur'], type: 'moyen', haut: .06 }, { va: 'plongeur', a: [0, 0, T + .04], d: 2.6, retard: .6 }, { son: effet('pluie'), v: .25, retard: 2 }, { dit: 'n3', a: false, pause: .3 }, { mot: 'De l\'air !', sur: 'plongeur', d: 3, fond: '#fff3bf' }, { attend: 1.1 }, { va: 'plongeur', a: [0, 0, T + .66], d: 1.4 }, { attend: 1 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['noe', 'lina'], type: 'taille', angle: -14 }, { dit: 'o2', a: 'lina', geste: 'Hourra' }, { plan: ['lina'], type: 'gros', angle: 6 }, { dit: 'l1', a: 'citronella', geste: 'Idee', pause: .1 },
        { fx: 'poussiere', sur: 'table', R: 2.6, h: 1.5, n: 60, couleur: '#ffffff' }, { son: effet('vent'), v: .3 }, { plan: ['lina', 'table', 'citronella'], type: 'taille', zoom: .9, avance: .12 }, { dit: 'n4', a: false, pause: .4 },
      ] },
    { // 4. L'air sort, le jus entre
      ...labo, persos: { table: table(), bout: bout({ humeur: 'surpris' }), entonnoir: entonnoir(), boudeur: boudeur([.85, .15]), lina: eleve('lina', [-.85, .05]), noe: eleve('noe', [-1.45, -.3]), citronella: prof('citron', [1.45, -.55]), perle: objet('perle_s05', [.42, .3, 2.6], { tetu: false, borne: 60, humeur: 'joie' }) },
      script: [
        { regarde: 'boudeur', vers: 'bout' }, { plan: ['bout', 'boudeur'], type: 'taille', angle: 8 }, { dit: 'g2', a: 'bout', pause: .2 }, { plan: ['citronella', 'boudeur'], type: 'taille', angle: -10 }, { dit: 'c2', a: 'boudeur', geste: 'S_Parle2', pause: .2 }, { regarde: 'lina', vers: 'entonnoir' }, { va: 'entonnoir', a: [0, 0, T + .69], d: .5 }, { plan: ['bout', 'entonnoir'], type: 'moyen', avance: .1 }, { regarde: 'bout', vers: 0 }, { attend: .5 }, { humeur: 'entonnoir', est: 'coule' }, { humeur: 'bout', est: 'pleine' }, { son: effet('pluie'), v: .3 }, { fx: 'poussiere', sur: 'entonnoir', R: .35, h: .4, n: 26, d: 2.6, couleur: '#ffffff' }, { mot: 'L\'air sort', sur: 'entonnoir', d: 2.6, fond: '#fff3bf' }, { attend: 2.9 }, { humeur: 'bout', est: 'hoquet' }, { va: 'entonnoir', a: [0, 0, T + .8], d: .12 }, { va: 'entonnoir', a: [0, 0, T + .63], d: .2 }, { son: son('tampon'), v: .6 }, { attend: .7 },
        { plan: ['boudeur'], type: 'taille', zoom: 1.2, angle: -6 }, { regarde: 'boudeur', vers: 0 }, { dit: 'g3', a: false, pause: .3 }, { taille: 'entonnoir', a: 0, d: .3 }, { humeur: 'bout', est: 'surpris' }, { plan: ['bout'], type: 'moyen', avance: .15 }, { dit: 'b3', a: false, pause: .3 }, { humeur: 'bout', est: 'joie' }, { attend: .6 }, { humeur: ['lina', 'noe'], est: 'joie' }, { plan: ['lina', 'bout', 'boudeur'], type: 'taille', zoom: .95 }, { dit: 'l2', a: 'boudeur', geste: 'S_Ecoute', pause: .1 }, { va: 'perle', a: [.42, .3, T], d: .7 }, { son: son('carte'), retard: .6 }, { attend: .9 }, { plan: ['perle', 'boudeur'], type: 'taille', zoom: 1.1 }, { dit: 'p1', a: 'boudeur', pause: .4 },
      ] },
    { // 5. La nouvelle étiquette
      ...labo, ton: 'nuit', persos: { table: table(), bout: bout({ etat: 'air', humeur: 'joie' }), boudeur: boudeur([.8, .1], { ry: -30 }), perle: objet('perle_s05', [.34, .22, T], { tetu: false, borne: 60, humeur: 'joie' }), lina: eleve('lina', [-.8, .05], { ry: 40, humeur: 'joie' }), noe: eleve('noe', [-1.4, -.3], { ry: 40, humeur: 'joie' }) },
      script: [
        { regarde: 'lina', vers: 'bout' }, { regarde: 'noe', vers: 'bout' }, { fx: 'lucioles' }, { plan: ['noe', 'lina', 'bout', 'boudeur'], type: 'taille', zoom: .92 }, { fx: 'halo', sur: 'bout', y: .5, R: 2.2 }, { dit: 's1', a: false, echo: true, pause: .5 }, { plan: ['bout'], type: 'moyen', avance: -.35 }, { dit: 'n5', a: false, pause: .3 }, { titre: 'À dimanche !', petit: 'Épisode 4 : le bal des quatre matières', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
