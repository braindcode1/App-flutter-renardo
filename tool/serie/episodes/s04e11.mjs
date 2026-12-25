// Saison 4, épisode 11 : L'écran sans fond (leçon 27 : on choisit un temps avec ses parents ; le corps a besoin de bouger, de lire, de dormir).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const terrier = { decor: decor('terrier', .57) }, soir = { ton: 'soir', decor: decor('terrier', .57, { teinte: '#b9a6c8' }) }, dehors = { ton: 'soir', decor: decor('foret-automne', .6, { teinte: '#ffd2a0' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e11', place, o), ...t != null ? { taille: t } : {} }), ballon = (place, o = {}) => O('ballon', place, { tetu: false, borne: 45, ...o }), ecran = (place, o = {}) => O('ecran', place, { tetu: false, borne: 30, ...o })
export default {
  titre: 'L\'écran sans fond', voix: REPLIQUES + '/s04e11', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Écran': 'ecran', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...terrier, fondu: .6, debut: .8, persos: { hor: O('horloge', [1.35, -.65]), ecran: ecran([.45, -.1], { humeur: 'film' }), noe: eleve('noe', [-.6, .15], joie) }, // 1. Un tout petit épisode
      script: [
        { titre: 'L\'écran sans fond', petit: 'L\'école de Riko · Saison 4 · Épisode 11', d: 4 }, { regarde: 'ecran', vers: -20 }, { regarde: 'noe', vers: 'ecran' }, { plan: ['noe', 'ecran', 'hor'], type: 'taille', avance: .15 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { plan: ['hor'], type: 'moyen', zoom: .9 }, { son: son('carte'), v: .3 }, { son: son('carte'), v: .3, retard: 1 }, { attend: 1.7 }, { humeur: 'ecran', est: 'parle' }, { regarde: 'ecran', vers: -8 }, { plan: ['ecran'], type: 'moyen', avance: .1 }, { dit: 'k1', a: false, pause: .2 }, { regarde: 'noe', vers: 10 }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'LeverLesBras', pause: .3 },
      ] },
    { ...terrier, persos: { hor: O('horloge', [.05, -.35], { dure: 3 }), ecran: ecran([1.05, 0], { humeur: 'film' }), noe: eleve('noe', [-.8, .15]) }, // 2. Dix-sept heures, dix-sept heures, vingt heures
      script: [
        { regarde: 'noe', vers: 'ecran' }, { regarde: 'ecran', vers: -25 }, { plan: ['noe', 'hor', 'ecran'], type: 'taille', avance: .1 }, { dit: 'n2', a: false, avec: true }, { attend: 3.4 }, { humeur: 'hor', est: 'file' }, { son: effet('compte-a-rebours'), v: .25 }, { plan: ['hor'], type: 'moyen', zoom: .8 }, { attend: 3 }, { humeur: 'ecran', est: 'miam' }, { regarde: 'ecran', vers: 0 }, { plan: ['ecran'], type: 'moyen' }, { attend: 1.2 }, { humeur: 'ecran', est: 'parle' }, { dit: 'k2', a: false, pause: .4 },
      ] },
    { ...dehors, persos: { bal: ballon([0, .1], { humeur: 'degonfle' }) }, // 3. Le ballon attendait
      script: [
        { regarde: 'bal', vers: 0 }, { son: effet('vent'), v: .3 }, { plan: ['bal'], type: 'large', avance: .3 }, { dit: 'n3', a: false, pause: .7 },
      ] },
    { ...soir, persos: { ecran: ecran([.85, -.15], { humeur: 'faim' }), hor: O('horloge', [1.7, -.6], { humeur: 'vingt' }), noe: eleve('noe', [0, .1]), lina: eleve('lina', [-1.7, .1]), bal: ballon([-2.2, .5], { mou: 1 }) }, // 4. Où est passé mon après-midi ?
      script: [
        { regarde: 'noe', vers: 8 }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'gros', avance: .1 }, { dit: 'o2', a: false, geste: 'JeNeSaisPas', pause: .2 }, { dit: 'o3', a: false, geste: 'Bailler', pause: .2 }, { va: 'lina', a: [-.75, .1], d: 1.3 }, { va: 'bal', a: [-.35, .55], d: 1.7 }, { plan: ['lina', 'noe', 'bal'], type: 'taille', suit: true }, { attend: 1.6 }, { regarde: 'noe', vers: 'bal' }, { regarde: 'lina', vers: 'noe' }, { regarde: 'bal', vers: 10 }, { humeur: 'noe', est: 'triste' }, { plan: ['bal'], type: 'moyen' }, { attend: 1 }, { panneau: ['L\'écran', 'Dehors', 'Lire', 'Les copains'] }, { plan: ['lina', 'noe', 'ecran'], type: 'taille' }, { dit: 'n4', a: false, pause: .1 }, { finPanneau: true }, { dit: 'n5', a: false, pause: .3 },
      ] },
    { ...soir, persos: { sab: O('sablier', [.12, .35], { dure: 11 }, 0), ecran: ecran([.95, -.1], { humeur: 'faim' }), lina: eleve('lina', [-.35, .05]), noe: eleve('noe', [-1.05, .1]) }, // 5. On choisit un temps
      script: [
        { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { taille: 'sab', a: 1, d: .4, retard: .3 }, { son: son('construit'), v: .4, retard: .3 }, { plan: ['noe', 'lina', 'sab'], type: 'taille' }, { dit: 'l1', a: 'noe', geste: 'S_Parle3', pause: .2 }, { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: 'sab' }, { plan: ['sab', 'lina'], type: 'taille', avance: .1 }, { dit: 'n6', a: false, pause: .3 }, { humeur: 'ecran', est: 'carre' }, { regarde: 'ecran', vers: 0 }, { plan: ['ecran'], type: 'moyen', avance: .1 }, { dit: 'k3', a: false, pause: .2 }, { humeur: 'ecran', est: 'dort' }, { son: son('rideau'), v: .4 }, { attend: 1.4 },
      ] },
    { ...dehors, persos: { bal: ballon([0, .45], { humeur: 'degonfle', mou: 0 }), lina: eleve('lina', [-.65, 0], joie), noe: eleve('noe', [.65, 0], joie) }, // 6. La couleur d'un abricot
      script: [
        { regarde: 'lina', vers: 'bal' }, { regarde: 'noe', vers: 'bal' }, { plan: ['lina', 'bal', 'noe'], type: 'taille' }, { dit: 'l3', a: 'bal', geste: 'S_Tend', pause: .1 }, { humeur: 'bal', est: 'regonfle' }, { son: son('jeu-ouvre'), v: .5 }, { attend: .6 }, { humeur: 'bal', est: 'joie' }, { regarde: 'bal', vers: 0 }, { plan: ['bal'], type: 'large' }, { attend: 1 }, { dit: 'l2', a: false, avec: true }, { va: 'bal', a: [2.6, .5], d: 2.2 }, { va: 'noe', a: [1.9, .1], d: 2.4, retard: .3 }, { va: 'lina', a: [1.2, -.1], d: 2.6, retard: .4 }, { plan: ['lina', 'noe', 'bal'], type: 'moyen', suit: true }, { dit: 'o4', a: false, pause: 0 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'noe', y: 1, R: 4.5, o: .5, couleur: '#ffb060' }, { attend: 1.5 }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: -5 }, { regarde: 'bal', vers: -10 }, { plan: ['lina', 'noe', 'bal'], type: 'taille', suit: true, avance: -.1 }, { dit: 'n7', a: false, pause: .4 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 12 : Écho et le chagrin', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
