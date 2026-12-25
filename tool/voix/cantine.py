"""Les voix de la cantine : python3 tool/voix/cantine.py <app.mp3>  → assets/voix/<clip>.mp3 et leur texte dans index.json et phrases.json
Le fichier (ElevenLabs, eleven_v4) dit les phrases dans l'ordre, séparées par un long silence. Relancer ensuite tool/bouches.py."""
import json, sys
from avatar import NORME, R, V, ff, morceaux
T = {
    'cantine-bienvenue': "Bienvenue à la cantine ! Regarde le menu du jour, puis viens cuisiner.",
    'accueil-cantine': "À la cantine, découvre les aliments, et cuisine avec tes parents. Il y a mille cinq cents recettes !",
    'visite-cantine': "Ici, c'est la cantine ! Regarde le menu du jour, cuisine avec tes parents, et prépare la liste de courses.",
    'courses-vide': "Choisis des recettes : la liste de courses se fait toute seule ! Coche avec ta famille, ou imprime-la.",
    'cuisine-commande': "Choisis ta commande. Tes copains ont faim !", 'cuisine-marmite': "Mets tes ingrédients dans la marmite.",
    'cuisine-melange': "Mélange bien : fais tourner la cuillère avec ton doigt.", 'cuisine-bon': "Ça sent bon !", 'cuisine-ordre': "Par quoi commence-t-on ?",
    'cuisine-servir': "Sers une assiette à chaque copain.", 'cuisine-regal': "Tout le monde se régale !"}
from pathlib import Path
for (k, t), (a, b) in zip(T.items(), morceaux(Path(sys.argv[1]), len(T)), strict=True):
    a = max(0, a - .05); ff('-ss', f'{a:.3f}', '-t', f'{b - a + .12:.3f}', '-i', sys.argv[1], '-af', f'afade=t=in:d=0.02,{NORME},apad=pad_dur=0.05', '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', str(V / f'{k}.mp3')); print(k, round(b - a, 2))
for f in (V / 'index.json', R / 'tool/voix/phrases.json'):
    d = json.loads(f.read_text()); d.update(T); f.write_text(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if f.read_text().endswith('\n') else ''))
