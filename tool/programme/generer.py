"""Construit le plan des leçons et des jeux à réaliser, à partir de plan.txt et jeux.txt :
python3 tool/programme/generer.py  → docs/programme/plan.json et docs/programme/PLAN-LECONS-ET-JEUX.md
Rien n'entre dans l'application : c'est la liste de travail. Les numéros continuent après la dernière leçon.
"""
import collections
import json
import re
from pathlib import Path

R = Path(__file__).resolve().parents[2]
CLASSES = {'CP': 6, 'CE1': 7, 'CE2': 8, 'CM1': 9, 'CM2': 10, '6e': 11}
d = json.loads((R / 'assets/data/ia-enfants.json').read_text())
matiere_de = {c['n']: c['matiere'] for c in d['chapitres']}
nom_age = {v: k for k, v in CLASSES.items()}
faites = collections.defaultdict(collections.Counter)
for a in d['activites']:
    faites[matiere_de[a['chap']]][nom_age[int(re.search(r'\d+', a['age'])[0])]] += 1

matieres, blocs = {}, collections.OrderedDict()
for l in (R / 'tool/programme/plan.txt').read_text().splitlines():
    if l.startswith('# '):
        m, nom, source, prio = l[2:].split('|')
        matieres[m] = {'nom': nom, 'source': source, 'priorite': int(prio)}
        continue
    c, titre, objectif, image = l.split('|')
    blocs.setdefault((m, c), []).append((titre, objectif, image))

num, chap = max(a['num'] for a in d['activites']), max(c['n'] for c in d['chapitres'])
lecons = []
for (m, c), ls in blocs.items():
    chap += 1
    for titre, objectif, image in ls:
        num += 1
        lecons.append({'num': num, 'chapitre': chap, 'matiere': m, 'classe': c, 'titre': titre, 'objectif': objectif, 'image': image, 'fichier': f'cours-{num}.webp'})
jeux = []
for l in (R / 'tool/programme/jeux.txt').read_text().splitlines():
    i, titre, m, vague, regle, image, icone = l.split('|')
    jeux.append({'id': i, 'titre': titre, 'matiere': m, 'vague': int(vague), 'regle': regle, 'icone': image, 'icone_ecran': icone})
reclasser = [
    {'num': [62, 63, 64, 65, 66, 67], 'de': "L'histoire, CM1", 'vers': "L'histoire, CM2", 'pourquoi': 'BO n° 22 du 28 mai 2026 : la période de 1792 à nos jours passe en CM2'},
    {'num': [315, 316], 'de': 'La géographie, CM1', 'vers': 'La géographie, CM2', 'pourquoi': "BO n° 22 du 28 mai 2026 : régions, eau douce et Union européenne passent en CM2"},
    {'num': [261, 267, 268, 269, 270, 271], 'de': "L'art, CP à CM1", 'vers': 'La musique, mêmes classes', 'pourquoi': 'ces six leçons parlent déjà de musique ; elles gardent leur numéro'},
]
salles = [
    {'matiere': 'musique', 'icone': 'une clé de sol dans un rond', 'salle': 'salle-musique.glb : piano, batterie, guitare sur pied, petite scène et tapis en portée', 'voix': 'presente-musique, salle-musique'},
    {'matiere': 'evar', 'icone': 'deux mains qui se tiennent dans un rond', 'salle': 'salle-libre.glb, déjà faite', 'voix': 'presente-evar, salle-evar'},
]
plan = {'reclasser': reclasser, 'salles': salles, 'matieres': matieres, 'faites': faites, 'lecons': lecons, 'jeux': jeux}
D = R / 'docs/programme'
D.mkdir(parents=True, exist_ok=True)
(D / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n')

o = [f'# Plan des leçons et des jeux à réaliser\n\n{len(lecons)} leçons (n° {lecons[0]["num"]} à {num}) et {len(jeux)} jeux. Les titres et les objectifs sont à relire sur le Bulletin officiel avant la rédaction.\n']
o.append('| Matière | ' + ' | '.join(CLASSES) + ' | À faire |\n|---|' + '---|' * 7)
for m, x in matieres.items():
    n = collections.Counter(l['classe'] for l in lecons if l['matiere'] == m)
    o.append(f"| {x['nom']} | " + ' | '.join(f'{faites[m][c]} + {n[c]}' if n[c] else str(faites[m][c]) for c in CLASSES) + f' | {sum(n.values())} |')
o.append('\nDans chaque case : leçons déjà faites + leçons à faire.\n')
for m, x in matieres.items():
    o.append(f"\n## {x['nom']}\n\nTexte de référence : {x['source']}.\n\n| N° | Classe | Leçon | Ce qu'on apprend | Image à réaliser |\n|---|---|---|---|---|")
    o += [f"| {l['num']} | {l['classe']} | {l['titre']} | {l['objectif']} | {l['image']} |" for l in lecons if l['matiere'] == m]
o.append('\n## Jeux\n\n| Jeu | Matière | Vague | Règle | Icône à réaliser |\n|---|---|---|---|---|')
o += [f"| {j['titre']} (`{j['id']}`) | {matieres[j['matiere']]['nom']} | {j['vague']} | {j['regle']} | {j['icone'].capitalize()} |" for j in jeux]
o.append('\n## Leçons déjà faites à changer de place\n\n| Leçons | De | Vers | Pourquoi |\n|---|---|---|---|')
o += [f"| {', '.join(map(str, r['num']))} | {r['de']} | {r['vers']} | {r['pourquoi']} |" for r in reclasser]
o.append('\n## Icône, salle 3D et voix des deux nouvelles matières\n\n| Matière | Icône | Salle 3D | Voix |\n|---|---|---|---|')
o += [f"| {matieres[x['matiere']]['nom']} | {x['icone']} | {x['salle']} | {x['voix']} |" for x in salles]
nl, nj = len(lecons), len(jeux)
o.append(f'''
## Tout ce qu'il faut produire

- {nl} leçons écrites avec leur quiz, et {nl} réponses de l'I.A. enregistrées.
- {nl} images de leçon, dans `assets/images/<matière>/cours-N.webp`. Jamais Renardeau ni un renard dessiné dans l'image.
- {nl} voix de leçon et {nl} vidéos de cours.
- {nj} icônes de jeu, {nj} affiches, {3 * nj} captures d'écran (prises toutes seules) et {nj} vidéos tutoriel.
- 2 icônes de matière, 1 salle 3D et 4 voix de présentation.

Les leçons sans jeu à elles reprennent un jeu proche de leur matière, comme aujourd'hui.

## Règles

- Aucun micro : l'application n'écoute jamais l'enfant. Au karaoké, il chante et touche les syllabes en rythme.
- Les sons des instruments sont fabriqués par l'application, sans fichier acheté.
- Chansons traditionnelles ou originales seulement : Frère Jacques, Au clair de la lune, Sur le pont d'Avignon, Une souris verte, Alouette, À la claire fontaine, Ah ! vous dirai-je, maman, Il était un petit navire, Dans la forêt lointaine, Cadet Rousselle, La Marseillaise, l'Ode à la joie.
- « Mon corps et les autres » est facultatif : relecture par un professionnel et accès ouvert par le parent.
- L'histoire est complète en 6e. La salle « La géométrie » existe sans leçon : la géométrie reste dans les maths.
''')
(D / 'PLAN-LECONS-ET-JEUX.md').write_text('\n'.join(o) + '\n')
print(len(lecons), 'leçons', len(set(l['chapitre'] for l in lecons)), 'chapitres', len(jeux), 'jeux', collections.Counter(l['classe'] for l in lecons))
