// Filme une page : node filmer.cjs <page.html> <sortie.mp4> <l> <h>, ou --planche t1,t2… <dossier> pour voir des instants
const { chromium } = require('playwright'), fs = require('fs'), { spawn } = require('child_process'), [, , page, sortie, L, H, inst] = process.argv, IPS = 24;
(async () => {
  const n = await chromium.launch(), p = await n.newPage({ viewport: { width: +L, height: +H } }); p.on('pageerror', (e) => { console.log('ERREUR', e.message); process.exit(1); });
  await p.goto('file://' + page); const D = await p.evaluate(() => pret()), c = await p.context().newCDPSession(p), prise = async (t) => { await p.evaluate((x) => aller(x), t); return Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true })).data, 'base64'); };
  console.log('durée', D);
  if (inst) { fs.mkdirSync(sortie, { recursive: true }); const T = inst === 'scenes' ? await p.evaluate(() => SC.flatMap((s) => [s.d + (s.f - s.d) * .45, s.f - .45])) : inst.split(',').map(Number); let i = 0; for (const t of T) fs.writeFileSync(`${sortie}/${String(++i).padStart(2, '0')}.jpg`, await prise(t)); await n.close(); return; }
  const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', IPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', sortie].map(String).map((x) => x), { stdio: ['pipe', 'inherit', 'inherit'] }), [de, a] = (process.env.PART || '0,1').split(',').map(Number), N = Math.round(D * IPS), i0 = Math.round(N * de), i1 = Math.round(N * a), d0 = Date.now();
  for (let i = i0; i < i1; i++) { if (!f.stdin.write(await prise(i / IPS))) await new Promise((r) => f.stdin.once('drain', r)); if (i % 240 === 0) console.log(i, '/', N, ((Date.now() - d0) / 1000).toFixed(0) + ' s'); }
  f.stdin.end(); await new Promise((r) => f.on('close', r)); console.log('fini'); await n.close();
})();
