// Les lieux du Grand Monde du jeu : pour chaque épisode déjà mis en scène, son décor, ses objets et ses personnages (jeux-src/grand-lieux.json).
//   SERIE=<site>/src/data/serie node tool/serie/lieux-jeu.mjs [autres dossiers d'épisodes…]   (depuis la racine ; les autres dossiers complètent, ex. la branche d'une autre saison) ; à relancer quand un épisode est ajouté dans tool/serie/episodes/.
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url'
const R = path.resolve(import.meta.dirname, '../..'), D = path.join(R, 'tool/serie/episodes'), aventure = new Set(fs.readdirSync(path.join(R, 'assets/3d/aventure')).map(f => f.replace('.glb', ''))), animaux = new Set(fs.readdirSync(path.join(R, 'assets/3d/animaux')).map(f => f.replace('.glb', '')))
const simple = v => ['string', 'number', 'boolean'].includes(typeof v), out = {}
const source = fs.readFileSync(path.join(R, 'jeux-src/objets-films.js'), 'utf8') + fs.readFileSync(path.join(R, 'jeux-src/objets-s06.js'), 'utf8'), connu = o => new RegExp(`(^|[\\s{,.])['"]?${o}['"]?\\s*(:|=|\\()`, 'm').test(source), deja = new Set()
const fichiers = [D, ...process.argv.slice(2)].flatMap(d => fs.readdirSync(d).filter(f => /^s\d\de\d\d\.mjs$/.test(f) && !deja.has(f) && deja.add(f)).map(f => [f, d])).sort((a, b) => (a[0] < b[0] ? -1 : 1))
for (const [f, d] of fichiers) {
  let e; try { e = (await import(pathToFileURL(path.join(d, f)))).default } catch (x) { console.warn(f, x.message); continue }
  const decors = {}, vus = new Map()
  for (const s of e.scenes) {
    const k = String(s.decor?.img || s.decor || '').match(/decor-([a-z-]+)/)?.[1]?.replace(/-nuit$/, x => fs.existsSync(path.join(R, `assets/jeux/aventure/${String(s.decor?.img || s.decor).match(/decor-[a-z-]+/)[0]}.webp`)) ? x : ''); if (k) decors[k] = (decors[k] || 0) + 1
    for (const p of Object.values(s.persos || {})) {
      const g = p.glb || '', n = g.replace(/.*\//, '').replace('.glb', ''), prof = n.match(/^glb-prof-(.+)$/)?.[1]
      const q = g.startsWith('objet:') ? { o: g.slice(6), ...Object.fromEntries(Object.entries(p).filter(([c, v]) => simple(v) && !['glb', 'x', 'y', 'z', 'ry', 'cache'].includes(c))) } : prof ? { p: prof } : ['lina', 'noe'].includes(n) ? { p: n } : aventure.has(n) ? { m: `aventure/${n}` } : animaux.has(n.replace(/^a-/, '')) ? { m: `animaux/${n.replace(/^a-/, '')}` } : null
      if (!q || ['oeuf8', 'fil16'].includes(q.o) || (q.o && !connu(q.o))) continue; if (p.h) q.h = p.h; const c = q.o || q.p || q.m, v = vus.get(c); if (v) v.n++; else vus.set(c, { n: 1, q })
    }
  }
  const l = [...vus.values()].sort((a, b) => b.n - a.n).map(v => v.q), qui = l.filter(q => typeof q.p === 'string' && !q.o && !q.m), choses = l.filter(q => q.o || q.m).slice(0, 4)
  out[f.slice(0, 6)] = { d: Object.keys(decors).sort((a, b) => decors[b] - decors[a])[0], q: (qui.find(q => !['lina', 'noe'].includes(q.p)) || qui[0] || { p: 'riko' }).p, l: choses }
}
// les épisodes pas encore mis en scène : leur décor et leur professeur, d'après le livre de la série (le site)
const PROFS = Object.fromEntries([...fs.readFileSync(path.join(R, 'lib/data/personnages.dart'), 'utf8').matchAll(/Personnage\('(\w+)', "([^"]+)"/g)].map(m => [m[2], m[1]]))
if (process.env.SERIE) for (const f of fs.readdirSync(process.env.SERIE).sort()) { const j = JSON.parse(fs.readFileSync(path.join(process.env.SERIE, f), 'utf8')); for (const e of j.episodes || j) if (!out[e.id]) { const p = e.personnages.map(p => PROFS[p.nom]).find(n => n && !['riko', 'carotte'].includes(n)); out[e.id] = { d: e.decor.fichier.replace(/^decor-|\.jpg$/g, ''), q: p || 'riko', l: [] } } }
fs.writeFileSync(path.join(R, 'jeux-src/grand-lieux.json'), `{\n${Object.entries(out).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); console.log(Object.keys(out).length, 'lieux')
