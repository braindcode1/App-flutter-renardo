#!/usr/bin/env python3
"""Prépare, hors ligne, une édition immuable de modèles GLB pour le site Riko.

Ne réécrit jamais un paquet déjà publié (ni les liens historiques), ne contacte
aucun CDN. Les 3 index existants et le nouveau manifeste sont copiés dans un
dossier candidat. Les nouveaux GLB restent invisibles tant que leurs paquets
n'ont pas une adresse confirmée dans atelier-paquets.json.

Exemple :
  python tool/campagne/atelier_studio.py prepare --data ../site/src/data \
    --sortie /tmp/studio-20261225-r2 --edition 20261225-r2 \
    --source eleve:/tmp/Eleves.zip --source prof:/tmp/profs \
    --source serie:/tmp/Vegefruites.zip --source compagnon:/tmp/animaux.zip
  python tool/campagne/atelier_studio.py activer --dossier /tmp/studio-20261225-r2 \
    --adresses /tmp/adresses-verifiees.json --sortie /tmp/catalogue-verifie
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import io
import json
import re
import struct
import zipfile
from pathlib import Path
from typing import Iterator
from urllib.parse import urlparse, unquote

MAX_PAQUET = 20_000_000
MAX_GLB = 200_000_000
NOMS_INDEX = ("atelier.json", "atelier-paquets.json", "atelier-titres.json")
VERSIONS = "atelier-glb-versions.json"
FAMILLES = {"eleve": (150, "glb-eleve-"), "prof": (18, "glb-prof-"),
            "compagnon": (10, "glb-compagnon-"), "serie": (163, "glb-")}
EDITION = re.compile(r"\d{8}-r[1-9][0-9]{0,3}\Z")
IDENT = re.compile(r"[a-z0-9][a-z0-9-]{0,63}\Z")
FADASSE_CLIPS = {"Repos_Flotte", "Joie", "Regard_Timide", "Curieux", "Surprise", "Cligne"}
EXTRA_ELEVES = {"arjun": "Arjun", "wei": "Wei", "yuki": "Yuki"}


def lire(p: Path):
    with p.open(encoding="utf-8") as f:
        return json.load(f)


def ecrire(p: Path, valeur) -> None:
    p.write_text(json.dumps(valeur, ensure_ascii=False, separators=(",", ":")) + "\n",
                 encoding="utf-8")


def sha(octets: bytes) -> str:
    return hashlib.sha256(octets).hexdigest()


def sources(source: Path) -> Iterator[tuple[str, bytes]]:
    """Pas d'extraction de ZIP, pas de suivi de liens arbitraires."""
    if source.is_dir():
        for p in sorted(source.glob("*.glb")):
            if p.is_symlink() or p.stat().st_size > MAX_GLB:
                raise ValueError(f"GLB non admissible : {p.name}")
            yield p.name, p.read_bytes()
    elif source.suffix.lower() == ".zip":
        with zipfile.ZipFile(source) as z:
            for info in sorted(z.infolist(), key=lambda i: i.filename):
                if not info.filename.lower().endswith(".glb"):
                    continue
                # Le pack peut avoir des sous-dossiers ; on ne les extrait jamais.
                p = Path(info.filename)
                if info.file_size > MAX_GLB or p.is_absolute() or ".." in p.parts:
                    raise ValueError(f"GLB non admissible : {p.name}")
                yield p.name, z.read(info)
    elif source.suffix.lower() == ".glb" and source.is_file():
        if source.is_symlink() or source.stat().st_size > MAX_GLB:
            raise ValueError(f"GLB non admissible : {source.name}")
        yield source.name, source.read_bytes()
    else:
        raise ValueError(f"Source inconnue : {source}")


def inspecter_glb(raw: bytes) -> dict:
    """Contrôle structure GLB 2.0, autonomie et inventaire réel des clips.

    Ne remplace pas le validateur Khronos glTF avant publication.
    """
    if len(raw) < 28 or len(raw) > MAX_GLB:
        raise ValueError("taille GLB non admise")
    magic, version, taille, json_len, json_type = struct.unpack_from("<5I", raw)
    if (magic, version, taille, json_type) != (0x46546C67, 2, len(raw), 0x4E4F534A):
        raise ValueError("en-tête GLB incohérent")
    fin = 20 + json_len
    if json_len % 4 or fin + 8 > len(raw):
        raise ValueError("chunk JSON incohérent")
    g = json.loads(raw[20:fin])
    n_bin, t_bin = struct.unpack_from("<II", raw, fin)
    if t_bin != 0x004E4942 or fin + 8 + n_bin != len(raw):
        raise ValueError("chunk BIN incohérent")
    if g.get("asset", {}).get("version") != "2.0":
        raise ValueError("version glTF invalide")
    buffers = g.get("buffers", [])
    if len(buffers) != 1 or not 0 <= n_bin - buffers[0].get("byteLength", -1) <= 3:
        raise ValueError("taille de tampon GLB incohérente")
    for item in buffers + g.get("images", []):
        if item.get("uri") and not str(item["uri"]).startswith("data:"):
            raise ValueError("ressource externe : GLB non autonome")
    if not g.get("nodes") or not g.get("meshes") or not g.get("scenes"):
        raise ValueError("modèle GLB sans scène/maillage")
    clips = [a.get("name") for a in g.get("animations", [])]
    if not clips or any(not isinstance(n, str) or not n for n in clips) or len(clips) != len(set(clips)):
        raise ValueError("animations absentes, non nommées ou dupliquées")
    return {
        "octets": len(raw), "sha256": sha(raw), "animations": clips,
        "squelettes": len(g.get("skins", [])), "maillages": len(g["meshes"]),
        "extensions": sorted(g.get("extensionsUsed", [])),
    }


def inventaire_archives(edition: str, inputs: list[str]) -> dict:
    """Inventaire privé d'archives studio existantes, sans paquets doublés,
    sans réseau ni activation. Les GLB sont lus un à un et hachés réellement.
    Une archive livrée peut ensuite servir d'entrée à prepare.
    """
    if not EDITION.fullmatch(edition):
        raise ValueError("édition invalide")
    archives, modeles, vus = [], [], set()
    for spec in inputs:
        famille, sep, chemin = spec.partition(":")
        if not sep or famille not in FAMILLES:
            raise ValueError("source doit être famille:chemin")
        minimum, prefixe = FAMILLES[famille]
        source = Path(chemin)
        if source.suffix.lower() != ".zip" or not source.is_file() or source.is_symlink():
            raise ValueError("l'inventaire exige une archive ZIP locale existante")
        empreinte = hashlib.sha256()
        with source.open("rb") as f:
            for bloc in iter(lambda: f.read(1024 * 1024), b""):
                empreinte.update(bloc)
        debut = len(modeles)
        with zipfile.ZipFile(source) as z:
            sous = [i for i in z.infolist() if i.filename.lower().endswith(".glb")]
            for info in sorted(sous, key=lambda a: a.filename):
                p = Path(info.filename); ident = p.stem
                if p.is_absolute() or ".." in p.parts or not IDENT.fullmatch(ident) or "--studio-" in ident or info.file_size > MAX_GLB:
                    raise ValueError("entrée GLB non admise")
                nom = f"{prefixe}{ident}--studio-{edition}.glb"
                if nom in vus:
                    raise ValueError(f"modèle dupliqué : {nom}")
                meta = inspecter_glb(z.read(info))  # z.read vérifie aussi le CRC de l'entrée
                fadasse = famille == "serie" and ident == "fadasse"
                if fadasse and set(meta["animations"]) != FADASSE_CLIPS:
                    raise ValueError("six clips Fadasse attendus")
                if not fadasse and (len(meta["animations"]) < minimum or (famille in ("eleve", "prof", "serie") and not meta["squelettes"])):
                    raise ValueError(f"{nom} : clips ou squelette non conformes")
                meta.update(nom=nom, famille=famille, archive=source.name, entree=info.filename, crc32=f"{info.CRC:08x}")
                modeles.append(meta); vus.add(nom)
        if len(modeles) == debut:
            raise ValueError(f"aucun GLB trouvé : {source.name}")
        archives.append(dict(famille=famille, nom=source.name, octets=source.stat().st_size, sha256=empreinte.hexdigest(), modeles=len(modeles)-debut))
    if not modeles:
        raise ValueError("au moins une archive requise")
    return dict(edition=edition, statut="inventaire-local-non-publie", publication=False,
                archives=archives, modeles=modeles, total_modeles=len(modeles),
                total_clips=sum(len(x["animations"]) for x in modeles),
                octets_glb=sum(x["octets"] for x in modeles))

def preparer(data: Path, sortie: Path, edition: str, inputs: list[str]) -> dict:
    if not EDITION.fullmatch(edition):
        raise ValueError("edition doit être AAAAMMJJ-rN (p. ex. 20261225-r2)")
    idx, adresses, titres = [lire(data / n) for n in NOMS_INDEX]
    versions = lire(data / VERSIONS) if (data / VERSIONS).exists() else {}
    noms = {e[0] for p in idx for e in p["e"]}
    noms_paquets = {p["f"] for p in idx} | set(adresses)
    modeles = []
    vus = set()
    for spec in inputs:
        famille, sep, chemin = spec.partition(":")
        if not sep or famille not in FAMILLES:
            raise ValueError(f"source doit être famille:chemin ({', '.join(FAMILLES)})")
        attendu, prefixe = FAMILLES[famille]
        n_avant = len(modeles)
        for fichier, raw in sources(Path(chemin)):
            ident = Path(fichier).stem
            if not IDENT.fullmatch(ident) or "--studio-" in ident:
                raise ValueError(f"identifiant invalide : {ident}")
            modele = f"{prefixe}{ident}.glb"
            nom = f"{prefixe}{ident}--studio-{edition}.glb"
            if nom in noms or nom in vus or nom in versions:
                raise ValueError(f"collision de version : {nom}; incrémenter l'édition")
            meta = inspecter_glb(raw)
            # Fadasse est le nuage animé par morphes et transformations, non
            # humanoïde. Exception étroite : les six vrais clips nommés sont
            # exigés et le fichier statique reste exclu. Tout autre héros
            # de série doit garder son squelette et au moins 163 gestes.
            fadasse = famille == "serie" and ident == "fadasse"
            if fadasse:
                if set(meta["animations"]) != FADASSE_CLIPS:
                    raise ValueError(f"{nom} : six clips Fadasse attendus")
            else:
                if len(meta["animations"]) < attendu:
                    raise ValueError(f"{nom} : {len(meta['animations'])} animations, minimum {attendu}")
                if famille in ("eleve", "prof", "serie") and not meta["squelettes"]:
                    raise ValueError(f"{nom} : squelette absent")
            title = titres.get(modele, "")
            if title:
                title = (title.split(" : ", 1)[1] if " : " in title else
                         re.sub(r", personnage 3D, \d+ animations$", "", title))
            elif famille == "eleve":
                title = EXTRA_ELEVES.get(ident, ident.capitalize()) + ", élève"
            else:
                title = ident.replace("-", " ").capitalize()
            comp = gzip.compress(raw, compresslevel=6, mtime=0)
            if len(comp) > MAX_PAQUET:
                raise ValueError(f"{nom} seul dépasse 20 Mo compressés")
            meta.update({"modele": modele, "edition": edition, "famille": famille,
                         "titre": title})
            modeles.append((nom, comp, meta))
            vus.add(nom)
        if len(modeles) == n_avant:
            raise ValueError(f"aucun GLB trouvé : {chemin}")
    if not modeles:
        raise ValueError("au moins une source GLB est nécessaire")

    # Ne toucher à rien avant d'avoir validé toutes les entrées.
    sortie.mkdir(parents=True, exist_ok=False)
    (sortie / "paquets").mkdir()
    candidat = sortie / "candidat"
    candidat.mkdir()
    paquet, entrees, paquets = io.BytesIO(), [], []
    def finir() -> None:
        nonlocal paquet, entrees
        if not entrees:
            return
        octets = paquet.getvalue()
        empreinte = sha(octets)
        nom = f"atelier-studio-{edition}-{len(paquets)+1:03d}-{empreinte[:12]}.bin"
        if nom in noms_paquets:
            raise ValueError(f"paquet déjà enregistré : {nom}")
        (sortie / "paquets" / nom).write_bytes(octets)
        idx.append({"f": nom, "e": entrees})
        paquets.append({"nom": nom, "octets": len(octets), "sha256": empreinte,
                        "fichiers": len(entrees)})
        paquet, entrees = io.BytesIO(), []

    for nom, comp, meta in sorted(modeles, key=lambda a: a[0]):
        if paquet.tell() + len(comp) > MAX_PAQUET:
            finir()
        paquet.write(comp)
        entrees.append([nom, len(comp), meta["octets"]])
        versions[nom] = meta
        titres[nom] = f"Modèle 3D Studio ({len(meta['animations'])} animations) : {meta['titre']}"
    finir()
    for n, val in zip(NOMS_INDEX, (idx, adresses, titres)):
        ecrire(candidat / n, val)
    ecrire(candidat / VERSIONS, versions)
    publication = {"edition": edition, "modeles": len(modeles), "paquets": paquets,
                   "octets_glb": sum(m["octets"] for _, _, m in modeles),
                   "octets_paquets": sum(p["octets"] for p in paquets)}
    ecrire(sortie / "publication.json", publication)
    return publication


def adresse_valable(a: str) -> bool:
    # CDN Lovable (chemin relatif) ou URL HTTPS stable, sans identifiant secret.
    if not isinstance(a, str):
        return False
    if a.startswith("/__l5e/assets-v1/"):
        return bool(re.fullmatch(r"/__l5e/assets-v1/[a-zA-Z0-9._/-]+", a)) and ".." not in a
    u = urlparse(a)
    return (u.scheme == "https" and bool(u.netloc) and not u.username and not u.password
            and not u.query and not u.fragment)


def activer(dossier: Path, adresses_fichier: Path, sortie: Path) -> None:
    publication = lire(dossier / "publication.json")
    nouvelles = lire(adresses_fichier)
    noms = {p["nom"] for p in publication["paquets"]}
    if not isinstance(nouvelles, dict) or set(nouvelles) != noms:
        raise ValueError("la liste d'adresses doit correspondre exactement aux nouveaux paquets")
    if (any(not adresse_valable(a) or Path(unquote(urlparse(a).path)).name != nom
            for nom, a in nouvelles.items()) or len(set(nouvelles.values())) != len(noms)):
        raise ValueError("adresses de paquets invalides ou dupliquées")
    candidat = dossier / "candidat"
    anciennes = lire(candidat / "atelier-paquets.json")
    if noms & set(anciennes) or set(nouvelles.values()) & set(anciennes.values()):
        raise ValueError("adresse/nom déjà publié : ne pas écraser un paquet historique")
    idx = {p["f"]: p["e"] for p in lire(candidat / "atelier.json")}
    versions = lire(candidat / VERSIONS)
    for p in publication["paquets"]:
        fichier = dossier / "paquets" / p["nom"]
        raw = fichier.read_bytes()
        if len(raw) != p["octets"] or sha(raw) != p["sha256"]:
            raise ValueError(f"paquet local modifié : {p['nom']}")
        debut = 0
        entrees = idx.get(p["nom"], [])
        if len(entrees) != p["fichiers"]:
            raise ValueError(f"index incomplet : {p['nom']}")
        for nom, n, reelle in entrees:
            meta = versions.get(nom, {})
            if not isinstance(n, int) or n <= 0 or debut + n > len(raw):
                raise ValueError(f"plage invalide : {nom}")
            glb = gzip.decompress(raw[debut:debut + n])
            if len(glb) != reelle or meta.get("octets") != reelle or sha(glb) != meta.get("sha256"):
                raise ValueError(f"GLB altéré : {nom}")
            if meta.get("edition") != publication["edition"] or inspecter_glb(glb)["animations"] != meta.get("animations"):
                raise ValueError(f"manifeste incohérent : {nom}")
            debut += n
        if debut != len(raw):
            raise ValueError(f"index incomplet : {p['nom']}")
    sortie.mkdir(parents=True, exist_ok=False)
    for n in (*NOMS_INDEX, VERSIONS):
        contenu = lire(candidat / n)
        if n == "atelier-paquets.json":
            contenu.update(nouvelles)
        ecrire(sortie / n, contenu)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    subs = parser.add_subparsers(dest="action", required=True)
    p = subs.add_parser("prepare")
    p.add_argument("--data", type=Path, required=True)
    p.add_argument("--sortie", type=Path, required=True)
    p.add_argument("--edition", required=True)
    p.add_argument("--source", action="append", required=True)
    inv = subs.add_parser("inventaire")
    inv.add_argument("--edition", required=True)
    inv.add_argument("--source", action="append", required=True)
    inv.add_argument("--sortie", type=Path, required=True)
    p = subs.add_parser("activer")
    p.add_argument("--dossier", type=Path, required=True)
    p.add_argument("--adresses", type=Path, required=True)
    p.add_argument("--sortie", type=Path, required=True)
    args = parser.parse_args()
    try:
        if args.action == "prepare":
            print(json.dumps(preparer(args.data, args.sortie, args.edition, args.source), ensure_ascii=False, indent=2))
        elif args.action == "inventaire":
            if args.sortie.exists():
                raise ValueError("ne pas écraser un inventaire")
            result = inventaire_archives(args.edition, args.source)
            ecrire(args.sortie, result)
            print(json.dumps({k:v for k,v in result.items() if k != "modeles"}, ensure_ascii=False))
        else:
            activer(args.dossier, args.adresses, args.sortie)
            print("Catalogue local activé. Aucun déploiement effectué.")
    except (ValueError, OSError, zipfile.BadZipFile) as exc:
        parser.exit(1, f"Erreur : {exc}\n")


if __name__ == "__main__":
    main()
