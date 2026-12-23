"""Met un tutoriel monté à -19 LUFS (gain fixe, crêtes à -2 dBFS) sans toucher à l'image : python3 tool/tuto-jeux/niveau.py [id…]"""
import os
import re
import subprocess
import sys
from pathlib import Path

D = Path(__file__).resolve().parents[2] / 'build/tuto-jeux'


def mesure(f):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-vn', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1])


for i in sys.argv[1:] or sorted(p.stem[5:] for p in D.glob('tuto-*.mp4')):
    f, tmp = D / f'tuto-{i}.mp4', D / f'.niveau-{i}.mp4'
    avant = n = mesure(f)
    for _ in range(3):  # la limite de crête reprend un peu de niveau : on ajuste en deux ou trois passes
        if abs(n + 19) <= .8:
            break
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(f), '-c:v', 'copy', '-af', f'volume={-19 - n:.2f}dB,alimiter=limit=0.79:level=disabled', '-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-movflags', '+faststart', str(tmp)], check=True)
        os.replace(tmp, f)
        n = mesure(f)
    print(i, f'{avant:.1f} → {n:.1f} LUFS', '' if abs(n + 19) <= 1.5 else 'NIVEAU A VOIR', flush=True)
