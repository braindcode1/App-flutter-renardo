"""Les décors de nuit de la saison 6, tirés des décors de jour.  . <studio>/env.sh ; python3 tool/serie/decors_s06.py"""
import os
import numpy as np
from PIL import Image
D = os.environ['DECORS']
for d in ('ville', 'mer'):
    a = np.asarray(Image.open(f'{D}/decor-{d}.jpg').convert('RGB')).astype(float) / 255; l = (a @ [.3, .59, .11])[..., None]
    g = l * .8 + a * .2                                      # presque sans couleur
    n = g ** 1.25 * np.array([.34, .44, .82]) + np.array([.02, .03, .085])   # la nuit bleue
    Image.fromarray((np.clip(n, 0, 1) * 255).astype('uint8')).save(f'{D}/decor-{d}-nuit.jpg', quality=92)
