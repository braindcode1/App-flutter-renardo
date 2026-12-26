// Les quatre pages neuves en grand (3200 × 1800), sans étincelles : node auto_ecole_pages.cjs <dossier>
const { chromium } = require('playwright'), D = process.argv[2];
(async () => { const n = await chromium.launch(), p = await n.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 5 / 3 }); await p.goto('file://' + D + '/p31.html?nu'); await p.evaluate(() => pret());
  let k = 31; for (const t of [25.9, 30.8, 47, 61.7]) { await p.evaluate((x) => aller(x), t); await p.screenshot({ path: `${D}/page-${k++}.png` }); } await n.close(); })().catch((e) => { console.error(e); process.exit(1); });
