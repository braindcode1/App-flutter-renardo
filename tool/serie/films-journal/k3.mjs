import { film, mik, tel, riko, eleve, objet, g, bing, fin, defi, G, IDEE } from './outils.mjs'
const gens = (p, o) => objet('gens31', p, { h: 1.2, humeur: 'content', ...o })
export const BOU = { robe: true, habit: '#fff6e6', bord: '#e8a23a', ceinture: '#e8a23a', manches: true, cheveux: '#6b3f22', coupe: 'chignon', coiffe: 'toque', coiffeC: '#ffffff', peau: '#eab48c' }, INF = { habit: '#4fa8c8', bord: '#ffffff', ceinture: '#3f8fb0', manches: true, jambe: '#4fa8c8', cheveux: '#241612', coupe: 'court', peau: '#a5673f' }, PLO = { habit: '#2f5fc4', bord: '#ffb545', ceinture: '#7a4a24', manches: true, jambe: '#2f5fc4', cheveux: '#a5602c', coupe: 'court', moustache: '#a5602c', coiffe: 'beret', coiffeC: '#ea6a1a', peau: '#f0c4a0' }
const trois = () => ({ bou: gens([-.62, .25], { ...BOU, h: 1.1 }), inf: gens([0, .1], { ...INF, h: 1.18 }), plo: gens([.62, .25], { ...PLO, h: 1.12 }) })
export default film('k3', 'ET SI… TON MÉTIER ?', 'monde', s => [
  s(1, 'scene-fete', { rik: riko(G, { h: 1.3 }), tel: tel('bac-jourj') }, w => [{ eclat: true }, bing(0, 'etoile-3', .4), g('rik', 'Hourra', 0, 2), g('rik', 'Reflechir', w('maintenant'), 2), ...defi(w, ['met-questions', 'fait', -.2])], { debut: .05, ...IDEE }),
  s(2, 'gare', { noe: eleve('noe', [-.6, .25], { h: 1 }), mik: mik([0, .1]), plo: gens([.62, .25], { ...PLO, h: 1.12 }) }, w => [bing(w('voie'), 'etoile-2')], { geste: 'S_Parle3', plans: [{ plan: ['noe', 'mik', 'plo'], type: 'large', avance: .12 }] }),
  s(3, 'ville', { mik: mik([-.42, .25]), tel: tel('met-accueil') }, w => [bing(w('deux'), 'or', .4)], { geste: 'S_Parle1' }),
  s(4, 'ville', trois(), w => [g(['bou', 'plo'], 'Saluer', .4, 2.2), g('inf', 'Saluer', 1.4, 2.2)], { plans: [{ plan: ['bou', 'inf', 'plo'], type: 'large', avance: .14 }] }),
  s(5, 'portail-temps', { rik: riko(G, { h: 1.25 }), tel: tel('met-questions') }, w => [g('rik', 'S_Parle5', 0, 4), bing(w('bouger')), bing(w('creer'), 'etoile-2'), bing(w('aider')), bing(w('reparer'), 'etoile-3')]),
  s(6, 'gare', { rik: riko(G, { h: 1.25 }), tel: tel('met-pistes') }, w => [g('rik', 'S_Tend', 0, 3), bing(w('trois', 1), 'or', .35)]),
  s(7, 'cuisine', { bou: gens(G, BOU), tel: tel('met-fiche') }, w => [g('bou', 'S_Parle2', 0, 5)]),
  s(8, 'laboratoire', { mik: mik([-.42, .25]), tel: tel('met-ia') }, w => [], { geste: 'S_Parle4' }),
  s(9, 'marche', trois(), w => [g('bou', 'Hourra', .2, 1.8), g('inf', 'Hourra', w('infirmier'), 1.8), g('plo', 'Hourra', w('plombier'), 1.8), bing(w('infirmier')), bing(w('plombier'), 'etoile-2')], { plans: [{ plan: ['bou', 'inf', 'plo'], type: 'large', avance: .14 }] }),
  s(10, 'hopital', { inf: gens(G, INF), tel: tel('met-equipe') }, w => [g('inf', 'S_Parle1', 0, 4), bing(w('geste')), bing(w('cur'), 'etoile-2'), bing(w('decision'), 'etoile-3')]),
  s(11, 'forge', { plo: gens(G, PLO), tel: tel('met-plombier') }, w => [g('plo', 'S_Parle5', 0, 4)]),
  s(12, 'montagne', { rik: riko(G, { h: 1.3 }), tel: tel('met-parcours') }, w => [g('rik', 'Hourra', w('seul'), 2), bing(w('seul'), 'or', .45)]),
  s(13, 'ecole-foret', { mik: mik([-.42, .25]), tel: tel('met-accueil') }, w => [bing(w('metier'))], { geste: 'F_CestToi', ...IDEE }),
  fin(151, 'Demain : une langue, une appli', 'Écris MÉTIER en commentaire'),
])
