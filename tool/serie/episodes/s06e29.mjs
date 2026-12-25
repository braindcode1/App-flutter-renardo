// Saison 6, épisode 29 : Le coffre à trois questions (leçon 171 : les problèmes en plusieurs étapes).
import { decor, eleve, bete, objet, son, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .62) }, local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const coffre = (humeur, p = [0, -.2]) => objet('coffre171_s06', p, { humeur, tetu: false, borne: 40 }), perles = humeur => objet('perles171_s06', [0, .55], { humeur }), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o })
const tous = [[-1.25, .1, 1.7], [1.25, .1, 1.7]], nappe = [[-1.05, .1, 1.05], [1.05, .1, 1.05]]
const clic = n => [{ humeur: 'coffre', est: n }, { son: son('tampon'), v: .5 }, { son: son('etoile-' + n), v: .5, retard: .15 }]
export default {
  titre: 'Le coffre à trois questions', voix: REPLIQUES + '/s06e29', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', Coffre: 'coffre', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Un coffre sans clé
      ...mer, fondu: .6, debut: .8, persos: { coffre: coffre('attend'), crabe: bete('crabe', .36, [-1.0, .45], { tetu: false, borne: 60 }) },
      script: [
        { titre: 'Le coffre à trois questions', petit: 'L\'école de Riko · Saison 6, épisode 29', d: 4 }, { plan: [[-1.1, .1, 1.3], [1.1, .1, 1.3]], type: 'large', zoom: 1.05, avance: .2 }, { attend: 3.8 }, { regarde: 'crabe', vers: 'coffre' }, { dit: 'n1', a: false, pause: .3 }, { plan: ['coffre'], type: 'taille', zoom: 1.2 }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { // 2. La question
      ...mer, persos: { coffre: coffre('attend', [0, -.45]), perles: perles('sacs'), lina: eleve('lina', [-1.12, -.05]), noe: eleve('noe', [1.12, -.05]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'perles' }, { plan: tous, type: 'large', zoom: .98, avance: .08 }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'lina', vers: 'coffre' }, { humeur: 'lina', est: 'joie' }, { dit: 'l1', a: false, geste: 'LeverLesBras', pause: .15 }, { humeur: 'coffre', est: 'soupire' }, { son: local('pouet'), v: .3 }, { dit: 'c1', a: false, pause: .2 }, { humeur: 'lina', est: 'surpris' }, { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { dit: 'o1', a: false, geste: 'S_Parle2', pause: .4 },
      ] },
    { // 3. Une étape après l'autre
      ...mer, persos: { coffre: coffre('attend', [0, -.45]), perles: perles('sacs'), lina: eleve('lina', [-1.12, -.05]), noe: eleve('noe', [1.12, -.05]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'perles' }, { plan: tous, type: 'large', zoom: .98 }, { dit: 'n4', a: false, pause: .1 }, { plan: nappe, type: 'large', zoom: .92 }, { humeur: 'perles', est: 'verse', retard: 1.6 }, { son: son('vegefruit'), v: .4, retard: 1.7 }, { dit: 'l2', a: false, geste: 'Compter', pause: 0 }, { mot: '3 × 8 = 24', sur: 'coffre', d: 1.9, fond: '#ffe0d6' }, ...clic('1'), { attend: 1.1 }, { humeur: 'perles', est: 'perd' }, { son: local('air'), v: .3 }, { dit: 'o2', a: false, geste: 'S_Tend', pause: 0 }, { mot: '24 − 4 = 20', sur: 'coffre', d: 1.9, fond: '#dcefff' }, ...clic('2'), { attend: 1.3 },
      ] },
    { // 4. Le troisième déclic
      ...mer, persos: { coffre: coffre('2', [0, -.45]), perles: perles('perd'), lina: eleve('lina', [-1.12, -.05]), noe: eleve('noe', [1.12, -.05]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'perles' }, { plan: nappe, type: 'large', zoom: .92 }, { humeur: 'perles', est: 'partage' }, { attend: .5 }, { dit: 'l3', a: false, geste: 'Compter', pause: 0 }, { mot: '20 ÷ 5 = 4', sur: 'coffre', d: 1.9, fond: '#dcf5e0' }, ...clic('3'), { attend: 1 }, { plan: tous, type: 'large', zoom: .98 }, { dit: 'c2', a: false, pause: .1 }, { humeur: ['lina', 'noe'], est: 'joie' }, { humeur: 'coffre', est: 'ouvert' }, { son: son('jeu-ouvre'), v: .5 }, { fx: 'halo', sur: 'coffre', y: .7, d: 3 }, { geste: 'lina', nom: 'Hourra' }, { attend: 1.3 },
      ] },
    { // 5. Une seule larme
      ...mer, persos: { carte: objet('carte171_s06', [-.5, -.1], { ry: 8 }), fla: objet('flacon171_s06', [.62, .1], { h: .8, ry: 0 }) },
      script: [
        { plan: [[-1.15, .1, 1.2], [1.05, .1, 1.2]], type: 'large', zoom: 1 }, { dit: 'n5', a: false, pause: 0 }, { plan: ['fla'], type: 'taille', zoom: 1.25 }, { son: son('etoile-1'), v: .35 }, { attend: 1.5 },
      ] },
    { // 6. On ouvre un par un
      ...mer, persos: { coffre: coffre('ouvert', [-.1, -.5]), fla: objet('flacon171_s06', [.12, .4]), tempete: tempete([1.05, .05], { humeur: 'triste' }), lina: eleve('lina', [-1.3, .15]), noe: eleve('noe', [-.62, .3]) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'tempete' }, { regarde: 'tempete', vers: 'fla' }, { plan: ['tempete'], type: 'taille' }, { dit: 't1', a: false, pause: .4 }, { plan: [[-1.4, .1, 1.7], [1.4, .1, 1.7]], type: 'large', zoom: 1 }, { regarde: 'tempete', vers: 'noe' }, { dit: 'o3', a: false, geste: 'Coeur', pause: .2 }, { humeur: 'tempete', est: 'surpris' }, { attend: .4 }, { humeur: 'tempete', est: 'content' }, { fx: 'coeur', sur: 'tempete' }, { son: son('etoile-3'), v: .4 }, { attend: .8 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 30 : la lumière de l\'Eau', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
