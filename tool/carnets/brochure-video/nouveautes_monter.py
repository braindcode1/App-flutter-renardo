"""Met les nouveautés dans les deux vidéos de présentation, juste avant la page de fin, et fait la vidéo courte (TikTok).
    python3 nouveautes_monter.py <dossier> <dossier des vidéos d'avant> <sortie>
Le dossier contient p23.mp4, v23.mp4 et les quatre voix. Les images 5741 à 5757 laissent la place au passage ; le son est le même pour les deux."""
import os, subprocess, sys
import numpy as np
D, P, O = sys.argv[1:4]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; H = 44100; IPS = 24; DE, A, DUREE = 5741, 5758, 115.4; N = round(DUREE * IPS)
VOIX = [(0, 0, 21.95, 0), (2, 0, 9.0, 22.1), (0, 22.0, 43.1, 8.7), (2, 9.2, 28.4, 42.6), (1, 0, 9.4, 71.3), (3, 0, 7.8, 80.9), (1, 9.6, 34.5, 79.4)]   # comme dans nouveautes.py
ff = lambda *a: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *map(str, a)], check=True)
def lire(*a): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *map(str, a), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).copy()
E = lambda t: int(round(t * H)); actif = lambda x: (lambda r: r[r > .02])(np.sqrt((x[:len(x) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1)))
avant = lire('-i', P + '/brochure.mp4'); musique = lire('-stream_loop', '-1', '-i', R + 'assets/musique/aventure.mp3', '-t', '130', '-af', 'aformat=channel_layouts=mono,aresample=44100,loudnorm=I=-31:TP=-6,aresample=44100')
ref = np.median(actif(avant[E(60):E(120)])); V = {}
for k in range(4): x = lire('-i', f"{D}/voix{k or ''}.mp3"); g = ref / np.median(actif(x)); print('gain de la voix', k, round(float(g), 2)); V[k] = x * g
f, a, b = .25, DE / IPS, A / IPS; v = np.zeros(E(DUREE + f), np.float32)
for k, de, au, d in VOIX:
    x = V[k][E(de):E(au)].copy(); n = E(.02); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); t = E(f + .6 + d + de); x = x[:len(v) - t]; v[t:t + len(x)] += x
v.tofile(D + '/v.raw'); musique[:len(v)].tofile(D + '/m.raw'); i = ['-f', 'f32le', '-ac', '1', '-ar', H]
milieu = lire(*i, '-i', D + '/v.raw', *i, '-i', D + '/m.raw', '-filter_complex', '[0:a]asplit[a][k];[1:a][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=500[d];[a][d]amix=2:normalize=0,alimiter=limit=0.75:level=0')[:len(v)]
def coudre(x, y, f):
    n = E(f); r = np.linspace(0, 1, n, dtype=np.float32); return np.concatenate([x[:-n], x[-n:] * (1 - r) + y[:n] * r, y[n:]])
son = coudre(coudre(avant[:E(a)], milieu, f)[:E(a + DUREE - .25 + .05)], avant[E(b - .25):], .05); son.tofile(D + '/son.raw')   # « Apprendre » commence juste avant la page de fin
print('son', round(len(son) / H, 2), 's, prévu', round(len(avant) / H + (N - A + DE) / IPS, 2))
FIN = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-tune', 'animation', '-crf', 27, '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-map_metadata', '-1']
for nom, film, (L, l) in (('brochure', 'p23', (1280, 720)), ('presentation', 'v23', (720, 1280))):
    g = f'[0:v]split[x][y];[x]trim=end_frame={DE},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[a];[y]trim=start_frame={A},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[1:v]scale={L}:{l}:flags=lanczos,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[b];[a][b][c]concat=n=3:v=1,fps={IPS}[v]'
    ff('-i', f'{P}/{nom}.mp4', '-i', f'{D}/{film}.mp4', *i, '-i', D + '/son.raw', '-filter_complex', g, '-map', '[v]', '-map', '2:a', *FIN, f'{O}/{nom}.mp4')
C0, C1 = 1.55, DUREE - .75          # la vidéo courte : sans « Et ce n'est pas tout », la dernière image reste une seconde et demie
ff('-ss', C0, '-t', C1 - C0, '-i', D + '/v23.mp4', *i, '-ss', C0 + f, '-t', C1 - C0, '-i', D + '/v.raw', *i, '-i', D + '/m.raw', '-filter_complex',
   f'[0:v]tpad=stop_mode=clone:stop_duration=1.5,format=yuv420p[v];[1:a]apad=pad_dur=1.5,asplit[a][k];[2:a][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=500[d];[a][d]amix=2:normalize=0:duration=first,alimiter=limit=0.75:level=0,afade=t=out:st={C1 - C0 + .5:.2f}:d=1[s]', '-map', '[v]', '-map', '[s]', '-t', f'{C1 - C0 + 1.5:.2f}', *FIN, O + '/nouveautes.mp4')
for n in ('brochure', 'presentation', 'nouveautes'): print(n, round(os.path.getsize(f'{O}/{n}.mp4') / 1e6, 1), 'Mo')
