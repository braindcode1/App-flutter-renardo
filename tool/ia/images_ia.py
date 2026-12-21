"""Relie les illustrations des leçons 1 à 41 (parcours IA) quand elles existent.

Les images viennent de Lovable (media/images/ia-cours-N.png, scènes dans tool/ia/prompts-images.json),
converties en assets/images/ia/cours-N.webp (1024 × 640, recadrage central 16:10).
Ce script ajoute le champ « image » aux leçons dont le fichier existe, et le dossier à pubspec.yaml.
"""
import json
import pathlib

R = pathlib.Path(__file__).resolve().parents[2]
donnees = R / "assets/data/ia-enfants.json"
d = json.loads(donnees.read_text(encoding="utf-8"))
n = 0
for a in d["activites"]:
    f = R / f"assets/images/ia/cours-{a['num']}.webp"
    if a["num"] <= 41 and f.exists():
        a["image"] = f"assets/images/ia/cours-{a['num']}.webp"
        n += 1
donnees.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
pub = R / "pubspec.yaml"
p = pub.read_text(encoding="utf-8")
if n and "    - assets/images/ia/\n" not in p:
    pub.write_text(p.replace("    - assets/images/maths/\n", "    - assets/images/maths/\n    - assets/images/ia/\n"), encoding="utf-8")
print(n, "leçons illustrées")
