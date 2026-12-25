"""Les petits restes de fond blanc entre les bras et les jambes des personnages détourés : python3 trous.py [--voir planche.jpg]
À relancer après aliments.py. BLANCS : les personnages vraiment blancs, à laisser."""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/cantine/a/'
BLANCS = set((open(os.path.dirname(os.path.abspath(__file__)) + '/blancs.txt').read()).split())
vus = []
for f in sorted(glob.glob(R + '*.webp')):
    k = os.path.basename(f)[:-5]
    if k in BLANCS: continue
    m = np.array(Image.open(f).convert('RGBA')); h, w = m.shape[:2]; l, n = nd.label((m[..., :3].min(2) >= 246) & (m[..., 3] > 150)); trou = np.zeros((h, w), bool)
    for i, s in enumerate(nd.find_objects(l), 1):
        z = l[s] == i; v = m[s][z][:, :3]
        if z.sum() >= h * w * .0008 and v.mean() > 250 and v.std() < 3.2: trou[s] |= z
    if k == 'carambole': trou[:int(h * .2), :int(w * .75)] |= True  # le nom écrit sur l'image
    if not trou.any(): continue
    t = trou if k == 'carambole' else nd.binary_dilation(trou, iterations=2) & (m[..., :3].min(2) > 205) | trou
    if '--voir' in sys.argv: m[t] = (255, 0, 255, 255); vus.append((k, Image.fromarray(m)))
    else: m[t, 3] = 0; Image.fromarray(m).save(f, quality=80, method=6); vus.append(k)
if '--voir' in sys.argv:
    from PIL import ImageDraw
    W = Image.new('RGB', (12 * 150, -(-len(vus) // 12) * 190), '#7fb4e6'); d = ImageDraw.Draw(W)
    for j, (k, im) in enumerate(vus): im.thumbnail((146, 165)); W.paste(im, (j % 12 * 150, j // 12 * 190), im); d.text((j % 12 * 150, j // 12 * 190 + 168), k, fill='black')
    W.save(sys.argv[sys.argv.index('--voir') + 1])
print(len(vus))
