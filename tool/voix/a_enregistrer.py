#!/usr/bin/env python3
"""Écrit tool/voix/a-enregistrer.json : les phrases {nom du fichier: texte} dont la voix manque encore.
En attendant, l'application les écrit à l'écran, en silence. Les tests lisent cette liste : elle doit rester exacte.
Après un enregistrement (assets/voix/<nom>.mp3, index.json, bouches.json), relancer ce script."""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lire = lambda f: open(os.path.join(R, f), encoding='utf-8').read()
index = json.loads(lire('assets/voix/index.json'))
manque = {}
for a in json.loads(lire('assets/data/ia-enfants.json'))['activites']:
    nom = f"cours-{a['num']:02d}"
    if nom not in index: manque[nom] = f"{a['bulle']} {a.get('voix') or ''}".strip()
for bloc in re.split(r'\n  Matiere\(', lire('lib/data/matieres.dart'))[1:]:
    i = re.search(r"id: '([^']+)'", bloc).group(1)
    t = re.search(r"presentation: ('(?:[^'\\]|\\.)*'|\"[^\"]*\")", bloc).group(1)[1:-1].replace("\\'", "'")
    for nom in (f'presente-{i}', f'salle-{i}'):
        if nom not in index: manque[nom] = t
for i, regle in re.findall(r"""Jeu\(id: '([^']+)'.*?regle: ('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")""", lire('lib/jeux/catalogue.dart')):
    if f'jeu-{i}' not in index: manque[f'jeu-{i}'] = regle[1:-1].replace("\\'", "'")
json.dump(manque, open(os.path.join(R, 'tool/voix/a-enregistrer.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(manque), 'phrases,', sum(map(len, manque.values())), 'signes')
