"""Retire « Renardeau » des leçons 15, 18 et 22 avant refaire.mjs : python3 tool/riko/sans-nom.py <num>   (et de la leçon 178)
15 et 18 : « Chez Renardeau, » est coupé (voix et image) et le sous-titre est réécrit. 22 : la scène sur la tenue du renard est retirée.
178 : « Par exemple : Me llamo Renardeau ! » est coupé, jusqu'au volet de la scène suivante.
Entrées : build/riko/avant-<num>.mp4, build/lecon-video/<num>/timeline.json. Sortie : build/riko/coupe-<num>.mp4 et timeline.json à jour.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

R = Path(__file__).resolve().parents[2]
n = sys.argv[1]
src, sortie = R / f'build/riko/avant-{n}.mp4', R / f'build/riko/coupe-{n}.mp4'
tl = R / f'build/lecon-video/{n}/timeline.json'
origine = tl.with_name('timeline-origine.json')
if not origine.exists():
    origine.write_text(tl.read_text())
T = json.loads(origine.read_text())
W, H, IPS, SR = 960, 540, 24, 48000
i, s = next((i, s) for i, s in enumerate(T['scenes']) if any('Renardeau' in m[0] for m in s['mots']))
mots = s['mots']
if n == '22':
    a, b = s['debut'] - .55, T['scenes'][i + 1]['debut'] - .55
    phrase = None
elif n == '178':
    a, b, phrase = 276 / IPS, 349 / IPS, None  # un silence, puis le volet qui couvre déjà l'étiquette
else:
    chez = next(j for j, m in enumerate(mots) if m[0] == 'Chez')
    a, b = s['debut'] + mots[chez][1] - .05, s['debut'] + mots[chez + 2][1] - .05
    phrase = [[m[0], m[1] + s['debut'], m[2] + s['debut']] for m in mots[chez + 2:]]
    fin = next(j for j, m in enumerate(phrase) if m[0].endswith((':', '.', '!')) or (n == '18' and m[0] == 'grand,'))
    phrase = phrase[:fin + 1]
    phrase[0][0] = phrase[0][0].capitalize()
a, b = round(a * IPS) / IPS, round(b * IPS) / IPS
print(f'leçon {n} : coupe de {a:.2f} à {b:.2f} s', phrase and ' '.join(m[0] for m in phrase))

son = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4')
f = int(.04 * SR)
ia, ib = int(a * SR), int(b * SR)
r = np.linspace(0, 1, f)
son = np.concatenate([son[:ia], son[ia:ia + f] * (1 - r) + son[ib:ib + f] * r, son[ib + f:]]).astype('<f4')
wav = sortie.with_suffix('.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav], input=son.tobytes(), check=True)

police = ImageFont.truetype(str(R / 'assets/fonts/Baloo2-700.ttf'), 23)
X0, X1, Y0, Y1 = 40, 568, 453, 526  # zone du sous-titre


def fond(im):
    """Efface le sous-titre : dégradé entre la ligne au-dessus et la ligne au-dessous."""
    z = im.astype(np.float32)
    haut, bas = z[Y0 - 2:Y0, X0:X1].mean(0), z[Y1:Y1 + 2, X0:X1].mean(0)
    noyau = np.ones(41) / 41
    haut, bas = (np.stack([np.convolve(np.pad(l[:, c], 20, 'edge'), noyau, 'valid') for c in range(3)], 1) for l in (haut, bas))
    t = np.linspace(0, 1, Y1 - Y0)[:, None, None]
    z[Y0:Y1, X0:X1] = haut * (1 - t) + bas * t
    return z.clip(0, 255).astype(np.uint8)


def texte(im, t, op):
    esp, lignes, l, x = police.getlength(' ') * 1.45, [], [], 0
    for m in phrase:
        w = police.getlength(m[0])
        if l and x + w > 506:
            lignes.append((l, x - esp)); l, x = [], 0
        l.append((m, x)); x += w + esp
    lignes.append((l, x - esp))
    base = Image.fromarray(im).convert('RGBA'); c = Image.new('RGBA', base.size); d = ImageDraw.Draw(c)
    y = 487.5 - 14 * len(lignes)
    for l, large in lignes:
        for m, x in l:
            dit = m[1] <= t < m[2] + .08
            coul = (232, 115, 26, 255) if dit else (35, 50, 74, 255 if t >= m[2] + .08 else 87)
            d.text((301 - large / 2 + x, y + 14 - (2 if dit else 0)), m[0], font=police, fill=coul[:3] + (int(coul[3] * op),), anchor='lm')
        y += 28.5
    return np.asarray(Image.alpha_composite(base, c).convert('RGB'))


lit = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
ecrit = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(IPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14',
                          '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', sortie], stdin=subprocess.PIPE)
if phrase:  # la phrase d'origine reste de 0,3 s avant « Chez » à 0,65 s après son dernier mot
    debut, tard = a - .28, phrase[-1][2] + .7
k = 0
while len(o := lit.stdout.read(W * H * 3)) == W * H * 3:
    t = k / IPS; k += 1
    if a <= t < b:
        continue
    im = np.frombuffer(o, np.uint8).reshape(H, W, 3)
    if phrase and debut <= t <= tard:
        reel = t if t >= b else t + (b - a)  # temps vu depuis la fin de la coupe
        im = texte(fond(im), t if t >= b else 0, min(1, max(0, (reel - (b - .28)) / .28), max(0, (tard - .05 - t) / .2)))
    ecrit.stdin.write(im.tobytes())
ecrit.stdin.close(); ecrit.wait(); lit.wait(); wav.unlink()

moins = b - a
if n == '22':
    T['scenes'].pop(i)
else:
    if n == '178':
        chez = len(mots)
        s['gestes'], s['elements'] = [], s['elements'][:1]
    garde = [m for m in mots if s['debut'] + m[2] <= a + .1] + [[m[0], round(m[1] - moins, 3), round(m[2] - moins, 3)] for m in mots[chez + 2:]]
    s['mots'], s['calage'] = garde, 3 if n == '178' else 1  # refaire.mjs cale la scène sur sa première seconde

    if isinstance(s.get('bouche'), str):
        p = len(s['bouche']) / s['duree']; u = a - s['debut']
        s['bouche'] = s['bouche'][:round(u * p)] + s['bouche'][round((u + moins) * p):]
    s['duree'] = round(s['duree'] - moins, 3)
    i += 1
for z in T['scenes'][i:]:
    z['debut'] = round(z['debut'] - moins, 3)
T['total'] = round(float(T['total']) - moins, 3)
tl.write_text(json.dumps(T, ensure_ascii=False))
