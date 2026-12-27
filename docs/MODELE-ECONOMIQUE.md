# Le modèle économique, classe par classe

| Ce que le parent paie | Prix | Ce qui s'ouvre |
|---|---|---|
| L'application | 9,90 € | un enfant et la classe de son choix (leçons, quiz, jeux), plus tout ce qui n'a pas de classe |
| Une classe de plus | 14,90 €, une fois | ses leçons, ses quiz et ses jeux, pour toute la famille |
| Le CM2 | 14,90 €, une fois | le CM2 **et la 6e, offerte** |
| Un enfant de plus (4 au total) | 14,90 €, une fois | sa progression et sa première classe, offerte |

Toujours ouverts : la bibliothèque, les histoires, la récré, l'avatar, le Grand Monde, les chansons, et les jeux sans leçon.

## Les règles
- **La classe comprise** est la première choisie pour l'enfant. Elle se corrige pendant 7 jours, puis ne change plus.
- **La 6e offerte** vient du CM2 *acheté* (`classe_cm2`). Un enfant dont la classe comprise est le CM2 n'a pas la 6e.
- **Les jeux suivent leur classe** : un jeu est dans les classes de toutes les leçons qui le proposent (`leconsDuJeu`). Classe fermée,
  jeu fermé. Classe ouverte, il s'ouvre après sa leçon, comme avant. Les jeux sans leçon s'ouvrent avec le nombre d'activités.
- **Une famille d'avant** (application déjà utilisée quand la version 1.22.0 arrive) garde tout. La version sans Internet aussi.
- **Un achat remboursé** se referme au démarrage suivant. Sans réseau, on garde ce qui est connu.
- **L'enfant ne voit ni prix ni invitation à acheter** : une leçon fermée dit « une autre classe » et ramène à la sienne. La page des
  achats est derrière la porte parentale (règles « Familles » de Google Play).

## Dans le code
- `lib/data/boutique.dart` : les 9 identifiants (ne jamais les renommer), les droits (`Acces`), Google Play (`GooglePlay`, `Boutique`).
- `lib/ecrans/boutique.dart` : leçon d'une autre classe, page des achats, ajout d'un enfant, fête de déblocage et son film.
- Porte unique : `EcranActivite` et `EcranDevoir` ; pour les jeux, `JeuxOuverts.ouvert`.
- Les films : `tool/serie/deblocages.mjs`, rangés sur le site dans `/deblocages-riko/`. Sans Internet, l'animation suffit.
- Les tests : `test/boutique_test.dart`, avec un faux magasin.

Les prix ne sont jamais écrits dans l'application : Google Play les donne, dans la monnaie de la famille. Les achats ne marchent que dans
une application installée depuis Google Play. Aucun serveur : un téléphone modifié peut tricher, c'est le prix d'une application sans compte.
