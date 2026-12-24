// node classe.cjs vue scene[,scene]   → vue-<scene>.png (à mi-temps)   |   node classe.cjs <scene> [debut fin] → sort/<scene>.mp4
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'), { spawn } = require('child_process');
const [, , quoi, a1] = process.argv, D = __dirname, scene = require('./scenes.cjs'), POLICE = path.join(D, '../../assets/fonts/Baloo2-800.ttf');
const srv = http.createServer((q, r) => { if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html;charset=utf-8' }); return r.end('<style>@font-face{font-family:B;src:url(/b.ttf)}</style><script src="/classe.out.js"></script><body>'); } const u = path.normalize(q.url), f = q.url === '/b.ttf' ? POLICE : [path.join(D, u), path.join(D, 'modeles', u), path.join(D, 'modeles/profs', u)].find((x) => fs.existsSync(x)); if (!f) { console.log('absent', u); r.writeHead(404); return r.end(); } r.end(fs.readFileSync(f)); }).listen(0, '127.0.0.1', async () => {
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const n of quoi === 'vue' ? a1.split(',') : [quoi]) {
    const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { console.log(String(e).slice(0, 400)); process.exit(1); }); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    const bidon = scene(n, Array(24).fill([0, 0])); await p.evaluate((e) => { window.ECH = e; }, +(process.env.ECH || 1)); await p.evaluate((x) => window.monter(x), [...new Set(bidon.persos.map((q) => q.id))]); const S = scene(n, await p.evaluate(() => window.PLACES));
    const im = (t) => p.evaluate(([t, S]) => window.image(t, S.T, S.persos, S.cam, S.classe), [t, S]);
    if (quoi === 'vue') { const tv = +(process.env.INSTANT || S.T * .45); await im(tv - .04); const d = Date.now(); await im(tv); await p.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }); console.log(n, 'ms', Date.now() - d); await p.screenshot({ path: `${D}/vue-${n}${process.env.INSTANT ? '@' + process.env.INSTANT : ''}.png` }); }
    else { fs.mkdirSync(`${D}/sort`, { recursive: true }); const N = Math.round(S.T * 24), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-g', '24', `${D}/sort/${n}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let i = 0; i < N; i++) { await im(i / 24); const b = Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', .95))).split(',')[1], 'base64'); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log(n, 'fini', N); }
    await p.close(); }
  await nav.close(); srv.close();
});
