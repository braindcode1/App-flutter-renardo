#!/usr/bin/env python3
"""Monte la bande-annonce de l'aventure à partir des images de jeux-src/outils/film-aventure.cjs : interface, titres, musiques,
bruitages (recalculés d'après les notes du jeu) et voix de Riko déjà enregistrées.
Usage : python3 monter.py : build/film-aventure/ → build/film-aventure.mp4"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, sosfilt
ICI = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(ICI, '..', '..', 'assets'); BUILD = os.path.join(ICI, '..', '..', 'build'); F, SORTIE = os.path.join(BUILD, 'film-aventure'), os.path.join(BUILD, 'film-aventure.mp4'); IPS, SR, W, H = 30, 44100, 720, 1280
# scène, première image, dernière, titre
PLAN = [('arbre', 1, 120, 'Riko et les cinq éléments'), ('lecon', 1, 80, 'Chaque pierre est une leçon'), ('conte', 1, 264, ''), ('vilains', 22, 170, 'Saute sur les vilains !'), ('roi', 20, 125, 'Trouve la fleur de lumière'), ('ami', 8, 95, 'Le petit Riko te protège'), ('roule', 1, 95, 'Prends le volant…'), ('air', 1, 100, '… dans les cinq mondes'), ('course', 1, 285, 'Cours contre tes amis'), ('garage', 1, 55, 'Gagne des karts'), ('atelier', 1, 162, 'Dessine ta piste'), ('tunnel', 14, 125, 'Construis ton île'), ('ile', 118, 255, ''), ('fin', 1, 135, "Apprendre, c'est l'aventure")]
MUSIQUES = [('foret', 'arbre'), ('conte', 'conte'), ('monde', 'vilains'), ('invincible', 'ami'), ('course', 'roule'), ('foret', 'garage'), ('course', 'tunnel'), ('foret', 'fin')]
VOIX = [('intro', 'arbre', 0.4), ('contes/lecon-317-3', 'conte', 5.85), ('presente-jeux', 'course', 1.2), ('presente-fin', 'fin', 0.0)]
police = lambda t: ImageFont.truetype(os.path.join(A, 'fonts', 'Baloo2-800.ttf'), t)
PLAN = [(s, a, min(b, len([f for f in os.listdir(f'{F}/{s}') if f.endswith('.jpg')])), t) for s, a, b, t in PLAN if os.path.isdir(f'{F}/{s}')]

def titre(texte):
    im = Image.new('RGBA', (W, 210)); d = ImageDraw.Draw(im); t = 62
    while d.textlength(texte, font=police(t)) > W - 90: t -= 2
    if texte: d.text((W / 2, 105), texte, font=police(t), fill='#ffd23d', stroke_width=9, stroke_fill='#173a5e', anchor='mm')
    return im

debuts, n = {}, 0
v = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(IPS), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', SORTIE + '.muet.mp4'], stdin=subprocess.PIPE)
avant = None
for s, a, b, txt in PLAN:
    debuts[s] = n / IPS; T = titre(txt); hud = None
    for k in range(a, b + 1):
        im = Image.open(f'{F}/{s}/{k:04d}.jpg').convert('RGB').resize((W, H)); p = f'{F}/{s}/{k if k % 2 else k - 1:04d}.png'
        if os.path.exists(p) and s != 'fin': h = Image.open(p).convert('RGBA').resize((W, H)); im.paste(h, (0, 0), h)
        i = k - a; e = min(1, i / 7); o = min(1, max(0, (75 - i) / 10)) if s not in ('fin',) else 1
        if e * o > 0 and s not in ('atelier', 'garage') or s in ('atelier', 'garage') and i < 40:
            q = T.resize((int(W * (0.7 + 0.3 * e)), int(210 * (0.7 + 0.3 * e)))); q.putalpha(q.getchannel('A').point(lambda x, z=e * o: int(x * z))); im.paste(q, ((W - q.width) // 2, (880 if s == 'fin' else 650 if s in ('roule', 'air', 'course', 'tunnel') else 820) + (210 - q.height) // 2), q)
        if avant is not None and i < 6: im = Image.blend(avant, im, (i + 1) / 7)
        v.stdin.write(im.tobytes()); n += 1
    avant = im
v.stdin.close(); v.wait(); D = n / IPS; N = int(SR * (D + 1)); son = np.zeros((N, 2)); print(n, 'images', round(D, 1), 's')

def lire(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, 2)
def poser(x, t, vol=1.):
    i = int(t * SR); x = x[:max(0, N - i)]
    if len(x): son[i:i + len(x)] += (x if x.ndim == 2 else np.stack([x, x], 1)) * vol
mus = np.zeros((N, 2)); M = [(m, debuts[s]) for m, s in MUSIQUES if s in debuts] + [(None, D)]
for (m, t), (_, u) in zip(M, M[1:]):
    x = lire(os.path.join(A, 'musique', 'aventure', m + '.ogg')); d = int((u - t) * SR) + SR // 4; x = np.tile(x, (d // len(x) + 1, 1))[:d].copy(); f = min(SR // 4, d // 3); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; i = int(t * SR); mus[i:i + d] += x[:N - i] * 0.75
# la voix : la musique baisse pendant qu'il parle
for nom, s, t in VOIX:
    if s in debuts: x = lire(os.path.join(A, 'voix', nom + '.mp3')); i = int((debuts[s] + t) * SR); g = np.ones(N); g[i:i + len(x)] = 0.4; k = SR // 6; g = uniform_filter1d(g, k); mus *= g[:, None]; poser(x, debuts[s] + t, 1.25)
son += mus
# les bruitages : les mêmes notes que dans le jeu (jeux-src/circuit-sons.js)
rng = np.random.default_rng(3)
def note(g, f, duree, vol, vers):
    k = int(SR * duree); t = np.arange(k) / SR; fr = f * (vers / f) ** (t / duree) if vers else np.full(k, f); p = np.cumsum(fr) / SR; o = {'sine': np.sin(2 * np.pi * p), 'square': np.sign(np.sin(2 * np.pi * p)), 'sawtooth': 2 * (p % 1) - 1, 'triangle': 2 * np.abs(2 * (p % 1) - 1) - 1}[g]; return o * np.minimum(1, t / .012) * vol * (1e-4 / vol) ** (t / duree)
def souffle(duree, de, a, vol): k = int(SR * duree); t = np.linspace(0, 1, k); m = np.sqrt(de * a); return sosfilt(butter(1, [min(de, a) * .8, min(max(de, a) * 1.2, SR / 2.2)], 'band', fs=SR, output='sos'), rng.uniform(-1, 1, k)) * np.interp(t, [0, .3, 1], [0, 1, 0]) * vol
for s, a, b, _ in PLAN:
    j = f'{F}/{s}.json'
    for e in json.load(open(j)) if os.path.exists(j) else []:
        t = e[0] - (a - 1) / IPS
        if t < 0 or e[0] * IPS > b: continue
        if e[1] == 'note': _, _, g, f, d, u, vol, vers = e; poser(note(g, f, u, vol, vers), debuts[s] + t + d, 0.26)
        elif e[1] == 'souffle': _, _, d, u, de, vers, vol = e; poser(souffle(u, de, vers, vol), debuts[s] + t + d, 0.3)
k = SR; son[-2 * k:-k] *= np.linspace(1, 0, k)[:, None]; son = son[:int(D * SR)]; son = np.tanh(son * 1.1); son /= max(1, np.abs(son).max() / .95)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SORTIE + '.muet.mp4', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-movflags', '+faststart', '-shortest', SORTIE], input=son.astype('<f4').tobytes(), check=True); os.remove(SORTIE + '.muet.mp4'); print(SORTIE, os.path.getsize(SORTIE) // 1000, 'ko')
