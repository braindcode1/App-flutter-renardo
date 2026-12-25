"""Inscrit les films compressés dans le livre des histoires (assets/data/histoires.json) et dans celui du site (src/data/histoires.json).
Un film déposé dans Lovable (src/assets/serie/serie-s01e04.mp4) s'ajoute tout seul au catalogue du site : ce programme n'est utile que pour l'inscrire aussi dans l'application.
python3 tool/serie/films.py <dossier : serie-s01e01.mp4, teaser-s01e02.mp4…> <liens.json : {"serie-s01e01.mp4": "/__l5e/…"}> [<dépôt du site>]"""
import glob, hashlib, json, os, re, shutil, subprocess as sp, sys, time
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); D, liens = sys.argv[1], json.load(open(sys.argv[2])); A = R + 'assets/data/histoires.json'
S = json.load(open(R + 'tool/serie/realises.json')); j = json.load(open(A)); E = {e['id']: e for e in j['episodes']}
for f in sorted(glob.glob(D + '/*.mp4')):
    n = os.path.basename(f)
    if not (m := re.fullmatch(r'(serie|teaser)-(s\d\de\d\d)\.mp4', n)) or n not in liens: continue
    b = open(f, 'rb').read(); d = float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    x = {'chemin': liens[n], 'taille': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'duree': round(d)}
    if m[1] == 'serie' and 'sequences' in S.get(m[2], {}): x['sequences'] = S[m[2]]['sequences']
    E[m[2]]['film' if m[1] == 'serie' else 'teaser'] = x; print(n, x)
j['version'] = int(time.strftime('%Y%m%d%H%M')); json.dump(j, open(A, 'w'), ensure_ascii=False, indent=1)
if len(sys.argv) > 3: shutil.copy(A, sys.argv[3] + '/src/data/histoires.json')
