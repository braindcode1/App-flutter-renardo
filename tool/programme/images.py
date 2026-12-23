"""Prépare la commande d'images pour Lovable à partir du plan :
python3 tool/programme/images.py → docs/programme/IMAGES-LOVABLE.md (quatre lots)
"""
import json
from pathlib import Path

R = Path(__file__).resolve().parents[2]
p = json.loads((R / 'docs/programme/plan.json').read_text())
L, J = p['lecons'], p['jeux']
lots = [('musique, icônes et affiches', [l for l in L if l['matiere'] == 'musique']),
        ('6e, première partie', [l for l in L if l['classe'] == '6e' and l['matiere'] in ('francais', 'maths', 'anglais', 'espagnol', 'apprendre', 'art', 'sport')]),
        ('6e, fin, et CM2', [l for l in L if l['matiere'] not in ('musique', 'evar') and (l['classe'] == 'CM2' or l['classe'] == '6e' and l['matiere'] not in ('francais', 'maths', 'anglais', 'espagnol', 'apprendre', 'art', 'sport'))]),
        ('CP à CM1, et Mon corps et les autres', [l for l in L if l['matiere'] == 'evar' or l['matiere'] != 'musique' and l['classe'] not in ('6e', 'CM2')])]
assert sum(len(x) for _, x in lots) == len(L)
cases = [(f"icone-{j['id']}", j['icone']) for j in J] + [('matiere-musique', p['salles'][0]['icone'].replace(' dans un rond', '')), ('matiere-evar', p['salles'][1]['icone'].replace(' dans un rond', ''))]
o = ['''# Images à réaliser pour l'application Renardeau

## Règles absolues, pour toutes les images
- Aucun texte, aucune lettre, aucun chiffre lisible, aucun logo, aucune signature : cahiers, panneaux, cartes, partitions, écrans et étiquettes restent vierges ou couverts de simples traits. Les notes de musique dessinées sont permises.
- Jamais de renard ni de mascotte. Les écureuils sont gris, pas roux.
- Aucun personnage, marque, jeu vidéo ou œuvre célèbre reproduits. Aucune personne célèbre.
- Une génération par image ; ne refaire que celles qui ne respectent pas ces règles.

## Images de leçon
PNG carré 1024 × 1024, nom exact, dans media/images/. L'essentiel tient dans la bande centrale : le haut et le bas (19 % chacun) seront coupés.
Style : image de film d'animation 3D pour enfants, lumière douce et chaude, couleurs vives, décor clair et accueillant.
Aucun humain, même au loin : quand la description parle d'enfants, d'élèves, d'une main ou d'un personnage, dessine de jeunes animaux de la forêt. Une seule idée par image, montrée en grand. Scènes sobres et rassurantes pour le corps et la sécurité.

## Affiches de jeu
PNG carré 1024 × 1024, nom exact. Même style que les affiches « affiche-<id>.png » déjà faites : illustration de livre jeunesse, crayon de couleur et gouache, lumière chaude, énergie d'un niveau de jeu, vue en légère plongée. Laisse vide le tiers inférieur gauche. Aucun héros.

## Planches d'icônes
PNG carré 1536 × 1536 : une grille de 3 × 3 cases égales sur fond blanc pur, un objet par case, centré, séparé des autres et loin du bord de sa case. Objets 3D arrondis et brillants comme des jouets, couleurs vives, sans ombre au sol, sans cadre ni fond de couleur.
''']
for i, (nom, ls) in enumerate(lots, 1):
    extra = len(J) + 4 if i == 1 else 0
    o.append(f'\n## LOT {i} : {nom} ({len(ls) + extra} images)\n\nCollection « Programme lot {i} ».\n')
    o += [f"- {l['matiere']}-cours-{l['num']}.png — {l['titre']} ({l['classe']}, {l['objectif'][0].lower() + l['objectif'][1:]}) — {l['image']}" for l in ls]
    if i == 1:
        o.append('\n### Affiches de jeu\n')
        o += [f"- affiche-{j['id']}.png — {j['titre']} — {j['regle']}" for j in J]
        o.append("\n### Planches d'icônes, cases de gauche à droite puis de haut en bas\n")
        for k in range(4):
            c = cases[9 * k:9 * k + 9]
            o.append(f'- planche-icones-programme-{k + 1}.png — ' + ' ; '.join(f'{n + 1}. {t}' for n, (_, t) in enumerate(c)) + (' ; les autres cases restent blanches' if len(c) < 9 else ''))
        o.append('\nNoms des cases, pour la découpe (`tool/tuto-jeux/icones.py`) : ' + ' ; '.join(f'planche {k + 1} : ' + ', '.join(n for n, _ in cases[9 * k:9 * k + 9]) for k in range(4)))
(R / 'docs/programme/IMAGES-LOVABLE.md').write_text('\n'.join(o) + '\n')
print([(n, len(x)) for n, x in lots], 'images en tout :', len(L) + len(J) + 4)
