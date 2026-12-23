"""Lance pipeline_jeux.py sur un lot de GLB, un processus Blender sans fenêtre par modèle, en parallèle.
Usage : python lancer_lot.py <dossier_source> <dossier_sortie> [--jobs 6] [--options '{"ao_min":0.75}'] [relatifs...]"""
import os, sys, json, subprocess, argparse
from concurrent.futures import ThreadPoolExecutor

BLENDER = r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIERS = ['circuit', 'objets', 'objets-anim', 'animaux']
OPTIONS_PAR_DOSSIER = {
    'objets': {'ao_min': 0.78, 'secondaire': False, 'transfert_normales': True, 'ratio': 0.75},        # objets texturés : ombre déjà peinte dans la texture
    'objets-anim': {'ratio': 0.35, 'seuil': 500},             # compagnons : sphères très fines, même rendu à 35 %
    'animaux': {'ratio': 0.35, 'seuil': 500},
}


def un(src, dst, rap, opts):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    os.makedirs(os.path.dirname(rap), exist_ok=True)
    with open(rap + '.log', 'w', encoding='utf-8', errors='replace') as log:
        subprocess.run([BLENDER, '-b', '--factory-startup', '-P', os.path.join(ICI, 'pipeline_jeux.py'), '--', src, dst, rap, json.dumps(opts)],
                       stdout=log, stderr=subprocess.STDOUT, timeout=900)
    try:
        return json.load(open(rap, encoding='utf-8'))
    except Exception as e:
        return {'modele': src, 'erreur': 'pas de rapport %r' % e}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--jobs', type=int, default=6)
    ap.add_argument('--options', default='{}'); ap.add_argument('liste', nargs='*')
    a = ap.parse_intermixed_args()
    liste = a.liste or [f'{d}/{f}' for d in DOSSIERS for f in sorted(os.listdir(os.path.join(a.src, d))) if f.endswith('.glb')]
    base = json.loads(a.options)
    taches = []
    with ThreadPoolExecutor(a.jobs) as ex:
        for r in liste:
            opts = dict(OPTIONS_PAR_DOSSIER.get(r.split('/')[0], {}), **base)
            taches.append((r, ex.submit(un, os.path.join(a.src, r), os.path.join(a.dst, r), os.path.join(a.dst, '_rapports', r.replace('/', '__') + '.json'), opts)))
        res = {}
        for r, t in taches:
            res[r] = t.result()
            print(r, 'ERREUR ' + res[r]['erreur'] if 'erreur' in res[r] else res[r].get('triangles'), flush=True)
    json.dump(res, open(os.path.join(a.dst, '_rapport.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
