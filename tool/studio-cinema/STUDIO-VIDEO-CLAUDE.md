# Créer des scènes animées à partir des avatars de L'École de Riko

Le studio fournit des GLB compatibles glTF 2.0, squelettes et animations inclus. Les versions cinéma sont des fichiers séparés des modèles embarqués sur téléphone. Utiliser les archives réellement validées : élèves V23 (150 clips), professeurs V16 (30 clips, dont 12 nouveaux gestes), mascotte et compagnons, Végéfruités Miamonde avec versions botaniques récentes. Le catalogue des mouvements contient les noms et durées **lus dans les vraies pistes temporelles**, non des durées supposées.

## Analyser un plan avant de rendre

1. Choisir le personnage et l'édition dans Riko_Studio_Catalogue_Mouvements_Integral.json ; le CSV Riko_Studio_Index_Clips_Integral.csv permet de chercher par famille, nom, catégorie et durée. Vérifier le SHA-256 du GLB. Les fichiers d'aperçu à un seul clip ne sont pas livrables.
2. Choisir le geste exact dans la liste : une animation d'entrée, le geste principal, une sortie/retour au repos. Les 150 gestes des élèves couvrent déjà la vie quotidienne, la motricité, l'école, la cuisine, la création, la discussion et les émotions. Les 30 clips des professeurs couvrent les 18 mouvements historiques et 12 gestes de classe.
3. Vérifier ce que le clip anime réellement : rotation des articulations, déplacement, morphes (expressions). Ne pas supposer qu'un accessoire est attaché ou qu'un clip se boucle parfaitement. Les indications de boucle dans le catalogue sont de simples suggestions de tri, pas une preuve de boucle.
4. Si nécessaire, poser un décor 3D original et attacher l'accessoire au bon os de main (les objets comme livre, verre ou crayon ne sont pas toujours présents dans le GLB). Tester les deux mains, les appuis et les collisions.
5. Pour une présentation caméra, utiliser le clip facultatif Regard_Camera dans un GLB séparé 151 animations, sans écraser les 150 clips originaux. Le réglage est conçu pour caméra à hauteur des yeux et azimut par défaut de 9°. Les scènes Blender peuvent aussi viser une caméra mobile, avec contrôle du regard et des paupières.

## Exemple de séquence sans audio

- Entrée : un personnage arrive dans le décor et prend une pose de repos.
- Présentation : un geste de salut, puis un geste pédagogique (pointer, ouvrir un livre, présenter).
- Réaction : écouter, sourire ou reconnaître la bonne réponse.
- Sortie : retour au repos, fondu de pose ou marche.

Dans Blender, importer le GLB avec son armature et ses actions, sélectionner le clip par nom, conserver les pistes de squelette et de morphs, préparer les transitions avec un mélange court (0,15 à 0,35 s pour un geste simple ; valider plus longtemps pour une marche). Ne jamais fusionner deux états qui compromettent les poids de paupières ou les appuis. Rendre un aperçu à 24/30 i/s avant le calcul final, puis vérifier les moments clés, le suivi des pieds, les mains et les visèmes. Utiliser le format MP4 et des décors/licences autorisés, ajouter uniquement des médias sonores originaux ou fournis légitimement.

## Reproduire l'index

La commande ci-dessous travaille en lecture seule sur les archives locales, sans les décompresser ni publier de fichier. L'ordre des sources est explicite et --preferer-derniere remplace seulement un identifiant identique de la même famille par la dernière source; l'historique de remplacement reste dans le JSON.

```bash
python tool/studio-cinema/catalogue_mouvements.py \
  --preferer-derniere \
  --source eleve:/chemin/vers/eleves-partie1.zip \
  --source eleve:/chemin/vers/eleves-partie2.zip \
  --source prof:/chemin/vers/professeurs.zip \
  --source mascotte:/chemin/vers/riko.glb \
  --source compagnon:/chemin/vers/compagnons.zip \
  --source serie:/chemin/vers/vegefruites-historiques.zip \
  --source serie:/chemin/vers/vegefruites-recents.zip \
  --json catalogue-mouvements.json --csv index-clips.csv
```

Le catalogue ne contient ni adresse privée ni URL fictive. Pour l'intégration site/MCP, préparer les paquets avec tool/campagne/atelier_studio.py après vérification de la capacité de stockage et des adresses de livraison. Ne pas activer les versions lourdes sans CDN réellement disponible. Les versions précédentes demeurent accessibles.

### Prototypes de mascottes IA

La famille `ia` exige 183 clips par GLB ; son inventaire ne concerne que des prototypes privés, non affiliés, non activés en production. `verifier_mascottes_ia.py` compare les noms des 53 articulations, les 183 noms/durées, le nombre de maillages/triangles et la diversité des transformations avec un GLB Miamonde de référence. À compléter par Khronos et les tests de relecture de chaque geste.
