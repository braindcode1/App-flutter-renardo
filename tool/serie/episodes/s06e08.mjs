// Saison 6, épisode 8 : Le café des choses cassées (leçon 384 : réparer, échanger, donner).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, cafe = { decor: decor('village-champignons', .6) }, nuit = { decor: decor('mer-nuit', .62), ton: 'nuit' }
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), brolly = (p, o = {}) => objet('parapeur_s06', p, { tetu: false, borne: 40, ...o })
const Z = -.62, table = (o = {}) => ({ etabli: objet('etabli_s06', [0, Z]), toaster: objet('grillepain_s06', [-.45, Z + .05, .52], o.toaster), poupee: objet('poupee_s06', [.15, Z + .08, .52], o.poupee) })
const lance = [{ humeur: 'toaster', est: 'lance' }, { son: son('bronze'), v: .3 }]
export default {
  titre: 'Le café des choses cassées', voix: REPLIQUES + '/s06e08', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Baptiste: 'baptiste', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Très fier
      ...cafe, fondu: .6, debut: .8, persos: { ...table({ poupee: { humeur: 'sans' } }), baptiste: prof('castor', [.78, -.05], { ry: -15 }) },
      script: [
        { titre: 'Le café des choses cassées', petit: 'L\'école de Riko · Saison 6, épisode 8', d: 4 }, { plan: [[.1, -.3, 1.12]], type: 'large', zoom: 1.75, avance: .12 }, { attend: 4 }, { dit: 'n1', a: false, pause: .2 }, { plan: [[-.6, Z, .95]], type: 'large', zoom: .75 }, { attend: .3 }, ...lance, { attend: 2.3 }, { dit: 'n2', a: false, pause: .1 }, ...lance, { regarde: 'baptiste', vers: 'toaster' }, { plan: ['toaster', 'baptiste'], type: 'large', zoom: .85 }, { attend: 2.4 },
      ] },
    { // 2. Le bras droit
      ...cafe, persos: { ...table({ poupee: { humeur: 'sans' } }), baptiste: prof('castor', [.72, 0], { ry: -25 }), noe: eleve('noe', [-2.6, .2]), lina: eleve('lina', [-3.2, .1]) },
      script: [
        { va: 'noe', a: [-.35, .05], d: 2.3 }, { va: 'lina', a: [-1.05, .0], d: 2.4 }, { plan: ['noe', 'baptiste'], type: 'taille', suit: true }, { attend: 2.4 }, { regarde: 'noe', vers: 'poupee' }, { regarde: 'lina', vers: 'poupee' }, { plan: ['poupee'], type: 'large', zoom: .62, avance: .1 }, { attend: 1.5 }, { dit: 'n3', a: false, pause: .4 }, { plan: ['noe', 'baptiste'], type: 'taille' }, { regarde: 'noe', vers: 'baptiste' }, { dit: 'b1', a: 'noe', geste: 'Expliquer', pause: .2 }, { regarde: 'noe', vers: 'poupee' }, { regarde: 'baptiste', vers: 'poupee' }, { geste: 'noe', nom: 'S_Tend' }, { son: son('construit'), v: .5 }, { attend: 1.2 },
        { plan: ['poupee'], type: 'large', zoom: .62, avance: .12 }, { humeur: 'poupee', est: 'bras' }, { son: son('etoile-2'), v: .4 }, { attend: .5 }, { dit: 'n4', a: false, pause: .3 }, { plan: ['lina', 'noe', 'baptiste'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { humeur: ['noe', 'lina'], est: 'joie' }, { dit: 'o1', a: false, geste: 'Fier', pause: .5 },
      ] },
    { // 3. On échange
      ...cafe, persos: { ...table({ poupee: { humeur: 'bras' } }), livre: objet('echange_s06', [-.45, .42, .46], { quoi: 'livre' }), cartes: objet('echange_s06', [.4, .42, .46], { quoi: 'cartes' }), lina: eleve('lina', [-.62, .1], joie), noe: eleve('noe', [.62, .1], joie) },
      script: [
        { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['lina', 'noe'], type: 'taille', avance: .1 }, { dit: 'l1', a: 'noe', geste: 'S_Tend', pause: .2 }, { dit: 'o2', a: 'lina', geste: 'S_Tend', pause: .1 }, { va: 'livre', a: [.4, .42], d: .8 }, { va: 'cartes', a: [-.45, .46], d: .8 }, { son: son('carte'), v: .5 }, { attend: 1.7 },
      ] },
    { // 4. Il a peur
      ...cafe, persos: { ...table({ poupee: { humeur: 'bras' } }), brolly: brolly([1.9, .35], { humeur: 'peur' }), tempete: tempete([2.7, -.05], { humeur: 'triste' }), lina: eleve('lina', [-.75, .05]), noe: eleve('noe', [-1.45, -.05]) },
      script: [
        { son: effet('vent'), v: .3 }, { va: 'tempete', a: [1.15, -.1], d: 2.4 }, { va: 'brolly', a: [.35, .35], d: 2.4 }, { regarde: 'lina', vers: 'tempete' }, { regarde: 'noe', vers: 'tempete' }, { plan: ['brolly', 'tempete'], type: 'taille', suit: true }, { attend: 2.5 }, { regarde: 'tempete', vers: 'lina' }, { regarde: 'brolly', vers: 0 }, { dit: 't1', a: 'lina', pause: .2 }, { plan: ['brolly'], type: 'large', zoom: .8, avance: .15 }, { attend: 1.6 }, { regarde: 'lina', vers: 'brolly' }, { plan: ['lina', 'brolly', 'tempete'], type: 'taille' }, { dit: 'l2', a: 'tempete', geste: 'Reflechit', pause: .2 }, { humeur: 'tempete', est: 'fache' }, { dit: 't2', a: 'lina', pause: .2 }, { regarde: 'tempete', vers: 0 }, { regarde: 'lina', vers: 'tempete' }, { plan: ['noe', 'lina', 'brolly', 'tempete'], type: 'large', zoom: .85 }, { attend: .4 }, { son: new URL('../sons/question_s06.mp3', import.meta.url).pathname, v: .35 }, { attend: 1.8 }, { humeur: 'tempete', est: 'triste' }, { plan: ['tempete'], type: 'taille', avance: .12 }, { attend: 1.2 },
      ] },
    { // 5. Tout petit
      ...cafe, persos: { ...table({ poupee: { humeur: 'bras' } }), pluie: objet('pluie_s06', [.3, .1], { humeur: 'stop', l: 3, p: 1.6, trou: [.35, .35, .62, 1.1] }), brolly: brolly([.35, .35], { humeur: 'peur' }), tempete: tempete([1.15, -.1], { humeur: 'triste', ry: -30 }), lina: eleve('lina', [-.45, .15]), noe: eleve('noe', [-1.2, 0]) },
      script: [
        { regarde: 'lina', vers: 'brolly' }, { regarde: 'noe', vers: 'brolly' }, { plan: ['lina', 'brolly'], type: 'taille' }, { dit: 'l3', a: 'brolly', geste: 'Coeur', pause: .3 }, { regarde: 'tempete', vers: 'brolly' }, { plan: ['brolly', 'tempete'], type: 'taille' }, { dit: 't3', a: 'brolly', pause: .3 }, { humeur: 'pluie', est: 'fine' }, { son: effet('pluie'), v: .25 }, { plan: ['brolly'], type: 'large', zoom: .8, avance: .12 }, { humeur: 'brolly', est: 'oeil', retard: 2.6 }, { dit: 'n5', a: false }, { humeur: 'brolly', est: 'ouvre' }, { son: son('rideau'), v: .5 }, { regarde: 'brolly', vers: 0 }, { plan: ['lina', 'brolly', 'tempete'], type: 'large', zoom: .85 }, { humeur: ['lina', 'noe'], est: 'joie' }, { humeur: 'tempete', est: 'content' }, { fx: 'coeur', sur: 'brolly', d: 1.4, R: 1 }, { geste: 'lina', nom: 'Applaudir' }, { geste: 'noe', nom: 'Hourra' }, { attend: 2.2 }, { dit: 'n6', a: false, pause: .3 },
      ] },
    { // 6. Même au grille-pain
      ...cafe, persos: { ...table({ poupee: { humeur: 'serre' } }), poupee: objet('poupee_s06', [-.92, Z + .12, .52], { humeur: 'serre' }), baptiste: prof('castor', [.6, 0], { ry: -30 }), noe: eleve('noe', [-1.45, .15], joie) },
      script: [
        { plan: ['poupee', 'toaster'], type: 'large', zoom: .8 }, { regarde: 'noe', vers: 'poupee' }, { dit: 'n7', a: false }, ...lance, { plan: ['noe', 'poupee', 'baptiste'], type: 'large', zoom: .9 }, { geste: 'noe', nom: 'Rire' }, { geste: 'baptiste', nom: 'Rire', retard: .3 }, { attend: 2.4 },
      ] },
    { // 7. Et moi ?
      ...nuit, persos: { quai: objet('quai_s06', [0, 0], { n: 16 }), lampe: objet('reverbere_s06', [1.15, -.2, .2], { humeur: 'allume' }), brolly: brolly([.62, .05, .2], { humeur: 'ouvre', haut: 1.35 }), tempete: tempete([.05, -.05, .16], { humeur: 'triste', ry: -10 }), lina: eleve('lina', [-2.6, .15, .225]) },
      script: [
        { fx: 'lucioles' }, { va: 'lina', a: [-.65, .1, .225], d: 2.2 }, { plan: [[-.6, 0, .9], [.75, 0, .9]], type: 'large', zoom: 1, avance: .1 }, { attend: 2.3 }, { regarde: 'tempete', vers: 'lina' }, { dit: 't4', a: 'lina', pause: .7 }, { plan: [[-.6, 0, .9], [.75, 0, .9]], type: 'large', zoom: .85 }, { dit: 'l4', a: 'tempete', geste: 'Coeur', pause: .4 }, { humeur: 'tempete', est: 'content' }, { attend: 1 }, { regarde: 'lina', vers: 0 }, { regarde: 'tempete', vers: 0 }, { plan: [[-.55, 0, .9], [.85, 0, .9]], type: 'large', zoom: .95, avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 9 : le banc à deux places', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
