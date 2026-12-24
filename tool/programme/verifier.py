"""Contrôle les leçons écrites dans tool/programme/lecons/<matiere>.json.

python3 tool/programme/verifier.py [matiere …]     (toutes par défaut)
Chaque fichier : {"chapitres": [...], "lecons": [...], "reponses": {"407": "..."}}
Une matière incomplète est signalée sans être une erreur ; tout le reste est une erreur.
"""
import json
import re
import sys
import unicodedata
from difflib import SequenceMatcher
from pathlib import Path

R = Path(__file__).resolve().parents[2]
lire = lambda p: json.loads((R / p).read_text(encoding='utf-8'))
plan = {l['num']: l for l in lire('docs/programme/plan.json')['lecons']}
donnees = lire('assets/data/ia-enfants.json')
AGES = {'CP': 6, 'CE1': 7, 'CE2': 8, 'CM1': 9, 'CM2': 10, '6e': 11}
CLES = 'chap titre pose age duree bulle apprendre explication savais etapes magique conseil items reponses voix type num image'.split()
CLES_CHAP = 'n titre couleur clair pose accroche contenu classe matiere'.split()
POSES = {a['pose'] for a in donnees['activites']}
TAILLES = {'titre': (5, 60), 'bulle': (35, 120), 'apprendre': (40, 160), 'explication': (500, 850), 'savais': (40, 210),
           'magique': (70, 180), 'conseil': (70, 210), 'voix': (65, 200)}


def nu(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in t if not unicodedata.combining(c))).strip()


def controler(mat):
    f = R / f'tool/programme/lecons/{mat}.json'
    d, err = json.loads(f.read_text(encoding='utf-8')), []
    chap = {c['n']: c for c in d['chapitres']}
    prevus = {n: l for n, l in plan.items() if l['matiere'] == mat}
    nums = [l['num'] for l in d['lecons']]
    if len(nums) != len(set(nums)):
        err.append('numéro en double')
    for n, c in chap.items():
        if list(c) != CLES_CHAP or c['matiere'] != mat:
            err.append(f'chapitre {n} : champs ou matière')
        if n not in {l['chapitre'] for l in prevus.values()}:
            err.append(f'chapitre {n} : hors du plan')
        titres = [l['titre'] for l in sorted(d['lecons'], key=lambda l: l['num']) if l['chap'] == n]
        if c['contenu'] != titres:
            err.append(f'chapitre {n} : contenu différent des titres des leçons')
    for l in d['lecons']:
        n = l['num']
        e = lambda m: err.append(f'leçon {n} : {m}')
        if n not in prevus:
            e('hors de cette matière dans le plan')
            continue
        p = prevus[n]
        if list(l) != CLES and list(l) != CLES + ['anglais']:
            e('champs absents, en trop ou dans le désordre')
            continue
        if l['titre'] != p['titre'] or l['chap'] != p['chapitre'] or l['chap'] not in chap:
            e('titre ou chapitre différent du plan')
        if l['age'] != f"dès {AGES[p['classe']]} ans":
            e('âge')
        if l['image'] != f'assets/images/{mat}/cours-{n}.webp':
            e('image')
        if l['pose'] not in POSES:
            e('pose inconnue')
        if l['type'] != 'vraifaux' or len(l['items']) != 5 or len(l['reponses']) != 5 or any(type(r) is not bool for r in l['reponses']) or len(set(l['reponses'])) != 2:
            e('quiz : 5 phrases vrai ou faux, avec les deux réponses')
        if len(l['etapes']) != 3:
            e('3 étapes')
        for k, (a, b) in TAILLES.items():
            if not a <= len(l[k]) <= b:
                e(f'{k} : {len(l[k])} caractères, attendu {a} à {b}')
        if set(re.findall(r'<[^>]*>', json.dumps(l, ensure_ascii=False))) - {'<b>', '</b>'}:
            e('balise interdite')
        if not 500 <= len(d['reponses'].get(str(n), '')) <= 1100:
            e("réponse de l'I.A. absente ou hors de 500 à 1100 caractères")
        if re.search(r'renarde?s?\b', nu(json.dumps(l, ensure_ascii=False))):
            e('mot « renard »')
        for a in donnees['activites']:
            if a['num'] != n and SequenceMatcher(None, nu(a['titre']), nu(l['titre'])).ratio() > .9:
                e(f"titre trop proche de la leçon {a['num']}")
            if a['num'] != n and SequenceMatcher(None, nu(a['voix']), nu(l['voix'])).ratio() > .85:
                e(f"texte trop proche de la leçon {a['num']}")
    if set(d['reponses']) - {str(n) for n in nums}:
        err.append("réponses de l'I.A. sans leçon")
    reste = sorted(set(prevus) - set(nums))
    print(f'{mat} : {len(nums)}/{len(prevus)} leçons, {len(err)} erreur(s)' + (f', restent {reste}' if reste else ''))
    print(*('  ' + x for x in err), sep='\n', end='\n' if err else '')
    return len(err)


if __name__ == '__main__':
    mats = sys.argv[1:] or sorted(f.stem for f in (R / 'tool/programme/lecons').glob('*.json'))
    sys.exit(bool(sum(controler(m) for m in mats)))
