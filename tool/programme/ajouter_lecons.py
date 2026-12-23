"""Range des leçons du plan (docs/programme/plan.json) dans l'application, après les avoir contrôlées.

  python3 tool/programme/ajouter_lecons.py lecons.txt            # contrôle seulement
  python3 tool/programme/ajouter_lecons.py lecons.txt --ecrire   # écrit ia-enfants.json et reponses-ia.json

Le numéro, le titre, la classe et le chapitre viennent du plan. Dans le fichier texte, une leçon commence par
« # numéro | pose | durée | type » (type : vraifaux par défaut), puis une ligne par champ :
  b: bulle   v: voix   a: apprendre   x: explication   s: le savais-tu   e: étape (une ligne par étape)
  m: phrase magique   c: conseil à l'adulte   + phrase vraie   - phrase fausse   l: mot étranger = traduction
  r: réponse de l'I.A., jusqu'à la leçon suivante
Un chapitre commence par « @ numéro | titre | pose | accroche ».
"""
import collections
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
DONNEES = RACINE / "assets/data/ia-enfants.json"
REPONSES = RACINE / "assets/data/reponses-ia.json"
AGES = {"CP": 6, "CE1": 7, "CE2": 8, "CM1": 9, "CM2": 10, "6e": 11}
CLES = {"b": "bulle", "v": "voix", "a": "apprendre", "x": "explication", "s": "savais", "m": "magique", "c": "conseil"}
BORNES = {"bulle": (30, 110), "voix": (50, 200), "apprendre": (35, 160), "explication": (480, 900), "savais": (40, 230), "magique": (50, 200), "conseil": (50, 230)}


def lire(chemin):
    plan = {l["num"]: l for l in json.loads((RACINE / "docs/programme/plan.json").read_text())["lecons"]}
    lecons, chapitres, a, reponse = [], [], None, None
    for ligne in Path(chemin).read_text().splitlines():
        if m := re.match(r"@ (\d+) \| (.+) \| (.+) \| (.+)", ligne):
            chapitres.append({"n": int(m[1]), "titre": m[2], "pose": m[3], "accroche": m[4]})
            reponse = None
        elif m := re.match(r"# (\d+) \| (\S+) \| (\d+)(?: \| (\w+))?$", ligne):
            p = plan[int(m[1])]
            a = {"chap": p["chapitre"], "titre": p["titre"], "pose": m[2], "age": f"dès {AGES[p['classe']]} ans", "duree": f"{m[3]} min",
                 "etapes": [], "items": [], "reponses": [], "type": m[4] or "vraifaux", "num": p["num"], "anglais": [], "_plan": p, "_r": []}
            reponse = None
            lecons.append(a)
        elif reponse is not None:
            reponse.append(ligne)
        elif not ligne.strip():
            continue
        elif ligne.startswith("r: "):
            reponse = a["_r"]
            reponse.append(ligne[3:])
        elif ligne[:2] in ("+ ", "- "):
            a["items"].append(ligne[2:])
            a["reponses"].append(ligne[0] == "+")
        elif ligne.startswith("e: "):
            a["etapes"].append(ligne[3:])
        elif ligne.startswith("l: "):
            a["anglais"].append([x.strip() for x in ligne[3:].split(" = ", 1)])
        elif ligne[:1] in CLES and ligne[1:3] == ": ":
            a[CLES[ligne[0]]] = ligne[3:]
        else:
            sys.exit(f"ligne inconnue : {ligne}")
    return lecons, chapitres


def controler(lecons, d):
    soucis = []
    autres = [a for a in d["activites"] if a["num"] not in {l["num"] for l in lecons}]
    vus = collections.defaultdict(set)
    for a in autres:
        for t in [a["titre"], a["bulle"], a["savais"], a["magique"], *a.get("items", [])]:
            vus[re.sub(r"\W+", " ", t.lower()).strip()].add(a["num"])
    for a in lecons:
        n = a["num"]
        for cle, (mini, maxi) in BORNES.items():
            t = re.sub(r"<[^>]+>", "", a.get(cle, ""))
            if not mini <= len(t) <= maxi:
                soucis.append(f"{n} {cle} : {len(t)} caractères")
        dit = len(a.get("bulle", "")) + len(a.get("voix", "")) + 1
        if not 120 <= dit <= 260:
            soucis.append(f"{n} texte lu : {dit} caractères")
        if a["type"] == "vraifaux":
            if len(a["items"]) != 5 or not 1 <= a["reponses"].count(False) <= 4:
                soucis.append(f"{n} : {len(a['items'])} questions, {a['reponses'].count(False)} fausses")
        if len(a["etapes"]) != 3:
            soucis.append(f"{n} : {len(a['etapes'])} étapes")
        r = "\n".join(a["_r"]).strip()
        if not 350 <= len(r) <= 1300:
            soucis.append(f"{n} réponse de l'I.A. : {len(r)} caractères")
        if a["explication"].count("<b>") < 3 or a["explication"].count("<b>") != a["explication"].count("</b>"):
            soucis.append(f"{n} : mots en gras")
        if not (RACINE / f"assets/renardeau/renardeau-{a['pose']}.webp").exists():
            soucis.append(f"{n} : pose {a['pose']} inconnue")
        for t in [a["titre"], a["bulle"], a["savais"], a["magique"], *a["items"]]:
            cle = re.sub(r"\W+", " ", t.lower()).strip()
            if vus[cle] - {n}:
                soucis.append(f"{n} doublon avec {sorted(vus[cle])} : {t}")
            vus[cle].add(n)
    return soucis


def ranger(lecons, chapitres, d, ia):
    matieres = {m["id"]: m for m in d["matieres"]}
    for a in lecons:
        p = a.pop("_plan")
        ia[str(a["num"])] = "\n".join(a.pop("_r")).strip()
        if not a["anglais"]:
            del a["anglais"]
        if a["type"] != "vraifaux":
            del a["reponses"]
        if not a["items"]:
            del a["items"]
        image = f"assets/images/{p['matiere']}/cours-{a['num']}.webp"
        if (RACINE / image).exists():
            a["image"] = image
        c = next((c for c in chapitres if c["n"] == a["chap"]), None)
        if c:
            m = matieres[p["matiere"]]
            c.update(couleur=m["couleur"], clair=m["clair"], classe=p["classe"], matiere=p["matiere"])
    nums = {a["num"] for a in lecons}
    d["activites"] = sorted([a for a in d["activites"] if a["num"] not in nums] + lecons, key=lambda a: a["num"])
    neufs = {c["n"] for c in chapitres}
    ordre = ["n", "titre", "couleur", "clair", "pose", "accroche", "contenu", "classe", "matiere"]
    for c in chapitres:
        c["contenu"] = [a["titre"] for a in d["activites"] if a["chap"] == c["n"]]
    d["chapitres"] = sorted([c for c in d["chapitres"] if c["n"] not in neufs] + [{k: c[k] for k in ordre} for c in chapitres], key=lambda c: c["n"])
    connus = {c["n"] for c in d["chapitres"]}
    for a in lecons:
        assert a["chap"] in connus, f"{a['num']} : chapitre {a['chap']} absent"
    return dict(sorted(ia.items(), key=lambda e: int(e[0])))


def main():
    lecons, chapitres = lire(sys.argv[1])
    d, ia = json.loads(DONNEES.read_text()), json.loads(REPONSES.read_text())
    soucis = controler(lecons, d)
    print(f"{len(lecons)} leçons, {len(chapitres)} chapitres, {sum(len(a['bulle']) + len(a['voix']) + 1 for a in lecons)} caractères à dire")
    print("\n".join(soucis) or "aucun souci")
    if "--ecrire" in sys.argv:
        if soucis:
            sys.exit("rien n'est écrit : corrige d'abord")
        for chemin, contenu in ((REPONSES, ranger(lecons, chapitres, d, ia)), (DONNEES, d)):
            fin = "\n" if chemin.read_text().endswith("\n") else ""
            chemin.write_text(json.dumps(contenu, ensure_ascii=False, indent=1) + fin)


if __name__ == "__main__":
    main()
