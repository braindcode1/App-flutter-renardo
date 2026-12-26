# Miamonde, l'aventure des Végéfruités — la bible

**En une phrase.** Derrière le placard de la cuisine, il y a un pays où les Végéfruités gardent les goûts du monde ; un petit nuage qui n'a jamais goûté à rien les range tous, et il faut une recette et quelqu'un pour la goûter afin de les réveiller.

## Les règles du monde
1. Les Végéfruités **ne se mangent pas** : ils gardent le goût de leur aliment. On cuisine la tomate, jamais Tomatina.
2. Quand Fadasse range un goût, sa couleur part avec : l'image devient grise. Elle revient à la première bouchée.
3. Un goût ne se réveille jamais tout seul. Il faut **une recette** et **quelqu'un pour la goûter**.
4. La Grande Table a **360 chaises**, une par épisode. La dernière est pour Fadasse.
5. Le couteau, la râpe, le four et le feu : toujours le Chef Potiron ou un autre adulte.
6. Personne n'est forcé de manger. On goûte un petit morceau, et on a le droit de ne pas aimer.
7. Aucun aliment n'est « interdit » ni « magique ». On ne parle jamais de poids ni de corps à changer.
8. Une allergie n'est jamais un caprice, ni une blague.

## Les personnages
- **Noé**, l'élève. Il n'aime rien, puisqu'il n'a rien goûté. Phrase : « Et… il en reste ? »
- **Tomatina**, gardienne des tomates. Vive, tendre, un peu théâtrale. Accent d'Espagne léger.
- **Le Chef Potiron**, l'adulte de la cuisine. Bon vivant, précis. « Un filet, pas une rivière ! »
- **Fadasse**, petit nuage gris. Il range les goûts, « ça fait du bruit ». Il n'est pas méchant : personne ne lui a jamais rien proposé.
- **Le narrateur** (Simon) : il raconte de petites vérités avec beaucoup de sérieux.
- Chaque épisode invite le gardien d'un aliment.

## Le modèle d'un épisode (2 à 3 minutes, plus les génériques)
1. **La maison** — une petite faim, le placard brille.
2. **Miamonde** — on rencontre le gardien de l'aliment.
3. **Le gris** — Fadasse range le goût. Le vrai problème de l'histoire.
4. **La recette** — la liste de courses se coche, le geste d'hygiène, le geste de l'adulte.
5. **La bouchée** — les cinq sens, la couleur revient, Noé donne son avis (il peut ne pas aimer).
6. **La Grande Table** — une chaise de moins à remplir, et Fadasse regarde de loin.
Fin : la recette et sa liste, puis 8 secondes du prochain épisode.

## Ce que chaque épisode relie dans l'application
Une **recette** de La cantine · sa **liste de courses** · la **fiche** de son aliment · un **cours** · un **jeu**. Tout est dans `s01.json` (saison 1, tournée) et `s02.json` (saison 2, fiches prêtes, pas encore de voix) ; les quantités, les allergènes et les valeurs viennent des données de l'application (`recettes.json`, `aliments.json`), jamais du scénario.

## Les douze saisons (30 épisodes chacune)
| Saison | Titre | Ce qu'on apprend | Où en est Fadasse |
|---|---|---|---|
| 1 | Le potager sans couleurs | Les aliments un par un, les cinq sens | Il range, puis goûte une cuillère |
| 2 | Le marché des quatre saisons | Ce qui pousse, et quand | Il a aimé, et il a honte |
| 3 | Les petits cuisiniers | Les gestes, les ustensiles, la sécurité | Il veut apprendre, sans le dire |
| 4 | La cuisine du monde | Un pays, un plat, une porte | Il se perd dans un pays très épicé |
| 5 | Le laboratoire des saveurs | Ce qui fond, gonfle, dore, fermente | Il découvre qu'il est fait d'eau |
| 6 | La ferme et la mer | D'où viennent le lait, les œufs, le poisson, le blé | Il fait pleuvoir sur un champ : ça pousse |
| 7 | Le matin, midi et soir | Les repas et la faim qui parle | Il apprend à dire « j'ai faim » |
| 8 | La grande liste de courses | Choisir, compter, comparer, porter | Il rend les goûts, un par un, dans des sacs |
| 9 | Rien ne se perd | Les restes, les bocaux, le compost | Il retrouve un goût qu'il avait oublié |
| 10 | Les repas de fête | Inviter, faire de la place | Personne n'ose l'inviter |
| 11 | Le corps à table | Les os, les dents, le sommeil, l'énergie | Il tombe malade, on lui fait une soupe |
| 12 | La Grande Table | Trois cent soixante chaises | La dernière chaise porte son nom |

## Méthode
Voix : `tool/serie/dialogues/m01eNN.json` (réutiliser les phrases déjà enregistrées). Film : `tool/serie/episodes/m01eNN.mjs`. Génériques : `tool/serie/episodes/miamonde-generique.mjs`, avec les comédiens de l'épisode. Contrôles : `tool/serie/GUIDE-EPISODE.md`.
