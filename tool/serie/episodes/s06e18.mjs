// Saison 6, épisode 18 : L'urne en coquille (leçon 249 : le vote).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, Q = .225, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), quai = { quai: objet('quai_s06', [0, 0], { n: 24 }) }, urne = (p, h = 'pleine') => objet('urne_s06', p, { humeur: h })
const mouettes = (g, r) => ({ gin: bete('mouette', .55, g, { tetu: false, borne: 60 }), ray: bete('mouette', .55, r, { tetu: false, borne: 60 }), fic: objet('fichu_s06', [0, 0], { sur: 'gin', haut: .985 }), cas: objet('casquette_s06', [0, 0], { sur: 'ray', haut: .95 }) })
const tous = [[-1.25, .1, 1.5], [1.25, .1, 1.5]]
export default {
  titre: 'L\'urne en coquille', voix: REPLIQUES + '/s06e18', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. La question
      ...mer, fondu: .6, debut: .8, persos: { ...quai, choix: objet('choix_s06', [0, -.35, Q]), lina: eleve('lina', [-1.05, .25, Q]), noe: eleve('noe', [1.05, .25, Q]) },
      script: [
        { titre: 'L\'urne en coquille', petit: 'L\'école de Riko · Saison 6, épisode 18', d: 4 }, { son: local('eau'), v: .15 }, { plan: tous, type: 'large', zoom: 1.12, avance: .15 }, { attend: 3.8 }, { regarde: ['lina', 'noe'], vers: 'choix' }, { plan: ['choix'], type: 'large', zoom: .9 }, { dit: 'n1', a: false, pause: .3 },
      ] },
    { // 2. Chacun choisit en secret
      ...mer, persos: { ...quai, urne: urne([0, -.1, Q], 'vide'), ...mouettes([-.95, .25, Q], [-1.4, .15, Q]), crabe: bete('crabe', .4, [1.35, .3, Q]), noe: eleve('noe', [2.6, .2, Q]) },
      script: [
        { plan: tous, type: 'large', zoom: .98, avance: .1 }, { humeur: 'urne', est: 'remplit' }, { son: son('papier'), v: .5 }, { regarde: ['gin', 'ray', 'crabe'], vers: 'urne' }, { dit: 'n2', a: false, pause: .2 }, { va: 'noe', a: [.72, .22, Q], d: 1.5 }, { attend: 1.5 }, { regarde: 'noe', vers: 0 }, { plan: ['urne', 'noe'], type: 'large', zoom: .72 }, { son: son('papier'), v: .6 }, { dit: 'o1', a: false, geste: 'Expliquer', pause: .5 },
      ] },
    { // 3. Dame Tempête compte à sa façon
      ...mer, persos: { ...quai, urne: urne([-.45, -.1, Q]), tempete: tempete([.45, .1, Q]), ...mouettes([-1.2, .25, Q], [1.35, .25, Q]) },
      script: [
        { regarde: 'tempete', vers: 'urne' }, { plan: ['urne', 'tempete'], type: 'large', zoom: .95 }, { humeur: 'tempete', est: 'joie' }, { attend: .3 }, { dit: 't1', a: false, pause: .2 }, { regarde: 'gin', vers: 'ray' }, { regarde: 'ray', vers: 'gin' }, { plan: tous, type: 'large', zoom: .98 }, { son: local('question'), v: .45 }, { dit: 'n3', a: false, pause: .5 },
      ] },
    { // 4. Devant tout le monde
      ...mer, persos: { ...quai, tableau: objet('scrutin_s06', [.3, -.3, Q]), urne: urne([-.85, -.2, Q]), lina: eleve('lina', [-.38, .32, Q]), tempete: tempete([1.32, .1, Q]) },
      script: [
        { plan: [[-1, .1, 1.5], [-.1, .1, 1.5]], type: 'large', zoom: .74 }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .1 }, { regarde: ['lina', 'tempete'], vers: 'tableau' }, { plan: ['tableau'], type: 'large', zoom: .92, avance: .06 }, { humeur: 'tableau', est: 'compte' }, { son: son('carte'), v: .4 }, { dit: 'n4', a: false, pause: 0 }, { attend: 1.2 }, { son: son('carte'), v: .4 }, { dit: 'n5', a: false, pause: .3 }, { son: effet('compte-a-rebours'), v: .15 }, { attend: 1.1 }, { humeur: 'tableau', est: 'dernier' }, { son: son('etoile-3'), v: .5 }, { attend: .7 }, { dit: 'n6', a: false, pause: .2 },
      ] },
    { // 5. Mon kiosque a perdu
      ...mer, persos: { ...quai, tempete: tempete([.5, .1, Q], { humeur: 'triste' }), lina: eleve('lina', [-1.5, .25, Q]) },
      script: [
        { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 0 }, { attend: .4 }, { dit: 't2', a: false, pause: .3 }, { va: 'lina', a: [-.5, .25, Q], d: 1.1 }, { plan: [[-.8, .1, 1.45], [.8, .1, 1.45]], type: 'large', zoom: .9 }, { attend: 1.1 }, { regarde: 'lina', vers: 'tempete' }, { regarde: 'tempete', vers: 'lina' }, { dit: 'l2', a: false, geste: 'Coeur', pause: .3 }, { humeur: 'tempete', est: 'content' }, { attend: .5 },
      ] },
    { // 6. Un toboggan à eau
      ...mer, persos: { ...quai, tob: objet('toboggan_s06', [-.05, -.2, Q]), lina: eleve('lina', [-1.35, .3, Q], joie), noe: eleve('noe', [1.5, .3, Q], joie), tempete: tempete([-.72, -.2, Q + 1], { humeur: 'content' }), crabe: bete('crabe', .36, [-.45, .42, Q]) },
      script: [
        { plan: [[-1.2, .1, 2.3], [1.2, .1, 2.3]], type: 'large', zoom: 1.1, avance: .1 }, { son: son('construit'), v: .5 }, { regarde: ['lina', 'noe', 'crabe'], vers: 'tempete' }, { dit: 'n7', a: false, pause: .2 }, { plan: [[-1.1, .1, 2.3], [.7, .1, 2.3]], type: 'large', zoom: 1 }, { regarde: 'tempete', vers: 0 }, { dit: 't3', a: false, pause: -1.3 }, { humeur: 'tempete', est: 'joie' }, { va: 'tempete', a: [-.05, -.12, Q + .45], d: .45 }, { attend: .45 }, { va: 'tempete', a: [.62, -.05, Q], d: .5 }, { humeur: 'tob', est: 'eau' }, { son: local('eau'), v: .5 }, { attend: .6 }, { plan: [[-1.2, .1, 2.3], [1.2, .1, 2.3]], type: 'large', zoom: 1.08 }, { geste: 'lina', nom: 'Hourra' }, { geste: 'noe', nom: 'Hourra' }, { attend: 1.3 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 19 : la phrase qui fait de l\'ombre', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
