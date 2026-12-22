"""Génère avec l'API Claude les nouveaux cours (plan-cours.json) et les jeux 3D (jeux-a-creer.json, 90 idées).

Coût réduit : Message Batches (-50 %), consignes communes mises en cache, sorties JSON structurées.
La clé n'est JAMAIS écrite dans le dépôt : elle est lue dans RENARDEAU_API_KEY, sinon ANTHROPIC_API_KEY. Une clé « utilisateur » qui n'est
liée à aucun espace de travail demande en plus --espace wrkspc_… (ou ANTHROPIC_WORKSPACE_ID).

  python3 tool/claude/generer.py cours            # les chapitres absents de ia-enfants.json, en un lot, attend la fin
  python3 tool/claude/generer.py integrer-cours   # ajoute les leçons à assets/data/ia-enfants.json
  python3 tool/claude/generer.py jeux             # les jeux sans fichier jeux-src/jeux/<id>.js, en un lot, puis tester.js
  python3 tool/claude/generer.py corriger         # renvoie les jeux en échec avec leurs erreurs (2 tours max)
  python3 tool/claude/generer.py integrer-jeux   # inscrit les jeux réussis dans index.js et catalogue.dart
  python3 tool/claude/generer.py reponses-ia      # la réponse de l'I.A. à la « phrase magique » de chaque leçon → sortie/reponses-ia.json
                                                  # (brutes : relues puis copiées dans assets/data/reponses-ia.json, voir agent.md)
  python3 tool/claude/generer.py integrer-reponses  # réunit tool/claude/reponses-relues/lot-*.json dans assets/data/reponses-ia.json (contrôlé)
  python3 tool/claude/generer.py bilan            # état, jetons et coût estimé
Options : --modele claude-opus-5-5 (défaut) | claude-sonnet-5-5, --effort high, --seulement id1,id2,
          --simuler (cours, jeux : liste les demandes et estime le coût, sans appeler l'API ni lire de clé)
Un lot déjà envoyé mais pas encore récupéré (etat.json) est repris au lieu d'être payé une seconde fois.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path


ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
JEUX_SRC = RACINE / "jeux-src"
SORTIE = ICI / "sortie"
ETAT = SORTIE / "etat.json"
# $ / million de jetons (entrée, sortie, multiplicateur de la lecture du cache)
# https://platform.claude.com/docs/en/about-claude/pricing (lu le 21/12/2026) : écriture du cache 1,25 × (5 min) ou 2 × (1 h),
# lot (Message Batches) −50 %, cumulable avec le cache.
PRIX = {"claude-opus-5-5": (4.0, 20.0, 0.05), "claude-sonnet-5-5": (2.0, 10.0, 0.05), "claude-fable-5-2": (8.0, 40.0, 0.025)}
IA_ENFANTS = RACINE / "assets/data/ia-enfants.json"
REPONSES_IA = RACINE / "assets/data/reponses-ia.json"  # réponses relues, embarquées dans l'application
REPONSES_BRUTES = SORTIE / "reponses-ia.json"  # réponses telles que l'API les a données, à relire


def Request(**kw):  # noqa: N802 - mêmes champs que anthropic.types.messages.batch_create_params.Request
    return dict(kw)


def MessageCreateParamsNonStreaming(**kw):  # noqa: N802
    return dict(kw)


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
    detail = getattr(usage, "cache_creation", None)  # écritures d'une heure (2 ×) et de 5 minutes (1,25 ×)
    if detail is not None:
        j["cache_ecrit_1h"] = j.get("cache_ecrit_1h", 0) + (getattr(detail, "ephemeral_1h_input_tokens", 0) or 0)
        j["cache_ecrit_5m"] = j.get("cache_ecrit_5m", 0) + (getattr(detail, "ephemeral_5m_input_tokens", 0) or 0)
    j["sortie"] += usage.output_tokens
    j["lot" if lot else "direct"] += 1


def client(args):
    cle = os.environ.get("RENARDEAU_API_KEY") or os.environ.get("ANTHROPIC_API_KEY")
    if not cle:
        sys.exit("RENARDEAU_API_KEY (ou ANTHROPIC_API_KEY) manquante : ne jamais la mettre dans le dépôt.")
    import anthropic  # seulement quand l'API est appelée : --simuler fonctionne sans le SDK
    espace = args.espace or os.environ.get("ANTHROPIC_WORKSPACE_ID")
    return anthropic.Anthropic(api_key=cle, default_headers={"anthropic-workspace-id": espace} if espace else None, max_retries=4)


def texte(msg):
    if msg.stop_reason == "refusal":
        raise RuntimeError(f"refus : {getattr(msg.stop_details, 'category', None)}")
    return "".join(b.text for b in msg.content if b.type == "text")


def lancer_lot(c, e, nom, requetes):
    """Envoie le lot, ou reprend celui du même nom déjà envoyé et pas encore récupéré (jamais payé deux fois)."""
    ancien = e["lots"].get(nom)
    if ancien and ancien not in e.setdefault("recuperes", []):
        print(f"lot {nom} déjà envoyé ({ancien}) et pas encore récupéré : reprise, aucune nouvelle demande payée")
        return ancien
    lot = c.messages.batches.create(requests=requetes)
    e["lots"][nom] = lot.id
    sauver(e)
    print(f"lot {nom} : {lot.id} ({len(requetes)} demandes)")
    return lot.id


def recupere(e, id_lot):
    e.setdefault("recuperes", []).append(id_lot)
    sauver(e)


def chapitres_publies():
    return {c["n"] for c in json.loads(IA_ENFANTS.read_text())["chapitres"]}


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


REGLES_V3 = (
    "Règles des nouvelles matières :\n"
    "- Échecs, sudoku, labyrinthes et prix : tout est calculé et vérifié par le code (coups légaux, solution unique, "
    "chemin existant, calculs exacts), jamais écrit de mémoire.\n"
    "- Contes et fables : raconte avec tes propres mots, jamais une version moderne ni un personnage de film.\n"
    "- Sécurité : ton rassurant, aucun accident montré, jamais d'essai réel ; un adulte est toujours présent.\n"
    "- Cuisine : couteau, four et feu toujours avec un adulte ; pense aux allergies.\n"
    "- Argent : aucun jugement sur les revenus d'une famille, aucun conseil de placement.\n"
    "- Métiers : nomme-les au féminin et au masculin, sans cliché.\n"
)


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
        + REGLES_V3 +
        "Exemples de leçons déjà publiées (même style attendu) :\n" + json.dumps(exemples, ensure_ascii=False, indent=1)
    )


def cmd_cours(c, e, args):
    plan = json.loads((ICI / "plan-cours.json").read_text())
    sysc = [{"type": "text", "text": systeme_cours(), "cache_control": {"type": "ephemeral"}}]
    schema = {"type": "object", "properties": {"lecons": {"type": "array", "items": schema_lecon()}}, "required": ["lecons"], "additionalProperties": False}
    requetes = []
    publies = chapitres_publies()
    for ch in plan["chapitres"]:
        if args.seulement and str(ch["n"]) not in args.seulement:
            continue
        if ch["n"] in publies or (SORTIE / "cours" / f"chap-{ch['n']}.json").exists():
            continue
        demande = (f"Matière : {plan['matieres'][ch['matiere']]}. Classe : {ch['classe']}. Chapitre {ch['n']} « {ch['titre']} » — {ch['accroche']}\n"
                   "Rédige ces 5 leçons, dans cet ordre, avec ces numéros et ces titres :\n" +
                   "\n".join(f"- {l['num']} : {l['titre']}" for l in ch["lecons"]))
        requetes.append(Request(custom_id=f"chap-{ch['n']}", params=MessageCreateParamsNonStreaming(
            model=args.modele, max_tokens=32000, system=sysc, messages=[{"role": "user", "content": demande}],
            output_config={"effort": args.effort, "format": {"type": "json_schema", "schema": schema}})))
    if args.simuler:
        return simuler("cours", requetes, args, sortie_par_demande=sortie_cours_estimee(), ttl="5m")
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
    recupere(e, id_lot)


def cmd_integrer_cours(c, e, args):
    plan = json.loads((ICI / "plan-cours.json").read_text())
    f = IA_ENFANTS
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
        "Ces jeux illustrent une leçon d'une matière (I.A., temps, histoire, anglais, français, maths, espagnol, biologie, "
        "chimie, EMC, arts, technologie, géographie, Terre et espace, sport, logique et échecs, apprendre à apprendre, "
        "sécurité, argent, cuisine, contes, mythes et métiers), pas forcément une idée sur l'IA : "
        "la phrase du début et celle de la fin rappellent la notion de la leçon, vraie et simple. Tu n'as pas d'outils : "
        "le jeu sera testé automatiquement avec tester.js. Expose l'état utile au test dans window.__<id> (comme solides.js) "
        "pour que le test Playwright clique aux bonnes coordonnées écran. Pour l'espagnol, api.dire lit en français : écris "
        "les mots espagnols au tableau et fais-les lire lettre à lettre seulement si c'est utile ; n'invente pas d'API.\n"
        "Pour l'anglais : utilise anglais.js et api.ecouter(nom, texte), seulement avec un enregistrement présent dans "
        "assets/voix/ (liste ci-dessous, sans « .mp3 ») ; sinon passe le texte anglais, la voix de secours du téléphone le lit.\n"
        "Règles en plus :\n"
        "- Toute réponse est calculée par le code quand c'est possible. Une seule bonne réponse parmi les choix, sans doublon, "
        "sauf si le jeu accepte plusieurs solutions : accepte-les alors toutes.\n"
        "- Les boutons avec un mot ont la classe `texte`. 4 boutons au maximum, 12 caractères par bouton si possible, rien "
        "de coupé en 412 × 870 (tester.js signale tout bouton coupé).\n"
        "- N'affecte jamais `position`, `rotation` ou `scale` d'un objet three.js (ni par `=`, ni par Object.assign) : "
        "utilise `.set()` ou `.copy()`.\n"
        "- Jamais de carte, de frontière ou de drapeau dessiné de mémoire.\n"
        + REGLES_V3 +
        "Enregistrements anglais disponibles : " + ", ".join(sorted(p.stem for p in (RACINE / "assets/voix").glob("en-*.mp3"))) + "\n"
        "Réponds avec exactement trois blocs, rien d'autre :\n```js jeu\n// jeux/<id>.js\n```\n```js test\n// jeux/<id>.test.js\n```\n"
        "```json carte\n{\"id\", \"titre\" (≤ 30 car.), \"accroche\" (≤ 28 car.), \"regle\", \"idee\", \"pose\", \"icone\" (nom d'une icône Material, ex. \"science_rounded\")}\n```\n\n"
        "## moteur.js\n```js\n" + lire("moteur.js") + "\n```\n## commun.js\n```js\n" + lire("commun.js") + "\n```\n"
        "## anglais.js\n```js\n" + lire("anglais.js") + "\n```\n"
        "## Exemple complet : jeux/solides.js\n```js\n" + lire("jeux/solides.js") + "\n```\n## jeux/solides.test.js\n```js\n" + lire("jeux/solides.test.js") + "\n```\n"
    )


def lecon(num):
    """La leçon publiée (ia-enfants.json, leçons 1 à 296) avec son contenu, sinon le titre prévu dans plan-cours.json."""
    for a in json.loads(IA_ENFANTS.read_text())["activites"]:
        if a["num"] == num:
            return a["titre"], a.get("apprendre", ""), re.sub(r"<[^>]+>", "", a.get("explication", ""))
    plan = json.loads((ICI / "plan-cours.json").read_text())
    return next(l["titre"] for ch in plan["chapitres"] for l in ch["lecons"] if l["num"] == num), "", ""


def demande_jeu(j):
    titre, apprendre, explication = lecon(j["activite"])
    d = (f"Écris le jeu « {j['id']} » : {j['titre']}. Matière : {j['matiere']}. Il s'ouvre après la leçon {j['activite']} "
         f"« {titre} ». Déroulé : {j['mecanique']} 6 à 10 manches, une partie de 1 à 2 minutes.")
    if apprendre:
        d += f"\nObjectif de la leçon : {apprendre}"
    if explication:
        d += f"\nCe que la leçon explique (reste fidèle à ce contenu) : {explication}"
    return d


def jeux_a_faire(e, args):
    """Les idées sans fichier jeux-src/jeux/<id>.js (un jeu déjà écrit n'est jamais regénéré, même sans etat.json)."""
    jeux = json.loads((ICI / "jeux-a-creer.json").read_text())
    return [j for j in jeux if (not args.seulement or j["id"] in args.seulement)
            and not (JEUX_SRC / "jeux" / f"{j['id']}.js").exists() and e["jeux"].get(j["id"], {}).get("etat") != "ok"]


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
    sysj = [{"type": "text", "text": systeme_jeux(), "cache_control": {"type": "ephemeral", "ttl": "1h"}}]
    a_faire = jeux_a_faire(e, args)
    requetes = [Request(custom_id=j["id"], params=MessageCreateParamsNonStreaming(
        model=args.modele, max_tokens=64000, system=sysj, messages=[{"role": "user", "content": demande_jeu(j)}],
        output_config={"effort": args.effort})) for j in a_faire]
    if args.simuler:
        return simuler("jeux", requetes, args, sortie_par_demande=sortie_jeu_estimee(), ttl="1h")
    if not requetes:
        return print("rien à générer")
    id_lot = lancer_lot(c, e, "jeux", requetes)
    attendre_lot(c, id_lot)
    restants = {j["id"] for j in a_faire}
    for r in c.messages.batches.results(id_lot):
        if r.custom_id not in restants:  # déjà écrit lors d'une récupération interrompue
            continue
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
    recupere(e, id_lot)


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


COULEURS = {"espagnol": "Couleurs.rouge", "biologie": "Couleurs.vert", "chimie": "Couleurs.bleu", "emc": "Couleurs.violet", "art": "Couleurs.or", "techno": "Couleurs.sapin",
            "maths": "Couleurs.bleu", "geographie": "Couleurs.vert", "terre": "Couleurs.violet", "sport": "Couleurs.rouge", "ia": "Couleurs.orange",
            "logique": "Couleurs.violet", "apprendre": "Couleurs.sapin", "securite": "Couleurs.orange", "argent": "Couleurs.or", "cuisine": "Couleurs.rouge", "contes": "Couleurs.bleu",
            "temps": "Couleurs.sapin", "histoire": "Couleurs.rouge", "anglais": "Couleurs.violet", "francais": "Couleurs.orange"}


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
        js = js.replace("\nexport default [", f"\nimport {var} from './{jid}.js';\nexport default [", 1)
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


# ——————————————————————————— simulation ———————————————————————————
# ——————————————————————— réponses de l'I.A. ———————————————————————

def systeme_reponses():
    return (
        "Un enfant de 6 à 11 ans et un adulte utilisent ensemble l'application française « Renardeau » (« L'IA pour les "
        "enfants »). À la fin de chaque leçon, ils tapent une « phrase magique » à une intelligence artificielle. Tu es "
        "cette intelligence artificielle : réponds à la phrase, exactement comme tu le ferais, pour que l'application "
        "puisse montrer ta réponse sans connexion.\n"
        "Règles : français impeccable, tutoiement, ton chaleureux ; contenu exact et vérifiable (aucune invention, nombres "
        "et dates justes, programmes de l'Éducation nationale) ; adapte-toi à l'âge demandé ; respecte la forme demandée "
        "(nombre de phrases, liste, histoire, chanson, questions…) ; 180 mots au plus ; texte brut : pas de titres ni de "
        "gras Markdown, pas d'émoji, pas de lien ni de marque ; pour une liste, une ligne par élément commençant par « - » "
        "ou « 1. » ; pour des questions à l'enfant, ajoute à la fin une ligne « Réponses : … » pour l'adulte ; toute "
        "expérience ou activité doit être sans danger et se faire avec l'adulte ; ne demande jamais d'information "
        "personnelle ; ne pose pas de question de relance à la fin."
    )


def cmd_reponses_ia(c, e, args):
    d = json.loads(IA_ENFANTS.read_text())
    faites = json.loads(REPONSES_BRUTES.read_text()) if REPONSES_BRUTES.exists() else {}
    sysr = [{"type": "text", "text": systeme_reponses(), "cache_control": {"type": "ephemeral"}}]
    requetes = []
    for a in d["activites"]:
        if str(a["num"]) in faites or (args.seulement and str(a["num"]) not in args.seulement):
            continue
        demande = f"(Leçon « {a['titre']} », {a['age']}.)\n{a['magique']}"
        requetes.append(Request(custom_id=f"rep-{a['num']}", params=MessageCreateParamsNonStreaming(
            model=args.modele, max_tokens=4000, system=sysr, messages=[{"role": "user", "content": demande}],
            output_config={"effort": args.effort})))
    if args.simuler:
        return simuler("reponses-ia", requetes, args, sortie_par_demande=350, ttl="5m")
    if not requetes:
        return print("rien à générer")
    id_lot = lancer_lot(c, e, "reponses-ia" + ("-" + "-".join(args.seulement) if args.seulement else ""), requetes)
    attendre_lot(c, id_lot)
    for r in c.messages.batches.results(id_lot):
        if r.result.type != "succeeded":
            print(r.custom_id, r.result.type)
            continue
        compter(e, "reponses-ia", r.result.message.usage, True)
        try:
            faites[r.custom_id[4:]] = texte(r.result.message).strip()
        except Exception as x:  # noqa: BLE001 - on note et on continue
            print(r.custom_id, x)
    SORTIE.mkdir(exist_ok=True)
    REPONSES_BRUTES.write_text(json.dumps(dict(sorted(faites.items(), key=lambda kv: int(kv[0]))), ensure_ascii=False, indent=1) + "\n")
    recupere(e, id_lot)
    print(f"{len(faites)} réponses brutes dans {REPONSES_BRUTES.relative_to(RACINE)} : à relire avant assets/data/reponses-ia.json")


def controler_reponse(num, texte_):
    """Les défauts qui interdisent d'embarquer une réponse (liste vide : elle peut entrer dans l'application)."""
    defauts = []
    mots = len(texte_.split())
    if mots > 180:
        defauts.append(f"{mots} mots (180 au plus)")
    if re.search(r"\*\*|^#|https?://|www\.", texte_, re.M):
        defauts.append("Markdown, titre ou lien")
    if re.search(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", texte_):
        defauts.append("émoji")
    if not texte_.strip():
        defauts.append("vide")
    return defauts


def cmd_integrer_reponses(c, e, args):
    nums = {str(a["num"]) for a in json.loads(IA_ENFANTS.read_text())["activites"]}
    toutes = json.loads(REPONSES_IA.read_text()) if REPONSES_IA.exists() else {}
    erreurs = 0
    for f in sorted((ICI / "reponses-relues").glob("lot-*.json")):
        for num, t in json.loads(f.read_text()).items():
            defauts = ([] if num in nums else ["leçon inconnue"]) + controler_reponse(num, t)
            if defauts:
                erreurs += 1
                print(f"{f.name} {num} : {', '.join(defauts)}")
                continue
            toutes[num] = t.strip()
    REPONSES_IA.write_text(json.dumps(dict(sorted(toutes.items(), key=lambda kv: int(kv[0]))), ensure_ascii=False, indent=1) + "\n")
    print(f"{len(toutes)} réponses relues dans {REPONSES_IA.relative_to(RACINE)}, {erreurs} refusées")
    if erreurs:
        sys.exit(1)


def schema_relecture():
    return {"type": "object", "additionalProperties": False, "required": ["exacte", "texte", "remarque"], "properties": {
        "exacte": {"type": "boolean", "description": "true si le contenu est exact et sans danger pour un enfant"},
        "texte": {"type": "string", "description": "la réponse finale, prête à être montrée"},
        "remarque": {"type": "string", "description": "ce qui a été changé et pourquoi, ou « aucune »"}}}


def systeme_relecture():
    return (
        systeme_reponses() + "\n\nTA TÂCHE ICI : tu relis une réponse déjà écrite à cette phrase magique. Vérifie chaque fait "
        "(nombres, dates, noms, sciences), la sécurité pour un enfant, le respect de la forme demandée et des règles "
        "ci-dessus. Rends dans « texte » la réponse finale : identique si elle est bonne ; sinon corrigée au plus près, en "
        "gardant le ton et la forme. Si elle dépasse 180 mots, raccourcis-la à 170 mots au plus sans perdre l'essentiel. "
        "« exacte » vaut false seulement s'il restait une erreur que tu n'as pas pu corriger.")


def cmd_relire_reponses(c, e, args):
    """Relit toutes les réponses brutes (faits, sécurité, forme, 180 mots) et écrit reponses-relues/lot-api-relecture.json."""
    d = {str(a["num"]): a for a in json.loads(IA_ENFANTS.read_text())["activites"]}
    brutes = json.loads(REPONSES_BRUTES.read_text())
    sysr = [{"type": "text", "text": systeme_relecture(), "cache_control": {"type": "ephemeral"}}]
    requetes = []
    for num, t in brutes.items():
        if args.seulement and num not in args.seulement or num not in d:
            continue
        a = d[num]
        demande = (f"Leçon « {a['titre']} », {a['age']}.\nCe que la leçon explique : {re.sub(r'<[^>]+>', '', a['explication'])}\n\n"
                   f"Phrase magique :\n{a['magique']}\n\nRéponse à relire :\n{t}")
        requetes.append(Request(custom_id=f"rel-{num}", params=MessageCreateParamsNonStreaming(
            model=args.modele, max_tokens=6000, system=sysr, messages=[{"role": "user", "content": demande}],
            output_config={"effort": args.effort, "format": {"type": "json_schema", "schema": schema_relecture()}})))
    if args.simuler:
        return simuler("relire-reponses", requetes, args, sortie_par_demande=420, ttl="5m")
    id_lot = lancer_lot(c, e, "relire-reponses", requetes)
    attendre_lot(c, id_lot)
    relues, notes = {}, {}
    for r in c.messages.batches.results(id_lot):
        if r.result.type != "succeeded":
            print(r.custom_id, r.result.type)
            continue
        compter(e, "relire-reponses", r.result.message.usage, True)
        try:
            j = json.loads(texte(r.result.message))
        except Exception as x:  # noqa: BLE001 - on note et on continue
            print(r.custom_id, x)
            continue
        num = r.custom_id[4:]
        notes[num] = {"exacte": j["exacte"], "remarque": j["remarque"]}
        if j["exacte"]:
            relues[num] = j["texte"].strip()
    (ICI / "reponses-relues" / "lot-api-relecture.json").write_text(
        json.dumps(dict(sorted(relues.items(), key=lambda kv: int(kv[0]))), ensure_ascii=False, indent=1) + "\n")
    (ICI / "reponses-relues" / "relecture-notes.json").write_text(
        json.dumps(dict(sorted(notes.items(), key=lambda kv: int(kv[0]))), ensure_ascii=False, indent=1) + "\n")
    recupere(e, id_lot)
    print(f"{len(relues)} réponses relues et retenues, {len(notes) - len(relues)} écartées (voir relecture-notes.json)")


def jetons(texte_):
    """Estimation sans appel : ~3 caractères par jeton (français et code, tokenizer récent)."""
    return len(texte_) // 3


def sortie_jeu_estimee():
    """Taille moyenne d'un jeu écrit (jeu + test + carte) en jetons, d'après les jeux déjà présents de la série."""
    ids = [j["id"] for j in json.loads((ICI / "jeux-a-creer.json").read_text())]
    tailles = [len((JEUX_SRC / "jeux" / f"{i}.js").read_text()) + len((JEUX_SRC / "jeux" / f"{i}.test.js").read_text())
               for i in ids if (JEUX_SRC / "jeux" / f"{i}.js").exists() and (JEUX_SRC / "jeux" / f"{i}.test.js").exists()]
    return jetons("x" * (sum(tailles) // max(1, len(tailles)) + 600))


def sortie_cours_estimee():
    """Taille moyenne de 5 leçons publiées (avec le prompt d'image), en jetons."""
    acts = json.loads(IA_ENFANTS.read_text())["activites"][-20:]
    return jetons("x" * (5 * sum(len(json.dumps(a, ensure_ascii=False)) for a in acts) // len(acts) + 5 * 300))


def simuler(nom, requetes, args, sortie_par_demande, ttl):
    """Liste les demandes et donne une fourchette de coût, sans clé ni appel à l'API."""
    print(f"SIMULATION « {nom} » : {len(requetes)} demandes, modèle {args.modele}, effort {args.effort}, lot (−50 %)")
    for r in requetes:
        msg = r["params"]["messages"][0]["content"]
        print(f"  - {r['custom_id']:22} {msg.splitlines()[0][:110]}")
    if not requetes:
        return
    pe, ps, lu = PRIX.get(args.modele, PRIX["claude-opus-5-5"])
    sys_ = jetons(r["params"]["system"][0]["text"])
    entree = sum(jetons(r["params"]["messages"][0]["content"]) for r in requetes)
    n = len(requetes)
    ecrit = {"1h": (sys_, 0), "5m": (0, sys_)}
    # au mieux : le cache est écrit une fois puis lu ; au pire (lot traité en parallèle) : écrit à chaque demande
    bas = cout(pe, ps, lu, entree, *[x for x in ecrit[ttl]], (n - 1) * sys_, n * sortie_par_demande, 0.5)
    pire = cout(pe, ps, lu, entree, *[x * n for x in ecrit[ttl]], 0, n * sortie_par_demande, 0.5)
    # la réflexion (effort high) est facturée comme de la sortie : on prévoit jusqu'à 2 fois la sortie visible en plus
    haut = cout(pe, ps, lu, entree, *[x * n for x in ecrit[ttl]], 0, 3 * n * sortie_par_demande, 0.5)
    print(f"  consignes communes ≈ {sys_} jetons (cache {ttl}), demandes ≈ {entree} jetons, sortie ≈ {sortie_par_demande} jetons visibles par demande")
    print(f"  coût estimé : {bas:.2f} $ (cache bien partagé, sortie seule) à {pire:.2f} $ (cache réécrit à chaque demande) ;"
          f" jusqu'à {haut:.2f} $ si la réflexion double la sortie")


def cout(pe, ps, lu, entree, ecrit_1h, ecrit_5m, cache_lu, sortie, remise):
    """Coût en $ : écriture du cache 2 × (1 h) ou 1,25 × (5 min), lecture `lu` × le prix d'entrée ; remise du lot comprise."""
    return remise * (entree * pe + ecrit_1h * pe * 2 + ecrit_5m * pe * 1.25 + cache_lu * pe * lu + sortie * ps) / 1e6


def cmd_bilan(c, e, args):
    total = 0.0
    pe, ps, lu = PRIX.get(args.modele, PRIX["claude-opus-5-5"])
    for cle, j in e["jetons"].items():
        n = j["lot"] + j["direct"]
        remise = 0.5 if j["lot"] and not j["direct"] else 1.0
        e1h, e5m = j.get("cache_ecrit_1h"), j.get("cache_ecrit_5m")
        if e1h is None and e5m is None:  # ancien état sans détail : les jeux écrivent le cache pour une heure, les cours pour 5 min
            e1h, e5m = (0, j["cache_ecrit"]) if cle == "cours" else (j["cache_ecrit"], 0)
        cout_ = cout(pe, ps, lu, j["entree"], e1h or 0, e5m or 0, j["cache_lu"], j["sortie"], remise)
        total += cout_
        print(f"{cle:12} {n:3} demandes  entrée {j['entree']:>8}  cache {j['cache_lu']:>8}/{j['cache_ecrit']:>8}  sortie {j['sortie']:>8}  ≈ {cout_:6.2f} $")
    etats = {}
    for s in e["jeux"].values():
        etats[s["etat"]] = etats.get(s["etat"], 0) + 1
    print("jeux :", etats, f"\ncoût estimé ≈ {total:.2f} $")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("commande", choices=["cours", "integrer-cours", "jeux", "corriger", "integrer-jeux", "reponses-ia", "relire-reponses", "integrer-reponses", "bilan"])
    p.add_argument("--modele", default="claude-opus-5-5")
    p.add_argument("--effort", default="high")
    p.add_argument("--espace")
    p.add_argument("--seulement", type=lambda s: s.split(","))
    p.add_argument("--simuler", action="store_true", help="cours, jeux : liste les demandes et estime le coût, sans appeler l'API")
    a = p.parse_args()
    e = etat()
    besoin_api = a.commande in ("cours", "jeux", "corriger", "reponses-ia", "relire-reponses") and not a.simuler
    globals()["cmd_" + a.commande.replace("-", "_")](client(a) if besoin_api else None, e, a)
    if not a.simuler:
        sauver(e)
