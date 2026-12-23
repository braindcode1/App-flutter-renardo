#!/usr/bin/env python3
"""Écrit assets/data/kits.json à partir de tool/kits/kits.txt : un jeu en papier par jeu de l'application."""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cat = open(R + '/lib/jeux/catalogue.dart').read()
lecon = dict(re.findall(r"Jeu\(id: '([^']+)'.*?activite: (\d+)\)", cat))
age = {str(a['num']): int(re.search(r'\d+', a['age']).group()) for a in json.load(open(R + '/assets/data/ia-enfants.json'))['activites']}
animaux = {}
for n, c in json.load(open(R + '/assets/data/cartes.json')).items():
    if n.isdigit(): animaux.setdefault(c['animal'].lower(), n)
sortie = []
for l in open(R + '/tool/kits/kits.txt'):
    if not l.strip() or l.startswith('#'): continue
    i, modele, titre, accroche, contenu = l.rstrip('\n').split('|')
    if modele == 'marionnettes':
        def image(m):
            a = m.group(1)
            return '@' + (f'assets/cartes/carte-{animaux[a]}.webp' if a in animaux else f'assets/kits/perso-{a.replace("é", "e")}.webp')
        contenu = re.sub(r'@([^;]+)', image, contenu)
    sortie.append(dict(id=i, modele=modele, titre=titre, accroche=accroche, age=max(5, age.get(lecon.get(i), 6)), contenu=contenu))
json.dump(sortie, open(R + '/assets/data/kits.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(sortie), 'jeux en papier')
