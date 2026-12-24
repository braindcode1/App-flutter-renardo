"""Remplace les pages 5 et 14 de la brochure et ajoute la 15 : python3 eleves_pdf.py <dossier> <public du site>
Le dossier contient page-05.png, page-14.png et page-15.png (3200 × 1800). Met à jour le PDF et les images à feuilleter."""
import io, os, re, shutil, sys
from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
D, P = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; B = P + '/brochure-riko/'
pdfmetrics.registerFont(TTFont('Nunito', R + 'assets/fonts/Nunito-700.ttf'))
noms = sorted(re.findall(r"^  Eleve\('\w+', '([^']+)'", open(R + 'lib/data/eleves.dart').read(), re.M))
T = {'05': ['719', 'leçons expliquées en vidéo.', "Le professeur de la matière parle, montre, explique. On met pause, on recommence, autant de fois qu'on veut."],
     '14': ["Les 28 élèves de l'école", *[', '.join(noms[i:i + 7]) for i in range(0, 28, 7)]],
     '15': ['Son avatar, sa récré.', "L'enfant choisit son élève et l'habille. Les accessoires se gagnent avec les leçons.", 'Foot, basket, ping-pong, tennis, billes', 'Seul contre un copain de la classe, ou à deux. Sans micro et sans message écrit.']}
def page(n):
    im = Image.open(f'{D}/page-{n}.png').convert('RGB'); j = io.BytesIO(); im.resize((2400, 1350), Image.LANCZOS).save(j, 'JPEG', quality=84, optimize=True); open(D + '/x.jpg', 'wb').write(j.getvalue())
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(960, 540)); c.drawImage(D + '/x.jpg', 0, 0, 960, 540); o = c.beginText(57, 460); o.setTextRenderMode(3); o.setFont('Nunito', 16); o.setLeading(40); [o.textLine(l) for l in T[n]]; c.drawText(o); c.showPage(); c.save(); return PdfReader(b).pages[0], im
f = P + '/presentation-riko/brochure.pdf'; L = PdfReader(f); assert len(L.pages) == 20, 'déjà fait'
W = PdfWriter(); neuf = {n: page(n) for n in T}
for i, p in enumerate(L.pages, 1):
    W.add_page(neuf[f'{i:02d}'][0] if i in (5, 14) else p)
    if i == 14: W.add_page(neuf['15'][0])
W.add_metadata({'/Title': "L'école de Riko : la brochure", '/Author': "L'école de Riko"}); W.write(D + '/brochure.pdf'); shutil.move(D + '/brochure.pdf', f)
for i in range(20, 14, -1): shutil.move(f'{B}{i:02d}.webp', f'{B}{i + 1:02d}.webp')
for n, (_, im) in neuf.items(): im.resize((1280, 720), Image.LANCZOS).save(f'{B}{n}.webp', quality=82, method=6)
print(len(PdfReader(f).pages), 'pages', round(os.path.getsize(f) / 1e6, 1), 'Mo')
