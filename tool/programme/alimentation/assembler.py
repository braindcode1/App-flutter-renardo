#!/usr/bin/env python3
"""Assemble les leçons sur l'alimentation (lecons.txt), dans la matière « cuisine » (chapitres 156 à 159).

  python3 tool/programme/alimentation/assembler.py    -> tool/programme/lecons/cuisine.json et docs/programme/plan.json
Ensuite : verifier.py cuisine, puis ranger.py. Les leçons 388 à 398 de la cuisine, plus anciennes, restent dans ia-enfants.json.
Même format que tool/programme/monde/assembler.py.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
R = ICI.parents[2]
AGES = {'CP': 6, 'CE1': 7, 'CE2': 8, 'CM1': 9, 'CM2': 10, '6e': 11}
MATIERE = {'nom': 'La cuisine', 'source': 'BO n° 31 du 30 juillet 2020 (sciences, besoins alimentaires) ; repères Manger-Bouger des 4-11 ans, Santé publique France (2024)', 'priorite': 1}
COULEURS = ('#B91C1C', '#FBE0DE')
CHAPITRES = {  # n: (titre, classe, pose, accroche, première, dernière)
    156: ('Les repas de la journée', 'CP-CE1', 'famille', "Du petit déjeuner au dîner, une journée qui fait du bien.", 727, 731),
    157: ("Les familles d'aliments", 'CE1-CE2', 'reflechit', "Légumes, féculents, poissons, laitages, huiles et eau.", 732, 737),
    158: ('Les trésors cachés des aliments', 'CM1', 'eleve-tablette', "L'énergie, les protéines, les vitamines et les fibres.", 738, 743),
    159: ('Bien choisir ce que je mange', 'CM2-6e', 'eleve-trophee', "Les envies, les étiquettes, les allergies et la publicité.", 744, 750),
}


def lire():
    lecons, l, cle = {}, None, None
    for t in (ICI / 'lecons.txt').read_text(encoding='utf-8').splitlines():
        if t.startswith('#') and cle != 'R':
            continue
        if t.startswith('@'):
            num, classe, titre, pose, duree = t[1:].split('|')
            assert int(num) not in lecons, num
            l = lecons[int(num)] = {'classe': classe, 'titre': titre, 'pose': pose, 'duree': duree, 'items': [], 'reponses': []}
            cle = None
        elif t[:2] in ('+ ', '- '):
            l['items'].append(t[2:])
            l['reponses'].append(t[0] == '+')
        elif t[:2] in [k + ' ' for k in 'OBESMCVI12'] and (cle != 'R' or t[0] == 'I'):
            cle = t[0]
            assert cle not in l, (l['titre'], cle)
            l[cle] = t[2:]
        elif t.startswith('R ') and cle == 'V':
            cle, l['R'] = 'R', t[2:]
        elif cle == 'R':
            l['R'] += '\n' + t
        else:
            assert not t.strip(), t
    return lecons


def main():
    lecons, plan_f = lire(), R / 'docs/programme/plan.json'
    plan = json.loads(plan_f.read_text(encoding='utf-8'))
    plan['lecons'] = [x for x in plan['lecons'] if x['matiere'] != 'cuisine']
    plan['matieres']['cuisine'] = MATIERE
    s = {'chapitres': [], 'lecons': [], 'reponses': {}}
    for n, (titre, classe, pose, accroche, a, b) in CHAPITRES.items():
        siennes = list(range(a, b + 1))
        s['chapitres'].append({'n': n, 'titre': titre, 'couleur': COULEURS[0], 'clair': COULEURS[1], 'pose': pose, 'accroche': accroche,
                               'contenu': [lecons[i]['titre'] for i in siennes], 'classe': classe, 'matiere': 'cuisine'})
        for i in siennes:
            l = lecons[i]
            s['lecons'].append({'chap': n, 'titre': l['titre'], 'pose': l['pose'], 'age': f"dès {AGES[l['classe']]} ans", 'duree': l['duree'], 'bulle': l['B'], 'apprendre': l['O'],
                                'explication': l['E'], 'savais': l['S'], 'etapes': [l['1'], l['2'], 'Réponds aux phrases : vrai ou faux ?'], 'magique': l['M'], 'conseil': l['C'],
                                'items': l['items'], 'reponses': l['reponses'], 'voix': l['V'], 'type': 'vraifaux', 'num': i, 'image': f'assets/images/cuisine/cours-{i}.webp'})
            s['reponses'][str(i)] = l['R'].strip()
            plan['lecons'].append({'num': i, 'chapitre': n, 'matiere': 'cuisine', 'classe': l['classe'], 'titre': l['titre'], 'objectif': l['O'], 'image': l['I'], 'fichier': f'cours-{i}.webp'})
    (R / 'tool/programme/lecons/cuisine.json').write_text(json.dumps(s, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    plan_f.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('cuisine', len(s['lecons']), 'leçons')


if __name__ == '__main__':
    main()
