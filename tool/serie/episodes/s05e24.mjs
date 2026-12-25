// Saison 5, épisode 24 : La pizza de la discorde (leçon 141 : un tout, deux moitiés, quatre quarts).
import { chose, decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const place = { decor: decor('village-champignons', .58) }, pizza = (p, o = {}) => objet('pizza_s05e24', p, { h: .82, tetu: true, borne: 40, ...o }), roulette = (p, o = {}) => objet('roulette_s05e24', p, { h: .92, tetu: false, borne: 45, ...o }), boudeur = (p, o = {}) => ({ ...chose('vilain-chataigne', .78, p), borne: 55, tetu: false, ...o }), dame = (p, o = {}) => objet('tempete_s05', p, { h: 1.3, humeur: 'content', borne: 50, tetu: false, ...o })
export default {
  titre: 'La pizza de la discorde', voix: REPLIQUES + '/s05e24', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', 'Le Boudeur': 'boudeur', Roulette: 'roulette', 'Dame Tempête': 'dame', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Une pizza très ronde
      ...place, fondu: .6, debut: .8, persos: { pizza: pizza([0, 0]), roulette: roulette([.82, .1]), noe: eleve('noe', [-2.8, .15]) },
      script: [
        { titre: 'La pizza de la discorde', petit: 'L\'école de Riko · Saison 5, épisode 24', d: 4 }, { plan: ['pizza'], type: 'taille', zoom: 1.2, avance: .12 }, { attend: 3.9 }, { dit: 'n1', a: false, pause: .3 }, { va: 'noe', a: [-.86, .1], d: 1.7 }, { plan: [[-.8, .1, 1.1], 'pizza', 'roulette'], type: 'taille', zoom: .95 }, { dit: 'n2', a: false, pause: .1 }, { dit: 'o1', a: 'pizza', geste: 'JaiFaim', pause: .2 }, { plan: ['roulette'], type: 'taille', zoom: .95 }, { regarde: 'roulette', vers: 0 }, { humeur: 'roulette', est: 'joie' }, { dit: 'r1', a: false, pause: .4 },
      ] },
    { // 2. Trois demandes
      ...place, persos: { pizza: pizza([0, 0]), boudeur: boudeur([-2.5, .2]), roulette: roulette([.82, .1]) },
      script: [
        { va: 'boudeur', a: [-.84, .15], d: 1.5 }, { plan: [[-.84, .15, .8], 'pizza', 'roulette'], type: 'taille', zoom: .95 }, { attend: 1.5 }, { regarde: 'boudeur', vers: 0 }, { plan: ['boudeur', 'pizza'], type: 'taille', zoom: 1 }, { dit: 'g1', a: false, pause: .2 }, { mot: '½', sur: 'pizza', d: 1.6, fond: '#ffe9a8' }, { attend: .6 }, { dit: 'g2', a: false, pause: .2 }, { humeur: 'roulette', est: 'surpris' }, { plan: ['roulette', 'pizza'], type: 'taille', zoom: .95 }, { mot: '½ + ¼ + ½ ?', sur: 'pizza', d: 3, fond: '#ffe9a8' }, { attend: .5 }, { humeur: 'roulette', est: 'severe' }, { dit: 'r2', a: 'boudeur', pause: .4 },
      ] },
    { // 3. Deux moitiés, et c'est tout
      ...place, persos: { pizza: pizza([0, 0]), boudeur: boudeur([-.84, .15]), roulette: roulette([.82, .1]), lina: eleve('lina', [2.9, .1]) },
      script: [
        { humeur: 'roulette', est: 'coupe' }, { va: 'roulette', a: [.28, .55], d: .8 }, { plan: ['pizza', 'roulette'], type: 'taille', zoom: 1.05 }, { humeur: 'pizza', est: 'moities', retard: 2.2 }, { son: son('carte'), v: .6, retard: 2.2 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'roulette', est: 'content' }, { va: 'roulette', a: [.82, .1], d: .8 }, { attend: .8 }, { regarde: 'boudeur', vers: 0 }, { plan: ['boudeur', 'pizza'], type: 'taille', zoom: 1 }, { dit: 'g3', a: false, pause: .2 }, { regarde: 'boudeur', vers: 'pizza' }, { dit: 'n4', a: false, pause: .3 }, { regarde: 'roulette', vers: 0 }, { plan: ['pizza', 'roulette'], type: 'taille', zoom: 1 }, { dit: 'r3', a: false, pause: .5 },
      ] },
    { // 4. Quatre quarts
      ...place, persos: { pizza: pizza([.05, 0], { etat: 'moities' }), roulette: roulette([.86, .1]), lina: eleve('lina', [-.8, .2]), noe: eleve('noe', [-1.4, -.1]) },
      script: [
        { plan: ['noe', 'lina', 'pizza', 'roulette'], type: 'taille', zoom: 1 }, { attend: .3 }, { dit: 'o2', a: 'pizza', geste: 'JeNeSaisPas', pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'l1', a: false, geste: 'Idee', pause: .2 }, { humeur: 'roulette', est: 'coupe' }, { va: 'roulette', a: [.36, .55], d: .8 }, { plan: ['pizza', 'roulette'], type: 'taille', zoom: 1.02 }, { humeur: 'pizza', est: 'quarts', retard: 1.8 }, { son: son('carte'), v: .6, retard: 1.8 }, { dit: 'r4', a: false, pause: .2 }, { humeur: 'roulette', est: 'content' }, { va: 'roulette', a: [.86, .1], d: .8 }, { attend: .5 }, { plan: ['pizza'], type: 'taille', zoom: 1.15 }, { mot: '4 quarts = 1 pizza', sur: 'pizza', d: 3.4, fond: '#ffe9a8' }, { dit: 'c1', a: false, pause: .5 },
      ] },
    { // 5. Le quatrième quart
      ...place, persos: { pizza: pizza([-.05, 0], { etat: 'quarts' }), boudeur: boudeur([.84, .3]), lina: eleve('lina', [-.82, .15]), noe: eleve('noe', [-1.42, -.1]), dame: dame([3, -.1]) },
      script: [
        { plan: ['noe', 'lina', 'pizza', 'boudeur'], type: 'taille', zoom: 1 }, { humeur: 'pizza', est: 'q3', retard: .9 }, { humeur: 'pizza', est: 'q2', retard: 2.3 }, { humeur: 'pizza', est: 'q1', retard: 3.8 }, { dit: 'n5', a: false, pause: .3 }, { va: 'dame', a: [1.75, -.35], d: 1.8 }, { attend: .5 }, { plan: ['dame'], type: 'taille', zoom: .9, suit: true }, { dit: 'n6', a: false, pause: .2 }, { regarde: 'dame', vers: 0 }, { dit: 't1', a: false, pause: .3 }, { plan: ['pizza', 'boudeur', 'dame'], type: 'taille', zoom: 1 }, { regarde: 'boudeur', vers: 'dame' }, { regarde: 'dame', vers: 'boudeur' }, { dit: 'g4', a: false, pause: .2 }, { humeur: 'dame', est: 'surpris' }, { plan: ['dame'], type: 'taille', zoom: .84 }, { dit: 't2', a: false, pause: .3 }, { humeur: 'dame', est: 'content' }, { fx: 'coeur', sur: 'dame', R: .5, h: 1.2, n: 9, d: 2.2 }, { attend: .8 },
      ] },
    { // 6. Un quart, c'est énorme
      ...place, persos: { pizza: pizza([0, -.55], { etat: 'q0' }), roulette: roulette([.42, .4]), dame: dame([.95, -.1]), boudeur: boudeur([-.28, .3]), lina: eleve('lina', [-.92, .05]), noe: eleve('noe', [-1.5, -.15]) },
      script: [
        { regarde: ['lina', 'noe', 'boudeur', 'dame'], vers: 0 }, { plan: ['lina', 'boudeur', 'roulette', 'dame'], type: 'taille', zoom: .98 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .2 }, { plan: ['roulette'], type: 'taille', zoom: .95 }, { humeur: 'roulette', est: 'emue' }, { dit: 'r5', a: false, pause: .3 }, { plan: ['boudeur'], type: 'taille', zoom: 1.05 }, { dit: 'g5', a: false, pause: .3 }, { plan: ['lina', 'boudeur', 'roulette', 'dame'], type: 'taille', zoom: .98 }, { dit: 'l3', a: 'boudeur', geste: 'Rire', pause: .2 }, { regarde: 'lina', vers: 0 }, { dit: 'n7', a: false, pause: .3 }, { humeur: 'roulette', est: 'joie' }, { son: effet('applaudissements'), v: .25 }, { titre: 'À dimanche !', petit: 'Épisode 25 : la soupe de dix litres', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
