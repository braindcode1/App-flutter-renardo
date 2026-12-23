"""Range dans l'application les leçons relues de tool/programme/lecons/ (sauf « Mon corps et les autres »).

  python3 tool/programme/ranger.py

Complète assets/data/ia-enfants.json et assets/data/reponses-ia.json. Une leçon déjà rangée est remplacée :
on peut relancer le script. L'illustration est reliée seulement si son fichier existe, et son dossier est
ajouté à pubspec.yaml. Contrôler d'abord avec verifier.py.
"""
import json
import pathlib

R = pathlib.Path(__file__).resolve().parents[2]
DONNEES, REPONSES, PUBSPEC = R / "assets/data/ia-enfants.json", R / "assets/data/reponses-ia.json", R / "pubspec.yaml"
EN_ATTENTE = {"evar"}  # à relire par un professionnel avant d'entrer dans l'application


def ecrire(chemin, contenu):
    chemin.write_text(json.dumps(contenu, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def main():
    d, ia = json.loads(DONNEES.read_text(encoding="utf-8")), json.loads(REPONSES.read_text(encoding="utf-8"))
    lecons, chapitres = {a["num"]: a for a in d["activites"]}, {c["n"]: c for c in d["chapitres"]}
    for f in sorted((R / "tool/programme/lecons").glob("*.json")):
        if f.stem in EN_ATTENTE:
            continue
        n = json.loads(f.read_text(encoding="utf-8"))
        lecons |= {a["num"]: a for a in n["lecons"]}
        chapitres |= {c["n"]: c for c in n["chapitres"]}
        ia |= n["reponses"]
    pubspec, reliees = PUBSPEC.read_text(encoding="utf-8"), 0
    for a in lecons.values():
        if a["num"] < 407:
            continue
        a.pop("image", None)
        image = f"assets/images/{chapitres[a['chap']]['matiere']}/cours-{a['num']}.webp"
        if (R / image).exists():
            a["image"] = image
            reliees += 1
            dossier = f"    - {image.rsplit('/', 1)[0]}/\n"
            if dossier not in pubspec:
                pubspec = pubspec.replace("    - assets/images/techno/\n", "    - assets/images/techno/\n" + dossier)
    d["activites"] = [lecons[n] for n in sorted(lecons)]
    d["chapitres"] = [chapitres[n] for n in sorted(chapitres)]
    ecrire(DONNEES, d)
    ecrire(REPONSES, {k: ia[k] for k in sorted(ia, key=int)})
    PUBSPEC.write_text(pubspec, encoding="utf-8")
    print(len(d["activites"]), "leçons,", len(d["chapitres"]), "chapitres,", reliees, "illustrations du programme reliées")


if __name__ == "__main__":
    main()
