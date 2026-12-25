// Saison 6, épisode 27 : Le dé du destin (leçon 161 : le hasard ; impossible, possible, certain).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, fete = { decor: decor('scene-fete', .6) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), de = (humeur, p = [0, 0], o = {}) => objet('de161_s06', p, { humeur, ...o })
const ray = p => ({ ray: bete('mouette', .78, p, { tetu: false, borne: 62 }), cas: objet('casquette_s06', [0, 0], { sur: 'ray', haut: .95 }) }), crabe = p => bete('crabe', .45, p, { tetu: false, borne: 62 })
const tous = [[-1.2, .1, 1.35], [1.2, .1, 1.35]], lance = n => [{ humeur: 'de', est: 'l' + n }, { son: son('carte'), v: .35 }, { attend: .75 }, { son: son('tampon'), v: .4 }, { attend: .35 }]
export default {
  titre: 'Le dé du destin', voix: REPLIQUES + '/s06e27', musique: musique('course'), volume: .22,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Raymond: 'ray', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Je vais faire six
      ...fete, fondu: .6, debut: .8, persos: { de: de('1'), ...ray([-2.4, .1]), crabe: crabe([1.05, .25]) },
      script: [
        { titre: 'Le dé du destin', petit: 'L\'école de Riko · Saison 6, épisode 27', d: 4 }, { plan: tous, type: 'large', zoom: 1.02, avance: .12 }, { attend: 3.8 }, { regarde: 'crabe', vers: 'de' }, { dit: 'n1', a: false, pause: .2 }, { va: 'ray', a: [-1, .15], d: .9 }, { attend: .9 }, { plan: ['ray'], type: 'taille' }, { regarde: 'ray', vers: 0 }, { dit: 'r1', a: false, pause: .3 },
      ] },
    { // 2. Deux, trois, un
      ...fete, persos: { de: de('6'), ...ray([-1, .15]), crabe: crabe([1.05, .25]) },
      script: [
        { plan: [[-1, .1, 1.3], [1, .1, 1.3]], type: 'large', zoom: .92 }, { regarde: ['ray', 'crabe'], vers: 'de' }, ...lance(2), { geste: 'ray', nom: 'Surprise' }, ...lance(3), ...lance(1), { dit: 'n2', a: false, pause: .2 }, { geste: 'crabe', nom: 'Rire' }, { son: local('triste'), v: .4 }, { attend: .5 }, { regarde: 'ray', vers: 0 }, { dit: 'r2', a: false, pause: .4 },
      ] },
    { // 3. Six partout
      ...fete, persos: { de: de('6', [0, 0], { triche: true }), ...ray([-1, .15]), noe: eleve('noe', [2.5, .25]) },
      script: [
        { plan: [[-1, .1, 1.35], [1, .1, 1.35]], type: 'large', zoom: .94 }, { regarde: 'ray', vers: 'de' }, ...lance(6), { geste: 'ray', nom: 'Crie_Hourra' }, { va: 'noe', a: [.92, .25], d: 1.1 }, { attend: 1.1 }, { regarde: 'noe', vers: 'de' }, { plan: ['de', 'noe'], type: 'large', zoom: .8 }, { son: local('question'), v: .4 }, { attend: .4 }, { dit: 'o1', a: false, geste: 'Expliquer', pause: .4 },
      ] },
    { // 4. Une chance sur six
      ...fete, persos: { ch: objet('chances161_s06', [0, -.35]), lina: eleve('lina', [-1.18, .35]), noe: eleve('noe', [1.18, .35]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'ch' }, { plan: [[-1.18, .1, 1.6], [1.18, .1, 1.6]], type: 'large', zoom: 1, avance: .08 }, { attend: .4 }, { humeur: 'ch', est: 'six', retard: .8 }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .2 }, { humeur: 'ch', est: 'mots' }, { son: son('papier'), v: .4 }, { dit: 'n3', a: false, pause: .2 }, { regarde: 'noe', vers: 0 }, { dit: 'o2', a: false, geste: 'Rire', pause: .4 },
      ] },
    { // 5. Peur de perdre
      ...fete, persos: { ...ray([-.6, .25]), tempete: tempete([.6, 0]) },
      script: [
        { plan: ['ray'], type: 'taille' }, { regarde: 'ray', vers: 0 }, { attend: .3 }, { geste: 'ray', nom: 'Triste' }, { dit: 'r3', a: false, pause: .2 }, { plan: [[-.9, .1, 1.4], [.9, .1, 1.4]], type: 'large', zoom: .88 }, { regarde: 'ray', vers: 'tempete' }, { regarde: 'tempete', vers: 'ray' }, { dit: 't1', a: false, pause: .2 }, { geste: 'ray', nom: 'Rire' }, { humeur: 'tempete', est: 'joie' }, { attend: 1 },
      ] },
    { // 6. Deux !
      ...fete, persos: { de: de('5', [0, .1]), ...ray([-1.32, .3]), crabe: crabe([.85, .4]), tempete: tempete([1.3, -.6], { humeur: 'content' }), lina: eleve('lina', [-1, -1], joie), noe: eleve('noe', [-.42, -1.1], joie) },
      script: [
        { plan: tous, type: 'large', zoom: 1.04 }, { regarde: ['ray', 'crabe', 'tempete', 'lina', 'noe'], vers: 'de' }, { son: effet('compte-a-rebours'), v: .12 }, { attend: .6 }, ...lance(2), { attend: .3 }, { geste: 'crabe', nom: 'Rire' }, { geste: 'lina', nom: 'Rire' }, { geste: 'noe', nom: 'Rire' }, { humeur: 'tempete', est: 'joie' }, { dit: 'n4', a: false, pause: -.8 }, { regarde: 'ray', vers: 0 }, { geste: 'ray', nom: 'Rire' }, { son: effet('applaudissements'), v: .22 }, { attend: 1.4 }, { fx: 'halo', sur: 'de', d: 2.5 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 28 : le palais plié en deux', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
