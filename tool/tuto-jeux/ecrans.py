"""Trois écrans par jeu pour le store, pris dans le tournage : python3 tool/tuto-jeux/ecrans.py [id…]
build/tuto-jeux/<id>/ → assets/jeux/ecrans/ecran-<id>-1..3.webp (300 × 634). La main n'y est pas : on prend l'instant juste avant un geste.
"""
import json
import sys
from pathlib import Path

from PIL import Image

R = Path(__file__).resolve().parents[2]
SORTIE = R / 'assets/jeux/ecrans'
SORTIE.mkdir(parents=True, exist_ok=True)
films = [R / 'build/tuto-jeux' / i / 'film.json' for i in sys.argv[1:]] or sorted((R / 'build/tuto-jeux').glob('*/film.json'))
for f in films:
    film = json.loads(f.read_text())
    n = film['images']
    fin = int(film['fin'] * 20) if film['fin'] else n
    libres = [int(g * 20) - 11 for g in film['gestes'] if 30 < g * 20 - 11 < fin]  # la main part 0,5 s avant le geste
    voulus = [.16, .5, .88]
    pris = []
    for v in voulus:
        cible = v * min(n, fin)
        choix = [x for x in libres if x not in pris and all(abs(x - p) > 25 for p in pris)]
        x = min(choix, key=lambda c: abs(c - cible)) if choix else int(cible)
        pris.append(x)
    for i, x in enumerate(sorted(pris), 1):
        im = Image.open(f.parent / f'f-{max(1, min(n, x)):05d}.jpg').convert('RGB')
        im.resize((300, round(300 * im.height / im.width)), Image.LANCZOS).save(SORTIE / f'ecran-{film["id"]}-{i}.webp', quality=74, method=6)
ids = sorted({p.name[6:-7] for p in SORTIE.glob('ecran-*-1.webp')})
(R / 'lib/jeux/ecrans_jeux.dart').write_text("/// Les jeux qui ont leurs trois écrans : liste écrite par `tool/tuto-jeux/ecrans.py`, ne pas modifier à la main.\nfinal jeuxAvecEcrans = '" + ' '.join(ids) + "'.split(' ').toSet();\n")
print(len(films), 'jeux,', sum(p.stat().st_size for p in SORTIE.glob('*.webp')) // 1024, 'Ko')
