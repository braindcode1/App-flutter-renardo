// Saison 2, épisode 15 : La cloche du village (leçon 55 : vivre au Moyen Âge).
import { decor, eleve, bete, objet, chose, son, musique, REPLIQUES } from '../commun.mjs'
import { gens } from '../gens.mjs'
const joie = { humeur: 'joie' }, ob = (n, p, h, o = {}) => objet(n, p, { h, tetu: false, ...o })
const vil = { decor: decor('moyen-age', .6) }, champ = { decor: decor('potager', .6) }, soir = { decor: decor('moyen-age', .6, { teinte: '#d9ccf5' }) }, cl = (p, o = {}) => ob('cloche45', p, 1.7, o), moi = (p, h = .3) => bete('moineau', h, p), fr = (p, o) => gens('anselme', p, o)
export default {
  titre: 'La cloche du village', voix: REPLIQUES + '/s02e15', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', 'Frère Anselme': 'fr', 'La Cloche': 'cl', 'Le Moineau': 'moi', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...vil, fondu: .6, debut: .8, persos: { cl: cl([.35, 0]), fr: fr([-.75, .25]), soupe: ob('marmite38', [-1.15, .6], .3) }, // 1. Deux soupes
      script: [
        { titre: 'La cloche du village', petit: 'L\'école de Riko · Saison 2 · Épisode 15', d: 3.8 }, { plan: [[-1.2, .2, 1.6], [1, 0, 1.6]], type: 'moyen', avance: .2 }, { regarde: 'fr', vers: 'cl' }, { regarde: 'fr', vers: 0, retard: 3 }, { attend: 3.6 }, { dit: 'n1', a: false, pause: .4 }, { plan: ['fr'], type: 'taille' }, { humeur: 'fr', est: 'surpris' }, { dit: 'a1', a: false, pause: .5 },
      ] },
    { ...champ, persos: { per: gens('perrine', [-.7, .1], { humeur: 'travaille' }), pan: ob('panier11', [-.1, .4], .3), lina: eleve('lina', [.75, .2]) }, // 2. Sans elle, le village se mélange
      script: [
        { plan: [[-1.1, .1, 1.1], [1.1, .1, 1.1]], type: 'taille', avance: .12 }, { dit: 'n2', a: false, pause: .4 }, { regarde: 'lina', vers: 0 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'PresenterAGauche', pause: .5 },
      ] },
    { ...vil, persos: { cl: cl([0, -.1]), moi: moi([.36, .02, .4], .27), lina: eleve('lina', [-1.05, .2]), noe: eleve('noe', [1.05, .2]) }, // 3. Un locataire
      script: [
        { plan: [[-.55, 0, 1.6], [.55, 0, 1.6]], type: 'taille' }, { regarde: 'moi', vers: 0 }, { dit: 'c1', a: false, pause: .5 }, { son: son('animal'), v: .4 }, { plan: [[-.15, 0, .95], [.6, 0, .95]], type: 'taille', angle: 4 }, { dit: 'z1', a: false, pause: .4 }, { plan: [[-1.25, .1, 1.5], [1.25, .1, 1.5]], type: 'taille' }, { regarde: 'lina', vers: 'cl' }, { regarde: 'noe', vers: 'cl' }, { humeur: ['lina', 'noe'], est: 'surpris' }, { attend: .9 },
      ] },
    { ...vil, persos: { cl: cl([.55, -.3], { vide: true }), arbre: ob('panier11', [-1.05, .3], .42), nid: ob('nid45', [.35, .42, .36], .22), noe: eleve('noe', [.35, .1]), moi: moi([-1.1, -.05, .0], .3) }, // 4. Comme un gâteau
      script: [
        { plan: [[-1.25, .2, 1.2], [1, 0, 1.2]], type: 'taille' }, { regarde: 'noe', vers: 0 }, { geste: 'noe', nom: 'S_Tend', d: 9 }, { dit: 'o1', a: false, pause: .3 }, { va: 'noe', a: [-.55, .2], d: 2.4 }, { va: 'nid', a: [-.55, .52, .36], d: 2.4 }, { attend: 2.5 }, { va: 'nid', a: [-1.05, .3, .36], d: .7 }, { son: son('papier'), v: .4 }, { attend: .9 }, { humeur: 'noe', est: 'joie' }, { attend: .5 },
      ] },
    { ...soir, persos: { cl: cl([.3, -.2], { vide: true }), fr: fr([-.55, .2], joie), moi: moi([1.1, .35], .3), lina: eleve('lina', [-1.15, .35], joie) }, // 5. Tout bas
      script: [
        { plan: [[-1.35, .1, 1.7], [1.25, .1, 1.7]], type: 'taille', avance: .12 }, { regarde: 'moi', vers: 'cl' }, { humeur: 'cl', est: 'sonne' }, { son: son('etoile-3'), v: .5 }, { dit: 'n3', a: false, pause: .5 }, { fx: 'halo', sur: 'cl', y: 1.6, R: 3, d: 5 }, { humeur: 'cl', est: 'sonne' }, { dit: 's1', a: false, echo: true, pause: .4 }, { regarde: 'fr', vers: 0 }, { humeur: 'fr', est: 'salue' }, { geste: 'lina', nom: 'Saluer', d: 3 }, { titre: 'À dimanche !', petit: 'Épisode 16 : le peintre qui voulait voler', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
