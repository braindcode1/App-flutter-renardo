// Dessin animé vertical (1080 × 1920) : personnages GLB + décors + voix déjà enregistrées.
// node film.mjs scenario.mjs sortie.mp4            → le film compressé
// node film.mjs scenario.mjs planche.jpg 1.5,4,9   → des images de contrôle à ces secondes
// Le scénario : voir episodes/s01e01.mjs. Tout est calculé à partir du temps : plusieurs navigateurs filment en même temps.
import { createServer } from 'http'; import { existsSync, readFileSync, mkdtempSync, rmSync } from 'fs'; import { createRequire } from 'module'
import { resolve, dirname, join } from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { spawn, execFileSync } from 'child_process'; import { tmpdir } from 'os'
const ici = dirname(fileURLToPath(import.meta.url)), rac = resolve(ici, '../..'), { chromium } = createRequire(import.meta.url)('playwright')
const [sc, so, temps] = process.argv.slice(2), N = +process.env.N || 4, F = 24, S = (await import(pathToFileURL(resolve(sc)))).default
const duree = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])
const enveloppe = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '12000', '-f', 's16le', '-'], { maxBuffer: 1e9 }), n = 12000 / F, r = []; for (let i = 0; i < b.length / 2; i += n) { let s = 0, k = 0; for (let j = i; j < i + n && j < b.length / 2; j++, k++) s += b.readInt16LE(j * 2) ** 2; r.push(Math.sqrt(s / k) / 32768) } const m = Math.max(...r); return r.map(x => +(x / m).toFixed(2)) }
let t0 = 0; const son = []
for (const p of S.plans) {
  let v = .35; for (const x of p.voix || []) { x.t ??= v; x.d = duree(x.f); x.env = enveloppe(x.f); v = x.t + x.d + (x.pause ?? .35); son.push({ f: x.f, t: t0 + x.t, v: 1, voix: 1 }) }
  for (const x of p.sons || []) son.push({ f: x.f, t: t0 + x.t, v: x.v ?? .5 })
  p.t0 = t0; p.s ??= +(v + .1).toFixed(2); t0 += p.s
}
const D = t0, pub = {}; let n = 0; const url = f => { if (!existsSync(f)) throw 'absent : ' + f; const k = `/f/${n++}.${f.split('.').pop()}`; pub[k] = f; return k }
for (const p of S.plans) { p.decor = url(p.decor); for (const x of p.persos || []) x.glb = url(x.glb); for (const x of p.cartes || []) x.img = url(x.img); for (const x of p.voix || []) delete x.f; delete p.sons }
const page = readFileSync(join(ici, 'film.html'), 'utf8').replace('__S__', JSON.stringify({ plans: S.plans, D, F, Q: +process.env.Q || .75 }))
const T = { js: 'text/javascript', glb: 'model/gltf-binary', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', ttf: 'font/ttf' }
const srv = createServer((q, a) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u == '/') return a.writeHead(200, { 'content-type': 'text/html;charset=utf-8' }).end(page)
  const f = pub[u] || (u.startsWith('/three/') ? rac + '/jeux-src/node_modules' + u : u.startsWith('/glb/') ? rac + '/tool' + u : u.startsWith('/kit/') ? rac + '/tool/campagne' + u : null)
  if (!f || !existsSync(f)) return a.writeHead(404).end(); a.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }).end(readFileSync(f)) })
await new Promise(r => srv.listen(0, '127.0.0.1', r))
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const ouvrir = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.log('ERREUR', e.message); process.exit(1) }); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.pret', null, { timeout: 300000 }); return p }
const chrono = [0, 0], image = async (p, t) => { const a = Date.now(); await p.evaluate(t => window.dessine(t), t); const b = Date.now(); chrono[0] += b - a; try { return await p.screenshot({ type: 'jpeg', quality: 93 }) } finally { chrono[1] += Date.now() - b } }
const dos = mkdtempSync(join(tmpdir(), 'film-'))
try {
  console.log('durée', D.toFixed(1), S.plans.map(p => p.t0.toFixed(1)).join(' '))
  if (temps) {
    const { writeFileSync } = await import('fs'), p = await ouvrir(), fs = []; for (const [i, t] of temps.split(',').entries()) { const f = join(dos, i + '.jpg'); writeFileSync(f, await image(p, +t)); fs.push(f) }
    console.log('dessin', chrono[0], 'photo', chrono[1], 'ms')
    execFileSync('montage', [...fs, '-resize', '360x', '-tile', '5x', '-geometry', '+4+4', so])
  } else {
    const total = Math.round(D * F), bouts = await Promise.all([...Array(N).keys()].map(async i => {
      const p = await ouvrir(), a = Math.round(total * i / N), z = Math.round(total * (i + 1) / N), f = join(dos, i + '.mp4')
      const e = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', F, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), fin = new Promise((r, x) => e.on('close', c => c ? x('ffmpeg ' + c) : r()))
      for (let k = a; k < z; k++) { const o = await image(p, k / F); if (!e.stdin.write(o)) await new Promise(r => e.stdin.once('drain', r)); if ((k - a) % 120 == 0) console.log(i, k - a, '/', z - a) }
      e.stdin.end(); await fin; await p.close(); return f
    }))
    const { writeFileSync } = await import('fs'); writeFileSync(join(dos, 'l.txt'), bouts.map(f => `file '${f}'`).join('\n'))
    const en = ['-f', 'concat', '-safe', '0', '-i', join(dos, 'l.txt'), '-stream_loop', '-1', '-i', S.musique]; for (const x of son) en.push('-i', x.f)
    const f = son.map((x, i) => `[${i + 2}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${x.v},adelay=${Math.round(x.t * 1000)}:all=1[s${i}]`), V = son.map((x, i) => x.voix ? `[s${i}]` : '').join(''), E = son.map((x, i) => x.voix ? '' : `[s${i}]`).join(''), nv = son.filter(x => x.voix).length, ne = son.length - nv
    f.push(`${V}amix=inputs=${nv}:normalize=0:duration=longest,apad,atrim=0:${D},asplit[v1][v2]`, `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${S.volume ?? .3},atrim=0:${D},afade=t=out:st=${D - 2}:d=2[m]`, '[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=80:release=500[md]', `[v1][md]${E}amix=inputs=${2 + ne}:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]`)
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...en, '-filter_complex', f.join(';'), '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-t', D.toFixed(3), so], { stdio: 'inherit' })
  }
} finally { await b.close(); srv.close(); rmSync(dos, { recursive: true, force: true }) }
