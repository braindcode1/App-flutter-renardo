// Les huit pages neuves en grand (3200 × 1800), sans étincelles : node nouveautes_pages.cjs <dossier>
const { chromium } = require('playwright'), D = process.argv[2];
(async () => { const n = await chromium.launch(), p = await n.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 5 / 3 }); await p.goto('file://' + D + '/p23.html?nu'); await p.evaluate(() => pret());
  let k = 23; for (const t of [14.4, 31.3, 43.1, 52.4, 71.3, 90, 98.1, 114.4]) { await p.evaluate((x) => aller(x), t); await p.screenshot({ path: `${D}/page-${k++}.png` }); } await n.close(); })();
