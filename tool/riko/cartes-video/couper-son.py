#!/usr/bin/env python3
"""Le son de la vidéo « Mes cartes » sans « et moi, je suis le capitaine ! » (le capitaine est maintenant le prof de la matière).

python3 tool/riko/cartes-video/couper-son.py ancienne.mp4 sortie.wav

On enlève 43 images (à 24 par seconde) entre deux silences de la voix, de 36,26 s à 38,05 s, avec un fondu de 80 ms pour la musique."""
import subprocess
import sys

import numpy as np

SR, DEBUT, IMAGES, TOTAL = 48000, 36.26, 43, 1243
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4')
a, r, k = int(DEBUT * SR), IMAGES * SR // 24, int(.08 * SR)
f = np.linspace(0, 1, k)
y = np.concatenate([x[:a], x[a:a + k] * (1 - f) + x[a + r:a + r + k] * f, x[a + r + k:]])[:TOTAL * SR // 24]
y = np.pad(y, (0, TOTAL * SR // 24 - len(y))).astype('<f4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', sys.argv[2]], input=y.tobytes(), check=True)
