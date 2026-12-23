"""Allège les images de l'application (WebP qualité 70), sans changer leur taille. Une image déjà légère n'est pas touchée.
  python3 tool/alleger-images.py assets/images assets/jeux/affiches"""
import io, sys
from multiprocessing import Pool
from pathlib import Path
from PIL import Image

def un(f):
    avant = f.stat().st_size
    im = Image.open(f)
    if getattr(im, 'is_animated', False): return 0
    b = io.BytesIO(); im.save(b, 'WEBP', quality=70, method=6)
    if len(b.getvalue()) > avant * .88: return 0
    f.write_bytes(b.getvalue()); return avant - len(b.getvalue())

if __name__ == '__main__':
    fichiers = [f for d in sys.argv[1:] for f in Path(d).rglob('*.webp')]
    with Pool(2) as p: gains = p.map(un, fichiers)
    print(f'{len(fichiers)} images, {sum(g > 0 for g in gains)} allégées, {sum(gains) / 1e6:.1f} Mo gagnés')
