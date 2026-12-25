// Saison 5, épisode 19 : Trois minutes de sable (leçon 512 : un sablier mesure une durée ; plus de sable ou un trou plus petit, et le temps est plus long).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const jungle = { decor: decor('riviere', .56) }, sab = (p, o = {}) => objet('sablier_s05e19', p, { h: .8, tetu: false, borne: 60, ...o }), chr = (p, o = {}) => objet('chrono_s05e19', p, { h: .7, tetu: false, borne: 60, ...o }), cas = (o = {}) => objet('cascade_s05e19', [0, -1.05], { h: 2.15, tetu: true, borne: 60, ...o })
export default {
  titre: 'Trois minutes de sable', voix: REPLIQUES + '/s05e19', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Sablier: 'sablier', 'Chronomètre': 'chrono', Cascade: 'cascade', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Toute ma conversation
      ...jungle, fondu: .6, debut: .8, persos: { sablier: sab([-.38, 0], { niv: 1, humeur: 'dort' }), chrono: chr([2.4, .1]) },
      script: [
        { titre: 'Trois minutes de sable', petit: 'L\'école de Riko · Saison 5, épisode 19', d: 4 }, { plan: ['sablier'], type: 'taille', zoom: 1.15, avance: .15 }, { attend: 3.9 }, { dit: 'n1', a: false, pause: .3 }, { humeur: 'sablier', est: 'fier' }, { plan: ['sablier'], type: 'taille', zoom: .85 }, { dit: 's1', a: false, pause: .5 }, { humeur: 'chrono', est: 'fier' }, { va: 'chrono', a: [.48, .1], d: 1.1 }, { son: effet('compte-a-rebours'), v: .3 }, { attend: 1.2 }, { plan: ['sablier', 'chrono'], type: 'taille', zoom: .95 }, { regarde: 'chrono', vers: 'sablier' }, { regarde: 'sablier', vers: 'chrono' }, { dit: 'k1', a: 'sablier', pause: .4 }, { regarde: 'sablier', vers: 0 }, { humeur: 'sablier', est: 'content' }, { attend: 1.1 },
      ] },
    { // 2. Je suis un rideau
      ...jungle, persos: { cascade: cas(), chrono: chr([.62, .25], { humeur: 'fier', h: .58 }), noe: eleve('noe', [-2.6, .15]), lina: eleve('lina', [-3.3, .1]) },
      script: [
        { son: effet('pluie'), v: .3 }, { va: 'noe', a: [-.35, .15], d: 1.8 }, { va: 'lina', a: [-.98, .1], d: 2 }, { plan: ['cascade'], type: 'taille', zoom: 1.1 }, { attend: 2 }, { regarde: ['noe', 'lina', 'chrono'], vers: 'cascade' }, { dit: 'l1', a: 'cascade', geste: 'MontrerEnHaut', pause: .2 }, { humeur: 'cascade', est: 'surpris' }, { attend: .5 }, { humeur: 'cascade', est: 'content' }, { plan: ['cascade'], type: 'taille', zoom: 1.18 }, { dit: 'd1', a: false, pause: .3 }, { humeur: 'cascade', est: 'ouvre' }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'cascade', est: 'ferme' }, { son: effet('vent'), v: .35 }, { plan: ['cascade'], type: 'taille', zoom: 1.18 }, { attend: 1.6 },
      ] },
    { // 3. Un, deux, tr…
      ...jungle, persos: { cascade: cas(), chrono: chr([-.55, .45], { humeur: 'fier', h: .6 }), noe: eleve('noe', [.72, .3]) },
      script: [
        { son: effet('pluie'), v: .3 }, { regarde: 'noe', vers: 'chrono' }, { plan: ['chrono', 'noe'], type: 'taille' }, { attend: .4 }, { dit: 'k2', a: false, pause: 0 }, { regarde: 'chrono', vers: 'cascade' }, { va: 'chrono', a: [-.1, -.8], d: .5 }, { plan: ['cascade'], type: 'taille', zoom: 1 }, { attend: .5 }, { fx: 'poussiere', sur: 'chrono', R: .5, h: .8, n: 30, d: 1.6, couleur: '#dff5ff' }, { humeur: 'chrono', est: 'mouille' }, { humeur: 'cascade', est: 'surpris' }, { son: effet('faux-depart'), v: .35 }, { attend: 1 }, { va: 'chrono', a: [-.35, .55], d: .9 }, { attend: 1 }, { regarde: 'chrono', vers: 0 }, { humeur: 'cascade', est: 'content' }, { plan: ['chrono'], type: 'taille', zoom: 1 }, { dit: 'k3', a: false, pause: .5 },
        { plan: ['cascade', 'noe'], type: 'taille', zoom: 1 }, { va: 'chrono', a: [-.85, .4], d: .8 }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'Fort', pause: .1 }, { regarde: 'noe', vers: 'cascade' }, { va: 'noe', a: [.1, -.72], d: .8 }, { attend: .8 }, { fx: 'poussiere', sur: 'noe', R: .5, h: 1.1, n: 34, d: 1.6, couleur: '#dff5ff' }, { son: effet('faux-depart'), v: .35 }, { attend: .8 }, { va: 'noe', a: [.3, .3], d: .9 }, { attend: .95 }, { regarde: 'noe', vers: 0 }, { dit: 'd2', a: false, pause: .3 }, { plan: ['noe'], type: 'moyen' }, { dit: 'o2', a: false, geste: 'Non', pause: .4 },
      ] },
    { // 4. Quand le haut est vide
      ...jungle, persos: { sablier: sab([0, .3], { niv: 1, duree: 24 }), noe: eleve('noe', [-.82, .05]), lina: eleve('lina', [.84, .05]) },
      script: [
        { regarde: ['noe', 'lina'], vers: 'sablier' }, { plan: ['noe', 'sablier', 'lina'], type: 'taille', zoom: .82 }, { attend: .5 }, { dit: 's2', a: false, pause: .3 }, { geste: 'lina', nom: 'S_Tend' }, { humeur: 'sablier', est: 'retourne' }, { son: son('carte'), v: .5 }, { attend: 1.3 }, { humeur: 'sablier', est: 'coule' }, { mot: '3 minutes', sur: 'sablier', d: 2.2, fond: '#ffe9a8' }, { plan: ['sablier'], type: 'taille', zoom: .85 }, { attend: .6 }, { dit: 'c1', a: false, pause: .2 }, { dit: 's3', a: false, pause: .3 }, { dit: 'c2', a: false, pause: .4 }, { plan: ['noe', 'sablier', 'lina'], type: 'taille', zoom: .82 }, { dit: 'n3', a: false, pause: 0 }, { regarde: 'noe', vers: 'lina' }, { regarde: 'lina', vers: 'noe' }, { dit: 'l2', a: 'noe', geste: 'Rire', pause: .4 }, { geste: 'noe', nom: 'Parle_Explique' }, { attend: 1.4 },
      ] },
    { // 5. Entrez !
      ...jungle, persos: { cascade: cas(), sablier: sab([.62, .45], { niv: .92, duree: 1, h: .55 }), chrono: chr([-.85, .5], { h: .5 }), noe: eleve('noe', [-.42, .15]), lina: eleve('lina', [.12, .1]) },
      script: [
        { son: effet('pluie'), v: .25 }, { plan: ['sablier'], type: 'taille', zoom: 1 }, { humeur: 'sablier', est: 'coule' }, { dit: 'n4', a: false, pause: .3 }, { regarde: ['noe', 'lina', 'chrono'], vers: 'cascade' }, { humeur: 'cascade', est: 'joie' }, { plan: ['cascade'], type: 'taille', zoom: 1 }, { dit: 'd3', a: false, pause: 0 }, { humeur: 'cascade', est: 'ouvre' }, { son: effet('applaudissements'), v: .25 }, { fx: 'lumieres', sur: 'cascade', R: .7, h: 1.6, n: 18, d: 5 }, { attend: 1.9 }, { dit: 'o3', a: false, geste: 'Hourra', pause: .1 }, { va: 'noe', a: [-.2, -.85], d: 1.1 }, { va: 'lina', a: [.25, -.85], d: 1.1 }, { attend: 1.6 },
      ] },
    { // 6. Une histoire sans fin
      decor: decor('grotte', .56), persos: { arc: objet('arc_s05e19', [0, -1.3], { h: 1.7, tetu: true }), sablier: sab([-.3, .35], { niv: 1, duree: 20, h: .7 }), chrono: chr([.4, .4], { h: .6, lent: true }), noe: eleve('noe', [-.98, 0]), lina: eleve('lina', [1, 0]) },
      script: [
        { regarde: ['noe', 'lina'], vers: 'arc' }, { plan: ['noe', 'arc', 'lina'], type: 'taille', zoom: .9 }, { fx: 'lucioles', sur: 'arc', R: 1, h: 1.6, n: 16, d: 12 }, { attend: 1 }, { dit: 'l3', a: 'arc', geste: 'Hourra', pause: .3 }, { regarde: 'noe', vers: 'sablier' }, { regarde: 'lina', vers: 'sablier' }, { dit: 'l4', a: 'sablier', geste: 'S_Tend', pause: 0 }, { humeur: 'sablier', est: 'retourne' }, { son: son('carte'), v: .5 }, { attend: 1.3 }, { humeur: 'sablier', est: 'coule' }, { humeur: 'sablier', est: 'joie' }, { plan: ['sablier', 'chrono'], type: 'taille', zoom: .95 }, { dit: 's4', a: false, pause: .4 }, { regarde: 'chrono', vers: 'sablier' }, { dit: 'k4', a: 'sablier', pause: .4 }, { regarde: 'sablier', vers: 'chrono' }, { dit: 's5', a: 'chrono', pause: .3 }, { humeur: 'chrono', est: 'joie' }, { attend: 1.2 },
      ] },
    { // 7. Encore un petit moment
      decor: decor('terrier', .56), persos: { sablier: sab([0, .35], { niv: 1, duree: 16, h: .7 }), noe: eleve('noe', [-.72, 0]), lina: eleve('lina', [.74, 0]) },
      script: [
        { plan: ['noe', 'sablier', 'lina'], type: 'taille', zoom: .82 }, { attend: .5 }, { dit: 'o4', a: false, geste: 'Bailler', pause: .4 }, { regarde: ['noe', 'lina'], vers: 'sablier' }, { dit: 'n5', a: false, pause: 0 }, { humeur: 'sablier', est: 'retourne' }, { son: son('carte'), v: .4 }, { attend: 1.3 }, { humeur: 'sablier', est: 'coule' }, { humeur: 'sablier', est: 'content' }, { regarde: ['noe', 'lina'], vers: 0 }, { titre: 'À dimanche !', petit: 'Épisode 20 : le sucre cassé en mille', d: 2.8 }, { fx: 'lucioles', sur: 'sablier', R: .6, h: 1, n: 10, d: 3 }, { attend: 2.8 },
      ] },
  ],
}
