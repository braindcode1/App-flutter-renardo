"""Met les pages 23 à 30 (les nouveautés) dans la brochure ; la page de fin devient la 31 : python3 nouveautes_pdf.py <dossier> <public du site>
Le dossier contient page-23.png à page-30.png (nouveautes_pages.cjs). Met à jour le PDF et les images à feuilleter."""
import io, os, shutil, sys
from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
D, P = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; B = P + '/brochure-riko/'
pdfmetrics.registerFont(TTFont('Nunito', R + 'assets/fonts/Nunito-700.ttf'))
T = {23: ['Le Grand Monde', '36 kilomètres de routes, 6 circuits, 27 maisons, 360 missions. En kart, en bateau, en montgolfière.'],
     24: ['Les histoires de Riko', 'Un nouveau dessin animé chaque dimanche. 360 missions, 12 saisons, et la princesse Solène à délivrer.'],
     25: ['Miamonde, la chaîne de la cantine', 'La chaîne musicale : onze clips de Riko, les paroles et des jeux pour composer.'],
     26: ['La salle I.A.', 'Sept amis I.A., quatre jeux et un film. Personnages inventés, non officiels.'],
     27: ['Après la leçon, on pratique', '500 devoirs en vidéo, 750 ateliers de Riko, et jouer à deux sur le même Wi-Fi.'],
     28: ["L'application s'habille selon la période", "Fêtes, saisons, jour de l'an, anniversaire et rentrée : décor, musique, objectifs et carte spéciale."],
     29: ['On monte de classe !', "L'application grandit avec votre enfant, à chaque anniversaire et à chaque rentrée."],
     30: ['Les cahiers de vacances', "Un par classe, pour l'enfant et pour les parents.", 'Les cartes secrètes']}
def page(n):
    im = Image.open(f'{D}/page-{n}.png').convert('RGB'); im.resize((2400, 1350), Image.LANCZOS).save(D + '/x.jpg', 'JPEG', quality=82, optimize=True)
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(960, 540)); c.drawImage(D + '/x.jpg', 0, 0, 960, 540); o = c.beginText(57, 460); o.setTextRenderMode(3); o.setFont('Nunito', 16); o.setLeading(40); [o.textLine(l) for l in T[n]]; c.drawText(o); c.showPage(); c.save(); return PdfReader(b).pages[0], im
f = P + '/presentation-riko/brochure.pdf'; L = PdfReader(f); assert len(L.pages) == 23, 'déjà fait'
W = PdfWriter(); neuf = {n: page(n) for n in T}; [W.add_page(p) for p in L.pages[:22]]; [W.add_page(neuf[n][0]) for n in T]; W.add_page(L.pages[22])
W.add_metadata({'/Title': "L'école de Riko : la brochure", '/Author': "L'école de Riko"}); W.write(D + '/brochure.pdf'); shutil.move(D + '/brochure.pdf', f)
shutil.move(f'{B}23.webp', f'{B}31.webp'); [im.resize((1280, 720), Image.LANCZOS).save(f'{B}{n}.webp', quality=82, method=6) for n, (_, im) in neuf.items()]
print(len(PdfReader(f).pages), 'pages', round(os.path.getsize(f) / 1e6, 1), 'Mo')
