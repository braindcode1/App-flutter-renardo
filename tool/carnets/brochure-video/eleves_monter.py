"""Met les scènes refaites dans les deux vidéos de présentation, sans tout refilmer.
    python3 eleves_monter.py <dossier> <voix.wav> <dossier presentation-riko d'avant> <sortie>
Le son est le même dans les deux vidéos : la voix nouvelle remplace deux passages, sur la même musique."""
import os, subprocess, sys
import numpy as np
D, V, P, O = sys.argv[1:5]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; H = 44100
ff = lambda *a: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *map(str, a)], check=True)
def lire(*a): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *map(str, a), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).copy()
E = lambda t: int(round(t * H))
avant = lire('-i', P + '/brochure.mp4')
musique = lire('-stream_loop', '-1', '-i', R + 'assets/musique/aventure.mp3', '-t', '198', '-af', 'aformat=channel_layouts=mono,aresample=44100,loudnorm=I=-31:TP=-6,aresample=44100')
actif = lambda x: (lambda r: r[r > .02])(np.sqrt((x[:len(x) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1)))
voix = lire('-i', V); gain = np.median(actif(avant[E(60):E(120)])) / np.median(actif(voix)); print('gain de la voix', round(float(gain), 2)); voix *= gain
vite = lire('-t', '8.06', '-i', V, '-af', 'atempo=1.05') * gain
def passage(a, duree, clips):
    """Un passage de `duree` secondes dont la musique part de l'instant a de l'ancienne vidéo ; clips : (instant, son)."""
    v = np.zeros(E(duree), np.float32)
    for t, s in clips:
        s = s.copy(); n = E(.02); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n); v[E(t):E(t) + len(s)] += s
    v.tofile(D + '/v.raw'); musique[E(a):E(a) + len(v)].tofile(D + '/m.raw'); i = ['-f', 'f32le', '-ac', '1', '-ar', H]
    return lire(*i, '-i', D + '/v.raw', *i, '-i', D + '/m.raw', '-filter_complex', '[0:a]asplit[a][k];[1:a][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=500[d];[a][d]amix=2:normalize=0,alimiter=limit=0.75:level=0')
def coudre(a, b, f=.25):
    n = E(f); r = np.linspace(0, 1, n, dtype=np.float32); return np.concatenate([a[:-n], a[-n:] * (1 - r) + b[:n] * r, b[n:]])
f, plus = .25, 526 / 24
A = passage(36.35, 44.6 - 36.35, [(36.69 - 36.35, vite)])
B = passage(127.6, 138.1 + plus - 127.6, [(128.3 - 127.6, voix[E(10.16):E(31.8)]), (150.4 - 127.6, voix[E(33.42):])])
son = coudre(coudre(coudre(coudre(avant[:E(36.35 + f)], A), avant[E(44.6 - f):E(127.6 + f)]), B), avant[E(138.1 - f):])
print('son', round(len(son) / H, 2), 's, prévu', round(len(avant) / H + plus, 2)); son.tofile(D + '/son.raw')
# (images de l'ancienne vidéo, ou film) ; 24 images par seconde
PLANS = {'brochure': [(0, 134), 'p2', (216, 881), 'p5', (1083, 3065), 'p14', (3323, 99999)], 'presentation': [(0, 876), 'v5', (1085, 3070), 'v14', (3323, 99999)]}
for nom, plan in PLANS.items():
    ent, g, k = ['-i', f'{P}/{nom}.mp4'], '', 0; L, l = (1280, 720) if nom == 'brochure' else (720, 1280); vues = sum(isinstance(x, tuple) for x in plan); g = f'[0:v]split={vues}' + ''.join(f'[o{i}]' for i in range(vues)) + ';'; o = 0; n = 1
    for i, x in enumerate(plan):
        if isinstance(x, tuple): g += f'[o{o}]trim=start_frame={x[0]}:end_frame={x[1]},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c{i}];'; o += 1
        else:
            ent += ['-i', f'{D}/{x}.mp4']; g += f'[{n}:v]scale={L}:{l}:flags=lanczos,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c{i}];'; n += 1
    g += ''.join(f'[c{i}]' for i in range(len(plan))) + f'concat=n={len(plan)}:v=1,fps=24[v]'
    ff(*ent, '-f', 'f32le', '-ac', 1, '-ar', H, '-i', D + '/son.raw', '-filter_complex', g, '-map', '[v]', '-map', f'{n}:a', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-tune', 'animation', '-crf', 27, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ac', 1, '-b:a', '80k', '-movflags', '+faststart', '-shortest', f'{O}/{nom}.mp4')
    print(nom, round(os.path.getsize(f'{O}/{nom}.mp4') / 1e6, 1), 'Mo')
