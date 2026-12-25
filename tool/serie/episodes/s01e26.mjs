// Saison 1, épisode 26 : La mare aux mille voisins (leçon 499 : un écosystème).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const bord = { decor: decor('riviere', .6) }, joie = { humeur: 'joie' }
const eau = (o = {}) => objet('mare26', [0, .15], { tetu: false, ...o }), rai = (p, o = {}) => objet('rainette26', p, { h: .78, borne: 50, tetu: false, ...o }), ros = (p, o = {}) => objet('roseau26', p, { h: 1.35, borne: 40, tetu: false, ...o }), mou = (p, o = {}) => objet('moustique26', p, { h: .26, borne: 70, tetu: false, ...o }), tet = (p, o = {}) => objet('tetard9', p, { h: .1, borne: 80, tetu: false, ...o })
const zzz = r => ({ son: effet('abeille'), v: .1, retard: r })
export default {
  titre: 'La mare aux mille voisins', voix: REPLIQUES + '/s01e26', musique: musique('conte'), volume: .32,
  qui: { Narrateur: '-', 'Madame Rainette': 'rai', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...bord, fondu: .6, debut: .8, persos: { eau: eau(), rai: rai([0, .3]), r1: ros([-.85, -.25]), r2: ros([.9, -.3]), m1: mou([-.45, .1, .95], { ry: 30 }), m2: mou([.5, .2, .8], { ry: -30 }), t1: tet([-.5, .6]), t2: tet([.5, .65], { ry: -60 }) }, // 1. La concierge
      script: [
        { titre: 'La mare aux mille voisins', petit: 'L\'école de Riko · Épisode 26', d: 3.8 }, zzz(.5), { plan: ['r1', 'rai', 'r2'], type: 'moyen', avance: .15 }, { va: 't1', a: [.1, .72], d: 3 }, { va: 't2', a: [-.2, .55], d: 3 }, { va: 'm1', a: [.2, -.1, 1.05], d: 3 }, { va: 'm2', a: [-.3, .2, .95], d: 3 }, { attend: 3.8 }, { plan: ['r1', 'rai', 'r2'], type: 'taille' }, { humeur: 'rai', est: 'balaie' }, { va: 'm1', a: [-.5, .1, .9], d: 3 }, { va: 'm2', a: [.55, .1, 1], d: 3 }, { dit: 'n1', a: false, pause: .4 }, { humeur: 'rai', est: 'stop' }, { plan: ['rai'], type: 'taille' }, { dit: 'c1', a: false, pause: .1 }, { plan: ['r1', 'rai', 'r2'], type: 'taille' }, { va: 'r1', a: [-2.6, -.25], d: 1.4 }, { va: 'r2', a: [2.6, -.3], d: 1.4 }, { va: 'm1', a: [-2.4, .1, 1.4], d: 1.1, retard: .3 }, { va: 'm2', a: [2.4, .1, 1.5], d: 1.1, retard: .4 }, { taille: 't1', a: 0, d: .3, retard: .9 }, { taille: 't2', a: 0, d: .3, retard: 1.1 }, { son: effet('porte'), v: .4, retard: 1 }, { attend: 1.6 },
      ] },
    { ...bord, persos: { eau: eau(), rai: rai([0, .3], { humeur: 'relax' }) }, // 2. Le calme
      script: [
        { plan: ['rai'], type: 'large', avance: .1 }, { attend: 1 }, { dit: 'c2', a: false, pause: 1.6 }, { fx: 'halo', sur: 'rai', y: 1.5, R: 3.4, d: 7, couleur: '#ffd97a' }, { plan: ['rai'], type: 'taille' }, { mot: 'Plus d\'ombre', sur: 'rai', d: 1.4, fond: '#ffe07a' }, { attend: 1.5 }, { mot: 'Plus de dîner', sur: 'rai', d: 1.4, fond: '#ffd0c8' }, { attend: 1.5 }, { regarde: 'rai', vers: 30 }, { attend: .5 }, { regarde: 'rai', vers: -30 }, { attend: .5 }, { regarde: 'rai', vers: 0 }, { dit: 'c3', a: false, pause: .5 },
      ] },
    { ...bord, persos: { eau: eau(), rai: rai([-.45, .3]), lina: eleve('lina', [2.4, 0]), noe: eleve('noe', [2.9, -.2]) }, // 3. Ton dîner, ton parasol
      script: [
        { va: 'lina', a: [.5, -.35], d: 1.3 }, { va: 'noe', a: [1.05, -.55], d: 1.4 }, { plan: [[-.45, .3, .8], [1.05, -.5, .95]], type: 'taille' }, { attend: 1.4 }, { regarde: 'lina', vers: 'rai' }, { regarde: 'noe', vers: 'rai' }, { regarde: 'rai', vers: 'lina' }, { dit: 'l1', a: 'rai', geste: 'S_Parle3', pause: .2 }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'MontrerEnHaut', pause: .4 }, { regarde: 'rai', vers: 0 }, { plan: ['rai'], type: 'taille' }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { ...bord, persos: { eau: eau(), rai: rai([0, .3]), r1: ros([-2.6, -.25]), r2: ros([2.6, -.3]), m1: mou([-2.4, .1, 1.4], { ry: 30 }), m2: mou([2.4, .1, 1.5], { ry: -30 }), m3: mou([2.4, .1, 1], { ry: -30 }), t1: tet([-.5, .6], { taille: 0 }), t2: tet([.5, .65], { ry: -60, taille: 0 }), lib: objet('papillon18', [-2.6, .2, 1.2], { h: .3, tetu: false, borne: 60 }) }, // 4. Même les bruyants
      script: [
        { plan: ['rai'], type: 'taille' }, { dit: 'c4', a: false, pause: .2 }, { plan: [[0, 0, .75]], type: 'large', zoom: 1.45 }, { va: 'r1', a: [-.8, -.25], d: 1.4 }, { va: 'r2', a: [.85, -.3], d: 1.4 }, zzz(.2), { va: 'm1', a: [-.5, .1, .95], d: 1.5, retard: .3 }, { va: 'm2', a: [.5, .1, .85], d: 1.5, retard: .4 }, { va: 'm3', a: [.15, -.1, 1.25], d: 1.6, retard: .6 }, { taille: 't1', a: 1, d: .4, retard: .9 }, { taille: 't2', a: 1, d: .4, retard: 1.1 }, { va: 'lib', a: [-.2, 0, 1.15], d: 2.2, retard: .5 }, { son: son('animal'), v: .5, retard: 1 }, { attend: 2.3 }, { plan: ['r1', 'rai', 'r2'], type: 'taille' }, { va: 't1', a: [.1, .72], d: 3 }, { va: 't2', a: [-.2, .55], d: 3 }, { dit: 'n3', a: false, pause: .6 },
      ] },
    { ...bord, persos: { eau: eau(), rai: rai([-.75, .1]), r1: ros([-1.15, -.45]), m1: mou([-.4, -.1, 1.15], { ry: 30 }), lina: eleve('lina', [.35, -.55], joie), noe: eleve('noe', [1.0, -.6], joie), cle: objet('cle24', [0, .35], { h: .36, bout: 2, taille: 0, tetu: false }) }, // 5. Au fond de l'eau
      script: [
        zzz(0), { regarde: 'lina', vers: 'cle' }, { regarde: 'noe', vers: 'cle' }, { plan: ['rai', 'lina', 'noe'], type: 'taille' }, { fx: 'halo', sur: 'cle', y: .1, R: 1.4, d: 4.5, o: .7 }, { attend: .8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { taille: 'cle', a: 1, d: .6, retard: 1.2 }, { va: 'cle', a: [0, .35, .3], d: 1, retard: 1.4 }, { son: son('etoile-3'), v: .6, retard: 1.4 }, { dit: 'l2', a: 'cle', geste: 'S_Tend', pause: .3 }, { regarde: 'noe', vers: 0 }, { humeur: ['lina', 'noe'], est: 'joie' }, { dit: 'o2', a: false, geste: 'Hourra', pause: .5 },
      ] },
    { ...bord, persos: { eau: eau(), rai: rai([-.55, .3], { humeur: 'relax' }), r1: ros([-1.0, -.35]), m1: mou([-.85, .1, 1], { ry: 30 }), m2: mou([-.15, .1, 1.1], { ry: -30 }), t1: tet([-.1, .7]), lina: eleve('lina', [.35, -.5], joie), noe: eleve('noe', [.95, -.55], joie) }, // 6. Un vacarme affreux
      script: [
        zzz(0), { va: 'm1', a: [-.3, .1, 1.2], d: 3 }, { va: 'm2', a: [-.8, .1, .95], d: 3 }, { va: 't1', a: [-.95, .75], d: 5 }, { plan: ['rai', 'lina', 'noe'], type: 'taille', avance: .08 }, { son: son('animal'), v: .4, retard: 1 }, { dit: 'n4', a: false, pause: .5 }, { fx: 'halo', sur: 'rai', y: 1.3, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 27 : le tambour qui ne s\'arrête jamais', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
