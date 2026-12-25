"""Les vignettes des gestes : python3 tool/avatar/poses.py <dossier de tool/avatar/poses.mjs>  → assets/jeux/images/geste-<geste>.webp"""
import sys
from pathlib import Path

from PIL import Image

R = Path(__file__).resolve().parents[2] / 'assets/jeux/images'
total = 0
for f in sorted(Path(sys.argv[1]).glob('*.png')):
    im = Image.open(f).convert('RGBA')
    x0, y0, x1, y1 = im.getbbox()
    c = max(x1 - x0, y1 - y0) + 8
    carre = Image.new('RGBA', (c, c))
    carre.paste(im.crop((x0, y0, x1, y1)), ((c - x1 + x0) // 2, c - (y1 - y0) - 4))
    s = R / f'geste-{f.stem}.webp'
    carre.resize((200, 200), Image.LANCZOS).save(s, quality=78, method=6)
    total += s.stat().st_size
print(total // 1024, 'Ko')
