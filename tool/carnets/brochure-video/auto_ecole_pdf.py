"""Met les pages 31 à 34 (l'auto-école et les livres) dans la brochure ; la page de fin devient la 35 : python3 auto_ecole_pdf.py <dossier> <public du site>
Le dossier contient page-31.png à page-34.png (auto_ecole_pages.cjs). Met à jour le PDF et les images à feuilleter."""
import io, os, shutil, sys
from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
D, P = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; B = P + '/brochure-riko/'
pdfmetrics.registerFont(TTFont('Nunito', R + 'assets/fonts/Nunito-700.ttf'))
T = {31: ["L'auto-école", '177 panneaux, 5 véhicules, 18 missions du CP à la 6e. Ronds-points, stops et parkings en 3D dans le Grand Monde.'],
     32: ['Le code, en jouant', '15 leçons, 40 questions, et le jeu du copilote en voiture avec papa ou maman.'],
     33: ['Le permis de Riko', 'Un examen de vingt questions, son permis, sa carte magique et sa chanson. Un permis pour jouer : il ne permet pas de conduire.'],
     34: ["Tous les livres de l'école", 'Les carnets, les cahiers de vacances, le livre du code, les recettes et le grand livre des cartes : à imprimer ou à lire.']}
def page(n):
    im = Image.open(f'{D}/page-{n}.png').convert('RGB'); im.resize((2400, 1350), Image.LANCZOS).save(D + '/x.jpg', 'JPEG', quality=82, optimize=True)
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(960, 540)); c.drawImage(D + '/x.jpg', 0, 0, 960, 540); o = c.beginText(57, 460); o.setTextRenderMode(3); o.setFont('Nunito', 16); o.setLeading(40); [o.textLine(l) for l in T[n]]; c.drawText(o); c.showPage(); c.save(); return PdfReader(b).pages[0], im
f = P + '/presentation-riko/brochure.pdf'; L = PdfReader(f); assert len(L.pages) == 31, 'déjà fait'
W = PdfWriter(); neuf = {n: page(n) for n in T}; [W.add_page(p) for p in L.pages[:30]]; [W.add_page(neuf[n][0]) for n in T]; W.add_page(L.pages[30])
W.add_metadata({'/Title': "L'école de Riko : la brochure", '/Author': "L'école de Riko"}); W.write(D + '/brochure.pdf'); shutil.move(D + '/brochure.pdf', f)
shutil.move(f'{B}31.webp', f'{B}35.webp'); [im.resize((1280, 720), Image.LANCZOS).save(f'{B}{n}.webp', quality=82, method=6) for n, (_, im) in neuf.items()]
print(len(PdfReader(f).pages), 'pages', round(os.path.getsize(f) / 1e6, 1), 'Mo')
