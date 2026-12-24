// Les deux génériques, les mêmes pour tous les épisodes : seuls les comédiens et les titres changent.
// PART=ouverture|fin EP=s01e01 CHANSON=<dossier de ouverture.mp3 et fin.mp3> REALISATEUR="…" node dessin.mjs episodes/generique.mjs sortie.mp4
import { readFileSync } from 'fs'
import { decor, eleve, prof, carte, chose, nature, objet, bois, son } from '../commun.mjs'
import { COMEDIENS, decorDe } from '../comediens.mjs'
const { PART = 'ouverture', EP = 's01e01', CHANSON, REALISATEUR = '' } = process.env, ici = new URL('..', import.meta.url).pathname, lis = f => JSON.parse(readFileSync(ici + f))
const D = lis(`dialogues/${EP}.json`), VOIX = lis('voix.json'), TITRES = lis('realises.json'), noms = Object.keys(D).filter(n => COMEDIENS[n]), ordre = ['Lina', 'Noé', 'Riko'], C = [...ordre.filter(n => noms.includes(n)), ...noms.filter(n => !ordre.includes(n) && n != 'Solène'), ...noms.filter(n => n == 'Solène')].map(n => ({ nom: n, ...COMEDIENS[n] })), n = +EP.slice(4)
// la chanson, mot par mot (secondes dans ouverture.mp3)
const m = (t, o) => t.map(([x, a, b]) => [x, +(a - o).toFixed(2), +(b - o).toFixed(2)]), P = [
  m([['Une', 15.12, 15.4], ['feuille', 15.5, 15.88], ['tombe,', 16, 16.44], ['un', 16.78, 16.86], ['nom', 16.94, 17.18], ["s'envole !", 17.36, 18.26]], 12.44),
  m([['Vite,', 18.32, 18.48], ['on court,', 18.5, 18.7], ['tous', 18.72, 18.86], ['à', 18.92, 19.16], ["l'école !", 19.22, 20.22]], 12.44),
  m([['Dans', 20.3, 20.5], ['la forêt,', 20.5, 21], ['y a un', 21, 21.3], ['secret,', 21.3, 21.78]], 12.44),
  m([['Viens,', 22.04, 22.3], ['Lina !', 22.36, 22.84], ['Viens,', 22.94, 23.24], ['Noé !', 23.34, 23.74]], 12.44),
  m([['La Terre,', 24.22, 24.64], ['le Feu,', 24.7, 25.08], ["l'Eau", 25.16, 25.34], ['et', 25.42, 25.54], ["l'Air,", 25.62, 25.94]], 12.44),
  m([["L'Éther,", 26.1, 26.68], ["l'Amour", 26.74, 27.72], ['et la', 27.78, 28.48], ['Lumière !', 28.62, 29.62]], 12.44),
  m([["L'école", 36.88, 37.2], ['de', 37.24, 37.32], ['Riko,', 37.36, 37.74], ['hé !', 38.02, 38.18], ['ho !', 38.46, 38.66]], 16.2),
  m([['Sept', 38.92, 39.1], ['éléments,', 39.18, 39.58], ['sept', 39.7, 39.82], ['grands', 39.86, 40.1], ['cadeaux !', 40.18, 40.54]], 16.2),
  m([['On', 40.82, 40.9], ['cherche,', 40.94, 41.12], ['on', 41.16, 41.24], ['tombe,', 41.28, 41.6], ['on', 41.64, 41.74], ['rit', 41.8, 42.02], ['encore,', 42.08, 42.52]], 16.2),
  m([['Et', 42.72, 42.78], ['ce', 42.84, 42.92], ["qu'on", 42.96, 43.1], ['sait', 43.14, 43.4], ['nous', 43.46, 43.58], ['rend', 43.66, 43.86], ['plus', 43.9, 44.04], ['forts !', 44.12, 44.34]], 16.2),
  m([["L'école", 44.4, 44.72], ['de', 44.74, 44.82], ['Riko,', 44.86, 45.24], ['hé !', 45.52, 45.7], ['ho !', 46, 46.18]], 16.2),
  m([['Ouvre', 46.48, 46.7], ['la', 46.76, 46.82], ['porte,', 46.9, 47.2], ['il', 47.24, 47.34], ['fera', 47.4, 47.8], ['beau !', 47.86, 48.06]], 16.2),
  m([['Trois', 48.26, 48.42], ['cent', 48.46, 48.56], ['soixante', 48.6, 49.04], ['jours', 49.1, 49.28], ['à', 49.38, 49.5], ['rêver,', 49.56, 49.88]], 16.2),
  m([['Une', 50.22, 50.4], ['princesse', 50.44, 50.96], ['à', 51.02, 51.1], ['délivrer !', 51.16, 51.88]], 16.2),
  m([["L'école", 56.54, 57], ['de', 57.04, 57.16], ['Riko !', 57.22, 57.78]], 19.96)]
/** Les paroles qui tombent entre deux instants, à l'heure de la scène ; `par` : qui les chante à l'image. */
const paroles = (a, z, par) => P.flatMap(l => { const w = l.filter(q => q[1] >= a - .02 && q[1] < z); return w.length ? [{ chante: w.map(q => q[0]).join(' '), mots: w.map(([x, u, v]) => [x, +(u - a).toFixed(2), +(Math.min(v, z) - a).toFixed(2)]), par }] : [] })
const scene = (a, z, o, script, par) => ({ fondu: .01, debut: 0, ...o, script: [...paroles(a, z, par), ...script, { attend: +(z - a).toFixed(3) - (o.deja || 0) }], fin: 0 })
const equipe = () => { const v = C.filter(c => !c.voix), gr = v.filter(c => c.saute), pe = v.filter(c => !c.saute), rang = (L, z, e) => L.map((c, i) => [c.id, { ...c.fait([(i - (L.length - 1) / 2) * e, z]), ry: 0 }]); return Object.fromEntries([...rang(pe, .3, pe.length > 4 ? .46 : .58), ...rang(gr, -1, 1.5)]) }
const fete = (depuis = 0) => C.filter(c => !c.voix).flatMap((c, i) => c.geste ? [{ geste: c.id, nom: c.geste, retard: depuis + i * .1 }] : [])
const saut = (c, a, z) => { if (!c.saute) return []; const r = [], [x, y] = [0, 0]; for (let t = a; t < z - .4; t += .94) r.push({ va: c.id, a: [x, y, c.saute], d: .24, retard: t }, { va: c.id, a: [x, y, 0], d: .24, retard: t + .24 }); return r }
const EL = [['Terre', '#2c8a1c', 11.78], ['Feu', '#e8380a', 12.3], ['Eau', '#0a55d8', 12.72], ['Air', '#5fc6e8', 13.18], ['Éther', '#6a22e0', 13.68], ['Amour', '#ea2c80', 14.4], ['Lumière', '#ffb400', 16.18]]
const t0 = 20.68, pas = C.length > 5 ? 1.88 : C.length > 4 ? 2.82 : 3.76, tf = +(t0 + pas * C.length).toFixed(2)
const ouverture = [
  scene(0, 5.5, { decor: decor('foret-nuit', .63, { retourne: true }), ton: 'nuit', objets: bois(3), fondu: .4, persos: { arbre: chose('arbre-livre', 3.1, [0, -1.6], { vent: true }), feuille: { glb: 'feuille', place: [.35, -.75, 1.9], tetu: true } } },
    [{ plan: ['arbre'], type: 'moyen', zoom: 1.2, haut: .02, avance: .25, angle: -10, tourne: 10 }, { fx: 'lucioles' }, { fx: 'halo', sur: 'arbre', y: 1.9, R: 4, o: .5 }, { fx: 'poussiere', sur: 'arbre', R: 2, h: 1.6, n: 60 }, { titre: 'L\'école de Riko', petit: 'et les 7 éléments', d: 2.6 }, { va: 'feuille', a: [-.4, .3, .9], d: 1.6, retard: 2.7 }, { va: 'feuille', a: [.5, .9, .15], d: 1.1, retard: 4.2 }]),
  scene(5.5, 9.5, { decor: decor('foret-printemps', .61), objets: bois(5), persos: { lina: eleve('lina', [-3.4, .1], { humeur: 'joie' }), noe: eleve('noe', [-4.2, -.3], { humeur: 'joie' }), riko: prof('riko', [-2.3, -.15]) } },
    [{ va: 'riko', a: [3.6, -.15], d: 4 }, { va: 'lina', a: [2.5, .1], d: 4 }, { va: 'noe', a: [1.7, -.3], d: 4 }, { plan: ['lina', 'noe'], type: 'moyen', suit: true, angle: 26, tourne: -40, haut: .03 }, { fx: 'lumieres' }], ['lina', 'noe']),
  scene(9.5, 11.6, { decor: decor('ecole-foret', .6), persos: { riko: prof('riko', [0, 0]), lina: eleve('lina', [-2.6, .25], { humeur: 'joie' }), noe: eleve('noe', [2.6, .25], { humeur: 'joie' }) } },
    [{ geste: 'riko', nom: 'Saluer' }, { va: 'lina', a: [-.62, .25], d: 1.3 }, { va: 'noe', a: [.62, .25], d: 1.5 }, { plan: ['riko', [-.6, .2], [.6, .2]], type: 'taille', avance: .15 }], ['riko']),
  scene(11.6, t0, { decor: decor('ciel', .6), ton: 'soir', persos: { lina: eleve('lina', [0, .1], { humeur: 'joie' }), ...Object.fromEntries(EL.map(([x, c], i) => { const a = (i - 3) * .42; return ['e' + i, { ...objet('orbe', [Math.sin(a) * 1.02, -.15, .55 + Math.cos(a) * 1.05], { couleur: c, h: .3, lueur: .25 }), taille: 0 }] })) } },
    [{ plan: ['lina', [-.8, 0], [.8, 0]], type: 'moyen', zoom: .95, haut: .05, avance: .1 }, { fx: 'poussiere', sur: 'lina', R: 2.4, h: 1.4, n: 80 }, ...EL.flatMap(([x, c, t], i) => [{ taille: 'e' + i, a: 0, d: .01 }, { taille: 'e' + i, a: 1, d: .28, retard: t - 11.6 }, { mot: x, sur: 'e' + i, d: i == 6 ? 1.6 : .75, fond: i == 6 ? '#ffe27a' : '#ffffff', retard: t - 11.6 }]),
      { geste: 'lina', nom: 'LeverLesBras', retard: 4.2 }, { fx: 'halo', sur: 'lina', y: 1.1, R: 5.5, d: 3.4, retard: 4.6 }, ...EL.flatMap((e, i) => [{ va: 'e' + i, a: [0, .1, 1.7], d: .8, retard: 7.4 }, { taille: 'e' + i, a: 0, d: .4, retard: 8 }]), { fx: 'coeur', sur: 'lina', d: 1, R: 2, y: 1.6, retard: 8.1 }], ['lina']),
  ...C.map((c, i) => { const a = +(t0 + i * pas).toFixed(2), x = i % 2 ? 1 : -1
    return scene(a, +(a + pas).toFixed(2), { ...decorDe(c), objets: ['foret-printemps', 'foret-automne', 'jardin-fleurs'].includes(c.decor[0]) ? bois(i + 2) : [], persos: { [c.id]: c.fait(c.saute || c.voix ? [0, 0] : [x * .9, 0]), ...(c.chapeau ? { chapeau: objet('chapeau', [0, 0], { sur: c.id, haut: .93, h: .38, penche: -.12 }) } : {}) } },
      [{ titre: c.nom, petit: c.surnom, d: pas }, ...(c.saute || c.voix ? saut(c, 0, pas) : [{ va: c.id, a: [0, 0], d: .55 }, { geste: c.id, nom: c.geste, retard: .5 }]), { plan: c.voix ? [[0, 0]] : [c.id], type: c.voix ? 'tresLarge' : 'taille', suit: !c.saute && !c.voix, angle: x * 9, tourne: -x * 14, avance: .22, haut: .04 }, { fx: c.fx || 'poussiere', sur: c.id, R: 1.8, h: 1.2, n: 60 }, ...(c.voix ? [{ fx: 'halo', sur: c.id, y: .4, R: 3 }] : [])], c.geste ? [c.id] : ['-']) }),
  scene(tf, 40.05, { decor: decor('ecole-foret', .6), persos: equipe() },
    [...fete(), ...fete(2.4), { plan: C.filter(c => !c.voix).map(c => c.id), type: 'large', zoom: 1.12, avance: .08, haut: .04, tourne: 10 }, { fx: 'lumieres' }, { fx: 'poussiere', sur: C[0].id, R: 3, h: 1.6, n: 110 }, { eclat: true }], C.filter(c => c.geste).map(c => c.id)),
]
{ const f = ouverture.at(-1); f.script.unshift({ attend: 36.4 - tf }, { titre: TITRES[EP].titre, petit: `Épisode ${n}`, d: 3.7 }, { attend: tf - 36.4 }) }
const voix = nom => (VOIX[nom] || [''])[0].replace(/ \(.*/, ''), fin = [
  scene(0, 14.34, { decor: decor('scene-fete', .6), ton: 'soir', fondu: .4, persos: equipe() },
    [0, 3.8, 7.6, 11.4].flatMap(t => fete(t)).concat([{ plan: C.filter(c => !c.voix).map(c => c.id), type: 'large', dy: .55, avance: .08 }, { fx: 'lumieres' }, { fx: 'poussiere', sur: C[0].id, R: 3, h: 2, n: 90 },
      { defile: [['Un dessin animé de', 'L\'école de Riko'], ...(REALISATEUR ? [['Réalisation', REALISATEUR]] : []), ['Avec', ''], ...C.map(c => [c.surnom, c.nom]), ['Le narrateur', 'Simon'], ['Les voix', [...new Set(C.map(c => voix(c.nom)))].filter(Boolean).join('<br>')], ['Voix et chanson créées avec', 'ElevenLabs'], ['Et surtout', 'Merci à toi !']], d: 14.3 }]).map(a => a)),
  scene(0, 4.3, { decor: decor('ecole-foret', .6), persos: { riko: prof('riko', [0, .1]), lina: eleve('lina', [-.62, .2], { humeur: 'joie' }), noe: eleve('noe', [.62, .2], { humeur: 'joie' }) } },
    [{ titre: 'À demain !', petit: 'L\'école de Riko', d: 4.2 }, { geste: 'riko', nom: 'Hourra' }, { geste: 'lina', nom: 'Saluer', retard: .3 }, { geste: 'noe', nom: 'Saluer', retard: .5 }, { plan: ['lina', 'riko', 'noe'], type: 'taille', avance: -.1 }, { fx: 'poussiere', sur: 'riko', R: 2.4, h: 1.5, n: 90 }]),
]
if (PART == 'fin') fin[1].script[0] = { chante: "L'école de Riko !", mots: [["L'école", .88, 1.34], ['de', 1.38, 1.5], ['Riko !', 1.56, 2.12]], par: ['riko', 'lina', 'noe'] }, fin[1].script.splice(1, 0, { titre: 'À demain !', petit: 'L\'école de Riko', d: 4.2 }), fin[0].script = fin[0].script.filter(a => !a.chante)
export default { titre: 'Générique', voix: process.env.REPLIQUES + '/' + EP, musique: `${CHANSON}/${PART}.mp3`, volume: 1, qui: { Narrateur: '-' }, scenes: PART == 'fin' ? fin : ouverture }
