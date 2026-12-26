// Les pages du livre du code en images : node tool/livre-code/pages.cjs <enfant|parents>.html <dossier> [échelle]
// Dit aussi si un texte dépasse de sa page.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs')
const [f, sortie, k = 2] = process.argv.slice(2), polices = path.join(__dirname, '../../assets/fonts')
;(async () => {
  fs.mkdirSync(sortie, { recursive: true })
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 595, height: 842 }, deviceScaleFactor: +k })
  await p.goto('file://' + path.resolve(f))
  const police = (nom, poids, fichier) => `@font-face{font-family:"${nom}";font-weight:${poids};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(polices, fichier)).toString('base64')})}`
  await p.addStyleTag({ content: police('Baloo 2', 700, 'Baloo2-700.ttf') + [400, 600, 700, 800].map(n => police('Nunito', n, `Nunito-${n}.ttf`)).join('') })
  await p.evaluate(() => document.fonts.ready)
  const pages = await p.$$('.page')
  console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((s, i) => { const m = s.querySelector('main'); if (!m) return []; const h = m.getBoundingClientRect(), bas = Math.max(...[...m.querySelectorAll('*')].map(e => e.getBoundingClientRect().bottom)), d = Math.max(...[...m.querySelectorAll('*')].map(e => e.getBoundingClientRect().right)), dedans = [...m.querySelectorAll('.boite,.vignette,.oie')].filter(e => e.scrollHeight > e.clientHeight + 2).length; return bas > h.bottom + 1 || d > h.right + 1 || dedans ? [[i + 1, Math.round(bas - h.bottom), Math.round(d - h.right), dedans]] : [] }))))
  for (const [i, s] of pages.entries()) await s.screenshot({ path: `${sortie}/${String(i + 1).padStart(2, '0')}.png` })
  await b.close()
})().catch((e) => { console.error(e); process.exit(1); })
