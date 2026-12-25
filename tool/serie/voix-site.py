"""python3 voix-site.py <dossier des voix découpées> <dossier du site> : après assembler.py, range la voix de chaque réplique sur le site, toutes saisons."""
import glob, json, os, re, shutil, sys
V, D = sys.argv[1:3]; n = lambda s: re.sub(r'\W', '', re.sub(r'\[[^\]]*\]', '', s)).lower()
for p in sorted(glob.glob(f'{D}/src/data/serie/s??.json')):
    if not glob.glob(f'{V}/{os.path.basename(p)[:3]}e??/mots.json'): continue
    d = json.load(open(p))
    for e in d:
        if not e.get('filme') or not os.path.exists(f"{V}/{e['id']}/mots.json"): continue
        M = json.load(open(f"{V}/{e['id']}/mots.json")); o = f"public/voix-riko/serie/{e['id']}"; os.makedirs(f'{D}/{o}', exist_ok=True); ok = 0
        for r in e['script']:
            k = next((k for k, m in M.items() if n(m['texte']) == n(r['texte'])), None)
            if not k: print(e['id'], '?', r['qui'], r['texte'][:60]); continue
            r['fichier'] = f"serie/{e['id']}/{k}.mp3"; r.pop('enregistre', None); ok += 1
        if os.path.realpath(f"{V}/{e['id']}") != os.path.realpath(f'{D}/{o}'):
            for k in M: shutil.copy(f"{V}/{e['id']}/{k}.mp3", f'{D}/{o}/{k}.mp3')
            shutil.copy(f"{V}/{e['id']}/mots.json", f'{D}/{o}/mots.json')   # les mots minutés, pour réemployer une réplique ailleurs
        print(e['id'], ok, 'voix')
    open(p, 'w').write('[\n'+',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in d)+'\n]\n')
