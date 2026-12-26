"""Range la bibliothèque sur le site : python3 tool/livres/site.py <dépôt du site>   (après application.py)

Écrit src/data/bibliotheque.json (les rayons : léger, dans la page), public/bibliotheque-riko/catalogue.json (tous les livres :
chargé à part, une fois la page ouverte) et public/bibliotheque-riko/<rayon>.webp (les couvertures d'un rayon sur une planche,
dans l'ordre du catalogue). Les livres eux-mêmes restent où ils sont : un .livre à la fois, avec son empreinte."""
import json, math, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

APPLI = Path(__file__).resolve().parents[2]
COL, L, H = 10, 180, 240


def planche(x):
    rayon, ids, sortie = x
    im = Image.new('RGB', (COL * L, math.ceil(len(ids) / COL) * H), 'white')
    for k, i in enumerate(ids):
        im.paste(Image.open(APPLI / f'assets/bibliotheque/{i}.webp').convert('RGB').resize((L, H), Image.LANCZOS), (k % COL * L, k // COL * H))
    im.save(sortie / f'{rayon}.webp', quality=66, method=6)


if __name__ == '__main__':
    site = Path(sys.argv[1])
    b = json.loads((APPLI / 'assets/data/bibliotheque.json').read_text())
    sortie = site / 'public/bibliotheque-riko'
    sortie.mkdir(parents=True, exist_ok=True)
    par = {r['id']: [] for r in b['rayons']}
    for l in b['livres']:
        par[l['i'].rsplit('-', 1)[0]].append(l)
    garde = ('i', 't', 'r', 'a', 'n', 'o', 's', 'l', 'k', 'v')
    (sortie / 'catalogue.json').write_text(json.dumps({'site': b['site'], 'livres': [{k: l[k] for k in garde if k in l} for r in par.values() for l in r]}, ensure_ascii=False, separators=(',', ':')))
    (site / 'src/data/bibliotheque.json').write_text(json.dumps({'familles': b['familles'], 'rayons': [{**{k: r[k] for k in ('id', 'nom', 'accroche', 'couleur', 'famille')}, 'livres': len(par[r['id']])} for r in b['rayons'] if par[r['id']]]}, ensure_ascii=False, indent=2) + '\n')
    with ProcessPoolExecutor(3) as e:
        list(e.map(planche, [(r, [l['i'] for l in ls], sortie) for r, ls in par.items() if ls]))
    print(len(b['livres']), 'livres,', len(par), 'rayons,', sum(f.stat().st_size for f in sortie.iterdir()) // 1024, 'Ko')
