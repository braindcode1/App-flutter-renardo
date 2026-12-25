"""Voix d'attente : un épisode se prépare avant de payer ses voix.  python3 tool/serie/attente.py s03e01 …   (après . $STUDIO/env.sh)
Les répliques déjà enregistrées sont prises pour de vrai ; les neuves sont un souffle à peine audible, de la bonne durée (14,7 lettres par seconde).
Ensuite : REPLIQUES=$STUDIO/attente node tool/serie/dessin.mjs …   Ne jamais mettre en file (.pret) un épisode qui n'a que ses voix d'attente."""
import glob, json, os, subprocess, sys
I = os.path.dirname(os.path.abspath(__file__)); S = os.environ['STUDIO'] + '/attente'; os.makedirs(S, exist_ok=True)
for d in glob.glob(os.environ['REPLIQUES'] + '/s??e??'):
    if not os.path.lexists(f'{S}/{os.path.basename(d)}'): os.symlink(d, f'{S}/{os.path.basename(d)}')
for ep in [f[:-5] for f in sorted(os.listdir(I + '/dialogues')) if f.endswith('.json') and f[:-5] in sys.argv[1:]]:   # seulement des épisodes qui existent
    o = f'{S}/{ep}'; os.path.islink(o) and os.unlink(o)
    subprocess.run([sys.executable, I + '/decouper.py', ep, o], check=True, stdout=subprocess.DEVNULL); R = json.load(open(o + '/mots.json')); n = 0
    for nom, L in json.load(open(f'{I}/dialogues/{ep}.json')).items():
        if not isinstance(L, dict): continue
        for k, x in L.items():
            if not isinstance(x, str): continue
            n += len(x); s = max(.7, len(x) / 14.7); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anoisesrc=c=pink:a=0.004:d={s},tremolo=f=4:d=0.9', '-ar', '44100', '-b:a', '64k', f'{o}/{k}.mp3'], check=True)
            m = x.replace(' ?', '\u00a0?').replace(' !', '\u00a0!').replace(' :', '\u00a0:').split(' '); q = [len(y) + 2 + 4 * (y[-1] in '.!?…:') for y in m]; t = 0; r = []
            for y, z in zip(m, q): u = t; t += z; r.append([y, round(u / sum(q) * s, 2), round(t / sum(q) * s, 2)])
            R[k] = dict(par=nom, texte=x, mots=r, s=round(s, 2))
    json.dump(R, open(o + '/mots.json', 'w'), ensure_ascii=False); print(ep, len(R), 'répliques,', n, 'lettres à payer,', round(sum(x['s'] for x in R.values()), 1), 's de voix')
