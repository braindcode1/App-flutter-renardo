"""Écrit plan-cours.json : 6 nouvelles matières × 4 chapitres × 5 leçons (CP → CM2), d'après les programmes
officiels (voir docs/PROGRAMME-NOUVELLES-MATIERES.md). Les leçons sont rédigées ensuite par l'API (generer.py)."""
import json

M = {
 "espagnol": ("Espagnol", "#C0392B", "#F7DEDA", [
  ("CP-CE1", "¡Hola! Je me présente", "applaudit", "Saluer, dire son prénom et son âge, compter jusqu'à 10.",
   ["Hola, adiós : saluer en espagnol", "Me llamo… : dire son prénom", "Les nombres de 1 à 10", "Tengo … años : dire son âge", "Les couleurs : rojo, azul, verde…"]),
  ("CE1-CE2", "Ma famille et ma maison", "famille", "La famille, les animaux, la maison et les objets de la classe.",
   ["La familia : papá, mamá, hermano…", "Los animales de la granja", "Mi casa : les pièces de la maison", "En clase : les objets de l'école", "Les nombres de 11 à 20"]),
  ("CE2-CM1", "Mes journées en espagnol", "eleve-marche", "Les jours, les mois, la météo, l'heure et les repas.",
   ["Los días de la semana", "Les mois et mon anniversaire", "¿Qué tiempo hace? La météo", "La comida : ce que j'aime manger", "¿Qué hora es? Dire l'heure"]),
  ("CM1-CM2", "Le monde hispanique", "lecture", "Les pays hispanophones, les fêtes, le corps, les loisirs et premières phrases.",
   ["Les pays où l'on parle espagnol", "Les fêtes : los Reyes, el Día de Muertos", "El cuerpo : les parties du corps", "Me gusta… : mes loisirs", "Décrire quelqu'un : alto, bajo, simpático"]),
 ]),
 "biologie": ("Le vivant (biologie)", "#2E8B57", "#E2F4E9", [
  ("CP-CE1", "Vivant ou pas vivant ?", "reflechit", "Reconnaître le vivant : naître, se nourrir, grandir, se reproduire, mourir.",
   ["Qu'est-ce qu'un être vivant ?", "Animal, végétal ou objet ?", "Les besoins d'une plante", "De la graine à la plante", "Les petites bêtes du jardin"]),
  ("CE1-CE2", "Les animaux et leur vie", "eleve-livre", "Régimes alimentaires, déplacements, cycles de vie et milieux.",
   ["Que mangent les animaux ?", "Comment se déplacent-ils ?", "Œuf ou bébé : naître chez les animaux", "La métamorphose du papillon et de la grenouille", "Chaque animal dans son milieu"]),
  ("CE2-CM1", "Mon corps et ma santé", "eleve-trophee", "Squelette, muscles, digestion, respiration, alimentation équilibrée, hygiène.",
   ["Le squelette et les muscles", "Le trajet des aliments : la digestion", "Respirer : les poumons", "Manger équilibré", "Le sommeil, les dents et l'hygiène"]),
  ("CM1-CM2", "Les êtres vivants dans leur environnement", "tableau", "Chaînes alimentaires, classification, biodiversité, microbes, protection.",
   ["Les chaînes alimentaires", "Classer les animaux par ce qu'ils ont", "La biodiversité et sa protection", "Les micro-organismes : microbes et levures", "Les saisons et la vie des êtres vivants"]),
 ]),
 "chimie": ("La matière (chimie)", "#2864B7", "#DDE8F7", [
  ("CP-CE1", "Solide, liquide ou gaz ?", "reflechit", "Les états de la matière et l'eau sous toutes ses formes.",
   ["Solide, liquide ou gaz ?", "L'eau qui gèle et la glace qui fond", "L'air existe, même invisible", "Les matériaux : bois, métal, verre, plastique", "Ça flotte ou ça coule ?"]),
  ("CE1-CE2", "Mélanger et séparer", "tableau", "Mélanges, dissolution, filtration, décantation.",
   ["Mélanger : homogène ou hétérogène ?", "Le sucre disparaît-il dans l'eau ?", "Filtrer l'eau boueuse", "La décantation", "Évaporation : où va l'eau ?"]),
  ("CE2-CM1", "L'eau et la température", "eleve-livre", "Changements d'état, thermomètre, cycle de l'eau.",
   ["Mesurer la température avec un thermomètre", "0 °C et 100 °C : glace et ébullition", "La condensation : la buée", "Le cycle de l'eau dans la nature", "L'eau potable et les eaux usées"]),
  ("CM1-CM2", "Transformations et sécurité", "eleve-tablette", "Transformations de la matière, masse, pictogrammes de danger, recyclage.",
   ["Transformation : on ne peut pas revenir en arrière", "La cuisine, un laboratoire", "Masse et volume", "Les pictogrammes de danger à la maison", "Trier et recycler les matériaux"]),
 ]),
 "emc": ("Vivre ensemble (EMC)", "#7754BC", "#EDE4FA", [
  ("CP-CE1", "Mes émotions et les autres", "famille", "Reconnaître ses émotions, respecter les autres, les règles de la classe.",
   ["Joie, peur, colère, tristesse", "Dire ce que je ressens", "Les règles de la classe", "Respecter les autres : la politesse", "Fille ou garçon, tous égaux"]),
  ("CE1-CE2", "La République et ses symboles", "cartable", "Liberté, Égalité, Fraternité, le drapeau, Marianne, la Marseillaise, le 14 juillet.",
   ["Liberté, Égalité, Fraternité", "Le drapeau tricolore et Marianne", "La Marseillaise et le 14 Juillet", "La commune et le maire", "Les droits de l'enfant"]),
  ("CE2-CM1", "Agir ensemble", "applaudit", "Coopérer, débattre, voter, s'engager, refuser le harcèlement.",
   ["Coopérer pour réussir", "Débattre : écouter et donner son avis", "Le vote et la majorité", "Dire non au harcèlement", "S'engager : délégués et associations"]),
  ("CM1-CM2", "Citoyen d'aujourd'hui", "eleve-tablette", "Laïcité, justice, sécurité, écrans, environnement.",
   ["La laïcité à l'école", "La loi et la justice", "Les gestes qui sauvent et le 112", "Bien utiliser les écrans et Internet", "Protéger la planète au quotidien"]),
 ]),
 "art": ("L'art", "#B27800", "#FFF0C2", [
  ("CP-CE1", "Couleurs et formes", "applaudit", "Couleurs primaires, mélanges, formes, lignes, la musique et le rythme.",
   ["Les couleurs primaires", "Mélanger les couleurs", "Couleurs chaudes et froides", "Lignes et formes", "Le rythme : frapper dans ses mains"]),
  ("CE1-CE2", "Les artistes et leurs œuvres", "lecture", "Portrait, paysage, nature morte et grands artistes.",
   ["Le portrait", "Le paysage", "La nature morte", "Van Gogh et les tournesols", "Monet et les nymphéas"]),
  ("CE2-CM1", "La musique", "eleve-marche", "Instruments, familles d'instruments, sons aigus et graves, compositeurs.",
   ["Les familles d'instruments", "Son aigu, son grave", "Fort ou doux : les nuances", "L'orchestre et le chef", "Mozart, un enfant musicien"]),
  ("CM1-CM2", "Voyage dans l'histoire des arts", "tableau", "Art préhistorique, monuments, sculpture, architecture, art d'aujourd'hui.",
   ["L'art des cavernes : Lascaux", "Les sculptures", "Les monuments : châteaux et cathédrales", "La photographie et le cinéma", "L'art d'aujourd'hui : collage et street art"]),
 ]),
 "techno": ("La technologie", "#1F5B45", "#DDF3E6", [
  ("CP-CE1", "Les objets autour de moi", "eleve-livre", "À quoi sert un objet, de quoi est-il fait, objets d'hier et d'aujourd'hui.",
   ["À quoi sert cet objet ?", "De quoi est fait un objet ?", "Objets d'hier et d'aujourd'hui", "Les outils et leur usage", "Utiliser les objets sans danger"]),
  ("CE1-CE2", "L'électricité", "eleve-tablette", "Pile, ampoule, circuit fermé, interrupteur, dangers de l'électricité.",
   ["La pile et l'ampoule", "Le circuit fermé", "L'interrupteur", "Conducteur ou isolant ?", "Les dangers de l'électricité"]),
  ("CE2-CM1", "Mécanismes et machines", "reflechit", "Leviers, roues, engrenages, poulies, plan incliné.",
   ["Le levier", "La roue et l'axe", "Les engrenages", "La poulie", "Le plan incliné"]),
  ("CM1-CM2", "Programmer et inventer", "eleve-trophee", "Algorithmes, programmation, robots, capteurs, conception d'un objet.",
   ["Un algorithme, c'est une recette", "Programmer un déplacement", "Les robots et leurs capteurs", "Concevoir un objet : du croquis au prototype", "L'ordinateur et ses parties"]),
 ]),
 "geographie": ("La géographie", "#0E7490", "#DBF1F6", [
  ("CP", "Je me repère", "cartable", "Le plan de la classe, le chemin de l'école, le globe et le planisphère.",
   ["Le plan de ma classe", "Le chemin de l'école", "Devant, derrière, à gauche, à droite", "Du globe au planisphère", "Nord, sud, est, ouest"]),
  ("CE1", "Où vivent les êtres humains ?", "eleve-marche", "Les lieux peuplés, les lieux presque vides et les manières d'habiter.",
   ["Où habite-t-on sur la Terre ?", "Ville, village ou campagne ?", "Vivre à la montagne ou au bord de la mer", "Vivre dans le froid ou dans le désert", "Décrire un paysage"]),
  ("CE2", "Vivre en France", "famille", "Où vit la population, se loger et travailler en France.",
   ["Où vivent les habitants de la France ?", "Se loger : maison ou immeuble ?", "Les quartiers d'une ville", "Travailler aux champs, à l'usine, au bureau", "Tourisme et loisirs en France"]),
  ("CM1-CM2", "La France, l'Europe et le monde", "tableau", "Se nourrir, se déplacer, Internet, les régions, l'eau douce et l'Union européenne.",
   ["Du champ à l'assiette", "Se déplacer en France et dans le monde", "Internet relie le monde", "Les régions et l'eau douce en France", "L'Union européenne"]),
 ]),
 "terre": ("La Terre et l'espace", "#4338CA", "#E4E3FB", [
  ("CP-CE1", "Le ciel au-dessus de moi", "reflechit", "Observer le Soleil, la Lune, les étoiles et la météo sans danger.",
   ["Le Soleil, notre étoile", "La Lune change de forme", "Les étoiles et les constellations", "Quel temps fait-il ?", "Nuages, pluie, neige et vent"]),
  ("CE2-CM1", "Ombre et lumière", "eleve-tablette", "Sources de lumière, ombres, phases de la Lune et mesures de la météo.",
   ["D'où vient la lumière ?", "Transparent, translucide ou opaque ?", "Comment se forme une ombre ?", "Les phases de la Lune", "La station météo"]),
  ("CM1-CM2", "Le système solaire", "eleve-trophee", "Les planètes, la Terre qui tourne et l'exploration de l'espace.",
   ["Les huit planètes", "La Terre tourne sur elle-même", "La Terre tourne autour du Soleil", "Les astronautes et les fusées", "Les satellites et les robots de l'espace"]),
  ("CM2", "La Terre active", "lecture", "Volcans, séismes, fossiles, risques naturels, météo et climat.",
   ["Les volcans", "Les séismes", "Les fossiles racontent le passé", "Tempêtes et inondations : se protéger", "Météo ou climat ?"]),
 ]),
 "sport": ("Le sport et le corps", "#BE185D", "#FBE1EC", [
  ("CP-CE2", "Je bouge", "applaudit", "Courir, sauter, garder l'équilibre et jouer ensemble, avec un adulte.",
   ["Je m'échauffe", "Courir, sauter, lancer", "L'équilibre et la gymnastique", "Danser et suivre un rythme", "Jouer en équipe et respecter les règles"]),
  ("CE2-CM2", "Mon corps en action", "eleve-marche", "Le cœur, les cinq sens, le cerveau, la sécurité et le repos.",
   ["Mon cœur bat plus vite", "Les cinq sens", "Le cerveau, chef d'orchestre", "Nager, rouler, marcher en sécurité", "Récupérer : boire, respirer, dormir"]),
 ]),
 "logique": ("Logique et échecs", "#6D28D9", "#ECE4FC", [
  ("CP-CE2", "Je cherche la règle", "reflechit", "Observer, trouver une règle, déduire et choisir une stratégie.",
   ["Trouver la règle d'une suite", "Vrai, faux ou on ne sait pas ?", "Déduire avec des indices", "Le sudoku des images", "Choisir une bonne stratégie"]),
  ("CE1-CM2", "Je découvre les échecs", "tableau", "L'échiquier, le déplacement des pièces, l'échec, le mat et le respect de l'autre joueur.",
   ["L'échiquier et ses cases", "Le pion, la tour et le fou", "La dame, le roi et le cavalier", "Échec et mat", "Bien jouer et respecter l'autre"]),
 ]),
 "apprendre": ("Apprendre à apprendre", "#0F766E", "#D9F2EE", [
  ("CP-CE2", "Mon cerveau apprend", "eleve-livre", "Se concentrer, mémoriser, se tromper et recommencer.",
   ["Je me concentre", "Je retiens en me posant des questions", "Je révise un peu, plusieurs jours", "Se tromper aide à apprendre", "Je fais une vraie pause"]),
  ("CE2-CM2", "Je m'organise", "cartable", "Préparer son cartable, planifier, lire une consigne et demander de l'aide.",
   ["Je prépare mon cartable", "J'organise ma semaine", "Je lis bien la consigne", "Je me prépare à une évaluation", "Je demande de l'aide"]),
 ]),
 "securite": ("La sécurité", "#C2410C", "#FCE5D8", [
  ("CP-CE2", "En sécurité dehors", "eleve-marche", "À pied, à vélo, en voiture, au bord de l'eau, et quand on est perdu.",
   ["Traverser la rue avec un adulte", "Les feux et les panneaux", "À vélo : casque et règles", "Au bord de l'eau", "Si je suis perdu"]),
  ("CE1-CM2", "En sécurité à la maison", "famille", "Brûlures, produits dangereux, incendie, chutes et numéros d'urgence.",
   ["Les dangers de la cuisine", "Les produits à ne pas toucher", "Que faire en cas de feu ?", "Éviter les chutes et les coupures", "Les numéros d'urgence"]),
 ]),
 "argent": ("L'argent", "#A16207", "#FAEFD0", [
  ("CE1-CE2", "À quoi sert l'argent ?", "eleve-tablette", "Besoins et envies, travail, prix, choix et épargne.",
   ["Besoin ou envie ?", "D'où vient l'argent ?", "Comparer des prix", "Choisir avec un petit budget", "Épargner pour un projet"]),
  ("CM1-CM2", "Je deviens un consommateur malin", "reflechit", "Publicité, achats en ligne, réparation, partage et petit projet.",
   ["Repérer une publicité", "Les achats dans les jeux et sur Internet", "Réparer, échanger, donner", "Partager et aider", "Organiser une kermesse"]),
 ]),
 "cuisine": ("La cuisine et le goût", "#B91C1C", "#FBE0DE", [
  ("CP-CE2", "Je découvre les goûts", "applaudit", "Les saveurs, les saisons, l'origine des aliments et l'hygiène.",
   ["Sucré, salé, acide, amer", "Les fruits et légumes de saison", "D'où viennent les aliments ?", "Je me lave les mains", "Goûter avec les cinq sens"]),
  ("CE2-CM2", "Petit chef", "eleve-trophee", "Lire une recette, mesurer, cuisiner avec un adulte et ne pas gaspiller.",
   ["Lire une recette", "Mesurer les ingrédients", "Cuisiner avec un adulte", "Moins gaspiller", "Les plats du monde"]),
 ]),
 "contes": ("Contes, mythes et métiers", "#1D4ED8", "#DEE7FC", [
  ("CP-CE2", "Il était une fois", "lecture", "Les contes, les fables et l'art d'inventer une histoire.",
   ["Comment un conte est-il construit ?", "Les contes de Perrault", "Les fables de La Fontaine", "Les héros et leurs épreuves", "J'invente mon conte"]),
  ("CE2-CM2", "Mythes et métiers", "dictee", "Les mythes grecs et les métiers d'hier et d'aujourd'hui.",
   ["Les dieux grecs", "Ulysse et le Minotaure", "Les métiers qui soignent et protègent", "Les métiers qui fabriquent et cultivent", "Les métiers d'hier et de demain"]),
 ]),
}

plan = {"chapitres": []}
n, num = 36, 177
for mid, (titre_m, couleur, clair, chaps) in M.items():
    for classe, titre, pose, accroche, lecons in chaps:
        plan["chapitres"].append({"n": n, "matiere": mid, "titre": titre, "classe": classe, "couleur": couleur, "clair": clair,
                                  "pose": pose, "accroche": accroche, "contenu": lecons,
                                  "lecons": [{"num": num + i, "titre": t} for i, t in enumerate(lecons)]})
        n += 1; num += len(lecons)
plan["matieres"] = {k: v[0] for k, v in M.items()}
json.dump(plan, open("plan-cours.json", "w"), ensure_ascii=False, indent=1)
print(n - 36, "chapitres,", num - 177, "leçons, de 177 à", num - 1)
