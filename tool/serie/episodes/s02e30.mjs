// Saison 2, épisode 30 : La lumière de la Terre (leçon 46 : les cinq périodes).
import { decor, eleve, prof, objet, chose, son as sonJ, effet, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o }), son = (n, d) => d == 'effets' ? effet(n) : sonJ(n)
const tem = { decor: decor('temple', .6) }, soir = { decor: decor('temple', .6, { teinte: '#d9ccf5' }) }, roi = (p, o) => chose('vilain-caillou', 1.15, p, o), jar = (p, o) => gens('jardinier', p, o), riko = (p, o) => prof('riko', p, o), per = (n, p, h) => ob(n, p, h, { tetu: true }), noms = ['Préhistoire', 'Antiquité', 'Moyen Âge', 'Temps modernes', 'Époque contemporaine'], cou = ['#ffd9e2', '#fff0b8', '#d6f5d0', '#cfeaff', '#e6d9ff']
export default {
  titre: 'La lumière de la Terre', voix: REPLIQUES + '/s02e30', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Roi Caillasse': 'roi', 'Le Jardinier': 'jar', Riko: 'riko', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...tem, fondu: .6, debut: .8, persos: { tr: per('train64', [-.8, .55], .5), ch: per('chateau44', [.85, -.6], .7), ma: per('mammouth31', [.85, .5], .5), co: per('colonne40', [-.95, -.5], .9), roi: roi([0, 0]) }, // 1. Tout est en désordre
      script: [
        { titre: 'La lumière de la Terre', petit: 'L\'école de Riko · Saison 2 · Épisode 30', d: 3.8 }, { plan: [[-1.2, .1, 1.4], [1.2, .1, 1.4]], type: 'moyen', avance: .2 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { tremble: .035, d: 3 }, { dit: 'k1', a: false, pause: .5 },
      ] },
    { ...tem, persos: { p0: per('mammouth31', [0, .2], .85), p1: per('colonne40', [3, .2], 1.1), p2: per('chateau44', [3, .2], 1.1), p3: per('caravelle48', [3, .2], 1.1), p4: per('train64', [3, .2], .9) }, // 2. Les cinq grandes périodes
      script: [
        { plan: [[-1, .1, 1.35], [1, .1, 1.35]], type: 'taille' }, ...[0, 1, 2, 3, 4].flatMap(i => { const t = [.0, 1.1, 1.9, 2.9, 4.0][i]; return [...(i ? [{ va: 'p' + i, a: [0, .2], d: .4, retard: t }] : []), ...(i < 4 ? [{ va: 'p' + i, a: [-3, .2], d: .4, retard: [1.1, 1.9, 2.9, 4.0][i] }] : []), { mot: noms[i], sur: 'p' + i, d: i < 4 ? [1.1, .8, 1, 1.1][i] - .1 : 2.2, fond: cou[i], retard: t + (i ? .3 : 0) }] }), { dit: 'n2', a: false, pause: .9 },
      ] },
    { ...tem, persos: { roi: roi([.6, -.05], { humeur: 'triste' }), noe: eleve('noe', [-2.4, .2]) }, // 3. Prends ma main
      script: [
        { plan: ['roi'], type: 'taille' }, { regarde: 'roi', vers: 0 }, { dit: 'k2', a: false, pause: .5 }, { plan: [[-1.05, .1, 1.4], [1.3, .1, 1.4]], type: 'taille' }, { va: 'noe', a: [-.5, .2], d: 1.5 }, { attend: 1.5 }, { regarde: 'noe', vers: 'roi' }, { dit: 'o1', a: 'roi', geste: 'S_Tend', pause: .8 },
      ] },
    { ...tem, persos: { pi: ob('pierre73', [0, .15], 1.25), jar: jar([0, -.05], { humeur: 'surpris' }) }, // 4. Dedans, un jardinier
      script: [
        { taille: 'jar', a: .02, d: .01 }, { plan: [[-1.1, .1, 1.4], [1.1, .1, 1.4]], type: 'taille', avance: .1 }, { attend: .4 }, { humeur: 'pi', est: 'fend' }, { taille: 'jar', a: 1, d: .9, retard: .7 }, { son: son('etoile-3'), v: .6 }, { fx: 'halo', sur: 'jar', y: .8, R: 3, couleur: '#ffd76a', d: 5 }, { dit: 'n3', a: false, pause: .4 }, { plan: ['jar'], type: 'taille' }, { regarde: 'jar', vers: 0 }, { dit: 'j1', a: false, pause: .5 }, { humeur: 'jar', est: 'joie' }, { fx: 'feuilles' }, { dit: 'j2', a: false, pause: .7 },
      ] },
    { ...tem, persos: { riko: riko([.55, .05]), jar: jar([1.1, .3], joie), lina: eleve('lina', [-.45, .15]), noe: eleve('noe', [-1.05, .3]) }, // 5. Une belle année d'école
      script: [
        { plan: [[-1.35, .1, 1.35], [1.35, .1, 1.35]], type: 'taille' }, { plan: ['riko'], type: 'taille', retard: .3 }, { regarde: 'riko', vers: 0 }, { dit: 'r1', a: false, geste: 'S_Parle2', pause: .4 }, { plan: ['lina'], type: 'taille' }, { regarde: 'lina', vers: 0 }, { humeur: 'lina', est: 'joie' }, { dit: 'l1', a: false, geste: 'S_Parle3', pause: .5 },
      ] },
    { ...soir, persos: { fis: ob('fissure72', [.0, .6], 1, { etat: 'ouvre' }), jar: jar([1.05, -.05], joie), riko: riko([.5, -.15], joie), lina: eleve('lina', [-.2, .05], joie), noe: eleve('noe', [-.85, .15], joie) }, // 6. Une seconde. On l'a comptée
      script: [
        { fx: 'lucioles' }, { plan: [[-1.25, .1, 1.5], [1.35, .1, 1.5]], type: 'taille', avance: .12 }, { regarde: 'lina', vers: 0 }, { son: son('etoile-3'), v: .5 }, { dit: 'n4', a: false, pause: .5 }, { fx: 'halo', sur: 'fis', y: 1.6, R: 3.4, d: 9 }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: 'jar', est: 'salue' }, { fx: 'confettis' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'Fin de la saison 2', petit: 'La lumière de la Terre est allumée', d: 3.2 }, { attend: 3 },
      ] },
  ],
}
