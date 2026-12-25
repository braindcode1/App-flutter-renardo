// Saison 6, épisode 10 : La kermesse du bout du monde (leçon 386 : dépenses, recettes, bénéfice, rendre la monnaie).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, fete = { decor: decor('scene-fete', .6) }, port = { decor: decor('mer-nuit', .62), ton: 'nuit' }
const caisse = () => objet('cagnotte_s06', [0, 0], { sur: 'noe', haut: .95 })
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, h: 1.05, ...o })
const fond = () => ({ stands: objet('stands_s06', [0, -2.5]), g1: objet('guirlande_s06', [0, -1.7], { haut: 2.35, l: 5 }), g2: objet('guirlande_s06', [.4, -2.6], { haut: 2.9, l: 6 }), g3: objet('guirlande_s06', [-.4, -3.3], { haut: 3.4, l: 7 }) })
const stand = (h = 'p40') => ({ etal: objet('etal_s06', [0, -.75], { toile: ['#ff7fa8', '#fff6e6'] }), parts: objet('parts_s06', [0, -.7, .525], { humeur: h }) })
export default {
  titre: 'La kermesse du bout du monde', voix: REPLIQUES + '/s06e10', musique: musique('ouverture'), volume: .28,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete' },
  scenes: [
    { // 1. Onze stands, trois guirlandes, une caisse perdue
      ...fete, fondu: .6, debut: .8, persos: { ...fond(), noe: eleve('noe', [-1.9, -.3], { borne: 80 }), caisse: caisse(), lina: eleve('lina', [.95, -.2], { ry: -20 }) },
      script: [
        { titre: 'La kermesse du bout du monde', petit: 'L\'école de Riko · Saison 6, épisode 10', d: 4 }, { plan: ['stands', [0, .3, 1.6]], type: 'large', zoom: .8, avance: .3 }, { attend: 3.8 }, { dit: 'n1', a: false, pause: .2 }, { va: 'noe', a: [.05, .05], d: 2.6 }, { plan: ['noe', 'lina', 'caisse'], type: 'large', zoom: .85, suit: true }, { attend: 2.7 }, { regarde: 'noe', vers: -60 }, { regarde: 'noe', vers: 60, retard: .7 }, { regarde: 'noe', vers: 'lina', retard: 1.5 }, { regarde: 'lina', vers: 'noe' }, { attend: 1.7 }, { plan: ['noe', 'caisse'], type: 'taille' }, { dit: 'o1', a: 'lina', geste: 'Bof', pause: .3 }, { humeur: 'lina', est: 'surpris' }, { son: new URL('../sons/question_s06.mp3', import.meta.url).pathname, v: .4 }, { attend: 1.2 },
      ] },
    { // 2. Le phare dort
      ...port, persos: { phare: objet('phare_s06', [0, -.8], { humeur: 'eteint' }) },
      script: [
        { fx: 'brume' }, { taille: 'phare', a: .62, d: .01 }, { plan: [[0, -.8, 1.5]], type: 'large', zoom: 1.25, avance: .15 }, { attend: .4 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { // 3. Les dépenses
      ...fete, persos: { ...fond(), ...stand(), comptes: objet('comptes_s06', [1.35, -.45], { ry: -14, borne: 40, tetu: false }), lina: eleve('lina', [-.95, -.05], { ry: 20, ...joie }) },
      script: [
        { plan: ['etal', 'lina'], type: 'large', zoom: .95, avance: .15 }, { attend: .3 }, { geste: 'lina', nom: 'Hourra' }, { dit: 'n3', a: false, pause: .2 }, { regarde: 'lina', vers: 'comptes' }, { dit: 'n4', a: false, pause: .2 }, { plan: ['comptes'], type: 'large', zoom: .95, avance: .1 }, { humeur: 'comptes', est: 'd1', retard: 1 }, { son: son('papier'), v: .4, retard: 1 }, { humeur: 'comptes', est: 'd2', retard: 2.7 }, { son: son('papier'), v: .4, retard: 2.7 }, { humeur: 'comptes', est: 'depenses', retard: 4.2 }, { son: son('tampon'), v: .4, retard: 4.2 }, { dit: 'n5', a: false, pause: .7 },
      ] },
    { // 4. Le crabe achète trois parts
      ...fete, persos: { ...fond(), ...stand('p40'), lina: eleve('lina', [-.95, -.2], { ry: 40 }), crabe: bete('crabe', .62, [2.7, .2], { tetu: false, borne: 60 }), marin: objet('marin_s06', [0, 0], { sur: 'crabe', haut: .95 }), noe: eleve('noe', [1.35, -1.1], { borne: 80 }), caisse: caisse() },
      script: [
        { va: 'crabe', a: [.65, .1], d: 2.2 }, { plan: [[-1.05, .1, .5], [.85, .1, .5]], type: 'large', zoom: .95, avance: .08 }, { attend: 2.3 }, { regarde: 'crabe', vers: 'lina' }, { regarde: 'lina', vers: 'crabe' }, { mot: '5 €', sur: 'crabe', d: 1.4, fond: '#ffe9b8' }, { son: son('argent'), v: .5 }, { attend: 1.2 }, { humeur: 'parts', est: 'p37' }, { dit: 'l1', a: 'crabe', geste: 'S_Parle3', pause: .2 }, { mot: '5 − 3 = 2', sur: 'crabe', d: 1.9, fond: '#d8f5c8' }, { geste: 'crabe', nom: 'Oui' }, { attend: 1.2 }, { plan: ['lina'], type: 'taille', angle: 8 }, { dit: 'l2', a: false, geste: 'S_Tend', pause: .3 },
      ] },
    { // 5. Tout est vendu, et la caisse ?
      ...fete, persos: { ...fond(), ...stand('p37'), lina: eleve('lina', [-1.3, .1], { ry: 40 }), noe: eleve('noe', [1.6, .15], { borne: 90 }), caisse: caisse(), crabe: bete('crabe', .62, [1.2, .35], { tetu: false, borne: 60, ry: -40 }), marin: objet('marin_s06', [0, 0], { sur: 'crabe', haut: .95 }) },
      script: [
        { humeur: 'parts', est: 'p0' }, { plan: ['parts', 'etal'], type: 'large', zoom: .75, avance: .12 }, { attend: .3 }, { dit: 'n6', a: false, pause: .2 }, { plan: [[-1.3, .1, .5], [1.3, .3, .5]], type: 'large', zoom: .95 }, { va: 'noe', a: [.25, .55], d: 1.1 }, { regarde: ['lina', 'crabe'], vers: 'noe' }, { attend: 1.2 }, { regarde: 'noe', vers: 80 }, { regarde: 'noe', vers: -80, retard: .8 }, { regarde: 'noe', vers: 0, retard: 1.6 }, { dit: 'n7', a: false, pause: .5 }, { geste: 'crabe', nom: 'Rire' }, { attend: 1.2 },
      ] },
    { // 6. Un tout petit souffle
      ...fete, persos: { ...fond(), etal: objet('etal_s06', [0, -.95], { toile: ['#ff7fa8', '#fff6e6'] }), noe: eleve('noe', [-.45, .1], { borne: 80, ry: 20 }), caisse: caisse(), boite: objet('cagnotte_s06', [-.45, .1, .98]), tempete: tempete([1.9, .15], { ry: -60 }), lina: eleve('lina', [-1.5, -.2], { ry: 40 }) },
      script: [
        { taille: 'boite', a: 0, d: .01 }, { va: 'tempete', a: [.75, .15], d: 1.8 }, { plan: ['noe', 'caisse', [.85, .15, .5]], type: 'large', zoom: .95, avance: .1 }, { attend: 1.9 }, { regarde: 'tempete', vers: 'noe' }, { regarde: 'noe', vers: 'tempete' }, { dit: 't1', a: 'noe', pause: .4 }, { son: effet('vent'), v: .3 }, { attend: .7 }, { taille: 'caisse', a: 0, d: .01 }, { taille: 'boite', a: 1, d: .01 }, { va: 'boite', a: [-.85, .75, 0], d: .55 }, { attend: .55 }, { son: son('jeu-ouvre'), v: .6 }, { humeur: 'boite', est: 'pleine' }, { son: son('or'), v: .5 }, { regarde: ['noe', 'lina', 'tempete'], vers: 'boite' }, { geste: 'noe', nom: 'Surpris' }, { plan: ['boite', 'noe'], type: 'large', zoom: .95 }, { attend: 1.7 }, { humeur: ['noe', 'lina', 'tempete'], est: 'joie' }, { plan: ['noe', 'tempete'], type: 'large', zoom: .9 }, { dit: 'o2', a: 'tempete', geste: 'Hourra', pause: .4 },
      ] },
    { // 7. Le bénéfice
      ...fete, persos: { ...fond(), comptes: objet('comptes_s06', [0, -.3], { humeur: 'depenses' }), boite: objet('cagnotte_s06', [-.85, .2], { humeur: 'pleine' }), noe: eleve('noe', [-1.3, -.2], { ry: 40 }), lina: eleve('lina', [1.1, -.2], { ry: -40 }) },
      script: [
        { plan: ['comptes', 'noe', 'lina'], type: 'large', zoom: .95, avance: .1 }, { regarde: ['noe', 'lina'], vers: 'comptes' }, { attend: .3 }, { dit: 'n8', a: false, pause: .2 }, { plan: ['comptes'], type: 'large', zoom: .9, avance: .1 }, { humeur: 'comptes', est: 'recettes', retard: .8 }, { son: son('papier'), v: .4, retard: .8 }, { humeur: 'comptes', est: 'benefice', retard: 4.6 }, { son: son('etoile-2'), v: .5, retard: 4.6 }, { dit: 'n9', a: false, pause: .6 },
      ] },
    { // 8. Le phare se réveille
      ...port, persos: { phare: objet('phare_s06', [0, -1.1], { humeur: 'eteint' }), noe: eleve('noe', [-1.0, .3], { borne: 180, ry: 150 }), lina: eleve('lina', [1.0, .3], { borne: 180, ry: 210 }), crabe: bete('crabe', .62, [-.4, .6], { tetu: false, borne: 180, ry: 170 }), marin: objet('marin_s06', [0, 0], { sur: 'crabe', haut: .95 }) },
      script: [
        { taille: 'phare', a: .66, d: .01 }, { plan: [[-1.1, .3, .5], [1.1, .3, .5], [0, -1, 1.9]], type: 'large', zoom: .95, avance: .1 }, { attend: 1 }, { humeur: 'phare', est: 'allume', retard: .4 }, { son: son('etoile-3'), v: .5, retard: 1.3 }, { dit: 'n10', a: false, pause: .3 }, { son: effet('applaudissements'), v: .35 }, { geste: 'noe', nom: 'Hourra' }, { geste: 'lina', nom: 'Hourra' }, { regarde: 'noe', vers: 20 }, { regarde: 'lina', vers: -20 }, { attend: 2.2 },
      ] },
    { // 9. Le château marche
      ...port, persos: { chateau: objet('chateau_s06', [.9, -2.6, .75]), lina: eleve('lina', [-.55, .5], { borne: 180, ry: 160 }), tempete: tempete([.6, .5], { borne: 180, ry: 200 }) },
      script: [
        { fx: 'brume' }, { humeur: 'chateau', est: 'marche' }, { plan: ['lina', 'tempete', [0, .8, 1.6]], type: 'large', zoom: 1, avance: .15 }, { attend: .5 }, { dit: 'l3', a: 'chateau', geste: 'Montre', pause: .4 }, { dit: 'n11', a: false, pause: .6 }, { regarde: 'lina', vers: 'tempete' }, { attend: 1.2 }, { titre: 'À dimanche !', petit: 'Épisode 11 : les quatre masques de Dame Tempête', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
