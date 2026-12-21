"""Génère avec l'API Claude les nouveaux cours (plan-cours.json) et les 50 jeux 3D (jeux-a-creer.json).

Coût réduit : Message Batches (-50 %), consignes communes mises en cache, sorties JSON structurées.
La clé n'est JAMAIS écrite dans le dépôt : elle est lue dans ANTHROPIC_API_KEY. Une clé « utilisateur » qui n'est
liée à aucun espace de travail demande en plus --espace wrkspc_… (ou ANTHROPIC_WORKSPACE_ID).

  python3 tool/claude/generer.py cours            # 24 chapitres (120 leçons) en un lot, attend la fin
  python3 tool/claude/generer.py integrer-cours   # ajoute les leçons à assets/data/ia-enfants.json
  python3 tool/claude/generer.py jeux             # 50 jeux en un lot, puis tester.js sur chacun
  python3 tool/claude/generer.py corriger         # renvoie les jeux en échec avec leurs erreurs (2 tours max)
  python3 tool/claude/generer.py integrer-jeux   # inscrit les jeux réussis dans index.js et catalogue.dart
  python3 tool/claude/generer.py bilan            # état, jetons et coût estimé
Options : --modele claude-opus-5-5 (défaut) | claude-sonnet-5-5, --effort high, --seulement id1,id2
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import anthropic
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
JEUX_SRC = RACINE / "jeux-src"
SORTIE = ICI / "sortie"
ETAT = SORTIE / "etat.json"
PRIX = {"claude-opus-5-5": (4.0, 20.0), "claude-sonnet-5-5": (2.0, 10.0)}  # $ / million de jetons (entrée, sortie)


def etat():
    return json.loads(ETAT.read_text()) if ETAT.exists() else {"lots": {}, "jetons": {}, "jeux": {}}


def sauver(e):
    SORTIE.mkdir(exist_ok=True)
    ETAT.write_text(json.dumps(e, ensure_ascii=False, indent=1))


def compter(e, cle, usage, lot):
    j = e["jetons"].setdefault(cle, {"entree": 0, "cache_lu": 0, "cache_ecrit": 0, "sortie": 0, "lot": 0, "direct": 0})
    j["entree"] += usage.input_tokens
    j["cache_lu"] += usage.cache_read_input_tokens or 0
    j["cache_ecrit"] += usage.cache_creation_input_tokens or 0
    j["sortie"] += usage.output_tokens
    j["lot" if lot else "direct"] += 1


def client(args):
    if not os.environ.get("ANTHROPIC_API_KEY"):
        sys.exit("ANTHROPIC_API_KEY manquante (ne jamais la mettre dans le dépôt).")
    espace = args.espace or os.environ.get("ANTHROPIC_WORKSPACE_ID")
    return anthropic.Anthropic(default_headers={"anthropic-workspace-id": espace} if espace else None, max_retries=4)


def texte(msg):
    if msg.stop_reason == "refusal":
        raise RuntimeError(f"refus : {getattr(msg.stop_details, 'category', None)}")
    return "".join(b.text for b in msg.content if b.type == "text")


def lancer_lot(c, e, nom, requetes):
    lot = c.messages.batches.create(requests=requetes)
    e["lots"][nom] = lot.id
    sauver(e)
    print(f"lot {nom} : {lot.id} ({len(requetes)} demandes)")
    return lot.id


def attendre_lot(c, id_lot):
    while True:
        b = c.messages.batches.retrieve(id_lot)
        if b.processing_status == "ended":
            print(f"lot terminé : {b.request_counts.succeeded} réussies, {b.request_counts.errored} en erreur, {b.request_counts.expired} expirées")
            return
        print(f"… {b.request_counts.processing} en cours", flush=True)
        time.sleep(60)


# ——————————————————————————— cours ———————————————————————————

def schema_lecon():
    s = {"type": "string"}
    return {
        "type": "object",
        "properties": {
            "num": {"type": "integer"}, "titre": s, "pose": s, "age": s, "duree": s, "bulle": s, "apprendre": s,
            "explication": s, "savais": s, "etapes": {"type": "array", "items": s}, "magique": s, "conseil": s,
            "items": {"type": "array", "items": s}, "reponses": {"type": "array", "items": {"type": "boolean"}},
            "voix": s, "prompt_image": s,
        },
        "required": ["num", "titre", "pose", "age", "duree", "bulle", "apprendre", "explication", "savais", "etapes",
                     "magique", "conseil", "items", "reponses", "voix", "prompt_image"],
        "additionalProperties": False,
    }


def systeme_cours():
    d = json.loads((RACINE / "assets/data/ia-enfants.json").read_text())
    exemples = [a for a in d["activites"] if a["num"] in (140, 150)]
    for a in exemples:
        a.pop("image", None)
    return (
        "Tu rédiges des leçons pour « Renardeau », une application française pour enfants de 6 à 11 ans (CP au CM2), "
        "utilisée avec un adulte. Renardeau est un renardeau qui explique ; les animaux de la forêt l'accompagnent.\n"
        "Règles : français impeccable ; contenu exact et conforme aux programmes officiels de l'Éducation nationale pour la "
        "classe indiquée ; phrases courtes, tutoiement, ton bienveillant ; aucune donnée personnelle ; aucune marque.\n"
        "Champs : bulle (1 phrase de Renardeau), apprendre (objectif), explication (80 à 140 mots, mots clés en <b>gras</b>, "
        "exemples concrets), savais (le savais-tu, un fait vrai et vérifiable), etapes (3 actions à faire avec l'adulte, la "
        "dernière est « Réponds aux phrases : vrai ou faux ? »), magique (une demande qu'un adulte peut faire à une I.A. pour "
        "prolonger la leçon), conseil (pour l'adulte), items (5 affirmations courtes) et reponses (5 booléens, au moins 2 vrais "
        "et 2 faux, sans piège ambigu), voix (2 phrases lues à voix haute : nombres en lettres, aucune balise), "
        "prompt_image (en anglais : une scène d'illustration 3D façon film d'animation, forêt douce et lumineuse, avec des "
        "animaux de la forêt, SANS texte, SANS chiffres, SANS lettres, SANS humains, SANS renard), age (« dès N ans »), "
        "duree (« 10 min » à « 15 min »), pose parmi : applaudit, cartable, dictee, eleve-livre, eleve-marche, eleve-tablette, "
        "eleve-trophee, famille, lecture, reflechit, tableau.\n"
        "Pour l'espagnol : écris les mots espagnols avec leurs accents et signes ¡ ¿, donne la traduction française entre "
        "parenthèses et une aide de prononciation simple (ex. « hola (o-la) »).\n"
        "Exemples de leçons déjà publiées (même style attendu) :\n" + json.dumps(exemples, ensure_ascii=False, indent=1)
    )


def cmd_cours(c, e, args):
    plan = json.loads((ICI / "plan-cours.json").read_text())
    sysc = [{"type": "text", "text": systeme_cours(), "cache_control": {"type": "ephemeral"}}]
    schema = {"type": "object", "properties": {"lecons": {"type": "array", "items": schema_lecon()}}, "required": ["lecons"], "additionalProperties": False}
    requetes = []
    for ch in plan["chapitres"]:
        if args.seulement and str(ch["n"]) not in args.seulement:
            continue
        if (SORTIE / "cours" / f"chap-{ch['n']}.json").exists():
            continue
        demande = (f"Matière : {plan['matieres'][ch['matiere']]}. Classe : {ch['classe']}. Chapitre {ch['n']} « {ch['titre']} » — {ch['accroche']}\n"
                   "Rédige ces 5 leçons, dans cet ordre, avec ces numéros et ces titres :\n" +
                   "\n".join(f"- {l['num']} : {l['titre']}" for l in ch["lecons"]))
        requetes.append(Request(custom_id=f"chap-{ch['n']}", params=MessageCreateParamsNonStreaming(
            model=args.modele, max_tokens=32000, system=sysc, messages=[{"role": "user", "content": demande}],
            output_config={"effort": args.effort, "format": {"type": "json_schema", "schema": schema}})))
    if not requetes:
        return print("rien à générer")
    id_lot = lancer_lot(c, e, "cours", requetes)
    attendre_lot(c, id_lot)
    (SORTIE / "cours").mkdir(parents=True, exist_ok=True)
    for r in c.messages.batches.results(id_lot):
        if r.result.type != "succeeded":
            print(r.custom_id, r.result.type)
            continue
        compter(e, "cours", r.result.message.usage, True)
        try:
            data = json.loads(texte(r.result.message))
            (SORTIE / "cours" / f"{r.custom_id}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
        except Exception as x:  # noqa: BLE001 - on note et on continue
            print(r.custom_id, "illisible :", x)
    sauver(e)


def cmd_integrer_cours(c, e, args):
    plan = json.loads((ICI / "plan-cours.json").read_text())
    f = RACINE / "assets/data/ia-enfants.json"
    d = json.loads(f.read_text())
    deja = {a["num"] for a in d["activites"]}
    prompts = {}
    for ch in plan["chapitres"]:
        fc = SORTIE / "cours" / f"chap-{ch['n']}.json"
        if not fc.exists():
            continue
        lecons = json.loads(fc.read_text())["lecons"]
        attendus = [l["num"] for l in ch["lecons"]]
        if [l["num"] for l in lecons] != attendus or any(len(l["items"]) != 5 or len(l["reponses"]) != 5 for l in lecons):
            print(f"chapitre {ch['n']} : réponse non conforme, ignoré")
            continue
        if not any(x["n"] == ch["n"] for x in d["chapitres"]):
            d["chapitres"].append({k: ch[k] for k in ("n", "titre", "couleur", "clair", "pose", "accroche", "contenu", "classe")} | {"matiere": ch["matiere"]})
        for l in lecons:
            prompts[f"cours-{l['num']}"] = l.pop("prompt_image")
            if l["num"] in deja:
                continue
            image = RACINE / f"assets/images/{ch['matiere']}/cours-{l['num']}.webp"
            a = {"chap": ch["n"], **{k: v for k, v in l.items() if k != "num"}, "type": "vraifaux", "num": l["num"]}
            if image.exists():
                a["image"] = str(image.relative_to(RACINE))
            d["activites"].append(a)
    d["chapitres"].sort(key=lambda x: x["n"])
    d["activites"].sort(key=lambda x: x["num"])
    f.write_text(json.dumps(d, ensure_ascii=False, indent=1))
    old = json.loads((ICI / "prompts-images.json").read_text()) if (ICI / "prompts-images.json").exists() else {}
    (ICI / "prompts-images.json").write_text(json.dumps(old | prompts, ensure_ascii=False, indent=1))
    print(f"{len(d['chapitres'])} chapitres, {len(d['activites'])} activités ; {len(prompts)} prompts d'images")


# ——————————————————————————— jeux ———————————————————————————

def systeme_jeux():
    lire = lambda p: (JEUX_SRC / p).read_text()  # noqa: E731
    return (
        lire("CONSIGNES.md") +
        "\n\n## Adaptation pour cette série (remplace « Ce que tu écris », « Vérifier » et « Ta réponse finale »)\n"
        "Ces jeux illustrent une leçon d'une matière (espagnol, sciences, EMC, arts, technologie), pas une idée sur l'IA : "
        "la phrase du début et celle de la fin rappellent la notion de la leçon, vraie et simple. Tu n'as pas d'outils : "
        "le jeu sera testé automatiquement avec tester.js. Expose l'état utile au test dans window.__<id> (comme solides.js) "
        "pour que le test Playwright clique aux bonnes coordonnées écran. Pour l'espagnol, api.dire lit en français : écris "
        "les mots espagnols au tableau et fais-les lire lettre à lettre seulement si c'est utile ; n'invente pas d'API.\n"
        "Réponds avec exactement trois blocs, rien d'autre :\n```js jeu\n// jeux/<id>.js\n```\n```js test\n// jeux/<id>.test.js\n```\n"
        "```json carte\n{\"id\", \"titre\" (≤ 30 car.), \"accroche\" (≤ 28 car.), \"regle\", \"idee\", \"pose\", \"icone\" (nom d'une icône Material, ex. \"science_rounded\")}\n```\n\n"
        "## moteur.js\n```js\n" + lire("moteur.js") + "\n```\n## commun.js\n```js\n" + lire("commun.js") + "\n```\n"
        "## Exemple complet : jeux/solides.js\n```js\n" + lire("jeux/solides.js") + "\n```\n## jeux/solides.test.js\n```js\n" + lire("jeux/solides.test.js") + "\n```\n"
    )


def demande_jeu(j):
    plan = json.loads((ICI / "plan-cours.json").read_text())
    lecon = next(l["titre"] for ch in plan["chapitres"] for l in ch["lecons"] if l["num"] == j["activite"])
    return (f"Écris le jeu « {j['id']} » : {j['titre']}. Matière : {j['matiere']}. Il s'ouvre après la leçon {j['activite']} "
            f"« {lecon} ». Déroulé : {j['mecanique']} 6 à 10 manches, une partie de 1 à 2 minutes.")


BLOC = re.compile(r"```(?:js|json)\s+(jeu|test|carte)\s*\n(.*?)```", re.S)


def ecrire_jeu(e, jid, reponse):
    blocs = {k: v.strip() + "\n" for k, v in BLOC.findall(reponse)}
    if set(blocs) != {"jeu", "test", "carte"}:
        e["jeux"][jid] = {"etat": "illisible"}
        return False
    (JEUX_SRC / "jeux" / f"{jid}.js").write_text(blocs["jeu"])
    (JEUX_SRC / "jeux" / f"{jid}.test.js").write_text(blocs["test"])
    (SORTIE / "cartes").mkdir(parents=True, exist_ok=True)
    (SORTIE / "cartes" / f"{jid}.json").write_text(blocs["carte"])
    (SORTIE / "reponses").mkdir(parents=True, exist_ok=True)
    (SORTIE / "reponses" / f"{jid}.txt").write_text(reponse)
    return True


def tester(e, jid):
    npm = subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()
    try:
        p = subprocess.run(["node", "tester.js", jid], cwd=JEUX_SRC, capture_output=True, text=True, timeout=300, env=os.environ | {"NODE_PATH": npm})
        sortie = (p.stdout + p.stderr)[-4000:]
    except subprocess.TimeoutExpired:
        sortie = "délai dépassé (300 s)"
    ok = '"pret": true' in sortie and '"erreurs": []' in sortie and '"fin"' in sortie
    e["jeux"][jid] = {"etat": "ok" if ok else "echec", "sortie": sortie, "tours": e["jeux"].get(jid, {}).get("tours", 0)}
    print(jid, "OK" if ok else "ÉCHEC", flush=True)
    return ok


def cmd_jeux(c, e, args):
    jeux = json.loads((ICI / "jeux-a-creer.json").read_text())
    sysj = [{"type": "text", "text": systeme_jeux(), "cache_control": {"type": "ephemeral", "ttl": "1h"}}]
    a_faire = [j for j in jeux if (not args.seulement or j["id"] in args.seulement) and e["jeux"].get(j["id"], {}).get("etat") != "ok"]
    requetes = [Request(custom_id=j["id"], params=MessageCreateParamsNonStreaming(
        model=args.modele, max_tokens=64000, system=sysj, messages=[{"role": "user", "content": demande_jeu(j)}],
        output_config={"effort": args.effort})) for j in a_faire]
    if not requetes:
        return print("rien à générer")
    id_lot = lancer_lot(c, e, "jeux", requetes)
    attendre_lot(c, id_lot)
    for r in c.messages.batches.results(id_lot):
        if r.result.type != "succeeded":
            e["jeux"][r.custom_id] = {"etat": r.result.type}
            continue
        compter(e, "jeux", r.result.message.usage, True)
        try:
            if ecrire_jeu(e, r.custom_id, texte(r.result.message)):
                tester(e, r.custom_id)
        except RuntimeError as x:
            e["jeux"][r.custom_id] = {"etat": str(x)}
        sauver(e)


def cmd_corriger(c, e, args):
    sysj = [{"type": "text", "text": systeme_jeux(), "cache_control": {"type": "ephemeral", "ttl": "1h"}}]
    jeux = {j["id"]: j for j in json.loads((ICI / "jeux-a-creer.json").read_text())}
    for jid, s in list(e["jeux"].items()):
        if s.get("etat") != "echec" or s.get("tours", 0) >= 2 or (args.seulement and jid not in args.seulement):
            continue
        precedent = (SORTIE / "reponses" / f"{jid}.txt").read_text()
        with c.messages.stream(model=args.modele, max_tokens=64000, system=sysj, output_config={"effort": args.effort}, messages=[
            {"role": "user", "content": demande_jeu(jeux[jid])},
            {"role": "assistant", "content": precedent},
            {"role": "user", "content": "Le test automatique échoue. Sortie de tester.js :\n```\n" + s["sortie"] + "\n```\nCorrige et renvoie les trois blocs complets."},
        ]) as flux:
            msg = flux.get_final_message()
        compter(e, "corrections", msg.usage, False)
        tours = s.get("tours", 0) + 1
        if ecrire_jeu(e, jid, texte(msg)):
            tester(e, jid)
        e["jeux"][jid]["tours"] = tours
        sauver(e)


COULEURS = {"espagnol": "Couleurs.rouge", "biologie": "Couleurs.vert", "chimie": "Couleurs.bleu", "emc": "Couleurs.violet", "art": "Couleurs.or", "techno": "Couleurs.sapin"}


def cmd_integrer_jeux(c, e, args):
    """Ajoute les jeux qui passent le test au registre des jeux (jeux-src/jeux/index.js) et au catalogue Flutter."""
    jeux = json.loads((ICI / "jeux-a-creer.json").read_text())
    index = JEUX_SRC / "jeux" / "index.js"
    cat = RACINE / "lib/jeux/catalogue.dart"
    js, dart = index.read_text(), cat.read_text()
    fin_cat = dart.index("\n];", dart.index("const jeux = ["))
    ajouts = 0
    for j in jeux:
        jid = j["id"]
        if e["jeux"].get(jid, {}).get("etat") != "ok" or f"'./{jid}.js'" in js:
            continue
        carte = json.loads((SORTIE / "cartes" / f"{jid}.json").read_text())
        var = re.sub(r"-(\w)", lambda m: m.group(1).upper(), jid)
        js = js.replace("\n\nexport default [", f"\nimport {var} from './{jid}.js';\n\nexport default [", 1)
        js = re.sub(r"(export default \[.*?)\];", lambda m: m.group(1) + f", {var}];", js, count=1, flags=re.S)
        icone = re.sub(r"[^a-z0-9_]", "", carte.get("icone", "")) or "videogame_asset_rounded"
        d = lambda t: json.dumps(t, ensure_ascii=False).replace("$", "\\$")  # noqa: E731
        ligne = (f"\n  Jeu(id: '{jid}', titre: {d(carte['titre'][:30])}, accroche: {d(carte['accroche'][:28])}, regle: {d(carte['regle'])}, "
                 f"pose: '{carte.get('pose', 'applaudit')}', couleur: {COULEURS[j['matiere']]}, icone: Icons.{icone}, seuil: 1, activite: {j['activite']}),")
        dart = dart[:fin_cat] + ligne + dart[fin_cat:]
        fin_cat += len(ligne)
        ajouts += 1
    index.write_text(js)
    cat.write_text(dart)
    print(ajouts, "jeux ajoutés au registre et au catalogue")


def cmd_bilan(c, e, args):
    total = 0.0
    pe, ps = PRIX.get(args.modele, PRIX["claude-opus-5-5"])
    for cle, j in e["jetons"].items():
        n = j["lot"] + j["direct"]
        remise = 0.5 if j["lot"] and not j["direct"] else 1.0
        cout = remise * (j["entree"] * pe + j["cache_ecrit"] * pe * 1.25 + j["cache_lu"] * pe * 0.1 + j["sortie"] * ps) / 1e6
        total += cout
        print(f"{cle:12} {n:3} demandes  entrée {j['entree']:>8}  cache {j['cache_lu']:>8}/{j['cache_ecrit']:>8}  sortie {j['sortie']:>8}  ≈ {cout:6.2f} $")
    etats = {}
    for s in e["jeux"].values():
        etats[s["etat"]] = etats.get(s["etat"], 0) + 1
    print("jeux :", etats, f"\ncoût estimé ≈ {total:.2f} $")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("commande", choices=["cours", "integrer-cours", "jeux", "corriger", "integrer-jeux", "bilan"])
    p.add_argument("--modele", default="claude-opus-5-5")
    p.add_argument("--effort", default="high")
    p.add_argument("--espace")
    p.add_argument("--seulement", type=lambda s: s.split(","))
    a = p.parse_args()
    e = etat()
    besoin_api = a.commande in ("cours", "jeux", "corriger")
    globals()["cmd_" + a.commande.replace("-", "_")](client(a) if besoin_api else None, e, a)
    sauver(e)
