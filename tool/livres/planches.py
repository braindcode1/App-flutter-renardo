"""Les planches de 4 dessins des chansons et des fables.

  python3 planches.py liste > planches.txt        les demandes, une par ligne (nom : description)
  python3 planches.py couper <planche.png>…       coupe chaque planche en 4 et la range dans tool/livres/dessins/<nom>-1…4.webp"""
import re, sys
from pathlib import Path
from PIL import Image, ImageFilter
ICI = Path(__file__).parent
DESSINS = ICI / 'dessins'
COINS = ('Top-left', 'Top-right', 'Bottom-left', 'Bottom-right')


def cle_fable(i):
    return f'fable-{i:02}'


def liste():
    n = 0
    for l in (ICI / 'textes/fables.txt').read_text().splitlines():
        if l.startswith('= '):
            n += 1
            yield cle_fable(n), l[2:].split(' | ')[5].split(' ; ')
    for l in (ICI / 'textes/chansons.txt').read_text().splitlines():
        if l.startswith('= '):
            c = l[2:].split(' | ')
            d = c[5].strip().split(' ; ')
            if len(d) == 4:
                yield 'chanson-' + c[0], d


def coutures(im):
    """La vraie frontière entre les dessins : la ligne ou la colonne qui change le plus, près du milieu."""
    g = im.convert('L').resize((512, 512), Image.BOX)
    r = []
    for sens in (0, 1):
        p = g if sens == 0 else g.transpose(Image.TRANSPOSE)
        d = p.load()
        s = {x: sum(abs(d[x, y] - d[x - 1, y]) for y in range(0, 512, 2)) for x in range(244, 269)}
        r.append(max(s, key=s.get) / 512)
    return r


def couper(f):
    im = Image.open(f).convert('RGB')
    w, h = im.size
    a, b = coutures(im)
    x, y, m = round(a * w), round(b * h), round(w * .008)
    for k, z in enumerate(((0, 0, x - m, y - m), (x + m, 0, w, y - m), (0, y + m, x - m, h), (x + m, y + m, w, h)), 1):
        p = im.crop(z)
        p = p.resize((900, round(900 * p.height / p.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
        DESSINS.mkdir(exist_ok=True)
        p.save(DESSINS / f'{Path(f).stem}-{k}.webp', quality=80, method=6)


if __name__ == '__main__':
    if sys.argv[1] == 'liste':
        for n, d in liste():
            print(f'- {n} : ' + ' '.join(f'{c}: {t}.' for c, t in zip(COINS, d)))
    else:
        for f in sys.argv[2:]:
            couper(f)
