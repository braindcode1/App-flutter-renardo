# Jouer à plusieurs dans le monde des éléments

## Ce qui est fait : le même Wi-Fi, sans Internet

- Jusqu'à 6 téléphones. L'un crée un code de 5 signes, les autres l'écrivent. Menu du monde → « Jouer à plusieurs », derrière la porte des parents.
- Chacun voit les autres marcher et conduire, peut les rejoindre dans leur monde, et leur dire des mots tout faits (avec les voix déjà enregistrées).
- Les téléphones se parlent directement (`lib/jeux/partie_monde.dart`, port 47322). Le téléphone qui a donné le code fait passer les nouvelles ; s'il part, la partie s'arrête.
- Ce qui voyage : le personnage choisi, ses vêtements, sa place dans le monde, l'identifiant d'un mot tout fait. Jamais de prénom, de texte libre, de son, d'image ni de progrès.
- Chaque message reçu est vérifié. Un téléphone qui envoie trop ou n'importe quoi est déconnecté ; douze codes faux ferment la partie.
- La scène montre les amis avec `jeux-src/aventure-amis.js`.

### Ses limites

- Le Wi-Fi d'une école, d'un hôtel ou d'un café interdit souvent aux appareils de se voir. Un partage de connexion depuis le téléphone d'un adulte contourne cela, et marche sans forfait Internet.
- Chacun fait sa propre course. Une course commune, avec un même départ et un même classement, reste à faire : elle n'a pas besoin d'Internet.
- Les pièces, étoiles et Brumeux restent propres à chaque téléphone.
- Essayé entre plusieurs parties sur un même ordinateur ; à essayer sur de vrais téléphones, dont un partage de connexion.

## Jouer par Internet : possible, mais à décider

Il faut un serveur relais, joignable de partout, qui fait passer les messages. Le jeu parle déjà la bonne langue (les messages ci-dessus) : la partie technique est la plus petite.

Ce que cela change :

| Sujet | Ce qu'il faut |
| --- | --- |
| Serveur | Un service toujours allumé, à payer et à surveiller. Le prix dépend du fournisseur : à chiffrer avant de décider. |
| Enfants | Des parties seulement par code, jamais avec des inconnus ; pas de liste de joueurs, pas de texte libre. |
| Données | L'adresse Internet du téléphone passe par le serveur : c'est une donnée personnelle (RGPD), avec des mineurs. |
| Google Play | Refaire la déclaration « Sécurité des données » et relire les règles du programme Familles. |
| Promesse | L'application dit aujourd'hui que rien ne quitte le téléphone : il faudrait changer ces textes et la page de confidentialité. |

Rien de tout cela n'est ouvert. Conseil : essayer d'abord le Wi-Fi avec de vrais enfants, puis décider.
