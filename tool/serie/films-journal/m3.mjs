import { film, mik, riko, ia, objet, tel, logo, g, h, bing, fin } from './outils.mjs'
const D = 'studio-nuit', NO = { note: 'Personnages non officiels', ton: 'nuit' }, L4 = ['perplexity', 'firecrawl', 'playwright', 'composio'], C4 = ['#25c7d8', '#ff6a1f', '#3ecf5a', '#7f9bff']
const scene = (e, o = {}) => ({ cla: ia('claude', [0, -.02, .52], { h: 1.1, humeur: o.c || 'content' }), soc: objet('socle_j', [0, .05], { h: .56, logos: L4, couleurs: C4, humeur: e }) }), TOUT = { plans: [{ plan: ['cla', 'soc'], type: 'moyen', avance: .1, zoom: 1.2, dy: -.12 }] }
const fen = (vue, i, c = {}) => ({ fen: objet('fen_j', [.04, -.35, .16], { h: 1.95, couleur: C4[i], humeur: vue }), cla: ia('claude', [-.62, .3], { h: .58, ry: .25, ...c }) }), FEN = { plans: [{ plan: ['fen', 'cla'], type: 'moyen', avance: .08, zoom: .74, dy: -.32 }] }
const nom = i => ({ cla: ia('claude', [-.46, .05], { h: 1.0, humeur: 'joie' }), l: logo(L4[i], ['Perplexity', 'Firecrawl', 'Playwright', 'Composio'][i], [.46, .1, .1], { h: .95 }) }), NOM = { plans: [{ plan: ['cla', 'l'], type: 'moyen', avance: .22 }] }
export default film('m3', 'CLAUDE ET SES 4 OUTILS', 'course', s => [
  s(1, D, scene('0000'), w => [{ eclat: true }, bing(0, 'etoile-3', .4), g('cla', 'Non', .1, 2), h('soc', '1111', w('quatre') - .5), bing(w('quatre'), 'construit', .4), g('cla', 'Hourra', w('quatre'), 1.4)], { ...TOUT, ...NO, debut: .05 }),
  s(2, D, scene('0000', { c: 'triste' }), w => [h('soc', '1111', w('eux') - .2), h('cla', 'joie', w('eux')), g('cla', 'Hourra', w('agit') - .2, 1.6), bing(w('eux'), 'etoile-2', .35)], { ...TOUT, ...NO }),
  s(3, D, { mik: mik([-.42, .25]), tel: tel('chat:Installe mes 4 outils, un par un.|C’est parti !') }, w => [], { ...NO, geste: 'S_Parle1' }),
  s(4, D, nom(0), w => [bing(w('perplexity'), 'etoile-3', .4), g('cla', 'Hourra', w('perplexity'), 1.4)], { ...NOM, ...NO }),
  s(5, D, fen('w-cherche:Quoi de neuf à l’école aujourd’hui ?', 0), w => [g('cla', 'S_Parle2', 0, 3), bing(w('voir')), bing(w('aujourd') - .1, 'etoile-2')], { ...FEN, ...NO }),
  s(6, D, fen('vide', 0), w => [h('fen', `w-pages:${(w('claude') - .3).toFixed(2)}`, 0), bing(w('claude'), 'etoile-3', .35), g('cla', 'Hourra', w('claude'), 1.6)], { ...FEN, ...NO, pause: .3 }),
  s(7, D, { ...nom(1) }, w => [bing(w('firecrawl'), 'etoile-3', .4), g('cla', 'Hourra', w('firecrawl'), 1.4), g('cla', 'S_Parle1', w('avec'), 2)], { ...NOM, ...NO }),
  s(8, D, fen('vide', 1), w => [h('fen', `w-lit:${(w('couleurs')).toFixed(2)}|${w('prix').toFixed(2)}`, -.5), bing(w('couleurs')), bing(w('prix'), 'etoile-2')], { ...FEN, ...NO, pause: .3 }),
  s(9, D, nom(2), w => [bing(w('playwright'), 'etoile-3', .4), g('cla', 'Hourra', w('playwright'), 1.4), g('cla', 'S_Parle5', w('claude'), 2)], { ...NOM, ...NO }),
  s(10, D, fen('w-form:2.2', 2, { humeur: 'joie' }), w => [bing(.4), bing(1.4), bing(2.4), bing(4.0, 'etoile-3', .4)], { ...FEN, ...NO, pause: 1.1 }),
  s(11, D, nom(3), w => [bing(w('composio'), 'or', .4), g('cla', 'Hourra', w('composio'), 1.4)], { ...NOM, ...NO }),
  s(12, D, { cla: ia('claude', [0, .75, .25], { h: .95, humeur: 'joie' }), mur: objet('muraille_j', [0, -1.35], { h: 4.4 }) }, w => [h('mur', 'allume', w('plus') - .3), { mot: 'Plus de 1 000 applications', sur: 'cla', d: 2.6, retard: w('mille') - .2, fond: '#7f9bff', encre: '#0f1a23' }, ...['gmail', 'notion', 'slack', 'agenda'].map((q, i) => bing(w(q), `etoile-${i % 3 + 1}`)), g('cla', 'Hourra', w('gmail'), 2)], { plans: [{ plan: ['cla'], type: 'large', avance: .2 }], ...NO }),
  s(13, D, { cla: ia('claude', [-.42, .75], { h: .95, humeur: 'joie' }), l: logo('composio', 'Composio', [.4, .6, .1], { h: .8 }), mur: objet('muraille_j', [0, -1.35], { h: 4.4, de: [.4, .75, 1.85], humeur: 'allume' }) }, w => [h('mur', 'relie', w('seule') - .9), bing(w('seule') - .3, 'construit', .4), g('cla', 'S_Tend', w('seule') - .4, 2)], { plans: [{ plan: ['cla', 'l'], type: 'large', avance: .2 }], ...NO }),
  s(14, D, { mik: mik([-.42, .25]), tel: tel('liste:Une seule consigne|Perplexity|Firecrawl|Playwright|Composio') }, w => [bing(w('branche'), 'etoile-3', .35)], { ...NO, geste: 'S_Parle3' }),
  s(15, D, { mik: mik([-.4, .1], { humeur: 'joie' }), rik: riko([.42, .15], { humeur: 'joie' }) }, w => [g('rik', 'Saluer', .1, 2), bing(w('Riko'), 'etoile-2')], { plans: [{ plan: ['mik', 'rik'], type: 'moyen', avance: .12 }], ...NO, geste: 'F_BrasOuverts' }),
  fin(155, 'Le guide des 4 outils', 'Écris BRANCHE en commentaire'),
])
