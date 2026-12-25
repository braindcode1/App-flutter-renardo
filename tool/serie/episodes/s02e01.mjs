// Saison 2, épisode 1 : L'escalier qui descendait hier (leçon 45 : décennie, siècle, millénaire).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const portail = { decor: decor('portail-temps', .6) }, neige = { decor: decor('foret-hiver', .6) }, joie = { humeur: 'joie' }
const mamie = (p, o = {}) => gens('mamie', p, o), mam = (p, o = {}) => objet('mammouth31', p, { h: 1.5, borne: 50, tetu: false, ...o }), ech = (p, o = {}) => objet('echarpe31', p, { h: .24, tetu: false, ...o })
export default {
  titre: 'L\'escalier qui descendait hier', voix: REPLIQUES + '/s02e01', musique: musique('monde'), volume: .3,
  qui: { Narrateur: '-', Mamie: 'mamie', Mammouth: 'mam', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...portail, fondu: .6, debut: .8, persos: { esc: objet('escalier31', [0, -.5], { h: 1.7 }), lina: eleve('lina', [-1.9, .6], joie), noe: eleve('noe', [-2.6, .6]) }, // 1. La sixième marche
      script: [
        { titre: 'L\'escalier qui descendait hier', petit: 'L\'école de Riko · Saison 2 · Épisode 1', d: 3.8 }, { va: 'lina', a: [.35, .6], d: 3.2, retard: .3 }, { va: 'noe', a: [-.45, .6], d: 3.2, retard: .5 }, { plan: [[-.75, .4, 1.4], [.75, .4, 1.4]], type: 'moyen', avance: .15 }, { attend: 3.8 }, ...[0, .5, 1, 1.5, 2].map(r => ({ son: son('tampon'), v: .25, retard: r })), { dit: 'n1', a: false, pause: .4 }, { plan: ['noe', 'lina'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'S_etire', pause: .4 },
      ] },
    { ...portail, persos: { mamie: mamie([-.75, .15]), mam: mam([.45, -.1]) }, // 2. Douze écharpes
      script: [
        { regarde: 'mamie', vers: 'mam' }, { plan: ['mamie', 'mam'], type: 'moyen', avance: .15 }, { attend: 1.2 }, { plan: ['mamie', 'mam'], type: 'taille' }, { humeur: 'mamie', est: 'travaille' }, { dit: 'm1', a: 'mam', pause: .4 }, { plan: ['mam'], type: 'taille', angle: -5 }, { regarde: 'mam', vers: 'mamie' }, { dit: 'b1', a: false, pause: .5 },
      ] },
    { ...portail, persos: { mamie: mamie([-.2, .1]), mam: mam([.95, -.45]), lina: eleve('lina', [-2.2, .15]), noe: eleve('noe', [-2.8, -.3]) }, // 3. Tout le monde est entré
      script: [
        { va: 'lina', a: [-.95, .15], d: 1.1 }, { va: 'noe', a: [-1.5, -.3], d: 1.2 }, { plan: [[-1.4, .1, .9], [1, -.3, 1.3]], type: 'taille' }, { attend: 1.1 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { regarde: 'mamie', vers: 'lina' }, { dit: 'l1', a: 'mamie', geste: 'Surpris', pause: .4 }, { plan: ['lina', 'mamie'], type: 'taille' }, { humeur: 'mamie', est: 'salue' }, { humeur: 'mamie', est: 'bas', retard: 2 }, { dit: 'm2', a: 'lina', pause: .5 }, { humeur: ['lina', 'noe'], est: 'joie' },
      ] },
    { ...portail, persos: { mamie: mamie([.55, .1]), lina: eleve('lina', [-.45, .1]) }, // 4. Les doigts bleus
      script: [
        { regarde: 'lina', vers: 'mamie' }, { regarde: 'mamie', vers: 'lina' }, { plan: ['lina', 'mamie'], type: 'taille' }, { dit: 'l2', a: 'mamie', geste: 'S_Parle1', pause: .3 }, { plan: ['mamie'], type: 'taille' }, { regarde: 'mamie', vers: 0 }, { humeur: 'mamie', est: 'coeur' }, { dit: 'm3', a: false, pause: .4 }, { humeur: 'mamie', est: 'bas' }, { plan: ['lina', 'mamie'], type: 'moyen', avance: .1 }, { mot: '10 ans', sur: 'lina', d: 2.4, fond: '#cdf5b4' }, { dit: 'n2', a: false, pause: .3 }, { mot: '100 ans', sur: 'mamie', d: 2.2, fond: '#ffe07a' }, { dit: 'n3', a: false, pause: .3 },
      ] },
    { ...portail, persos: { noe: eleve('noe', [-.8, .15]), mam: mam([.4, -.15]), lina: eleve('lina', [-1.5, -.2]) }, // 5. Une mauvaise mémoire
      script: [
        { regarde: 'noe', vers: 'mam' }, { regarde: 'lina', vers: 'mam' }, { plan: [[-1.4, 0, .9], [.6, -.1, 1.3]], type: 'taille' }, { mot: '1 000 ans', sur: 'mam', d: 2.2, fond: '#ffc9a0' }, { dit: 'n4', a: false, pause: .4 }, { plan: ['mam'], type: 'taille', angle: 5 }, { regarde: 'mam', vers: 'noe' }, { dit: 'b2', a: false, pause: .5 }, { plan: [[-1.4, 0, .9], [.6, -.1, 1.3]], type: 'taille' }, { regarde: 'lina', vers: 0 }, { dit: 'l3', a: false, geste: 'Idee', pause: .4 },
      ] },
    { ...portail, persos: { mamie: mamie([-.6, .2]), mam: mam([.5, -.1]), ech: ech([-.1, .75, .3]) }, // 6. Quatre mètres
      script: [
        { regarde: 'mamie', vers: 'mam' }, { humeur: 'mamie', est: 'tend' }, { plan: ['mamie', 'mam'], type: 'taille' }, { dit: 'm4', a: 'mam', pause: .3 }, { son: son('rideau'), v: .5 }, { va: 'ech', a: [.4, .3, .55], d: .7 }, { taille: 'ech', a: 0, d: .2, retard: .6 }, { humeur: 'mam', est: 'echarpe', retard: .7 }, { humeur: 'mamie', est: 'coeur' }, { attend: 1.1 }, { plan: ['mam'], type: 'taille' }, { dit: 'b3', a: false, pause: .4 }, { fx: 'coeur', sur: 'mamie', d: 2, R: .7 }, { attend: .6 },
      ] },
    { ...neige, persos: { ech: ech([0, .35], { h: .26 }), noe: eleve('noe', [-.75, -.25], joie), lina: eleve('lina', [.75, -.25], joie) }, // 7. Dans la glace
      script: [
        { fx: 'neige' }, { plan: ['noe', 'ech', 'lina'], type: 'taille', avance: .1 }, { regarde: 'noe', vers: 'ech' }, { regarde: 'lina', vers: 'ech' }, { dit: 'n5', a: false, pause: .5 }, { fx: 'halo', sur: 'ech', y: 1.5, R: 3, d: 3.8 }, { regarde: 'noe', vers: 0 }, { regarde: 'lina', vers: 0 }, { humeur: ['lina', 'noe'], est: 'surpris' }, { dit: 's1', a: false, echo: true, pause: .4 }, { humeur: ['lina', 'noe'], est: 'joie' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 2 : le musée de la poussière', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
