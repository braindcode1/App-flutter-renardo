// Saison 6, épisode 17 : Le débat des mouettes (leçon 248 : débattre et s'écouter).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, Q = .225, H = Q + .5, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), mou = (p, o = {}) => bete('mouette', .62, p, { tetu: false, borne: 62, ...o })
const G = [-.48, 0, H], R = [.48, 0, H], port = (h, o = {}) => ({ quai: objet('quai_s06', [0, 0], { n: 24 }), p1: objet('pieu_s06', [-.48, 0, Q]), p2: objet('pieu_s06', [.48, 0, Q]), fl: objet('fleches_s06', [0, -.42, Q], { humeur: h }), gin: mou(G, o), ray: mou(R, o), fic: objet('fichu_s06', [0, 0], { sur: 'gin', haut: .985 }), cas: objet('casquette_s06', [0, 0], { sur: 'ray', haut: .95 }) })
const coq = (p, o = {}) => objet('coquillage_s06', p, { r: .13, ...o }), duo = [[-.75, 0, 1.5], [.75, 0, 1.5]], gg = [[-.7, 0, 1.45], [-.26, 0, 1.45]], rr = [[.26, 0, 1.45], [.7, 0, 1.45]], tous = [[-1.25, .1, 1.5], [1.25, .1, 1.5]]
export default {
  titre: 'Le débat des mouettes', voix: REPLIQUES + '/s06e17', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', Ginette: 'gin', Raymond: 'ray', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Depuis 1998
      ...mer, fondu: .6, debut: .8, persos: port(),
      script: [
        { titre: 'Le débat des mouettes', petit: 'L\'école de Riko · Saison 6, épisode 17', d: 4 }, { son: local('eau'), v: .15 }, { plan: duo, type: 'large', zoom: 1.1, avance: .15 }, { attend: 3.8 }, { regarde: 'gin', vers: 'ray' }, { regarde: 'ray', vers: 'gin' }, { plan: duo, type: 'large', zoom: .85 }, { dit: 'n1', a: false, pause: .2 }, { dit: 'g1', a: 'ray', pause: -1.7 }, { dit: 'r1', a: 'gin', pause: 0 }, { mot: 'KRIII !', sur: 'gin', d: 1.5, fond: '#ffe08a' }, { mot: 'KROAA !', sur: 'ray', d: 1.5, fond: '#bfe6ff' }, { son: local('pouet'), v: .5 }, { attend: 1.5 },
      ] },
    { // 2. Gauche ou droite ?
      ...mer, persos: { ...port(), lina: eleve('lina', [-1.15, .3, Q], { humeur: 'triste' }), tempete: tempete([1.2, .05, Q], { humeur: 'triste' }) },
      script: [
        { regarde: 'gin', vers: 'ray' }, { regarde: 'ray', vers: 'gin' }, { plan: ['fl'], type: 'large', zoom: .9 }, { dit: 'n2', a: false, pause: .1 }, { plan: duo, type: 'large', zoom: .85 }, { mot: 'KRIII !', sur: 'gin', d: 1.2, fond: '#ffe08a' }, { mot: 'KROAA !', sur: 'ray', d: 1.2, fond: '#bfe6ff' }, { attend: 1.2 }, { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { dit: 't1', a: false, pause: .4 },
      ] },
    { // 3. Le coquillage
      ...mer, persos: { ...port(), lina: eleve('lina', [-1, .28, Q]), coq: coq([-.98, .6, Q + .34], { r: .15 }), c1: { ...coq([-.3, .3, H + .02]), taille: 0 } },
      script: [
        { regarde: ['gin', 'ray'], vers: 'lina' }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .2 }, { plan: [[-1.1, .1, 1.5], [.7, .1, 1.5]], type: 'large', zoom: .95 }, { geste: 'lina', nom: 'S_Tend' }, { attend: .5 }, { son: son('jeu-ouvre'), v: .4 }, { taille: 'coq', a: 0, d: .25 }, { taille: 'c1', a: 1, d: .25 }, { dit: 'n3', a: false, pause: .3 },
      ] },
    { // 4. Chacun son tour
      ...mer, persos: { ...port(), c1: coq([-.3, .3, H + .02]), c2: { ...coq([.3, .3, H + .02]), taille: 0 } },
      script: [
        { regarde: 'gin', vers: 0 }, { regarde: 'ray', vers: 'gin' }, { plan: gg, type: 'large', zoom: .62 }, { dit: 'g2', a: false, pause: .1 }, { plan: rr, type: 'large', zoom: .62 }, { taille: 'ray', a: 1.3, d: 2.4 }, { dit: 'n4', a: false, pause: .3 }, { plan: duo, type: 'large', zoom: .85 }, { son: son('etoile-1'), v: .4 }, { taille: 'c1', a: 0, d: .25 }, { taille: 'c2', a: 1, d: .25 }, { taille: 'ray', a: 1, d: .5 }, { attend: .5 }, { regarde: 'ray', vers: 0 }, { plan: rr, type: 'large', zoom: .62 }, { dit: 'r2', a: false, pause: .3 }, { regarde: 'ray', vers: 'gin' }, { regarde: 'gin', vers: 'ray' }, { plan: duo, type: 'large', zoom: .85, avance: .08 }, { attend: 1.1 }, { dit: 'n5', a: false, pause: .4 }, { dit: 'g3', a: 'ray', pause: .5 }, { dit: 'r3', a: 'gin', pause: .3 },
      ] },
    { // 5. Le droit de changer d'avis
      ...mer, persos: { ...port(), lina: eleve('lina', [-1.15, .3, Q], joie), tempete: tempete([1.2, .05, Q]), c: coq([1.2, .55, Q + .34], { r: .15 }) },
      script: [
        { regarde: ['gin', 'ray', 'lina'], vers: 'tempete' }, { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { dit: 't2', a: false, pause: .2 }, { humeur: 'tempete', est: 'joie' }, { son: son('construit'), v: .5 }, { humeur: 'fl', est: 'gauche' }, { plan: tous, type: 'large', zoom: 1.02 }, { geste: 'lina', nom: 'Hourra' }, { son: effet('applaudissements'), v: .2 }, { fx: 'lucioles' }, { dit: 'n7', a: false, pause: .4 },
      ] },
    { // 6. Un nouveau sujet
      ...mer, ton: 'soir', persos: { ...port('gauche'), c1: coq([-.3, .3, H + .02]), c2: { ...coq([.3, .3, H + .02]), taille: 0 } },
      script: [
        { regarde: 'gin', vers: 'ray' }, { regarde: 'ray', vers: 'gin' }, { plan: duo, type: 'large', zoom: 1, avance: .12 }, { dit: 'n6', a: false, pause: .2 }, { plan: duo, type: 'large', zoom: .82 }, { dit: 'g4', a: 'ray', pause: 0 }, { son: son('etoile-1'), v: .4 }, { taille: 'c1', a: 0, d: .25 }, { taille: 'c2', a: 1, d: .25 }, { attend: 1 }, { plan: duo, type: 'large', zoom: 1.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 18 : l\'urne en coquille', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
