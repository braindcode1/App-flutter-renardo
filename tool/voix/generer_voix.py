"""Voix de Renardeau (ElevenLabs, voix « Simon - Voix Radio », modèle eleven_v4) pour les clips qui manquent.

Ordre : cours-N (leçons 297 à 406, texte = a.parole avec « IA » → « I.A. »), jeu-<id> (jeux du catalogue sans voix,
texte = la règle du jeu), salle-<id> (salles des nouvelles matières, texte = la présentation de la matière).

  python3 tool/voix/generer_voix.py --simuler          # liste les clips à faire, le nombre de caractères, sans rien appeler
  python3 tool/voix/generer_voix.py                    # génère avec ELEVENLABS_API_KEY (jamais écrite dans un fichier)
  python3 tool/voix/generer_voix.py --a-faire f.json   # écrit la liste à faire (pour passer par le connecteur ElevenLabs)
  python3 tool/voix/generer_voix.py --ajouter clip fichier.mp3   # range un MP3 reçu (conversion + index.json)

Un clip déjà présent (fichier et entrée d'index) est sauté : relancer reprend là où une coupure a arrêté le travail.
Les MP3 sont ramenés au format des autres voix : 64 kbit/s, mono, 44,1 kHz.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
VOIX = RACINE / "assets/voix"
INDEX = VOIX / "index.json"
VOICE_ID = "mvhJVdVoTWVUtL4keT7W"  # Simon - Voix Radio
MODELE = "eleven_v4"
SALLES_V3 = ["logique", "apprendre", "securite", "argent", "cuisine", "contes"]


def lire_index():
    return json.loads(INDEX.read_text()) if INDEX.exists() else {}


def ecrire_index(idx):
    brut = INDEX.read_text() if INDEX.exists() else ""
    sortie = json.dumps(idx, ensure_ascii=False, indent=1)
    INDEX.write_text(sortie + ("\n" if brut.endswith("\n") else ""))


def dart_chaine(s):
    return s[1:-1].replace("\\'", "'").replace('\\"', '"')


def clips_voulus():
    d = json.loads((RACINE / "assets/data/ia-enfants.json").read_text())
    voulus = []
    for a in sorted(d["activites"], key=lambda a: a["num"]):
        if 297 <= a["num"] <= 406:
            parole = f"{a.get('bulle', '')} {a.get('voix', '')}".strip()
            voulus.append((f"cours-{a['num']:02d}", parole.replace("IA", "I.A.")))
    cat = (RACINE / "lib/jeux/catalogue.dart").read_text()
    for jid, regle in re.findall(r"Jeu\(id: '([^']+)'.*?regle: (\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*')", cat):
        voulus.append((f"jeu-{jid}", dart_chaine(regle).replace("IA", "I.A.")))
    pres = {m["id"]: m["presentation"] for m in d["matieres"]}
    for s in SALLES_V3:
        if s in pres:
            voulus.append((f"salle-{s}", pres[s].replace("IA", "I.A.")))
    return voulus


def a_faire():
    idx = lire_index()
    return [(c, t) for c, t in clips_voulus() if not (c in idx and (VOIX / f"{c}.mp3").exists())]


def ranger(clip, mp3_source, texte):
    """Convertit au format des voix existantes, puis inscrit le clip dans index.json."""
    sortie = VOIX / f"{clip}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3_source), "-ac", "1", "-ar", "44100", "-b:a", "64k", str(sortie)], check=True)
    idx = lire_index()
    idx[clip] = texte
    ecrire_index(idx)


def generer(cle, clip, texte):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128"
    corps = json.dumps({"text": texte, "model_id": MODELE, "language_code": "fr"}).encode()
    req = urllib.request.Request(url, data=corps, headers={"xi-api-key": cle, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    with urllib.request.urlopen(req, timeout=120) as r, tempfile.NamedTemporaryFile(suffix=".mp3") as f:
        f.write(r.read())
        f.flush()
        ranger(clip, f.name, texte)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--simuler", action="store_true")
    p.add_argument("--a-faire", metavar="FICHIER")
    p.add_argument("--ajouter", nargs=2, metavar=("CLIP", "MP3"))
    a = p.parse_args()
    if a.ajouter:
        textes = dict(clips_voulus())
        clip, mp3 = a.ajouter
        if clip not in textes:
            sys.exit(f"clip inconnu : {clip}")
        return ranger(clip, mp3, textes[clip])
    liste = a_faire()
    if a.simuler or a.a_faire:
        for genre in ("cours", "jeu", "salle"):
            l = [t for c, t in liste if c.startswith(genre + "-")]
            print(f"{genre:6} {len(l):4} clips {sum(map(len, l)):7} caractères")
        print(f"total  {len(liste):4} clips {sum(len(t) for _, t in liste):7} caractères ({MODELE}, voix {VOICE_ID})")
        if a.a_faire:
            Path(a.a_faire).write_text(json.dumps([{"clip": c, "texte": t} for c, t in liste], ensure_ascii=False, indent=1))
        return
    cle = os.environ.get("ELEVENLABS_API_KEY")
    if not cle:
        sys.exit("ELEVENLABS_API_KEY manquante : utilise --a-faire et le connecteur ElevenLabs (generations_count 1).")
    for i, (clip, texte) in enumerate(liste, 1):
        generer(cle, clip, texte)
        print(f"{i}/{len(liste)} {clip}", flush=True)


if __name__ == "__main__":
    main()
