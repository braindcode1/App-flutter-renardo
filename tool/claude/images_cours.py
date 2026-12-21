"""Ajoute les illustrations des leçons 297 à 406 (images Lovable).

Usage : python3 tool/claude/images_cours.py DOSSIER_PNG

DOSSIER_PNG contient les fichiers téléchargés depuis Lovable, nommés
<matiere>-cours-N.png (1024 × 1024). Chacun devient
assets/images/<matiere>/cours-N.webp (1024 × 640, recadrage central 16:10,
comme les autres leçons). Le script remplit le champ « image » des leçons
dont le fichier existe et ajoute les dossiers à pubspec.yaml.
Il ne touche pas à une image déjà présente.
"""
import json
import pathlib
import re
import sys

from PIL import Image

R = pathlib.Path(__file__).resolve().parents[2]
source = pathlib.Path(sys.argv[1])
donnees = R / "assets/data/ia-enfants.json"
d = json.loads(donnees.read_text(encoding="utf-8"))
matiere = {c["n"]: c["matiere"] for c in json.loads((R / "tool/claude/plan-cours.json").read_text(encoding="utf-8"))["chapitres"]}

convertis = 0
for png in sorted(source.glob("*-cours-*.png")):
    m = re.fullmatch(r"([a-z]+)-cours-(\d+)\.png", png.name)
    if not m:
        continue
    mat, n = m.group(1), int(m.group(2))
    sortie = R / f"assets/images/{mat}/cours-{n}.webp"
    if sortie.exists():
        continue
    sortie.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(png).convert("RGB")
    l, h = im.size
    hc = round(l * 10 / 16)
    im = im.crop((0, (h - hc) // 2, l, (h - hc) // 2 + hc)).resize((1024, 640), Image.LANCZOS)
    im.save(sortie, "WEBP", quality=80, method=6)
    convertis += 1

relies = 0
dossiers = set()
for a in d["activites"]:
    if a.get("image") or a["num"] < 297:
        continue
    mat = matiere.get(a["chap"])
    f = f"assets/images/{mat}/cours-{a['num']}.webp"
    if mat and (R / f).exists():
        a["image"] = f
        dossiers.add(mat)
        relies += 1
donnees.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

pub = R / "pubspec.yaml"
p = pub.read_text(encoding="utf-8")
for mat in sorted(dossiers):
    ligne = f"    - assets/images/{mat}/\n"
    if ligne not in p:
        p = p.replace("    - assets/images/techno/\n", "    - assets/images/techno/\n" + ligne)
pub.write_text(p, encoding="utf-8")
print(convertis, "images converties,", relies, "leçons illustrées")
