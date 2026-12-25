// Saison 4, épisode 28 : L'eau du champion (leçon 346 : boire, respirer, dormir environ dix heures ; le corps récupère).
import { decor, eleve, carte, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const pre = { decor: decor('foret-printemps', .61) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e28', place, o), ...t != null ? { taille: t } : {} }), champ = (place, o = {}) => carte('vitesso', .9, place, o), nuage = (place, o = {}) => chose('vilain-nuage', .55, place, { tetu: false, borne: 60, flotte: .06, ...o })
export default {
  titre: 'L\'eau du champion', voix: REPLIQUES + '/s04e28', musique: musique('course'), volume: .26,
  qui: { Narrateur: '-', Vitesso: 'champ', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...pre, fondu: .6, debut: .8, persos: { pod: O('podium', [0, -.35]), champ: champ([0, -.35, .5], joie) }, // 1. Il a tout gagné
      script: [
        { titre: 'L\'eau du champion', petit: 'L\'école de Riko · Saison 4 · Épisode 28', d: 4 }, { son: effet('applaudissements'), v: .4 }, { geste: 'champ', nom: 'Saut_De_Joie' }, { plan: ['pod', 'champ'], type: 'moyen', avance: .2 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .3 }, { regarde: 'champ', vers: 0 }, { plan: [[0, -.35, 1.5]], type: 'moyen' }, { dit: 'v1', a: false, pause: .4 },
      ] },
    { ...pre, persos: { champ: champ([-1.3, .2]), nu: nuage([-1.35, -.55]) }, // 2. Contre un nuage
      script: [
        { regarde: 'champ', vers: 60 }, { regarde: 'nu', vers: 60 }, { plan: [[-1.4, 0, 1.2], [1.4, 0, 1.2]], type: 'moyen' }, { son: effet('compte-a-rebours'), v: .25 }, { attend: .9 }, { va: 'champ', a: [.25, .2], d: 1.4 }, { va: 'nu', a: [1.35, -.4], d: 3.2 }, { son: effet('vent'), v: .4 }, { dit: 'n2', a: false, avec: true }, { attend: 1.4 }, { va: 'champ', a: [.45, .25], d: 2 }, { mot: 'Pff… pff…', sur: 'champ', d: 1.8 }, { attend: 2.1 }, { regarde: 'nu', vers: 0 }, { son: son('or'), v: .4 }, { mot: 'Gagné.', sur: 'nu', d: 1.6, fond: '#cfefff' }, { attend: 1.9 }, { regarde: 'champ', vers: 0 }, { geste: 'champ', nom: 'Trebuche' }, { plan: ['champ'], type: 'moyen' }, { dit: 'v2', a: false, pause: .5 },
      ] },
    { ...pre, persos: { champ: champ([.55, .05]), noe: eleve('noe', [-1.9, .1]), v1: O('verre', [0, 0], { sur: 'noe', main: 'D', prise: .1 }, .8), lina: eleve('lina', [-2.5, 0]), v2: O('verre', [0, 0], { sur: 'lina', main: 'D', prise: .1 }, .8) }, // 3. Un verre d'eau
      script: [
        { va: 'noe', a: [-.3, .15], d: 1.6 }, { va: 'lina', a: [-1, .05], d: 1.6 }, { plan: ['lina', 'noe', 'champ'], type: 'taille', suit: true }, { attend: 1.6 }, { regarde: 'noe', vers: 8 }, { dit: 'o1', a: false, geste: 'S_Tend', pause: .1 }, { humeur: 'v1', est: 'vide' }, { attend: .8 }, { regarde: 'champ', vers: 'noe' }, { dit: 'n3', a: false, pause: .2 }, { regarde: 'noe', vers: 'champ' }, { regarde: 'lina', vers: 'champ' }, { geste: 'lina', nom: 'S_Tend' }, { attend: .5 },
      ] },
    { ...pre, persos: { champ: champ([0, .1]), v: O('verre', [.36, .25], {}, .7) }, // 4. C'est délicieux
      script: [
        { plan: ['champ', 'v'], type: 'moyen' }, { geste: 'champ', nom: 'Boit' }, { attend: .8 }, { humeur: 'v', est: 'vide' }, { mot: 'Glou glou glou', sur: 'champ', d: 1.6, fond: '#cfefff' }, { attend: 1.8 }, { humeur: 'champ', est: 'joie' }, { regarde: 'champ', vers: 0 }, { son: son('etoile-3'), v: .5 }, { plan: ['champ'], type: 'moyen', avance: .1 }, { dit: 'v3', a: false, geste: 'Emerveille', pause: .4 },
      ] },
    { ...pre, ton: 'soir', persos: { med: O('medaille', [.65, .05], {}, 1.05), champ: champ([.65, .1, .1]), lina: eleve('lina', [-.3, .1]), noe: eleve('noe', [-.95, 0]) }, // 5. Il se répare la nuit
      script: [
        { regarde: 'lina', vers: 'champ' }, { regarde: 'noe', vers: 'champ' }, { regarde: 'champ', vers: 'lina' }, { plan: ['noe', 'lina', 'champ'], type: 'taille' }, { geste: 'champ', nom: 'Bailler' }, { attend: .5 }, { regarde: 'lina', vers: 8 }, { dit: 'l1', a: false, geste: 'S_Parle1', pause: .3 }, { regarde: 'lina', vers: 'champ' }, { dit: 'l2', a: 'champ', geste: 'Chut', pause: .5 },
      ] },
    { ...pre, ton: 'nuit', decor: decor('foret-printemps', .61, { teinte: '#8f98d0' }), persos: { med: O('medaille', [0, 0], {}, 1.35), champ: champ([.38, .1, .13], { ry: 90, borne: 180 }) }, // 6. Dix heures
      script: [
        { regarde: 'champ', vers: 90 }, { geste: 'champ', nom: 'Dort_Couche', d: 30 }, { fx: 'lucioles' }, { plan: ['med', 'champ'], type: 'moyen', haut: .2, avance: .15 }, { mot: 'Zzz…', sur: 'champ', d: 2.5, retard: .6 }, { dit: 'n4', a: false, pause: .8 },
      ] },
    { ...pre, persos: { med: O('medaille', [.55, -.75], {}, 1.1), champ: champ([.55, .15], joie), lina: eleve('lina', [-.2, .05], joie), noe: eleve('noe', [-.85, .1], joie), nu: nuage([1.35, -.3]) }, // 7. Un centimètre de sourire
      script: [
        { regarde: 'champ', vers: 0 }, { regarde: 'nu', vers: -15 }, { regarde: 'lina', vers: 'champ' }, { regarde: 'noe', vers: 'champ' }, { geste: 'champ', nom: 'Saut_De_Joie' }, { plan: ['champ'], type: 'moyen' }, { dit: 'v4', a: false, pause: .3 }, { plan: ['noe', 'lina', 'champ', 'nu'], type: 'taille' }, { dit: 'n5', a: false, pause: .2 }, { regarde: 'noe', vers: 8 }, { dit: 'o2', a: false, geste: 'Applaudir', pause: .3 }, { dit: 's1', a: false, echo: true, pause: .4 }, { regarde: 'lina', vers: 5 }, { geste: 'lina', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 29 : le pacte de la machine', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
