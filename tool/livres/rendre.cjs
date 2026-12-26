// node rendre.cjs <liste.json> : chaque entrée {html, dossier, n} devient dossier/01.jpg, 02.jpg…
const { chromium } = require('playwright'); const fs = require('fs')
const liste = JSON.parse(fs.readFileSync(process.argv[2])); const N = +(process.argv[3] || 4)
;(async () => {
  const nav = await chromium.launch(); let i = 0; const soucis = []
  await Promise.all(Array.from({ length: N }, async () => {
    let ctx, p, k = 0
    while (i < liste.length) {
      const t = liste[i++]
      if (k++ % 25 === 0) { if (ctx) await ctx.close(); ctx = await nav.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.2 }); p = await ctx.newPage() }
      try {
        await p.goto('file://' + t.html)
        const s = await p.evaluate(async () => {
          await document.fonts.ready
          const s = [], casse = [...document.images].filter(x => !x.naturalWidth).map(x => x.src)
          // un texte court prend la place qu'on lui laisse
          for (const e of document.querySelectorAll('.txt')) {
            const haut = () => [...e.children].reduce((t, c) => t + c.getBoundingClientRect().height, 0)
            const max = Math.min(60, parseFloat(getComputedStyle(e).fontSize) * 1.42); let f = parseFloat(getComputedStyle(e).fontSize)
            while (f < max && haut() < e.clientHeight * .52) { f += 1.5; e.style.fontSize = f + 'px' }
          }
          for (const e of document.querySelectorAll('.ajuste')) {
            const min = e.tagName === 'H1' ? 44 : 18
            let f = parseFloat(getComputedStyle(e).fontSize)
            const serre = ['H1', 'H2', 'H3', 'B'].includes(e.tagName) ? .42 : 0
            const trop = () => e.scrollHeight > e.clientHeight + 2 + f * serre || e.scrollWidth > e.clientWidth + 2
            while (trop() && f > min) { f -= 1.5; e.style.fontSize = f + 'px' }
            if (trop()) s.push('déborde : ' + e.textContent.slice(0, 60))
          }
          for (const e of document.querySelectorAll('.f')) if (e.scrollHeight > e.clientHeight + 3) s.push('page trop pleine : ' + e.textContent.slice(0, 60))
          return s.concat(casse.map(x => 'image absente : ' + x))
        })
        if (s.length) soucis.push([t.html, s])
        const n = await p.locator('.p').count()
        fs.mkdirSync(t.dossier, { recursive: true })
        // karaoké : l'heure et la place de chaque syllabe, en millièmes de la page
        const k = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.p')].map((s, j) => {
          const o = s.getBoundingClientRect(), m = (x, d) => Math.round(x / d * 1000)
          return [j, [...s.querySelectorAll('[data-t]')].map(e => { const r = e.getBoundingClientRect(); return [...e.dataset.t.split(',').map(Number), m(r.left - o.left, 900), m(r.top - o.top, 1200), m(r.width, 900), m(r.height, 1200)] })]
        }).filter(x => x[1].length)))
        if (Object.keys(k).length) fs.writeFileSync(`${t.dossier}/k.json`, JSON.stringify(k))
        for (let j = 0; j < n; j++) await p.screenshot({ path: `${t.dossier}/${String(j + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90, fullPage: true, clip: { x: 0, y: j * 1200, width: 900, height: 1200 } })
      } catch (e) { soucis.push([t.html, ['erreur ' + e.message.slice(0, 200)]]) }
    }
  }))
  fs.writeFileSync(process.argv[2] + '.soucis.json', JSON.stringify(soucis, null, 1)); console.log(liste.length, 'livres,', soucis.length, 'soucis'); await nav.close()
})()
