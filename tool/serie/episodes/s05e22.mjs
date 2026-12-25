// Saison 5, épisode 22 : Le rendez-vous de huit heures et demie (leçon 146 : la petite aiguille dit l'heure, la grande les minutes ; sur le six, c'est la demie).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const jardin = { decor: decor('jardin-fleurs', .56) }, hor = (p, o = {}) => objet('horloge_s05e22', p, { h: 1.75, tetu: true, borne: 40, ...o }), merle = (p, o = {}) => objet('merle_s05e22', p, { h: .42, tetu: true, ...o }), bouq = (p, o = {}) => objet('bouquet_s05e22', p, { h: .34, tetu: true, ...o })
const anatole = (p, o = {}) => objet('bonhomme_s05e17', p, { h: 1.3, corps: '#4a7a5a', boutons: '#f0d9a0', cheveux: '#e8e2da', moustache: '#e8e2da', sourcils: '#c9c2b8', chapeau: 'feutre', couvre: '#6b4a34', ruban: '#ffc94a', humeur: 'content', borne: 40, tetu: false, ...o })
const eglantine = (p, o = {}) => objet('bonhomme_s05e17', p, { h: 1.24, corps: '#d9607a', boutons: '#fff3d6', cheveux: '#f3ece6', sourcils: '#c9a8a0', lunettes: '#a8447a', chapeau: 'feutre', couvre: '#f0d9a0', ruban: '#d9607a', pantalon: '#8a4a6a', souliers: '#a8447a', humeur: 'content', borne: 40, tetu: false, ...o })
export default {
  titre: 'Le rendez-vous de huit heures et demie', voix: REPLIQUES + '/s05e22', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Anatole: 'anatole', 'Églantine': 'eglantine', 'Grande aiguille': 'horloge', 'Petite aiguille': 'horloge', Lina: 'lina', 'Noé': 'noe' },
  scenes: [
    { // 1. Demain ?
      ...jardin, fondu: .6, debut: .8, persos: { anatole: anatole([-.5, 0]), eglantine: eglantine([.48, 0]), merle: merle([.02, .65], { h: .34 }) },
      script: [
        { regarde: 'anatole', vers: 'eglantine' }, { regarde: 'eglantine', vers: 'anatole' }, { titre: 'Le rendez-vous de huit heures et demie', petit: 'L\'école de Riko · Saison 5, épisode 22', d: 4 }, { plan: ['anatole', 'eglantine', 'merle'], type: 'taille', zoom: .86, avance: .12 }, { son: effet('abeille'), v: .15 }, { attend: 3.9 }, { dit: 'n1', a: false, pause: .3 }, { plan: ['anatole'], type: 'taille', zoom: .82 }, { dit: 'a1', a: 'eglantine', pause: .3 }, { plan: ['eglantine'], type: 'taille', zoom: .82 }, { humeur: 'eglantine', est: 'joie' }, { dit: 'e1', a: 'anatole', pause: .4 }, { humeur: 'eglantine', est: 'content' }, { va: 'eglantine', a: [2.7, .1], d: 1.4 }, { plan: ['anatole', 'merle'], type: 'taille', zoom: .9 }, { humeur: 'anatole', est: 'joie' }, { attend: 1.4 },
      ] },
    { // 2. Six heures
      ...jardin, persos: { horloge: hor([.42, -.3], { heure: 600 }), anatole: anatole([-2.6, .2]), bouquet: bouq([-2.35, .62, .36]) },
      script: [
        { va: 'anatole', a: [-.68, .1], d: 1.8 }, { va: 'bouquet', a: [-.43, .52, .36], d: 1.8 }, { plan: ['horloge'], type: 'taille', zoom: 1.05 }, { dit: 'n2', a: false, pause: .2 }, { plan: ['anatole', 'horloge'], type: 'taille', zoom: .9 }, { regarde: 'anatole', vers: 0 }, { dit: 'a2', a: false, pause: .4 }, { plan: ['horloge'], type: 'taille', zoom: .78 }, { humeur: 'horloge', est: 'G' }, { dit: 'g1', a: false, pause: .2 }, { humeur: 'horloge', est: 'P' }, { dit: 'p1', a: false, pause: .4 },
      ] },
    { // 3. La dispute
      ...jardin, persos: { horloge: hor([.42, -.3], { heure: 600, humeur: 'fache' }), anatole: anatole([-.68, .1]), bouquet: bouq([-.43, .52, .36]) },
      script: [
        { regarde: 'anatole', vers: 'horloge' }, { plan: ['horloge'], type: 'taille', zoom: .8 }, { humeur: 'horloge', est: 'G' }, { dit: 'g2', a: false, pause: .1 }, { humeur: 'horloge', est: 'P' }, { dit: 'p2', a: false, pause: .2 }, { humeur: 'horloge', est: 'fou' }, { humeur: 'anatole', est: 'surpris' }, { son: effet('compte-a-rebours'), v: .3 }, { plan: ['anatole', 'horloge'], type: 'taille', zoom: .9 }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'bouquet', est: 'fane' }, { humeur: 'anatole', est: 'triste' }, { regarde: 'anatole', vers: 0 }, { plan: ['anatole', 'bouquet'], type: 'taille', zoom: .82 }, { dit: 'a3', a: false, pause: .5 },
      ] },
    { // 4. Chacune son travail
      ...jardin, persos: { horloge: hor([.3, -.35], { heure: 710, humeur: 'triste' }), lina: eleve('lina', [-.72, .1]), noe: eleve('noe', [2.6, .2]) },
      script: [
        { va: 'noe', a: [1.12, .2], d: 1.4 }, { regarde: 'lina', vers: 'horloge' }, { plan: ['lina', 'horloge'], type: 'taille', zoom: .9 }, { attend: .3 }, { dit: 'l1', a: 'horloge', geste: 'MontrerEnHaut', pause: .2 }, { dit: 'c1', a: false, pause: .3 }, { humeur: 'horloge', est: 'content' }, { plan: ['horloge'], type: 'taille', zoom: .78 }, { humeur: 'horloge', est: 'P' }, { dit: 'p3', a: false, pause: .1 }, { humeur: 'horloge', est: 'G' }, { dit: 'g3', a: false, pause: .2 }, { humeur: 'horloge', est: 'h800' }, { dit: 'c2', a: false, pause: .3 }, { humeur: 'horloge', est: 'h830' }, { dit: 'n4', a: false, pause: .3 }, { plan: ['lina', 'horloge', 'noe'], type: 'taille', zoom: .86 }, { dit: 'l2', a: 'horloge', geste: 'Idee', pause: .3 }, { plan: ['horloge'], type: 'taille', zoom: .78 }, { humeur: 'horloge', est: 'G' }, { dit: 'g4', a: false, pause: .2 }, { humeur: 'horloge', est: 'P' }, { dit: 'p4', a: false, pause: .5 },
      ] },
    { // 5. Pile à l'heure
      ...jardin, persos: { horloge: hor([.05, -.75], { heure: 800, humeur: 'joie' }), anatole: anatole([-.62, .15], { humeur: 'surpris' }), bouquet: bouq([-.37, .6, .36], { fane: true }), feuille: objet('feuille_s05e22', [-.54, .2, 1.17], { h: .13, tetu: true }), escargot: objet('escargot7', [-.74, .5, .07], { h: .15, tetu: true }), eglantine: eglantine([2.6, .15]) },
      script: [
        { humeur: 'horloge', est: 'h830', retard: .8 }, { plan: ['horloge'], type: 'taille', zoom: .85 }, { dit: 'n5', a: false, pause: .2 }, { son: effet('sonnette'), v: .35 }, { mot: '8 h 30', sur: 'horloge', d: 2.6, fond: '#ffe9a8' }, { plan: ['anatole', 'horloge'], type: 'taille', zoom: .88 }, { regarde: 'anatole', vers: 0 }, { dit: 'a4', a: false, pause: .2 }, { va: 'eglantine', a: [.72, .15], d: 1.5 }, { attend: 1.5 }, { humeur: 'bouquet', est: 'frais' }, { regarde: 'eglantine', vers: 'anatole' }, { regarde: 'anatole', vers: 'eglantine' }, { humeur: 'anatole', est: 'content' }, { plan: ['anatole', 'eglantine'], type: 'taille', zoom: .86 }, { dit: 'e2', a: 'anatole', pause: .3 }, { dit: 'a5', a: 'eglantine', pause: .3 }, { regarde: 'anatole', vers: 0 }, { plan: ['anatole', 'escargot'], type: 'taille', zoom: 1.2 }, { dit: 'n6', a: false, pause: .5 },
      ] },
    { // 6. Un merle très poli
      ...jardin, persos: { banc: objet('banc5', [.05, -.35], { h: .3, l: 1.7 }), anatole: anatole([-.38, .02]), eglantine: eglantine([.42, .02]), jumelles: objet('jumelles_s05e22', [.42, .52, .42], { h: .17, tetu: true }), merle: merle([.98, .55], { h: .42 }), noe: eleve('noe', [-2.7, .3]) },
      script: [
        { regarde: 'eglantine', vers: 'merle' }, { plan: ['anatole', 'eglantine', 'merle'], type: 'taille', zoom: .86 }, { attend: .5 }, { dit: 'e3', a: false, pause: .3 }, { plan: ['merle'], type: 'taille', zoom: 1.25 }, { attend: 1.4 }, { regarde: 'anatole', vers: 'eglantine' }, { regarde: 'eglantine', vers: 'anatole' }, { plan: ['anatole', 'eglantine', 'merle'], type: 'taille', zoom: .86 }, { humeur: 'merle', est: 'ailleurs', retard: 3 }, { fx: 'coeur', sur: 'eglantine', R: .5, h: 1.1, n: 10, d: 3 }, { dit: 'n7', a: false, pause: .5 }, { va: 'noe', a: [-1.15, .4], d: 1.4 }, { dit: 'e4', a: 'anatole', pause: .3 }, { humeur: 'anatole', est: 'joie' }, { plan: ['noe', 'anatole', 'eglantine', 'merle'], type: 'taille', zoom: .84 }, { dit: 'a6', a: 'eglantine', pause: .4 }, { regarde: ['noe', 'anatole', 'eglantine'], vers: 0 }, { dit: 'o2', a: false, geste: 'Chut', pause: .3 }, { son: effet('applaudissements'), v: .25 }, { titre: 'À dimanche !', petit: 'Épisode 23 : le goûter des treize brigands', d: 2.8 }, { attend: 2.8 },
      ] },
  ],
}
