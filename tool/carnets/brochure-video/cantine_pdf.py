"""Ajoute les pages 16 et 17 (la cantine, le livre de recettes) à la brochure : python3 cantine_pdf.py <dossier> <public du site>
Le dossier contient page-16.png et page-17.png (3200 × 1800). Met à jour le PDF et les images à feuilleter."""
import io, os, re, shutil, sys
from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
D, P = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; B = P + '/brochure-riko/'
pdfmetrics.registerFont(TTFont('Nunito', R + 'assets/fonts/Nunito-700.ttf'))
T = {'16': ['La cantine FoodEatUp', "Le menu du jour, la semaine équilibrée et la journée idéale.", "L'enfant découvre les aliments, puis il cuisine avec un adulte.", '1 500 recettes, de Noël au bout du monde'],
     '17': ["Le livre de recettes de l'école de Riko", 'Des tomes à télécharger et à imprimer : une recette par page, avec les étapes « avec un adulte » et « à toi ».', 'La liste de courses en famille', "Elle se remplit avec les recettes choisies. Parents et enfants la cochent ensemble sur le même Wi-Fi, ou on l'imprime."]}
def page(n):
    im = Image.open(f'{D}/page-{n}.png').convert('RGB'); j = io.BytesIO(); im.resize((2400, 1350), Image.LANCZOS).save(j, 'JPEG', quality=84, optimize=True); open(D + '/x.jpg', 'wb').write(j.getvalue())
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(960, 540)); c.drawImage(D + '/x.jpg', 0, 0, 960, 540); o = c.beginText(57, 460); o.setTextRenderMode(3); o.setFont('Nunito', 16); o.setLeading(40); [o.textLine(l) for l in T[n]]; c.drawText(o); c.showPage(); c.save(); return PdfReader(b).pages[0], im
f = P + '/presentation-riko/brochure.pdf'; L = PdfReader(f); assert len(L.pages) == 21, 'déjà fait'
W = PdfWriter(); neuf = {n: page(n) for n in T}
for i, p in enumerate(L.pages, 1):
    W.add_page(p)
    if i == 15: [W.add_page(neuf[n][0]) for n in ('16', '17')]
W.add_metadata({'/Title': "L'école de Riko : la brochure", '/Author': "L'école de Riko"}); W.write(D + '/brochure.pdf'); shutil.move(D + '/brochure.pdf', f)
for i in range(21, 15, -1): shutil.move(f'{B}{i:02d}.webp', f'{B}{i + 2:02d}.webp')
for n, (_, im) in neuf.items(): im.resize((1280, 720), Image.LANCZOS).save(f'{B}{n}.webp', quality=82, method=6)
print(len(PdfReader(f).pages), 'pages', round(os.path.getsize(f) / 1e6, 1), 'Mo')
