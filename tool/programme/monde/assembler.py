#!/usr/bin/env python3
"""Assemble les leçons de « Le monde et nous » (cultures-*.txt) et des « Langues du monde » (langues-*.txt).

  python3 tool/programme/monde/assembler.py    -> tool/programme/lecons/{cultures,langues}.json et docs/programme/plan.json
Ensuite : verifier.py cultures langues, puis ranger.py.
Une leçon : @num|classe|titre|pose|durée, puis O objectif, B bulle, E explication, S savais-tu, 1 et 2 étapes, M phrase
magique, C conseil, cinq lignes + (vrai) ou - (faux), V voix, R réponse de l'I.A. (plusieurs lignes), I image.
"""
import json
import re
import unicodedata
from pathlib import Path

ICI = Path(__file__).resolve().parent
R = ICI.parents[2]
AGES = {'CP': 6, 'CE1': 7, 'CE2': 8, 'CM1': 9, 'CM2': 10, '6e': 11}
MATIERES = {
    'cultures': {'nom': 'Le monde et nous', 'source': "BO n° 24 du 13 juin 2024 (EMC) et enseignement laïque des faits religieux", 'priorite': 1, 'couleurs': ('#C2255C', '#FCE0EA')},
    'langues': {'nom': 'Les langues du monde', 'source': "BO n° 31 du 30 juillet 2020 (langues vivantes), éveil à la diversité linguistique", 'priorite': 1, 'couleurs': ('#6741B8', '#EBE3FB')},
}
# n° de chapitre : (matière, titre, classe, pose, accroche, première leçon, dernière leçon)
CHAPITRES = {
    139: ('cultures', 'Ma famille, mes voisins, mes amis', 'CP', 'famille', 'Des familles, des voisins et des bonjours : le monde commence devant ta porte !', 630, 635),
    140: ('cultures', 'Partager, fêter, écrire', 'CE1', 'applaudit', "Des fêtes, des écritures, des lieux à partager : ouvre grand les yeux !", 636, 641),
    141: ('cultures', 'Vivre avec les autres', 'CE2', 'reflechit', "Se disputer, se réconcilier, goûter, comprendre : tout un art !", 642, 647),
    142: ('cultures', 'Se connaître pour se comprendre', 'CM1', 'lecture', "Les idées toutes faites, on les ouvre comme des boîtes !", 648, 653),
    143: ('cultures', 'Citoyens du monde', 'CM2', 'cartable', "Des droits pour tous, des trésors à protéger, et un grand voyage.", 654, 659),
    144: ('cultures', "L'esprit ouvert", '6e', 'eleve-trophee', "Connaître, écouter, respecter : le passeport qui ouvre tout.", 660, 665),
    151: ('cultures', 'Les fêtes de ma famille', 'CP', 'famille', "Mères, pères, grands-parents, anniversaires et Noël : on fête ceux qu'on aime !", 702, 707),
    152: ('cultures', "Les fêtes de l'année", 'CE1', 'applaudit', "Galette, crêpes, œufs, muguet et feux d'artifice : l'année est une ronde !", 708, 713),
    153: ('cultures', 'Les fêtes et les religions', 'CE2', 'lecture', "Lanternes, bougies, lampes et lotus : des lumières pour se comprendre.", 714, 718),
    154: ('cultures', 'Calendriers, zodiaques et Nouvel An', 'CM1', 'reflechit', "La Lune, le Soleil et douze animaux font la course !", 719, 722),
    155: ('cultures', 'Les fêtes du monde', 'CM2', 'cartable', "Bonne année, mille fois ! Et merci à la terre.", 723, 725),
    145: ('langues', 'Le chinois', 'CP-6e', 'applaudit', "Nǐ hǎo ! Des mots qui chantent et des dessins qui se lisent.", 666, 671),
    146: ('langues', "L'arabe", 'CP-6e', 'applaudit', "Marhaban ! Une écriture qui danse de droite à gauche.", 672, 677),
    147: ('langues', 'Le portugais', 'CP-6e', 'applaudit', "Olá ! De Lisbonne à Rio, une langue traverse l'océan.", 678, 683),
    148: ('langues', "L'italien", 'CP-6e', 'applaudit', "Ciao ! Une langue qui chante et qui sent bon le basilic.", 684, 689),
    149: ('langues', "L'allemand", 'CP-6e', 'applaudit', "Hallo ! Des mots longs comme des trains.", 690, 695),
    150: ('langues', 'Le hindi', 'CP-6e', 'applaudit', "Namasté ! L'une des grandes langues de l'Inde.", 696, 701),
}


def lire():
    lecons, l, cle = {}, None, None
    for f in sorted(ICI.glob('cultures-*.txt')) + sorted(ICI.glob('langues-*.txt')):
        for t in f.read_text(encoding='utf-8').splitlines():
            if t.startswith('@'):
                num, classe, titre, pose, duree = t[1:].split('|')
                l = lecons[int(num)] = {'classe': classe, 'titre': titre, 'pose': pose, 'duree': duree, 'items': [], 'reponses': []}
            elif re.match(r'[OBES12MCVRI] ', t) and (cle != 'R' or t[0] == 'I'):  # une réponse peut commencer par « O » ou « C »
                cle = t[0]
                l[cle] = t[2:].strip()
            elif t[:2] in ('+ ', '- '):
                l['items'].append(t[2:].strip())
                l['reponses'].append(t[0] == '+')
            elif cle == 'R' and l:
                l['R'] += '\n' + t
    return lecons


def mots():
    """mots.txt : {leçon: [[affiché, français, enregistrement]]} ; écrit aussi tool/voix/mots.json, à faire dire par une voix de chaque langue."""
    par, voix, num, langue = {}, {}, None, None
    for t in (ICI / 'mots.txt').read_text(encoding='utf-8').splitlines():
        if not t.strip() or t.startswith('#'):
            continue
        if t.startswith('@'):
            num, langue = t[1:].split()
            continue
        l = langue
        if langue == 'xx':
            l, t = t.split(': ', 1)
        mot, fr = (x.strip() for x in t.split('|'))
        lecture, _, ecrit = mot.partition(' · ')
        plat = unicodedata.normalize('NFD', lecture.lower().replace('ß', 'ss'))
        base = f"{l}-" + '-'.join(re.sub(r"[^a-z0-9 -]", '', plat).replace('-', ' ').split())
        clip, n, dit = base, 1, ecrit or lecture
        while clip in voix and voix[clip]['texte'] != dit:  # avô et avó, par exemple
            n += 1
            clip = f'{base}-{n}'
        voix[clip] = {'langue': l, 'texte': dit, 'affiche': mot}
        par.setdefault(int(num), []).append([mot, fr, clip])
    (R / 'tool/voix/mots.json').write_text(json.dumps(voix, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(len(voix), 'mots étrangers,', sum(len(v['texte']) for v in voix.values()), 'signes')
    return par


def main():
    a_dire = mots()
    lecons, plan_f = lire(), R / 'docs/programme/plan.json'
    plan = json.loads(plan_f.read_text(encoding='utf-8'))
    plan['lecons'] = [x for x in plan['lecons'] if x['matiere'] not in MATIERES]
    for m, x in MATIERES.items():
        plan['matieres'][m] = {k: x[k] for k in ('nom', 'source', 'priorite')}
    for m, x in MATIERES.items():
        s = {'chapitres': [], 'lecons': [], 'reponses': {}}
        for n, (mat, titre, classe, pose, accroche, a, b) in CHAPITRES.items():
            siennes = [i for i in range(a, b + 1) if i in lecons]
            if mat != m or not siennes:
                continue
            s['chapitres'].append({'n': n, 'titre': titre, 'couleur': x['couleurs'][0], 'clair': x['couleurs'][1], 'pose': pose, 'accroche': accroche,
                                   'contenu': [lecons[i]['titre'] for i in siennes], 'classe': classe, 'matiere': m})
            for i in siennes:
                l = lecons[i]
                s['lecons'].append({'chap': n, 'titre': l['titre'], 'pose': l['pose'], 'age': f"dès {AGES[l['classe']]} ans", 'duree': l['duree'], 'bulle': l['B'], 'apprendre': l['O'],
                                    'explication': l['E'], 'savais': l['S'], 'etapes': [l['1'], l['2'], 'Réponds aux phrases : vrai ou faux ?'], 'magique': l['M'], 'conseil': l['C'],
                                    'items': l['items'], 'reponses': l['reponses'], 'voix': l['V'], 'type': 'vraifaux', 'num': i, 'image': f'assets/images/{m}/cours-{i}.webp'}
                                   | ({'anglais': a_dire[i]} if i in a_dire else {}))
                s['reponses'][str(i)] = l['R'].strip()
                plan['lecons'].append({'num': i, 'chapitre': n, 'matiere': m, 'classe': l['classe'], 'titre': l['titre'], 'objectif': l['O'], 'image': l['I'], 'fichier': f'cours-{i}.webp'})
        (R / f'tool/programme/lecons/{m}.json').write_text(json.dumps(s, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(m, len(s['lecons']), 'leçons')
    plan_f.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
