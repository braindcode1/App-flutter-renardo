// Saison 4, épisode 9 : La photo du poisson volant (leçon 25 : une image peut être fabriquée ; regarder les mains, les lettres, les ombres, et demander qui l'a publiée).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const mer = { decor: decor('mer', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e09', place, o), ...t != null ? { taille: t } : {} }), echo = (place, o = {}) => objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62, ...o }), ondine = (place, o = {}) => bete('baleineau', .78, place, o), eau = (place, R = 1.2) => objet('eau_s04e03', place, { R })
export default {
  titre: 'La photo du poisson volant', voix: REPLIQUES + '/s04e09', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Noé': 'noe', Lina: 'lina', 'Écho': 'echo', Ondine: 'ondine', 'Solène': 'solene' },
  scenes: [
    { ...mer, fondu: .6, debut: .8, persos: { photo: O('photo', [.35, -.35], { humeur: 'rien' }), noe: eleve('noe', [-2.2, .1]), lina: eleve('lina', [-2.8, -.1]) }, // 1. La photo
      script: [
        { titre: 'La photo du poisson volant', petit: 'L\'école de Riko · Saison 4 · Épisode 9', d: 4 }, { plan: ['photo'], type: 'moyen', avance: .25 }, { attend: 3.4 }, { plan: ['photo'], type: 'moyen', zoom: .72, dy: .15 }, { dit: 'n1', a: false, pause: .2 }, { va: 'noe', a: [-.65, .1], d: 1.8 }, { va: 'lina', a: [-1.3, -.1], d: 1.8 }, { plan: ['lina', 'noe', 'photo'], type: 'taille', suit: true }, { attend: 1.7 }, { regarde: 'noe', vers: 'photo' }, { regarde: 'lina', vers: 'photo' }, { humeur: 'noe', est: 'surpris' }, { dit: 'o1', a: 'photo', geste: 'Surpris', pause: .3 },
      ] },
    { ...mer, persos: { filet: O('filet', [.1, .35], {}, 0), pig: bete('mouette', .45, [-.75, .1]), crabe: bete('crabe', .42, [.95, .3]), canard: bete('pelican', .7, [.15, -.35]) }, // 2. Un très grand filet
      script: [
        { regarde: 'pig', vers: 0 }, { regarde: 'crabe', vers: 0 }, { geste: 'pig', nom: 'Montre_Haut' }, { geste: 'canard', nom: 'Montre_Haut' }, { geste: 'crabe', nom: 'Peur' }, { plan: ['pig', 'canard', 'crabe'], type: 'taille' }, { mot: 'Une baleine !', sur: 'pig', d: 1.5 }, { mot: 'Au ciel !', sur: 'crabe', d: 1.4, retard: 1.4 }, { taille: 'filet', a: 1, d: .4, retard: 2.4 }, { son: son('tampon'), v: .5, retard: 2.5 }, { dit: 'n2', a: false, pause: .5 },
      ] },
    { ...mer, persos: { photo: O('photo', [.35, -.35], { humeur: 'rien' }), noe: eleve('noe', [-.65, .15]), lina: eleve('lina', [-1.35, -.05]) }, // 3. Ouvre l'œil
      script: [
        { regarde: 'noe', vers: 'photo' }, { regarde: 'lina', vers: 'photo' }, { plan: ['lina', 'noe', 'photo'], type: 'taille' }, { dit: 'n3', a: false, pause: .2 }, { humeur: 'photo', est: 'mains' }, { son: son('carte'), v: .5 }, { plan: ['photo'], type: 'moyen', zoom: .5, dx: .12, dy: -.02 }, { attend: 1.3 }, { regarde: 'noe', vers: 8 }, { humeur: 'noe', est: 'surpris' }, { plan: ['noe'], type: 'taille' }, { dit: 'o2', a: false, geste: 'Compter', pause: .1 }, { dit: 'o3', a: false, geste: 'JeNeSaisPas', pause: .3 }, { humeur: 'photo', est: 'lettres' }, { son: son('carte'), v: .5 }, { plan: ['photo'], type: 'moyen', zoom: .5, dy: .05 }, { attend: .9 }, { regarde: 'lina', vers: 8 }, { plan: ['lina'], type: 'taille' }, { dit: 'l2', a: false, geste: 'Fache', pause: .3 }, { humeur: 'photo', est: 'ombre' }, { son: son('carte'), v: .5 }, { plan: ['photo'], type: 'moyen', zoom: .72, dy: .05 }, { dit: 'l1', a: 'photo', geste: 'MontrerEnHaut', pause: .5 },
      ] },
    { ...mer, persos: { photo: O('photo', [1.2, -.6], { humeur: 'ombre' }), echo: echo([.35, .1]), lina: eleve('lina', [-.55, .1]), noe: eleve('noe', [-1.2, -.1]) }, // 4. Qui a publié cette image ?
      script: [
        { regarde: 'lina', vers: 'echo' }, { regarde: 'noe', vers: 'echo' }, { regarde: 'echo', vers: 'lina' }, { plan: ['noe', 'lina', 'echo'], type: 'taille' }, { dit: 'n4', a: false, pause: .2 }, { dit: 'n5', a: false, pause: .3 }, { humeur: 'echo', est: 'joie' }, { regarde: 'echo', vers: -10 }, { plan: ['echo'], type: 'moyen', avance: .1 }, { dit: 'e1', a: false, pause: .4 }, { regarde: 'lina', vers: 'noe' }, { regarde: 'noe', vers: 'lina' }, { plan: ['noe', 'lina'], type: 'taille' }, { mot: 'Qui, « on » ?', sur: 'lina', d: 1.5 }, { attend: 1.6 },
      ] },
    { ...mer, persos: { eau: eau([.65, -.1], 1), ondine: ondine([.65, -.1, -.9]), lina: eleve('lina', [-.45, .15]), noe: eleve('noe', [-1.1, 0]) }, // 5. Le rêve d'Ondine
      script: [
        { regarde: 'lina', vers: 'eau' }, { regarde: 'noe', vers: 'eau' }, { va: 'ondine', a: [.65, -.1, 0], d: 1.3, retard: .4 }, { fx: 'poussiere', sur: 'eau', R: .9, h: .4, n: 34, d: 2, couleur: '#dff6ff' }, { plan: ['noe', 'lina', 'eau'], type: 'taille' }, { attend: 1.8 }, { humeur: 'ondine', est: 'triste' }, { regarde: 'ondine', vers: 0 }, { plan: ['ondine'], type: 'taille', avance: .1 }, { dit: 'w1', a: false, geste: 'Timide', pause: .4 }, { gris: .25, d: 1 }, { dit: 'w2', a: false, geste: 'Triste', pause: .5 }, { gris: 0, d: 1.5 }, { regarde: 'lina', vers: 'ondine' }, { plan: ['lina', 'ondine'], type: 'taille' }, { dit: 'l3', a: 'ondine', geste: 'S_Parle2', pause: .3 }, { humeur: 'ondine', est: 'joie' }, { geste: 'ondine', nom: 'Oui_Tete' }, { attend: 1 },
      ] },
    { ...mer, persos: { eau: eau([.45, -.5], 1.5), ondine: ondine([-.25, -.5, -.95], { ...joie, borne: 60 }), lina: eleve('lina', [-1.5, .3], joie), noe: eleve('noe', [-.95, .5], joie) }, // 6. En vrai
      script: [
        { regarde: 'lina', vers: 'eau' }, { regarde: 'noe', vers: 'eau' }, { regarde: 'ondine', vers: 60 }, { geste: 'ondine', nom: 'Vole', d: 30 }, { plan: ['noe', [.75, -.4, 1.5]], type: 'moyen', avance: .1 }, { attend: 1.2 }, { va: 'ondine', a: [.4, -.5, 1.05], d: .95, retard: .6 }, { va: 'ondine', a: [1.15, -.5, -.95], d: .95, retard: 1.6 }, { fx: 'poussiere', sur: 'eau', R: 1.4, h: 1, n: 60, d: 4, couleur: '#dff6ff' }, { son: son('etoile-3'), v: .5, retard: 1.2 }, { son: effet('applaudissements'), v: .25, retard: 2.4 }, { plan: ['lina', 'noe'], type: 'taille', retard: 2.9 }, { dit: 'n6', a: false, pause: .3 }, { regarde: 'noe', vers: 10 }, { plan: ['lina', 'noe'], type: 'taille' }, { dit: 'o4', a: false, geste: 'MontrerEnBas', pause: .2 }, { va: 'ondine', a: [.55, -.45, 0], d: .9 }, { geste: 'ondine', nom: 'Saut_De_Joie', retard: .8 }, { regarde: 'ondine', vers: -5 }, { plan: ['ondine'], type: 'large', suit: true, retard: .9 }, { attend: 1 }, { dit: 'w3', a: false, pause: .4 },
      ] },
    { ...mer, ton: 'soir', persos: { photo: O('photo', [-.62, -.45], { humeur: 'rien' }), vraie: O('photo', [.62, -.45], { vraie: 1 }), lina: eleve('lina', [-1.25, .35], joie), noe: eleve('noe', [1.25, .35], joie), ondine: ondine([0, .4], joie) }, // 7. La rêvée, et la vraie
      script: [
        { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: -8 }, { regarde: 'ondine', vers: 0 }, { plan: ['photo', 'vraie'], type: 'moyen', avance: .1 }, { mot: 'Inventée', sur: 'photo', d: 3, fond: '#ffe07a' }, { mot: 'Vraie', sur: 'vraie', d: 3, retard: .5, fond: '#cdeccf' }, { attend: 2 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'ondine', y: .6, R: 3, o: .45 }, { plan: ['lina', 'ondine', 'noe'], type: 'taille', avance: -.08 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'ondine', nom: 'Coucou_Deux_Mains' }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 10 : le portrait emprunté', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
