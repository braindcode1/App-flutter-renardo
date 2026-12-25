// Saison 1, épisode 27 : Le tambour qui ne s'arrête jamais (leçon 502 : le cœur et le sang).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
const mont = { decor: decor('montagne', .6) }, nuit = { decor: decor('montagne', .6, { ton: 'nuit', teinte: '#8a90c8' }) }, joie = { humeur: 'joie' }
const boum = (p, o = {}) => objet('tambour27', p, { h: .95, borne: 35, tetu: false, ...o }), dum = (n, d = 0) => Array.from({ length: n }, (_, i) => [{ son: son('tampon'), v: .5, retard: d + i * .8 }, { son: son('tampon'), v: .3, retard: d + .22 + i * .8 }]).flat()
export default {
  titre: 'Le tambour qui ne s\'arrête jamais', voix: REPLIQUES + '/s01e27', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', Boum: 'boum', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...mont, fondu: .6, debut: .8, persos: { boum: boum([0, .1], { humeur: 'joue' }), lina: eleve('lina', [-.95, -.3], joie), noe: eleve('noe', [.95, -.3], joie) }, // 1. Boum, boum
      script: [
        ...dum(14), { titre: 'Le tambour qui ne s\'arrête jamais', petit: 'L\'école de Riko · Épisode 27', d: 3.8 }, { plan: ['lina', 'boum', 'noe'], type: 'moyen', avance: .15 }, { attend: 3.8 }, { plan: ['boum'], type: 'taille' }, { geste: 'lina', nom: 'Coeur', d: 5 }, { geste: 'noe', nom: 'Coeur', d: 5 }, { dit: 'n1', a: false, pause: .6 }, { humeur: 'boum', est: 'stop' }, { dit: 'b1', a: false, pause: .5 },
      ] },
    { ...nuit, persos: { boum: boum([0, .1], { humeur: 'dort' }), lina: eleve('lina', [-.9, -.2]), noe: eleve('noe', [.9, -.2]) }, // 2. La montagne s'éteint
      script: [
        { plan: ['lina', 'boum', 'noe'], type: 'taille' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { attend: .8 }, { regarde: 'lina', vers: 'noe' }, { dit: 'l1', a: 'noe', geste: 'Surpris', pause: .3 }, { humeur: 'noe', est: 'triste' }, { mot: 'Le cœur', sur: 'boum', d: 1.5, fond: '#ffd0c8' }, { dit: 'n2', a: false, pause: .3 }, { plan: ['boum'], type: 'taille' }, { fx: 'lumieres', sur: 'boum', y: .55, R: .5, n: 5, couleurs: ['#ff5a6e', '#ff8a7a', '#ff5a6e', '#ffb0a0', '#ff5a6e', '#ff8a7a', '#ffc0b0'], d: 6 }, { mot: 'Oxygène', sur: 'boum', d: 1.6, fond: '#cfeaff', retard: 1.2 }, { mot: 'Nutriments', sur: 'boum', d: 1.6, fond: '#cdf5b4', retard: 3 }, { dit: 'n3', a: false, pause: .3 }, { plan: ['boum', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'S_Parle3', pause: .4 },
      ] },
    { ...nuit, persos: { boum: boum([-.4, .1]), lina: eleve('lina', [.62, 0]) }, // 3. Entre deux coups
      script: [
        { plan: ['boum'], type: 'taille' }, { dit: 'b2', a: false, pause: .5 }, { regarde: 'lina', vers: 'boum' }, { plan: ['boum', 'lina'], type: 'taille' }, ...[1.55, 3.4].map(r => ({ son: son('tampon'), v: .55, retard: r })), { mot: 'Boum…', sur: 'boum', d: .8, fond: '#ffd0c8', retard: 1.5 }, { mot: 'chut', sur: 'boum', d: .9, fond: '#e6e9ff', retard: 2.4 }, { dit: 'l2', a: 'boum', geste: 'S_Parle1', pause: .5 }, { plan: ['boum'], type: 'taille', angle: 4 }, { dit: 'b3', a: false, pause: .5 },
      ] },
    { ...nuit, persos: { boum: boum([0, .1]), lina: eleve('lina', [-.95, -.1], joie), noe: eleve('noe', [.95, -.1], joie) }, // 4. Saute avec moi
      script: [
        { plan: ['lina', 'boum', 'noe'], type: 'taille' }, { dit: 'l3', a: false, geste: 'LeverLesBras', pause: 0 }, ...['lina', 'noe'].flatMap((q, j) => [0, .8, 1.6, 2.4, 3.2].flatMap(r => [{ va: q, a: [j ? .95 : -.95, -.1, .22], d: .2, retard: r + j * .05 }, { va: q, a: [j ? .95 : -.95, -.1, 0], d: .2, retard: r + .22 + j * .05 }])), { geste: 'lina', nom: 'Hourra', d: 4 }, { geste: 'noe', nom: 'Hourra', d: 4 }, { humeur: 'boum', est: 'joue', retard: 1.6 }, ...dum(5, 1.6), { attend: 2.2 }, { dit: 'b4', a: false, pause: .2 },
      ], fin: .2 },
    { ...mont, persos: { boum: boum([0, .1], { humeur: 'joue' }), lina: eleve('lina', [-.95, -.1], joie), noe: eleve('noe', [.95, -.1], joie) }, // 5. La montagne répond
      script: [
        ...dum(7), { fx: 'confettis', d: 4, n: 60 }, { fx: 'halo', sur: 'boum', y: 1, R: 4, d: 4 }, { plan: ['lina', 'boum', 'noe'], type: 'moyen', avance: .15 }, { geste: 'lina', nom: 'Danser', d: 5 }, { geste: 'noe', nom: 'Danser', d: 5 }, { attend: 3 }, { plan: ['boum', 'noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'LeverLesBras', pause: .6 }, { mot: 'Le cœur va plus vite !', sur: 'boum', d: 1.6, fond: '#ffe07a' }, { attend: 1.4 },
      ] },
    { ...nuit, persos: { boum: boum([-.85, -.3], { humeur: 'joue' }), noe: eleve('noe', [.05, .1], joie), lina: eleve('lina', [.85, -.15], joie) }, // 6. Merci
      script: [
        ...dum(16), { plan: ['noe'], type: 'taille', avance: .1 }, { geste: 'noe', nom: 'Coeur', d: 5 }, { dit: 'n4', a: false, pause: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .7 }, { plan: ['boum', 'noe', 'lina'], type: 'taille' }, { fx: 'halo', sur: 'noe', y: 1.5, R: 3, d: 3.8 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 28 : la pomme qui se souvenait d\'une fleur', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
