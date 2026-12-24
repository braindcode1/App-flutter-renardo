// Rend la brochure : node brochure-rendre.cjs <dossier> [--pdf]. Écrit pages/NN.png, signale les textes qui sortent de la page ou se chevauchent.
const { chromium } = require('playwright'), fs = require('fs'), D = process.argv[2];
(async () => {
  const n = await chromium.launch(), p = await n.newPage({ viewport: { width: 1920, height: 1080 } }); await p.goto('file://' + D + '/brochure.html'); await p.evaluate(() => document.fonts.ready); fs.mkdirSync(D + '/pages', { recursive: true });
  const pb = await p.evaluate(() => [...document.querySelectorAll('.p')].flatMap((s, i) => { const R = s.getBoundingClientRect(), o = [], t = [...s.querySelectorAll('.t')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), z = parseFloat(getComputedStyle(e).fontSize) * (getComputedStyle(e).fontFamily === 'Baloo2' ? .36 : .2); return [e, { left: b.left, right: b.right, top: b.top + z, bottom: b.bottom - z }]; });
    t.forEach(([e, b], k) => { if (b.left < R.left + 20 || b.right > R.right - 20 || b.bottom > R.bottom - 20 || b.top < R.top) o.push(`p${i + 1} sort : ${e.textContent}`); const w = parseFloat(e.style.width); if (e.scrollWidth > w + 2) o.push(`p${i + 1} trop large : ${e.textContent}`);
      t.slice(k + 1).forEach(([f, c]) => { const m = 8; if (b.left < c.right - m && c.left < b.right - m && b.top < c.bottom - m && c.top < b.bottom - m) o.push(`p${i + 1} chevauche : ${e.textContent} / ${f.textContent}`); }); }); return o; }));
  console.log(pb.join('\n') || 'aucun débordement'); const s = await p.$$('.p');
  for (const [i, e] of s.entries()) await e.screenshot({ path: `${D}/pages/${String(i + 1).padStart(2, '0')}.png` });
  if (process.argv.includes('--pdf')) await p.pdf({ path: D + '/brochure.pdf', width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  await n.close();
})();
