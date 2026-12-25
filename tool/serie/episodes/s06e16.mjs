// Saison 6, épisode 16 : Le pont de cordes (leçon 247 : coopérer pour réussir).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mont = { decor: decor('montagne', .6) }, Q = .475, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), poulpe = (p, o = {}) => objet('poulpe_s06', p, { tetu: false, borne: 60, ...o }), pont = (h = 'mou') => ({ pont: objet('pont_s06', [0, 0], { humeur: h }), eau: objet('fleuve_s06', [0, 2.2], { l: 2.1, p: 12.5 }) })
const large = [[-1.45, .1, 1.5], [1.45, .1, 1.5], [0, .3, .1]]
export default {
  titre: 'Le pont de cordes', voix: REPLIQUES + '/s06e16', musique: musique('course'), volume: .26,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Baptiste: 'baptiste', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Le pont décroché
      ...mont, fondu: .6, debut: .8, persos: { ...pont(), lina: eleve('lina', [-1.65, .1, Q]), noe: eleve('noe', [-1.2, .25, Q]) },
      script: [
        { titre: 'Le pont de cordes', petit: 'L\'école de Riko · Saison 6, épisode 16', d: 4 }, { son: effet('vent'), v: .2 }, { plan: large, type: 'large', zoom: 1, avance: .12 }, { attend: 3.8 }, { regarde: ['lina', 'noe'], vers: 'pont' }, { plan: ['pont'], type: 'large', zoom: .62 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Fort', pause: .3 },
      ] },
    { // 2. Chacun essaie tout seul
      ...mont, persos: { ...pont(), noe: eleve('noe', [-1.15, .25, Q], { borne: 90, ry: 80 }), lina: eleve('lina', [1.75, .1, Q], { borne: 90 }) },
      script: [
        { plan: [[-1.4, .2, 1.4], [.5, .1, .4]], type: 'large', zoom: 1 }, { geste: 'noe', nom: 'S_Tend' }, { attend: .5 }, { son: son('construit'), v: .4 }, { humeur: 'pont', est: 'secoue' }, { dit: 'n2', a: false, pause: 0 }, { son: local('pouet'), v: .5 }, { va: 'noe', a: [-1.75, .3, Q], d: .5 }, { humeur: 'noe', est: 'surpris' }, { attend: 1 }, { regarde: 'lina', vers: 'noe' }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'SuperHeros', pause: .1 }, { va: 'lina', a: [1.15, .25, Q], d: .6 }, { plan: large, type: 'large', zoom: .98 }, { attend: .6 }, { geste: 'lina', nom: 'S_Tend' }, { son: son('construit'), v: .5 }, { humeur: 'pont', est: 'gauche' }, { dit: 'n3', a: false, pause: .5 }, { humeur: 'lina', est: 'surpris' }, { attend: .4 },
      ] },
    { // 3. Huit bras
      ...mont, persos: { ...pont(), poulpe: poulpe([2.9, .2, Q]), lina: eleve('lina', [-1.65, .1, Q], { borne: 80, ry: 60 }), noe: eleve('noe', [-1.2, .25, Q], { borne: 80, ry: 60 }) },
      script: [
        { va: 'poulpe', a: [1.25, .2, Q], d: 1.8 }, { plan: large, type: 'large', zoom: .98 }, { attend: 1.8 }, { mot: 'Huit bras !', sur: 'poulpe', d: 1.6, fond: '#ffd7e4' }, { regarde: 'poulpe', vers: 0 }, { attend: 1.4 }, { regarde: 'poulpe', vers: 'pont' }, { dit: 'n4', a: false, pause: 0, retard: 0 }, { son: local('pouet'), v: .5 }, { humeur: 'pont', est: 'noue' }, { fx: 'poussiere', sur: 'pont' }, { attend: 1.1 }, { plan: ['pont'], type: 'large', zoom: .55, avance: .1 }, { dit: 'n5', a: false, pause: .6 },
      ] },
    { // 4. On se parle
      ...mont, persos: { ...pont('noue'), baptiste: prof('castor', [2.9, .1, Q]), tempete: tempete([1.75, -.1, Q]), lina: eleve('lina', [-1.65, .1, Q], { borne: 80, ry: 60 }), noe: eleve('noe', [-1.2, .25, Q], { borne: 80, ry: 60 }) },
      script: [
        { va: 'baptiste', a: [1.2, .25, Q], d: 1.6 }, { plan: large, type: 'large', zoom: 1 }, { attend: 1.6 }, { regarde: ['lina', 'noe', 'tempete'], vers: 'baptiste' }, { regarde: 'baptiste', vers: 0 }, { humeur: 'pont', est: 'mou' }, { plan: ['baptiste', 'tempete'], type: 'taille' }, { dit: 'k1', a: false, geste: 'Expliquer', pause: .3 }, { regarde: 'tempete', vers: 'lina' }, { humeur: 'tempete', est: 'triste' }, { dit: 't1', a: false, pause: .2 }, { plan: ['lina'], type: 'taille' }, { regarde: 'lina', vers: 'tempete' }, { dit: 'l2', a: false, geste: 'Coeur', pause: .2 }, { humeur: 'tempete', est: 'content' }, { plan: large, type: 'large', zoom: .98 }, { dit: 'n6', a: false, pause: .2 },
      ] },
    { // 5. Un, deux, trois
      ...mont, persos: { ...pont(), baptiste: prof('castor', [1.15, .3, Q], { borne: 90, ry: -70 }), tempete: tempete([1.7, -.05, Q], { borne: 80, ry: -60 }), lina: eleve('lina', [-1.65, .1, Q], { borne: 80, ry: 70 }), noe: eleve('noe', [-1.15, .3, Q], { borne: 80, ry: 70 }) },
      script: [
        { plan: large, type: 'large', zoom: 1, avance: .12 }, { attend: .4 }, { dit: 'k2', a: false, geste: 'LeverLesBras', pause: 0 }, { geste: 'lina', nom: 'S_Tend' }, { geste: 'noe', nom: 'S_Tend' }, { son: son('construit'), v: .6 }, { humeur: 'pont', est: 'tendu' }, { va: 'noe', a: [-1.35, .3, Q], d: .6 }, { va: 'baptiste', a: [1.35, .3, Q], d: .6 }, { son: son('etoile-3'), v: .5, retard: .6 }, { fx: 'lucioles' }, { attend: 1.1 }, { plan: ['pont'], type: 'large', zoom: .62 }, { dit: 'n7', a: false, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { humeur: 'tempete', est: 'joie' }, { plan: large, type: 'large', zoom: 1 }, { geste: 'lina', nom: 'Hourra' }, { geste: 'noe', nom: 'Hourra' }, { geste: 'baptiste', nom: 'Applaudir' }, { son: effet('applaudissements'), v: .2 }, { attend: 1.4 },
      ] },
    { // 6. On traverse
      ...mont, ton: 'soir', persos: { ...pont('tendu'), lina: eleve('lina', [-1.3, 0, Q], joie), noe: eleve('noe', [-1.8, 0, Q], joie), baptiste: prof('castor', [1.75, .1, Q]), tempete: tempete([1.25, -.35, Q], { humeur: 'content' }) },
      script: [
        { plan: large, type: 'large', zoom: 1 }, { va: 'lina', a: [.35, 0, .44], d: 3.4 }, { va: 'noe', a: [-.35, 0, .44], d: 3.4 }, { dit: 'n8', a: false, pause: .2 }, { attend: .4 }, { regarde: ['lina', 'noe'], vers: 0 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Danse_Twist', pause: .4 }, { plan: large, type: 'large', zoom: 1.02 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 17 : le débat des mouettes', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
