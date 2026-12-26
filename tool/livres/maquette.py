"""Un prototype à toucher : la bibliothèque, la liseuse et la fête de fin, avec de vraies pages. python3 maquette.py id1 id2 …"""
import base64, io, sys
from concurrent.futures import ProcessPoolExecutor
from pages import *
from catalogue import CATS
S = TRAVAIL / 'essai'


def b64(p, l, q=64, mode='RGB'):
    i = Image.open(p).convert(mode)
    i = i.resize((l, round(i.height * l / i.width)), Image.LANCZOS)
    o = io.BytesIO()
    i.save(o, 'WEBP', quality=q)
    return 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()


def livre(i):
    return [b64(p, 640, 60) for p in sorted((S / i).glob('*.jpg'))]


if __name__ == '__main__':
    ids = sys.argv[1:]
    L = {l['id']: l for l in lire(ICI / 'livres.json')}
    L['saga-12'] = dict(titre='Le trône de cailloux', cat='saga', age='7')
    with ProcessPoolExecutor() as ex:
        P_ = list(ex.map(livre, ids))
    cats = {c[0]: c[1] for c in CATS}
    liv = [dict(id=i, t=L[i]['titre'], c=cats[L[i]['cat']], a=L[i]['age'], p=p) for i, p in zip(ids, P_)]
    pol = lambda f: 'data:font/ttf;base64,' + base64.b64encode((FONTS / f).read_bytes()).decode()
    h = (ICI / 'maquette.html').read_text().replace('/*LIVRES*/', json.dumps(liv, ensure_ascii=False)).replace('RIKO_', b64(perso('riko', 'Bravo !'), 420, 80, 'RGBA')).replace('BALOO_', pol('Baloo2-800.ttf')).replace('NUNITO_', pol('Nunito-700.ttf'))
    (S / 'La bibliothèque de Riko - maquette.html').write_text(h)
    print(len(h) >> 20, 'Mo')
