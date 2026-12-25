// Saison 3, épisode 30 : La forge s'éveille (leçon 546 : fabriquer une maquette). Fin de la saison 3.
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const temple = { decor: decor('temple', .6) }, atelier = { decor: decor('forge', .57) }, salle = { ton: 'nuit', decor: decor('forge', .57, { teinte: '#7480bd' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e30', place, o), por = (p, o = {}) => O('portail', p, { tetu: false, borne: 0, ...o }), cle = (p, o = {}) => objet('cle_s03e01', p, { tetu: false, borne: 40, ...o }), mac = (p, c, i, o = {}) => O('machine', p, { c, p: i, ...o })
export default {
  titre: 'La forge s\'éveille', voix: REPLIQUES + '/s03e30', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Porte: 'por', 'Petite Clé': 'cle', Baptiste: 'bap', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...temple, fondu: .6, debut: .8, persos: { por: por([0, -1.3]), a: objet('boiteoutils_s03e04', [-1.35, .1], { h: .5, tetu: false }), b: objet('lampe_s03e12', [-.8, .35], { h: .6, tetu: false }), c: objet('ampoule_s03e03', [.75, .35], { h: .55, tetu: false }), d: objet('tilt_s03e18', [1.35, .1], { h: .75, yeux: -1, tetu: false }) }, // 1. Devant le temple du Feu
      script: [
        { titre: 'La forge s\'éveille', petit: 'L\'école de Riko · Saison 3 · Épisode 30', d: 4 }, { plan: [[-1.5, 0, 2.2], [1.5, 0, 2.2]], type: 'large', avance: .08 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .4 }, { plan: [[-.7, -1.3, 2.9], [.7, -1.3, 2.9]], type: 'moyen' }, { dit: 'p1', a: false, pause: .5 },
      ] },
    { ...temple, persos: { por: por([0, -.6]), cle: cle([.95, .7], { h: .5 }), lina: eleve('lina', [-1.05, .7]) }, // 2. Trop petite
      script: [
        { regarde: 'cle', vers: 0 }, { regarde: 'lina', vers: 'cle' }, { plan: ['cle'], type: 'large' }, { dit: 'k1', a: false, pause: .4 }, { plan: [[-1.1, .5, 1.9], [1.1, .5, 1.9]], type: 'taille' }, { va: 'cle', a: [-.13, -.2, .75], d: 1.6 }, { taille: 'cle', a: .12, d: .4, retard: 1.7 }, { taille: 'cle', a: 1, d: .3, retard: 4.6 }, { va: 'cle', a: [.5, .7, 0], d: .8, retard: 4.6 }, { mot: 'Hop.', sur: 'cle', d: 1, retard: 4.8, fond: '#ffe07a' }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...atelier, persos: { plan1: O('plancle', [.75, -.1]), bap: prof('castor', [-.65, .05]), cle: cle([.02, .35], { h: .48 }) }, // 3. Le plan
      script: [
        { regarde: 'bap', vers: 5 }, { regarde: 'cle', vers: 'bap' }, { plan: ['bap', 'cle'], type: 'taille' }, { dit: 'b1', a: false, geste: 'Idee', pause: .3 }, { regarde: 'bap', vers: 'plan1' }, { regarde: 'cle', vers: 0 }, { plan: ['plan1', 'cle'], type: 'taille' }, { son: son('ciseaux'), v: .4, retard: 3 }, { son: son('papier'), v: .4, retard: 4.2 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { ...atelier, persos: { car: O('clecarton', [-.1, .15], { plie: 1.6 }), car2: { ...O('clecarton', [-.1, .15], { solide: 1 }), taille: 0 }, noe: eleve('noe', [-.95, .05]), cle: cle([.65, .35], { h: .48, joie: 9 }) }, // 4. En accordéon
      script: [
        { regarde: 'noe', vers: 'car' }, { regarde: 'cle', vers: -20 }, { plan: ['noe', 'car', 'cle'], type: 'taille' }, { mot: 'Oh…', sur: 'car', d: 1.2, fond: '#ffd3c4', retard: 1.7 }, { taille: 'car', a: 0, d: .2, retard: 4.6 }, { taille: 'car2', a: 1, d: .4, retard: 4.8 }, { son: son('construit'), v: .5, retard: 4.8 }, { dit: 'n4', a: false, pause: .4 }, { regarde: 'cle', vers: 0 }, { plan: ['cle', 'car2'], type: 'large' }, { dit: 'k2', a: false, pause: .5 },
      ] },
    { ...temple, persos: { por: por([0, -.6], { ouvre: 8.6, joie: 9 }), car: O('clecarton', [-1.0, .6], { solide: 1, h: .95 }), noe: eleve('noe', [-1.55, .65], joie), lina: eleve('lina', [1.35, .65], joie) }, // 5. Abracadabra
      script: [
        ...['noe', 'lina'].map(q => ({ regarde: q, vers: 'por' })), { plan: [[-1.5, .4, 2.2], [1.5, .4, 2.2]], type: 'taille' }, { va: 'car', a: [-.16, -.35, .42], d: 2.2, retard: .3 }, { attend: 2.4 }, { dit: 'o1', a: false, geste: 'LeverLesBras', pause: .3 }, { son: son('tampon'), v: .6 }, { taille: 'car', a: 0, d: .3, retard: 3 }, { son: effet('porte'), v: .5, retard: 3.4 }, { dit: 'n5', a: false, pause: .9 }, { plan: [[-.7, -.6, 2.9], [.7, -.6, 2.9]], type: 'moyen' }, { dit: 'p2', a: false, pause: .5 },
      ] },
    { ...salle, persos: { m1: mac([-1.2, -.9], '#8f6ae8', 1), m2: mac([-.45, -1.2], '#4cc06c', 2.2), m3: mac([.4, -1.15], '#ff9a2a', 3.4), m4: mac([1.2, -.85], '#ff5a84', 4.6), m0: mac([.55, .05], '#7cc4d8', .4, { h: 1.35, reve: 4.5 }), lina: eleve('lina', [-.55, .35], joie), noe: eleve('noe', [-1.15, .3], joie), cle: cle([-.12, .6], { h: .42, joie: 0 }) }, // 6. Les machines endormies
      script: [
        ...['noe', 'lina', 'cle'].map(q => ({ regarde: q, vers: 'm0' })), { plan: [[-1.4, -.3, 1.8], [1.4, -.3, 1.8]], type: 'taille', avance: .08 }, { mot: 'Zzz…', sur: 'm0', d: 2.6, fond: '#cfefff', retard: 1 }, { dit: 'n6', a: false, pause: .3 }, { plan: ['m0'], type: 'large' }, { mot: 'Bonjour…', sur: 'm0', d: 2, fond: '#ffe07a' }, { son: son('etoile-1'), v: .4 }, { attend: 2 }, { fx: 'lucioles' }, ...['noe', 'lina', 'cle'].map(q => ({ regarde: q, vers: 0 })), { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Applaudir', pause: .3 }, { plan: [[-1.4, 0, 1.8], [1.4, 0, 1.8]], type: 'taille', avance: -.06 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'lina', nom: 'Coeur' }, { geste: 'noe', nom: 'Coucou' }, { titre: 'À bientôt !', petit: 'Saison 4 : la machine qui disait bonjour', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
