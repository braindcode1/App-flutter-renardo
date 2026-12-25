"""Assemble l'épisode complet : ouverture + film + générique de fin + 10 secondes du prochain épisode + « À demain ».
python3 monter.py <dossier des films> s01e01 [s01e02]   (ouv-s01e01.mp4, ep1.mp4, fin-s01e01.mp4, annonce-s01e02.mp3, ep2.mp4 → complet-s01e01.mp4)"""
import json, os, re, subprocess as sp, sys
I = os.path.dirname(os.path.abspath(__file__)); D = os.path.realpath(sys.argv[1]); assert os.path.isdir(D), 'dossier des films'; nom = lambda x: x if x == 'teaser' else 's%02de%02d' % tuple(map(int, re.fullmatch(r's(\d\d)e(\d\d)', x).groups()))   # rien d'autre qu'un numéro d'épisode n'arrive aux commandes
ep = nom(sys.argv[2]); suite = nom(sys.argv[3]) if len(sys.argv) > 3 else None; n = lambda e: next((f for f in (f'{D}/ep{(int(e[1:3]) - 1) * 30 + int(e[4:])}.mp4', f'{D}/ep{int(e[4:])}.mp4') if os.path.exists(f)), f'{D}/ep{int(e[4:])}.mp4')   # ep31 = s02e01, ou ep1 dans le dossier de la saison 2 (tourne.sh)
EXTRAITS = json.load(open(I + '/extraits.json'))   # les 10 secondes du teasing : (début, durée) dans le film, 2,3 + 2,2 + 5,5 s, la dernière avec sa réplique
SEUL = ep == 'teaser'   # python3 monter.py <dossier> teaser s01e02 : les 10 secondes seules
F = 14.38; dur = lambda f: float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])); T = f'{I}/../campagne/kit/'
e = ['-f', 'lavfi', '-i', 'color=size=16x16', '-f', 'lavfi', '-i', 'color=size=16x16', '-f', 'lavfi', '-i', 'color=size=16x16'] if SEUL else ['-i', f'{D}/ouv-{ep}.mp4', '-i', n(ep), '-i', f'{D}/fin-{ep}.mp4']; g = []; b = []; A = 'aresample=48000,aformat=channel_layouts=stereo'
def bout(i, a, z, k, vol=1): g.append(f'[{i}:v]trim={a}:{z},setpts=PTS-STARTPTS,fps=24,scale=720:1280:flags=lanczos,setsar=1,format=yuv420p[v{k}];[{i}:a]atrim={a}:{z},asetpts=PTS-STARTPTS,{A},volume={vol},afade=t=in:d=0.03,afade=t=out:st={z - a - .05}:d=0.05[a{k}]')
if not SEUL: bout(0, 0, dur(e[1]), 'o'); bout(1, 0, dur(e[3]), 'f'); bout(2, 0, F, 'g'); b += ['o', 'f', 'g']
if suite:
    titre = json.load(open(I + '/realises.json'))[suite]['titre']; c = f'{D}/carton-{suite}.png'
    sp.run(['convert', '-size', '1080x560', 'xc:none', '-gravity', 'north', '-font', T + 'Baloo2-800.ttf', '-pointsize', '50', '-stroke', '#1f2340', '-strokewidth', '14', '-fill', 'white', '-annotate', '+0+20', 'Dans le prochain épisode', '-stroke', 'none', '-annotate', '+0+20', 'Dans le prochain épisode', c], check=True)
    haut = lambda t: int(sp.check_output(['convert', '-size', '940x', '-background', 'none', '-stroke', '#1f2340', '-strokewidth', '18', '-font', T + 'Baloo2-800.ttf', '-pointsize', str(t), 'caption:' + titre, '-format', '%h', 'info:'])); taille = next(t for t in range(96, 40, -4) if haut(t) <= 400)   # un long titre se fait plus petit : il n'est jamais coupé
    # l'ombre du titre est le titre épaissi : ses lignes se coupent toujours au même endroit
    t = ['-size', '940x400', '-background', 'none', '-fill', '#ffd95a', '-font', T + 'Baloo2-800.ttf', '-pointsize', str(taille), '-gravity', 'north', 'caption:' + titre, '-bordercolor', 'none', '-border', '20']
    for o in (['-channel', 'A', '-morphology', 'Dilate', 'Disk:9', '+channel', '-fill', '#1f2340', '-colorize', '100'], []): sp.run(['convert', c, '(', *t, *o, ')', '-gravity', 'north', '-geometry', '+0+90', '-composite', c], check=True)
    e += [x for a, d in EXTRAITS[suite] for x in ('-ss', str(a), '-t', str(d), '-i', n(suite))]   # une entrée par extrait : dans le désordre, une seule entrée perdait le son du dernier
    e += ['-i', next(f for f in (f'{D}/annonce-{suite}.mp3', f'{D}/voix/{suite}/annonce.mp3') if os.path.exists(f)), '-loop', '1', '-t', '10', '-i', c, '-i', os.environ['CHANSON'] + '/teasing.mp3']
    for k, (a, d) in enumerate(EXTRAITS[suite]): bout(3 + k, 0, d, f't{k}', .12 if k < 2 else 1)
    g += ['[vt0][at0][vt1][at1][vt2][at2]concat=n=3:v=1:a=1[tv][ta]', '[7:v]scale=720:-1,format=rgba,fade=t=in:st=1.6:d=0.3:alpha=1[ct]', '[tv][ct]overlay=0:860:shortest=1,fade=t=in:d=0.2,format=yuv420p[vt]', f'[6:a]{A},volume=1.5,adelay=150:all=1[an]', f'[8:a]{A},volume=.32[mu]', '[ta][an][mu]amix=inputs=3:normalize=0:duration=first[at]']; b.append('t')
if not SEUL: g.append(f"[2:v]trim=start={F},setpts=PTS-STARTPTS,fps=24,scale=720:1280:flags=lanczos,setsar=1,format=yuv420p[vz];[2:a]atrim=start={F},asetpts=PTS-STARTPTS,{A}[az]"); b.append('z')
g.append(''.join(f'[v{x}][a{x}]' for x in b) + f'concat=n={len(b)}:v=1:a=1[v][a]')
S = f'{D}/teaser-{suite}.mp4' if SEUL else f'{D}/complet-{ep}.mp4'
sp.run(['ffmpeg', '-v', 'error', '-y', *e, '-filter_complex', ';'.join(g), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', os.environ.get('PRESET', 'slow'), '-tune', 'animation', '-crf', os.environ.get('CRF', '27'), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', S], check=True); print(S, round(dur(S), 1), 's')
son = sp.run(['ffmpeg', '-hide_banner', '-i', S, '-vn', '-af', 'silencedetect=-45dB:d=2.5', '-f', 'null', '-'], capture_output=True, text=True).stderr
if 'silence_start' in son: print('SILENCE à', [l.split(': ')[1] for l in son.split('\n') if 'silence_start' in l]); sys.exit(1 if SEUL else 0)
