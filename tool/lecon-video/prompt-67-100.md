Tu produis les vidéos de cours de Renardeau, leçons 67 à 100 : 34 vidéos, voix comprises.
Mika valide les dépenses décrites ici, dans leurs limites. Réponds-lui en français, avec des mots simples.

# Où travailler

- Dépôt : braindcode1/App-flutter-renardo. Branche : claude/lecons-video-67-100, déjà créée. Tu ne pousses que cette branche (git push -u origin claude/lecons-video-67-100). Jamais main, pas de demande de fusion, jamais de push forcé.
- Lis d'abord tool/lecon-video/REPARTITION.md, agent.md (sections 1 bis et 1 ter), puis l'en-tête de chaque script de tool/lecon-video/. En cas de différence, ce message l'emporte.
- Les leçons 1 à 66 et 101 à 346 appartiennent à d'autres sessions : n'y touche pas. Une autre session (leçons 201 à 300) attend le même compte ElevenLabs.

# Ce qui existe déjà

- Les 34 scénarios sont relus (statut « relu ») : 296 scènes, 34 654 caractères.
- Les 193 images (lot 2) sont déjà créées sur Lovable, projet 0fe03c24-ec78-4ef4-b456-fa1986d23324, fichiers media/images/<nom>.png. NE LES REDEMANDE PAS. Il faut les télécharger, les regarder et les ranger.
- Il manque les voix, puis les rendus.

# Règles absolues

- Aucune clé ni mot de passe dans un fichier, un commit ou un message.
- Ne dessine et ne génère jamais Renardeau, ni un renard. N'utilise pas Higgsfield.
- Ne modifie pas l'application ni assets/data/ia-enfants.json.
- N'achète jamais de crédits. Ne relance jamais une génération de voix pour réessayer : elle est facturée deux fois.
- Ne publie rien : ni site, ni application.
- Ne dis pas qu'une chose est vérifiée si tu ne l'as pas regardée. Tu ne peux pas écouter les voix : dis-le.

# Démarrage

1. ElevenLabs. Le connecteur « ElevenLabs » a répondu « Not Found » (404) dans d'autres sessions ; un second, « Elevenlabs MCP », est connecté. Cherche les outils des deux avec ToolSearch (« elevenlabs ») et garde celui qui répond à une simple lecture du solde. Si aucun ne répond, dis-le tout de suite à Mika, avec l'erreur exacte, et avance sur les images.
2. Lis le solde. Budget : 17 400 crédits environ avec la remise de 50 % (0,5 crédit par caractère), 34 700 au tarif normal. Plafond absolu : 36 000 crédits.
3. Vérifie que la voix « Simon - Voix Radio », voice_id mvhJVdVoTWVUtL4keT7W, existe sur ce compte. N'utilise pas une autre voix : si elle est introuvable, arrête les voix et demande à Mika.
4. Crée un flow « Renardeau, voix 67 à 100 » (1 000 éléments au maximum) et note son identifiant dans le fichier d'avancement.
5. cd jeux-src && npm ci && npm run build:lecon-hf (une seule fois par machine).

# Voix

- model_id eleven_v4, generations_count 1. Un appel par scène, texte exact de la scène, balise d'émotion comprise. Jamais une leçon entière d'un coup : les temps des mots manqueraient.
- Lance les scènes d'une leçon ensemble, attends all_completed (creative_get_flow_run_status avec tous les session_ids), puis : python3 tool/lecon-video/voix.py importer <NN> <id1>,<id2>,… (identifiants de génération, dans l'ordre des scènes). Regarde les écarts signalés.
- Si le connecteur qui répond n'a pas les mêmes outils, vérifie d'abord, sur UNE seule scène de la leçon 67, qu'il donne l'audio et les temps de chaque mot. Sans ces temps, arrête-toi et demande.
- Commence par la leçon 67 seule, relis le solde et calcule le coût réel par caractère. Avant chaque leçon, vérifie qu'il reste de quoi la finir. Sinon, arrête les voix, écris où reprendre et continue les rendus.
- Leçon 95, AVANT de payer : « -er » et « -est » (scènes 3, 4 et 9) doivent être épelés, par exemple « E, R » et « E, S, T », sinon « est » sera lu comme le verbe. Adapte les ancres « au » qui utilisent ces mots.
- Vérifie que sigles, unités, nombres et symboles sont prononçables avant de générer.
- Pousse juste après chaque série de voix : elles sont payées.

# Images

- get_project_document pour chaque image (le lien expire en 15 minutes), curl dans un dossier vide de ton espace temporaire, puis tool/lecon-video/images.py placer <fichiers>.
- Regarde CHAQUE image. Refuse : texte ou chiffres lisibles, logo ; humain, même au loin ; renard ou écureuil roux ; animal mal formé ; erreur de fait (drapeau, carte, nombre d'objets, époque).
- Regroupe les refus dans un seul message Lovable : raison exacte, suffixe -v2, anciennes gardées, « Ne modifie pas le code, travail sur les médias seulement ». Plafond : 5 crédits Lovable au total. À l'arrivée, renomme le fichier sans -v2 avant placer.

# Pour chaque leçon, dans l'ordre

1. Voix et import, images regardées et rangées.
2. node jeux-src/outils/lecon-video-preparer.mjs <NN>
3. node tool/lecon-video/hf/generer.mjs <NN> : aucun « mot introuvable » ni « image absente ». Puis dans build/lecon-video/<NN>/hf : npx --yes hyperframes@0.7.44 lint, 0 erreur.
4. touch build/lecon-video/<NN>/pret
5. Rendu : bash tool/lecon-video/file-rendus.sh en arrière-plan, une seule file à la fois. Elle s'arrête après 100 minutes : relance-la.
6. Regarde planche.png : Renardeau visible, sous-titres lisibles, étiquettes non coupées, images à leur place.

Pendant un rendu (environ 10 minutes), prépare les leçons suivantes. Rendus : environ 6 heures en tout.

# Livraison

- build/ est effacé avec la machine : chaque MP4 fini est envoyé à Mika dans la conversation, tout de suite.
- Prépare aussi la version pour le site, une compression à la fois :
  ffmpeg -i lecon-<NN>.mp4 -vf "fps=24,scale=960:540" -c:v libx264 -profile:v high -pix_fmt yuv420p -preset veryfast -crf 28 -g 48 -c:a aac -ac 1 -b:a 64k -movflags +faststart <sortie>/lecon-<NN>.mp4
  et sa vignette : ffmpeg -ss 3 -i lecon-<NN>.mp4 -frames:v 1 -vf scale=640:-1 -c:v libwebp -quality 78 <sortie>/lecon-<NN>.webp
  Ne les envoie pas au site : demande d'abord à Mika.
- Après chaque tranche de 10 leçons : python3 tool/lecon-video/avancement.py 67 100, commit en français, push. Note en tête de tool/lecon-video/avancement-67-100.md : crédits utilisés, flow, images refusées, problèmes, leçon où reprendre.

# Compte rendu

À chaque étape : vidéos livrées, leçons bloquées et pourquoi, crédits ElevenLabs et Lovable utilisés, ce que tu n'as pas pu vérifier. Pose une question seulement si tu es bloqué ou si une dépense dépasse ces limites.
