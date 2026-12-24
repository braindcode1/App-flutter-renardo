# Les jeux de « Le monde et nous » et « Les langues du monde »

Quatre jeux 3D sont prêts dans `jeux-src/jeux/` (avec leur test). Ils se jouent debout ou couché, sans chrono, sans vies, sans micro et sans Internet. Chaque erreur est expliquée.

Pour les mettre dans l'application :

1. Coller les blocs Dart ci-dessous dans `lib/jeux/catalogue.dart`, une fois les leçons 630 à 701 dans `ia-enfants.json`.
2. Reconstruire le bundle : `cd jeux-src && npm run build`. Il n'a pas été reconstruit ici.
3. Ajouter les icônes et les affiches. Sans elles, l'application dessine ses images de repli.
4. Lancer les tests : `flutter test`.

## Bloc Dart à coller

Dans la liste `jeux` :

```dart
  Jeu(id: 'tour-des-bonjours', titre: "Le tour des bonjours", accroche: "Dix langues, dix bonjours !", regle: "Lis le bonjour, puis touche sa langue. Le globe tourne pour te montrer où on la parle.", pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.waving_hand_rounded, seuil: 1, activite: 633),
  Jeu(id: 'ecritures-du-monde', titre: "Les écritures du monde", accroche: "Fais voler les mots !", regle: "Reconnais l'écriture portée par chaque montgolfière, puis trie les étiquettes.", pose: 'dictee', couleur: Couleurs.bleu, icone: Icons.translate_rounded, seuil: 1, activite: 641),
  Jeu(id: 'pont-de-la-paix', titre: "Le pont de la paix", accroche: "Des mots qui rapprochent", regle: "Lis la dispute, puis choisis la phrase qui apaise. Chaque bonne phrase pose une planche du pont.", pose: 'reflechit', couleur: Couleurs.vert, icone: Icons.handshake_rounded, seuil: 1, activite: 643),
  Jeu(id: 'valise-du-voyageur', titre: "La valise du voyageur", accroche: "Prépare ton voyage !", regle: "Choisis deux pays. Pour chacun, prends quatre objets utiles, puis trouve les gestes de respect.", pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.luggage_rounded, seuil: 1, activite: 659),
```

Dans `ambiances`, ajouter les identifiants aux ensembles qui existent déjà :

```dart
  'langues': { /* … */ 'tour-des-bonjours', 'ecritures-du-monde' },
  'ambiances/ambiance-scene': { /* … */ 'pont-de-la-paix' },
  'ambiances/ambiance-monde': { /* … */ 'valise-du-voyageur' },
```

Aucune voix n'est encore enregistrée pour ces jeux : leurs textes sont tous écrits à l'écran, et les fichiers ne contiennent aucun `api.dire` nouveau. Ajouter la voix `jeu-<id>` (la règle, mot pour mot) quand elle sera prête.

## Consignes communes aux images

- Icône : `assets/jeux/icones/icone-<id>.webp`, un objet seul, fond transparent.
- Affiche : `assets/jeux/affiches/affiche-<id>.webp`, carrée, tiers inférieur gauche libre (Riko y est ajouté par l'application).
- Ni texte, ni lettre, ni personnage, ni animal, ni drapeau, ni marque.

## 1. Le tour des bonjours — `tour-des-bonjours`

- **Leçon** : 633, CP, « Bonjour en dix langues ». Convient aussi aux leçons 666, 672, 678, 684, 690 et 696.
- **Règle** : un bonjour s'affiche avec sa prononciation. L'enfant choisit sa langue parmi trois. Le globe tourne, éclaire des pays où on la parle et y plante une épingle. Le bouton « Montre-moi où sur le globe » donne un indice sans rien enlever.
- **Dix langues** : chinois, arabe, portugais, italien, allemand, hindi, espagnol, anglais, japonais, swahili. « Olá » et « hola » ne sont jamais proposés ensemble, car ils se prononcent presque pareil.
- **Icône** : `A friendly 3D cartoon desk globe on a small golden stand, soft rounded shapes, green continents and blue oceans, a few small orange map pins, single object centered, soft studio light, transparent background, no text, no letters, no flags, no characters, no animals`
- **Affiche** : `Square 3D cartoon poster, a large bright globe in the upper right area surrounded by empty colorful speech bubbles floating in a clear blue sky, soft clouds, warm light, purple and orange accents, the lower left third is empty calm sky and grass, no text, no letters, no flags, no characters, no animals, no logos`
- **Voix à enregistrer (français)** :
  - `jeu-tour-des-bonjours` : « Lis le bonjour, puis touche sa langue. Le globe tourne pour te montrer où on la parle. »
  - « Dans quelle langue dit-on ce bonjour ? »
  - « Répète ce bonjour, puis on repart ! »
  - « Saluer quelqu'un dans sa langue, c'est lui faire un petit cadeau. »
- **Voix à enregistrer (par une personne ou une voix de chaque langue)** : nǐ hǎo ; marhaban ; olá ; ciao ; hallo ; namasté ; hola ; hello ; konnichiwa ; jambo.

## 2. Le pont de la paix — `pont-de-la-paix`

- **Leçon** : 643, CE2, « Se disputer, puis se réconcilier ».
- **Règle** : sept disputes. L'enfant choisit la phrase qui apaise parmi trois ; une planche se pose. Le pont fini, les deux amis se rejoignent au milieu.
- **Étapes suivies** : se calmer, parler avec « je », écouter, chercher une solution, s'excuser et réparer, demander de l'aide. La dernière rappelle que des moqueries répétées ne sont pas une dispute : on en parle à un adulte.
- **Icône** : `A small 3D cartoon wooden rope bridge with warm brown planks, gently arched, soft rounded shapes, single object centered, soft studio light, transparent background, no text, no characters, no animals`
- **Affiche** : `Square 3D cartoon poster, a wooden rope bridge joining two round green hills above a calm blue river, placed in the upper right area, one last plank glowing softly, golden morning light, the lower left third is empty calm water and grass, no text, no letters, no characters, no animals, no logos`
- **Voix à enregistrer** :
  - `jeu-pont-de-la-paix` : « Lis la dispute, puis choisis la phrase qui apaise. Chaque bonne phrase pose une planche du pont. »
  - « Quelle phrase apaise ? »
  - « Le pont est fini : ils peuvent se parler et se retrouver. »
  - « Je me calme, je dis « je », j'écoute, et on cherche une solution ensemble. »
  - Les sept disputes et leurs explications (tableau `DISPUTES` du jeu).

## 3. Les écritures du monde — `ecritures-du-monde`

- **Leçon** : 641, CE1, « Les écritures du monde ». Convient aussi aux leçons 669, 675 et 699 (CM1).
- **Règle** : 1) chaque montgolfière porte un mot, l'enfant reconnaît son écriture ; 2) trois tris : toucher les deux étiquettes de l'écriture demandée parmi six.
- **Sept écritures** : latine, arabe, chinoise, devanagari, grecque, cyrillique, braille.
- **Polices** : les mots utilisent les polices du téléphone. Le jeu vérifie au départ que chaque signe s'affiche ; une écriture absente est laissée de côté, pour ne jamais montrer de carré vide. À contrôler une fois sur un vrai téléphone.

| Français | Arabe | Chinois | Hindi | Grec | Russe | Braille (français) |
|---|---|---|---|---|---|---|
| soleil | شمس | 太阳 | सूर्य | ήλιος | солнце | ⠎⠕⠇⠑⠊⠇ |
| eau | ماء | 水 | पानी | νερό | вода | ⠑⠁⠥ |
| livre | كتاب | 书 | किताब | βιβλίο | книга | ⠇⠊⠧⠗⠑ |
| lune | قمر | 月亮 | चाँद | φεγγάρι | луна | ⠇⠥⠝⠑ |
| maison | بيت | 房子 | घर | σπίτι | дом | ⠍⠁⠊⠎⠕⠝ |
| ami | صديق | 朋友 | दोस्त | φίλος | друг | ⠁⠍⠊ |
| paix | سلام | 和平 | शांति | ειρήνη | мир | ⠏⠁⠊⠭ |

- **Icône** : `A 3D cartoon hot air balloon with a blank cream label on its front, blue and orange envelope, small wicker basket, soft rounded shapes, single object centered, soft studio light, transparent background, no text, no letters, no characters, no animals`
- **Affiche** : `Square 3D cartoon poster, seven colorful hot air balloons with blank cream labels floating in a bright blue sky, grouped in the upper right area, soft green hills far below, the lower left third is empty calm sky and meadow, no text, no letters, no characters, no animals, no logos`
- **Voix à enregistrer** :
  - `jeu-ecritures-du-monde` : « Reconnais l'écriture portée par chaque montgolfière, puis trie les étiquettes. »
  - « Quelle est cette écriture ? »
  - « Touche les deux étiquettes de la même écriture. »
  - « Lettres, caractères ou points : chaque écriture sert à garder des paroles. »
  - Les sept indices et les sept petits savoirs (tableau `ECRITURES` du jeu).

## 4. La valise du voyageur — `valise-du-voyageur`

- **Leçon** : 659, CM2, « Voyager en respectant les autres ». Convient aussi aux leçons 649 et 654.
- **Règle** : l'enfant choisit deux pays parmi cinq (Japon, Maroc, Brésil, Inde, Allemagne). Pour chacun, il lit la fiche (langue, monnaie, bonjour), prend quatre objets utiles sur six, puis choisit trois gestes de respect.
- **Principe** : chaque choix est expliqué. Les textes disent « certains », « souvent » ou « peut » quand une habitude ne vaut pas pour tout le monde.
- **Icône** : `An open 3D cartoon orange travel suitcase with golden clasps, neatly packed with a folded blue sweater, a small notebook and a water bottle, soft rounded shapes, single object centered, soft studio light, transparent background, no text, no letters, no logos, no characters, no animals`
- **Affiche** : `Square 3D cartoon poster, an open orange suitcase neatly packed with a folded sweater, a notebook, a water bottle and a sun hat, placed in the upper right area on a sunny train station platform, soft blue sky, the lower left third is empty calm platform floor, no text, no letters, no logos, no flags, no characters, no animals`
- **Voix à enregistrer** :
  - `jeu-valise-du-voyageur` : « Choisis deux pays. Pour chacun, prends quatre objets utiles, puis trouve les gestes de respect. »
  - « Où veux-tu aller ? »
  - « Choisis quatre objets utiles. »
  - « Quel est le bon geste ? »
  - « Un bon voyageur dit bonjour, demande avant de photographier et ne laisse aucun déchet. »
  - Les explications des objets et des gestes (tableau `PAYS` du jeu).

## Dix autres idées de jeux

| Jeu | Leçon | Règle |
|---|---|---|
| L'arbre de ma famille | 636, CE1 | Accrocher les étiquettes « grand-mère », « oncle », « cousine »… sur les bonnes branches d'une famille imaginaire. |
| Le bus tranquille | 637, CE1 | À chaque arrêt, choisir le geste qui rend le trajet agréable pour tous. |
| Le calendrier des fêtes | 639, CE1 | Poser chaque fête sur la bonne saison ; les fêtes qui changent de date ont une case spéciale. |
| La grande table | 645, CE2 | Reconstituer un plat à partir de ses ingrédients, puis trouver ce que les tables du monde ont en commun. |
| Le train des mots voyageurs | 653, CM1 | Faire descendre chaque mot français (sucre, pyjama, piano…) à la gare de la langue d'où il vient. |
| Vrai ou idée toute faite ? | 650, CM1 | Remplacer « tous les… » par une phrase juste, comme « certains… » ou « beaucoup de… ». |
| Les gardiens du patrimoine | 658, CM2 | Relier un trésor à son pays, puis choisir l'action qui le protège. |
| La balance des règles | 661, 6e | Ranger chaque phrase dans le bon plateau : coutume, règle ou loi. |
| Les fusées des nombres | 667, 673, 679, 685, 691, 697, CE1 | Choisir une langue, puis allumer les étages de la fusée de un à dix dans l'ordre. |
| Le puzzle des caractères | 669, CM1 | Assembler des caractères simples pour en former de nouveaux : deux arbres pour un bois, soleil et lune pour « clair ». |
