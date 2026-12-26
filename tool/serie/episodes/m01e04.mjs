// Miamonde, saison 1, épisode 4 : Les fraises qui n'attendaient pas (chaque fruit a sa saison ; brochettes de litchis et de fraises).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const hiver = { decor: decor('foret-hiver', .6) }, printemps = { decor: decor('jardin-fleurs', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "Les fraises qui n'attendaient pas", voix: REPLIQUES + '/m01e04', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Fraisie: 'fra', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...hiver, fondu: .6, debut: .6, persos: { fra: prof('fraise', [.62, -.1]), pla: ob('fraisier84', [0, .55], .26, { est: 'dort' }), noe: eleve('noe', [-2.2, .1]) }, // 1. Janvier
      script: [
        { fx: 'neige' }, { titre: "Les fraises qui n'attendaient pas", petit: 'Miamonde · Saison 1 · Épisode 4', d: 3.6 }, { geste: 'fra', nom: 'Somnole', d: 30 }, { regarde: 'fra', vers: 0 }, { plan: [[-1.1, 0, 1.6], [1.1, 0, 1.6]], type: 'large', avance: .15 }, { attend: 3.2 }, { va: 'noe', a: [-.62, .1], d: 2.4 }, { dit: 'n1', a: false, pause: .2 }, { regarde: 'noe', vers: 'fra' }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Hourra', pause: .3 },
      ] },
    { ...hiver, persos: { fra: prof('fraise', [.55, 0]), noe: eleve('noe', [-.6, 0]), lam: ob('lampe_s03e12', [0, .35], .5), ech: ob('echarpe_s05e11', [.55, .1, .43], .1) }, // 2. Tout essayer
      script: [
        { fx: 'neige' }, { taille: 'lam', a: 0, d: .01 }, { taille: 'ech', a: 0, d: .01 }, { regarde: 'fra', vers: 0 }, { geste: 'fra', nom: 'Baille', d: 2.6 }, { plan: ['fra'], type: 'taille' }, { dit: 'r1', a: false, pause: .4 }, { geste: 'fra', nom: 'Somnole', d: 30 }, { regarde: 'noe', vers: 'fra' }, { plan: [[-.9, 0, 1.5], [.9, 0, 1.5]], type: 'moyen', avance: .1 }, { taille: 'lam', a: 1, d: .4, retard: .4 }, { son: son('tampon'), v: .4, retard: .4 }, { geste: 'noe', nom: 'Chante', d: 1.6, retard: 1.7 }, { mot: 'La la la !', sur: 'noe', d: 1.5, retard: 1.8 }, { taille: 'ech', a: 1, d: .4, retard: 3.5 }, { son: son('tampon'), v: .4, retard: 3.5 }, { geste: 'fra', nom: 'Baille', d: 2.4, retard: 5 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...hiver, persos: { noe: eleve('noe', [-.45, .05]), fra: prof('fraise', [-1.25, -.7]), fad: nuage([2.6, .1, 1.3]), gri: ob('fraise84', [2.6, .55, .55], .3, { grise: true, borne: 40 }) }, // 3. Les fraises grises
      script: [
        { fx: 'neige' }, { geste: 'fra', nom: 'Somnole', d: 60 }, { va: 'fad', a: [.62, -.3, 1.0], d: 1.8 }, { son: son('vent', 'effets'), v: .35 }, { regarde: 'noe', vers: 'fad' }, { humeur: 'noe', est: 'surpris' }, { plan: [[-.9, 0, 1.6], [.9, 0, 1.6]], type: 'moyen', avance: .1 }, { attend: 1.7 }, { regarde: 'fad', vers: 0 }, { plan: ['fad'], type: 'taille' }, { dit: 'f1', a: false, pause: .2 }, { gris: .8, d: 1.4 }, { va: 'gri', a: [-.1, .42, .55], d: 1.3 }, { plan: [[-.9, 0, 1.5], [.9, 0, 1.5]], type: 'moyen' }, { attend: 1.4 }, { regarde: 'noe', vers: 'gri' }, { attend: .7 }, { taille: 'gri', a: 0, d: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { humeur: 'noe', est: 'triste' }, { attend: .5 }, { dit: 'o2', a: false, pause: .4 }, { va: 'fad', a: [2.9, -.3, 1.6], d: 2 },
      ] },
    { ...hiver, gris0: .5, persos: { fra: prof('fraise', [.7, -.1]), noe: eleve('noe', [-.6, -.1]), tab: ob('table12', [.05, .5], .5), cle: ob('orange81', [.05, .52, .485], .24) }, // 4. En attendant
      script: [
        { fx: 'neige' }, { gris: 0, d: 2.5 }, { regarde: 'noe', vers: 'fra' }, { regarde: 'fra', vers: 'noe' }, { plan: ['noe'], type: 'taille' }, { dit: 'o3', a: 'fra', geste: 'Reflechir', pause: .3 }, { plan: ['fra'], type: 'taille' }, { regarde: 'fra', vers: 0 }, { dit: 'r3', a: false, geste: 'S_Parle1', pause: .3 }, { plan: [[-.9, 0, 1.5], [.95, 0, 1.5]], type: 'moyen', avance: .1 }, { regarde: 'noe', vers: 'cle' }, { dit: 's4', a: false, pause: .3 }, { regarde: 'noe', vers: 0 }, { geste: 'noe', nom: 'Attend_Pied', d: 5 }, { plan: ['noe'], type: 'taille' }, { dit: 'n6', a: false, pause: .6 },
      ] },
    { ...printemps, fondu: .8, persos: { pla: ob('fraisier84', [0, .3], .42, { est: 'dort' }), fra: prof('fraise', [1.0, -.15]), noe: eleve('noe', [-1.0, -.15]), ab: ob('abeille', [-1.6, .5, 1.15], .16, { borne: 40 }) }, // 5. Le printemps
      script: [
        { son: son('abeille', 'effets'), v: .2 }, { regarde: ['noe', 'fra'], vers: 'pla' }, { plan: [[-1, 0, 1.3], [1, 0, 1.3]], type: 'moyen', avance: .15 }, { humeur: 'pla', est: 'mur', retard: .9 }, { va: 'ab', a: [.15, .75, .75], d: 3 }, { son: son('etoile-3'), v: .45, retard: 3 }, { attend: 4.2 }, { humeur: ['noe', 'fra'], est: 'joie' }, { fx: 'poussiere', sur: 'pla', R: 1.2, h: 1, n: 60, d: 5 }, { plan: ['fra'], type: 'taille' }, { regarde: 'fra', vers: 0 }, { dit: 'r2', a: false, geste: 'S_etire', pause: .3 }, { plan: [[-.95, 0, 1.3], [.95, 0, 1.3]], type: 'moyen', avance: .1 }, { regarde: ['noe', 'fra'], vers: 0 }, { dit: 's1', a: false, pause: .2 }, { regarde: ['noe', 'fra'], vers: 'pla' }, { geste: 'fra', nom: 'Montre_Bas', d: 2 }, { attend: .5 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o6', a: false, geste: 'Hourra', pause: .5 },
      ] },
    { ...cuisine, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25]), tab: ob('table12', [0, .45], .55), bro: ob('brochettes84', [-.22, .45, .535], .36), fru: ob('fraise84', [.24, .5, .535], .17, { n: 3 }) }, // 6. La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Litchis', 'Fraises', 'Menthe', 'Citron'] }, ...[.3, 1.1, 2.4, 3.6].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .5 }, { finPanneau: true }, { plan: ['pot', 'noe'], type: 'taille' }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'Non_Doigt', pause: .2 }, { humeur: 'noe', est: 'joie' }, { attend: .8 },
      ] },
    { ...printemps, gris0: .6, persos: { fra: prof('fraise', [-.8, -.2]), noe: eleve('noe', [.35, -.2]), tab: ob('table12', [.35, .45], .55), bro: ob('brochettes84', [.35, .47, .535], .36) }, // 7. La bouchée
      script: [
        { regarde: 'noe', vers: 'bro' }, { regarde: 'fra', vers: 'noe' }, { plan: [[-.9, 0, 1.4], [.8, 0, 1.4]], type: 'moyen', avance: .1 }, { attend: 1.2 }, { plan: ['noe'], type: 'taille' }, { va: 'bro', a: [.35, .04, .52], d: .7 }, { attend: 1 }, { taille: 'bro', a: 0, d: .2 }, { regarde: 'noe', vers: 0 }, { gris: 0, d: 1.8 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'noe', d: 2, R: .8 }, { fx: 'poussiere', sur: 'noe', R: 2, h: 1.4, n: 90 }, { humeur: ['noe', 'fra'], est: 'joie' }, { attend: .6 }, { dit: 'o4', a: false, geste: 'S_Parle2', pause: .3 }, { plan: ['fra', 'noe'], type: 'taille' }, { regarde: 'noe', vers: 'fra' }, { fx: 'halo', sur: 'fra', y: .7, R: 2.4, d: 5 }, { geste: 'fra', nom: 'Saut_De_Joie', d: 2.4 }, { attend: 2.2 },
      ] },
    { ...printemps, ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.45, .35], joie), fra: prof('fraise', [.45, .35], joie), fad: nuage([1.0, -1.5, 1.75], .55) }, // 8. La Grande Table
      script: [
        { plan: [[-1.2, 0, 1.8], [1.2, 0, 1.8]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'fra' }, { regarde: 'fra', vers: 'noe' }, { dit: 'n7', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o5', a: false, geste: 'Hourra', pause: .4 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'triste' }, { dit: 'n8', a: false, pause: .3 }, { dit: 'f2', a: false, pause: .3 }, { plan: [[-1.1, 0, 1.7], [1.1, 0, 1.7]], type: 'moyen' }, { regarde: ['noe', 'fra'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: 'fra', nom: 'Saluer', d: 3 }, { titre: 'À table !', petit: 'Ta mission : les brochettes de fraises, avec un adulte', d: 4 }, { attend: 3.8 },
      ] },
  ],
}
