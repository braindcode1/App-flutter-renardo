"""Les planches déposées dans Figma : python3 planches_figma.py <livres .livre> <sortie>
couv-<rayon>.jpg : toutes les couvertures d'un rayon. pages-<rayon>-<n>.jpg : dix livres, une ligne par livre, toutes leurs pages."""
import io, json, math, struct, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

A = Path(__file__).resolve().parents[2]
B = json.loads((A / 'assets/data/bibliotheque.json').read_text())


def images(f):
    d = f.read_bytes(); n = struct.unpack('<I', d[8:12])[0]; o = 12 + n
    for p in json.loads(d[12:o])['pages']:
        yield Image.open(io.BytesIO(d[o:o + p['i']])).convert('RGB'); o += p['i'] + (p['a'] or 0)


def rayon(x):
    r, ids, dos, sortie = x
    livres = {i: [im.resize((210, 280), Image.LANCZOS) if k else im.resize((330, 440), Image.LANCZOS) for k, im in enumerate(images(Path(dos) / f'{i}.livre'))] for i in ids}
    c = Image.new('RGB', (10 * 350 + 20, math.ceil(len(ids) / 10) * 460 + 20), '#FFF8EC')
    for k, i in enumerate(ids): c.paste(livres[i][0], (20 + k % 10 * 350, 20 + k // 10 * 460))
    c.save(f'{sortie}/couv-{r}.jpg', quality=86)
    for q in range(0, len(ids), 10):
        lot = ids[q:q + 10]; col = max(len(livres[i]) for i in lot)
        p = Image.new('RGB', (col * 220 + 10, len(lot) * 290 + 10), '#2B211E')
        for y, i in enumerate(lot):
            for z, im in enumerate(livres[i]): p.paste(im.resize((210, 280)) if z == 0 else im, (10 + z * 220, 10 + y * 290))
        s = min(1, 4000 / max(p.size)); p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS).save(f'{sortie}/pages-{r}-{q // 10 + 1}.jpg', quality=82)


if __name__ == '__main__':
    par = {}
    for l in B['livres']: par.setdefault(l['i'].rsplit('-', 1)[0], []).append(l['i'])
    with ProcessPoolExecutor(3) as e: list(e.map(rayon, [(r, ids, *sys.argv[1:3]) for r, ids in par.items()]))
