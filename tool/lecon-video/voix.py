"""Voix de Simon pour une leçon : un seul enregistrement ElevenLabs par leçon, découpé ensuite en scènes.

  python3 tool/lecon-video/voix.py texte 12      # le texte à donner à ElevenLabs (scènes séparées, balises comprises)
  python3 tool/lecon-video/voix.py importer 12 <gen_scene1>,<gen_scene2>,…
        # retrouve le résultat de creative_get_flow_run_status dans l'historique de la session Claude Code
        # (~/.claude/projects/**), télécharge scene-N.mp3 et écrit voix/mots.json (temps mot à mot)

Voix : Simon (voice_id mvhJVdVoTWVUtL4keT7W), modèle eleven_v4, generations_count 1, UN APPEL PAR SCÈNE : ElevenLabs ne
donne les temps des mots que pour les enregistrements courts (une leçon entière d'un seul tenant revient sans eux).
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ICI = Path(__file__).resolve().parent
SIMON = "mvhJVdVoTWVUtL4keT7W"
PONCT = re.compile(r"^[!?:;,.…«»\"'()\-–—]+$")


def scenes(num):
    return json.loads((ICI / str(num) / "storyboard.json").read_text())["scenes"]


def jetons(texte):
    return [t for t in texte.split() if not t.startswith("[") and not PONCT.match(t)]


def cmd_texte(num):
    t = "\n\n".join(s["texte"] for s in scenes(num))
    (ICI / str(num) / "voix").mkdir(parents=True, exist_ok=True)
    (ICI / str(num) / "voix" / "texte.txt").write_text(t + "\n")
    print(t)


def trouver(gid):
    """Le JSON de statut qui contient ce generation_id avec ses mots (résultat d'outil enregistré par Claude Code)."""
    racines = [Path.home() / ".claude/projects"]
    candidats = sorted((f for r in racines for f in r.rglob("*") if f.is_file() and f.suffix in (".txt", ".json", ".jsonl")),
                       key=lambda f: f.stat().st_mtime, reverse=True)
    for f in candidats:
        try:
            brut = f.read_text(errors="ignore")
        except OSError:
            continue
        if gid not in brut or '"words"' not in brut and '\\"words\\"' not in brut:
            continue
        morceaux = [brut] if f.suffix != ".jsonl" else [l for l in brut.splitlines() if gid in l]
        for m in morceaux:
            for d in _objets(m):
                if isinstance(d, dict) and "media" in d:
                    media = {x["generation_id"]: x for x in d["media"]}
                    liens = {x["generation_id"]: x for x in d.get("generation_links", [])}
                    if gid in media and media[gid].get("words"):
                        return media[gid], liens.get(gid, {})
    sys.exit(f"résultat introuvable pour {gid} : appeler creative_get_flow_run_status jusqu'à all_completed, puis relancer")


def _objets(texte):
    """Tous les objets JSON d'un texte, y compris ceux rangés en chaîne dans une ligne d'historique."""
    try:
        racine = json.loads(texte)
    except ValueError:
        return
    pile = [racine]
    while pile:
        d = pile.pop()
        if isinstance(d, dict):
            yield d
            pile.extend(d.values())
        elif isinstance(d, list):
            pile.extend(d)
        elif isinstance(d, str) and d[:1] in "{[" and '"words"' in d:
            try:
                pile.append(json.loads(d))
            except ValueError:
                pass


def mots_prononces(media):
    """Mots prononcés (balises retirées), ponctuation recollée au mot précédent."""
    mots, ouvrant = [], ""
    for w in media["words"]:
        t = w["text"].strip()
        if not t or t.startswith("["):
            continue
        if t == "«":  # guillemet ouvrant : il va avec le mot suivant
            ouvrant = "«\u00a0"
            continue
        if PONCT.match(t) and mots:
            mots[-1][0] += (" " if t in "!?:;»" else "") + t
            continue
        mots.append([ouvrant + t, round(w["start"], 3), round(w["end"], 3)])
        ouvrant = ""
    return mots


def cmd_importer(num, ids):
    ids = ids.split(",")
    sc = scenes(num)
    if len(ids) != len(sc):
        sys.exit(f"{len(ids)} enregistrements pour {len(sc)} scènes")
    dossier = ICI / str(num) / "voix"
    dossier.mkdir(parents=True, exist_ok=True)
    sortie, ecarts = {}, []
    for k, (gid, s) in enumerate(zip(ids, sc), 1):
        media, lien = trouver(gid)
        url = lien.get("fallback_download_url") or lien.get("download_url") or media.get("url")
        subprocess.run(["curl", "-sfL", "-o", str(dossier / f"scene-{k}.mp3"), url], check=True)
        mots = mots_prononces(media)
        if len(mots) != len(jetons(s["texte"])):
            ecarts.append(f"scène {k} : {len(mots)} mots dits, {len(jetons(s['texte']))} écrits")
        sortie[str(k)] = mots
    (dossier / "mots.json").write_text(json.dumps(sortie, ensure_ascii=False, separators=(",", ":")))
    print(f"leçon {num} : {len(sc)} scènes → {dossier}" + ("".join("\n  ⚠ " + e for e in ecarts)))


if __name__ == "__main__":
    c, num = sys.argv[1], sys.argv[2]
    cmd_texte(num) if c == "texte" else cmd_importer(num, sys.argv[3])
