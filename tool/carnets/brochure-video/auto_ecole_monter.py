"""Met l'auto-école et les livres dans les deux vidéos de présentation, juste avant la page de fin.
    python3 auto_ecole_monter.py <dossier> <dossier des vidéos d'avant> <sortie>
Le dossier contient p31.mp4 et v31.mp4 (auto_ecole.py puis filmer.cjs). Les images 8493 à 8510 laissent la place au passage ; le son est le même pour les deux."""
import os, subprocess, sys
import numpy as np
from auto_ecole import VOIX, CHANSON, DUREE
D, P, O = sys.argv[1:4]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; H = 44100; IPS = 24; DE, A = 8493, 8511; N = round(DUREE * IPS); f = .25
ff = lambda *a: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *map(str, a)], check=True)
def lire(*a): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *map(str, a), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).copy()
E = lambda t: int(round(t * H)); actif = lambda x: (lambda r: r[r > .02])(np.sqrt((x[:len(x) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1)))
avant = lire('-i', P + '/brochure.mp4'); n = E(DUREE + f); ref = np.median(actif(avant[E(60):E(120)])); a, b = DE / IPS, A / IPS
fond = lambda fichier, ss, force: lire('-ss', ss, '-stream_loop', '-1', '-i', R + 'assets/musique/' + fichier, '-t', DUREE + 1, '-af', f'aformat=channel_layouts=mono,aresample=44100,loudnorm=I={force}:TP=-3,aresample=44100')[:n]
v = np.zeros(n, np.float32)
for nom, d in VOIX:
    x = lire('-i', f'{R}assets/voix/{nom}.mp3'); x *= ref / np.median(actif(x)); t = E(f + d); x = x[:n - t]; v[t:t + len(x)] += x
# la musique de fond, et le refrain du permis à sa place, un peu plus fort
t = np.arange(n) / H - f; de, au, dans = CHANSON; k = np.clip((t - de) / .5, 0, 1) * np.clip((au - t) / .9, 0, 1); c = fond('permis-de-riko.ogg', dans, -21); r = np.zeros(n, np.float32); i = E(f + de); r[i:] = c[:n - i]
m = (fond('aventure.mp3', 0, -31) * (1 - k) + r * k).astype(np.float32)
v.tofile(D + '/v.raw'); m.tofile(D + '/m.raw'); raw = ['-f', 'f32le', '-ac', '1', '-ar', H]
milieu = lire(*raw, '-i', D + '/v.raw', *raw, '-i', D + '/m.raw', '-filter_complex', '[0:a]asplit[a][k];[1:a][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=500[d];[a][d]amix=2:normalize=0,alimiter=limit=0.75:level=0')[:n]
def coudre(x, y, f):
    n = E(f); r = np.linspace(0, 1, n, dtype=np.float32); return np.concatenate([x[:-n], x[-n:] * (1 - r) + y[:n] * r, y[n:]])
son = coudre(coudre(avant[:E(a)], milieu, f)[:E(a + DUREE - .25 + .05)], avant[E(b - .25):], .05); son.tofile(D + '/son.raw')
print('son', round(len(son) / H, 2), 's, prévu', round(len(avant) / H + (N - A + DE) / IPS, 2))
FIN = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-tune', 'animation', '-crf', 27, '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-map_metadata', '-1']
def monter(nom, film, L, l):
    g = f'[0:v]split[x][y];[x]trim=end_frame={DE},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[a];[y]trim=start_frame={A},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[1:v]scale={L}:{l}:flags=lanczos,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[b];[a][b][c]concat=n=3:v=1,fps={IPS}[v]'
    ff('-i', f'{P}/{nom}.mp4', '-i', f'{D}/{film}.mp4', *raw, '-i', D + '/son.raw', '-filter_complex', g, '-map', '[v]', '-map', '2:a', *FIN, f'{O}/{nom}.mp4'); print(nom, round(os.path.getsize(f'{O}/{nom}.mp4') / 1e6, 1), 'Mo')
if '--son' not in sys.argv: monter('brochure', 'p31', 1280, 720); monter('presentation', 'v31', 720, 1280)
