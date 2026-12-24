"""Qui présente quoi : python3 tool/riko/plan.py [matiere …]  → « <num> <prof> » par ligne, pour les vidéos à refaire.

La liste part de tool/riko/videos-avant.json (les vidéos avec Renardeau). Une vidéo déjà dans assets/data/videos-cours.json avec le
bon prof (champ `prof`) n'est pas redonnée, sauf avec --tout.
"""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
PROFS = dict((m, i) for i, m in re.findall(r"""Personnage\('(\w+)', "[^"]*", "[^"]*", '(\w+)'""", (R / 'lib/data/personnages.dart').read_text()))
D = json.loads((R / 'assets/data/ia-enfants.json').read_text())
CH = {c['n']: c.get('matiere') or 'ia' for c in D['chapitres']}
MATIERE = {a['num']: CH[a['chap']] for a in D['activites']}
def prof(num): return PROFS[MATIERE[int(num)]]
if __name__ == '__main__':
    veut = [a for a in sys.argv[1:] if not a.startswith('--')]
    faites = json.loads((R / 'assets/data/videos-cours.json').read_text())['videos']
    for n in sorted(json.loads((R / 'tool/riko/videos-avant.json').read_text())['videos'], key=int):
        if (veut and MATIERE[int(n)] not in veut) or ('--tout' not in sys.argv and faites.get(n, {}).get('prof') == prof(n)): continue
        print(n, prof(n))
