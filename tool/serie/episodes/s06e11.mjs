// Saison 6, épisode 11 : Les quatre masques de Dame Tempête (leçon 237 : reconnaître les émotions).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, Y = .225, port = { decor: decor('mer', .62) }, soir = { decor: decor('mer', .62), ton: 'soir' }, quai = () => objet('quai_s06', [0, 0], { n: 34 })
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), masque = (p, o = {}) => objet('masque_s06', p, { tetu: false, borne: 60, ...o })
const duo = (p, h, q, o = {}) => ({ tempete: tempete(p, { humeur: h, ...o }), masque: masque(p, { humeur: q, ...o }) }), air = new URL('../sons/air_s06.mp3', import.meta.url).pathname
const crabe = (p, o = {}) => bete('crabe', .62, p, { tetu: false, borne: 60, ...o }), port6 = (o = {}) => objet('portrenverse_s06', [0, 0, Y], o)
export default {
  titre: 'Les quatre masques de Dame Tempête', voix: REPLIQUES + '/s06e11', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Trois masques et de la poussière
      ...port, fondu: .6, debut: .8, persos: { quai: quai(), crochets: objet('crochets_s06', [0, -.1, Y], { humeur: 'tous' }) },
      script: [
        { titre: 'Les quatre masques de Dame Tempête', petit: 'L\'école de Riko · Saison 6, épisode 11', d: 4 }, { plan: ['crochets'], type: 'large', zoom: 1.05, avance: .15 }, { attend: 4 }, { humeur: 'crochets', est: 'danse', retard: 1.2 }, { dit: 'n1', a: false, pause: .3 }, { humeur: 'crochets', est: 'colere' }, { son: air, v: .5 }, { attend: .7 }, { plan: [[-.75, 0, 1.2], [.25, 0, 1.2]], type: 'large', zoom: .8, avance: .1 }, { dit: 'n2', a: false, pause: .2 }, { humeur: 'crochets', est: 'atchoum' }, { son: air, v: .8, retard: .5 }, { fx: 'poussiere', a: [-.25, .2, 1], d: 1.4, retard: .5 }, { attend: 1.9 },
      ] },
    { // 2. Elle a rangé le port
      ...port, persos: { quai: quai(), port: port6(), socle: objet('caisse_s06', [-.15, .5, -.6]), crabeR: crabe([-.1, .55], { sur: 'socle', haut: 2.5, penche: 3.14 }), ...duo([.15, .1, .16], 'fache', 'colere'), lina: eleve('lina', [-4.2, .5, Y]), noe: eleve('noe', [-4.8, .4, Y]) },
      script: [
        { son: effet('vent'), v: .4 }, { plan: [[-1.35, 0, .9], [1.55, 0, .9]], type: 'large', zoom: .85, avance: .1 }, { attend: .5 }, { dit: 'n3', a: false, pause: .4 }, { va: 'lina', a: [-1.35, .55], d: 2.6 }, { va: 'noe', a: [-2.05, .45], d: 2.6 }, { plan: [[-1.9, .4, .8], [.4, .1, 1.2]], type: 'large', zoom: .9 }, { attend: 2.7 }, { regarde: ['lina', 'noe'], vers: 'tempete' }, { regarde: ['tempete', 'masque'], vers: 'lina' }, { plan: ['tempete'], type: 'taille', avance: .12 }, { dit: 't1', a: 'lina', pause: .2 }, { humeur: 'port', est: 'tombe' }, { plan: [[0, 0, .9], [1.4, -.5, .9]], type: 'large', zoom: .85 }, { son: son('bronze'), v: .5, retard: .5 }, { regarde: ['tempete', 'masque'], vers: 60 }, { tremble: .2, retard: .5 }, { attend: 1.6 }, { plan: ['noe', 'lina'], type: 'taille', angle: 10 }, { geste: 'noe', nom: 'Peur' }, { dit: 'n4', a: false, pause: .3 },
      ] },
    { // 3. On essaie
      ...port, persos: { quai: quai(), crochets: objet('crochets_s06', [-.1, -1.15, Y], { humeur: 'colere' }), ...duo([.75, .1, .16], 'fache', 'colere', { ry: -30 }), lina: eleve('lina', [-.35, .2, Y], { ry: 30 }), noe: eleve('noe', [-1.05, .1, Y], { ry: 30 }) },
      script: [
        { regarde: ['lina', 'noe'], vers: 'tempete' }, { regarde: ['tempete', 'masque'], vers: 'lina' }, { plan: [[-1.1, .1, .9], [.9, .1, 1.2]], type: 'large', zoom: .95 }, { dit: 'l1', a: 'tempete', geste: 'S_Tend', pause: .3 },
        { humeur: ['masque', 'crochets'], est: 'joie' }, { son: air, v: .5 }, { humeur: 'tempete', est: 'triste' }, { regarde: ['tempete', 'masque'], vers: 0 }, { plan: ['tempete'], type: 'taille', avance: .08 }, { attend: .6 }, { dit: 't2', a: false, pause: .5 }, { humeur: 'masque', est: 'glisse' }, { son: son('jeu-ouvre'), v: .5, retard: .6 }, { attend: 1.1 }, { plan: ['lina', 'tempete'], type: 'taille' }, { regarde: ['tempete', 'masque'], vers: 'lina' }, { dit: 'l2', a: 'tempete', geste: 'Non', pause: .3 },
        { humeur: ['masque', 'crochets'], est: 'peur' }, { son: air, v: .5 }, { plan: ['tempete'], type: 'taille', avance: .1 }, { attend: .6 }, { regarde: ['tempete', 'masque'], vers: 40 }, { dit: 't3', a: false, pause: .2 }, { plan: ['noe', 'lina'], type: 'taille', angle: 8 }, { dit: 'o1', a: 'tempete', geste: 'S_Parle3', pause: .4 },
      ] },
    { // 4. Celui-là lui va très bien
      ...port, persos: { quai: quai(), pluie: objet('pluie_s06', [.3, .1], { humeur: 'stop', l: 4, p: 1.6 }), crochets: objet('crochets_s06', [-.1, -1.15, Y], { humeur: 'peur' }), ...duo([.45, .1, .16], 'triste', 'peur'), lina: eleve('lina', [-.45, .2, Y], { ry: 30 }), noe: eleve('noe', [1.3, .15, Y], { ry: -30 }) },
      script: [
        { humeur: ['masque', 'crochets'], est: 'triste' }, { son: air, v: .5 }, { regarde: ['lina', 'noe'], vers: 'tempete' }, { plan: ['tempete'], type: 'taille', avance: .12 }, { attend: 1 }, { humeur: 'masque', est: 'rien', retard: 1.8 }, { humeur: 'crochets', est: 'tous', retard: 1.8 }, { dit: 'n5', a: false, pause: .4 }, { humeur: 'pluie', est: 'fine' }, { son: effet('pluie'), v: .22 }, { plan: [[-.5, .2, .9], [1.3, .1, .9]], type: 'large', zoom: .95, avance: .1 }, { attend: .6 }, { regarde: 'tempete', vers: 'lina' }, { dit: 't4', a: 'lina', pause: .5 }, { plan: ['tempete'], type: 'taille' }, { dit: 't5', a: false, pause: .5 }, { plan: ['lina', 'tempete'], type: 'taille' }, { dit: 'l3', a: 'tempete', geste: 'Coeur', pause: .4 }, { plan: [[-.75, -1.1, 1.2], [.6, -1.1, 1.2]], type: 'large', zoom: .8, avance: .1 }, { humeur: 'crochets', est: 'danse' }, { taille: 'tempete', a: 0, d: .01 }, { taille: 'lina', a: 0, d: .01 }, { taille: 'noe', a: 0, d: .01 }, { dit: 'n6', a: false, pause: .2 }, { dit: 'n7', a: false, pause: .3 },
      ] },
    { // 5. À commencer par le crabe
      ...port, persos: { quai: quai(), port: port6({ dernier: true }), socle: objet('caisse_s06', [0, .3, -.6]), crabeR: crabe([0, .3], { sur: 'socle', haut: 2.5, penche: 3.14 }), crabe: crabe([0, .3, Y]), chapeau: objet('masque_s06', [0, 0], { seul: true, sur: 'crabe', haut: .62, s: .66, humeur: 'rien' }), tempete: tempete([.85, .1, .16], { humeur: 'triste', ry: -30 }), lina: eleve('lina', [-.85, .3, Y], { ry: 40 }), noe: eleve('noe', [-1.55, .2, Y], { ry: 40 }) },
      script: [
        { taille: 'crabe', a: 0, d: .01 }, { regarde: ['lina', 'noe', 'tempete'], vers: 'crabe' }, { plan: [[-1.5, .1, .9], [1.25, .1, .9]], type: 'large', zoom: .85, avance: .1 }, { dit: 'n8', a: false, pause: .1 }, { taille: 'crabeR', a: 0, d: .01 }, { taille: 'crabe', a: 1, d: .25 }, { son: son('jeu-ouvre'), v: .5 }, { attend: .5 }, { geste: 'crabe', nom: 'Hourra' }, { geste: 'lina', nom: 'LeverLesBras' }, { geste: 'noe', nom: 'LeverLesBras' }, { humeur: 'port', est: 'debout' }, { son: son('construit'), v: .5 }, { son: son('construit'), v: .5, retard: .9 }, { plan: [[-1.75, 0, .9], [2, 0, .9]], type: 'large', zoom: .88 }, { humeur: 'tempete', est: 'content', retard: 1.6 }, { attend: 3.2 }, { humeur: 'chapeau', est: 'joie' }, { son: son('etoile-2'), v: .4 }, { plan: ['crabe', 'tempete'], type: 'taille' }, { geste: 'crabe', nom: 'Danser' }, { regarde: 'tempete', vers: 'crabe' }, { humeur: ['lina', 'noe'], est: 'joie' }, { attend: 2 },
      ] },
    { // 6. Toi, je te garde
      ...port, persos: { quai: quai(), crochets: objet('crochets_s06', [-.1, -.35, Y], { humeur: 'tous', propre: true }), tempete: tempete([1.45, .1, .16], { humeur: 'content', ry: -45 }) },
      script: [
        { plan: ['crochets', 'tempete'], type: 'large', zoom: .9, avance: .1 }, { regarde: 'tempete', vers: 'crochets' }, { attend: .5 }, { dit: 't6', a: 'crochets', pause: .5 },
      ] },
    { // 7. Là-haut
      ...soir, persos: { quai: quai(), chateau: objet('chateau_s06', [.75, -2.8, .7]), ballon: objet('ballonrouge_s06', [.95, -2.75, 3.2], { s: .75 }), lina: eleve('lina', [-1.15, .35, Y], { borne: 180, ry: 160 }), noe: eleve('noe', [-.5, .35, Y], { borne: 180, ry: 160 }), tempete: tempete([1.55, .35, .16], { borne: 180, ry: 200, humeur: 'content' }) },
      script: [
        { fx: 'brume' }, { plan: [[-1.2, .3, .6], [1.6, .3, .6], [.8, -2.5, 3.2]], type: 'large', zoom: .95, avance: .12 }, { attend: .5 }, { dit: 'o2', a: 'chateau', geste: 'MontrerEnHaut', pause: .5 }, { plan: [[.3, -2.7, 2.6], [1.3, -2.7, 3.9]], type: 'large', zoom: .75, avance: .1 }, { dit: 't7', a: false, pause: .5 }, { plan: [[-1.2, .3, .6], [1.6, .3, .6], [.8, -2.5, 3.2]], type: 'large', zoom: 1, avance: -.08 }, { regarde: 'lina', vers: 'tempete' }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 12 : le mot coincé dans la gorge', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
