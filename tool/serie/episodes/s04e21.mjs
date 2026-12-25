// Saison 4, épisode 21 : Le caillou vedette (leçon 573 : l'image animée, un tout petit peu à chaque image).
import { decor, eleve, chose, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const pre = { decor: decor('potager', .6) }, joie = { humeur: 'joie' }
const O = (n, place, o = {}, t) => ({ ...objet(n + '_s04e21', place, o), ...t != null ? { taille: t } : {} }), caillou = (place, o = {}) => chose('vilain-caillou', .5, place, { borne: 50, tetu: false, ...o })
const clic = { son: son('tampon'), v: .35 }, photo = (x, d = .85) => [{ humeur: 'cam', est: 'clic' }, clic, { attend: .25 }, { va: 'caillou', a: [x, .25], d: .12 }, { attend: d - .25 }]
export default {
  titre: 'Le caillou vedette', voix: REPLIQUES + '/s04e21', musique: musique('conte'), volume: .34,
  qui: { Narrateur: '-', 'Noé': 'noe', Caillou: 'caillou', Lina: 'lina', 'Solène': 'solene' },
  scenes: [
    { ...pre, fondu: .6, debut: .8, persos: { caillou: caillou([.2, .1]), noe: eleve('noe', [-2, 0], joie), clap: O('clap', [0, 0], { sur: 'noe', main: 'G', prise: .05 }, .9) }, // 1. Il rêve de cinéma
      script: [
        { titre: 'Le caillou vedette', petit: 'L\'école de Riko · Saison 4 · Épisode 21', d: 4 }, { regarde: 'caillou', vers: 0 }, { plan: ['caillou'], type: 'large', avance: .3 }, { attend: 3.4 }, { dit: 'n1', a: false, pause: .2 }, { va: 'noe', a: [-.75, .05], d: 1.6 }, { plan: ['noe', 'caillou'], type: 'taille', suit: true }, { attend: 1.5 }, { regarde: 'noe', vers: 'caillou' }, { regarde: 'caillou', vers: 'noe' }, { plan: ['caillou'], type: 'moyen', zoom: 1.2 }, { regarde: 'caillou', vers: 0 }, { dit: 'c1', a: false, pause: .4 },
      ] },
    { ...pre, persos: { caillou: caillou([.45, .1]), noe: eleve('noe', [-.6, 0]), clap: O('clap', [0, 0], { sur: 'noe', main: 'G', prise: .05 }, .9), lina: eleve('lina', [-1.3, -.1]), cam: O('camera', [-2.4, -.6]) }, // 2. Action !
      script: [
        { regarde: 'noe', vers: 12 }, { regarde: 'lina', vers: 'caillou' }, { geste: 'noe', nom: 'S_Tend' }, { plan: ['noe', 'caillou'], type: 'taille' }, { attend: .7 }, { humeur: 'clap', est: 'clac' }, { son: son('tampon'), v: .6 }, { dit: 'o1', a: false, pause: .3 }, { regarde: 'noe', vers: 'caillou' }, { plan: ['caillou'], type: 'moyen', zoom: 1.2, avance: .3 }, { son: effet('vent'), v: .3 }, { attend: 2.6 }, { plan: ['noe', 'caillou'], type: 'taille' }, { dit: 'o2', a: false, geste: 'S_Ecoute', pause: 1 }, { humeur: 'clap', est: 'clac' }, { son: son('tampon'), v: .6 }, { attend: .5 }, { plan: ['caillou'], type: 'moyen', zoom: 1.05, avance: .2 }, { mot: '…', sur: 'caillou', d: 1.4 }, { attend: 1.5 }, { dit: 'c2', a: false, pause: .3 }, { plan: ['lina', 'noe'], type: 'taille' }, { geste: 'noe', nom: 'JeNeSaisPas' }, { regarde: 'lina', vers: 5 }, { dit: 'l1', a: false, geste: 'Idee', pause: .4 },
      ] },
    { ...pre, persos: { lina: eleve('lina', [-.35, .05], joie), folio: O('folio', [0, 0], { sur: 'lina', main: 'D', prise: .08, humeur: 'page' }, .58), noe: eleve('noe', [.5, -.05]) }, // 3. Le petit livre
      script: [
        { regarde: 'lina', vers: 8 }, { regarde: 'noe', vers: 'lina' }, { geste: 'lina', nom: 'S_Ecoute', d: 9 }, { plan: ['lina', 'noe'], type: 'taille' }, { son: son('papier'), v: .5 }, { humeur: 'folio', est: 'page' }, { dit: 'l2', a: false, pause: .1 }, { plan: ['lina'], type: 'taille', zoom: .85 }, { son: son('papier'), v: .3, retard: 1 }, { son: son('papier'), v: .3, retard: 2.6 }, { dit: 'n2', a: false, pause: .3 }, { humeur: 'folio', est: 'defile' }, { son: son('carte'), v: .4 }, { dit: 'n3', a: false, pause: .6 }, { plan: ['lina', 'noe'], type: 'taille' }, { regarde: 'noe', vers: -8 }, { dit: 'o3', a: false, geste: 'Idee', pause: .3 },
      ] },
    { ...pre, persos: { caillou: caillou([-.85, .25]), cam: O('camera', [.85, .35], {}, .85), noe: eleve('noe', [-1.45, -.35]), lina: eleve('lina', [1.35, .05]) }, // 4. Une photo, encore une photo
      script: [
        { regarde: 'caillou', vers: 5 }, { regarde: 'noe', vers: 'caillou' }, { regarde: 'lina', vers: 'caillou' }, { regarde: 'cam', vers: -62 }, { plan: ['noe', 'caillou', 'cam', 'lina'], type: 'moyen' }, { geste: 'noe', nom: 'MontrerEnBas' }, { attend: .5 }, { dit: 'n4', a: false, avec: true }, ...[-.78, -.7, -.62, -.54, -.46].flatMap(x => photo(x, 1.2)), { plan: ['caillou'], type: 'moyen', zoom: 1.35, suit: true }, { geste: 'lina', nom: 'DeuxPouces' }, ...[-.4, -.33, -.26, -.19, -.12, -.05, .02, .09].flatMap(x => photo(x, .5)), { attend: .4 },
      ] },
    { ...pre, ton: 'soir', decor: decor('potager', .6, { teinte: '#ffd9b8' }), persos: { caillou: caillou([.15, .25]), noe: eleve('noe', [-.6, -.1], { humeur: 'triste' }), lina: eleve('lina', [.9, -.15]) }, // 5. Son record
      script: [
        { regarde: 'noe', vers: 5 }, { regarde: 'lina', vers: 'caillou' }, { plan: ['noe', 'caillou', 'lina'], type: 'taille' }, { geste: 'noe', nom: 'Bailler' }, { dit: 'n5', a: false, pause: .3 }, { fx: 'halo', sur: 'caillou', y: .4, R: 1.6, o: .5 }, { son: son('or'), v: .4 }, { mot: '1 mètre !', sur: 'caillou', d: 1.8, fond: '#ffe07a' }, { plan: ['caillou'], type: 'moyen', zoom: 1.2 }, { attend: 1.9 },
      ] },
    { ...pre, ton: 'nuit', decor: decor('potager', .6, { teinte: '#8f94cc' }), persos: { ecran: O('ecran', [.1, -.75], { humeur: 'blanc' }), caillou: caillou([.1, .75], { ry: 180, borne: 180 }), noe: eleve('noe', [-1.45, .15], joie), lina: eleve('lina', [1.6, .1], joie) }, // 6. La plus belle seconde
      script: [
        { regarde: 'caillou', vers: 180 }, { regarde: 'noe', vers: 'ecran' }, { regarde: 'lina', vers: 'ecran' }, { plan: [[-.9, -.7, 1.9], [1.1, -.7, 1.9]], type: 'moyen' }, { fx: 'lucioles' }, { attend: 1 }, { humeur: 'ecran', est: 'film' }, { son: son('etoile-1'), v: .4 }, { dit: 'n6', a: false, pause: .9 }, { regarde: 'caillou', vers: 0 }, { plan: ['caillou'], type: 'moyen', zoom: 1.2, avance: .1 }, { dit: 'c3', a: false, pause: .2 }, { humeur: 'ecran', est: 'fin' }, { regarde: 'noe', vers: 12 }, { regarde: 'lina', vers: -12 }, { plan: ['noe', 'caillou', 'lina'], type: 'moyen', avance: -.08 }, { dit: 'o4', a: false, geste: 'Applaudir', pause: .2 }, { geste: 'lina', nom: 'Applaudir' }, { dit: 's1', a: false, echo: true, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 22 : la route qui rapetissait', d: 3 }, { attend: 2.8 },
      ] },
  ],
}
