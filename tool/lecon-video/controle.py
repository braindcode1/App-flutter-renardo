"""Contrôle d'une vidéo de cours : images où Renardeau manque (clignotement).

python3 tool/lecon-video/controle.py [--reparer] [--prof] <mp4>…
--prof : la leçon est présentée par un professeur (autres couleurs) : on cherche ses traits foncés au lieu de l'orange de Renardeau.
HyperFrames filme la vidéo en 4 morceaux ; la première image d'un morceau est parfois prise avant que Renardeau y soit
dessiné. --reparer remplace ces images isolées par la suivante, puis contrôle de nouveau. Code de sortie 1 s'il en reste.
"""
import os
import subprocess
import sys
from pathlib import Path

import numpy as np

L, H = 64, 72
BUILD = Path(__file__).resolve().parents[2] / "build"


def absences(mp4):
    """Numéros des images où le côté droit n'a presque pas d'orange vif ni de bleu du pull."""
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale=1280:720,crop=480:600:800:60,scale={L}:{H}", "-f", "rawvideo",
                           "-pix_fmt", "rgb24", "-"], check=True, capture_output=True).stdout
    im = np.frombuffer(brut, np.uint8).reshape(-1, H, L, 3).astype(int)
    r, v, b = im[..., 0], im[..., 1], im[..., 2]
    if "--prof" in sys.argv:  # sans personnage, le fond est clair partout
        fonce = (im.max(3) < 110).mean((1, 2))
        return len(im), [int(i) for i in np.flatnonzero(fonce < 0.01)]
    pull = ((b > r + 40) & (b < 190) & (r < 90)).mean((1, 2))
    orange = ((r > 190) & (v < 150) & (b < 90)).mean((1, 2))
    return len(im), [int(i) for i in np.flatnonzero((pull < 0.02) | (orange < 0.02))]


def reparer(mp4, n, a):
    entrees, filtres, courant = ["-i", mp4], [], "0:v"
    for k, i in enumerate(a, 1):
        bonne = next((j for j in range(i + 1, min(i + 4, n)) if j not in a), None)
        if bonne is None:
            return False  # plusieurs images de suite : autre défaut, à refaire au rendu
        entrees += ["-i", mp4]
        filtres.append(f"[{courant}][{k}:v]freezeframes=first={i}:last={i}:replace={bonne}[v{k}]")
        courant = f"v{k}"
    sortie = mp4[:-4] + ".repare.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *entrees, "-filter_complex", ";".join(filtres), "-map", f"[{courant}]", "-map", "0:a",
                    "-c:a", "copy", "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    sortie], check=True)
    os.replace(sortie, mp4)
    return True


def video(f):
    """La vidéo du dossier build/ qui correspond au chemin donné ; refuse tout autre fichier."""
    demandee = Path(f).resolve()
    for v in BUILD.rglob("*.mp4"):
        if v.resolve() == demandee:
            return str(v)
    sys.exit("vidéo refusée : elle doit être un .mp4 du dossier build/")


if __name__ == "__main__":
    fichiers = [video(f) for f in sys.argv[1:] if not f.startswith("--")]
    mauvais = 0
    for f in fichiers:
        n, a = absences(f)
        if a and "--reparer" in sys.argv and reparer(f, n, a):
            print(f"{f} : images {a} remplacées")
            n, a = absences(f)
        mauvais += bool(a)
        print(f"{f} : {n} images, Renardeau absent de {len(a)}" + (f" : {a[:40]}" if a else ""))
    sys.exit(bool(mauvais))
