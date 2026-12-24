"""À lancer sur toute vidéo AVANT de la mettre en ligne : python3 tool/compresser-video.py <video.mp4> [...]
La règle : tool/COMPRESSION.md. Remplace le fichier par une copie plus légère (H.264, lue par tous les téléphones et navigateurs), même
image, même durée, même son. Un fichier déjà léger n'est pas touché : on peut relancer sans risque. Code 1 si une vidéo reste trop lourde.
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

DEBIT = 480_000  # bits par seconde, image et son : au-delà, la vidéo est à compresser


def fiche(f):
    """Durée et taille ; la vidéo passe par l'entrée standard, aucun nom de fichier ne va dans la commande."""
    with f.open('rb') as v:
        d = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', '-'], stdin=v)
    return float(d), f.stat().st_size


def compresser(f):
    # copie de travail au nom fixe : un nom de vidéo qui commence par « - » serait pris pour une option
    with tempfile.TemporaryDirectory() as dossier:
        d = Path(dossier)
        shutil.copyfile(f, d / 'video.mp4')
        duree, taille = fiche(d / 'video.mp4')
        if taille * 8 / duree <= DEBIT:
            return f'{f.name} : déjà légère ({taille / 1e6:.1f} Mo)', True
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', 'video.mp4', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-tune', 'animation', '-crf', '27',
                        '-c:a', 'copy', '-movflags', '+faststart', 'legere.mp4'], cwd=dossier, check=True)
        neuve, t = fiche(d / 'legere.mp4')
        if abs(neuve - duree) > .2 or t > taille * .95:
            return f"{f.name} : {taille / 1e6:.1f} Mo, impossible de l'alléger sans l'abîmer", False
        shutil.copyfile(d / 'legere.mp4', f)
        return f'{f.name} : {taille / 1e6:.1f} → {t / 1e6:.1f} Mo', True


if __name__ == '__main__':
    fichiers = [Path(x) for x in sys.argv[1:]]
    if not fichiers:
        sys.exit(__doc__)
    bilan = [compresser(f) for f in fichiers]
    print('\n'.join(x for x, _ in bilan))
    sys.exit(0 if all(ok for _, ok in bilan) else 1)
