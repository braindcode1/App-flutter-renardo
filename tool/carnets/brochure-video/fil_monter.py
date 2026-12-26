"""Remonte les deux vidéos dans l'ordre d'une journée (fil.py), avec un chemin que Riko suit du début à la fin.
    python3 fil_monter.py <dossier> <dossier des vidéos d'avant l'auto-école> <sortie> [presentation|brochure]
Le dossier contient ph, vh, pa, va, pb, vb, pl, vl, pr, vr en .mp4 (fil.py puis filmer.cjs). Le son est le même pour les deux ; --planche s'arrête au plan de montage."""
import os, subprocess, sys
import numpy as np
from PIL import Image
from fil_bande import bande
from fil import ETAPES, AUTO, DUREE_AUTO, BIBLIO, DUREE_BIBLIO, LIRE, DUREE_LIRE, SUIVRE, DUREE_SUIVRE, VOIX_A, IPS, VJ
D, P, O = sys.argv[1:4]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; H = 44100; A = R + 'assets/'
# les passages gardés : de, à (s, pour le son), puis pour chaque vidéo la première et la dernière image propres (sans la transition d'avant ni celle d'après)
Q = {'intro': (0, 15.2, (0, 0), (367, 357)), 'classes': (15.25, 73.6, (376, 374), (1771, 1761)), 'salle-ia': (282.5, 295.65, (6790, 6798), (7095, 7095)), 'ateliers': (299.15, 310.8, (7188, 7180), (7440, 7457)),
     'eleves': (128.0, 159.9, (3080, 3083), (3830, 3828)), 'jeux': (73.7, 104.8, (1783, 1778), (2512, 2508)), 'cantine': (161.7, 190.2, (3890, 3882), (4554, 4554)), 'miamonde': (270.6, 282.4, (6507, 6516), (6781, 6779)),
     'monde': (243.3, 253.7, (5855, 5841), (6092, 6090)), 'histoires': (253.72, 270.55, (6099, 6109), (6500, 6497)), 'cartes': (106.35, 127.9, (2557, 2552), (3068, 3050)), 'duel': (190.3, 211.1, (4562, 4571), (5069, 5058)),
     'parents': (211.12, 239.5, (5075, 5079), (5742, 5740)), 'annee': (310.85, 350.05, (7467, 7474), (8396, 8400)), 'fin': (354.6, 364.33, (8511, 8511), (8743, 8743))}
if os.path.exists(P + '/chiffres.txt'):    # les vidéos d'avant sont passées par chiffres.py : l'intro et les jeux à fabriquer y sont plus longs
    from chiffres import DEC_INTRO, decale
    Q = {n: ((0, 15.2 + DEC_INTRO / IPS, d, tuple(x + DEC_INTRO for x in f)) if n == 'intro' else (de + decale(round((de + .1) * IPS)) / IPS, au + decale(round(au * IPS)) / IPS, tuple(x + decale(x) for x in d), tuple(x + decale(x) for x in f))) for n, (de, au, d, f) in Q.items()}
SUITE = [['classes', 'salle-ia', 'ateliers'], ['eleves', 'jeux'], ['cantine', 'miamonde'], ['monde', 'AUTO', 'histoires'], ['cartes', 'duel'], ['BIBLIO', 'LIRE', 'parents'], ['annee', 'SUIVRE']]
PAGE = {'AUTO': (AUTO, DUREE_AUTO, 'a'), 'BIBLIO': (BIBLIO, DUREE_BIBLIO, 'b'), 'LIRE': (LIRE, DUREE_LIRE, 'l'), 'SUIVRE': (SUIVRE, DUREE_SUIVRE, 'r')}   # voix, durée, dernière lettre du film
PLAN = [('intro', None)]             # (passage, étape) ; ('CARTE', k) pour la carte d'étape
for k, l in enumerate(SUITE): PLAN += [('CARTE', k)] + [(n, k) for n in l]
PLAN.append(('fin', None))
nb = lambda n, k: round((ETAPES[k][4] if n == 'CARTE' else PAGE[n][1] if n in PAGE else Q[n][1] - Q[n][0]) * IPS)
N = [nb(*p) for p in PLAN]; T = np.cumsum([0] + N)
if '--planche' in sys.argv: [print(f'{T[i] / IPS:7.2f}', p) for i, p in enumerate(PLAN)]; print(T[-1] / IPS); sys.exit()

def lire(*a): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *map(str, a), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).copy()
E = lambda t: int(round(t * H)); actif = lambda x: (lambda r: r[r > .02])(np.sqrt((x[:len(x) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1)))
def son():
    avant = lire('-i', P + '/brochure.mp4'); ref = np.median(actif(avant[E(60):E(120)])); s = np.zeros(E(T[-1] / IPS), np.float32); f = E(.08)
    lit = lire('-stream_loop', '-1', '-i', A + 'musique/aventure.mp3', '-t', 60, '-af', 'aformat=channel_layouts=mono,aresample=44100,loudnorm=I=-31:TP=-3,aresample=44100'); ou = 0
    voix = lambda f: (lambda x: x * ref / np.median(actif(x)))(lire('-i', f))
    fil = {}
    def dite(f, de, au):
        if f not in fil: fil[f] = voix(f'{os.path.dirname(os.path.abspath(__file__))}/{f}.mp3')
        return fil[f][E(de):E(au)]
    def pose(x, i):                 # un passage, avec des bords fondus qui débordent de .08 s de chaque côté
        x = x.copy(); r = np.linspace(0, 1, 2 * f, dtype=np.float32); x[:2 * f] *= r; x[-2 * f:] *= r[::-1]; a = i - f; d = max(0, -a); x = x[d:len(s) - a]; s[a + d:a + d + len(x)] += x
    cl = np.arange(E(1.6)) / H; cloche = sum(g * np.where(cl >= d, np.sin(2 * np.pi * h * m * (cl - d)) * np.exp(-(cl - d) * 4.2 * m ** .5), 0) for d, h in ((0, 784), (.2, 1047)) for m, g in ((1, .5), (2, .2), (3.01, .09))).astype(np.float32) * .16
    for (n, k), i, m in zip(PLAN, T, N):
        i = E(i / IPS); m = E(m / IPS)
        if n in Q: a = E(Q[n][0]); pose(np.pad(avant, (f, f))[a:a + m + 2 * f], i); continue
        l = lit[ou:ou + m + 2 * f].copy(); ou = (ou + m) % E(30)
        def met(x, t, g=f):
            j = E(t); r = np.linspace(0, 1, E(.03), dtype=np.float32); x = x[:len(l) - j].copy(); x[:len(r)] *= r; x[-len(r):] *= r[::-1]; l[j:j + len(x)] += x
        if n in PAGE: [met(dite(v, de, au), t) for v, t, de, au in PAGE[n][0]]
        else:
            met(cloche, .12); met(dite(VJ, *ETAPES[k][5]), VOIX_A)
        pose(l, i)
    np.clip(s, -.92, .92).tofile(D + '/fil.raw')

# ---- l'image
def flux(f, l, h, i0, n):
    p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{max(0, i0 - .5) / IPS:.5f}', '-i', f, '-vf', f'scale={l}:{h}:flags=lanczos', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE); t = l * h * 3
    while len(b := p.stdout.read(t)) == t: yield np.frombuffer(b, np.uint8).reshape(h, l, 3)
def monter(nom):
    vert = nom == 'presentation'; j = 0 if vert else 1; L, l = (720, 1280) if vert else (1280, 720); F = 10
    tete = Image.open(A + 'renardeau/renardeau-tete.webp').convert('RGBA'); th = 62 if vert else 50; tete = tete.resize((round(tete.width * th / tete.height), th), Image.LANCZOS)
    cl, ch = (L, l) if vert else (1184, 666); cx, cy = (0, 0) if vert else (48, 0); bx, by = (40, 1128) if vert else (0, 667)
    yy, xx = np.mgrid[0:l, 0:L]; ray = np.hypot(xx - L / 2, yy - l / 2).astype(np.float32); rm = ray.max() + 40
    x = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{L}x{l}', '-r', str(IPS), '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(H), '-i', D + '/fil.raw', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-tune', 'animation', '-crf', '26', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-map_metadata', '-1', f'{O}/{nom}.mp4'], stdin=subprocess.PIPE)
    der = brut = None; debut = {k: T[i] for i, (n, k) in enumerate(PLAN) if n == 'CARTE'}; bord = list(debut.values()) + [T[-2]]
    for i, ((n, k), m) in enumerate(zip(PLAN, N)):
        if n in Q: i0, a, b = round(Q[n][0] * IPS), Q[n][2][j], Q[n][3][j]; src = flux(f'{P}/{nom}.mp4', cl if k is not None else L, ch if k is not None else l, a, min(b, i0 + m - 1) - a + 1); gel = max(0, a - i0)
        elif n in PAGE: src = flux(f'{D}/{"v" if vert else "p"}{PAGE[n][2]}.mp4', cl, ch, 0, m); gel = 0
        else: src = flux(f'{D}/{"vh" if vert else "ph"}.mp4', L, l, sum(round(e[4] * IPS) for e in ETAPES[:k]), m); gel = 0
        if n != 'CARTE' and k is not None: bd, X = bande(k, vert)
        im = next(src)
        for t in range(m):
            if t > gel: im = next(src, im)
            c = im; ouvre = der is not None and t < F
            if t == 0: pareil = brut is not None and brut.shape == im.shape and np.abs(brut[::4, ::4].astype(np.int16) - im[::4, ::4]).mean() < 8   # la même page continue : pas de rond
            if n != 'CARTE' and k is not None:
                if vert: c = im.copy()
                else: c = np.empty((l, L, 3), np.uint8); c[:] = (16, 26, 60); c[cy:cy + ch, cx:cx + cl] = im
                de = debut[k] + round(ETAPES[k][4] * IPS); u = (T[i] + t - de) / (bord[k + 1] - de); px = X[k] + (X[k + 1] - X[k]) * u
                z = Image.new('RGBA', (bd.width, bd.height + 30)); z.alpha_composite(bd, (0, 30)); q = abs(np.sin((T[i] + t) * .26)) * 4; z.alpha_composite(tete, (int(np.clip(px - tete.width / 2, 0, bd.width - tete.width)), int(30 + (bd.height - th) - (8 if vert else 0) - q)))
                z = z.crop((0, 0, bd.width, min(z.height, l - by + 30))); g = np.asarray(z).astype(np.uint16); al = g[..., 3:]; zone = c[by - 30:by - 30 + g.shape[0], bx:bx + g.shape[1]]; zone[:] = (zone * (255 - al) + g[..., :3] * al) // 255
            if ouvre and not pareil:      # le rond qui s'ouvre, bordé d'or
                r = rm * ((t + 1) / F) ** 1.5; c = np.where((ray < r)[..., None], c, np.where((ray < r + 9)[..., None], np.uint8([255, 200, 61]), der))
            x.stdin.write(np.ascontiguousarray(c).tobytes())
        src.close(); der = c; brut = im
    x.stdin.close(); assert x.wait() == 0; print(nom, round(os.path.getsize(f'{O}/{nom}.mp4') / 1e6, 1), 'Mo', T[-1] / IPS, 's')
if 'son' in sys.argv[4:] or len(sys.argv) == 4: son()
for n in ('presentation', 'brochure'):
    if n in sys.argv[4:] or len(sys.argv) == 4: monter(n)
