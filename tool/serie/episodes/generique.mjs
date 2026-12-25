// Les deux génériques, les mêmes pour tous les épisodes : seuls les comédiens et les titres changent.
// PART=ouverture|fin EP=s01e01 CHANSON=<dossier de ouverture.mp3 et fin.mp3> REALISATEUR="…" node dessin.mjs episodes/generique.mjs sortie.mp4
import { readFileSync } from 'fs'
import { decor, eleve, prof, carte, chose, nature, objet, bois, son } from '../commun.mjs'
import { COMEDIENS, decorDe } from '../comediens.mjs'
const { PART = 'ouverture', EP = 's01e01', CHANSON, REALISATEUR = 'Riko by FoodEatUp' } = process.env, ici = new URL('..', import.meta.url).pathname, lis = f => JSON.parse(readFileSync(ici + f))
const D = lis(`dialogues/${EP}.json`), VOIX = lis('voix.json'), TITRES = lis('realises.json'), noms = Object.keys(D).filter(n => COMEDIENS[EP + ':' + n] || COMEDIENS[n]), ordre = ['Lina', 'Noé', 'Riko'], C = [...ordre.filter(n => noms.includes(n)), ...noms.filter(n => !ordre.includes(n) && n != 'Solène'), ...noms.filter(n => n == 'Solène')].map(n => ({ nom: n, ...(COMEDIENS[EP + ':' + n] || COMEDIENS[n]) })), n = +EP.slice(4)
// la chanson, mot par mot (secondes dans ouverture.mp3)
const P = [
  [["Une", 4.0, 4.81], ["feuille", 4.84, 5.33], ["tombe,", 5.36, 6.31], ["un", 6.34, 6.69], ["nom", 6.72, 7.07], ["s'envole !", 7.1, 7.87]],
  [["Vite,", 8.06, 8.65], ["on", 8.68, 9.11], ["court,", 9.14, 10.23], ["tous", 10.26, 10.39], ["à", 10.42, 10.87], ["l'école !", 10.9, 11.87]],
  [["Dans", 12.02, 12.29], ["la", 12.32, 12.57], ["forêt,", 12.6, 13.7], ["y a", 14.08, 14.29], ["un", 14.32, 14.51], ["secret,", 14.54, 15.47]],
  [["Viens,", 15.88, 16.17], ["Lina !", 16.2, 17.17]],
  [["Viens,", 17.64, 18.09], ["Noé !", 18.12, 19.07]],
  [["La", 19.4, 19.57], ["Terre,", 19.6, 20.45], ["le", 20.48, 20.63], ["Feu,", 20.66, 21.07], ["l'Eau", 21.1, 21.37], ["et", 21.4, 21.67], ["l'Air,", 21.7, 22.77]],
  [["L'Éther,", 23.1, 24.2], ["l'Amour", 24.32, 24.87], ["et", 24.9, 25.35], ["la", 25.38, 25.85], ["Lumière !", 25.88, 26.98]],
  [["L'école", 28.0, 29.1], ["de", 29.36, 29.73], ["Riko,", 29.76, 30.27], ["hé !", 30.3, 30.87], ["ho !", 30.9, 31.37]],
  [["Sept", 31.48, 31.97], ["éléments,", 32.0, 33.1], ["sept", 33.3, 33.67], ["grands", 33.7, 34.17], ["cadeaux !", 34.2, 35.17]],
  [["On", 35.48, 35.67], ["cherche,", 35.7, 36.13], ["on", 36.16, 36.35], ["tombe,", 36.38, 37.17], ["on", 37.2, 37.33], ["rit", 37.36, 37.57], ["encore,", 37.6, 38.17]],
  [["Et", 38.3, 38.97], ["ce", 39.0, 39.43], ["qu'on", 39.46, 39.69], ["sait", 39.72, 40.23], ["nous", 40.26, 40.67], ["rend", 40.7, 40.97], ["plus", 41.0, 41.33], ["forts !", 41.36, 41.77]],
  [["Une", 41.93, 42.8], ["princesse", 42.83, 43.9], ["à", 43.93, 44.2], ["délivrer !", 44.23, 45.33]]]
/** Les paroles qui tombent entre deux instants, à l'heure de la scène ; `par` : qui les chante à l'image. */
const paroles = (a, z, par) => P.flatMap(l => { const w = l.filter(q => q[1] >= a - .02 && q[1] < z); return w.length ? [{ chante: w.map(q => q[0]).join(' '), mots: w.map(([x, u, v]) => [x, +(u - a).toFixed(2), +(Math.min(v, z) - a).toFixed(2)]), par }] : [] })
const scene = (a, z, o, script, par) => ({ fondu: .01, debut: 0, ...o, script: [...paroles(a, z, par), ...script, { attend: +(z - a).toFixed(3) - (o.deja || 0) }], fin: 0 })
const equipe = () => { const v = C.filter(c => !c.voix), gr = v.filter(c => c.saute), pe = v.filter(c => !c.saute), rang = (L, z, e) => L.map((c, i) => [c.id, { ...c.fait([(i - (L.length - 1) / 2) * e, z]), ry: 0 }]); const e = pe.length > 4 ? .46 : .58, bord = (pe.length - 1) / 2 * e + .72
  // un ou deux grands invités : sur les côtés, jamais cachés derrière les enfants
  return Object.fromEntries([...rang(pe, .3, e), ...(gr.length > 2 ? rang(gr, -1, 1.5) : gr.map((c, i) => [c.id, { ...c.fait([i ? -bord : bord, -.15]), ry: 0 }]))]) }
const fete = (depuis = 0) => C.filter(c => !c.voix).flatMap((c, i) => c.geste ? [{ geste: c.id, nom: c.geste, retard: depuis + i * .1 }] : [])
const saut = (c, a, z) => { if (!c.saute) return []; const r = [], [x, y] = [0, 0]; for (let t = a; t < z - .4; t += .94) r.push({ va: c.id, a: [x, y, c.saute], d: .24, retard: t }, { va: c.id, a: [x, y, 0], d: .24, retard: t + .24 }); return r }
const EL = [['Terre', '#2c8a1c', 19.55], ['Feu', '#e8380a', 20.6], ['Eau', '#0a55d8', 21.1], ['Air', '#5fc6e8', 21.7], ['Éther', '#6a22e0', 23.15], ['Amour', '#ea2c80', 24.35], ['Lumière', '#ffb400', 25.85]]
const t0 = 27.75, tf = 41.83, tz = 45.95, pas = +((tf - t0) / C.length).toFixed(3)
const ouverture = [
  scene(0, 8, { decor: decor('foret-nuit', .63, { retourne: true }), ton: 'nuit', objets: bois(3), fondu: .4, persos: { arbre: chose('arbre-livre', 3.1, [0, -1.6], { vent: true }), feuille: { glb: 'feuille', place: [.35, -.75, 1.9], tetu: true } } },
    [{ plan: ['arbre'], type: 'moyen', zoom: 1.2, haut: .02, avance: .25, angle: -10, tourne: 10 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'arbre', y: 1.9, R: 4, o: .5 }, { fx: 'poussiere', sur: 'arbre', R: 2, h: 1.6, n: 60 }, { titre: 'L\'école de Riko', petit: 'et les 7 éléments', d: 3.8 }, { va: 'feuille', a: [-.4, .3, .9], d: 2, retard: 4 }, { va: 'feuille', a: [.5, .9, .15], d: 1.8, retard: 6 }]),
  scene(8, 12, { decor: decor('foret-printemps', .61), objets: bois(5), persos: { lina: eleve('lina', [-3.4, .1], { humeur: 'joie' }), noe: eleve('noe', [-4.2, -.3], { humeur: 'joie' }), riko: prof('riko', [-2.3, -.15]) } },
    [{ va: 'riko', a: [3.6, -.15], d: 4 }, { va: 'lina', a: [2.5, .1], d: 4 }, { va: 'noe', a: [1.7, -.3], d: 4 }, { plan: ['lina', 'noe'], type: 'moyen', suit: true, angle: 26, tourne: -40, haut: .03 }, { fx: 'lumieres' }], ['lina', 'noe']),
  scene(12, 15.8, { decor: decor('foret-nuit', .63), ton: 'nuit', objets: bois(8), persos: { lina: eleve('lina', [-1.05, .5], { humeur: 'surpris' }), noe: eleve('noe', [-1.6, .2], { humeur: 'peur' }), brumeux: { ...COMEDIENS['Grand Brumeux'].fait([1.7, -1.6]), humeur: 'content' } } },
    [{ va: 'lina', a: [-.25, .5], d: 2.4 }, { va: 'noe', a: [-.8, .2], d: 2.4 }, { va: 'brumeux', a: [.75, -1.5, .15], d: 3, retard: .4 }, { geste: 'lina', nom: 'Chut', retard: 2.5 }, { plan: [[-.6, .3], [.7, -.6]], type: 'moyen', haut: .05, avance: .2, tourne: -14 }, { fx: 'brume', sur: 'brumeux' }, { fx: 'lucioles' }], ['lina']),
  scene(15.8, 19.2, { decor: decor('ecole-foret', .6), persos: { riko: prof('riko', [0, 0]), lina: eleve('lina', [-2.6, .25], { humeur: 'joie' }), noe: eleve('noe', [2.6, .25], { humeur: 'joie' }) } },
    [{ geste: 'riko', nom: 'Saluer' }, { va: 'lina', a: [-.62, .25], d: 1.4 }, { va: 'noe', a: [.62, .25], d: 1.6, retard: 1.5 }, { plan: ['riko', [-.6, .2], [.6, .2]], type: 'taille', avance: .15 }], ['riko']),
  scene(19.2, t0, { decor: decor('ciel', .6), ton: 'soir', persos: { lina: eleve('lina', [0, .1], { humeur: 'joie' }), ...Object.fromEntries(EL.map(([x, c], i) => { const a = (i - 3) * .42; return ['e' + i, { ...objet('orbe', [Math.sin(a) * 1.02, -.15, .55 + Math.cos(a) * 1.05], { couleur: c, h: .3, lueur: .25 }), taille: 0 }] })) } },
    [{ plan: ['lina', [-.8, 0], [.8, 0]], type: 'moyen', zoom: .95, haut: .05, avance: .1 }, { fx: 'poussiere', sur: 'lina', R: 2.4, h: 1.4, n: 80 }, ...EL.flatMap(([x, c, t], i) => [{ taille: 'e' + i, a: 0, d: .01 }, { taille: 'e' + i, a: 1, d: .28, retard: t - 19.2 }, { mot: x, sur: 'e' + i, d: i == 6 ? 1.6 : .75, fond: i == 6 ? '#ffe27a' : '#ffffff', retard: t - 19.2 }]),
      { geste: 'lina', nom: 'LeverLesBras', retard: 6.4 }, { fx: 'halo', sur: 'lina', y: 1.1, R: 5.5, d: 2.2, retard: 6.4 }, ...EL.flatMap((e, i) => [{ va: 'e' + i, a: [0, .1, 1.7], d: .5, retard: 7.8 }, { taille: 'e' + i, a: 0, d: .3, retard: 8.15 }]), { fx: 'coeur', sur: 'lina', d: 1, R: 2, y: 1.6, retard: 7.6 }], ['lina']),
  ...C.map((c, i) => { const a = +(t0 + i * pas).toFixed(2), x = i % 2 ? 1 : -1
    return scene(a, +(a + pas).toFixed(2), { ...decorDe(c), objets: ['foret-printemps', 'foret-automne', 'jardin-fleurs'].includes(c.decor[0]) ? bois(i + 2) : [], persos: { [c.id]: c.fait(c.saute || c.voix ? [0, 0] : [x * .9, 0]), ...(c.chapeau ? { chapeau: objet('chapeau', [0, 0], { sur: c.id, haut: .93, h: .38, penche: -.12 }) } : {}) } },
      [{ titre: c.nom, petit: c.surnom, d: pas }, ...(c.saute || c.voix ? saut(c, 0, pas) : [{ va: c.id, a: [0, 0], d: .55 }, { geste: c.id, nom: c.geste, retard: .5 }]), { plan: c.voix ? [[0, 0]] : [c.id], type: c.voix ? 'tresLarge' : 'taille', suit: !c.saute && !c.voix, angle: x * 9, tourne: -x * 14, avance: .22, haut: .04 }, { fx: c.fx || 'poussiere', sur: c.id, R: 1.8, h: 1.2, n: 60 }, ...(c.voix ? [{ fx: 'halo', sur: c.id, y: .4, R: 3 }] : [])], c.geste ? [c.id] : ['-']) }),
  scene(tf, tz, { decor: decor('ecole-foret', .6), persos: equipe() },
    [...fete(), ...fete(2.4), { plan: C.filter(c => !c.voix).map(c => c.id), type: 'large', zoom: 1.12, avance: .08, haut: .04, tourne: 10 }, { fx: 'lumieres' }, { fx: 'poussiere', sur: C[0].id, R: 3, h: 1.6, n: 110 }, { eclat: true }], C.filter(c => c.geste).map(c => c.id)),
]
ouverture.at(-1).script.unshift({ titre: TITRES[EP].titre, petit: `Épisode ${n}`, d: tz - tf })
const voix = nom => (VOIX[nom] || [''])[0].replace(/ \(.*/, ''), fin = [
  scene(0, 14.38, { decor: decor('scene-fete', .6), ton: 'soir', fondu: .4, persos: equipe() },
    [0, 3.8, 7.6, 11.4].flatMap(t => fete(t)).concat([{ plan: C.filter(c => !c.voix).map(c => c.id), type: 'large', dy: .55, avance: .08 }, { fx: 'lumieres' }, { fx: 'poussiere', sur: C[0].id, R: 3, h: 2, n: 90 },
      { defile: [['Un dessin animé de', 'L\'école de Riko'], ...(REALISATEUR ? [['Réalisation', REALISATEUR]] : []), ['Avec', ''], ...C.map(c => [c.surnom, c.nom]), ['Le narrateur', 'Simon'], ['Les voix', [...new Set(C.map(c => voix(c.nom)))].filter(Boolean).join('<br>')], ['Voix créées avec', 'ElevenLabs'], ['Chanson et musique créées avec', 'Suno'], ['Et surtout', 'Merci à toi !']], d: 14.3 }]).map(a => a)),
  scene(0, 4.43, { decor: decor('ecole-foret', .6), persos: { riko: prof('riko', [0, .1]), lina: eleve('lina', [-.62, .2], { humeur: 'joie' }), noe: eleve('noe', [.62, .2], { humeur: 'joie' }) } },
    [{ titre: 'À dimanche !', petit: 'L\'école de Riko', d: 4.2 }, { geste: 'riko', nom: 'Hourra' }, { geste: 'lina', nom: 'Saluer', retard: .3 }, { geste: 'noe', nom: 'Saluer', retard: .5 }, { plan: ['lina', 'riko', 'noe'], type: 'taille', avance: -.1 }, { fx: 'poussiere', sur: 'riko', R: 2.4, h: 1.5, n: 90 }]),
]
if (PART == 'fin') for (const f of fin) f.script = f.script.filter(a => !a.chante)
export default { titre: 'Générique', voix: process.env.REPLIQUES + '/' + EP, musique: `${CHANSON}/${PART}.mp3`, volume: 1, qui: { Narrateur: '-' }, scenes: PART == 'fin' ? fin : ouverture }
