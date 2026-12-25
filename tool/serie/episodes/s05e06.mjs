// Saison 5, épisode 6 : La vinaigrette des deux frères (leçon 222 : mélange homogène, mélange hétérogène).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const salle = { decor: decor('terrier', .6) }, T = .418, joie = { humeur: 'joie' }, vivant = { tetu: false, borne: 60 }
const table = () => ({ table: objet('table6', [0, 0], { l: 2.1 }) }), fr = (c, p, o = {}) => objet('frere_s05e06', p, { c, ...vivant, ...o }), salade = (p, o = {}) => objet('salade_s05e06', p, o)
const couches = (y = T, o = {}) => ({ vin: fr('vinaigre', [0, .1, y + .015], { forme: 'couche', tetu: true, borne: 0, ...o }), huile: fr('huile', [0, .1, y + .185], { forme: 'couche', tetu: true, borne: 0, ...o }), bocal: objet('bocal_s05e06', [0, .1, y]) })
const saute = (_, dx, h) => ['vin', 'huile', 'bocal'].map((i, k) => ({ va: i, a: [dx, .1, T + h + [.015, .185, 0][k]], d: .16 })), pop = (i, retard = 0) => [{ taille: i, a: 1, d: .35, retard }, { son: son('carte'), v: .35, retard }]
const secoue = n => Array.from({ length: n }, (_, i) => [...saute(0, i == n - 1 ? 0 : (i % 2 ? -1 : 1) * .07, i == n - 1 ? 0 : i % 2 ? .02 : .13), ...(i % 3 ? [] : [{ son: son('tampon'), v: .3 }]), { attend: .17 }]).flat()
export default {
  titre: 'La vinaigrette des deux frères', voix: REPLIQUES + '/s05e06', musique: musique('conte'), volume: .32,
  qui: { Narrateur: '-', Huile: 'huile', Vinaigre: 'vin', Fraisie: 'fraisie', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { // 1. Deux frères qui se tournent le dos
      ...salle, fondu: .6, debut: .8, persos: { ...table(), huile: fr('huile', [-.42, .05, T], { humeur: 'fache', ry: -50 }), vin: fr('vinaigre', [.42, .05, T], { humeur: 'fache', ry: 50 }) },
      script: [
        { titre: 'La vinaigrette des deux frères', petit: 'L\'école de Riko · Saison 5, épisode 6', d: 4 }, { plan: ['huile', 'vin'], type: 'taille', zoom: .95, avance: .1, tourne: 6 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .5 },
        { plan: ['huile'], type: 'moyen', avance: .1 }, { regarde: 'huile', vers: 0 }, { dit: 'h1', a: false, pause: .2 }, { regarde: 'huile', vers: -50 }, { plan: ['vin'], type: 'moyen', avance: .1 }, { regarde: 'vin', vers: 0 }, { dit: 'v1', a: false, pause: .2 }, { regarde: 'vin', vers: 50 }, { plan: ['huile', 'vin'], type: 'taille', zoom: .95 }, { regarde: 'huile', vers: 15, retard: .3 }, { regarde: 'vin', vers: -15, retard: .3 }, { regarde: 'huile', vers: -50, retard: 1.1 }, { regarde: 'vin', vers: 50, retard: 1.1 }, { attend: 1.9 },
      ] },
    { // 2. Le banquet : la salade est nue, le sirop est facile
      ...salle, persos: { ...table(), salade: salade([-.62, .02, T], { h: .3 }), carafe: objet('carafe_s05e06', [.5, .06, T]), fraisie: prof('fraise', [.62, -.75]), lina: eleve('lina', [-2.8, .1]), noe: eleve('noe', [-3.4, -.1], joie) },
      script: [
        { plan: ['table', 'salade'], type: 'taille', avance: .15, tourne: -8 }, { va: 'lina', a: [-.35, -.72], d: 2.6 }, { va: 'noe', a: [-1.05, -.68], d: 2.7 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'noe', vers: 'salade' }, { plan: ['noe', 'lina', 'salade'], type: 'taille', angle: 6 }, { dit: 'o1', a: false, geste: 'JaiFaim', pause: .3 },
        { regarde: 'lina', vers: 'fraisie' }, { regarde: 'noe', vers: 'fraisie' }, { plan: ['fraisie', 'carafe'], type: 'taille', angle: -8 }, { dit: 'f1', a: 'lina', geste: 'PresenterADroite', pause: .1 }, { regarde: 'fraisie', vers: 'carafe' }, { humeur: 'carafe', est: 'tourne' }, { son: effet('pluie'), v: .2 }, { plan: ['carafe'], type: 'moyen', avance: .15 }, { attend: 2.5 }, { mot: 'homogène', sur: 'carafe', d: 4.2, fond: '#ffd6e4', retard: .2 }, { dit: 'n3', a: false, pause: .4 }, { humeur: 'noe', est: 'joie' }, { plan: ['noe', 'lina', 'fraisie'], type: 'taille' }, { dit: 'o2', a: 'fraisie', geste: 'LeverLaMain', pause: .4 },
      ] },
    { // 3. Dans le même bocal
      ...salle, persos: { ...table(), ...couches(), lina: eleve('lina', [-.68, -.68]), noe: eleve('noe', [-1.2, -.5]), fraisie: prof('fraise', [.78, -.7]) },
      script: [
        { humeur: ['huile', 'vin'], est: 'fache' }, ...[['vin', .1], ['huile', .9]].flatMap(([i, r]) => [{ taille: i, a: 0, d: .01 }, { taille: i, a: 1, d: .7, retard: r }]), { son: effet('pluie'), v: .3 }, { plan: ['bocal'], type: 'moyen', haut: .05, avance: .12 }, { attend: 2 }, { dit: 'v2', a: false, pause: .2 }, { dit: 'h2', a: false, pause: .3 },
        { regarde: 'lina', vers: 'bocal' }, { regarde: 'noe', vers: 'bocal' }, { regarde: 'fraisie', vers: 'bocal' }, { plan: ['lina', 'bocal'], type: 'taille', angle: 6 }, { dit: 'l1', a: 'bocal', geste: 'PresenterAGauche', pause: .1 }, { dit: 'l2', a: false, pause: .3 }, { plan: ['bocal'], type: 'moyen', haut: .05 }, { mot: 'hétérogène', sur: 'bocal', d: 4.2, fond: '#ffe9a8', retard: .2 }, { dit: 'n4', a: false, pause: .4 },
        { va: 'noe', a: [-1.02, -.1], d: .8 }, { plan: ['noe', 'bocal'], type: 'taille', angle: -6 }, { attend: .5 }, { dit: 'o6', a: 'bocal', geste: 'LeverLesBras', pause: .1 }, { fx: 'poussiere', sur: 'bocal', R: .4, h: .6, n: 26, d: 1.6 }, { son: son('etoile-1'), v: .5 }, { attend: 1 }, { plan: ['bocal'], type: 'moyen', haut: .05 }, { humeur: ['huile', 'vin'], est: 'surpris' }, { attend: .7 }, { humeur: ['huile', 'vin'], est: 'fache' }, { attend: .8 }, { plan: ['noe', 'lina', 'bocal'], type: 'taille' }, { dit: 'o7', a: 'lina', geste: 'JeNeSaisPas', pause: .2 }, { dit: 'l6', a: 'bocal', geste: 'S_Tend', pause: .3 },
      ] },
    { // 4. On secoue !
      ...salle, persos: { ...table(), ...couches(T, { humeur: 'fache' }), salade: { ...salade([-.72, .08, T], { h: .26 }) }, lina: eleve('lina', [-.68, -.7]), noe: eleve('noe', [-1.25, -.5]), fraisie: prof('fraise', [.78, -.7]) },
      script: [
        { regarde: 'lina', vers: 'fraisie' }, { regarde: 'noe', vers: 'fraisie' }, { plan: ['fraisie', 'bocal'], type: 'taille', angle: -6 }, { dit: 'f2', a: 'lina', geste: 'Idee', pause: .1 }, { humeur: ['huile', 'vin'], est: 'surpris' }, { plan: ['lina', 'bocal', 'fraisie'], type: 'taille' }, { geste: 'lina', nom: 'Hourra' }, { geste: 'noe', nom: 'Hourra' }, { geste: 'fraisie', nom: 'LeverLesBras' }, { dit: 'l3', a: false, pause: 0 },
        { humeur: ['huile', 'vin'], est: 'mele' }, { plan: ['bocal'], type: 'moyen', zoom: 1.25, haut: .08 }, ...secoue(12), { attend: .5 },
        { humeur: ['huile', 'vin'], est: 'content' }, { plan: ['bocal'], type: 'moyen', haut: .05, avance: .2 }, { attend: .8 }, { dit: 'h3', a: false, pause: .4 }, { dit: 'v3', a: false, pause: .4 }, { fx: 'halo', sur: 'bocal', y: .3, R: 1.4, d: 3 }, { attend: 1.2 }, { humeur: ['huile', 'vin'], est: 'separe' }, { humeur: 'noe', est: 'surpris' }, { attend: 1.3 }, { plan: ['noe', 'lina', 'bocal'], type: 'taille', angle: 6 }, { dit: 'o3', a: 'lina', geste: 'Surpris', pause: .2 }, { plan: ['lina', 'bocal', 'fraisie'], type: 'taille' }, { dit: 'o4', a: 'fraisie', geste: 'LeverLesBras', pause: 0 }, { geste: 'fraisie', nom: 'Hourra' }, { humeur: ['huile', 'vin'], est: 'joie' }, { plan: ['bocal'], type: 'moyen', zoom: 1.25, haut: .08 }, { dit: 'l7', a: false, avec: true }, ...secoue(16), { humeur: ['huile', 'vin'], est: 'mele' }, { attend: 1.4 },
      ] },
    { // 5. Le banquet
      ...salle, ton: 'soir', persos: { ...table(), salade: salade([-.32, .02, T], { h: .3 }), carafe: objet('carafe_s05e06', [.12, .02, T], { pret: true, h: .42 }), huile: fr('huile', [.42, .06, T], { h: .5 }), vin: fr('vinaigre', [.76, .06, T], { h: .5 }), lina: eleve('lina', [-.45, -.72], joie), noe: eleve('noe', [-1.05, -.62], joie), fraisie: prof('fraise', [1.4, -.25], { ry: -20, ...joie }) },
      script: [
        { humeur: 'salade', est: 'sauce' }, { son: effet('pluie'), v: .25 }, { fx: 'poussiere', sur: 'salade', R: .5, h: .5, n: 24, d: 2, couleur: '#ffd257' }, { plan: ['salade'], type: 'moyen', avance: .1 }, { attend: 2 }, { plan: ['noe', 'lina', 'fraisie', 'vin'], type: 'taille' }, { geste: 'noe', nom: 'Applaudir' }, { geste: 'fraisie', nom: 'Reverence' }, { dit: 'l4', a: false, geste: 'LeverLesBras', pause: .6 }, { plan: ['fraisie', 'vin'], type: 'taille', angle: -6 }, { attend: 1.6 }, { son: effet('applaudissements'), v: .22 },
        { regarde: 'huile', vers: 'vin' }, { plan: ['huile', 'vin'], type: 'moyen', zoom: 1.1 }, { attend: .4 }, { dit: 'h4', a: 'vin', pause: .3 }, { dit: 'v4', a: 'huile', pause: .2 }, { humeur: ['huile', 'vin'], est: 'joie' }, { attend: .8 }, { plan: ['noe', 'lina'], type: 'taille', angle: 8 }, { dit: 'o5', a: 'lina', geste: 'Rire', pause: .4 },
      ] },
    { // 6. Le lendemain, à midi
      ...salle, persos: { ...table(), huile: fr('huile', [-1.6, .05, T], joie), vin: fr('vinaigre', [1.6, .05, T], joie), bocal: objet('bocal_s05e06', [0, .02, T], { ouvert: true }) },
      script: [
        { fx: 'poussiere' }, ...[['huile', -.4, -.95], ['vin', .4, .95]].flatMap(([i, x, m]) => [{ va: i, a: [m, .05, T], d: 1.1 }, { va: i, a: [x, .05, T], d: 1.1, retard: 1.1 }]), { plan: [[-.45, .05, .7], [.45, .05, .7]], type: 'taille', zoom: .8, avance: .1 }, { attend: 2 }, { regarde: 'huile', vers: 'vin' }, { regarde: 'vin', vers: 'huile' }, { dit: 'n5', a: false, pause: .5 }, { fx: 'halo', sur: 'bocal', y: .4, R: 1.6 }, { dit: 's1', a: false, echo: true, pause: .4 }, { titre: 'À dimanche !', petit: 'Épisode 7 : le sucre fantôme', d: 3.2 }, { attend: 3.1 },
      ] },
  ],
}
