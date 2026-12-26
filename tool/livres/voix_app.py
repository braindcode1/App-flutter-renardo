"""Range dans l'application les voix de la bibliothèque : python3 tool/livres/voix_app.py
Les pages lues (page-*, fable-*) restent dans leurs livres, en ligne ; la vidéo (film-*) aussi. Le reste (accueil, rayons,
livres présentés, atelier des mots, poèmes par cœur) va dans assets/voix/, avec son texte dans index.json."""
import json
import re
import shutil
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
DEPUIS, VERS = RACINE / 'tool/livres/voix', RACINE / 'assets/voix'
DEHORS = re.compile(r'^(page|fable|film|contes)\b')


def textes(o, t):
    """Tous les couples [nom, texte] de lots.json, quelle que soit la profondeur."""
    if isinstance(o, list):
        if len(o) >= 2 and all(isinstance(x, str) for x in o[:2]):
            t[o[0]] = o[1]
        else:
            for x in o:
                textes(x, t)
    return t


if __name__ == '__main__':
    t = textes(json.loads((DEPUIS / 'lots.json').read_text()), {})
    clips = [f for f in sorted(DEPUIS.glob('*.mp3')) if not DEHORS.match(f.stem)]
    if muets := [f.stem for f in clips if f.stem not in t]:
        raise SystemExit(f'sans texte : {muets[:20]} ({len(muets)})')
    index = json.loads((VERS / 'index.json').read_text())
    deja = {v: k for k, v in index.items() if k not in t}
    print('même phrase déjà dite :', [(f.stem, deja[t[f.stem]]) for f in clips if t[f.stem] in deja][:40])
    index.update({f.stem: t[f.stem] for f in clips})
    for f in clips:
        shutil.copyfile(f, VERS / f.name)
    (VERS / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1))
    print(len(clips), 'voix,', sum((VERS / f.name).stat().st_size for f in clips) // 1024, 'Ko')
