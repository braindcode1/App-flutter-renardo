"""Coupe l'export Figma d'une classe (la page entière, PNG × 2) en pages WebP pour l'application :
python3 tool/vacances/decouper.py <dossier des exports : cp.png, ce1.png…> [dossier des planches de contrôle]

Dans Figma, les pages sont rangées par dix : le cahier de l'enfant, puis celui des parents. L'application fait elle-même les
pages 2 et 3 de l'enfant (son bilan, ses cartes secrètes) et la page 2 des parents (les résultats)."""
import sys
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
PAGES = {'cp': (56, 11), 'ce1': (56, 10), 'ce2': (56, 11), 'cm1': (55, 11), 'cm2': (55, 11), 'sixieme': (55, 11)}
SORTIE = Path(__file__).parents[2] / 'assets/livres-vacances'
total = 0
for cle, (enfant, parents) in PAGES.items():
    im = Image.open(f'{sys.argv[1]}/{cle}.png').convert('RGB')
    k = im.size[0] / 6310
    bas = -(-enfant // 10) * 882 + 120
    vues = []
    for i in range(enfant + parents):
        p = i >= enfant
        j = i - enfant if p else i
        x, y = j % 10 * 635, j // 10 * 882 + (bas if p else 0)
        page = im.crop((round(x * k), round(y * k), round((x + 595) * k), round((y + 842) * k)))
        no = 1 if j == 0 else j + (2 if p else 3)
        f = SORTIE / f"{'parents-' if p else ''}{cle}-{no:02d}.webp"
        page.save(f, quality=74, method=6)
        total += f.stat().st_size
        vues.append(page.resize((340, 481), Image.LANCZOS))
    if len(sys.argv) > 2:
        for s in range(0, len(vues), 14):
            v = Image.new('RGB', (7 * 345, 2 * 488), '#777')
            for j, p in enumerate(vues[s:s + 14]):
                v.paste(p, (j % 7 * 345, j // 7 * 488))
            v.save(f'{sys.argv[2]}/{cle}-{s // 14}.jpg', quality=86)
    print(cle, im.size, page.size)
print(round(total / 1e6, 1), 'Mo')
