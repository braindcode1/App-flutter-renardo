// node filmer.cjs <S> <part>/<nombre> : filme et compresse (crf 27) les vidéos qui manquent → S/camp/mp4/<id>.mp4
const { chromium } = require('playwright'), fs = require('fs'), { spawn } = require('child_process'); const S = process.argv[2], [k, n] = process.argv[3].split('/').map(Number), IPS = 24, O = S + '/camp/mp4'; fs.mkdirSync(O, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let id; p.on('pageerror', (e) => { console.log('ERREUR', id, e.message); process.exit(1); }); const c = await p.context().newCDPSession(p);
  for (id of fs.readdirSync(S + '/camp/v').sort().filter((_, i) => i % n === k)) {
    const out = `${O}/${id}.mp4`; if (fs.existsSync(out)) continue; const d0 = Date.now(); await p.goto(`file://${S}/camp/v/${id}/page.html`); const D = await p.evaluate(() => pret()), N = Math.round(D * IPS);
    const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', IPS, '-i', '-', '-i', `${S}/camp/v/${id}/son.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-threads', '2', '-profile:v', 'high', '-preset', 'medium', '-tune', 'animation', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ac', '1', '-b:a', '80k', '-movflags', '+faststart', '-shortest', '-f', 'mp4', out + '.part'].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) { await p.evaluate((x) => aller(x), i / IPS); const j = Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true })).data, 'base64'); if (!f.stdin.write(j)) await new Promise((r) => f.stdin.once('drain', r)); }
    f.stdin.end(); const code = await new Promise((r) => f.on('close', r)); if (code) { console.log('ECHEC', id); continue; } fs.renameSync(out + '.part', out); console.log(id, N, 'images', ((Date.now() - d0) / 1000).toFixed(0) + ' s', (fs.statSync(out).size / 1e6).toFixed(1) + ' Mo');
  }
  await b.close(); console.log('part finie', k);
})();
