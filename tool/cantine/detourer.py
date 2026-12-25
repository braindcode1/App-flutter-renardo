"""Enlève le fond blanc d'un personnage. Modèle libre IS-Net (Apache 2.0) : https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
Usage : ISNET=<isnet.onnx> ; `detourer(image)` rend une image RGBA recadrée au plus près."""
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

_session = None


def _masque(im):
    global _session
    if _session is None:
        import onnxruntime as ort
        _session = ort.InferenceSession(os.environ['ISNET'], providers=['CPUExecutionProvider'])
    x = np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - .5
    m = _session.run(None, {_session.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    return np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(im.size, Image.LANCZOS), np.float32) / 255


def detourer(im):
    im = im.convert('RGB')
    c = np.asarray(im, np.float32)
    m = _masque(im)
    # la couleur du fond, lue sur le bord
    bord = np.concatenate([c[:3].reshape(-1, 3), c[-3:].reshape(-1, 3), c[:, :3].reshape(-1, 3), c[:, -3:].reshape(-1, 3)])
    fond = np.median(bord, 0)
    ecart = np.abs(c - fond).max(2)
    vif = c.max(2) - c.min(2)
    # tout ce qui est coloré appartient au personnage, même un objet fin que le modèle oublie ; une ombre est grise : elle part
    sujet = np.clip((ecart - 14) / 40, 0, 1) * np.clip((vif - 22) / 30, 0, 1)
    a = np.clip((m - .12) / .76, 0, 1)
    proche = nd.binary_dilation(a > .5, iterations=max(4, im.width // 24))
    a = np.maximum(a, sujet * proche)
    # rien de séparé du personnage, pas de petit trou au milieu d'une joue blanche
    lab, n = nd.label(a > .3)
    if n > 1:
        t = nd.sum(np.ones_like(a), lab, range(1, n + 1))
        a = np.where(np.isin(lab, [i + 1 for i, v in enumerate(t) if v < t.max() * .004]), 0, a)
    trous, n = nd.label(a < .5)
    for i, z in enumerate(nd.find_objects(trous), 1):
        if z and (trous[z] == i).sum() < a.size * .0004: a[z][trous[z] == i] = 1
    a = np.minimum(a, nd.gaussian_filter(nd.grey_erosion(a, 3), .6) * 1.15).clip(0, 1)
    # le blanc mélangé au bord est retiré
    k = np.maximum(a, .25)[..., None]
    c = np.where((a > .02)[..., None] & (a < .98)[..., None], (c - (1 - k) * fond) / k, c).clip(0, 255)
    o = Image.fromarray(np.dstack([c, a * 255]).astype('uint8'), 'RGBA')
    b = o.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
    return o.crop(b) if b else o
