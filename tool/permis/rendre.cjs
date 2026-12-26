// Pose chaque dessin officiel sur un fond transparent (320 px au plus) : liste JSON sur l'entrée standard [{nom, svg | fichier}] → <dossier>/<nom>.webp
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const L = JSON.parse(fs.readFileSync(0, 'utf8')), dossier = process.argv[2], b = await chromium.launch(), p = await b.newPage(); await p.setJavaScriptEnabled?.(true);
  for (const { nom, svg, fichier } of L) {
    const brut = svg ? Buffer.from(svg) : fs.readFileSync(fichier), type = svg || fichier.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
    const u = await p.evaluate(async ({ d, max }) => { const i = new Image(); i.src = d; await i.decode(); const w = i.naturalWidth || 300, h = i.naturalHeight || 300, k = max / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.9); }, { d: `data:${type};base64,${brut.toString('base64')}`, max: 320 });
    fs.writeFileSync(path.join(dossier, `${nom}.webp`), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close(); console.log(L.length, 'images');
})().catch((e) => { console.error(e); process.exit(1); });
