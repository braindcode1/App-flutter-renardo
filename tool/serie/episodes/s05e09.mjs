// Saison 5, épisode 9 : La patience de la boue (leçon 225 : la décantation).
import { decor, eleve, objet, nature, son, effet, musique, REPLIQUES } from '../commun.mjs'
const riv = { decor: decor('riviere', .56) }, joie = { humeur: 'joie' }
const herbes = [{ glb: nature('buisson-1'), h: .4, x: -2.4, z: -1.3 }, { glb: nature('buisson-2'), h: .5, x: 2.9, z: -1.9 }, { glb: nature('feuillu-1'), h: 2.8, x: -3.1, z: -3.6 }]
const bocal = (o = {}) => objet('bocal_s05e09', [0, .1], { h: 1, tetu: true, ...o }), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 70, humeur: 'fache', ...o })
const secousse = (n = 0) => [{ humeur: 'bocal', est: 'secoue', retard: n }, { son: effet('vent'), v: .5, retard: n }, { son: son('tampon'), v: .5, retard: n + .25 }]
export default {
  titre: 'La patience de la boue', voix: REPLIQUES + '/s05e09', musique: musique('conte'), volume: .28,
  qui: { Narrateur: '-', Boue: 'bocal', 'Dame Tempête': 'tempete', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { // 1. Un bocal d'eau trouble
      ...riv, objets: herbes, fondu: .6, debut: .8, persos: { bocal: bocal({ d: 16 }), lina: eleve('lina', [-.85, .05]), noe: eleve('noe', [.85, .05]) },
      script: [
        { titre: 'La patience de la boue', petit: 'L\'école de Riko · Saison 5, épisode 9', d: 4 }, { plan: ['lina', 'bocal', 'noe'], type: 'taille', zoom: .9, avance: .2 }, { regarde: 'lina', vers: 'bocal' }, { regarde: 'noe', vers: 'bocal' }, { attend: 4 }, { plan: ['bocal'], type: 'moyen', avance: .15 }, { dit: 'n1', a: false, pause: .4 }, { humeur: 'bocal', est: 'repose' }, { dit: 'b1', a: false, pause: .4 }, { plan: ['lina', 'bocal'], type: 'taille', angle: 5 }, { dit: 'n6', a: false, pause: .5 }, { plan: ['bocal'], type: 'moyen', zoom: 1.05 }, { attend: 1.2 },
      ] },
    { // 2. Dame Tempête n'aime pas le calme
      ...riv, objets: herbes, persos: { bocal: bocal({ d: 5 }), tempete: tempete([3.3, -.9]), lina: eleve('lina', [-.8, .05]), noe: eleve('noe', [-1.35, -.2]) },
      script: [
        { humeur: 'bocal', est: 'repose' }, { gris: .35, d: 1.5 }, { son: effet('vent'), v: .5 }, { va: 'tempete', a: [.95, -.4], d: 2.4 }, { plan: [[-1.1, 0, 1], 'bocal', [1.05, -.4, 1.3]], type: 'taille', avance: .1 }, { attend: 2.2 }, { regarde: 'tempete', vers: 'bocal' }, { regarde: ['lina', 'noe'], vers: 'tempete' }, { plan: ['tempete'], type: 'taille', zoom: 1.05 }, { dit: 'd1', a: 'bocal', pause: .3 }, { plan: ['bocal', 'tempete'], type: 'taille', zoom: .95 }, ...secousse(.3), { attend: .3 }, { dit: 'n2', a: false, pause: .1 }, ...secousse(0), { attend: 1.5 }, { plan: ['bocal'], type: 'moyen' }, { dit: 'b2', a: false, pause: .4 }, { humeur: 'bocal', est: 'repose' },
        { regarde: ['lina', 'noe'], vers: 35 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'l3', a: false, geste: 'Attends', pause: .2 }, { dit: 'l1', a: false, geste: 'PresenterAGauche', pause: .3 },
      ] },
    { // 3. Ne rien faire
      ...riv, objets: herbes, persos: { bocal: bocal({ d: 17, bague: true }), tempete: tempete([.98, -.3], { humeur: 'surpris' }), lina: eleve('lina', [-1.35, -.2]), noe: eleve('noe', [-.8, .05]) },
      script: [
        { humeur: 'bocal', est: 'repose' }, { regarde: 'tempete', vers: 'noe' }, { regarde: ['noe', 'lina'], vers: 'tempete' }, { plan: ['tempete'], type: 'taille' }, { attend: .4 }, { dit: 'd2', a: 'noe', pause: .3 }, { plan: ['noe'], type: 'taille', zoom: 1.15 }, { dit: 'o1', a: 'tempete', geste: 'JeNeSaisPas', pause: .7 }, { plan: ['tempete'], type: 'gros', zoom: 1.02 }, { dit: 'd3', a: false, pause: .4 }, { humeur: 'tempete', est: 'fache' }, { plan: ['noe', 'bocal', 'tempete'], type: 'taille', zoom: .95, avance: .25 }, { regarde: ['noe', 'lina', 'tempete'], vers: 'bocal' }, { mot: 'décantation', sur: 'bocal', d: 4, fond: '#f3dcb8' }, { dit: 'n3', a: false, pause: .3 }, { plan: ['bocal'], type: 'moyen', avance: .1 }, { dit: 'n4', a: false, pause: .6 },
      ] },
    { // 4. Une heure en entier
      ...riv, ton: 'soir', objets: herbes, persos: { bocal: bocal({ pose: true, bague: true, d: .1 }), tempete: tempete([.98, -.3], { humeur: 'content' }), lina: eleve('lina', [-1.3, -.2]), noe: eleve('noe', [-.78, .05]), bague: { ...objet('bague_s05e09', [.03, .19, .48], { h: .24 }), taille: 0 } },
      script: [
        { humeur: 'bocal', est: 'repose' }, { regarde: ['noe', 'lina', 'tempete'], vers: 'bocal' }, { plan: ['noe', 'bocal', 'tempete'], type: 'taille', zoom: .95, tourne: 5 }, { attend: .4 }, { dit: 'n5', a: false, pause: .4 }, { plan: ['bocal'], type: 'moyen', avance: .12 }, { dit: 'b3', a: false, pause: .3 }, { plan: ['bocal'], type: 'gros', zoom: .95, dy: -.12 }, { son: son('etoile-3'), v: .5 }, { attend: 1.1 }, { plan: ['noe', 'bocal'], type: 'taille', angle: 5 }, { dit: 'l2', a: 'bocal', geste: 'PresenterAGauche' }, { dit: 'o2', a: 'bocal', geste: 'Surpris', pause: .2 }, { humeur: 'bocal', est: 'vide' }, { taille: 'bague', a: 1, d: .1 }, { va: 'bague', a: [.1, .19, 1.05], d: .8 }, { va: 'bague', a: [.55, .15, 1], d: .7, retard: .9 }, { plan: ['bocal', 'tempete'], type: 'taille' }, { attend: 1.5 }, { humeur: 'tempete', est: 'surpris' }, { regarde: 'tempete', vers: 'bague' }, { plan: ['tempete', 'bague'], type: 'taille', zoom: 1.1 }, { dit: 'd4', a: false, pause: .6 },
      ] },
    { // 5. Sur la pointe des pieds
      ...riv, ton: 'soir', objets: herbes, persos: { bocal: bocal({ pose: true, d: .1 }), tempete: tempete([.98, -.3], { humeur: 'content' }), lina: eleve('lina', [-1.3, -.2], joie), noe: eleve('noe', [-.78, .05], joie) },
      script: [
        { humeur: 'bocal', est: 'repose' }, { regarde: ['noe', 'lina'], vers: 'tempete' }, { plan: [[-1, 0, 1], 'bocal', [1.3, -.4, 1.2]], type: 'taille', zoom: .95 }, { va: 'tempete', a: [3, -.9], d: 7, retard: .5 }, { attend: 1.5 }, { dit: 'o3', a: 'lina', geste: 'Idee', pause: .5 }, { fx: 'lucioles', sur: 'bocal', R: 1.6, h: 1.6, n: 30 }, { dit: 'sol', a: false, echo: true, pause: .4 }, { plan: ['bocal'], type: 'moyen', avance: -.1 }, { titre: 'À dimanche !', petit: 'Épisode 10 : la flaque qui a disparu à midi', d: 3.2 }, { attend: 3.1 },
      ] },
  ],
}
