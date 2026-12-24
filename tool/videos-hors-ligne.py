"""Vidéos de la version sans Internet : python3 tool/videos-hors-ligne.py  → assets/videos-cours/lecon-<n>.mp4 et tuto-<jeu>.mp4

Celles de assets/data/videos-cours.json et tutos-jeux.json, en copies HEVC environ 40 % plus légères : même image, même durée. Les copies
sont gardées dans la version GitHub « videos-legeres » (paquets de vidéos et liste.json, rangée par empreinte de l'original ; les 654 premières sont dans tool/videos-legeres.json) ; les originaux
en ligne ne changent jamais. Une vidéo qui n'a pas encore de copie est compressée ici : les agents n'ont rien à faire pour cela.
À lancer avant `flutter build … --flavor horsligne`. S'arrête en erreur s'il manque une vidéo ou si l'ensemble est trop lourd.
  --envoyer      range les nouvelles copies dans la version GitHub (il faut `gh` et le droit d'écrire)
  --minutes 15   temps donné à la compression ; ensuite les originaux sont pris tels quels, et la prochaine construction continue
"""
import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SORTIE, D = RACINE / 'assets/videos-cours', RACINE / 'build/videos-legeres'
DEPOT = 'braindcode1/App-flutter-renardo'
BASE = RACINE / 'tool/videos-legeres.json'
COPIES = f'https://github.com/{DEPOT}/releases/download/videos-legeres/'
QUALITE = {'lecon': '33', 'tuto': '32'}  # plus grand = plus léger
PAR_PAQUET, LIMITE = 100, 1_900_000_000  # GitHub refuse un fichier de plus de 2 Gio, et l'application pèse 240 Mo sans ses vidéos


def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()


def telecharger(url, empreinte, f):
    erreur = None
    for essai in range(4):
        try:
            # le site refuse le nom de programme par défaut de Python
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Renardeau'}), timeout=120) as r, f.open('wb') as s:
                shutil.copyfileobj(r, s)
            if sha(f) == empreinte:
                return
            erreur = 'empreinte différente'
        except OSError as e:
            erreur = e
        time.sleep(2 * (essai + 1))
    f.unlink(missing_ok=True)
    raise RuntimeError(f'{url} : {erreur}')


def avec_base(liste):
    """La liste du projet (les 654 premières copies) complétée par celle qui est en ligne (les suivantes)."""
    base = json.loads(BASE.read_text())
    return {k: base[k] | liste[k] for k in ('paquets', 'videos')}


def liste_en_ligne():
    try:
        with urllib.request.urlopen(COPIES + 'liste.json', timeout=60) as r:
            return avec_base(json.load(r))
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return avec_base({'paquets': {}, 'videos': {}})
        raise


def duree(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))


def alleger(genre, original, f):
    """Une copie HEVC ; l'original s'il n'y a rien à gagner."""
    t = f.with_suffix('.encours.mp4')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', original, '-c:v', 'libx265', '-crf', QUALITE[genre], '-preset', 'medium', '-pix_fmt', 'yuv420p', '-tag:v', 'hvc1',
                    '-x265-params', 'log-level=error', '-c:a', 'aac', '-b:a', '56k', '-ac', '1', '-movflags', '+faststart', t], check=True)
    if abs(duree(t) - duree(original)) > .2:
        raise RuntimeError(f'{original.name} : la copie n’a pas la même durée')
    if t.stat().st_size > original.stat().st_size * .95:
        shutil.copyfile(original, t)
    t.replace(f)


def prendre(v, fin):
    """La copie légère d'une vidéo sans copie en ligne (faite ici), ou l'original si le temps est écoulé."""
    genre, nom, url, source = v
    copie, original = D / f'{nom}-{source[:12]}.mp4', D / f'{nom}-{source[:12]}.original'
    if not copie.exists():
        telecharger(url, source, original)
        if time.time() > fin:
            original.replace(SORTIE / f'{nom}.mp4')
            return None
        alleger(genre, original, copie)
        original.unlink()
        print(nom, 'allégée', flush=True)
    shutil.copyfile(copie, SORTIE / f'{nom}.mp4')
    return nom, source, copie


def envoyer(faites):
    gh = lambda *a: subprocess.run(['gh', *a, '-R', DEPOT], check=True)
    vue = subprocess.run(['gh', 'release', 'view', 'videos-legeres', '-R', DEPOT, '--json', 'assets', '-q', '.assets[].name'], capture_output=True, text=True)
    if vue.returncode:
        gh('release', 'create', 'videos-legeres', '--prerelease', '--title', 'Copies légères des vidéos (version sans Internet)',
           '--notes', 'Écrit par tool/videos-hors-ligne.py. Ne rien y ranger à la main : voir tool/COMPRESSION.md.')
    # lue une seule fois : juste après un envoi, GitHub rend encore l'ancienne liste, et les paquets précédents seraient oubliés
    liste = avec_base({'paquets': {}, 'videos': {}})
    if 'liste.json' in vue.stdout.split():
        liste = avec_base(json.loads(subprocess.check_output(['gh', 'release', 'download', 'videos-legeres', '-R', DEPOT, '-p', 'liste.json', '-O', '-'])))
    for i in range(0, len(faites), PAR_PAQUET):
        lot = faites[i:i + PAR_PAQUET]
        z = D / 'paquet.zip'
        with zipfile.ZipFile(z, 'w', zipfile.ZIP_STORED) as p:
            for _, source, f in lot:
                p.write(f, f'{source}.mp4')
        paquet = z.replace(D / f'paquet-{sha(z)[:12]}.zip')
        gh('release', 'upload', 'videos-legeres', str(paquet), '--clobber')
        liste['paquets'][paquet.name] = sha(paquet)
        liste['videos'].update({source: {'paquet': paquet.name, 'nom': nom, 'taille': f.stat().st_size, 'sha256': sha(f)} for nom, source, f in lot})
        (D / 'liste.json').write_text(json.dumps(liste, indent=0))
        gh('release', 'upload', 'videos-legeres', str(D / 'liste.json'), '--clobber')
        paquet.unlink()


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--envoyer', action='store_true')
    p.add_argument('--minutes', type=float, default=15)
    p.add_argument('--ensemble', type=int, default=3, help='compressions en même temps')
    o = p.parse_args()
    D.mkdir(parents=True, exist_ok=True)
    SORTIE.mkdir(parents=True, exist_ok=True)
    videos = []
    for genre, f in (('lecon', 'videos-cours.json'), ('tuto', 'tutos-jeux.json')):
        j = json.loads((RACINE / 'assets/data' / f).read_text())
        videos += [(genre, f'{genre}-{cle}', urllib.parse.urljoin(j['site'], v['chemin']), v['sha256']) for cle, v in j['videos'].items()]
    erreurs = [f'{f.name} : dans aucune des deux listes, à retirer' for f in SORTIE.glob('*.mp4') if f.stem not in {v[1] for v in videos}]
    liste = liste_en_ligne()
    connues = {v[3]: v for v in videos if v[3] in liste['videos']}
    # les copies déjà en ligne, paquet par paquet
    for paquet in sorted({liste['videos'][s]['paquet'] for s in connues}):
        ici = {s: v for s, v in connues.items() if liste['videos'][s]['paquet'] == paquet}
        bonne = lambda s, v: (f := SORTIE / f'{v[1]}.mp4').exists() and sha(f) == liste['videos'][s]['sha256']
        if all(bonne(s, v) for s, v in ici.items()):
            continue
        telecharger(COPIES + paquet, liste['paquets'][paquet], D / paquet)
        with zipfile.ZipFile(D / paquet) as z:
            for s, v in ici.items():
                (SORTIE / f'{v[1]}.mp4').write_bytes(z.read(f'{s}.mp4'))
                if not bonne(s, v):
                    erreurs.append(f'{v[1]} : copie abîmée dans {paquet}')
        (D / paquet).unlink()
    # les nouvelles
    nouvelles, fin = [v for v in videos if v[3] not in connues], time.time() + 60 * o.minutes
    with ThreadPoolExecutor(o.ensemble) as t:
        faites = [x for x in t.map(lambda v: prendre(v, fin), nouvelles) if x]
    if o.envoyer and faites:
        envoyer(faites)
    total = sum(f.stat().st_size for f in SORTIE.glob('*.mp4'))
    print(f'{len(videos)} vidéos, {total / 1e6:.0f} Mo ; {len(connues)} copies en ligne, {len(faites)} faites ici, {len(nouvelles) - len(faites)} sans copie')
    if total > LIMITE - 240_000_000:
        erreurs.append(f'{total / 1e6:.0f} Mo de vidéos : trop pour un seul APK. Voir tool/COMPRESSION.md.')
    sys.exit('\n'.join(erreurs) or None)


if __name__ == '__main__':
    main()
