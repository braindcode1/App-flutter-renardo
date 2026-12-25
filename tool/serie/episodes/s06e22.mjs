// Saison 6, épisode 22 : La clôture du champ d'algues (leçon 163 : le périmètre, la longueur du tour).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), champ = (humeur, p = [0, -.25]) => objet('champ_s06', p, { humeur }), cote = { tetu: false, borne: 62 }
const tous = [[-1.25, .1, 1.35], [1.25, .1, 1.35]]
export default {
  titre: 'La clôture du champ d\'algues', voix: REPLIQUES + '/s06e22', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene', Baptiste: 'bap' },
  scenes: [
    { // 1. Un champ, des piquets, une corde
      ...mer, fondu: .6, debut: .8, persos: { champ: champ('nu'), bap: { ...prof('castor', [1.28, .3]), ...cote } },
      script: [
        { titre: 'La clôture du champ d\'algues', petit: 'L\'école de Riko · Saison 6, épisode 22', d: 4 }, { son: local('eau'), v: .15 }, { plan: tous, type: 'large', zoom: 1.1, avance: .14 }, { attend: 3.8 }, { regarde: 'bap', vers: 'champ' }, { dit: 'n1', a: false, pause: .2 }, { plan: [[-.2, .1, 1.1], [1.55, .3, 1.1]], type: 'large', zoom: .98 }, { regarde: 'bap', vers: 0 }, { dit: 'b1', a: false, geste: 'Expliquer', pause: .4 },
      ] },
    { // 2. La corde est trop courte
      ...mer, persos: { champ: champ('court', [.25, -.35]), noe: eleve('noe', [2.6, .55]), bap: { ...prof('castor', [1.62, -.2]), ...cote } },
      script: [
        { plan: [[-1.2, .1, 1.35], [1.3, .1, 1.35]], type: 'large', zoom: 1.12 }, { regarde: 'bap', vers: 'champ' }, { attend: .5 }, { son: local('question'), v: .45 }, { attend: .5 }, { humeur: 'champ', est: 'fuite' }, { son: local('pouet'), v: .35 }, { attend: .9 }, { geste: 'bap', nom: 'Surpris' }, { va: 'noe', a: [.45, .5], d: 1.1 }, { attend: 1.1 }, { regarde: 'noe', vers: [-3, .6] }, { dit: 'o1', a: false, geste: 'LeverLesBras', pause: .15 }, { dit: 'n2', a: false, pause: .4 },
      ] },
    { // 3. Gronder une corde
      ...mer, persos: { champ: champ('vide', [-.35, -.4]), tempete: tempete([1, .15], { humeur: 'fache' }), lina: eleve('lina', [-.95, .5]) },
      script: [
        { plan: ['tempete'], type: 'taille' }, { regarde: 'tempete', vers: 'champ' }, { dit: 't1', a: false, pause: 0 }, { son: local('triste'), v: .4 }, { plan: tous, type: 'large', zoom: .98 }, { attend: .9 }, { regarde: 'lina', vers: 'tempete' }, { regarde: 'tempete', vers: 'lina' }, { dit: 'l1', a: false, geste: 'Expliquer', pause: .1 }, { humeur: 'tempete', est: 'surpris' }, { attend: .6 },
      ] },
    { // 4. On mesure le tour
      ...mer, persos: { plan: objet('plan163_s06', [0, -.3], { pas: .72 }), lina: eleve('lina', [-1.12, .3]), noe: eleve('noe', [1.12, .3]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'plan' }, { plan: [[-1.15, .1, 1.6], [1.15, .1, 1.6]], type: 'large', zoom: 1, avance: .08 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'plan', est: 'cotes', retard: .15 }, { dit: 'l2', a: false, pause: 0 }, { humeur: 'plan', est: 'total' }, { son: son('etoile-2'), v: .45 }, { attend: .5 }, { regarde: 'noe', vers: 'lina' }, { dit: 'o2', a: false, geste: 'Compter', pause: .4 },
      ] },
    { // 5. Seize mètres, juste le tour
      ...mer, persos: { champ: champ('nu', [.2, -.35]), alg: objet('petitealgue_s06', [-2.9, .5]), tempete: tempete([-1.12, -.05], { humeur: 'content' }), bap: { ...prof('castor', [1.6, -.15]), ...cote } },
      script: [
        { plan: [[-1.25, .1, 1.45], [1.45, .1, 1.45]], type: 'large', zoom: 1.04 }, { regarde: ['bap', 'tempete'], vers: 'champ' }, { humeur: 'champ', est: 'pose' }, { son: son('construit'), v: .45 }, { attend: 1.2 }, { dit: 'n4', a: false, pause: .5 }, { va: 'alg', a: [-.45, .62], d: 1.6 }, { attend: 1.6 }, { plan: [[-1.1, .1, 1.3], [.5, .3, 1.3]], type: 'large', zoom: .86 }, { son: son('tampon'), v: .35 }, { dit: 'n5', a: false, pause: .2 }, { regarde: 'tempete', vers: 'alg' }, { humeur: 'tempete', est: 'triste' }, { dit: 't2', a: false, pause: .2 },
      ] },
    { // 6. Une porte
      ...mer, persos: { champ: champ('plein', [0, -.35]), alg: objet('petitealgue_s06', [-.62, .5]), tempete: tempete([-1.3, -.25], { humeur: 'content' }), lina: eleve('lina', [.1, -1.15], joie), noe: eleve('noe', [.72, -1.15], joie), bap: { ...prof('castor', [1.55, -.1]), ...cote } },
      script: [
        { plan: [[-1.3, .1, 1.45], [1.45, .1, 1.45]], type: 'large', zoom: 1.06 }, { regarde: ['lina', 'noe', 'bap', 'tempete'], vers: 'alg' }, { humeur: 'champ', est: 'porte' }, { son: effet('porte'), v: .4 }, { attend: .7 }, { va: 'alg', a: [-.5, -.05], d: 1 }, { attend: 1 }, { humeur: 'champ', est: 'plein' }, { son: local('merci'), v: .4 }, { humeur: 'tempete', est: 'joie' }, { regarde: 'bap', vers: 0 }, { dit: 'b2', a: false, geste: 'Hourra', pause: .3 }, { geste: 'lina', nom: 'Rire' }, { regarde: ['lina', 'noe'], vers: 0 }, { attend: .5 }, { fx: 'halo', sur: 'alg', d: 2 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 23 : le tapis trop petit', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
