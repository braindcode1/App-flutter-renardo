"""La planche des couvertures de la bibliothèque du Grand Monde (jeux-src/grand-bibliotheque.js), une par rayon.
python3 planche_monde.py <dossier des couvertures>…  → assets/jeux/aventure/bibliotheque.webp"""
import json, sys
from pathlib import Path
from PIL import Image
from catalogue import CATS

ICI = Path(__file__).parent
L = json.loads((ICI / 'livres.json').read_text())
MIEUX = {'super-heros': 'super-heros-10', 'manga': 'manga-10', 'contes': 'contes-19', 'fables': 'fables-01', 'chansons': 'chansons-19', 'miamonde': 'miamonde-28', 'monde': 'monde-19', 'princesses': 'princesses-19', 'mega': 'mega-04', 'facile': 'facile-10', 'france': 'france-20'}
P = Image.new('RGB', (8 * 192, 5 * 256), '#fff6e0')
for i, c in enumerate(CATS):
    noms = [MIEUX.get(c[0])] + [l['id'] for l in L if l['cat'] == c[0]]
    f = next(p for n in noms if n for d in sys.argv[1:] if (p := Path(d) / f'{n}.webp').exists())
    P.paste(Image.open(f).convert('RGB').resize((192, 256), Image.LANCZOS), (i % 8 * 192, i // 8 * 256))
P.save(ICI / '../../assets/jeux/aventure/bibliotheque.webp', quality=82, method=6)
