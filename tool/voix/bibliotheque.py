#!/usr/bin/env python3
"""La bibliothèque des voix : toutes les phrases déjà enregistrées, à réutiliser avant d'en payer une nouvelle.
    python3 tool/voix/bibliotheque.py même wi-fi     → les enregistrements qui contiennent ces mots
    python3 tool/voix/bibliotheque.py                → réécrit tool/voix/BIBLIOTHEQUE.md (les phrases réutilisables)
Pour rejouer une voix dans l'application : EcouterClips(['<clip>']) ou Voix.instance.direClip('<clip>')."""
import collections, json, re, sys, unicodedata
from pathlib import Path
R = Path(__file__).resolve().parents[2]
index = json.loads((R / 'assets/voix/index.json').read_text())
net = lambda s: unicodedata.normalize('NFD', s.lower().replace('’', "'")).encode('ascii', 'ignore').decode()
if sys.argv[1:]:
    mots = [net(m) for m in sys.argv[1:]]
    trouve = [(k, t) for k, t in index.items() if all(m in net(f'{k} {t}') for m in mots)]
    for k, t in trouve: print(f'{k} | {t}')
    sys.exit(print(len(trouve), 'voix'))
# les textes propres à une leçon, un jeu ou une langue : seulement comptés
PROPRES = {'cours', 'quiz', 'jeu', 'dit', 'kit', 'en', 'de', 'it', 'pt', 'hi', 'zh', 'ar', 'es', 'ja', 'sw'}
NOMS = {'cours': 'leçons', 'quiz': 'quiz', 'jeu': 'règles des jeux', 'dit': 'phrases des jeux', 'kit': 'jeux en papier'}
g = collections.defaultdict(list)
for k, t in index.items(): g[k.split('-')[0]].append((k, t))
# l'avatar dit les mêmes phrases avec sept voix : une seule ligne par phrase
avatar = collections.defaultdict(list)
for k, t in g.pop('avatar', []): avatar[t].append(k)
l = ['# La bibliothèque des voix', '', 'Écrit par `python3 tool/voix/bibliotheque.py`. Avant de payer une nouvelle voix, cherche ici : `python3 tool/voix/bibliotheque.py <mots>`.', '',
     f'{len(index)} enregistrements dans `assets/voix/`. Voix de Riko : Simon (ElevenLabs `mvhJVdVoTWVUtL4keT7W`, eleven_v4).', '', '## Propres à une leçon, un jeu ou une langue', '']
l += [f'- `{f}-…` : {len(g[f])} {NOMS.get(f, "mots étrangers")}' for f in sorted(PROPRES & g.keys())]
for f in sorted(g.keys() - PROPRES): l += ['', f'## {f} ({len(g[f])})', ''] + [f'- `{k}` : {t}' for k, t in g[f]]
l += ['', f'## avatar ({sum(map(len, avatar.values()))})', ''] + [f'- `{v[0]}` ({len(v)} voix) : {t}' for t, v in avatar.items()]
(R / 'tool/voix/BIBLIOTHEQUE.md').write_text('\n'.join(l) + '\n')
print(len(index), 'voix')
