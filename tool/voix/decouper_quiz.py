"""Voix des « Vrai ou faux » : un enregistrement ElevenLabs par leçon, découpé en phrases (quiz-NNN-K).

  python3 tool/voix/decouper_quiz.py textes 37 38 …      # les textes à envoyer, un par leçon (JSON, pour une liste du connecteur)
  python3 tool/voix/decouper_quiz.py ranger statut.json …  # découpe et range les résultats de creative_get_flow_run_status

Chaque coupe se fait au milieu du plus long silence entre deux phrases, jamais dans un mot. Une leçon dont les mots
rendus ne sont pas ceux demandés est refusée en entier. Relancer ne refait que les phrases qui manquent, sans rien payer.
Lancer ensuite tool/bouches.py (lèvres).
"""
import json
import re
import subprocess
import sys
import tempfile
from array import array
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import generer_voix as gv

HZ = 16000
PAS = HZ // 100  # une mesure de volume toutes les 10 ms


def a_dire(texte):
    """Le même texte avec les signes de calcul en toutes lettres : la voix les lit alors sans hésiter."""
    for signe, mot in ((" - ", " moins "), (" + ", " plus "), (" = ", " égale "), ("4 × 4", "quatre par quatre"), (" × ", " fois ")):
        texte = texte.replace(signe, mot)
    return re.sub(r"\b1 €", "1 euro", texte).replace(" €", " euros")


def phrases():
    lecons = {}
    for clip, texte in gv.a_faire():
        if clip.startswith("quiz-"):
            lecons.setdefault(int(clip.split("-")[1]), []).append((clip, texte))
    return lecons


def prompt(liste):
    return "\n\n".join(a_dire(t) for _, t in liste)


def lettres(s):
    return re.sub(r"\W+", "", s.lower())


def bornes(mots, liste):
    """Indices du premier et du dernier mot de chaque phrase, ou None si les mots dits ne sont pas ceux écrits."""
    sortie, i = [], 0
    for _, texte in liste:
        voulu, dit, debut = lettres(a_dire(texte)), "", i
        while i < len(mots) and len(dit) < len(voulu):
            dit += lettres(mots[i]["text"])
            i += 1
        if dit != voulu:
            return None
        sortie.append((debut, i - 1))
    return sortie if i == len(mots) else None


def volumes(fichier):
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", fichier, "-ac", "1", "-ar", str(HZ), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    s = array("h", brut)
    return [max(map(abs, s[k:k + PAS]), default=0) for k in range(0, len(s), PAS)]


def silence(vol, debut, fin, seuil):
    """Le plus long passage sous le seuil entre deux instants (en centièmes), ou None."""
    meilleur, depart = (0, 0), None
    for k in range(debut, fin + 1):
        if k < fin and k < len(vol) and vol[k] < seuil:
            depart = k if depart is None else depart
        elif depart is not None:
            meilleur = max(meilleur, (k - depart, depart))
            depart = None
    return (meilleur[1], meilleur[1] + meilleur[0]) if meilleur[0] >= 8 else None


def decouper(media, lien, liste):
    mots = [w for w in media["words"] if lettres(w["text"])]  # sans les guillemets seuls
    b = bornes(mots, liste)
    if b is None:
        return f"{liste[0][0]} : mots différents du texte, leçon refusée"
    with tempfile.TemporaryDirectory() as d:
        source = Path(d) / "source.mp3"
        subprocess.run(["curl", "-sfL", "--proto", "=https", "-o", source, lien], check=True)
        vol = volumes(source)
        seuil = max(vol) * 0.03
        coupes = [(0, 0)]
        for (_, dernier), (premier, _) in zip(b, b[1:]):
            de, a = int(mots[dernier]["start"] * 100) + 10, int(mots[premier]["start"] * 100) + 15
            s = silence(vol, de, a, seuil) or silence(vol, de, a + 25, seuil)  # le mot suivant est parfois daté trop tôt
            if s is None:
                return f"{liste[0][0]} : pas de silence net entre deux phrases, leçon refusée"
            coupes.append(s)
        coupes.append((len(vol), len(vol)))
        for (clip, texte), (_, avant), (apres, suite) in zip(liste, coupes, coupes[1:]):
            debut, fin = max(0, avant - 6), min(len(vol), apres + min(12, (suite - apres) // 2))
            morceau = Path(d) / "morceau.mp3"
            duree = (fin - debut) / 100
            fondu = f"afade=t=in:d=0.02,afade=t=out:st={max(0, duree - 0.04):.2f}:d=0.04,apad=pad_dur=0.1"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{debut / 100}", "-t", f"{duree}", "-i", source, "-af", fondu, "-b:a", "128k", morceau], check=True)
            gv.ranger(clip, morceau.read_bytes(), texte)
    return None


def ranger(fichiers):
    lecons = {prompt(l): l for l in phrases().values()}
    travail = {}
    for f in fichiers:
        statut = json.loads(Path(f).read_text())
        liens = {x["generation_id"]: x["download_url"] for x in statut["generation_links"]}
        for m in statut["media"]:
            if m["prompt"] in lecons and m.get("words"):
                travail[m["prompt"]] = (m, liens[m["generation_id"]], lecons[m["prompt"]])
    with ThreadPoolExecutor(4) as pool:
        refus = [r for r in pool.map(lambda t: decouper(*t), travail.values()) if r]
    print(f"{len(travail) - len(refus)} leçons rangées", *refus, sep="\n")


if __name__ == "__main__":
    if sys.argv[1] == "textes":
        toutes = phrases()
        print(json.dumps([{"text": prompt(toutes[int(n)])} for n in sys.argv[2:]], ensure_ascii=False))
    else:
        ranger(sys.argv[2:])
