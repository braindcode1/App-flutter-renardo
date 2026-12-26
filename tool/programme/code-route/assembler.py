#!/usr/bin/env python3
"""Assemble les leçons du code de la route (lecons.txt), dans la matière « securite » (chapitres 160 à 162).

  python3 tool/programme/code-route/assembler.py    -> tool/programme/lecons/securite.json et docs/programme/plan.json
Ensuite : verifier.py securite, puis ranger.py. Les leçons 367 à 376 de la sécurité, plus anciennes, restent dans ia-enfants.json.
Même format que tool/programme/monde/assembler.py.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
R = ICI.parents[2]
AGES = {'CP': 6, 'CE1': 7, 'CE2': 8, 'CM1': 9, 'CM2': 10, '6e': 11}
MATIERE = {'nom': 'La sécurité', 'source': "Code de la route ; arrêté du 24 novembre 1967 (signalisation) ; Sécurité routière ; attestation de première éducation à la route (APER)", 'priorite': 1}
COULEURS = ('#C2410C', '#FCE5D8')
CHAPITRES = {  # n: (titre, classe, pose, accroche, première, dernière)
    160: ('Les panneaux de la route', 'CP-CE2', 'reflechit', "Triangles, ronds et carrés : chaque forme a un message.", 751, 755),
    161: ('Les règles de la route', 'CE1-CM2', 'tableau', "Stop, priorité, rond-point, vitesse et ceinture.", 756, 760),
    162: ('En route vers le permis', 'CE1-CM2', 'eleve-trophee', "L'autoroute, la conduite, les marques et les étapes du permis.", 761, 765),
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
    plan['lecons'] = [x for x in plan['lecons'] if x['matiere'] != 'securite']
    plan['matieres']['securite'] = MATIERE
    s = {'chapitres': [], 'lecons': [], 'reponses': {}}
    for n, (titre, classe, pose, accroche, a, b) in CHAPITRES.items():
        siennes = list(range(a, b + 1))
        s['chapitres'].append({'n': n, 'titre': titre, 'couleur': COULEURS[0], 'clair': COULEURS[1], 'pose': pose, 'accroche': accroche,
                               'contenu': [lecons[i]['titre'] for i in siennes], 'classe': classe, 'matiere': 'securite'})
        for i in siennes:
            l = lecons[i]
            s['lecons'].append({'chap': n, 'titre': l['titre'], 'pose': l['pose'], 'age': f"dès {AGES[l['classe']]} ans", 'duree': l['duree'], 'bulle': l['B'], 'apprendre': l['O'],
                                'explication': l['E'], 'savais': l['S'], 'etapes': [l['1'], l['2'], 'Réponds aux phrases : vrai ou faux ?'], 'magique': l['M'], 'conseil': l['C'],
                                'items': l['items'], 'reponses': l['reponses'], 'voix': l['V'], 'type': 'vraifaux', 'num': i, 'image': f'assets/images/securite/cours-{i}.webp'})
            s['reponses'][str(i)] = l['R'].strip()
            plan['lecons'].append({'num': i, 'chapitre': n, 'matiere': 'securite', 'classe': l['classe'], 'titre': l['titre'], 'objectif': l['O'], 'image': l['I'], 'fichier': f'cours-{i}.webp'})
    (R / 'tool/programme/lecons/securite.json').write_text(json.dumps(s, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    plan_f.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('securite', len(s['lecons']), 'leçons')


if __name__ == '__main__':
    main()
