"""Découpe une planche d'icônes 3 × 3 sur fond blanc : python3 -I tool/tuto-jeux/icones.py planche.png id1 … id9
→ assets/jeux/icones/icone-<id>.webp (320 px, fond transparent). Une icône qui touche le bord de sa case est refusée.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SORTIE = Path(__file__).resolve().parents[2] / 'assets/jeux/icones'
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
ids, n = sys.argv[2:], 3
# les objets de la planche entière, rangés dans la case de leur centre
clair = im.min(2) >= 244
lab, k = ndimage.label(clair)
bords = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
fond = np.isin(lab, list(bords))
objets, k = ndimage.label(ndimage.binary_dilation(~fond, iterations=6))
taille = ndimage.sum(~fond, objets, range(1, k + 1))
c = ndimage.center_of_mass(~fond, objets, range(1, k + 1))
pas = im.shape[0] / n
mauvais = []
for i, nom in enumerate(ids):
    if nom == '-':
        continue
    l, col = divmod(i, n)
    siens = [o + 1 for o in range(k) if taille[o] > 60 and int(c[o][0] // pas) == l and int(c[o][1] // pas) == col]
    m = np.isin(objets, siens) & ~fond
    if m.sum() < 20000:
        mauvais.append(nom + ' (vide)')
        continue
    # l'ombre au sol : gris très clair relié au fond, dans le bas du dessin seulement
    y, x = np.nonzero(m)
    bas = np.arange(m.shape[0])[:, None] > y.min() + (y.max() - y.min()) * .8
    pale = (im.min(2) > 200) & (im.max(2) - im.min(2) < 14) & bas & (m | fond)
    z, _ = ndimage.label(pale | (fond & bas))
    m &= ~(pale & np.isin(z, np.unique(z[fond & bas])))
    m = ndimage.binary_opening(m, iterations=2)
    morceaux, q = ndimage.label(m)
    aires = ndimage.sum(m, morceaux, range(1, q + 1))
    m = np.isin(morceaux, [i + 1 for i in range(q) if aires[i] > 150])
    y, x = np.nonzero(m)
    if y.max() - y.min() > pas * 1.02 or x.max() - x.min() > pas * 1.02:
        mauvais.append(nom + ' (deux icônes collées ?)')
        continue
    # bord doux : sur 2 pixels, on retire le blanc mêlé à la couleur
    dedans = ndimage.distance_transform_edt(m)
    alpha = np.nonzero(m, 1.0, 0.0)
    bande = m & (dedans <= 3)
    alpha[bande] = np.clip((255 - im.min(2)[bande]) / 60, .0, 1)
    a = alpha[..., None]
    rgb = np.nonzero(a > .05, np.clip((im - 255 * (1 - a)) / np.maximum(a, .05), 0, 255), 0)
    o = np.dstack([rgb, alpha * 255]).astype('uint8')[y.min():y.max() + 1, x.min():x.max() + 1]
    ic = Image.fromarray(o, 'RGBA')
    cote = max(ic.size)
    carre = Image.new('RGBA', (cote, cote))
    carre.paste(ic, ((cote - ic.width) // 2, (cote - ic.height) // 2))
    SORTIE.mkdir(parents=True, exist_ok=True)
    carre.resize((320, 320), Image.LANCZOS).save(SORTIE / f'icone-{nom}.webp', quality=88, method=6)
print(len(ids) - len(mauvais), 'icônes', *mauvais, sep='\n' if mauvais else ' ')
sys.exit(bool(mauvais))
