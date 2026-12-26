// Dessin animé vertical (1080 × 1920) : un vrai décor, des personnages qui marchent, se parlent et bougent les mains.
// node dessin.mjs scenario.mjs sortie.mp4            → le film compressé
// node dessin.mjs scenario.mjs planche.jpg 1.5,4,9   → des images de contrôle à ces secondes (ou « s2:1.5 » : scène 2)
// Le scénario (episodes/*.mjs) est une suite d'actions, dans l'ordre où on les raconte :
//   { dit: 'l1' }                 une réplique (mots.json) ; `geste`, `a` (à qui), `pause`, `avec` (sans attendre la fin)
//   { va: 'lina', a: [x, z, y], d: 2 } il marche jusque-là ; `attend: true` : la suite attend qu'il soit arrivé
//   { geste: 'lina', nom, v, d }  { regarde: 'lina', vers: 'noe' | [x, z] | degrés }  { humeur: 'lina', est: 'joie' }
//   { plan: ['lina', 'noe'], type: 'gros|taille|moyen|large|tresLarge', angle, haut, avance, tourne, suit }
// Réglages : N navigateurs, E et Q (taille et finesse : E=.6667 Q=.6667 donne du 720 × 1280), CRF, REPRISE, CONTROLE=1, VOIR=1, L et K (planche)
//   { attend: 1 }  { son: fichier, v }  { fx: type, d, sur, … }  { taille: 'roi', a: 0.3, d: 1 }  { gris: 1, d: 2 }
//   { chante: 'texte', mots: [[mot, début, fin]], par: ['lina'] }  { defile: [[rôle, nom]], d: 12 }   (génériques)
//   { mot: 'Vivant !', sur: 'lina', d: 2 }  { panneau: [...], }  { coche: 0, ok: true }  { finPanneau: true }  { titre, petit, d }  { tremble: .03, d }  { eclat: true }
import { createServer } from 'http'; import { existsSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from 'fs'; import { createRequire } from 'module'
import { resolve, relative, dirname, join } from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { spawn, execFileSync } from 'child_process'; import { tmpdir } from 'os'
const ici = dirname(fileURLToPath(import.meta.url)), rac = resolve(ici, '../..'), { chromium } = createRequire(import.meta.url)('playwright')
const [sc, so, temps] = process.argv.slice(2), N = +process.env.N || 4, F = +process.env.IPS || (process.env.REPRISE ? 24 : 30), S = (await import(pathToFileURL(resolve(sc)))).default
const duree = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])
const enveloppe = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '12000', '-f', 's16le', '-'], { maxBuffer: 1e9 }), n = 12000 / F, r = []; for (let i = 0; i < b.length / 2; i += n) { let s = 0, k = 0; for (let j = i; j < i + n && j < b.length / 2; j++, k++) s += b.readInt16LE(j * 2) ** 2; r.push(Math.sqrt(s / k) / 32768) } const m = Math.max(...r); return r.map(x => +Math.min(1, x / m * 1.25).toFixed(2)) }
const MOTS = JSON.parse(readFileSync(join(S.voix, 'mots.json'))), pub = {}; let n = 0; const urls = {}, url = f => { if (f == 'feuille' || f.startsWith('objet:')) return f; if (!existsSync(f)) throw 'absent : ' + f; return urls[f] ??= (() => { const k = `/f/${n++}.${f.split('.').pop()}`; pub[k] = f; return k })() }
let t0 = 0; const son = []
for (const p of S.scenes) {
  let t = p.debut ?? .5; const P = p.persos; Object.assign(p, { voix: [], fx: [], cadres: [], mots: [], panneaux: [], gris: [], tremble: [], eclats: [], titres: [], fondu: p.fondu ?? .3 }); let fin = 0
  for (const x of Object.values(P)) { x.glb = url(x.glb); if (x.anim) x.anim = url(x.anim); x.chemin = [[0, ...x.place]]; x.gestes = []; x.regards = [[-9, x.ry ?? 0]]; x.humeurs = [x.humeur || 'content'].flat().map(q => [-9, q]); x.tailles = []; x.borne = (x.borne ?? 42) * Math.PI / 180; delete x.ry }
  for (const a of p.script) {
    const [k] = Object.keys(a); fin = Math.max(fin, t)
    if (k == 'dit') { const f = join(S.voix, a.dit + '.mp3'), m = MOTS[a.dit], par = S.qui[m.par], d = duree(f), T = t + (a.retard || 0); p.voix.push({ par, t: T, d, env: enveloppe(f), mots: m.mots, texte: m.texte }); son.push({ f, t: t0 + T, v: a.v ?? 1, voix: 1, echo: a.echo })
      if (P[par]) { for (const [i, x] of Object.entries(P)) if (i != par && !x.tetu && a.a !== false) x.regards.push([T, par]); if (a.a) P[par].regards.push([T - .1, a.a]); if (a.geste) P[par].gestes.push([T - .1, ...[a.geste].flat()]) }
      if (!a.avec) t = T + d + (a.pause ?? .3); fin = Math.max(fin, T + d) }
    else if (k == 'va') { const c = P[a.va].chemin, q = c.at(-1), d = a.d ?? Math.hypot(a.a[0] - q[1], a.a[1] - q[2]) / .62, T = Math.max(t + (a.retard || 0), q[0]); if (T > q[0]) c.push([T, ...q.slice(1)]); c.push([T + d, ...a.a]); fin = Math.max(fin, a.dehors ? 0 : T + d); if (a.attend) t = T + d }
    else if (k == 'attend') t += a.attend
    else if (k == 'chante') { const m = a.mots, T = t + (a.retard || 0), d = m.at(-1)[2] + .1, env = Array.from({ length: Math.ceil(d * F) }, (_, i) => m.some(q => i / F >= q[1] && i / F < q[2]) ? .5 + .35 * Math.abs(Math.sin(i * 1.1)) : 0); for (const par of a.par || ['-']) p.voix.push({ par, t: T, d, env, mots: m, texte: a.chante }) }   // la chanson est dans la musique : ici, seulement les bouches et les paroles
    else if (k == 'defile') p.defile = { lignes: a.defile, t0: t, d: a.d }
    else if (k == 'plan') p.cadres.push({ ...a, sur: a.plan, t0: t + (a.retard || 0) })
    else if (k == 'geste') for (const q of [].concat(a.geste)) P[q].gestes.push([t + (a.retard || 0), a.nom, a.v || 1, a.d])
    else if (k == 'regarde') for (const q of [].concat(a.regarde)) P[q].regards.push([t + (a.retard || 0), a.vers])
    else if (k == 'humeur') for (const i of [a.humeur].flat()) P[i].humeurs.push([t + (a.retard || 0), a.est])
    else if (k == 'son') son.push({ f: a.son, t: t0 + t + (a.retard || 0), v: a.v ?? .5 })
    else if (k == 'fx') p.fx.push({ ...a, type: a.fx, t0: t + (a.retard || 0), t1: a.d ? t + (a.retard || 0) + a.d : 1e3 })
    else if (k == 'taille') P[a.taille].tailles.push([t + (a.retard || 0), a.d || .4, a.a])
    else if (k == 'gris') p.gris.push([t, a.d || 1.5, a.gris])
    else if (k == 'mot') p.mots.push({ ...a, texte: a.mot, t0: t + (a.retard || 0), t1: t + (a.retard || 0) + (a.d || 2) })
    else if (k == 'panneau') p.panneaux.push({ items: a.panneau, coches: {}, t0: t, t1: 1e3 })
    else if (k == 'coche') p.panneaux.at(-1).coches[a.coche] = [t + (a.retard || 0), a.ok !== false]
    else if (k == 'finPanneau') p.panneaux.at(-1).t1 = t
    else if (k == 'titre') p.titres.push({ texte: a.titre, petit: a.petit, t0: t + (a.retard || 0), t1: t + (a.retard || 0) + (a.d || 3) })
    else if (k == 'tremble') p.tremble.push([t, t + (a.d || 1), a.tremble])
    else if (k == 'eclat') p.eclats.push(t)
    else throw 'action inconnue : ' + k
  }
  for (const x of Object.values(P)) { x.regards.sort((a, b) => a[0] - b[0]); x.gestes.sort((a, b) => a[0] - b[0]) }
  p.decor = { ...p.decor, img: url(p.decor.img) }; p.objets = (p.objets || []).map(x => ({ ...x })); p.decor.sol ??= .6; for (const x of p.objets || []) x.glb = url(x.glb); delete p.script
  p.t0 = t0; p.s = p.long ?? +(Math.max(fin, t) + (p.fin ?? .4)).toFixed(2); t0 += p.s
}
const D = t0, page = readFileSync(join(ici, 'dessin.html'), 'utf8').replace('__S__', () => JSON.stringify({ mots: S.mots, scenes: S.scenes, F, Q: +process.env.Q || .75 })).replace('</style>', () => (S.style || '') + '</style>')
const T = { js: 'text/javascript', glb: 'model/gltf-binary', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', ttf: 'font/ttf', woff2: 'font/woff2' }
for (const x of [S.musique, ...son.map(x => x.f)]) if (!existsSync(x)) { console.log('SON ABSENT', x); process.exit(1) }   // avant de tourner, pas après
/** Le son du film posé sur ses images. SON=film.mp4 : refait seulement le son d'un film déjà tourné (volume 0 = sans musique). */
const mixe = (images, codec) => {
    const en = [...images, '-stream_loop', '-1', '-i', S.musique]; for (const x of son) en.push('-i', x.f)
    const f = son.map((x, i) => `[${i + 2}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${x.v}${x.echo ? ',aecho=0.8:0.7:90|180:0.35|0.2' : ''},adelay=${Math.round(x.t * 1000)}:all=1[s${i}]`), V = son.map((x, i) => x.voix ? `[s${i}]` : '').join(''), E = son.map((x, i) => x.voix ? '' : `[s${i}]`).join(''), nv = son.filter(x => x.voix).length, ne = son.length - nv
if (!nv) f.push(`[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${S.volume ?? 1},atrim=0:${D}[m]`, `[m]${E}amix=inputs=${1 + ne}:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]`)
    else f.push(`${V}amix=inputs=${nv}:normalize=0:duration=longest,apad,atrim=0:${D},asplit[v1][v2]`, `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${S.volume ?? .3},atrim=0:${D},afade=t=out:st=${D - 2}:d=2[m]`, '[m][v2]sidechaincompress=threshold=0.03:ratio=5:attack=80:release=600[md]', `[v1][md]${E}amix=inputs=${2 + ne}:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]`)
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...en, '-filter_complex', f.join(';'), '-map', '0:v', '-map', '[a]', ...codec, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-t', D.toFixed(3), so], { stdio: 'inherit' })
}
if (process.env.SON) { console.log('durée', D.toFixed(1)); mixe(['-i', process.env.SON], ['-c:v', 'copy']); process.exit(0) }
const srv = createServer((q, a) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u == '/') return a.writeHead(200, { 'content-type': 'text/html;charset=utf-8' }).end(page)
  const f = pub[u] || (u.startsWith('/three/') ? rac + '/jeux-src/node_modules' + u : u.startsWith('/serie/') ? ici + u.slice(6) : u.startsWith('/jeux/') ? rac + '/jeux-src/' + u.slice(6) : u.startsWith('/assets/jeux/images/') ? rac + u : u.startsWith('/clips/images/') ? rac + '/tool' + u : u.startsWith('/glb/') ? rac + '/tool' + u : u.startsWith('/kit/') ? rac + '/tool/campagne' + u : null)
  if (!f || (!pub[u] && relative(rac, resolve(f)).startsWith('..')) || !existsSync(f)) return a.writeHead(404).end(); a.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }).end(readFileSync(f)) })
await new Promise(r => srv.listen(0, '127.0.0.1', r))
const nav = [], lancer = async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); nav.push(b); return b }   // un navigateur par morceau : chacun a son propre moteur graphique
const ouvrir = async () => { const p = await (await lancer()).newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +process.env.E || 1 }); p.on('pageerror', e => { console.log('ERREUR', e.stack); process.exit(1) }); p.on('console', m => { if (m.type() == 'error' && !/404/.test(m.text())) console.log(m.text()) }); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.pret', null, { timeout: 300000 }); return p }
const image = async (p, t) => { await p.evaluate(t => window.dessine(t), t); return p.screenshot({ type: 'jpeg', quality: 93 }) }
const dos = mkdtempSync(join(tmpdir(), 'film-'))
try {
  console.log('durée', D.toFixed(1), S.scenes.map(p => p.t0.toFixed(1)).join(' ')); if (process.env.VOIR) for (const p of S.scenes) console.log(p.t0.toFixed(1), p.voix.map(v => v.texte.slice(0, 14) + '@' + (p.t0 + v.t).toFixed(1)).join(' | '))
  if (process.env.CONTROLE) { const p = await ouvrir(); console.log(await p.evaluate(([d, f]) => window.controle(d, f), [D, F])) }   // les têtes, sur tout le film
  else if (temps) {
    const p = await ouvrir(), fs = []; if (process.env.NU) await p.addStyleTag({ content: '#st,#mots,#pan,#titre{display:none!important}' });   // NU=1 : l'image seule, sans texte (affiches)
    const a = Date.now(); for (const [i, t] of temps.split(',').entries()) { const [, s, u] = t.match(/^s(\d+):(.*)/) || [], f = join(dos, i + '.jpg'); writeFileSync(f, await image(p, s ? S.scenes[s - 1].t0 + +u : +t)); fs.push(f) }
    console.log(((Date.now() - a) / fs.length).toFixed(0), 'ms par image'); execFileSync('montage', [...fs, '-resize', (process.env.L || 360) + 'x', '-tile', process.env.K || '5x', '-geometry', '+4+4', so])
  } else {
    const total = Math.round(D * F), M = N * 6, bouts = Array(M); let suivant = 0
    const [reprise, jusqua] = (process.env.REPRISE || '').split('@'), R = reprise ? Math.round(+jusqua * F) : 0, tete = join(dos, 'tete.mp4')   // REPRISE=ouverture.mp4@27.75 : le début, le même à chaque épisode, vient d'un film déjà fait
    if (R) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', reprise, '-an', '-frames:v', String(R), '-r', String(F), '-vf', `scale=${1080 * (+process.env.E || 1)}:-2:flags=lanczos,setsar=1`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', tete])
    await Promise.all([...Array(N).keys()].map(async () => { const p = await ouvrir(); for (;;) { const i = suivant++; if (i >= M) break
      const a = R + Math.round((total - R) * i / M), z = R + Math.round((total - R) * (i + 1) / M), f = bouts[i] = join(dos, i + '.mp4')
      const e = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', F, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), ferme = new Promise((r, x) => e.on('close', c => c ? x('ffmpeg ' + c) : r()))
      for (let k = a; k < z; k++) { const o = await image(p, k / F); if (!e.stdin.write(o)) await new Promise(r => e.stdin.once('drain', r)) } e.stdin.end(); await ferme; console.log(i + 1, '/', M, new Date().toISOString().slice(11, 19)) } await p.close() }))
    writeFileSync(join(dos, 'l.txt'), [...R ? [tete] : [], ...bouts].map(f => `file '${f}'`).join('\n'))
    mixe(['-f', 'concat', '-safe', '0', '-i', join(dos, 'l.txt')], ['-c:v', 'libx264', '-preset', process.env.PRESET || 'slow', '-tune', 'animation', '-crf', process.env.CRF || '27', '-pix_fmt', 'yuv420p'])
  }
} finally { await Promise.all(nav.map(b => b.close())); srv.close(); rmSync(dos, { recursive: true, force: true }) }
