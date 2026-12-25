// Saison 3, épisode 12 : Le doigt qui commandait la lumière (leçon 284 : l'interrupteur).
import { decor, eleve, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const nuit = { ton: 'nuit', decor: decor('ville', .6, { teinte: '#bcc4ff' }) }, chambre = { decor: decor('terrier', .57, { teinte: '#e8c9a0' }) }, noir = { ton: 'nuit', decor: decor('terrier', .57, { teinte: '#a4acf0' }) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}) => objet(n + '_s03e12', place, o), lam = (p, o = {}) => O('lampe', p, { tetu: false, borne: 40, ...o }), gro = (p, o = {}) => O('braise', p, { tetu: false, borne: 45, ...o }), table = p => objet('souche5', p, { h: .4 })
const clics = t => [[-1, 1], [t, 0], [t + .7, 1], [t + 1.4, 0], [t + 2.1, 1], [t + 2.8, 0], [t + 3.5, 1]], tac = t0 => [0, 1, 2, 3, 4, 5].map(i => ({ son: son('carte'), v: .5, retard: t0 + i * .7 }))
export default {
  titre: 'Le doigt qui commandait la lumière', voix: REPLIQUES + '/s03e12', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Lampe: 'lam', 'Grogne-Braise': 'gro', 'Amis filles': 'mei', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...nuit, fondu: .6, debut: .8, persos: { f1: O('fenetre', [-1.35, -.8], { etats: clics(5.2), ouverte: 1 }), f2: O('fenetre', [1.35, -.8], { etats: clics(9.4), mur: '#c98a7a' }), mei: eleve('mei', [-1.35, -.72, .55], joie) }, // 1. Trois clics, chaque soir
      script: [
        { titre: 'Le doigt qui commandait la lumière', petit: 'L\'école de Riko · Saison 3 · Épisode 12', d: 4 }, { plan: ['f1', 'f2'], type: 'taille', avance: .1 }, ...tac(4.4), { mot: 'Clic, clic, clic', sur: 'f1', d: 3.4, fond: '#ffe07a', retard: 4.4 }, ...tac(8.6), { mot: 'Clic, clic, clic', sur: 'f2', d: 3.4, fond: '#ffe07a', retard: 8.6 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: 3.2 }, { plan: ['mei'], type: 'taille' }, { geste: 'mei', nom: 'Hourra' }, { attend: 1.6 },
      ] },
    { ...chambre, persos: { t: table([.35, .2]), lam: lam([.35, .2, .42], { fatigue: 1 }), mei: eleve('mei', [-.55, .1]) }, // 2. Clic… rien
      script: [
        { regarde: 'mei', vers: 'lam' }, { geste: 'mei', nom: 'S_Tend' }, { son: son('tampon'), v: .4, retard: 1.8 }, { son: son('tampon'), v: .4, retard: 2.5 }, { plan: ['mei', 'lam', 't'], type: 'taille' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'lam', vers: 0 }, { plan: ['lam', 't'], type: 'moyen' }, { dit: 'a1', a: false, pause: .4 }, { regarde: 'mei', vers: 5 }, { humeur: 'mei', est: 'triste' }, { plan: ['mei'], type: 'taille' }, { dit: 'm1', a: false, geste: 'Triste', pause: .4 },
      ] },
    { ...chambre, persos: { gro: gro([2.8, .2], { fache: 1 }), lina: eleve('lina', [-.75, .1]), noe: eleve('noe', [-1.35, -.1]), mei: eleve('mei', [-1.95, .05]) }, // 3. Grogne-Braise a tout collé
      script: [
        { va: 'gro', a: [.55, .2], d: 1.8 }, { tremble: .02, d: 1.6 }, { plan: ['mei', 'noe', 'lina', 'gro'], type: 'taille', suit: true }, { humeur: ['lina', 'noe', 'mei'], est: 'surpris' }, { attend: 1.8 }, { regarde: 'gro', vers: 0 }, { plan: ['gro'], type: 'moyen', avance: .1 }, { dit: 'g1', a: false, pause: .4 }, { plan: ['lina', 'gro'], type: 'taille' }, { mot: 'Tu as peur du noir ?', sur: 'lina', d: 2 }, { regarde: 'lina', vers: 'gro' }, { geste: 'lina', nom: 'S_Parle2' }, { attend: 2.1 }, { regarde: 'gro', vers: 'lina' }, { dit: 'g2', a: false, pause: .5 }, { regarde: 'noe', vers: 0 }, { humeur: ['noe', 'lina', 'mei'], est: 'content' }, { plan: ['noe'], type: 'taille' }, { dit: 'o1', a: false, geste: 'S_Parle4', pause: .4 },
      ] },
    { ...chambre, persos: { int: O('interrupteur', [.1, 0], { etats: [[-1, 1], [5.4, 0], [8.4, 1], [13.6, 0]] }), lina: eleve('lina', [-1.7, .15]), gro: gro([1.95, .1]) }, // 4. L'interrupteur, c'est un pont
      script: [
        { regarde: 'lina', vers: 'int' }, { regarde: 'gro', vers: 'int' }, { plan: ['lina', 'int', 'gro'], type: 'taille' }, { attend: .8 }, { dit: 'l1', a: false, geste: 'PresenterADroite', pause: .5 }, { plan: [[-1.05, 0, 1.4], [1.4, 0, 1.4]], type: 'taille' }, { mot: 'Fermé', sur: 'int', d: 3, fond: '#cdeccf', retard: 1.8 }, { son: son('carte'), v: .5, retard: 1.7 }, { attend: 1.6 }, { dit: 'n3', a: false, pause: .6 }, { son: son('carte'), v: .5, retard: 2 }, { mot: 'Ouvert', sur: 'int', d: 3.4, fond: '#ffd3c4', retard: 1.8 }, { dit: 'n4', a: false, pause: .6 },
      ] },
    { ...noir, persos: { t: table([-.1, .2]), lam: lam([-.1, .2, .42], { etats: [[-1, 1], [2.6, 0]], joie: 2.6 }), lina: eleve('lina', [1.6, 0]), gro: gro([.8, .35], { peur: [2.6, 7], doux: 7, joie: 11 }), noe: eleve('noe', [-1.05, 0]), veil: { ...lam([1.0, .75], { h: .28, joie: 0 }), taille: 0 } }, // 5. Le noir est confortable
      script: [
        { regarde: 'noe', vers: 'lam' }, { regarde: 'lina', vers: 'lam' }, { regarde: 'gro', vers: 'lam' }, { plan: ['noe', 'lam', 'gro', 'lina'], type: 'taille' }, { geste: 'noe', nom: 'S_Tend' }, { attend: 2 }, { son: son('carte'), v: .7 }, { mot: 'Clic.', sur: 'lam', d: 1.2, fond: '#cfe0ff' }, { gris: .2, d: .3 }, { attend: 1 }, { plan: ['lam', 't'], type: 'moyen' }, { dit: 'a2', a: false, pause: .3 }, { regarde: 'lina', vers: 'gro' }, { plan: ['gro', 'lina'], type: 'taille' }, { dit: 'l2', a: 'gro', geste: 'Coeur', pause: .4 }, { taille: 'veil', a: 1, d: .4 }, { son: son('etoile-2'), v: .5 }, { fx: 'halo', sur: 'veil', y: .2, R: 1.4 }, { plan: ['gro', 'veil', 'lina'], type: 'taille' }, { dit: 'n5', a: false, pause: .4 }, { regarde: 'noe', vers: 0 }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Bailler', pause: .5 },
      ] },
    { ...nuit, persos: { f1: O('fenetre', [-1.35, -.8], { etats: [[-1, 0], ...clics(1.2).slice(1)], ouverte: 1 }), f2: O('fenetre', [1.35, -.8], { etats: [[-1, 0], ...clics(5.4).slice(1)], mur: '#c98a7a', ouverte: 1 }), mei: eleve('mei', [-1.35, -.72, .55]), awa: { ...eleve('awa', [1.35, -.72, .55], joie), taille: 0 } }, // 6. Bonsoir
      script: [
        { plan: ['f1', 'f2'], type: 'taille' }, ...tac(.4), ...tac(4.6), { attend: .6 }, { dit: 'n6', a: false, pause: 1.9 }, { taille: 'awa', a: 1, d: .4 }, { son: effet('porte'), v: .3 }, { regarde: 'awa', vers: 'mei' }, { regarde: 'mei', vers: 'awa' }, { humeur: 'mei', est: 'joie' }, { plan: ['mei', 'awa'], type: 'taille' }, { geste: 'awa', nom: 'Saluer' }, { geste: 'mei', nom: 'Saluer' }, { mot: 'Bonsoir !', sur: 'awa', d: 1.8, fond: '#fff3c9', retard: .6 }, { mot: 'Bonsoir !', sur: 'mei', d: 1.8, fond: '#fff3c9', retard: 1.3 }, { attend: 3 }, { fx: 'lucioles' }, { plan: ['f1', 'f2'], type: 'taille', avance: -.1 }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 13 : le pont de cuivre', d: 3 }, { geste: 'awa', nom: 'Coeur' }, { geste: 'mei', nom: 'Coeur' }, { attend: 2.8 },
      ] },
  ],
}
