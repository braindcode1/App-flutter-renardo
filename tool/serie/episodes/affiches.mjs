// Les affiches des épisodes de la première saison : une scène par épisode, une seule image prise au bon moment (tool/serie/affiches.sh).
import { decor, eleve, prof, carte, chose, objet, bois } from '../commun.mjs'
const R = new URL('../../../assets/3d/', import.meta.url).pathname
const o = (n, h, place, x = {}) => ({ glb: `${R}objets-anim/${n}.glb`, h, place, tetu: true, borne: 0, ...x }), p = (n, h, place, x = {}) => ({ ...o(n, h, place, x), glb: `${R}objets/${n}.glb` })
const joie = { humeur: 'joie' }, surpris = { humeur: 'surpris' }, peur = { humeur: 'peur' }
// [décor, sol, ton, qui (nom : personnage), gestes, effet, réglages du cadre]
const A = [
  ['foret-nuit', .63, 'nuit', { mechant: { ...chose('grand-brumeux', 2.3, [0, -1.6]) }, lina: eleve('lina', [-.5, .5], surpris), noe: eleve('noe', [.5, .5], peur) }, { lina: 'LeverLesBras', noe: 'Reflechir' }, 'lucioles'],
  ['riviere', .56, 0, { caillou: chose('vilain-caillou', 1.05, [-.38, .1]), chapeau: objet('chapeau', [0, 0], { sur: 'caillou', haut: .93, h: .42, penche: -.12 }), gateau: objet('gateau', [.62, .75], { h: .42 }), noe: eleve('noe', [.72, -.35], joie) }, { noe: 'Hourra' }, 'poussiere'],
  ['terrier', .6, 0, { fleur: carte('soleillade', 1.15, [-.35, .2]), boudeur: chose('vilain-chataigne', .8, [.72, -.5]), arrosoir: objet('arrosoir', [.1, .85], { h: .34 }) }, { fleur: 'Coucou_Deux_Mains' }, 'poussiere'],
  ['potager', .6, 0, { adam: eleve('adam', [-.42, .1], joie), fleur: o('fleur', .75, [.45, .3]) }, { adam: 'LeverLesBras' }, 'poussiere'],
  ['jardin-fleurs', .6, 'soir', { chloe: eleve('chloe', [.45, .2], surpris), cocci: p('coccinelle', .55, [-.45, .35]) }, { chloe: 'Reflechir' }, 'lucioles'],
  ['scene-fete', .6, 'soir', { ibrahim: eleve('ibrahim', [0, -.3], joie), pain: o('pain', .34, [-.72, .5]), carotte: o('carotte', .5, [.72, .45]), fromage: o('fromage', .3, [0, .75]) }, { ibrahim: 'Hourra' }, 'lumieres'],
  ['riviere', .56, 0, { mei: eleve('mei', [.4, .3], joie), noe: eleve('noe', [-.45, -.2], joie) }, { mei: 'SuperHeros', noe: 'Hourra' }, 'poussiere'],
  ['terrier', .6, 0, { lucas: eleve('lucas', [-.45, 0], surpris), nid: o('nid', .5, [.42, .45]) }, { lucas: 'Chut' }, 'poussiere'],
  ['jardin-fleurs', .6, 0, { fatou: eleve('fatou', [-.35, .1], joie), papillon: p('papillon', .62, [.5, .4, .75]) }, { fatou: 'LeverLesBras' }, 'lumieres'],
  ['foret-hiver', .6, 0, { hugo: eleve('hugo', [-.42, .1], joie), bonnet: o('bonnet', .6, [.5, .4]) }, { hugo: 'Hourra' }, 'lucioles'],
  ['chateau-brumes', .6, 'soir', { ines: eleve('ines', [.38, .2], joie), lina: eleve('lina', [-.42, -.1], joie), couronne: o('couronne', .3, [0, .85]) }, { ines: 'SuperHeros', lina: 'Applaudir' }, 'poussiere'],
  ['terrier', .6, 0, { rayan: eleve('rayan', [-.42, 0], joie), pain: o('pain', .55, [.5, .45]) }, { rayan: 'Reflechir' }, 'poussiere'],
  ['montagne', .6, 'soir', { dragon: chose('dragon-bois', 1.9, [.35, -1]), emma: eleve('emma', [-.5, .5], surpris) }, { emma: 'LeverLesBras' }, 'poussiere'],
  ['potager', .6, 0, { tom: eleve('tom', [0, -.2], joie), fraise: o('fraise', .4, [-.78, .4]), citron: o('citron', .36, [-.3, .85]), poireau: o('poireau', .6, [.8, .3]), carotte: o('carotte', .4, [.32, .85]) }, { tom: 'Hourra' }, 'lumieres'],
  ['foret-nuit', .63, 'nuit', { priya: eleve('priya', [.48, .3], surpris), hibou: carte('hulotte', 1.05, [-.42, .1]) }, { priya: 'Chut' }, 'lucioles'],
  ['riviere', .56, 'soir', { leo: eleve('leo', [-.45, 0], joie), poisson: p('poisson', .5, [.45, .4, .35]), hibou: carte('hulotte', .8, [.5, -.8]) }, { leo: 'Reflechir' }, 'lumieres'],
  ['bibliotheque', .6, 0, { aya: eleve('aya', [-.42, .1], joie), livre: o('livre', .7, [.5, .4]) }, { aya: 'Applaudir' }, 'poussiere'],
  ['jardin-fleurs', .6, 'soir', { malik: eleve('malik', [-.42, .1], joie), fleur: o('fleur', .85, [.48, .3]) }, { malik: 'Chut' }, 'lucioles'],
  ['terrier', .6, 0, { jade: eleve('jade', [0, -.1], surpris), pain: o('pain', .42, [-.62, .55]), fromage: o('fromage', .36, [.62, .55]) }, { jade: 'Reflechir' }, 'lucioles'],
  ['foret-hiver', .6, 'soir', { nathan: eleve('nathan', [.42, .2], joie), hibou: carte('hulotte', .95, [-.42, .1]) }, { nathan: 'Hourra', hibou: 'Danse_Twist' }, 'lucioles'],
  ['scene-fete', .6, 'soir', { lucia: eleve('lucia', [.4, .2], joie), robot: o('robot', .95, [-.45, .1]) }, { lucia: 'Hourra' }, 'lumieres'],
  ['ecole-foret', .6, 0, { samuel: eleve('samuel', [-.3, .1], joie), metre: objet('metre', [.5, -.1], { h: 1.45 }) }, { samuel: 'LeverLesBras' }, 'poussiere'],
  ['grotte', .6, 0, { zoe: eleve('zoe', [-.5, .4], joie), roi: chose('vilain-caillou', 1.45, [.42, -.5]), couronne: o('couronne', .42, [0, 0], { sur: 'roi', haut: .93 }) }, { zoe: 'SuperHeros' }, 'poussiere'],
  ['grotte', .6, 'soir', { awa: eleve('awa', [-.42, .1], surpris), champi: p('champignon', .8, [.48, .3]) }, { awa: 'Reflechir' }, 'lucioles'],
  ['foret-automne', .6, 0, { kenji: eleve('kenji', [-.42, .1], joie), feuille: o('feuille', .7, [.5, .35]) }, { kenji: 'Reflechir' }, 'poussiere'],
  ['riviere', .56, 0, { sofia: eleve('sofia', [.42, .1], joie), poisson: p('poisson', .55, [-.45, .4, .25]) }, { sofia: 'Applaudir' }, 'lumieres'],
  ['grotte', .6, 'soir', { adam: eleve('adam', [-.42, 0], joie), tambour: o('tambour', .62, [.45, .4]) }, { adam: 'Hourra' }, 'lumieres'],
  ['jardin-fleurs', .6, 0, { chloe: eleve('chloe', [.42, .1], joie), pomme: p('pomme', .62, [-.42, .4]) }, { chloe: 'Reflechir' }, 'poussiere'],
  ['foret-automne', .6, 'soir', { ibrahim: eleve('ibrahim', [.42, .1], joie), champi: p('champignon', .62, [-.38, .45]), champi2: p('champignon', .4, [-.78, .1]) }, { ibrahim: 'Hourra' }, 'lucioles'],
  ['temple', .6, 'soir', { mei: eleve('mei', [-.62, -.1], joie), lina: eleve('lina', [0, .25], joie), noe: eleve('noe', [.62, -.1], joie), cle: o('cle', .42, [0, .95]) }, { mei: 'Applaudir', lina: 'LeverLesBras', noe: 'SuperHeros' }, 'lumieres'],
  // l'affiche du teaser de l'épisode 2 : le caillou, de tout près
  ['riviere', .56, 'soir', { caillou: chose('vilain-caillou', 1, [0, 0]), chapeau: objet('chapeau', [0, 0], { sur: 'caillou', haut: .93, h: .4, penche: -.12 }) }, {}, 'lucioles'],
]
const scenes = A.map(([d, sol, ton, persos, gestes, fx], i) => { const qui = Object.keys(persos); return { decor: decor(d, sol), ...(ton ? { ton } : {}), fondu: 0, debut: 0, fin: 3, objets: /foret|jardin/.test(d) ? bois(i + 1) : [], persos,
  script: [...Object.entries(gestes).map(([g, nom]) => ({ geste: g, nom, retard: .3 })), { plan: qui.filter(q => !persos[q].sur), type: i == 30 ? 'taille' : 'moyen', haut: -.05, avance: 0, zoom: 1.12 }, { fx, sur: qui[0], R: 2.6, h: 1.8, n: 70 }, { attend: 3 }] } })
export default { titre: 'Affiches', voix: process.env.REPLIQUES + '/s01e01', musique: '', qui: { Narrateur: '-' }, scenes }
