# Sons des jeux et des cours de musique

## Déjà fabriqués, sans crédits
`python3 tool/musique/generer.py` écrit tout dans `assets/musique/`, avec la liste dans `sons.json` :
notes à jouer (piano, guitare, flûte, xylophone, batterie), 24 instruments à reconnaître, 12 boucles du studio,
14 exemples pour les cours et 7 karaokés (avec et sans mélodie, syllabes minutées).
Ces dossiers ne sont pas encore déclarés dans `pubspec.yaml` : ils n'entrent dans l'application qu'avec leurs jeux.

## À demander à ElevenLabs au retour des crédits
Une seule génération par ligne, dans la limite de l'abonnement, sans achat de crédits. Ne rien demander « à la manière de » un artiste.

| Fichier | Outil | Demande |
|---|---|---|
| ambiance-musique.mp3 | Musique, 60 s, sans paroles | Gentle playful instrumental for a children's music classroom game, acoustic guitar, glockenspiel, soft hand percussion, 96 bpm, C major, warm, loopable, no vocals |
| ambiance-scene.mp3 | Musique, 60 s, sans paroles | Cheerful small stage show instrumental for a children's karaoke menu, ukulele, claps, light drums, 112 bpm, G major, loopable, no vocals |
| ambiance-monde.mp3 | Musique, 60 s, sans paroles | Curious travel instrumental for a children's world music game, kalimba, hand drums, bamboo flute, 100 bpm, loopable, no vocals |
| voix guide des 7 karaokés | Musique avec paroles | Une voix d'adulte douce chante les paroles exactes de `sons.json`, au tempo indiqué. À recaler sur les syllabes, ou à écarter si le tempo bouge |
| sons d'animaux et d'objets | Effets sonores, 1 à 3 s | chat, chien, vache, coq, cheval, abeille, pluie, vent, porte, sonnette, train, vélo : un son net, sans musique ni voix |
| applaudissements, faux départ, compte à rebours | Effets sonores, 1 à 3 s | small friendly crowd applause / soft comic wrong note / four gentle wood block clicks |
