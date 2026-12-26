# Une leçon filmée à partir des modèles de L’École de Riko
Fraisie, professeure de cuisine, et Bruno, professeur de maths, répartissent six fraises à parts égales. Cette scène originale muette est générée en 3D à partir des deux vrais GLB et de six gestes du catalogue. Ce n'est pas une vidéo IA et aucun outil d'IA n'est requis pour la rejouer. Les portraits sont stylisés.

**Entrée** : l'archive `Riko_25_Professeurs_V16_30_Gestes_GLB.zip`. Les fichiers sont chargés directement depuis leur archive, après validation de leurs empreintes ; ils ne sont pas dupliqués dans cet exemple.

**Rejouer.** Disposer de Node, FFmpeg (avec libx264) et unzip. Installer Three 0.187.0, Playwright 1.66.1, @sparticuz/chromium 158.0.1 dans un projet Node, puis :
```sh
export RIKO_NODE_PACKAGES="/chemin/absolu/vers/le/projet-node"
node film_cantine.mjs /chemin/vers/Riko_25_Professeurs_V16_30_Gestes_GLB.zip images-controle --apercu
node film_cantine.mjs /chemin/vers/Riko_25_Professeurs_V16_30_Gestes_GLB.zip film-final
```
`CHROMIUM_PATH` peut pointer vers une installation Chromium compatible. Toutes les requêtes de rendu sont limitées au serveur de boucle locale, sans CDN ni compte. La vidéo obtenue fait 688×522, 284 images à 24 i/s (11,83 s), H.264 sans piste audio. Les légendes françaises permettent de suivre la démonstration sans le son. Trois plans de contrôle sont les images fixes 43, 134, 242 ; le rapport joint compare les images décodées du MP4 à leurs originales PNG.

**Pour changer de leçon :** les trois situations sont dans `phases` ; les textes du tableau dans `board()` ; les six poses dans `expr()` et `frame()` ; les bols et les fraises sont des objets originaux dans la scène. Les mouvements réels sont `Classe_Montrer_une_dimension`, `Classe_Ecouter_une_question`, `Classe_Indiquer_le_tableau`, `Classe_Compter_sur_ses_doigts`, `Classe_Feliciter_du_pouce` et `Classe_Inviter_a_prendre_la_parole`. Les gestes sont joués par le squelette ; sourcils, bouches et clignements par les cibles de déformation du visage. Les fraises de démonstration bougent automatiquement, sans simuler une prise de chaque fraise par les doigts.
