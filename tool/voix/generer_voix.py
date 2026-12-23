"""Voix de Renardeau (ElevenLabs, voix « Simon - Voix Radio », modèle eleven_v4) pour les clips qui manquent.

L'application n'a plus de voix du téléphone : une phrase sans enregistrement est muette et n'a pas de bouton « écouter ».
Ordre, du plus utile au moins utile : cours, jeux et salles ; phrases fixes (phrases.json : accueil, atelier, réactions) ;
puis, des plus jeunes aux plus grands, « Vrai ou faux », « Le savais-tu ? » et les étapes de chaque leçon ; enfin les
textes pour l'adulte et les réponses de l'I.A. (longs : --longs pour les inclure). « IA » s'enregistre « I.A. ».

  python3 tool/voix/generer_voix.py --simuler          # liste les clips à faire, le nombre de caractères, sans rien appeler
  python3 tool/voix/generer_voix.py                    # génère avec ELEVENLABS_API_KEY (jamais écrite dans un fichier), 4 à la fois
  python3 tool/voix/generer_voix.py --credits 20000    # s'arrête avant de dépasser ce nombre de crédits (0,5 par caractère)
  python3 tool/voix/generer_voix.py --a-faire f.json   # écrit la liste à faire (pour passer par le connecteur ElevenLabs)
  python3 tool/voix/generer_voix.py --ajouter clip < fichier.mp3   # range un MP3 reçu (conversion + index.json)

Un clip déjà présent (fichier et entrée d'index) est sauté : relancer reprend là où une coupure a arrêté le travail.
Les MP3 sont ramenés au volume des autres voix, en mono 44,1 kHz. Relancer ensuite tool/bouches.py (lèvres).
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
VOIX = RACINE / "assets/voix"
INDEX = VOIX / "index.json"
VOICE_ID = "mvhJVdVoTWVUtL4keT7W"  # Simon - Voix Radio
MODELE = "eleven_v4"
NIVEAU = -18.7  # LUFS, celui des autres voix
DEBIT = "40k"  # assez pour une voix seule : la moitié du poids
TARIF = 0.5  # crédits par caractère, eleven_v4, jusqu'au 31/12/2026
VERROU = threading.Lock()
SALLES_V3 = ["logique", "apprendre", "securite", "argent", "cuisine", "contes", "art", "musique"]


def lire_index():
    return json.loads(INDEX.read_text()) if INDEX.exists() else {}


def ecrire_index(idx):
    brut = INDEX.read_text() if INDEX.exists() else ""
    sortie = json.dumps(idx, ensure_ascii=False, indent=1)
    INDEX.write_text(sortie + ("\n" if brut.endswith("\n") else ""))


def dart_chaine(s):
    return s[1:-1].replace("\\'", "'").replace('\\"', '"')


def propre(s):
    """Même nettoyage que Voix._propre (lib/widgets/voix.dart) : c'est le texte dit."""
    return re.sub(r"<[^>]+>", "", s).replace("IA", "I.A.").replace("\u00a0", " ").strip()


def age(a):
    m = re.search(r"\d+", a.get("age", ""))
    return int(m.group()) if m else 99


def clips_lecons(activites):
    for a in sorted(activites, key=lambda a: (age(a), a["num"])):
        n = f"{a['num']:03d}"
        if a["type"] == "vraifaux" and len(a.get("reponses") or []) == len(a.get("items") or []):
            yield from ((f"quiz-{n}-{k}", propre(t)) for k, t in enumerate(a["items"], 1))
        yield f"savais-{n}", propre(a["savais"])
        yield from ((f"etape-{n}-{k}", propre(t)) for k, t in enumerate(a["etapes"], 1))


def clips_longs(activites):
    ia = json.loads((RACINE / "assets/data/reponses-ia.json").read_text())
    for a in sorted(activites, key=lambda a: (age(a), a["num"])):
        yield f"explication-{a['num']:03d}", propre(a["explication"])
        if str(a["num"]) in ia:
            yield f"reponse-{a['num']:03d}", propre(ia[str(a["num"])])


def clips_voulus(longs=False):
    d = json.loads((RACINE / "assets/data/ia-enfants.json").read_text())
    voulus = []
    for a in sorted(d["activites"], key=lambda a: a["num"]):
        if a["num"] >= 297:
            parole = f"{a.get('bulle', '')} {a.get('voix', '')}".strip()
            voulus.append((f"cours-{a['num']:02d}", parole.replace("IA", "I.A.")))
    cat = (RACINE / "lib/jeux/catalogue.dart").read_text()
    for jid, regle in re.findall(r"Jeu\(id: '([^']+)'.*?regle: (\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*')", cat):
        voulus.append((f"jeu-{jid}", dart_chaine(regle).replace("IA", "I.A.")))
    pres = {m["id"]: m["presentation"] for m in d["matieres"]}
    for s in SALLES_V3:
        if s in pres:
            voulus.append((f"salle-{s}", pres[s].replace("IA", "I.A.")))
    accueil = (RACINE / "lib/data/matieres.dart").read_text()
    for mid, texte in re.findall(r"id: '(\w+)',.*?presentation: (\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*')", accueil, re.S):
        voulus.append((f"presente-{mid}", dart_chaine(texte)))
    voulus += json.loads((RACINE / "tool/voix/phrases.json").read_text()).items()
    voulus += clips_lecons(d["activites"])
    if longs:
        voulus += clips_longs(d["activites"])
    return voulus


def a_faire(longs=False):
    """Ce qui manque ; une phrase déjà enregistrée sous un autre nom, ou écrite deux fois, n'est pas refaite."""
    idx = lire_index()
    dits = {propre(t) for c, t in idx.items() if (VOIX / f"{c}.mp3").exists()}
    liste = []
    for c, t in clips_voulus(longs):
        refaire = c.startswith(("salle-", "presente-")) and c in idx and propre(idx[c]) != propre(t)
        if not t or propre(t) in dits or (not refaire and c in idx and (VOIX / f"{c}.mp3").exists()):
            continue
        dits.add(propre(t))
        liste.append((c, t))
    return liste


def ranger(clip, octets, texte):
    """Convertit un MP3 (ses octets) au format des voix existantes, puis inscrit le clip dans index.json."""
    # ffmpeg ne reçoit que des chemins fabriqués ici : jamais un nom venu de la ligne de commande
    with tempfile.TemporaryDirectory() as d:
        entree, sortie = Path(d) / "entree.mp3", Path(d) / "sortie.mp3"
        entree.write_bytes(octets)
        mesure = subprocess.run(["ffmpeg", "-hide_banner", "-i", entree, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
        gain = min(20.0, max(-20.0, NIVEAU - float(re.findall(r"I:\s+(-[\d.]+) LUFS", mesure)[-1])))
        filtre = f"volume={gain:.2f}dB,alimiter=limit=0.95:level=false"
        subprocess.run(["ffmpeg", "-v", "error", "-i", entree, "-af", filtre, "-map_metadata", "-1", "-ac", "1", "-ar", "44100", "-b:a", DEBIT, sortie], check=True)
        (VOIX / f"{clip}.mp3").write_bytes(sortie.read_bytes())
    with VERROU:
        idx = lire_index()
        idx[clip] = texte
        ecrire_index(idx)


def generer(cle, clip, texte):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128"
    corps = json.dumps({"text": texte, "model_id": MODELE, "language_code": "fr"}).encode()
    req = urllib.request.Request(url, data=corps, headers={"xi-api-key": cle, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    with urllib.request.urlopen(req, timeout=120) as r:
        ranger(clip, r.read(), texte)


def ajouter(nom):
    """Range le MP3 reçu sur l'entrée standard, si son nom est un de ceux attendus."""
    trouve = next(((c, t) for c, t in clips_voulus(longs=True) if c == nom), None)
    if trouve is None:
        sys.exit(f"clip inconnu : {nom}")
    ranger(trouve[0], sys.stdin.buffer.read(), trouve[1])


def dans_le_budget(liste, credits):
    """Le début de la liste, sans dépasser ce nombre de crédits (None : tout)."""
    garde, cout = [], 0.0
    for c, t in liste:
        cout += len(t) * TARIF
        if credits and cout > credits:
            break
        garde.append((c, t))
    return garde


def compter(liste):
    genres = {}
    for c, t in liste:
        genres.setdefault(c.split("-")[0], []).append(len(t))
    genres["total"] = [len(t) for _, t in liste]
    for genre, l in genres.items():
        print(f"{genre:12} {len(l):5} clips {sum(l):7} caractères {sum(l) * TARIF:8.0f} crédits")


def tout_generer(cle, liste):
    """Quatre à la fois. La première erreur (crédits épuisés, clé refusée) arrête les suivantes : jamais de second essai payant."""
    arret = threading.Event()

    def un(ct):
        if arret.is_set():
            return
        try:
            generer(cle, *ct)
            print(ct[0], flush=True)
        except Exception as e:
            arret.set()
            print(f"arrêt sur {ct[0]} : {e}", file=sys.stderr, flush=True)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(un, liste))
    if arret.is_set():
        sys.exit(1)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--simuler", action="store_true")
    p.add_argument("--longs", action="store_true")
    p.add_argument("--credits", type=float)
    p.add_argument("--a-faire", metavar="FICHIER")
    p.add_argument("--ajouter", metavar="CLIP")
    a = p.parse_args()
    if a.ajouter:
        return ajouter(a.ajouter)
    liste = dans_le_budget(a_faire(a.longs), a.credits)
    if a.simuler or a.a_faire:
        compter(liste)
        if a.a_faire:
            Path(a.a_faire).write_text(json.dumps([{"clip": c, "texte": t} for c, t in liste], ensure_ascii=False, indent=1))
        return
    cle = os.environ.get("ELEVENLABS_API_KEY")
    if not cle:
        sys.exit("ELEVENLABS_API_KEY manquante : utilise --a-faire et le connecteur ElevenLabs (generations_count 1).")
    tout_generer(cle, liste)


if __name__ == "__main__":
    main()
