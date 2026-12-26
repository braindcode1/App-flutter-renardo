"""La brochure dans l'ordre de la journée : python3 fil_pdf.py <dossier> <brochure.pdf de 31 pages, avant l'auto-école> <public du site>
Le dossier contient page-auto.png, page-biblio.png et page-sommaire.png (filmées depuis pa.html, pb.html et ps.html). Chaque page porte le chemin de Riko ; le texte reste lisible par la recherche."""
import glob, io, os, subprocess, sys
from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from fil import BIENTOT, ETAPES, SOMMAIRE
D, F, P = sys.argv[1:4]
import fil_bande as B
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../'; pdfmetrics.registerFont(TTFont('Nunito', R + 'assets/fonts/Nunito-700.ttf'))
ORDRE = [[3, 4, 5, 6, 7, 8, 26, 27], [14, 15, 9, 10, 11], [16, 17, 25], [23, 'auto', 24], [12, 13, 18, 19], ['biblio', 'lire', 20, 21, 22], [28, 29, 30, 'suivre']]
os.makedirs(D + '/pages', exist_ok=True); [os.remove(f) for f in glob.glob(D + '/pages/*')]; subprocess.run(['pdfimages', '-all', F, D + '/pages/p'], check=True); L = PdfReader(F).pages; assert len(L) == len(glob.glob(D + '/pages/*')) == 31
TXT = {'auto': "L'auto-école\n177 panneaux que Riko lit tout haut, 5 véhicules, 15 leçons du CP à la 6e, 1 permis à gagner.\nLe livre du code s'imprime aussi, pour l'enfant et pour les parents.\nUn permis pour jouer et apprendre : il ne permet pas de conduire.",
       'biblio': "La bibliothèque de Riko\nRiko lit l'histoire, l'enfant tourne les pages, et il apprend à lire tout seul.\n28 rayons à explorer, plus de 1 500 livres à lire ou à télécharger, de 3 à 12 ans." + (f'\n{BIENTOT}' if BIENTOT else ''),
       'lire': "Plus de 1 500 livres à lire ou à télécharger\nLa culture, la cuisine, les savoirs : toujours une histoire, et quelque chose à apprendre.\nL'atelier des mots : apprendre à lire et bien prononcer.",
       'suivre': "Où nous suivre ?\nTikTok, YouTube, Instagram et Facebook : chaque jour, un nouveau rendez-vous.\nLundi : une astuce. Mardi : un cours. Mercredi : fait main. Jeudi : un conseil. Vendredi : un quiz. Samedi : un jeu. Dimanche : les parents.\nDans l'application : le sujet du jour, à 7 h.",
       'sommaire': "Une journée à l'école de Riko\n" + '\n'.join(f'{e[0]} · {e[1]} : {s}' for e, s in zip(ETAPES, SOMMAIRE))}
# les adresses données par la communication (les mêmes que src/lib/reseaux.ts du site)
LIENS = ['https://www.tiktok.com/@michael.kebailali2', 'https://www.youtube.com/@lecolederiko', 'https://www.instagram.com/lecolederiko', 'https://www.facebook.com/profile.php?id=61597672996538']
# les pages aux chiffres neufs (chiffres.py) : <dossier>/../C/p-NNN.png remplace l'image, REMPLACE le texte cherchable
NEUF = D + '/../C'; import re; from chiffres import NB
REMPLACE = {2: f"On apprend, on joue,\non collectionne.\n{NB['lecons']} leçons, du CP à la 6e\n{NB['matieres']} matières\n{NB['jeux']} jeux\n{NB['elements']} éléments, une grande aventure\nPlus de {NB['livres']} livres à lire ou à télécharger\nSans publicité. Sans compte à créer.", 3: "Une marche après l'autre,\njusqu'au collège.\nChaque classe a ses propres leçons. La 6e est en bonus.\n" + '\n'.join(f'{k} : {v} leçons' for k, v in NB['classes'].items())}
def texte_page(n):
    x = L[n - 1].extract_text() or ''
    if not os.path.exists(f'{NEUF}/p-{n - 1:03d}.png'): return x
    if n in REMPLACE: return REMPLACE[n]
    for a, b in ((r'196 jeux en 3D', f"{NB['jeux']} jeux, dont 204 en 3D"), (r'\b719\b', str(NB['videos'])), (r'\b196\b', str(NB['fabriquer'])), (r'\b26 cartes', f"{NB['magiques']} cartes")): x = re.sub(a, b, x)
    return x + ('\nSon avatar en 3D' if n == 10 else '')
def image(n):
    if isinstance(n, int) and os.path.exists(f'{NEUF}/p-{n - 1:03d}.png'): return Image.open(f'{NEUF}/p-{n - 1:03d}.png').convert('RGB').resize((2400, 1350), Image.LANCZOS)
    return Image.open(f'{D}/page-{n}.png' if isinstance(n, str) else glob.glob(f'{D}/pages/p-{n - 1:03d}.*')[0]).convert('RGB').resize((2400, 1350), Image.LANCZOS)
tete = Image.open(R + 'assets/renardeau/renardeau-tete.webp').convert('RGBA'); W = PdfWriter(); num = 0; I = P + '/brochure-riko/'; z = 2400 / 1280
def ajoute(n, k=None, u=0):
    global num; num += 1; im = image(n)
    if k is not None:
        f = Image.new('RGB', im.size, (16, 26, 60)); f.paste(im.resize((2220, 1249), Image.LANCZOS), (90, 0)); b, X = B.bande(k, False, 4); b = b.resize((2400, round(52 * z)), Image.LANCZOS); f.paste(b, (0, round(667 * z)), b)
        t = tete.resize((round(tete.width * 100 / tete.height), 100), Image.LANCZOS); x = X[k] + (X[k + 1] - X[k]) * u; f.paste(t, (round(x * z - t.width / 2), 1350 - 104), t); im = f
    im.save(D + '/x.jpg', 'JPEG', quality=80, optimize=True); im.resize((1280, 720), Image.LANCZOS).save(f'{I}{num:02d}.webp', quality=82, method=6)
    s = io.BytesIO(); c = canvas.Canvas(s, pagesize=(960, 540)); c.drawImage(D + '/x.jpg', 0, 0, 960, 540); o = c.beginText(57, 480); o.setTextRenderMode(3); o.setFont('Nunito', 11); o.setLeading(15)
    if n == 'suivre': [c.linkURL(u, (43 + 200 * i, 367, 43 + 190 + 200 * i, 452)) for i, u in enumerate(LIENS)]
    texte = TXT[n] if isinstance(n, str) else texte_page(n); [o.textLine(l) for l in ((f'{ETAPES[k][0]} · {ETAPES[k][1]}\n' if k is not None else '') + texte).split('\n')]; c.drawText(o); c.showPage(); c.save(); W.add_page(PdfReader(s).pages[0])
    if k is not None and u == 0: W.add_outline_item(f'{ETAPES[k][0]} · {ETAPES[k][1]}', num - 1)
[os.remove(f) for f in glob.glob(I + '*.webp')]
ajoute(1); ajoute(2); ajoute('sommaire')
for k, l in enumerate(ORDRE): [ajoute(n, k, i / len(l)) for i, n in enumerate(l)]
ajoute(31); W.add_metadata({'/Title': "L'école de Riko : la brochure", '/Author': "L'école de Riko"}); f = P + '/presentation-riko/brochure.pdf'; W.write(f); print(num, 'pages', round(os.path.getsize(f) / 1e6, 1), 'Mo')
