# Qui fait quoi : vidéos de cours

**À lire avant de commencer.** Ce tableau évite que deux agents fassent (et paient) deux fois la même chose.
Mis à jour le 22/12/2026.

| Leçons | Relecture | Voix de Simon | Images Lovable | Vidéos | Branche | État |
|---|---|---|---|---|---|---|
| 1 à 66 | faite | **faites, ne pas refaire** | **faites, ne pas refaire** | en cours de rendu | `claude/lecons-video-1-100` | **réservé**, session en cours |
| 67 à 100 | faite | **faites** | **créées, ne pas redemander** | **faites et en ligne sur le site** (89 et 90 comprises) | `claude/lecons-video-67-100` | terminé |
| 101 à 150 | **faite, ne pas refaire** (22/12, à la demande de Mika, sans attendre le bundle) | à faire par la session des voix, en attente d'ElevenLabs | **créées, regardées et rangées, ne pas redemander** (269 images ; versions corrigées : `images-corrigees/LISEZMOI.md`) | à faire : 101 à 125 session des voix, 126 à 150 session « Vidéos de cours Renardeau » | `claude/lecons-video-101-150` | **réservé** |
| 151 à 200 | **faite, ne pas refaire** (22/12, session « Vidéos de cours Renardeau ») | **151 à 200 faites, ne pas refaire** (23/12) | **créées, regardées et rangées, ne pas redemander** (269 images ; versions corrigées : `images-corrigees/LISEZMOI.md`) | en cours de rendu | `claude/lecons-video-101-150` | **réservé**, session « Vidéos de cours Renardeau » |
| 201 à 300 | faite | à faire | lot 5 demandé, lot 6 à demander | à faire | `claude/lecons-video-201-300` | **réservé**, une autre session y travaille |
| 301 à 400 | à relire (301 à 346), à écrire (347 à 400) | à faire | à demander (lot 7, puis lot 8 à décrire) | à faire | `claude/lecons-video-301-400` | **réservé**, message prêt : `prompt-301-400.md` |
| 630 à 725 | – | **faites, ne pas refaire** (24/12) | celles de l'application | montage en cours, avec les profs Laina et Barnabé (`lots-profs/monde.txt`) | `claude/cours-programme-6e` | **réservé** |
| 726 à 750 | – | **faites, ne pas refaire** (24/12) | celles de l'application | montage avec les profs Fraisie et le chat (`lots-profs/alimentation.txt`) | `claude/renardeau-payant` | **réservé** |

La leçon 34 est faite depuis le 21/12.

Le 23/12, à la demande de Mika : **à partir de la leçon 325, voix et vidéos sont faites par un autre agent**, ne pas y toucher.

## Règles

- **Compresser chaque vidéo avant de la mettre en ligne** : `python3 tool/compresser-video.py <vidéo>` (`tool/COMPRESSION.md`).
1. Avant de commencer, récupère `main` et lis ce tableau, puis regarde si la branche de ta tranche existe déjà :
   `git ls-remote origin 'refs/heads/claude/lecons-video-*'`. Si elle existe, quelqu'un y travaille : reprends-la seulement
   si le propriétaire te le demande.
2. Réserve ta tranche : crée sa branche depuis `main` et pousse-la **avant** toute dépense.
3. Avant de payer une voix, vérifie que `tool/lecon-video/<NN>/voix/mots.json` n'existe pas déjà, sur `main` et sur la
   branche de la tranche. Avant de demander un lot d'images, vérifie sur Lovable que ses fichiers n'existent pas déjà.
4. Pousse après chaque série de voix, et tiens à jour `avancement-<DEBUT>-<FIN>.md`.
5. Ne modifie que les dossiers de tes leçons. Une correction d'outil se fait dans un commit séparé, signalé au propriétaire.

## Application : écrans non fusionnés

Les nouveaux écrans « leçon animée », « quiz sur sa page » et « réponse de l'I.A. » restent sur
`claude/lecons-animees`. Ils attendent la relecture des 346 réponses (1 faite) : voir `agent.md`, section 2.
