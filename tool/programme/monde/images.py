#!/usr/bin/env python3
"""Demandes d'images des leçons 630 à 701 et des objets magiques : images.py > demandes.json ({nom: description})."""
import json
from pathlib import Path

plan = json.loads((Path(__file__).resolve().parents[3] / 'docs/programme/plan.json').read_text(encoding='utf-8'))
STYLE = ("Image de film d'animation 3D pour enfants, lumière douce et chaude, couleurs vives, décor clair, soigné et accueillant, une seule idée montrée en grand. "
         "L'essentiel tient dans la bande centrale : 19 % en haut et en bas seront coupés. ")
JAMAIS = (" Aucun humain, aucun visage, aucune main, aucun renard ni mascotte. Aucun texte, aucune lettre, aucun caractère d'aucune écriture, aucun chiffre, aucun logo, aucun drapeau : "
          "livres, cartes, panneaux, cahiers et boîtes restent vierges.")
o = {f"{l['matiere']}-{l['num']}": f"{STYLE}Scène : {l['image']}.{JAMAIS}" for l in plan['lecons'] if l['matiere'] in ('cultures', 'langues')}
MAGIE = ("Carte à collectionner verticale, format portrait 3:4. Objet magique 3D brillant et précieux, seul au centre, en entier, au milieu d'une explosion de lumière violette et dorée, nuages mauves, étoiles, "
         "trois petites bulles lumineuses autour. Objet : ")
o['magie-cultures'] = MAGIE + "une boussole dorée ouverte dont le cadran est un petit globe terrestre lumineux, entourée de rubans de toutes les couleurs noués en cœur." + JAMAIS
o['magie-langues'] = MAGIE + "un coquillage nacré géant d'où sortent des bulles lumineuses de toutes les couleurs, vides, qui s'envolent comme des paroles." + JAMAIS
print(json.dumps(o, ensure_ascii=False, indent=1))
