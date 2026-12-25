"""Les voix de la récré : python3 tool/voix/recre.py <dossier>  → assets/voix/recre-<voix>-<mot>.mp3
Le dossier contient fille.mp3, garcon.mp3 et arbitre.mp3 (ElevenLabs, eleven_v4) : les phrases de recre.json dans l'ordre, séparées par
« [long pause] ». Sans crédit : « rigolote » et « robot » sont tirées des deux enfants, comme pour l'avatar ; la foule (recre-foule-*) est
faite de leurs cris, plus graves ou plus aigus, décalés ; et recre-cour est le brouhaha de la cour, qui tourne en boucle derrière le jeu.
Relancer ensuite tool/bouches.py."""
import json
import random
import re
import subprocess
import sys
from pathlib import Path

from avatar import BASE, EFFETS, NORME, R, V, ff, morceaux

T = json.loads((R / 'tool/voix/recre.json').read_text())
D = Path(sys.argv[1])
SORTIE = ['-ac', '1', '-ar', '44100', '-b:a', '48k', '-map_metadata', '-1']
# les mêmes voix que l'avatar ; l'homme, le géant et la voix douce sont tirés des deux enfants
VOIX = {**EFFETS, 'homme': ('garcon', 'asetrate=44100*0.84,aresample=44100,atempo=1.08'), 'geant': ('garcon', 'asetrate=44100*0.66,aresample=44100,atempo=1.2,bass=g=3:f=140'), 'douce': ('fille', 'asetrate=44100*1.08,aresample=44100,atempo=0.96')}
index = json.loads((V / 'index.json').read_text())



def phrases(f, n, debuts=None):
    """[debuts] (recre.json) : quand deux phrases se touchent presque, leurs départs relevés sur une transcription."""
    if not debuts:
        return morceaux(f, n)
    s = ff('-i', str(f), '-af', 'silencedetect=noise=-36dB:d=0.12', '-f', 'null', '-')
    sil = list(zip([float(x) for x in re.findall(r'silence_start: ([\d.-]+)', s)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', s)]))
    pauses = [min(sil, key=lambda p: abs(p[1] - d)) for d in debuts[1:]]
    assert len(set(pauses)) == n - 1 and all(abs(p[1] - d) < .3 for p, d in zip(pauses, debuts[1:])), 'départs à revoir'
    debut = sil[0][1] if sil[0][0] < .05 else 0
    return list(zip([debut] + [p[1] for p in pauses], [p[0] for p in pauses] + [sil[-1][0]]))


for source in ('fille', 'garcon', 'arbitre'):
    mots = T['arbitre' if source == 'arbitre' else 'joueur']
    f = D / f'{source}.mp3'
    for (mot, texte), (a, b) in zip(mots.items(), phrases(f, len(mots), T['debuts'].get(source)), strict=True):
        a, d = max(0, a - .04), b - max(0, a - .04) + .1
        if '-v' in sys.argv: print(source, mot, round(d, 2), texte)
        for nom, effet in [(source, BASE.get(source))] + [(n, e) for n, (s, e) in VOIX.items() if s == source]:
            # de petits cris : on les allonge de silence pour que la mesure du volume soit juste, puis on recoupe
            ff('-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', str(f), '-af', (effet + ',' if effet else '') + f'afade=t=in:d=0.01,{NORME}', *SORTIE, str(V / f'recre-{nom}-{mot}.mp3'))
            index[f'recre-{nom}-{mot}'] = texte


def melange(nom, voix, duree, fin):
    """[voix] : (fichier, départ en secondes, hauteur, volume)."""
    entrees = [x for f, *_ in voix for x in ('-i', str(V / f'{f}.mp3'))]
    filtre = ''.join(f'[{i}:a]asetrate={int(44100 * h)},aresample=44100,volume={v},adelay={int(d * 1000)}:all=1[v{i}];' for i, (_, d, h, v) in enumerate(voix))
    filtre += ''.join(f'[v{i}]' for i in range(len(voix))) + f'amix=inputs={len(voix)}:normalize=0,{fin},atrim=0:{duree},alimiter=limit=0.9:level=false[a]'
    ff(*entrees, '-filter_complex', filtre, '-map', '[a]', *SORTIE, str(V / f'{nom}.mp3'))


hasard = random.Random(7)
enfants = [(s, h) for s in ('fille', 'garcon') for h in (.94, 1.03, 1.12, 1.2)]
LOIN = 'lowpass=f=5200,aecho=0.8:0.5:60|110:0.25|0.15'
for cri, duree in (('ouais', 2.6), ('oh', 2.2), ('allez', 2.8)):
    melange(f'recre-foule-{cri}', [(f'recre-{s}-{cri}', hasard.uniform(0, .32), h, .42) for s, h in enfants], duree, f'{LOIN},afade=t=out:st={duree - .5}:d=0.5')
MOTS = ['ouais', 'a-moi', 'drole', 'ouiii', 'allez', 'bien-joue', 'joli', 'presque', 'but']
B = 24
voix, t = [], 0.0
while t < B - 2.6:
    s, h = hasard.choice(enfants)
    voix.append((f'recre-{s}-{hasard.choice(MOTS)}', t, h, hasard.uniform(.12, .34)))
    t += hasard.uniform(.35, 1.0)
melange('recre-cour', voix, B, f'highpass=f=250,lowpass=f=2600,aecho=0.8:0.7:90|170|260:0.4|0.3|0.2,afade=t=in:d=0.4,afade=t=out:st={B - .6}:d=0.6')
(V / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1))
