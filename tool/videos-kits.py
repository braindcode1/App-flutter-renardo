#!/usr/bin/env python3
"""La vidéo de chaque jeu en papier : le tutoriel de Riko, puis l'animation finale.

Usage : python3 tool/videos-kits.py <kit> [kit ...] → build/videos-kits/
Filme les kits demandés (flutter test tool/site_test.dart), monte les vidéos, puis efface les images brutes.
Les voix (assets/voix/kit-<voix>-intro|1..5|regle.mp3) sont calées sur chaque moment si elles existent ; sinon le texte
reste à l'écran le temps de le lire, sur la musique de l'application. Une vidéo déjà montée n'est pas refaite.
"""
import json, os, shutil, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = R + '/build/site/'
L, H = 540, 1170
IMAGE = L * H * 4
sortie = R + '/build/videos-kits'
# les noms viennent des fichiers du dépôt, pas de la ligne de commande ni des JSON
KITS = [f[4:-5] for f in sorted(os.listdir(R + '/assets/kits')) if f.startswith('kit-') and f.endswith('.webp')]
VOIX = {f: f'{R}/assets/voix/{f}' for f in os.listdir(R + '/assets/voix')}
# la même phrase sert à plusieurs jeux : comme dans l'application, on la retrouve aussi par son texte
PAR_TEXTE = {t.strip(): VOIX.get(n + '.mp3') for n, t in json.load(open(R + '/assets/voix/index.json')).items() if not n.startswith(('avatar-', 'recre-', 'aliment-'))}
choix = [k for k in KITS if k in sys.argv[1:]]
os.makedirs(sortie, exist_ok=True)
choix = [k for k in choix if not os.path.exists(f'{sortie}/jeu-papier-{k}.webp')]
if not choix: sys.exit()
def duree(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
r = subprocess.run(['flutter', 'test', 'tool/site_test.dart', '--name', '^(tutoriel filmé|jeu fini) : (' + '|'.join(choix) + ')$'], timeout=850, cwd=R, capture_output=True, text=True)
if r.returncode: print(r.stdout[-3000:], flush=True)
for k in choix:
    tuto, fin = S + 'tuto-' + k, S + 'fin-' + k
    if not os.path.exists(tuto + '/moments.json') or not os.path.exists(fin + '/film.rgba'):
        print(k, 'NON FILMÉ', flush=True); continue
    info = json.load(open(tuto + '/moments.json'))
    plan, voix, sons, t = [], [], [], 0.0
    bruits = json.load(open(tuto + '/sons.json'))
    for m, (nom, texte) in enumerate(info['textes']):
        f = f'{tuto}/{m}.rgba'
        n = os.path.getsize(f) // IMAGE
        son = VOIX.get(f"kit-{info['voix']}-{nom}.mp3") or PAR_TEXTE.get(texte.strip())
        a_voix = son is not None
        total = max(n / 15 + .8, (duree(son) + 1.1) if a_voix else 1.4 + len(texte) / 15)
        if a_voix: voix.append((son, t + .3))
        total = round(total * 15)
        sons += [(f'{R}/assets/sons/{b}.mp3', t + i / 15, .3) for q, i, b in bruits if q == m]
        plan.append((f, n, total - n)); t += total / 15
    n = os.path.getsize(fin + '/film.rgba') // IMAGE
    sons += [(f'{R}/assets/sons/{b}.mp3', t + i / 15, .55) for i, b in json.load(open(fin + '/sons.json'))]
    pistes = [(f, d, 1) for f, d in voix] + [x for x in sons if os.path.exists(x[0])]
    plan.append((fin + '/film.rgba', n, 22)); t += (n + 22) / 15
    entrees = ['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{L}x{H}', '-r', '15', '-i', '-', '-stream_loop', '-1', '-i', R + '/assets/musique/atelier.mp3']
    for f, _, _ in pistes: entrees += ['-i', f]
    filtre = f"[1:a]volume={.10 if voix else .22},afade=t=in:d=1,afade=t=out:st={t-2:.2f}:d=2[m];"
    for i, (_, d, v) in enumerate(pistes): filtre += f'[{i+2}:a]aformat=channel_layouts=mono:sample_rates=44100,volume={v},adelay={int(d*1000)}:all=1[v{i}];'
    filtre += '[m]' + ''.join(f'[v{i}]' for i in range(len(pistes))) + f'amix=inputs={len(pistes)+1}:normalize=0:duration=first,alimiter=limit=0.95:level=false[a]'
    video = f'{sortie}/jeu-papier-{k}.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', *entrees, '-filter_complex', filtre, '-map', '0:v', '-map', '[a]', '-t', f'{t:.2f}', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '25', '-g', '30', '-c:a', 'aac', '-ac', '1', '-b:a', '64k', '-movflags', '+faststart', video], stdin=subprocess.PIPE)
    for f, n, tenir in plan:
        with open(f, 'rb') as x:
            for _ in range(n): derniere = x.read(IMAGE); p.stdin.write(derniere)
        for _ in range(tenir): p.stdin.write(derniere)
    p.stdin.close()
    assert p.wait() == 0, k
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{L}x{H}', '-i', '-', '-c:v', 'libwebp', '-quality', '82', f'{sortie}/jeu-papier-{k}.webp'], input=derniere, check=True)
    shutil.rmtree(tuto); shutil.rmtree(fin)
    print(k, f'{t:.0f} s', os.path.getsize(video) // 1000, 'ko', len(voix), 'voix', len(pistes) - len(voix), 'bruitages', flush=True)
