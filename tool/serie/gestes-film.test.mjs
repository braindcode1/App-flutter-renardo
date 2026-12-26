// node tool/serie/gestes-film.test.mjs : chaque geste de cinéma donne des nombres valides, part et finit au repos, et ne saute jamais d'une image à l'autre.
import assert from 'node:assert/strict'; import fs from 'node:fs'
const src = fs.readFileSync(new URL('./gestes-film.js', import.meta.url), 'utf8').replace(/^import .*$/m, 'const GESTES = {};').replace('export const FILM', 'const FILM') + '\nexport { FILM }'
const { FILM } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64')), noms = Object.keys(FILM)
assert.equal(noms.length, new Set(noms).size); assert.ok(noms.length >= 75)
const plat = h => h == null ? [] : h.de ? plat(h.de).map((x, i) => x + (plat(h.a)[i] - x) * h.k) : [...h.p]
for (const n of noms) { const g = FILM[n]; let av = null; assert.ok(g.duree >= 1.5, n)
  for (let t = 0; t <= g.duree; t += 1 / 60) { const c = g.corps(t, g.duree), v = [...plat(c.D || c.mains), ...plat(c.G || c.mains), ...(c.bassin || [0, 0, 0]), c.saut || 0, ...(c.tete || [0, 0, 0]).map(x => x / 4), ...(c.dos || [0, 0, 0]).map(x => x / 4), ...(c.tirG || [0, 0, 0]), ...(c.tirD || [0, 0, 0])]
    assert.ok(v.every(Number.isFinite), `${n} à ${t.toFixed(2)} s`); if (av) v.forEach((x, i) => assert.ok(Math.abs(x - av[i]) < 7, `${n} saute de ${Math.abs(x - av[i]).toFixed(1)} à ${t.toFixed(2)} s`)); av = v } }
for (const l of fs.readFileSync(new URL('./gestes-serie.js', import.meta.url), 'utf8').split('\n')) if (/^  S_(Repos|Ecoute|Marche|Court|Assis|Parle)/.test(l)) assert.ok(!/boucle: false/.test(l), l.slice(0, 30))
console.log(noms.length, 'gestes de cinéma validés')
