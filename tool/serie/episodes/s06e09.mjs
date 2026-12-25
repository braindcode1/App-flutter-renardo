// Saison 6, épisode 9 : Le banc à deux places (leçon 385 : partager et aider, donner son temps).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, jardin = { decor: decor('jardin-fleurs', .6) }, vue = { decor: decor('mer', .6) }, Y = .27
const crabe = (p, o = {}) => bete('crabe', .62, p, { tetu: false, borne: 50, ...o }), marin = () => objet('marin_s06', [0, 0], { sur: 'crabe', haut: .95 })
const banc = (h, o = {}) => ({ banc: objet('banc_s06', [0, 0], { humeur: h, ...o }) }), tasses = (z = .1) => ({ t1: objet('tasse_s06', [-.1, z, Y], { c: '#ff8f6b' }), t2: objet('tasse_s06', [.1, z, Y], { c: '#ffd23f' }) })
const assis = (o = {}) => ({ crabe: crabe([-.4, -.02, .14], o), marin: marin() }), lina = (o = {}) => eleve('lina', [.42, .08], { assis: true, borne: 30, tetu: false, ...o })
const dos = 180   // vus de dos : le banc regarde la haie
const cote = (o = {}, h = 'pleine') => ({ haie: objet('haie_s06', [0, -1.5], { humeur: h, l: 7, H: 1.95, trou: [0, 1.12, .72] }), banc: objet('banc_s06', [0, .3], { borne: 180, ry: dos, humeur: 'u4' }), crabe: crabe([.4, .32, .14], { borne: 180, ry: dos }), marin: marin(), lina: eleve('lina', [-.42, .22], { assis: true, ry: dos, borne: 180, tetu: false }), ...o })
export default {
  titre: 'Le banc à deux places', voix: REPLIQUES + '/s06e09', musique: musique('conte'), volume: .3,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', 'Solène': 'solene' },
  scenes: [
    { // 1. Deux places, deux tasses
      ...jardin, fondu: .6, debut: .8, persos: { ...banc('u0'), crabe: crabe([2.6, .55], { ry: -90 }), marin: marin(), t1: objet('tasse_s06', [-.1, .1, Y], { c: '#ff8f6b' }), t2: objet('tasse_s06', [.1, .1, Y], { c: '#ffd23f' }) },
      script: [
        { taille: 't1', a: 0, d: .01 }, { taille: 't2', a: 0, d: .01 }, { titre: 'Le banc à deux places', petit: 'L\'école de Riko · Saison 6, épisode 9', d: 4 }, { plan: ['banc'], type: 'large', zoom: 1.25, avance: .2 }, { attend: 4 }, { dit: 'n1', a: false, pause: .3 }, { va: 'crabe', a: [-.4, .55], d: 3 }, { plan: ['banc', 'crabe'], type: 'large', zoom: 1.1 }, { attend: 3.1 }, { va: 'crabe', a: [-.4, -.02, .14], d: .7 }, { regarde: 'crabe', vers: 0 }, { attend: .9 }, { taille: 't1', a: 1, d: .3 }, { son: son('jeu-ouvre'), v: .3 }, { taille: 't2', a: 1, d: .3, retard: .7 }, { son: son('jeu-ouvre'), v: .3, retard: .7 }, { plan: ['banc'], type: 'large', zoom: .85, avance: .15 }, { dit: 'n2', a: false, pause: .4 }, { regarde: 'crabe', vers: 't2' }, { attend: 1.4 },
      ] },
    { // 2. Pour la vue
      ...vue, persos: { haie: objet('haie_s06', [0, -1.5], { l: 7, H: 1.95 }), banc: objet('banc_s06', [0, .3], { borne: 180, ry: dos }), crabe: crabe([.4, .32, .14], { borne: 180, ry: dos }), marin: marin() },
      script: [
        { plan: [[0, .3, .75]], type: 'large', zoom: 2.3, avance: .15 }, { attend: .5 }, { dit: 'n3', a: false, pause: .3 }, { son: new URL('../sons/question_s06.mp3', import.meta.url).pathname, v: .4 }, { attend: 2 },
      ] },
    { // 3. Un coquillage ?
      ...jardin, persos: { ...banc('u0'), ...assis(), ...tasses(), piece: objet('coquillage_s06', [1.25, .62, .5]), noe: eleve('noe', [2.9, .5], joie), lina: eleve('lina', [3.5, .35], joie) },
      script: [
        { taille: 'piece', a: 0, d: .01 }, { va: 'noe', a: [1.2, .45], d: 2.2 }, { va: 'lina', a: [1.8, .3], d: 2.3 }, { regarde: 'crabe', vers: 'noe', retard: 1.2 }, { plan: ['crabe', 'noe', 'lina'], type: 'large', zoom: 1, suit: true }, { attend: 2.4 }, { regarde: 'noe', vers: 'crabe' }, { regarde: 'lina', vers: 'crabe' }, { dit: 'l1', a: 'crabe', geste: 'Coucou', pause: .2 }, { geste: 'crabe', nom: 'Coucou' }, { attend: 1.1 }, { plan: ['banc', [1.3, .45, .5]], type: 'large', zoom: .85 }, { dit: 'o1', a: 'crabe', geste: 'S_Tend', pause: .2 }, { taille: 'piece', a: 1, d: .3 }, { son: son('argent'), v: .4 }, { geste: 'crabe', nom: 'Non' }, { attend: 1.5 }, { regarde: 'crabe', vers: 't2' }, { taille: 'piece', a: 0, d: .3 }, { regarde: 'noe', vers: 'lina' }, { dit: 'n4', a: false, pause: .4 }, { va: 'noe', a: [1.85, .15], d: 1.3 }, { va: 'lina', a: [1.05, .6], d: 1.3 }, { plan: ['crabe', 'noe', 'lina'], type: 'large', zoom: .95 }, { attend: 1.5 }, { regarde: 'lina', vers: 't2' }, { attend: .9 }, { dit: 'l2', a: 'crabe', geste: 'S_Parle1', pause: .4 }, { regarde: 'crabe', vers: 'lina' }, { geste: 'crabe', nom: 'Surpris' }, { attend: 1.5 },
      ] },
    { // 4. Elle s'assoit
      ...jardin, persos: { ...banc('u0'), ...assis(joie), t1: objet('tasse_s06', [-.1, .1, Y], { c: '#ff8f6b' }), t2: objet('tasse_s06', [.1, .1, Y], { c: '#ffd23f' }), lina: lina(joie), noe: eleve('noe', [1.35, .3], { ry: -30 }) },
      script: [
        { plan: ['crabe', 'lina', 'noe'], type: 'large', zoom: .95, avance: .12 }, { regarde: 'lina', vers: 'crabe' }, { regarde: 'crabe', vers: 'lina' }, { attend: .6 }, { fx: 'coeur', sur: 'crabe', d: 1.4, R: .8 }, { son: son('etoile-1'), v: .4 }, { dit: 'n5', a: false, pause: .3 }, { regarde: 'crabe', vers: 0 }, { regarde: 'lina', vers: 0 }, { attend: 1.4 },
      ] },
    { // 5. Le premier jour, le deuxième
      ...vue, persos: cote({ noe: eleve('noe', [-1.35, .1], { borne: 180, ry: dos - 10 }) }),
      script: [
        { mot: 'Jour 1', sur: 'crabe', d: 2, fond: '#fff3bf' }, { plan: [[0, .3, .6]], type: 'large', zoom: 1.4, avance: .12 }, { attend: .2 }, { dit: 'n6', a: false, pause: .1 }, { regarde: 'lina', vers: 'crabe' }, { attend: .9 }, { regarde: 'lina', vers: dos }, { attend: .9 },
      ] },
    { // 6. La pluie
      ...jardin, persos: { ...banc('u3'), ...assis(), lina: lina(), pluie: objet('pluie_s06', [0, .1], { humeur: 'fine', l: 4.5, p: 2, trou: [0, .1, .85, 1.45] }), para: objet('parapluie_s06', [0, -.42], { haut: 1.85, r: 1.05 }) },
      script: [
        { mot: 'Jour 3', sur: 'para', d: 2, fond: '#cfeaff' }, { son: effet('pluie'), v: .3 }, { plan: ['crabe', 'lina'], type: 'large', zoom: 1.2, avance: .12 }, { attend: .3 }, { dit: 'n7', a: false, pause: .2 }, { regarde: 'crabe', vers: 'lina' }, { regarde: 'lina', vers: 'crabe', retard: .5 }, { attend: 1.8 },
      ] },
    { // 7. Le huitième jour
      ...jardin, persos: { ...banc('u4'), crabe: crabe([-1.15, .35], { ry: 40, humeur: 'joie' }), marin: marin(), lina: eleve('lina', [1.2, .3], { ry: -40, humeur: 'joie' }) },
      script: [
        { mot: 'Jour 8', sur: 'banc', d: 2, fond: '#fff3bf' }, { regarde: 'lina', vers: 'banc' }, { regarde: 'crabe', vers: 'banc' }, { plan: ['banc'], type: 'large', zoom: 1, avance: .15 }, { attend: .5 }, { humeur: 'banc', est: 'u8' }, { dit: 'n8', a: false, pause: .3 }, { son: son('etoile-2'), v: .4 }, { plan: ['crabe', 'banc', 'lina'], type: 'large', zoom: 1.2 }, { geste: 'crabe', nom: 'Fier' }, { geste: 'lina', nom: 'Rire' }, { attend: 1.8 },
      ] },
    { // 8. Les pinces
      ...vue, persos: { haie: objet('haie_s06', [0, -1.5], { l: 7, H: 1.95, trou: [0, 1.12, .72] }), crabe: crabe([.15, -.6], { borne: 180, ry: dos }), marin: marin(), lina: eleve('lina', [-.95, -.35], { borne: 180, ry: 150 }), noe: eleve('noe', [1.15, -.35], { borne: 180, ry: 210 }) },
      script: [
        { plan: ['crabe', 'lina', 'noe'], type: 'large', zoom: 1.1, avance: .1 }, { regarde: 'crabe', vers: 0 }, { geste: 'crabe', nom: 'Idee' }, { dit: 'n9', a: false, pause: .2 }, { regarde: 'crabe', vers: dos }, { attend: .4 }, { humeur: 'haie', est: 'coupe' }, { geste: 'crabe', nom: 'Applaudir' }, ...[0, .35, .7, 1.05, 1.4, 1.75].map(r => ({ son: son('ciseaux'), v: .45, retard: r })), { va: 'crabe', a: [.75, -.55], d: .9, }, { attend: 2.8 }, { son: son('monde'), v: .4 }, { plan: [[0, -1.5, 1]], type: 'large', zoom: 1.15, avance: .3 }, { attend: 1.5 }, { dit: 'o2', a: false, geste: 'Hourra', pause: .5 },
      ] },
    { // 9. Vraiment pour la vue
      ...vue, persos: { ...cote({}, 'coupe'), banc: objet('banc_s06', [0, .3], { borne: 180, ry: dos, humeur: 'u8' }) },
      script: [
        { plan: [[0, .3, .75]], type: 'large', zoom: 1.35, avance: .25 }, { attend: .8 }, { dit: 'n10', a: false, pause: .5 }, { regarde: 'lina', vers: 'crabe' }, { attend: 1.6 },
      ] },
    { // 10. Une place libre
      ...jardin, ton: 'nuit', persos: { ...banc('u8'), lina: eleve('lina', [1.35, .25], { ry: -40 }), ...assis(joie), ...tasses(), tempete: objet('tempete_s05', [2.9, .5], { tetu: false, borne: 60, humeur: 'triste', h: 1.05 }) },
      script: [
        { fx: 'lucioles' }, { va: 'lina', a: [-1.2, .3], d: .1 }, { va: 'tempete', a: [1.0, .5], d: 2.6 }, { plan: ['banc', [1.1, .4, .5]], type: 'large', zoom: .95, avance: .1 }, { regarde: 'crabe', vers: 'tempete', retard: 1.2 }, { regarde: 'lina', vers: 'tempete', retard: 1 }, { attend: 2.7 }, { regarde: 'tempete', vers: 't2' }, { dit: 't1', a: 'crabe', pause: .5 }, { geste: 'crabe', nom: 'Oui' }, { attend: 1.1 }, { va: 'tempete', a: [.42, .22, .04], d: 1.4 }, { attend: 1.5 }, { regarde: 'tempete', vers: 0 }, { humeur: 'tempete', est: 'content' }, { plan: ['crabe', 'tempete'], type: 'large', zoom: .95, avance: .12 }, { attend: .6 }, { dit: 's1', a: false, echo: true, pause: .6 }, { titre: 'À dimanche !', petit: 'Épisode 10 : la kermesse du bout du monde', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
