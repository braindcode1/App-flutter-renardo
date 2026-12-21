"""Banque d'images Lovable des vidéos de cours.

  python3 tool/lecon-video/images.py lot 3            # liste à envoyer à Lovable pour le lot 3 (texte prêt à coller)
  python3 tool/lecon-video/images.py placer <fichier.png> [...]
        # range chaque image téléchargée (nom lecon-NN-xxx.png) en WebP 1600 px dans build/lecon-video/NN/images/
  python3 tool/lecon-video/images.py manquantes 3     # images du lot 3 pas encore rangées

Projet Lovable des images : 0fe03c24-ec78-4ef4-b456-fa1986d23324, fichiers media/images/<nom>.png.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
MANIFESTE = ICI / "images-a-creer.json"

STYLE = ("Style : image de film d'animation 3D pour enfants, lumière douce et chaude, couleurs vives, format 16:9 paysage "
         "(1600 × 900 ou plus). Règles absolues : aucun texte, aucune lettre, aucun chiffre écrit ; aucun humain ; jamais de "
         "renard ni d'écureuil roux (la mascotte est ailleurs) ; les personnages sont des animaux de la forêt.")


def manifeste(lot=None):
    m = json.loads(MANIFESTE.read_text())
    return [x for x in m if lot is None or x["lot"] == int(lot)]


def rangee(nom):
    num = re.match(r"lecon-(\d+)-", nom).group(1)
    return any((RACINE / "build/lecon-video" / num / "images" / f"{nom}{e}").exists() for e in (".webp", ".png", ".jpg"))


def cmd_lot(lot):
    items = manifeste(lot)
    print(f"Lot {lot} : {len(items)} images. Enregistre chacune sous media/images/<nom>.png, dans la collection « Leçons lot {lot} ».")
    print(STYLE + "\n")
    for x in items:
        print(f"- {x['nom']} : {x['prompt']}")


def cmd_placer(fichiers):
    for f in map(Path, fichiers):
        nom = f.stem
        m = re.match(r"lecon-(\d+)-", nom)
        if not m:
            print(f"ignoré (nom inattendu) : {f.name}")
            continue
        dossier = RACINE / "build/lecon-video" / m.group(1) / "images"
        dossier.mkdir(parents=True, exist_ok=True)
        im = Image.open(f).convert("RGB")
        if im.width > 1600:
            im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        im.save(dossier / f"{nom}.webp", "WEBP", quality=82, method=6)
        print(f"{nom} → {dossier.relative_to(RACINE)}")


def cmd_manquantes(lot):
    reste = [x["nom"] for x in manifeste(lot) if not rangee(x["nom"])]
    print(f"{len(reste)} manquantes" + ("".join("\n  " + n for n in reste)))


if __name__ == "__main__":
    c = sys.argv[1]
    {"lot": lambda: cmd_lot(sys.argv[2]), "placer": lambda: cmd_placer(sys.argv[2:]),
     "manquantes": lambda: cmd_manquantes(sys.argv[2])}[c]()
