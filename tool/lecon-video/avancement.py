"""Met à jour le tableau d'avancement d'une tranche : python3 tool/lecon-video/avancement.py 201 300

Le texte placé avant le tableau dans avancement-<DEBUT>-<FIN>.md est gardé tel quel (notes, où reprendre, problèmes).
Une leçon « faite » le reste d'une session à l'autre, même si build/ a été effacé.
"""
import json
import re
import sys
from pathlib import Path

debut, fin = int(sys.argv[1]), int(sys.argv[2])
ICI = Path(__file__).resolve().parent
B = ICI.parent.parent / "build/lecon-video"
p = ICI / f"avancement-{debut}-{fin}.md"
ancien = p.read_text() if p.exists() else f"# Vidéos de cours, leçons {debut} à {fin}\n\n"
deja = {int(m[1]): m[0] for m in re.finditer(r"^\| (\d+) \| (?:faite|déjà faite) .*$", ancien, re.M)}
t = ancien.split("| Leçon |")[0] + "| Leçon | Statut | Durée | Caractères de voix |\n|---|---|---|---|\n"
for i in range(debut, fin + 1):
    b, src = B / str(i), json.loads((ICI / str(i) / "storyboard.json").read_text())
    voix = (ICI / str(i) / "voix/mots.json").exists()
    if i in deja and not (b / "pret").exists():
        t += deja[i] + "\n"
        continue
    s = ("faite" if (b / "rendu-ok").exists() else "problème de rendu" if (b / "rendu-echec").exists()
         else "rendu à venir" if (b / "pret").exists() else "voix faites, en attente d'images" if voix
         else "relue, en attente de voix" if src.get("statut") == "relu" else "à relire")
    tl = b / "timeline.json"
    d = f"{json.loads(tl.read_text())['total']:.0f} s" if tl.exists() else ""
    c = sum(len(x.get("texte") or "") for x in src["scenes"]) if voix else ""
    t += f"| {i} | {s} | {d} | {c} |\n"
p.write_text(t)
print(p.name, t.count("| faite |"), "faites")
