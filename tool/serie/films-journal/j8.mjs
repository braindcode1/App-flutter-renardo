import { film, mik, tel, mur, riko, logo, eleve, prof, ia, h, g, t, bing, cap, fin } from './outils.mjs'
const seul = { plans: { plan: [[-.62, 0, 1.95], [.62, 0, 1.95]], type: 'moyen', avance: .1, zoom: .78, dy: -.12 } }, gros = v => ({ tel: tel(v, [0, 0], { h: 2.05 }) })
const defi = (w, ...L) => L.map(([v, q, d = 0]) => h('tel', v, typeof q == 'number' ? q : w(q) + d))
export default film('j8', 'TOUTE L’ÉCOLE DE RIKO', 'victoire', s => [
  s(1, 'ecole-foret', { mik: mik([-.4, .25]), tel: tel('accueil') }, w => [{ eclat: true }, bing(0, 'etoile-3', .4), h('tel', 'store1', w('Une')), g('mik', 'F_Viens', w('Je'), 1.2)], { geste: 'S_Parle1', debut: .05 }),
  s(2, 'bibliotheque', { rik: riko([-.42, .2]), tel: tel('store2') }, w => [g('rik', 'S_Tend', 0, 3), ...defi(w, ['mosaique:lecon0|route|lecon1|tuto0|lecon2', 'avec'])]),
  s(3, 'foret-automne', { lin: eleve('lina', [-.42, .2], { h: 1.15 }), tel: tel('e-fruits') }, w => [g('lin', 'Hourra', .2, 2.5), ...['kart', 'pizzeria-fractions', 'voyage-planetes', 'chateau'].map((n, i) => h('tel', 'e-' + n, .7 + i * .72)), bing(w('Deux'))]),
  s(4, 'bibliotheque', { rik: riko([-.42, .2]), tel: tel('store4') }, w => [g('rik', 'S_Parle5', 0, 3.6), ...defi(w, ['mes-livres', 'cents', -.2], ['matiere', 9])]),
  s(5, 'portail-temps', { noe: eleve('noe', [-.42, .2], { h: 1.15 }), tel: tel('e-aventure') }, w => [g('noe', 'F_Eureka', 0, 2), h('tel', 'store5', w('six'))]),
  s(6, 'scene-fete', { ecr: mur('e-foot-choix', [0, -.7, .72], { h: 1.24 }), lin: eleve('lina', [-.5, .3], { h: .95 }), wei: eleve('wei', [.5, .3], { h: .95 }) }, w => [h('ecr', 'e-foot-elan', .8), h('ecr', 'e-foot-vol', 1.6), g(['lin', 'wei'], 'Hourra', .1, 2.4), bing(.1, 'etoile-2')]),
  s(7, 'ville', { fat: eleve('fatou', [-.42, .2], { h: 1.15 }), tel: tel('e-route-menu') }, w => [g('fat', 'F_RegardeLa', 0, 1.5), ...defi(w, ['e-route-vehicule-velo', .7], ['permis', 'gagne']), bing(w('gagne'), 'tampon', .4)], { note: 'Un permis pour jouer' }),
  s(8, 'marche', { car: prof('carotte', [-.42, .2], { h: 1.2 }), tel: tel('miamonde') }, w => [g('car', 'S_Parle2', 0, 3), ...defi(w, ['kits', 'fabrique', -.3])]),
  s(9, 'foret-nuit', { rik: riko([-.42, .2]), tel: tel('ep1') }, w => [g('rik', 'Saluer', 0, 2), ...defi(w, ['store7', 'chaque', -.1])]),
  s(10, 'laboratoire', { mik: mik([-.42, .25]), tel: tel('ia') }, w => [], { geste: 'S_Parle3' }),
  s(11, 'temple', { mik: mik([-.42, .25]), tel: tel('store6') }, w => [...defi(w, ['film:bronze|0=.9|1.6=2.7', 'bronze', -.3], ['film:argent|0=.9|1.6=2.7', 'argent', -.3], ['film:or|0=1.2|1.7=2.7', 'or', -.35]), bing(w('bronze')), bing(w('argent'), 'etoile-2'), bing(w('or'), 'or', .4)], { geste: 'F_CestToi', pause: .9 }),
  s(12, 'chateau-brumes', gros('film:filmperfect|2.12=0.5|5.22=4.5|5.97=5.3|7.02=6.4|7.52=7.2|9.72=9.3'), w => [bing(.1, 'page-1'), bing(w('fusionnent'), 'construit', .4), bing(w('Perfect'), 'etoile-3', .5), bing(w('Ultra'), 'or', .5)], { ...seul, pause: 1.2 }),
  s(13, 'temple', gros('defile:magies|4.4'), w => [bing(w('gagnes'), 'or', .4)], { ...seul, pause: .4 }),
  s(14, 'temple', gros('film:filmsupreme|2.12=0.8|4.12=5.4|4.82=6.6|5.12=7.2|8.62=10.7'), w => [bing(w('Riko'), 'etoile-3', .5), bing(w('voici'), 'or', .4)], { ...seul, pause: 1.8 }),
  s(15, 'montagne', { mik: mik([-.42, .25]), tel: tel('store8') }, w => [], { geste: 'S_Parle4' }),
  s(16, 'ecole-foret', { mik: mik([-.42, .25]), tel: tel('bouton:École de Riko|Télécharger|play|1.2') }, w => [h('tel', 'google:école de Riko|.35', w('Tape') - .15), bing(w('Riko'), 'etoile-2')], { geste: 'F_CestToi', pause: 1.1 }),
  s(17, 'scene-fete', { mik: mik([0, .2]), rik: riko([-.6, .3]), lin: eleve('lina', [.55, .3], { h: 1 }) }, w => [g(['rik', 'lin'], 'Saluer', 0, 2.4)], { geste: 'F_Viens' }),
  fin(148, 'Télécharge-la sur Android'),
])
