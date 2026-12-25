// Saison 6, épisode 25 : La virgule voyageuse (leçon 159 : les nombres décimaux, la place de la virgule).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, marche = { decor: decor('marche', .56) }, mer = { decor: decor('mer', .62) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), virgule = (p, o = {}) => objet('virgule159_s06', p, { tetu: false, borne: 60, ...o }), prix = (humeur, p = [0, -.3], o = {}) => objet('prix159_s06', p, { humeur, ...o })
const gin = p => ({ gin: bete('mouette', .62, p, { tetu: false, borne: 60 }), fic: objet('fichu_s06', [0, 0], { sur: 'gin', haut: .985 }) }), ray = p => ({ ray: bete('mouette', .62, p, { tetu: false, borne: 60 }), cas: objet('casquette_s06', [0, 0], { sur: 'ray', haut: .95 }) })
const pains = { ton: objet('tonneau159_s06', [1.42, .3]) }
const tous = [[-1.25, .1, 1.4], [1.25, .1, 1.4]]
export default {
  titre: 'La virgule voyageuse', voix: REPLIQUES + '/s06e25', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', Ginette: 'gin', Raymond: 'ray', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Personne ne la salue
      ...marche, fondu: .6, debut: .8, persos: { prix: prix('2,50'), ...gin([1, .12]), ...pains, vir: virgule([-1.1, .3]) },
      script: [
        { taille: 'vir', a: 0, d: .01 }, { titre: 'La virgule voyageuse', petit: 'L\'école de Riko · Saison 6, épisode 25', d: 4 }, { plan: tous, type: 'large', zoom: 1.02, avance: .12 }, { attend: 3.8 }, { regarde: 'gin', vers: 0 }, { dit: 'g1', a: false, pause: .3 }, { plan: ['prix'], type: 'large', zoom: .74 }, { dit: 'n1', a: false, pause: .3 },
      ] },
    { // 2. La virgule s'en va
      ...marche, persos: { prix: prix('2,50'), vir: virgule([-.12, .1, .5], { valise: true, humeur: 'triste' }), ...gin([1, .12]), ...pains },
      script: [
        { taille: 'vir', a: 0, d: .01 }, { plan: [[-1.1, .1, 1.35], [.6, .1, 1.35]], type: 'large', zoom: .9 }, { attend: .4 }, { humeur: 'prix', est: '2 50' }, { taille: 'vir', a: 1, d: .3 }, { son: local('pouet'), v: .3 }, { attend: .4 }, { va: 'vir', a: [-.6, .5], d: .5 }, { attend: .6 }, { regarde: 'vir', vers: 0 }, { attend: .5 }, { va: 'vir', a: [-2.6, .5], d: 2.6 }, { dit: 'n2', a: false, pause: .1 }, { humeur: 'prix', est: '250' }, { son: son('tampon'), v: .5 }, { attend: .9 },
      ] },
    { // 3. Il est en or, ton thon ?
      ...marche, persos: { prix: prix('250'), ...gin([1, .12]), ...pains, ...ray([-2.2, .3]), crabe: bete('crabe', .42, [-1.35, -.1]) },
      script: [
        { plan: tous, type: 'large', zoom: 1 }, { va: 'ray', a: [-.85, .4], d: 1 }, { attend: 1 }, { regarde: 'ray', vers: 'prix' }, { geste: 'ray', nom: 'Surprise' }, { attend: .4 }, { regarde: 'ray', vers: 'gin' }, { regarde: 'gin', vers: 'ray' }, { dit: 'r1', a: false, pause: .2 }, { va: 'crabe', a: [-2.7, .1], d: 1.2 }, { son: local('triste'), v: .4 }, { regarde: 'gin', vers: 'prix' }, { attend: .4 }, { geste: 'gin', nom: 'Peur' }, { attend: 1 },
      ] },
    { // 4. J'attendais qu'on me cherche
      ...mer, persos: { vir: virgule([-.45, .4], { humeur: 'triste', valise: true }), tempete: tempete([.55, 0], { humeur: 'triste' }), lina: eleve('lina', [-2.6, .3]) },
      script: [
        { plan: [[-.8, .1, 1.4], [.8, .1, 1.4]], type: 'large', zoom: .88 }, { son: local('eau'), v: .18 }, { regarde: 'tempete', vers: 'vir' }, { regarde: 'vir', vers: 'tempete' }, { attend: .5 }, { dit: 't1', a: false, pause: .4 }, { va: 'lina', a: [-1.15, .3], d: 1.1 }, { plan: [[-1.35, .1, 1.4], [.8, .1, 1.4]], type: 'large', zoom: .98 }, { attend: 1.1 }, { regarde: ['vir', 'tempete'], vers: 'lina' }, { regarde: 'lina', vers: 'vir' }, { dit: 'l1', a: false, geste: 'Coeur', pause: .1 }, { humeur: 'vir', est: 'joie' }, { humeur: 'tempete', est: 'content' }, { son: local('merci'), v: .4 }, { attend: .9 },
      ] },
    { // 5. Chacun sa place
      ...marche, persos: { prix: prix('2 50', [0, -.3], { h: 1.05 }), vir: virgule([-1.6, .45]), lina: eleve('lina', [-1.3, .1], joie), tempete: tempete([1.3, -.1], { humeur: 'content' }) },
      script: [
        { plan: [[-1.2, .1, 1.6], [1.25, .1, 1.6]], type: 'large', zoom: 1.02 }, { regarde: ['lina', 'tempete'], vers: 'vir' }, { va: 'vir', a: [-.13, .25], d: .9 }, { attend: .9 }, { va: 'vir', a: [-.13, .1, .55], d: .3 }, { attend: .25 }, { taille: 'vir', a: 0, d: .2 }, { attend: .2 }, { humeur: 'prix', est: '2,50' }, { son: son('etoile-2'), v: .5 }, { regarde: ['lina', 'tempete'], vers: 'prix' }, { attend: .4 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'prix', est: 'rangs' }, { plan: ['prix'], type: 'large', zoom: .82, avance: .05 }, { dit: 'n4', a: false, pause: .5 },
      ] },
    { // 6. N'y pense même pas
      ...marche, persos: { prix: prix('2,50'), ...gin([1, .12]), ...ray([-.95, .3]), ...pains, crabe: bete('crabe', .42, [-1.45, -.1], joie) },
      script: [
        { plan: tous, type: 'large', zoom: 1.02 }, { regarde: 'ray', vers: 'gin' }, { regarde: ['gin', 'crabe'], vers: 'ray' }, { dit: 'r2', a: false, pause: .1 }, { humeur: 'prix', est: '0,25' }, { son: local('pouet'), v: .3 }, { attend: .5 }, { regarde: 'gin', vers: 0 }, { dit: 'g2', a: false, pause: .1 }, { humeur: 'prix', est: '2,50' }, { son: son('tampon'), v: .45 }, { geste: 'ray', nom: 'Rire' }, { geste: 'crabe', nom: 'Rire' }, { attend: 1.1 }, { plan: ['prix'], type: 'large', zoom: .85, avance: .08 }, { fx: 'halo', sur: 'prix', d: 2.5 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 26 : la recette pour la baleine', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
