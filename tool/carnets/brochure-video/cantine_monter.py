"""Met la scène de la cantine dans les deux vidéos de présentation, juste après la récré, sans tout refilmer.
    python3 cantine_monter.py <dossier> <dossier des vidéos d'avant> <sortie>
Le dossier contient p16.mp4, v16.mp4 et voix.mp3. L'image 3828 à 3849 (l'ancien passage) laisse la place à la scène ; le son est le même pour les deux."""
import os, subprocess, sys
import numpy as np
D, P, O = sys.argv[1:4]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; H = 44100; IPS = 24; DE, A, N = 3828, 3850, 748
ff = lambda *a: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *map(str, a)], check=True)
def lire(*a): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *map(str, a), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).copy()
E = lambda t: int(round(t * H))
avant = lire('-i', P + '/brochure.mp4')
musique = lire('-stream_loop', '-1', '-i', R + 'assets/musique/aventure.mp3', '-t', '198', '-af', 'aformat=channel_layouts=mono,aresample=44100,loudnorm=I=-31:TP=-6,aresample=44100')
actif = lambda x: (lambda r: r[r > .02])(np.sqrt((x[:len(x) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1)))
voix = lire('-i', D + '/voix.mp3'); gain = np.median(actif(avant[E(60):E(120)])) / np.median(actif(voix)); print('gain de la voix', round(float(gain), 2)); voix *= gain
f, a, b = .25, DE / IPS, A / IPS; duree = N / IPS + 2 * f                 # le passage déborde de f de chaque côté, pour les fondus
v = np.zeros(E(duree), np.float32); t = E(f + .6); v[t:t + len(voix)] += voix[:len(v) - t]
v.tofile(D + '/v.raw'); musique[E(a - f):E(a - f) + len(v)].tofile(D + '/m.raw'); i = ['-f', 'f32le', '-ac', '1', '-ar', H]
milieu = lire(*i, '-i', D + '/v.raw', *i, '-i', D + '/m.raw', '-filter_complex', '[0:a]asplit[a][k];[1:a][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=500[d];[a][d]amix=2:normalize=0,alimiter=limit=0.75:level=0')
def coudre(x, y):
    n = E(f); r = np.linspace(0, 1, n, dtype=np.float32); return np.concatenate([x[:-n], x[-n:] * (1 - r) + y[:n] * r, y[n:]])
son = coudre(coudre(avant[:E(a)], milieu), avant[E(b):]); son.tofile(D + '/son.raw')
print('son', round(len(son) / H, 2), 's, prévu', round(len(avant) / H + (N - A + DE) / IPS, 2))
for nom, film, (L, l) in ([x for x in (('brochure', 'p16', (1280, 720)), ('presentation', 'v16', (720, 1280))) if x[0] in (sys.argv[4:] or x)]):
    g = f'[0:v]split[x][y];[x]trim=end_frame={DE},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[a];[y]trim=start_frame={A},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[1:v]scale={L}:{l}:flags=lanczos,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[b];[a][b][c]concat=n=3:v=1,fps={IPS}[v]'
    ff('-i', f'{P}/{nom}.mp4', '-i', f'{D}/{film}.mp4', '-f', 'f32le', '-ac', 1, '-ar', H, '-i', D + '/son.raw', '-filter_complex', g, '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-tune', 'animation', '-crf', 27, '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-map_metadata', '-1', f'{O}/{nom}.mp4')
    print(nom, round(os.path.getsize(f'{O}/{nom}.mp4') / 1e6, 1), 'Mo')
