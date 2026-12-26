"""Le chemin de Riko, au bas de chaque page et de chaque image des vidéos (fil_monter.py, fil_pdf.py)."""
import os
from PIL import Image, ImageDraw, ImageFont
from fil import ETAPES
A = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/'
def fonte(t): return ImageFont.truetype(A + 'fonts/Baloo2-800.ttf', t)
def rond(k, t):
    im = Image.open(A + ETAPES[k][2]).convert('RGBA'); l, h = im.size; c = min(l, h); im = im.crop(((l - c) // 2, 0, (l + c) // 2, c)).resize((t, t), Image.LANCZOS); f = Image.new('RGBA', (t, t), '#FFF6DC'); f.alpha_composite(im)
    if k == 4: f = f.crop((t // 5, t // 12, t * 4 // 5, t * 41 // 60)).resize((t, t), Image.LANCZOS)
    m = Image.new('L', (t * 4, t * 4)); ImageDraw.Draw(m).ellipse((0, 0, t * 4 - 1, t * 4 - 1), fill=255); f.putalpha(m.resize((t, t), Image.LANCZOS)); return f
def bande(k, vert, z=2):
    """Le chemin du bas : les sept étapes, celle du moment en grand. Renvoie l'image et les abscisses des étapes (la dernière est l'arrivée)."""
    L, h = (640, 92) if vert else (1280, 52); im = Image.new('RGBA', (L * z, h * z), (0, 0, 0, 0)); d = ImageDraw.Draw(im); X = [46 + i * 78 for i in range(8)] if vert else [455 + i * 111 for i in range(8)]; y = (h - 30) if vert else 27
    if vert: d.rounded_rectangle((0, 20 * z, L * z - 1, h * z - 1), 30 * z, fill=(16, 26, 60, 215), outline='#FFC83D', width=2 * z)
    d.line((X[0] * z, y * z, X[7] * z, y * z), fill='#FFFFFF66', width=5 * z); d.line((X[0] * z, y * z, X[k] * z, y * z), fill='#FFC83D', width=6 * z)
    for i in range(7):
        t = 38 if i == k else 28; q = (t + 6) / 2; d.ellipse(((X[i] - q) * z, (y - q) * z, (X[i] + q) * z, (y + q) * z), fill='#FFC83D' if i <= k else '#FFFFFF'); im.alpha_composite(rond(i, t * z), (int((X[i] - t / 2) * z), int((y - t / 2) * z)))
    d.text((X[7] * z, (y + 1) * z), '★', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34 * z), fill='#FFC83D', anchor='mm')
    if not vert: d.text((52 * z, 29 * z), f'{ETAPES[k][0]}  ·  {ETAPES[k][1]}', font=fonte(29 * z), fill='#FFFFFF', anchor='lm')
    return im.resize((L, h), Image.LANCZOS) if z != 1 else im, X
