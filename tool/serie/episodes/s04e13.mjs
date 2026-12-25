// Saison 4, épisode 13 : Les trois gouttes (leçon 257 : en peinture, rouge, jaune et bleu sont les couleurs primaires ; on ne peut pas les fabriquer en mélangeant).
import { decor, eleve, prof, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const forge = { decor: decor('forge', .57) }, joie = { humeur: 'joie' }, JA = '#ffcf1e', BL = '#2f6fe8', RO = '#e8302f'
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e13', place, o), ...t != null ? { taille: t } : {} }), goutte = (couleur, place, o = {}, t) => O('goutte', place, { couleur, tetu: false, borne: 45, ...o }, t), braise = (place, o = {}) => O('grogne', place, { tetu: false, borne: 45, ...o }), tomate = (place, o = {}) => O('tomate', place, { h: .42, ...o })
export default {
  titre: 'Les trois gouttes', voix: REPLIQUES + '/s04e13', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', Aubergina: 'aub', 'Grogne-Braise': 'braise', Lina: 'lina', 'Noé': 'noe', 'Solène': 'solene' },
  scenes: [
    { ...forge, gris0: 1, fondu: .6, debut: .8, persos: { tab: O('tableau', [.45, -.45], { humeur: 'gris' }), tom: tomate([-.35, .35]), aub: prof('aubergine', [-1.7, .05]) }, // 1. Un matin gris
      script: [
        { titre: 'Les trois gouttes', petit: 'L\'école de Riko · Saison 4 · Épisode 13', d: 4 }, { plan: ['tab', 'tom'], type: 'large', avance: .25 }, { attend: 3.4 }, { plan: ['tom'], type: 'large', retard: 3.6 }, { dit: 'n1', a: false, pause: .2 }, { va: 'aub', a: [-.85, .05], d: 1.2 }, { plan: ['aub', 'tab'], type: 'taille', suit: true }, { attend: 1.2 }, { regarde: 'aub', vers: 10 }, { dit: 'a1', a: false, geste: 'Surpris', pause: .4 },
      ] },
    { ...forge, gris0: 1, persos: { braise: braise([0, 0], { humeur: 'fache' }), noe: eleve('noe', [-1.9, .15]), lina: eleve('lina', [-2.5, 0]) }, // 2. Grogne-Braise
      script: [
        { regarde: 'braise', vers: 0 }, { plan: ['braise'], type: 'moyen', avance: .12 }, { tremble: .02, d: .6 }, { son: son('tampon'), v: .6 }, { attend: .7 }, { dit: 'g1', a: false, pause: .4 }, { va: 'noe', a: [-.85, .15], d: 1.3 }, { va: 'lina', a: [-1.5, 0], d: 1.3 }, { plan: ['lina', 'noe', 'braise'], type: 'taille', suit: true }, { regarde: 'braise', vers: 'noe' }, { attend: 1.3 }, { va: 'braise', a: [2.6, -.2], d: 2 }, { attend: .5 }, { regarde: 'noe', vers: 8 }, { plan: ['noe'], type: 'taille', retard: .5 }, { attend: .5 }, { dit: 'o1', a: false, geste: 'S_Parle4', pause: .4 },
      ] },
    { ...forge, gris0: .75, persos: { ja: goutte(JA, [-.15, .4], {}, 0), bl: goutte(BL, [.35, .4], { k: 2 }, 0), lina: eleve('lina', [-.75, .05]), aub: prof('aubergine', [.95, -.05]) }, // 3. Le jaune, le bleu…
      script: [
        { regarde: 'lina', vers: 'ja' }, { regarde: 'aub', vers: 'ja' }, { plan: ['lina', 'ja', 'bl', 'aub'], type: 'taille' }, { taille: 'ja', a: .9, d: .4, retard: .4 }, { taille: 'bl', a: .9, d: .4, retard: 1.1 }, { son: son('etoile-1'), v: .4, retard: .4 }, { son: son('etoile-2'), v: .4, retard: 1.1 }, { attend: 1.9 }, { regarde: 'aub', vers: -8 }, { plan: ['ja', 'bl'], type: 'moyen' }, { mot: 'Le rouge ?', sur: 'bl', d: 1.5, retard: 2, fond: '#ffd0cb' }, { dit: 'n2', a: false, pause: .3 }, { regarde: 'lina', vers: 8 }, { plan: ['lina'], type: 'taille' }, { dit: 'l1', a: false, geste: 'Compter', pause: .4 },
      ] },
    { ...forge, gris0: .75, persos: { tab: O('tableau', [.55, -.45], { humeur: 'gris' }), tom: tomate([-.35, .4], { humeur: 'gris' }), noe: eleve('noe', [-1, .05]) }, // 4. Du vert, et une tomate vexée
      script: [
        { regarde: 'noe', vers: 'tab' }, { plan: ['noe', 'tom', 'tab'], type: 'taille' }, { gris: .4, d: 2 }, { humeur: 'tab', est: 'vert' }, { humeur: 'tom', est: 'vert' }, { son: son('construit'), v: .4 }, { fx: 'poussiere', sur: 'tab', R: 1, h: 1.2, n: 40, d: 2.5, couleur: '#9be86a' }, { dit: 'n4', a: false, avec: true }, { attend: 3.2 }, { plan: ['tom'], type: 'large', avance: .1 }, { attend: 2.6 }, { plan: ['noe', 'tom', 'tab'], type: 'taille' }, { dit: 'n3', a: false, pause: .4 },
      ] },
    { ...forge, gris0: .4, persos: { braise: braise([.6, -.05], { humeur: 'triste' }), ro: goutte(RO, [.12, .4], {}, 0), lina: eleve('lina', [-1.9, .1]) }, // 5. De mon rouge à moi ?
      script: [
        { regarde: 'braise', vers: -10 }, { plan: ['braise'], type: 'moyen' }, { taille: 'ro', a: .9, d: .4, retard: .4 }, { attend: .9 }, { dit: 'g2', a: false, pause: .3 }, { va: 'lina', a: [-.55, .1], d: 1.5 }, { plan: ['lina', 'ro', 'braise'], type: 'taille', suit: true }, { attend: 1.4 }, { regarde: 'lina', vers: 'braise' }, { regarde: 'braise', vers: 'lina' }, { dit: 'l2', a: 'braise', geste: 'S_Parle1', pause: .4 }, { regarde: 'braise', vers: -6 }, { plan: ['braise'], type: 'moyen', avance: .12 }, { dit: 'g3', a: false, pause: .4 }, { humeur: 'braise', est: 'joie' }, { va: 'ro', a: [-.12, .45], d: .6 }, { son: son('etoile-3'), v: .5 }, { fx: 'coeur', sur: 'ro', y: .4, d: 1.6 }, { plan: ['lina', 'ro', 'braise'], type: 'taille' }, { attend: 1.4 },
      ] },
    { ...forge, gris0: .4, persos: { tab: O('tableau', [.35, -.6], { humeur: 'vert' }), ro: goutte(RO, [-.35, .55], { joie: 0 }, .7), ja: goutte(JA, [.05, .6], { joie: 0, k: 1 }, .7), bl: goutte(BL, [.45, .55], { joie: 0, k: 2 }, .7), aub: prof('aubergine', [-.85, 0]), tom: tomate([1.1, .3], { humeur: 'vert' }) }, // 6. Les couleurs reviennent
      script: [
        { regarde: 'aub', vers: 'ja' }, { plan: ['aub', 'ro', 'ja', 'bl', 'tab'], type: 'taille' }, { dit: 'a2', a: false, geste: 'Coeur', pause: .2 }, { gris: 0, d: 2.5 }, { humeur: 'tab', est: 'tout' }, { humeur: 'tom', est: 'tout' }, { eclat: true }, { son: son('etoile-3'), v: .5 }, { fx: 'lumieres', n: 6, sur: 'tab', R: 1.1, y: 1.4, d: 3 }, { plan: ['tab', 'tom'], type: 'moyen', avance: .15 }, { dit: 'n5', a: false, pause: .4 },
      ] },
    { ...forge, persos: { tab: O('tableau', [1.35, -.7], { humeur: 'tout' }), braise: braise([.55, 0], { humeur: 'joie', joie: 0 }), lina: eleve('lina', [-.8, 0], joie), noe: eleve('noe', [-.2, .1], joie), aub: prof('aubergine', [-1.45, -.1], joie), tom: tomate([-1, .6], { humeur: 'tout', joie: 0 }) }, // 7. Un matin
      script: [
        { regarde: 'noe', vers: 'braise' }, { regarde: 'lina', vers: 'braise' }, { plan: ['aub', 'lina', 'noe', 'braise'], type: 'taille', avance: .1 }, { mot: 'Oh, que tu es rouge !', sur: 'noe', d: 1.9, fond: '#ffd0cb' }, { attend: 1 }, { dit: 'o2', a: 'braise', geste: 'DeuxPouces', pause: .3 }, { regarde: 'braise', vers: 0 }, { plan: ['braise'], type: 'moyen' }, { attend: 1.2 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'braise', y: .6, R: 3, o: .5, couleur: '#ff9a4a' }, { regarde: 'lina', vers: 5 }, { regarde: 'noe', vers: 5 }, { plan: ['aub', 'lina', 'noe', 'braise'], type: 'taille', avance: -.08 }, { dit: 'n6', a: false, pause: .3 }, { dit: 's1', a: false, echo: true, pause: .5 }, { geste: 'noe', nom: 'Hourra' }, { titre: 'À dimanche !', petit: 'Épisode 14 : le violet qui n\'existait pas', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
