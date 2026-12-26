// Pose les vrais écrans de l'application sur le film de Riko (riko.mjs) :
//   node tool/livres/film/habiller.mjs <dossier des écrans filmés> <film de Riko.mp4> <sortie.mp4>        ou <sortie.jpg> 2,8,14 (contrôle)
// Les écrans : flutter test tool/bibliotheque_captures_test.dart --dart-define=FILM=<dossier> (voir LISEZMOI.md).
import { createRequire } from 'module'; import { execFileSync, spawn } from 'child_process'; import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'fs'; import { join, resolve } from 'path'; import { tmpdir } from 'os'; import { pathToFileURL } from 'url'
import { PLANS } from './plans.mjs'
const [E, film, sortie, temps] = process.argv.slice(2), { chromium } = createRequire(import.meta.url)('playwright'), F = 24, ecrans = resolve(E)
let t0 = 0; const debut = Object.fromEntries(PLANS.map(([id, , d]) => { const a = t0; t0 += d; return [id.replace(/.*-/, 'p'), [a, d]] })), D = t0
const page = `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:transparent}
img{position:absolute;opacity:0;will-change:transform}.tel{border:16px solid #10151F;border-radius:62px;background:#10151F;box-shadow:0 40px 90px rgba(20,8,0,.55)}.livre{border-radius:10px 20px 20px 10px;box-shadow:0 30px 60px rgba(20,8,0,.55),inset 8px 0 0 rgba(0,0,0,.2)}</style>
<script>
const P = ${JSON.stringify(debut)}, E = ${JSON.stringify(pathToFileURL(ecrans).href)}, img = {}, bo = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ressort = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, doux = u => (u = bo(u), u * u * (3 - 2 * u))
const pret = {}, charge = src => pret[src] ??= (() => { const i = new Image(); i.src = E + '/' + src; return i.decode().then(() => i) })()
/** Une image posée : son plan, quand elle entre et sort, où, sa largeur, son angle. */
const pose = async (cle, src, cl, t, a, b, x, y, l, r = 0, de = [0, 700]) => {
  let i = img[cle]; if (!i) { i = img[cle] = document.body.appendChild(new Image()); i.className = cl; i.style.width = l + 'px' }
  if (t < a || t > b) return void (i.style.opacity = 0)
  if (i.dataset.src !== src) { await charge(src); i.src = E + '/' + src; await i.decode(); i.dataset.src = src }
  const e = ressort((t - a) / .55), s = doux((b - t) / .3), o = Math.sin(t * 1.5 + x) * 5
  i.style.opacity = Math.min(1, (t - a) * 6) * s; i.style.left = x + 'px'; i.style.top = y + 'px'; i.style.zIndex = Math.round(a * 10)
  i.style.transform = \`translate(\${de[0] * (1 - e)}px,\${de[1] * (1 - e) + o}px) rotate(\${r * e}deg) scale(\${.7 + .3 * e})\`
}
const n3 = n => String(n).padStart(3, '0'), suite = (d, t, n, v = 1, dec = 0) => d + '/' + n3(bo(Math.floor(t * 24 * v) + dec, 0, n - 1)) + '.png'
window.dessine = async T => {
  const u = p => T - P[p][0], fin = p => P[p][1] - .15, T1 = [452, 400, 580]
  await pose('a', suite('etageres', u('p2') - .4, 144), 'tel', u('p2'), .35, fin('p2'), ...T1, 2, [500, 0])
  // la parade des couvertures : une par genre, au rythme de la phrase
  for (const [i, [s, a, x, y, r]] of [['super-heros-04', .35, 70, 385, -7], ['manga-10', 1.5, 590, 365, 6], ['enquetes-01', 2.9, 150, 400, 4], ['princesses-10', 3.9, 520, 395, -5]].entries()) await pose('c' + i, 'pages/' + s + '-0.webp', 'livre', u('p3'), a, fin('p3'), x, y, 400, r)
  await pose('f', suite('fable', u('p4') - .3, 150), 'tel', u('p4'), .25, 2.45, ...T1, 2, [500, 0])
  await pose('k', suite('karaoke', u('p4') - 2.3, 144, 1.3, 12), 'tel', u('p4'), 2.3, fin('p4'), ...T1, -2, [500, 0])
  for (const [i, [n, a, r]] of [[0, .3, 4], [4, 1.9, -3], [5, 3.1, 3], [6, 4.2, -2]].entries()) await pose('m' + i, 'pages/miamonde-01-' + n + '.webp', 'livre', u('p5'), a, fin('p5'), 440, 520, 580, r, [500, 100])
  await pose('g', suite('fable', u('p6') - .6, 150, .85), 'tel', u('p6'), .3, fin('p6'), ...T1, 0, [500, 0])
  await pose('b', 'bravo.png', 'tel', u('p7'), .3, fin('p7'), ...T1, 2, [500, 0])
  await pose('fg', suite('fete-g', u('p20') - .5, 204, 1.08), 'tel', u('p20'), .2, fin('p20'), 34, 420, 500, -2, [-400, 0])
  await pose('ff', suite('fete-f', u('p20') - .8, 204, 1.08), 'tel', u('p20'), .5, fin('p20'), 546, 480, 500, 2, [400, 0])
}
</script>`
const dos = mkdtempSync(join(tmpdir(), 'habille-')), nav = await chromium.launch({ args: ['--allow-file-access-from-files'] })
try {
  const f = join(dos, 'p.html'); writeFileSync(f, page)
  const l = +(process.env.L || 720), ouvrir = async () => { const p = await nav.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: l / 1080 }); p.on('pageerror', e => { console.log(e); process.exit(1) }); await p.goto(pathToFileURL(f).href); return p }
  const image = async (p, t) => { await p.evaluate(t => window.dessine(t), t); return p.screenshot({ type: 'png', omitBackground: true }) }
  if (temps) {
    const p = await ouvrir(), L = []
    for (const [i, t] of temps.split(',').entries()) { const a = join(dos, i + '.png'), b = join(dos, i + 'b.png'); writeFileSync(a, await image(p, +t)); if (existsSync(film)) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', t, '-i', film, '-i', a, '-filter_complex', `[0:v]scale=${l}:-2[f];[f][1:v]overlay`, '-frames:v', '1', b]); L.push(b) } else L.push(a) }
    execFileSync('montage', [...L, '-resize', '300x', '-tile', '8x', '-geometry', '+4+4', '-background', '#777', sortie])
  } else {
    const N = 3, total = Math.round(D * F), M = 12, bouts = []; let k = 0
    await Promise.all(Array.from({ length: N }, async () => { const p = await ouvrir(); for (let i; (i = k++) < M;) {
      const a = Math.round(total * i / M), z = Math.round(total * (i + 1) / M), o = bouts[i] = join(dos, i + '.mov')
      const e = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-r', F, '-i', '-', '-c:v', 'qtrle', o], { stdio: ['pipe', 'inherit', 'inherit'] }), ferme = new Promise((r, x) => e.on('close', c => c ? x('ffmpeg ' + c) : r()))
      for (let j = a; j < z; j++) if (!e.stdin.write(await image(p, j / F))) await new Promise(r => e.stdin.once('drain', r))
      e.stdin.end(); await ferme } }))
    writeFileSync(join(dos, 'l.txt'), bouts.map(b => `file '${b}'`).join('\n'))
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', film, '-f', 'concat', '-safe', '0', '-i', join(dos, 'l.txt'), '-filter_complex', `[0:v]scale=${l}:-2[f];[f][1:v]overlay=shortest=0,format=yuv420p[v]`, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', process.env.CRF || '24', '-c:a', 'copy', '-movflags', '+faststart', sortie], { stdio: 'inherit' })
  }
} finally { await nav.close(); rmSync(dos, { recursive: true, force: true }) }
