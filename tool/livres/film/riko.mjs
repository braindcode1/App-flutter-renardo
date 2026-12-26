// Le film « La bibliothèque de Riko » : Riko en 3D, dans sa bibliothèque (moteur : tool/serie/dessin.mjs).
// Les écrans de l'application se posent ensuite par-dessus : tool/livres/film/habiller.mjs. Tout l'enchaînement : LISEZMOI.md.
import { decor, prof, eleve, son, musique, bruit, REPLIQUES } from '../../serie/commun.mjs'
import { existsSync } from 'fs'
import { PLANS } from './plans.mjs'
const bib = o => decor('bibliotheque', .6, o), joie = { humeur: 'joie' }, s = n => { const f = son(n); if (!existsSync(f)) throw f; return f }
/** À gauche, devant le téléphone. */
const COTE = -.42, cadre = (l, h, type = 'moyen', o = {}) => ({ plan: [[-l, 0, h], [l, 0, h]], type, avance: .08, ...o })
const cote = (dit, geste, plus = []) => ({ decor: bib(), persos: { riko: prof('riko', [COTE, .2], { ry: 14, ...joie }) }, script: [cadre(.72, 1.42), { dit, geste }, ...plus] })
const SCENES = {
  'film-livres-1': { decor: bib(), persos: { riko: prof('riko', [-1.7, .1], joie) }, script: [cadre(.75, 1.45), { va: 'riko', a: [0, .1], d: 1 }, { dit: 'film-livres-1', geste: 'S_Parle3' }, { titre: 'La bibliothèque de Riko', petit: 'Plus de 1 700 livres à découvrir', d: 3 }] },
  'film-livres-2': cote('film-livres-2', 'S_Tend'),
  'film-livres-3': { decor: decor('chateau-brumes', .6), persos: { riko: prof('riko', [0, .2], joie) }, script: [cadre(.95, 1.9, 'large'), { dit: 'film-livres-3', geste: 'S_Parle2' }] },
  'film-livres-4': cote('film-livres-4', 'S_Parle1'),
  'film-livres-5': cote('film-livres-5', 'S_Parle4'),
  'film-livres-6': cote('film-livres-6', 'S_Tend'),
  'film-livres-7': cote('film-livres-7', 'Applaudir'),
  'lecteur-20': { decor: decor('scene-fete', .6, { ton: 'nuit' }), persos: {}, script: [cadre(1.1, 1.8, 'large'), { son: s('or'), v: .4, retard: 4.6 }, { dit: 'lecteur-20' }] },
  'film-livres-8': { decor: bib(), persos: { lina: eleve('lina', [-.82, 0], joie), noe: eleve('noe', [.82, 0], joie), riko: prof('riko', [0, .25], joie) }, script: [cadre(1.12, 1.75), { dit: 'film-livres-8', geste: 'S_Parle3' }, { geste: ['lina', 'noe', 'riko'], nom: 'Hourra' }, { fx: 'confettis' }, { titre: 'L’école de Riko', petit: 'J’apprends, puis je joue !', d: 3 }] },
}
export default { voix: `${REPLIQUES}/film`, qui: { riko: 'riko' }, musique: musique('conte'), volume: .24, scenes: PLANS.map(([id, debut, long]) => ({ ...SCENES[id], debut, long, fondu: .25 })) }
