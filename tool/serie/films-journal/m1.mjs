import { film, mik, riko, ia, objet, g, h, bing, cap, fin } from './outils.mjs'
const NO = { note: 'Personnages non officiels', ton: 'nuit' }, B = 'bureau-nuit'
// Le même bureau d'un plan à l'autre : Claude sur ses livres à gauche, Michael debout à droite, l'hologramme au milieu.
const lieu = (vue, o = {}) => ({ mik: mik([.72, -.12], { ry: -.45, humeur: o.m || 'content' }), cla: ia('claude', [-.74, .22, .5], { h: .72, ry: .35, humeur: o.c || 'content' }), tab: objet('table_j', [.02, .12], { h: .8 * 1.02, ry: .06 }), livres: objet('tabouret_j', [-.74, .22], { h: .5 }), holo: objet('holo_j', [.0, .1, .72], { h: 1.28, humeur: vue }) })
const TOUT = { plans: [{ plan: ['mik', 'cla', 'holo'], type: 'moyen', avance: .1, zoom: .93 }] }, MI = { plans: [{ plan: ['mik'], type: 'taille', avance: .16 }] }, CL = { plans: [{ plan: ['cla'], type: 'moyen', avance: .16, dy: .02 }] }
const v = (vue, retard) => h('holo', vue, retard)
export default film('m1', 'CLAUDE ET LE DESSIN ANIMÉ', 'monde', s => [
  s(1, B, lieu('vide', { m: 'joie' }), w => [bing(0, 'etoile-2', .3)], { ...TOUT, ...NO, geste: 'S_Parle1' }),
  s(2, B, lieu('vide', { c: 'joie' }), w => [g('cla', 'Hourra', 0, 1.6)], { ...CL, ...NO }),
  s(3, B, lieu('vide'), w => [v('h-chat:Fabrique-moi des dessins animés avec Riko.|…|0|99', 0), bing(.1, 'etoile-1', .3)], { ...TOUT, ...NO, pause: .25 }),
  s(4, B, lieu('h-chat:Fabrique-moi des dessins animés avec Riko.|Désolé, je ne peux pas.|1|.3', { c: 'triste' }), w => [g('cla', 'Non', .2, 2), bing(w('peux'), 'tampon', .3)], { ...TOUT, ...NO }),
  s(5, B, lieu('vide', { m: 'surpris' }), w => [], { ...MI, ...NO, geste: 'S_Parle4' }),
  s(6, B, lieu('vide'), w => [g('cla', 'S_Parle2', 0, 3)], { ...CL, ...NO }),
  s(7, B, lieu('vide', { m: 'surpris' }), w => [], { ...MI, ...NO, geste: 'F_CestToi' }),
  s(8, B, lieu('vide', { c: 'joie' }), w => [v('h-trois:0', w('trois') - .3), bing(w('trois'), 'etoile-3', .35)], { ...TOUT, ...NO }),
  s(9, B, lieu('h-trois:0'), w => [v('h-trois:1', w('deux')), v('h-trois:2', w('methode') - .1), v('h-trois:3', w('moi') - .1), bing(w('deux')), bing(w('methode'), 'etoile-2'), bing(w('moi'), 'etoile-3', .35), g('cla', 'Hourra', w('moi'), 1.8)], { ...TOUT, ...NO }),
  s(10, B, lieu('vide', { m: 'joie' }), w => [], { ...MI, ...NO, geste: 'S_Parle3' }),
  s(11, B, lieu('vide', { c: 'joie' }), w => [v(`h-fait:${[w('decor'), w('personnages'), w('voix'), w('sous')].map(x => (x - .3).toFixed(2)).join('|')}`, .3), ...['decor', 'personnages', 'voix', 'sous'].map((q, i) => bing(w(q), `etoile-${i % 3 + 1}`))], { ...TOUT, ...NO, pause: .3 }),
  s(12, B, lieu('vide', { m: 'surpris' }), w => [], { ...MI, ...NO, geste: 'S_Parle5' }),
  s(13, B, lieu('vide'), w => [v('h-guide:0', .1), v('h-guide:1', w('debut') - .2), bing(w('debut'), 'construit', .35)], { ...TOUT, ...NO }),
  s(14, B, lieu('vide'), w => [], { ...MI, ...NO, geste: 'S_Parle1' }),
  s(15, B, lieu('h-guide:1', { c: 'joie' }), w => [v('h-guide:2', w('chaque')), bing(w('chaque'))], { ...TOUT, ...NO }),
  s(16, B, lieu('vide'), w => [], { ...MI, ...NO, geste: 'S_Parle2' }),
  s(17, B, lieu('h-guide:2'), w => [v('h-guide:3', w('lequel')), bing(w('lequel'), 'etoile-2')], { ...TOUT, ...NO }),
  s(18, B, lieu('vide'), w => [], { ...MI, ...NO, geste: 'S_Parle4' }),
  s(19, B, lieu('h-guide:3', { c: 'joie' }), w => [v('h-guide:4', .1), v('h-guide:4|FINIES, LES SOIRÉES PERDUES !', w('finies') - .9), bing(w('finies'), 'tampon', .45)], { ...TOUT, ...NO, pause: .4 }),
  s(20, B, lieu('vide', { m: 'joie' }), w => [], { ...MI, ...NO, geste: 'F_BrasOuverts' }),
  s(21, B, { ...lieu('h-guide:4', { m: 'joie', c: 'joie' }) }, w => [g('cla', 'Saluer', 0, 2.6), g('mik', 'Saluer', w('Riko', 0), 1.6), bing(w('methode'), 'etoile-3', .35)], { ...TOUT, ...NO }),
  fin(153, 'La méthode, pas à pas', 'Écris MÉTHODE en commentaire'),
])
