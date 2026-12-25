// Saison 5, épisode 4 : Le bal des quatre matières (leçon 220 : bois, métal, plastique, verre).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const bal = { decor: decor('scene-fete', .6), ton: 'soir' }, mat = (en, p, o = {}) => objet('matiere_s05', p, { en, h: 1, i: p[0], tetu: false, borne: 65, ...o }), verre = (p, o) => mat('verre', p, o), bois = (p, o) => mat('bois', p, o), metal = (p, o) => mat('metal', p, { h: .92, ...o }), plastique = (p, o) => mat('plastique', p, { h: .95, ...o }), laine = (p, o) => mat('laine', p, { h: .92, ...o }), tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, humeur: 'joie', ...o }), chaise = (p, o = {}) => objet('chaise_s05', p, { h: .85, ...o })
const tous = ['bois', 'verre', 'metal', 'plastique', 'laine'], regards = (L, vers) => L.map(regarde => ({ regarde, vers }))
export default {
  titre: 'Le bal des quatre matières', voix: REPLIQUES + '/s05e04', musique: musique('conte'), volume: .36,
  qui: { Narrateur: '-', Verre: 'verre', Bois: 'bois', 'Dame Tempête': 'tempete', 'Noé': 'noe', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { // 1. Le Bois danse avec le Verre
      ...bal, fondu: .6, debut: .8, persos: { bois: bois([-.34, .1], { humeur: 'danse' }), verre: verre([.34, .1], { humeur: 'danse' }), metal: metal([-1.5, -.7], { humeur: 'danse' }), plastique: plastique([1.5, -.7], { humeur: 'danse' }), laine: laine([2.3, -.3], { humeur: 'danse' }) },
      script: [
        { titre: 'Le bal des quatre matières', petit: 'L\'école de Riko · Saison 5, épisode 4', d: 4 }, { fx: 'lumieres' }, { regarde: 'bois', vers: 40 }, { regarde: 'verre', vers: -40 }, { plan: ['metal', 'bois', 'verre', 'plastique'], type: 'taille', zoom: .85, avance: .3, tourne: 14 }, { attend: 3.6 }, { plan: ['bois', 'verre'], type: 'taille', avance: .15 }, { va: 'bois', a: [-.6, .35], d: 1.6 }, { va: 'verre', a: [.1, -.1], d: 1.6 }, { dit: 'n1', a: false, pause: .3 },
        { va: 'bois', a: [-.22, .1], d: .5 }, { son: son('tampon'), v: .6, retard: .45 }, { attend: .5 }, { humeur: ['bois', 'verre'], est: 'surpris' }, { va: 'verre', a: [.5, .1], d: .35 }, { attend: .5 }, { plan: ['verre'], type: 'moyen', angle: 6 }, { dit: 'v1', a: false, pause: .2 }, { plan: ['bois'], type: 'moyen', angle: -6 }, { humeur: 'bois', est: 'triste' }, { dit: 'b1', a: false, pause: .4 }, { humeur: 'bois', est: 'content' }, { humeur: 'verre', est: 'content' }, { va: 'laine', a: [1.15, .25], d: 1.4 }, { plan: ['bois', 'verre', 'laine'], type: 'taille', zoom: .95 }, { attend: 1.5 },
      ] },
    { // 2. Dame Tempête veut des masques
      ...bal, persos: { bois: bois([-1, -.1]), verre: verre([-.5, .4]), metal: metal([.5, .4]), plastique: plastique([1, -.1]), laine: laine([0, .75]), tempete: tempete([-3.6, .5]) },
      script: [
        { son: effet('vent'), v: .5 }, { va: 'tempete', a: [0, -.75], d: 2 }, { plan: ['tempete'], type: 'moyen', suit: true }, { attend: 2 }, { plan: ['verre', 'tempete', 'metal'], type: 'taille', zoom: .95 }, ...regards(tous, 'tempete'), { regarde: 'tempete', vers: 0 }, { dit: 'd1', a: false, pause: .1 }, { gris: .3, d: .4 }, { fx: 'lumieres' }, { son: son('jeu-ouvre') }, { humeur: tous, est: 'masque' }, { attend: .5 }, { gris: 0, d: .6 }, ...regards(tous, 0), { plan: ['bois', 'verre', 'metal', 'plastique', 'laine'], type: 'taille', zoom: .9, avance: .15 }, { humeur: tous, est: 'surpris' }, { attend: .8 }, { dit: 'n2', a: false, pause: .4 },
        { plan: ['verre'], type: 'moyen', avance: .1 }, { regarde: 'verre', vers: -40 }, { regarde: 'verre', vers: 40, retard: 1 }, { attend: 1.8 }, { regarde: 'verre', vers: 0 }, { dit: 'v2', a: false, pause: .6 }, { plan: ['tempete'], type: 'moyen' }, { humeur: 'tempete', est: 'triste' }, { attend: 1.3 },
      ] },
    { // 3. Lina et Noé mènent l'enquête
      ...bal, persos: { bois: bois([-.6, .05], { masque: true }), verre: verre([-.05, -.6], { masque: true }), metal: metal([.95, .05], { masque: true }), plastique: plastique([.75, -.75], { masque: true }), laine: laine([.2, .4], { masque: true }), lina: eleve('lina', [-3.4, .3]), noe: eleve('noe', [-4.1, .1]) },
      script: [
        { va: 'lina', a: [-1.75, .3], d: 1.8 }, { va: 'noe', a: [-2.4, .1], d: 2 }, { plan: ['noe', 'lina', 'bois'], type: 'taille' }, { attend: 1.4 }, { dit: 'l4', a: 'bois', geste: 'Coucou', pause: .2 }, { dit: 'l1', a: 'noe', geste: 'Idee', pause: .3 },
        { regarde: 'lina', vers: 0 }, ...regards(tous, 0), { plan: ['bois', 'verre', 'metal', 'plastique', 'laine'], type: 'taille', zoom: .9, tourne: 10 }, { dit: 'n3', a: false, pause: .4 },
        { plan: ['lina', 'bois'], type: 'taille', angle: 6 }, { va: 'noe', a: [-1.22, .05], d: 1 }, { va: 'lina', a: [-1.8, .4], d: .8 }, { attend: .9 }, { regarde: 'noe', vers: 'bois' }, { plan: ['noe', 'bois'], type: 'taille' }, { geste: 'noe', nom: 'S_Tend' }, { attend: .5 }, { son: son('tampon'), v: .8 }, { attend: 1.1 }, { humeur: 'bois', est: 'joie' }, { regarde: 'bois', vers: -35 }, { dit: 'b2', a: false, pause: .1 }, { humeur: 'bois', est: 'nu' }, { son: son('carte') }, { mot: 'Bois', sur: 'bois', d: 3, fond: '#ffe0b8' }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { // 4. Le Verre se reconnaît
      ...bal, persos: { bois: bois([-1.25, -.4]), verre: verre([0, 0], { masque: true }), metal: metal([1.25, -.45], { masque: true }), lina: eleve('lina', [.75, .3]), noe: eleve('noe', [-.8, .3]) },
      script: [
        { regarde: 'noe', vers: 'verre' }, { regarde: 'lina', vers: 'verre' }, { regarde: 'verre', vers: 0 }, { plan: ['noe', 'verre', 'lina'], type: 'taille', avance: .1 }, { geste: 'noe', nom: 'Reflechir' }, { attend: 1.4 }, { dit: 'o4', a: 'lina', geste: 'Idee', pause: .1 }, { humeur: 'verre', est: 'nu' }, { son: son('carte') }, { attend: .9 }, { plan: ['noe', 'verre', 'lina'], type: 'taille', angle: -10, avance: .12 }, { dit: 'o1', a: 'verre', geste: 'S_Tend', pause: .3 }, { dit: 'n4', a: false, pause: .1 }, { plan: ['verre'], type: 'moyen', avance: .15 }, { humeur: 'verre', est: 'surpris' }, { attend: .7 }, { son: son('jeu-ouvre'), v: .6 }, { mot: 'Verre', sur: 'verre', d: 3, fond: '#d9f4ff' }, { humeur: 'verre', est: 'joie' }, { attend: .5 }, { dit: 'v3', a: false, pause: .4 },
        { plan: ['noe', 'verre', 'lina'], type: 'taille' }, { mot: 'Vrai ou faux ?', sur: 'verre', d: 2.6, fond: '#fff3bf' }, { humeur: 'verre', est: 'surpris' }, { dit: 'n7', a: false, pause: .4 }, { humeur: 'verre', est: 'triste' }, { dit: 'l3', a: 'noe', geste: 'Non_Doigt', pause: .3 }, { humeur: 'verre', est: 'content' }, { attend: .5 },
      ] },
    { // 5. Le Métal et le Plastique
      ...bal, persos: { metal: metal([-.55, -.1], { masque: true }), plastique: plastique([.55, -.1], { masque: true }), laine: laine([1.5, -.4], { masque: true }), lina: eleve('lina', [-1.6, .2]), noe: eleve('noe', [2.4, .1]) },
      script: [
        { regarde: 'metal', vers: 25 }, { regarde: 'plastique', vers: -25 }, { regarde: 'lina', vers: 'metal' }, { regarde: 'noe', vers: 'laine' }, { plan: ['lina', 'metal', 'plastique'], type: 'taille' }, { dit: 'l2', a: 'metal', geste: 'S_Tend', pause: .2 }, { plan: ['metal', 'plastique'], type: 'taille', avance: .12 }, { humeur: 'metal', est: 'nu' }, { son: son('jeu-ouvre'), v: .6 }, { mot: 'Métal', sur: 'metal', d: 4, fond: '#dfe6ee' }, { humeur: 'plastique', est: 'nu', retard: 1.3 }, { son: son('carte'), retard: 1.3 }, { dit: 'n6', a: false, pause: .2 }, { mot: 'Plastique', sur: 'plastique', d: 2.6, fond: '#ffd6e6' }, { humeur: ['metal', 'plastique'], est: 'joie' }, { attend: 1.4 },
        { plan: ['laine', 'noe'], type: 'taille' }, { va: 'noe', a: [2.05, -.1], d: .7 }, { attend: .9 }, { humeur: 'noe', est: 'surpris' }, { dit: 'o6', a: 'laine', geste: 'JeNeSaisPas', pause: .1 }, { humeur: 'laine', est: 'nu' }, { son: son('carte') }, { mot: 'Laine', sur: 'laine', d: 2.4, fond: '#fff3d9' }, { humeur: 'laine', est: 'joie' }, { attend: 1 }, { humeur: 'noe', est: 'joie' }, { dit: 'o3', a: 'laine', geste: 'Rire', pause: .3 },
      ] },
    { // 6. De nouveaux couples, et une Tempête qui pleure un peu
      ...bal, persos: { verre: verre([-.5, .1]), laine: laine([.5, .1]), bois: bois([1.9, -.3]), chaise: chaise([2.7, -.3]), tempete: tempete([-2.3, -.3], { humeur: 'triste' }) },
      script: [
        { regarde: 'verre', vers: 40 }, { regarde: 'laine', vers: -40 }, { plan: ['verre', 'laine'], type: 'taille', avance: .1 }, { va: 'verre', a: [-.36, .1], d: 1 }, { humeur: 'laine', est: 'joie' }, { dit: 'v4', a: false, pause: .4 }, { plan: ['bois', 'chaise'], type: 'taille' }, { regarde: 'bois', vers: 40 }, { attend: .4 }, { dit: 'b3', a: false, pause: .3 }, { humeur: 'bois', est: 'danse' }, { va: 'chaise', a: [2.7, -.3, .12], d: .3 }, { va: 'chaise', a: [2.7, -.3, 0], d: .3, retard: .4 }, { attend: 1.4 },
        { plan: ['tempete'], type: 'moyen', angle: 8 }, { attend: .7 }, { dit: 'd2', a: false, pause: .5 }, { fx: 'halo', sur: 'tempete', y: .6, R: 2 }, { dit: 's1', a: false, echo: true, pause: .3 }, { humeur: 'tempete', est: 'joie' }, { attend: 1.2 },
      ] },
    { // 7. Le bal, jusqu'au matin
      ...bal, persos: { verre: verre([-.4, .25], { humeur: 'danse' }), laine: laine([.4, .25], { humeur: 'danse' }), bois: bois([.9, -.35], { humeur: 'danse' }), chaise: chaise([1.4, -.6]), metal: metal([-.9, -.35], { humeur: 'danse' }), plastique: plastique([-1.35, -.8], { humeur: 'danse' }), tempete: tempete([0, -1]), lina: eleve('lina', [-1.3, .5], { humeur: 'joie' }), noe: eleve('noe', [1.3, .5], { humeur: 'joie' }) },
      script: [
        { regarde: 'verre', vers: 40 }, { regarde: 'laine', vers: -40 }, { plan: ['noe'], type: 'taille' }, { dit: 'o5', a: false, geste: 'Danse_Twist', pause: .2 }, { plan: ['lina', 'verre', 'laine', 'noe'], type: 'taille', zoom: .88, avance: .15, tourne: 12 }, { fx: 'lumieres' }, { geste: 'lina', nom: 'Danse_Bras_En_Lair' }, { geste: 'noe', nom: 'Danse_Twist' }, { dit: 'o2', a: false, pause: .2 }, { attend: 2.4 },
        { plan: ['verre', 'laine'], type: 'taille', avance: .15 }, { va: 'laine', a: [.24, .3], d: .4 }, { attend: .4 }, { va: 'laine', a: [.4, .25], d: .4 }, { dit: 'n8', a: false, pause: .3 }, { va: 'laine', a: [.24, .3], d: .3 }, { attend: .5 }, ...regards(['verre', 'laine'], 0), { plan: ['lina'], type: 'moyen' }, { dit: 'l6', a: false, geste: 'Applaudir', pause: .2 }, { titre: 'À dimanche !', petit: 'Épisode 5 : l\'orange qui apprend à nager', d: 3 }, { plan: ['lina', 'verre', 'laine', 'noe'], type: 'taille', zoom: .85 }, { attend: 3 },
      ] },
  ],
}
