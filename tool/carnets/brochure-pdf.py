"""Assemble la brochure depuis l'export Figma : python3 brochure-pdf.py <dossier brochure>. Lit tmp/hr/<0..9>.png (deux pages 3200×1800 par image),
écrit pages/NN.png (1920×1080), tmp/fig/pNN.jpg (pour la vidéo) et brochure.pdf (240 ppp, texte invisible par-dessus pour la recherche)."""
import json, os, sys
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
B = sys.argv[1]; POL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/fonts/Nunito-700.ttf')
for d in ('pages', 'tmp/fig', 'tmp/jp'): os.makedirs(f'{B}/{d}', exist_ok=True)
pdfmetrics.registerFont(TTFont('Nunito', POL)); T = json.load(open(B + '/textes.json')); c = canvas.Canvas(B + '/brochure.pdf', pagesize=(960, 540)); c.setTitle("L'école de Riko : la brochure"); c.setAuthor("L'école de Riko")
for r in range(10):
    im = Image.open(f'{B}/tmp/hr/{r}.png').convert('RGB')
    for k in (0, 1):
        n = r * 2 + k + 1; p = im.crop((k * 3200, 0, (k + 1) * 3200, 1800)); j = f'{B}/tmp/jp/{n:02d}.jpg'; p.save(j, quality=84, optimize=True)
        q = p.resize((1920, 1080), Image.LANCZOS); q.save(f'{B}/pages/{n:02d}.png'); q.save(f'{B}/tmp/fig/p{n:02d}.jpg', quality=95, subsampling=0)
        c.drawImage(j, 0, 0, 960, 540)
        for s, x, y, t in T[n - 1]:
            o = c.beginText(x / 2, 540 - (y + t) / 2); o.setTextRenderMode(3); o.setFont('Nunito', t / 2 * .9); o.setLeading(t / 2 * 1.2); [o.textLine(l) for l in s.split('\n')]; c.drawText(o)
        c.showPage()
c.save(); print(round(os.path.getsize(B + '/brochure.pdf') / 1e6, 1), 'Mo')
