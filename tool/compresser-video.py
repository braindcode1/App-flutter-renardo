"""À lancer sur toute vidéo AVANT de la mettre en ligne : python3 tool/compresser-video.py <video.mp4> [...]
La règle : tool/COMPRESSION.md. Remplace le fichier par une copie plus légère (H.264, lue par tous les téléphones et navigateurs), même
image, même durée, même son. Un fichier déjà léger n'est pas touché : on peut relancer sans risque. Code 1 si une vidéo reste trop lourde.
"""
import json
import subprocess
import sys
from pathlib import Path

DEBIT = 480_000  # bits par seconde, image et son : au-delà, la vidéo est à compresser


def fiche(f):
    d = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', f]))['format']
    return float(d['duration']), int(d['size'])


def compresser(f):
    duree, taille = fiche(f)
    if taille * 8 / duree <= DEBIT:
        return f'{f.name} : déjà légère ({taille / 1e6:.1f} Mo)', True
    neuve = f.with_name(f.stem + '.legere.mp4')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f, '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-tune', 'animation', '-crf', '27',
                    '-c:a', 'copy', '-movflags', '+faststart', neuve], check=True)
    d, t = fiche(neuve)
    if abs(d - duree) > .2 or t > taille * .95:
        neuve.unlink()
        return f"{f.name} : {taille / 1e6:.1f} Mo, impossible de l'alléger sans l'abîmer", False
    neuve.replace(f)
    return f'{f.name} : {taille / 1e6:.1f} → {t / 1e6:.1f} Mo', True


if __name__ == '__main__':
    fichiers = [Path(x) for x in sys.argv[1:]]
    if not fichiers:
        sys.exit(__doc__)
    bilan = [compresser(f) for f in fichiers]
    print('\n'.join(x for x, _ in bilan))
    sys.exit(0 if all(ok for _, ok in bilan) else 1)
