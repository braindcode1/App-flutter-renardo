"""Brouillons des vidéos de cours (346 leçons) avec l'API Claude, sur le modèle validé de la leçon 34.

  python3 tool/lecon-video/storyboards.py brouillons [--simuler] [--seulement 12,13]   # un lot (Message Batches, −50 %)
  python3 tool/lecon-video/storyboards.py ecrire                                       # storyboard.json + images-a-creer.json
  python3 tool/lecon-video/storyboards.py lots                                         # les lots de 50 leçons par session

Pour chaque leçon, l'API rédige le texte que Simon dira (fidèle à l'explication de la leçon), découpe en scènes, choisit
les animations ancrées sur les mots et liste les images à faire créer par Lovable. Ce sont des BROUILLONS : chaque
session relit le texte (exactitude, âge) avant d'enregistrer la voix (voir agent.md, partie 1 ter).
La clé est lue dans RENARDEAU_API_KEY : jamais écrite, jamais affichée.
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "claude"))
import generer as g  # noqa: E402  mêmes outils de lot que les leçons et les réponses de l'I.A.

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
BRUTS = g.SORTIE / "storyboards-bruts.json"
MANIFESTE = ICI / "images-a-creer.json"
LOTS = ICI / "lots.json"
PAR_LOT = 50
MUSIQUE = {"anglais": "langues", "espagnol": "langues", "francais": "langues", "biologie": "nature", "terre": "nature",
           "geographie": "aventure", "histoire": "aventure", "monde": "aventure", "sport": "action", "art": "atelier",
           "techno": "atelier", "chimie": "atelier"}
GESTES = ["Applaudir", "Compter", "DeuxPouces", "Hourra", "Idee", "LeverLaMain", "LeverLesBras", "Lire", "MontrerEnBas",
          "MontrerEnHaut", "PouceLeve", "PresenterEcran", "Reflechir", "Rire", "Surpris", "TopLa", "Coeur", "Chut"]
TYPES = ["titre", "badge", "lieu", "duree", "compteur", "puces", "drapeau", "echarpe", "equation", "recap", "confettis"]
ICONES = ["vote", "fleche", "maison", "loi"]

N = {"type": ["string", "null"]}
F = {"type": ["number", "null"]}


def schema():
    au = {"type": "string"}
    carte = {"type": "object", "properties": {"image": au, "texte": au, "detail": au, "au": au},
             "required": ["image", "texte", "detail", "au"], "additionalProperties": False}
    puce = {"type": "object", "properties": {"texte": au, "au": au}, "required": ["texte", "au"], "additionalProperties": False}
    element = {"type": "object", "properties": {
        "type": {"type": "string", "enum": TYPES}, "au": au, "texte": N, "icone": {"anyOf": [{"type": "string", "enum": ICONES}, {"type": "null"}]},
        "x": F, "y": F, "couleur": N, "valeur": {"type": ["integer", "null"]}, "legende": N, "fin": N,
        "liste": {"type": ["array", "null"], "items": puce}, "gauche": N, "droite": N, "resultat": N,
        "cartes": {"type": ["array", "null"], "items": carte}},
        "required": ["type", "au", "texte", "icone", "x", "y", "couleur", "valeur", "legende", "fin", "liste", "gauche",
                     "droite", "resultat", "cartes"], "additionalProperties": False}
    geste = {"type": "object", "properties": {"au": au, "geste": {"type": "string", "enum": GESTES}},
             "required": ["au", "geste"], "additionalProperties": False}
    scene = {"type": "object", "properties": {
        "chapitre": au, "texte": au, "image": N, "image2": N, "image2_au": N,
        "gestes": {"type": "array", "items": geste}, "elements": {"type": "array", "items": element}},
        "required": ["chapitre", "texte", "image", "image2", "image2_au", "gestes", "elements"], "additionalProperties": False}
    image = {"type": "object", "properties": {"nom": au, "montre": au, "prompt": au},
             "required": ["nom", "montre", "prompt"], "additionalProperties": False}
    return {"type": "object", "properties": {"scenes": {"type": "array", "items": scene}, "images": {"type": "array", "items": image}},
            "required": ["scenes", "images"], "additionalProperties": False}


def exemple_34():
    sb = json.loads((ICI / "34/storyboard.json").read_text())
    mots = json.loads((ICI / "34/voix/mots.json").read_text())
    tags = ["[excited]", "[warmly]", "[curious]", "", "", "[excited]", "", "", "[excited]"]
    scenes = []
    for i, s in enumerate(sb["scenes"]):
        texte = " ".join(m[0] for m in mots[str(i + 1)])
        img = s.get("image")
        img = "cours" if img and img.startswith("assets/") else (img.replace("lecon-34-", "") if img else None)
        els = []
        for e in s.get("elements", []):
            e = dict(e)
            if e["type"] == "recap":
                e["cartes"] = [dict(c, image=c["image"].replace("lecon-34-", "")) for c in e["cartes"]]
            if e["type"] == "puces":
                e["liste"] = [{"texte": a, "au": b} for a, b in e["liste"]]
            els.append(e)
        scenes.append({"chapitre": s["chapitre"], "texte": (tags[i] + " " + texte).strip(), "image": img,
                       "image2": s["image2"]["nom"].replace("lecon-34-", "") if s.get("image2") else None,
                       "image2_au": s["image2"]["au"] if s.get("image2") else None,
                       "gestes": s.get("gestes", []), "elements": els})
    images = [{"nom": "vote", "montre": "des animaux votent dans une urne", "prompt": "Inside a warm timber village hall, a rabbit, hedgehog, badger and small squirrel form a calm orderly queue; the rabbit slides a plain cream envelope into a clear transparent ballot box. A voting booth with a closed curtain to the side."},
              {"nom": "elysee", "montre": "la cour du palais de l'Élysée", "prompt": "Recognizable courtyard of honor of the Elysee Palace in Paris, pale stone classical facade, entrance steps, wrought iron gates, light gravel courtyard, one French tricolor flag, soft morning light, nobody on the steps."}]
    return json.dumps({"scenes": scenes, "images": images + [{"nom": "…", "montre": "…", "prompt": "…"}]}, ensure_ascii=False)


def systeme():
    return (
        "Tu prépares la vidéo de cours d'une leçon de l'application française « Renardeau » (enfants de 6 à 11 ans). "
        "Dans la vidéo, Renardeau (un renardeau 3D, à droite de l'écran) explique la leçon comme un maître d'école, avec la "
        "voix de Simon (ElevenLabs, eleven_v4). À gauche, une grande carte montre une illustration par idée, avec du motion "
        "design (badges, compteurs, puces…) qui apparaît au moment où Simon prononce le mot. Sous la carte, les sous-titres.\n\n"
        "TEXTE (champ « texte » de chaque scène) :\n"
        "- 6 à 9 scènes, 130 à 190 mots en tout (60 à 80 secondes). Une à trois phrases courtes par scène, une idée par scène.\n"
        "- Fidèle à l'explication de la leçon : aucune information nouvelle, nombres, dates et noms EXACTS. Si l'explication "
        "contient une approximation pour l'âge, garde-la. Tutoiement, phrases simples, ton chaleureux et enjoué.\n"
        "- Scène 1 : « Bonjour ! » puis annonce du sujet, finit par une invitation (« C'est parti ! »). Dernière scène : on "
        "récapitule les 2 à 4 idées clés, puis « Bravo ! » et « À toi de jouer ! ».\n"
        "- Une balise d'émotion eleven_v4 au plus au début d'une scène : [excited], [warmly], [curious], [cheerfully], [softly]. "
        "Rien d'autre entre crochets. Pas de Markdown, pas d'émoji. Écris les nombres en chiffres s'ils doivent s'afficher.\n"
        "- Leçons de langue (anglais, espagnol) : explique en français et donne les mots étrangers tels quels.\n\n"
        "IMAGES (champ « images ») : 3 à 6 nouvelles illustrations, une par idée importante ; « nom » court en minuscules et "
        "tirets (ex. « mairie », « cycle-eau ») ; « montre » en français (pour la relecture) ; « prompt » en anglais, scène "
        "seulement (le style est ajouté ensuite : illustration 3D façon film d'animation, douce et lumineuse, carré). "
        "Règles absolues des images : aucun texte, lettre, chiffre ni logo ; aucun humain ni personne réelle ; aucun renard "
        "ni animal qui ressemble à un renard (pas d'écureuil roux) ; des animaux de la forêt (lapin, hérisson, blaireau, "
        "écureuil gris, chouette, ours, castor…) font les actions ; lieux réels reconnaissables sans inscription ; œuvres "
        "d'art : évoquer le style, sans copier une œuvre précise ; drapeaux seulement s'ils sont nécessaires (bandes exactes).\n"
        "Chaque scène a « image » : « cours » (l'illustration déjà faite de la leçon, à utiliser pour la scène 1 et quand aucune "
        "autre ne convient), le nom d'une image de ta liste, ou null pour la scène de récapitulation (elle montre l'élément "
        "« recap »). « image2 » + « image2_au » : une seconde image qui apparaît en fondu sur ce mot (rarement).\n\n"
        "ANIMATIONS (champs « elements » et « gestes ») : « au » = un mot du texte DE LA SCÈNE, recopié tel qu'il est écrit "
        "(préfixe accepté, « mot@2 » pour sa deuxième occurrence). 1 à 4 éléments par scène, lisibles par un enfant (2 à 4 mots).\n"
        "Types : titre (texte ; scène 1 seulement), badge (texte, icone parmi vote/fleche/maison/loi ou null, x, y, couleur), "
        "lieu (texte, x, y), duree (texte court « 6 ans », x, y), compteur (valeur entière, legende, x 0.5, y 0.42, fin = mot où "
        "il disparaît ou null), puces (liste de 2 à 4 {texte, au}, y 0.78), drapeau (drapeau français qui flotte), echarpe "
        "(écharpe tricolore en travers), equation (gauche + droite = resultat, y 0.62), recap (cartes : 2 à 4 {image = nom d'une "
        "de tes images ou « cours », texte, detail, au}), confettis (sur « Bravo »). x et y : position sur la carte entre 0 et 1 "
        "(haut : y 0.06 à 0.3, bas : y 0.75 à 0.8 ; x 0.05 à 0.8) ; deux éléments visibles en même temps ne se chevauchent pas. "
        "Couleurs : #E8731A orange, #2F9E6E vert, #7A4FC9 violet, #2B6CD4 bleu, #E0393E rouge. Les champs inutiles d'un type "
        "valent null.\n"
        f"Gestes de Renardeau (0 à 2 par scène) : {', '.join(GESTES)} ; Hourra ou DeuxPouces à la fin.\n\n"
        "EXEMPLE VALIDÉ (leçon 34 « Qui décide dans mon pays ? »), à imiter pour le rythme et la densité :\n" + exemple_34()
    )


def lecons():
    d = json.loads(g.IA_ENFANTS.read_text())
    mat = {c["n"]: c["matiere"] for c in d["chapitres"]}
    titres = {m["id"]: m["titre"] for m in d["matieres"]}
    couleurs = {m["id"]: m["couleur"] for m in d["matieres"]}
    for a in d["activites"]:
        m = mat[a["chap"]]
        yield a, m, titres[m], couleurs[m]


def demande(a, titre_matiere):
    expl = re.sub(r"</?b>", "", a["explication"])
    return (f"Leçon {a['num']} « {a['titre']} » — matière : {titre_matiere}, {a['age']}.\n"
            f"Ce qu'on apprend : {a['apprendre']}\nExplication (source unique des faits) : {expl}\n"
            f"Le savais-tu ? {a['savais']}\nPour retenir : {a['conseil']}\nIllustration de la leçon déjà faite (« cours ») : "
            f"{a['image']}")


def cmd_brouillons(args):
    faits = json.loads(BRUTS.read_text()) if BRUTS.exists() else {}
    sysm = [{"type": "text", "text": systeme(), "cache_control": {"type": "ephemeral", "ttl": "1h"}}]
    requetes = []
    for a, m, tm, _ in lecons():
        if a["num"] == 34 or str(a["num"]) in faits or (args.seulement and str(a["num"]) not in args.seulement):
            continue
        requetes.append(g.Request(custom_id=f"sb-{a['num']}", params=g.MessageCreateParamsNonStreaming(
            model=args.modele, max_tokens=12000, system=sysm, messages=[{"role": "user", "content": demande(a, tm)}],
            output_config={"effort": args.effort, "format": {"type": "json_schema", "schema": schema()}})))
    if args.simuler:
        return g.simuler("storyboards", requetes, args, sortie_par_demande=2600, ttl="1h")
    if not requetes:
        return print("rien à générer")
    c, e = g.client(args), g.etat()
    id_lot = g.lancer_lot(c, e, "storyboards" + ("-" + "-".join(args.seulement) if args.seulement else ""), requetes)
    g.attendre_lot(c, id_lot)
    for r in c.messages.batches.results(id_lot):
        if r.result.type != "succeeded":
            print(r.custom_id, r.result.type)
            continue
        g.compter(e, "storyboards", r.result.message.usage, True)
        try:
            faits[r.custom_id[3:]] = json.loads(g.texte(r.result.message))
        except Exception as x:  # noqa: BLE001
            print(r.custom_id, x)
    g.SORTIE.mkdir(exist_ok=True)
    BRUTS.write_text(json.dumps(dict(sorted(faits.items(), key=lambda kv: int(kv[0]))), ensure_ascii=False, indent=1) + "\n")
    g.recupere(e, id_lot)
    print(f"{len(faits)} brouillons dans {BRUTS.relative_to(RACINE)}")


def sans(m):
    import unicodedata
    m = unicodedata.normalize("NFD", m.lower())
    return re.sub(r"[^a-z0-9']", "", "".join(ch for ch in m if unicodedata.category(ch) != "Mn"))


def ancre_ok(texte, au):
    if au is None:
        return True
    mot, _, rang = au.partition("@")
    n = int(rang or 1)
    mots = [sans(w) for w in re.sub(r"\[[a-z ]+\]", "", texte).split()]
    return sum(1 for w in mots if w.startswith(sans(mot))) >= n and sans(mot) != ""


def cmd_ecrire(args):
    bruts = json.loads(BRUTS.read_text())
    manifeste, lots, problemes = [], {}, []
    for rang, (a, m, tm, couleur) in enumerate(lecons()):
        num = a["num"]
        lot = rang // PAR_LOT + 1
        lots.setdefault(lot, []).append(num)
        if num == 34 or str(num) not in bruts:
            continue
        b = bruts[str(num)]
        noms = {i["nom"] for i in b["images"]}
        nom = lambda x: None if x is None else (a["image"] if x == "cours" else f"lecon-{num}-{x}")  # noqa: E731
        scenes = []
        for k, s in enumerate(b["scenes"], 1):
            for x in (s["image"], s["image2"]):
                if x not in (None, "cours") and x not in noms:
                    problemes.append(f"{num} scène {k} : image inconnue « {x} »")
            els = []
            for e in s["elements"]:
                e = {kk: v for kk, v in e.items() if v is not None}
                bons = [e.get("au"), e.get("fin")] + [p["au"] for p in e.get("liste", [])] + [c["au"] for c in e.get("cartes", [])]
                if not all(ancre_ok(s["texte"], x) for x in bons):
                    problemes.append(f"{num} scène {k} : ancre absente dans {e['type']} {bons}")
                    continue
                if "liste" in e:
                    e["liste"] = [[p["texte"], p["au"]] for p in e["liste"]]
                if "cartes" in e:
                    e["cartes"] = [dict(c, image=nom(c["image"])) for c in e["cartes"]]
                els.append(e)
            gestes = [x for x in s["gestes"] if ancre_ok(s["texte"], x["au"])]
            sc = {"clip": f"scene-{k}", "chapitre": s["chapitre"], "texte": s["texte"], "image": nom(s["image"]),
                  "presenter": "PresenterADroite", "gestes": gestes, "elements": els}
            if k == 1:
                sc["entree"] = "coucou"
            if s["image2"] and ancre_ok(s["texte"], s["image2_au"]):
                sc["image2"] = {"nom": nom(s["image2"]), "au": s["image2_au"]}
            scenes.append(sc)
        sb = {"num": num, "titre": a["titre"], "matiere": tm, "couleur": couleur,
              "musique": f"assets/musique/{MUSIQUE.get(m, 'reflexion')}.mp3", "voix": "Simon (ElevenLabs, eleven_v4)",
              "statut": "brouillon", "scenes": scenes}
        dossier = ICI / str(num)
        dossier.mkdir(exist_ok=True)
        if (dossier / "storyboard.json").exists() and not args.forcer:
            ancien = json.loads((dossier / "storyboard.json").read_text())
            if ancien.get("statut") != "brouillon":
                continue  # déjà relu par une session : on n'écrase pas
        (dossier / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1) + "\n")
        for i in b["images"]:
            manifeste.append({"lot": lot, "num": num, "nom": f"lecon-{num}-{i['nom']}", "montre": i["montre"], "prompt": i["prompt"]})
    MANIFESTE.write_text(json.dumps(manifeste, ensure_ascii=False, indent=1) + "\n")
    LOTS.write_text(json.dumps({str(k): v for k, v in lots.items()}) + "\n")
    print(f"{len(bruts)} storyboards, {len(manifeste)} images à créer, {len(lots)} lots ; {len(problemes)} ajustements :")
    print("\n".join(problemes[:60]))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("commande", choices=["brouillons", "ecrire"])
    p.add_argument("--modele", default="claude-opus-5-5")
    p.add_argument("--effort", default="medium")
    p.add_argument("--espace")
    p.add_argument("--seulement", type=lambda s: s.split(","))
    p.add_argument("--simuler", action="store_true")
    p.add_argument("--forcer", action="store_true")
    a = p.parse_args()
    {"brouillons": cmd_brouillons, "ecrire": cmd_ecrire}[a.commande](a)
