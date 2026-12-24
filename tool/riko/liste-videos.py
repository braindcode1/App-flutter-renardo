"""Met les vidéos de la version « videos-riko » dans les listes de l'application : python3 tool/riko/liste-videos.py
Leçons (lecon-<num>-<prof>.mp4) → assets/data/videos-cours.json ; tutoriels (tuto-<jeu>.mp4) → assets/data/tutos-jeux.json.
Une vidéo absente de la version garde son ancienne adresse. Taille et empreinte viennent de GitHub ; la durée d'un tutoriel, de ffprobe.
"""
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

R = Path(__file__).resolve().parents[2]
DEPOT = 'braindcode1/App-flutter-renardo'


def fichiers():
    api = lambda chemin: json.loads(subprocess.run(['gh', 'api', chemin], capture_output=True, text=True, check=True).stdout)
    tout = []
    for v in api(f'repos/{DEPOT}/releases?per_page=100'):
        page = 1
        while v['tag_name'] in ('videos-riko', 'videos-riko-2') and (lot := api(f"repos/{DEPOT}/releases/{v['id']}/assets?per_page=100&page={page}")):
            tout += lot
            page += 1
    return [a for a in tout if a['state'] == 'uploaded' and (a.get('digest') or '').startswith('sha256:')]


def fiche(a):
    return {'chemin': a['browser_download_url'], 'taille': a['size'], 'sha256': a['digest'][7:]}


def duree(url):
    return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', url], capture_output=True, text=True, check=True, timeout=90).stdout))


def ecrire(nom, d):
    lignes = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in d['videos'].items())
    (R / 'assets/data' / nom).write_text(f'{{\n "site": {json.dumps(d["site"])},\n "videos": {{\n{lignes}\n }}\n}}\n')


if __name__ == '__main__':
    lecons, tutos = (json.loads((R / 'assets/data' / n).read_text()) for n in ('videos-cours.json', 'tutos-jeux.json'))
    voulu = dict(l.split() for l in (R / 'tool/riko/lots/profs.txt').read_text().splitlines() if l.strip())
    nl = 0
    films = []
    for a in fichiers():
        if m := re.fullmatch(r'lecon-(\d+)-(\w+)\.mp4', a['name']):
            if voulu.get(m[1], m[2]) != m[2]:
                continue  # un essai avec un autre personnage
            if a['size'] > 5e6:
                print(f"{a['name']} : {a['size'] / 1e6:.1f} Mo, à compresser (tool/COMPRESSION.md)")
                continue
            avant = lecons['videos'].get(m[1], {})
            lecons['videos'][m[1]] = {**fiche(a), **({'duree': avant['duree']} if 'duree' in avant else {}), 'prof': m[2]}
            nl += 1
        elif m := re.fullmatch(r'tuto-([a-z0-9-]+)\.mp4', a['name']):
            films.append((m[1], fiche(a)))
    with ThreadPoolExecutor(6) as p:
        for (j, f), s in zip(films, p.map(lambda x: duree(x[1]['chemin']), films)):
            if s < 12:
                print(f'tuto-{j} : {s} s, coupé, à refaire')
            else:
                tutos['videos'][j] = {**f, 'duree': s}
    lecons['videos'] = dict(sorted(lecons['videos'].items(), key=lambda x: int(x[0])))
    ecrire('videos-cours.json', lecons)
    ecrire('tutos-jeux.json', tutos)
    print(f"{nl} leçons sur {len(lecons['videos'])}, {len(films)} tutoriels sur {len(tutos['videos'])}")
    print('leçons encore avec Renardeau :', ' '.join(k for k, v in lecons['videos'].items() if 'prof' not in v))
    print('tutoriels encore avec Renardeau :', ' '.join(k for k, v in tutos['videos'].items() if not v['chemin'].startswith('https')))
