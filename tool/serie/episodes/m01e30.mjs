// Miamonde, saison 1, épisode 30 : La chaise du nuage (on mange mieux ensemble ; toutes les familles d'aliments ; coupe de fromage blanc aux myrtilles).
import { decor, eleve, objet, son, musique, REPLIQUES } from '../commun.mjs'
import { profM as prof, choseM as chose } from '../miamonde-assets.mjs'
const ob = (n, p, h, o = {}) => objet(n, p, { h, ...o }), joie = { humeur: 'joie' }
const nuage = (p, h = .6, o = {}) => chose('vilain-nuage', h, p, { borne: 40, tetu: false, flotte: .06, humeur: 'colere', ...o })
const lieu = { decor: decor('jardin-fleurs', .6) }, marche = { decor: decor('marche', .6) }, cuisine = { decor: decor('terrier', .6) }
export default {
  titre: "La chaise du nuage", voix: REPLIQUES + '/m01e30', musique: musique('monde'), volume: .28,
  qui: { Narrateur: '-', 'Noé': 'noe', Fadasse: 'fad', Potiron: 'pot' },
  scenes: [
    { ...lieu, fondu: .6, debut: .6, gris0: .55, persos: { gt: ob('grandetable80', [0, -1.15], 1.02), ron: ob('ronde110', [.55, .15, .35], 1.0), fad: nuage([.55, .1, .95], .7), noe: eleve('noe', [-2.5, .4]) }, // 1. Le repas volé
      script: [
        { titre: "La chaise du nuage", petit: 'Miamonde · Saison 1 · Épisode 30', d: 3.6 }, { plan: [[-1.3, 0, 2.0], [1.3, 0, 2.0]], type: 'large', avance: .15 }, { attend: 3.2 }, { dit: 'n1', a: false, pause: .3 }, { va: 'noe', a: [-.85, .4], d: 1.6 }, { attend: 1.7 }, { humeur: 'noe', est: 'ferme' }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o1', a: false, geste: 'S_Parle1', pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { dit: 'f1', a: false, pause: .4 },
      ] },
    { ...lieu, gris0: .55, persos: { gt: ob('grandetable80', [0, -1.15], 1.02), ron: ob('ronde110', [.6, .15, .5], .85), fad: nuage([.6, .3, .75], .65, { humeur: 'triste' }), noe: eleve('noe', [-.75, .4]), cui: ob('cuillere110', [-.12, .62, .45], .4) }, // 2. La cuillère
      script: [
        { regarde: 'noe', vers: 'fad' }, { taille: 'cui', a: 0, d: 0 }, { plan: [[-1.2, 0, 1.6], [1.2, 0, 1.6]], type: 'moyen', avance: .1 }, { dit: 'n2', a: false, pause: .3 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { dit: 'f3', a: false, pause: .4 }, { plan: [[-1.2, 0, 1.6], [1.2, 0, 1.6]], type: 'moyen', avance: .1 }, { taille: 'cui', a: 1, d: .5 }, { son: son('etoile-2'), v: .45 }, { fx: 'halo', sur: 'cui', y: .2, R: .9, d: 6 }, { dit: 'o2', a: false, geste: 'S_Parle2', pause: .3 }, { humeur: 'fad', est: 'surpris' }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { dit: 'f4', a: false, pause: .4 }, { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { dit: 'o5', a: false, geste: 'S_Parle2', pause: .3 }, { plan: [[-1.2, 0, 1.6], [1.2, 0, 1.6]], type: 'moyen', avance: .1 }, { dit: 's1', a: false, pause: .4 },
      ] },
    { ...cuisine, gris0: .5, persos: { pot: prof('citrouille', [-.68, -.25], joie), noe: eleve('noe', [.68, -.25], joie), tab: ob('table12', [0, .45], .55), pla: ob('coupe110', [0, .5, .535], .26) }, // La recette
      script: [
        { plan: ['noe'], type: 'taille' }, { regarde: 'noe', vers: 0 }, { fx: 'poussiere', sur: 'noe', d: 4.4, R: 1.2, h: 1, n: 60 }, { son: son('pluie', 'effets'), v: .3 }, { mot: 'Mains propres !', sur: 'noe', d: 3.6, fond: '#c9ecff' }, { dit: 'n4', a: false, pause: .3 }, { plan: [[-.8, 0, 1.35], [.8, 0, 1.35]], type: 'moyen', avance: .12 }, { panneau: ['Fromage blanc', 'Miel et vanille', 'Myrtilles', 'Physalis'] }, ...[0.3, 1.4, 5.0, 6.2].flatMap((t, i) => [{ coche: i, retard: t }, { son: son('tampon'), v: .35, retard: t }]), { dit: 'p1', a: false, geste: 'S_Parle1', pause: .4 }, { finPanneau: true }, { regarde: 'pot', vers: 'noe' }, { regarde: 'noe', vers: 'pot' }, { dit: 'p2', a: 'noe', geste: 'S_Parle2', pause: .5 },
      ] },
    { ...lieu, gris0: .55, persos: { gt: ob('grandetable80', [0, -1.15], 1.02), noe: eleve('noe', [-.6, .25], joie), fad: nuage([.6, .3, .3], .75, { humeur: 'surpris' }), com: ob('coupe110', [-.2, .75, .62], .26) }, // 3. La première bouchée du nuage
      script: [
        { regarde: 'noe', vers: 'fad' }, { regarde: 'fad', vers: 'com' }, { plan: [[-1.05, 0, 1.45], [1.15, 0, 1.45]], type: 'moyen', avance: .1 }, { dit: 'o3', a: false, geste: 'S_Parle2', pause: .3 }, { va: 'com', a: [.55, .95, .5], d: .9 }, { attend: 1 }, { taille: 'com', a: 0, d: .3 }, { son: son('etoile-3'), v: .5 }, { attend: .5 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { gris: 0, d: 4 }, { fx: 'coeur', sur: 'fad', d: 3, R: .9 }, { humeur: 'fad', est: 'joie' }, { dit: 'f5', a: false, pause: .4 }, { plan: [[-1.3, 0, 1.7], [1.3, 0, 1.7]], type: 'large', avance: .15 }, { fx: 'pluie', d: 7 }, { son: son('pluie', 'effets'), v: .3 }, { fx: 'confettis' }, { geste: 'noe', nom: 'Hourra', d: 3 }, { dit: 'n3', a: false, pause: .6 },
      ] },
    { decor: decor('jardin-fleurs', .6), ton: 'soir', persos: { gt: ob('grandetable80', [0, -1.15], 1.02), tom: prof('tomate', [-1.15, -.35], joie), pou: prof('citrouille', [1.2, -.35], joie), fra: prof('fraise', [-.62, -.75], joie), hot: prof('poire', [.62, -.75], joie), noe: eleve('noe', [-.5, .45], joie), fad: nuage([.5, .12, .5], .62, { humeur: 'content' }) }, // 4. Trente chaises
      script: [
        { plan: [[-1.4, 0, 1.75], [1.4, 0, 1.75]], type: 'large', avance: .15 }, { fx: 'lucioles' }, { regarde: 'noe', vers: 'fad' }, { regarde: ['tom', 'pou', 'fra', 'hot'], vers: 'fad' }, { dit: 'n7', a: false, pause: .4 }, { plan: ['fad'], type: 'taille' }, { regarde: 'fad', vers: 0 }, { humeur: 'fad', est: 'timide' }, { dit: 'f2', a: false, pause: .4 }, { plan: [[-1.4, 0, 1.75], [1.4, 0, 1.75]], type: 'large' }, { humeur: 'fad', est: 'joie' }, { dit: 'n8', a: false, pause: .4 }, { fx: 'confettis' }, { son: son('applaudissements', 'effets'), v: .35 }, { regarde: ['noe', 'fad', 'tom', 'pou', 'fra', 'hot'], vers: 0 }, { geste: 'noe', nom: 'Saluer', d: 3 }, { geste: ['tom', 'fra'], nom: 'Hourra', d: 3 }, { geste: ['pou', 'hot'], nom: 'Applaudit', d: 3 }, { titre: 'À table !', petit: 'Fin de la saison 1 · Ta mission : la coupe du nuage', d: 4.4 }, { attend: 4.2 },
      ] },
  ],
}
