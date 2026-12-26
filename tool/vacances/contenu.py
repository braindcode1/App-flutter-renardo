"""Le contenu des six cahiers de vacances et des six cahiers des parents : python3 tool/vacances/contenu.py → cahiers.json,
relu par figma.js. Chaque cahier : réviser la classe finie, préparer la suivante, et huit fiches pour jouer dehors.

Une page = un titre et des blocs : regle (mini-cours, exemple, schéma), ex (titre, consigne, [question, réponse]…, colonnes),
libre (une place pour écrire). Les réponses de maths sont calculées ; les autres sont relues à la main."""
import json
from pathlib import Path

from activites import ACTIVITES, LIEUX
from lecons import EXEMPLES, PLUS
from outils import calculs, ex, grille, labyrinthe, libre, n, page, quiz, regle, sudoku
from fractions import Fraction

DEFIS = {
    'cp': ['Compte les marches d\'un escalier.', 'Lis une page à quelqu\'un que tu aimes.', 'Trouve 5 choses rondes.', 'Écris une carte postale.', 'Dessine une carte au trésor.', 'Mets la table et compte les couverts.', 'Observe une fourmi pendant 2 minutes.', 'Apprends une chanson.'],
    'ce1': ['Lis l\'heure trois fois dans la journée.', 'Invente la fin d\'une histoire.', 'Mesure ta chambre avec tes pieds.', 'Écris une recette simple.', 'Range 10 objets du plus léger au plus lourd.', 'Cherche 5 mots dans le dictionnaire.', 'Plante une graine et note ce qui change.', 'Compte la monnaie d\'une course.'],
    'ce2': ['Tiens un journal pendant 7 jours.', 'Calcule combien de jours il reste avant la rentrée.', 'Fabrique un cadran solaire avec un bâton.', 'Lis un livre entier.', 'Demande à un grand-parent son plus vieux souvenir.', 'Construis un pont en papier qui porte un livre.', 'Trouve 3 vieux bâtiments près de chez toi.', 'Pèse les ingrédients d\'un gâteau.'],
    'cm1': ['Lis une carte et guide ta famille.', 'Partage une pizza en huitièmes.', 'Écris un petit article sur ta journée.', 'Observe la Lune trois soirs de suite.', 'Compare le prix au kilo de deux fruits.', 'Lis les panneaux d\'un monument.', 'Trie les déchets pendant une semaine.', 'Fabrique un circuit de billes.'],
    'cm2': ['Prépare le budget d\'un pique-nique.', 'Résume un film en cinq phrases.', 'Dessine le plan de ta chambre à l\'échelle.', 'Écoute un journal et explique une nouvelle.', 'Repère trois étoiles ou planètes.', 'Écris une lettre à ton futur toi.', 'Compare deux avis sur un même sujet.', 'Prépare ton trajet vers le collège.'],
    'sixieme': ['Lis un roman de plus de 100 pages.', 'Calcule une remise pendant les soldes.', 'Écris un dialogue de théâtre.', 'Fais l\'arbre de ta famille.', 'Note la température pendant 7 jours et fais un graphique.', 'Apprends 20 mots d\'anglais.', 'Visite un musée ou un château.', 'Explique une leçon à quelqu\'un de plus jeune.'],
}

C = {}

# ————————————————————————————————————————————————— CP → CE1
C['cp'] = dict(
    de='CP', vers='CE1',
    mots=['PLAGE', 'SOLEIL', 'SABLE', 'GLACE', 'MER', 'JEU', 'AMI', 'LUNE'],
    pages=[
        page('Je lis et j\'écris', 'francais',
             ex('Les sons', 'Complète avec « ou », « on » ou « an ».', [['un m _ _ ton', 'mouton'], ['un p _ _ talon', 'pantalon'], ['un cray _ _', 'crayon'], ['une p _ _ le', 'poule'], ['un ball _ _', 'ballon'], ['une or _ _ ge', 'orange']]),
             ex('Un ou une ?', 'Écris « un » ou « une ».', [['…… plage', 'une'], ['…… bateau', 'un'], ['…… glace', 'une'], ['…… soleil', 'un'], ['…… vague', 'une'], ['…… château', 'un']], 3),
             ex('La phrase', 'Remets les mots dans l\'ordre. Pense à la majuscule et au point.', [['joue / Lina / sable. / le / dans', 'Lina joue dans le sable.'], ['mange / glace. / une / Noé', 'Noé mange une glace.']], 1)),
        page('Je compte jusqu\'à 100', 'maths',
             calculs('J\'ajoute', 'Calcule.', '5 + 4', '8 + 2', '7 + 6', '10 + 9', '20 + 5', '30 + 40'),
             calculs('J\'enlève', 'Calcule.', '9 − 3', '10 − 6', '15 − 5', '18 − 8', '20 − 1', '50 − 10'),
             ex('Le nombre d\'après', 'Écris le nombre qui vient juste après.', [[f'{a} → ……', a + 1] for a in (19, 34, 49, 69, 79, 98)], 3)),
        page('Je connais les mots', 'francais',
             ex('Au pluriel', 'Écris au pluriel : ajoute « s ».', [['un ami → des ……', 'amis'], ['une fleur → des ……', 'fleurs'], ['un livre → des ……', 'livres'], ['une étoile → des ……', 'étoiles']]),
             ex('Le contraire', 'Écris le contraire.', [['grand', 'petit'], ['chaud', 'froid'], ['jour', 'nuit'], ['ouvrir', 'fermer']]),
             ex('Je comprends', 'Lis, puis réponds : « Riko a un seau bleu. Il fait un château. Une vague arrive, et le château tombe. Riko rit et recommence. »', [['De quelle couleur est le seau ?', 'bleu'], ['Qui fait tomber le château ?', 'une vague'], ['Que fait Riko à la fin ?', 'il rit et recommence']], 1)),
        page('Je résous des problèmes', 'maths',
             ex('Petits problèmes', 'Fais un dessin, puis réponds.', [['Lina a 6 coquillages. Elle en trouve 5. Combien en a-t-elle ?', 6 + 5], ['Il y a 12 biscuits. On en mange 4. Combien en reste-t-il ?', 12 - 4], ['Noé a 2 paquets de 10 billes et 3 billes. Combien de billes ?', 23]], 1, 2),
             ex('Dizaines et unités', 'Complète.', [[f'{a} = …… dizaines et …… unités', f'{a // 10} et {a % 10}'] for a in (34, 58, 71, 90)]),
             ex('Je range', 'Range du plus petit au plus grand.', [['45 · 12 · 87 · 54', '12, 45, 54, 87'], ['70 · 17 · 7 · 77', '7, 17, 70, 77']], 1)),
        page('Je découvre le monde', 'monde',
             quiz('Le quiz de Riko', ['Combien de jours dans une semaine ?', '5 / 7 / 10', '7'], ['Quelle saison vient après le printemps ?', 'l\'été / l\'hiver / l\'automne', 'l\'été'], ['Avec quoi voit-on ?', 'les oreilles / les yeux / le nez', 'les yeux'], ['De quoi une plante a-t-elle besoin ?', 'd\'eau et de lumière / de bonbons / de bruit', 'd\'eau et de lumière'], ['Quel animal pond des œufs ?', 'le chat / la poule / le chien', 'la poule'], ['Avant de manger, je me lave…', 'les pieds / les mains / les cheveux', 'les mains'])),
    ],
    suite=['Lire de petites histoires, tout seul.', 'Compter jusqu\'à 1 000.', 'Apprendre les premières tables de multiplication.', 'Écrire au présent : je chante, nous chantons.', 'Lire l\'heure, et utiliser le mètre.'],
    prep=[
        page('Le verbe', 'francais',
             regle('Le verbe dit ce que l\'on fait', 'Riko court. Lina chante. « Court » et « chante » sont des verbes.', 'Pour le trouver, je dis « hier » ou « demain » : c\'est le mot qui change.', 'Le verbe a un nom, l\'infinitif : chanter, courir, lire.'),
             ex('Je trouve le verbe', 'Écris le verbe de la phrase.', [['Le chat dort.', 'dort'], ['Les enfants jouent.', 'jouent'], ['Maman lit un livre.', 'lit'], ['Je mange une pomme.', 'mange']]),
             ex('Au présent', 'Complète avec le verbe chanter : chante, chantes, chantons, chantez, chantent.', [['je ……', 'chante'], ['tu ……', 'chantes'], ['nous ……', 'chantons'], ['ils ……', 'chantent']])),
        page('Les nombres jusqu\'à 1 000', 'maths',
             regle('La centaine', '10 dizaines, c\'est 1 centaine : on écrit 100.', '245, c\'est 2 centaines, 4 dizaines et 5 unités.', '10 centaines, c\'est 1 000 : mille !'),
             ex('Je décompose', 'Complète.', [[f'{a} = {a // 100} centaines, …… dizaines et …… unités', f'{a // 10 % 10} et {a % 10}'] for a in (326, 481, 705)], 1),
             ex('J\'écris le nombre', 'Écris en chiffres.', [['cent vingt', 120], ['deux cent cinq', 205], ['trois cent quarante', 340], ['neuf cents', 900]])),
        page('Multiplier', 'maths',
             regle('Plusieurs fois la même chose', '3 paquets de 2 billes : 2 + 2 + 2 = 6.', 'On écrit 3 × 2 = 6. On lit : « trois fois deux égale six ».', 'La table de 2, c\'est compter de 2 en 2 : 2, 4, 6, 8, 10…'),
             calculs('La table de 2 et de 5', 'Calcule. Compte de 2 en 2, ou de 5 en 5.', '2 × 3', '2 × 5', '2 × 8', '5 × 2', '5 × 4', '5 × 6'),
             ex('Je dessine', 'Dessine, puis réponds.', [['4 assiettes avec 2 fraises. Combien de fraises ?', 4 * 2], ['3 mains avec 5 doigts. Combien de doigts ?', 3 * 5]], 1, 2)),
        page('L\'heure et le temps', 'monde',
             regle('Lire l\'heure', 'La petite aiguille montre les heures. La grande montre les minutes.', 'Grande aiguille sur le 12 : l\'heure juste. Sur le 6 : la demie.', 'Une journée a 24 heures, et une heure a 60 minutes.'),
             ex('Quelle heure est-il ?', 'Écris l\'heure.', [['Horloge a', '3 heures'], ['Horloge b', '8 heures'], ['Horloge c', '4 heures et demie'], ['Horloge d', '10 heures et demie']], s=['horloges', [3, 0], [8, 0], [4, 30], [10, 30]]),
             ex('Les mois', 'Complète.', [['janvier, février, ……', 'mars'], ['juin, juillet, ……', 'août'], ['Combien de mois dans une année ?', 12], ['Le mois de Noël', 'décembre']])),
    ])

# ————————————————————————————————————————————————— CE1 → CE2
C['ce1'] = dict(
    de='CE1', vers='CE2',
    mots=['JARDIN', 'FLEUR', 'ABEILLE', 'GRAINE', 'ARBRE', 'FRUIT', 'PLUIE', 'NID'],
    pages=[
        page('Le verbe et la phrase', 'francais',
             ex('Au présent', 'Écris le verbe au présent.', [['(jouer) Nous …… au ballon.', 'jouons'], ['(être) Tu …… content.', 'es'], ['(avoir) Ils …… soif.', 'ont'], ['(aller) Je …… à la mer.', 'vais'], ['(arroser) Vous …… les fleurs.', 'arrosez'], ['(faire) Il …… beau.', 'fait']]),
             ex('Le sujet', 'Écris qui fait l\'action.', [['Les abeilles volent.', 'les abeilles'], ['Awa cueille une fleur.', 'Awa']]),
             ex('Phrase négative', 'Écris le contraire avec « ne… pas ».', [['Le chat dort.', 'Le chat ne dort pas.'], ['Nous mangeons.', 'Nous ne mangeons pas.']], 1)),
        page('Je calcule jusqu\'à 1 000', 'maths',
             calculs('Additions', 'Calcule. Pose l\'opération si tu en as besoin.', '45 + 32', '67 + 25', '120 + 80', '234 + 145', '356 + 27', '408 + 192'),
             calculs('Soustractions', 'Calcule.', '58 − 24', '90 − 35', '200 − 50', '475 − 125', '83 − 47', '600 − 1'),
             calculs('Tables', 'Calcule.', '3 × 4', '5 × 7', '4 × 6', '2 × 9', '10 × 8', '3 × 9')),
        page('Les accords', 'francais',
             ex('Au pluriel', 'Écris au pluriel.', [['un petit jardin → des ……', 'petits jardins'], ['une fleur rouge → des ……', 'fleurs rouges'], ['un gâteau → des ……', 'gâteaux'], ['un cheval → des ……', 'chevaux']]),
             ex('Au féminin', 'Écris au féminin.', [['un petit chien → une ……', 'petite chienne'], ['un ami joyeux → une ……', 'amie joyeuse'], ['un lion → une ……', 'lionne'], ['un acteur → une ……', 'actrice']]),
             ex('a ou à ? est ou et ?', 'Complète.', [['Zoé …… un vélo.', 'a'], ['Je vais …… l\'école.', 'à'], ['Le ciel …… bleu.', 'est'], ['Du pain …… du miel.', 'et']])),
        page('Problèmes et mesures', 'maths',
             ex('Problèmes', 'Écris ton calcul, puis ta réponse.', [['Un paquet contient 6 graines. J\'achète 5 paquets. Combien de graines ?', 6 * 5], ['Un livre a 120 pages. J\'en ai lu 75. Combien en reste-t-il ?', 120 - 75], ['J\'ai 20 €. J\'achète un livre à 12 €. Combien me reste-t-il ?', f'{20 - 12} €']], 1, 2),
             ex('Mesures', 'Complète.', [['1 m = …… cm', 100], ['1 kg = …… g', n(1000)], ['1 h = …… min', 60], ['2 m = …… cm', 200]]),
             ex('Je compare', 'Écris < ou >.', [[f'{a} …… {b}', '<' if a < b else '>'] for a, b in ((456, 465), (709, 790), (900, 899), (312, 321))], 4)),
        page('Le vivant et la planète', 'monde',
             quiz('Le quiz de Riko', ['Que devient une graine que l\'on arrose ?', 'une plante / un caillou / un insecte', 'une plante'], ['Que fabriquent les abeilles ?', 'du lait / du miel / du pain', 'du miel'], ['L\'eau qui gèle devient…', 'de la vapeur / de la glace / du sable', 'de la glace'], ['Sur un plan, on voit les choses…', 'd\'en haut / d\'en bas / de l\'intérieur', 'd\'en haut'], ['Quelle est la capitale de la France ?', 'Lyon / Paris / Marseille', 'Paris'], ['Le numéro des secours, dans toute l\'Europe ?', '112 / 100 / 200', '112'])),
    ],
    suite=['Les nombres jusqu\'à 10 000.', 'La multiplication posée et le partage.', 'Le futur et l\'imparfait.', 'La Préhistoire, l\'Antiquité : les premiers cours d\'histoire.', 'Les fractions simples : la moitié, le quart.'],
    prep=[
        page('Le futur', 'francais',
             regle('Demain, je jouerai', 'Le futur dit ce qui arrivera : demain, l\'année prochaine.', 'Verbes en -er : je garde l\'infinitif et j\'ajoute -ai, -as, -a, -ons, -ez, -ont.', 'jouer → je jouerai, tu joueras, elle jouera, nous jouerons, vous jouerez, ils joueront.'),
             ex('Je complète', 'Écris au futur.', [['(chanter) Demain, je ……', 'chanterai'], ['(nager) Tu …… dans la mer.', 'nageras'], ['(planter) Nous …… un arbre.', 'planterons'], ['(marcher) Ils …… longtemps.', 'marcheront']]),
             ex('Présent ou futur ?', 'Écris P ou F.', [['Tu regardes la mer.', 'P'], ['Elle dessinera un soleil.', 'F'], ['Vous parlerez anglais.', 'F'], ['Je ferme la porte.', 'P']])),
        page('Les nombres jusqu\'à 10 000', 'maths',
             regle('Les milliers', '10 centaines font 1 millier : 1 000.', '3 582 = 3 milliers, 5 centaines, 8 dizaines et 2 unités.', 'On laisse un petit espace après les milliers pour mieux lire.'),
             ex('Je décompose', 'Complète.', [['4 216 = 4 000 + …… + 10 + 6', 200], ['7 350 = 7 000 + 300 + ……', 50], ['2 048 = 2 000 + …… + 8', 40], ['9 105 = 9 000 + …… + 5', 100]]),
             ex('Je range', 'Range du plus petit au plus grand.', [['3 420 · 3 042 · 4 302', '3 042, 3 420, 4 302'], ['8 100 · 1 800 · 8 010', '1 800, 8 010, 8 100']], 1)),
        page('Partager', 'maths',
             regle('La division, c\'est partager', '12 cerises pour 3 enfants : chacun en a 4, car 3 × 4 = 12.', 'On écrit 12 ÷ 3 = 4.', 'Parfois il reste quelque chose : 13 cerises pour 3, chacun 4, et il en reste 1.'),
             calculs('Je partage', 'Calcule. Pense aux tables.', '10 ÷ 2', '15 ÷ 3', '20 ÷ 5', '24 ÷ 4', '18 ÷ 2', '30 ÷ 10'),
             ex('Avec un reste', 'Combien chacun ? Combien reste-t-il ?', [[f'{a} billes pour {b} enfants', f'{a // b}, reste {a % b}'] for a, b in ((11, 2), (17, 5), (14, 3), (22, 4))])),
        page('Il y a très longtemps', 'monde',
             regle('Les temps de l\'histoire', 'La Préhistoire : les humains taillent la pierre et peignent dans les grottes, comme à Lascaux.', 'L\'Antiquité : l\'écriture existe. Les Gaulois et les Romains vivent chez nous.', 'Puis viennent le Moyen Âge, les Temps modernes et notre époque.'),
             ex('Je range dans l\'ordre', 'Numérote de 1 (le plus ancien) à 4.', [['Le Moyen Âge', 3], ['La Préhistoire', 1], ['Notre époque', 4], ['L\'Antiquité', 2]]),
             ex('Vrai ou faux ?', 'Écris V ou F.', [['On a trouvé des peintures à Lascaux.', 'V'], ['Les hommes préhistoriques avaient des voitures.', 'F'], ['Les Romains ont construit des arènes.', 'V'], ['Les châteaux forts datent du Moyen Âge.', 'V']])),
    ])

# ————————————————————————————————————————————————— CE2 → CM1
C['ce2'] = dict(
    de='CE2', vers='CM1',
    mots=['MONTAGNE', 'SENTIER', 'TENTE', 'CARTE', 'LAC', 'SOMMET', 'OURS', 'FEU'],
    pages=[
        page('Conjuguer', 'francais',
             ex('Le bon temps', 'Écris le verbe au temps demandé.', [['(finir, présent) Nous ……', 'finissons'], ['(marcher, futur) Tu ……', 'marcheras'], ['(chanter, imparfait) Je ……', 'chantais'], ['(être, imparfait) Ils ……', 'étaient'], ['(avoir, futur) Vous ……', 'aurez'], ['(venir, présent) Elle ……', 'vient']]),
             ex('La nature des mots', 'Écris : nom, verbe, adjectif ou déterminant.', [['montagne', 'nom'], ['grimper', 'verbe'], ['haute', 'adjectif'], ['la', 'déterminant']], 4),
             ex('Homophones', 'Complète : son ou sont, on ou ont.', [['Les randonneurs …… partis.', 'sont'], ['Il prend …… sac.', 'son'], ['…… voit le sommet.', 'On'], ['Ils …… froid.', 'ont']])),
        page('Calculer', 'maths',
             calculs('Opérations', 'Pose et calcule dans ton cahier.', '1 245 + 378'.replace(' ', '\u202f', 1), '2 600 + 1 450'.replace('2 6', '2\u202f6').replace('1 4', '1\u202f4'), '900 − 365', '1 000 − 280'.replace('1 0', '1\u202f0'), '24 × 3', '45 × 6'),
             calculs('Les tables', 'Va le plus vite possible !', '6 × 7', '8 × 4', '9 × 6', '7 × 8', '9 × 9', '8 × 8'),
             calculs('Partager', 'Calcule.', '42 ÷ 6', '56 ÷ 7', '81 ÷ 9', '36 ÷ 4', '48 ÷ 8', '100 ÷ 10')),
        page('Écrire et comprendre', 'francais',
             ex('Les familles de mots', 'Trouve un mot de la même famille.', [['montagne', 'montagnard, montagneux…'], ['camp', 'camper, campeur…'], ['dent', 'dentiste, dentifrice…'], ['terre', 'terrain, terrestre…']]),
             ex('Le sens des mots', 'Écris un synonyme (un mot qui veut dire presque la même chose).', [['content', 'heureux, joyeux…'], ['rapide', 'vif, véloce…'], ['débuter', 'commencer'], ['un chemin', 'un sentier, une route…']]),
             libre('J\'écris', 'Raconte une randonnée en cinq phrases : où, avec qui, ce que tu vois, ce qui arrive, la fin.', 6)),
        page('Problèmes, grandeurs et géométrie', 'maths',
             ex('Problèmes', 'Écris tes calculs, puis ta réponse.', [['Un sac pèse 3 kg 500 g. J\'enlève 1 kg. Combien pèse-t-il ?', '2 kg 500 g'], ['4 amis partagent 28 €. Combien chacun ?', f'{28 // 4} €'], ['Une randonnée part à 9 h 30 et dure 2 h 15. À quelle heure finit-elle ?', '11 h 45']], 1, 2),
             ex('Conversions', 'Complète.', [['3 km = …… m', n(3000)], ['5 kg = …… g', n(5000)], ['2 h = …… min', 120], ['250 cm = 2 m et …… cm', 50]]),
             ex('Géométrie', 'Réponds.', [['Le périmètre d\'un carré de 5 cm de côté ?', '20 cm'], ['Combien d\'angles droits a un rectangle ?', 4]], 1)),
        page('Le quiz du monde', 'monde',
             quiz('Le quiz de Riko', ['Combien y a-t-il d\'os dans le corps d\'un adulte, environ ?', '26 / 206 / 2 006', '206'], ['Quelle planète est la plus proche du Soleil ?', 'Mars / la Terre / Mercure', 'Mercure'], ['Quel fleuve traverse Paris ?', 'la Seine / le Rhône / la Loire', 'la Seine'], ['Une grotte peinte de la Préhistoire ?', 'Lascaux / Versailles / Chambord', 'Lascaux'], ['Une énergie qui ne s\'épuise pas ?', 'le pétrole / le vent / le charbon', 'le vent'], ['Combien de continents compte-t-on souvent ?', '3 / 6 / 12', '6'])),
    ],
    suite=['Les grands nombres, jusqu\'au million.', 'Les fractions et les premiers nombres décimaux.', 'Le passé composé, l\'imparfait et le passé simple.', 'L\'histoire de France, des Gaulois aux rois.', 'Les aires, les angles et les droites parallèles.'],
    prep=[
        page('Le passé composé', 'francais',
             regle('Deux mots pour un seul temps', 'Le passé composé raconte ce qui est fini : j\'ai marché, je suis parti.', 'On prend avoir ou être au présent, puis le participe passé : marché, fini, vu.', 'Avec être, le participe s\'accorde avec le sujet : elle est partie, ils sont partis.'),
             ex('Je conjugue', 'Écris au passé composé.', [['(manger) Tu ……', 'as mangé'], ['(finir) Nous ……', 'avons fini'], ['(aller) Elle ……', 'est allée'], ['(tomber) Ils ……', 'sont tombés']]),
             ex('Avoir ou être ?', 'Complète avec le bon auxiliaire.', [['J\' …… vu un aigle.', 'ai'], ['Tu …… arrivé hier.', 'es'], ['Vous …… chanté.', 'avez'], ['Elles …… nées en mai.', 'sont']])),
        page('Les fractions', 'maths',
             regle('Partager une unité', 'Je coupe une pizza en 4 parts égales : une part, c\'est un quart, 1/4.', 'Dans 3/4, le 4 dit en combien on coupe ; le 3 dit combien de parts on prend.', '4/4, c\'est la pizza entière : 4/4 = 1.'),
             ex('Je calcule', 'Complète.', [['La moitié de 16', 8], ['Le quart de 20', 5], ['Le tiers de 12', 4], ['2/2 = ……', 1], ['1/4 + 2/4 = ……', '3/4'], ['1/3 + 1/3 = ……', '2/3']], 3),
             ex('Je compare', 'Écris < ou >.', [[f'{a} …… {b}', '<' if Fraction(a) < Fraction(b) else '>'] for a, b in (('1/4', '3/4'), ('5/3', '1'), ('1/2', '1/4'), ('2/5', '4/5'))], 4)),
        page('Les grands nombres', 'maths',
             regle('La classe des mille', '45 320 se lit « quarante-cinq mille trois cent vingt ».', 'On sépare par paquets de trois chiffres : 45 | 320.', '1 000 milliers, c\'est 1 000 000 : un million.'),
             ex('En chiffres', 'Écris le nombre.', [['douze mille cinq cents', n(12500)], ['trente mille quarante', n(30040)], ['deux cent mille', n(200000)], ['un million', n(1000000)]]),
             ex('Je compare', 'Écris < ou >.', [[f'{n(a)} …… {n(b)}', '<' if a < b else '>'] for a, b in ((45320, 45230), (9999, 10000), (120500, 102500), (99000, 990000))])),
        page('Aux origines de la France', 'monde',
             regle('Des Gaulois aux rois', 'En 52 avant J.-C., Jules César bat Vercingétorix à Alésia : la Gaule devient romaine.', 'Vers l\'an 500, Clovis, roi des Francs, se fait baptiser à Reims.', 'En 800, Charlemagne devient empereur.'),
             ex('Qui suis-je ?', 'Écris le bon nom.', [['Chef gaulois battu à Alésia', 'Vercingétorix'], ['Général romain', 'Jules César'], ['Roi des Francs', 'Clovis'], ['Empereur en l\'an 800', 'Charlemagne']]),
             ex('Avant ou après ?', 'Écris « avant » ou « après ».', [['Clovis vit …… Charlemagne.', 'avant'], ['Charlemagne vit …… Jules César.', 'après']], 1)),
    ])

# ————————————————————————————————————————————————— CM1 → CM2
C['cm1'] = dict(
    de='CM1', vers='CM2',
    mots=['VOILIER', 'PHARE', 'DAUPHIN', 'BOUSSOLE', 'VAGUE', 'PORT', 'ANCRE', 'CAP'],
    pages=[
        page('Grammaire et conjugaison', 'francais',
             ex('Les fonctions', 'Écris : sujet, verbe, COD ou CC (complément circonstanciel) du groupe entre crochets.', [['[Le marin] hisse la voile.', 'sujet'], ['Le marin hisse [la voile].', 'COD'], ['[Ce matin], le vent souffle.', 'CC de temps'], ['Le bateau rentre [au port].', 'CC de lieu']], 1),
             ex('Les temps', 'Conjugue.', [['(prendre, présent) Ils ……', 'prennent'], ['(voir, futur) Tu ……', 'verras'], ['(faire, imparfait) Nous ……', 'faisions'], ['(partir, passé composé) Elles ……', 'sont parties']]),
             ex('Homophones', 'Complète : ce ou se, ces ou ses, la ou là.', [['Il …… baigne.', 'se'], ['Regarde …… voiliers, là-bas !', 'ces'], ['Lina range …… affaires.', 'ses'], ['Le phare est ……', 'là']])),
        page('Nombres et opérations', 'maths',
             calculs('Je pose', 'Pose et calcule dans ton cahier.', '3 456 + 2 789'.replace('3 4', '3\u202f4').replace('2 7', '2\u202f7'), '5 000 − 1 234'.replace('5 0', '5\u202f0').replace('1 2', '1\u202f2'), '125 × 14', '248 × 23', '96 ÷ 4', '175 ÷ 5'),
             calculs('Décimaux', 'Calcule.', '2,5 + 1,5', '3,7 + 0,2', '5,5 − 2,5', '10 − 0,5', '4,2 + 3,9', '7,1 − 0,8'),
             ex('Fractions', 'Écris la fraction en nombre décimal.', [['1/2', '0,5'], ['1/10', '0,1'], ['3/10', '0,3'], ['25/100', '0,25'], ['1/4', '0,25'], ['7/100', '0,07']], 3)),
        page('Lire et écrire', 'francais',
             ex('Les accords', 'Accorde les mots entre parenthèses.', [['des vagues (bleu)', 'bleues'], ['une mer (calme)', 'calme'], ['les marins (courageux)', 'courageux'], ['de (vieux) cartes', 'vieilles']]),
             ex('Préfixes', 'Écris le contraire avec un préfixe : in-, im-, dé-, mal-.', [['possible', 'impossible'], ['visible', 'invisible'], ['monter (une tente)', 'démonter'], ['heureux', 'malheureux']]),
             libre('J\'écris', 'Le journal de bord d\'un capitaine : une journée en mer. Utilise l\'imparfait et le passé composé.', 7)),
        page('Problèmes et mesures', 'maths',
             ex('Problèmes', 'Écris tes calculs, puis ta réponse.', [['3 cartes postales à 1,20 € et 3 timbres à 1,50 €. Quel est le prix total ?', n(Fraction(12, 10) * 3 + Fraction(15, 10) * 3) + '0 €'], ['Un bateau fait 18 km par heure. Quelle distance en 3 heures ?', f'{18 * 3} km'], ['On range 250 coquillages par boîtes de 12. Combien de boîtes pleines, et combien reste-t-il ?', f'{250 // 12} boîtes, reste {250 % 12}']], 1, 2),
             ex('Conversions', 'Complète.', [['2,5 km = …… m', n(2500)], ['1,5 L = …… cL', 150], ['750 g = …… kg', '0,75'], ['90 min = …… h …… min', '1 h 30 min']]),
             ex('Géométrie', 'Réponds.', [['Le périmètre d\'un rectangle de 8 cm sur 3 cm', f'{2 * (8 + 3)} cm'], ['L\'aire du même rectangle', f'{8 * 3} cm²']], 1)),
        page('Le quiz du monde', 'monde',
             quiz('Le quiz de Riko', ['Quel roi a fait construire le château de Versailles ?', 'Louis XIV / Charlemagne / Clovis', 'Louis XIV'], ['En quelle année commence la Révolution française ?', '1515 / 1789 / 1914', '1789'], ['Quel océan borde l\'ouest de la France ?', 'l\'océan Pacifique / l\'océan Atlantique / l\'océan Indien', 'l\'océan Atlantique'], ['Un animal qui a une colonne vertébrale est un…', 'insecte / vertébré / mollusque', 'vertébré'], ['La Terre tourne autour du Soleil en…', 'un jour / un mois / un an', 'un an'], ['À quelle température l\'eau bout-elle, au niveau de la mer ?', '50 °C / 100 °C / 200 °C', '100 °C'])),
    ],
    suite=['Les nombres décimaux, et leurs opérations.', 'La proportionnalité et les pourcentages simples.', 'Le passé simple et le plus-que-parfait.', 'L\'histoire, de la IIIe République à l\'Union européenne.', 'Les volumes, les triangles et les cercles.'],
    prep=[
        page('Le passé simple', 'francais',
             regle('Le temps des récits', 'Dans les contes, l\'action soudaine est au passé simple : « Soudain, le vent se leva. »', 'Verbes en -er : il chanta, ils chantèrent. Autres : il finit, ils finirent ; il vit, ils virent.', 'L\'imparfait plante le décor : « La mer était calme. »'),
             ex('Je conjugue', 'Écris au passé simple.', [['(regarder) Il ……', 'regarda'], ['(crier) Ils ……', 'crièrent'], ['(finir) Elle ……', 'finit'], ['(partir) Ils ……', 'partirent']]),
             ex('Décor ou action ?', 'Écris « imparfait » ou « passé simple ».', [['La lune brillait.', 'imparfait'], ['Un bruit retentit.', 'passé simple'], ['Tout le monde dormait.', 'imparfait'], ['Le capitaine ouvrit la porte.', 'passé simple']])),
        page('Multiplier et diviser des décimaux', 'maths',
             regle('Avec 10, 100 et 1 000', 'Multiplier par 10 : chaque chiffre prend une valeur 10 fois plus grande. 3,25 × 10 = 32,5.', 'Diviser par 10 : l\'inverse. 47 ÷ 10 = 4,7.', 'Pour 2,4 × 3, je calcule 24 × 3 = 72, puis je place la virgule : 7,2.'),
             calculs('Je calcule', 'Calcule.', '3,4 × 10', '0,75 × 100', '58 ÷ 10', '125 ÷ 100', '1,2 × 4', '2,5 × 3'),
             ex('Problème', 'Écris ton calcul, puis ta réponse.', [['Un melon coûte 2,30 €. Combien coûtent 4 melons ?', n(Fraction(23, 10) * 4) + '0 €'], ['On partage 6 L d\'eau entre 4 gourdes. Combien par gourde ?', '1,5 L']], 1, 2)),
        page('La proportionnalité', 'maths',
             regle('Deux fois plus, trois fois plus…', '3 glaces coûtent 6 €. Alors 6 glaces coûtent 12 € : deux fois plus.', 'Pour une seule glace : 6 ÷ 3 = 2 €. Pour 5 glaces : 5 × 2 = 10 €.', '50 % veut dire la moitié ; 25 %, le quart ; 10 %, un dixième.'),
             ex('Je complète', 'Le prix est proportionnel.', [['4 cahiers : 8 €. 1 cahier : ……', '2 €'], ['4 cahiers : 8 €. 10 cahiers : ……', '20 €'], ['2 kg : 5 €. 6 kg : ……', '15 €'], ['100 km : 6 L. 50 km : ……', '3 L']]),
             ex('Pourcentages', 'Calcule.', [['50 % de 40', 20], ['25 % de 40', 10], ['10 % de 90', 9], ['100 % de 7', 7]], 4)),
        page('Vers notre époque', 'monde',
             regle('La République et les guerres', 'Vers 1880, l\'école devient gratuite, laïque et obligatoire, avec Jules Ferry.', '1914-1918 : la Première Guerre mondiale. 1939-1945 : la Seconde.', 'En 1944, les femmes obtiennent le droit de vote en France. Ensuite, l\'Europe se construit en paix.'),
             ex('La bonne date', 'Écris l\'année.', [['Début de la Première Guerre mondiale', 1914], ['Fin de la Première Guerre mondiale', 1918], ['Fin de la Seconde Guerre mondiale', 1945], ['Droit de vote des femmes en France', 1944]], 1),
             ex('Vrai ou faux ?', 'Écris V ou F.', [['La devise est « Liberté, Égalité, Fraternité ».', 'V'], ['La France fait partie de l\'Union européenne.', 'V']], 1)),
    ])

# ————————————————————————————————————————————————— CM2 → 6e
C['cm2'] = dict(
    de='CM2', vers='6e',
    mots=['ETOILE', 'PLANETE', 'COMETE', 'GALAXIE', 'ORBITE', 'NUIT', 'FUSEE', 'LUNE'],
    pages=[
        page('Grammaire et conjugaison', 'francais',
             ex('Nature et fonction', 'Donne la fonction du groupe entre crochets.', [['[Les étoiles] brillent.', 'sujet'], ['Kenji observe [la Lune].', 'COD'], ['Il parle [à sa sœur].', 'COI'], ['[Cette nuit], le ciel est clair.', 'CC de temps']], 1),
             ex('Les temps', 'Conjugue.', [['(savoir, présent) Nous ……', 'savons'], ['(venir, futur) Ils ……', 'viendront'], ['(voir, passé simple) Il ……', 'vit'], ['(finir, plus-que-parfait) J\' ……', 'avais fini']]),
             ex('Homophones', 'Complète : c\'est ou s\'est, ou ou où, leur ou leurs.', [['…… une comète !', 'C\'est'], ['Je sais …… elle est.', 'où'], ['Il …… levé tôt.', 's\'est'], ['Ils rangent …… jumelles.', 'leurs']])),
        page('Calculer avec des décimaux', 'maths',
             calculs('Opérations', 'Pose et calcule dans ton cahier.', '45,6 + 7,85', '100 − 36,4', '12,5 × 4', '3,6 × 2,5', '84 ÷ 5', '7,2 ÷ 3'),
             calculs('De tête', 'Calcule.', '4,5 × 10', '0,08 × 100', '360 ÷ 100', '25 × 4', '0,5 × 18', '99 + 47'),
             ex('Fractions', 'Calcule.', [['1/5 + 3/5', '4/5'], ['7/8 − 4/8', '3/8'], ['1/2 + 1/4', '3/4'], ['3/4 de 20', 15]], 4)),
        page('Vocabulaire et écriture', 'francais',
             ex('Le sens', 'Sens propre (P) ou figuré (F) ?', [['Il a la tête dans les étoiles.', 'F'], ['L\'étoile du Berger brille.', 'P'], ['Cette actrice est une étoile.', 'F'], ['La nuit tombe.', 'F']]),
             ex('L\'accord du participe passé', 'Accorde si c\'est nécessaire.', [['Elles sont (arrivé).', 'arrivées'], ['Nous avons (regardé) le ciel.', 'regardé'], ['La fusée est (parti).', 'partie'], ['Ils ont (dormi) dehors.', 'dormi']]),
             libre('J\'écris', 'Tu atterris sur une planète inconnue. Raconte en deux paragraphes : le décor, puis une surprise.', 7)),
        page('Problèmes et géométrie', 'maths',
             ex('Problèmes', 'Écris tes calculs, puis ta réponse.', [['6 places pour le planétarium coûtent 51 €. Combien coûtent 4 places ?', f'{51 // 6 * 4 + 2} €'], ['Un livre à 18 € est en solde à −50 %. Quel est son nouveau prix ?', '9 €'], ['Un spectacle commence à 20 h 45 et dure 1 h 40. À quelle heure finit-il ?', '22 h 25']], 1, 2),
             ex('Mesures', 'Calcule.', [['L\'aire d\'un carré de 6 cm de côté', '36 cm²'], ['L\'aire d\'un rectangle de 7,5 cm sur 4 cm', '30 cm²'], ['Le volume d\'un cube de 3 cm d\'arête', '27 cm³'], ['3,2 m = …… cm', 320]]),
             ex('Angles', 'Aigu, droit ou obtus ?', [['35°', 'aigu'], ['90°', 'droit'], ['120°', 'obtus'], ['89°', 'aigu']], 4)),
        page('Le quiz du monde', 'monde',
             quiz('Le quiz de Riko', ['Combien de planètes tournent autour du Soleil ?', '7 / 8 / 10', '8'], ['Quel gaz les plantes vertes rejettent-elles à la lumière ?', 'le dioxygène / l\'hélium / le méthane', 'le dioxygène'], ['Qui a écrit « Les Misérables » ?', 'Molière / Victor Hugo / Jean de La Fontaine', 'Victor Hugo'], ['En quelle année un humain a-t-il marché sur la Lune ?', '1945 / 1969 / 2001', '1969'], ['Quelle monnaie utilise-t-on en France ?', 'le franc / l\'euro / le dollar', 'l\'euro'], ['Le cœur sert à…', 'digérer / pomper le sang / respirer', 'pomper le sang'])),
    ],
    suite=['Les fractions et les nombres décimaux, jusqu\'au bout.', 'Les textes anciens : mythes, contes et récits d\'aventures.', 'Les premières civilisations : Mésopotamie, Égypte, Grèce, Rome.', 'Les sciences au laboratoire : mélanges, énergie, vivant.', 'Un professeur par matière, un agenda, et de nouveaux amis !'],
    prep=[
        page('Mythes et récits', 'francais',
             regle('Le schéma du récit', '1. La situation de départ. 2. Un événement change tout. 3. Les aventures. 4. La solution. 5. La fin.', 'Un mythe est un récit très ancien, avec des dieux et des héros, qui explique le monde.', 'Ulysse, dans l\'Odyssée d\'Homère, met dix ans à rentrer chez lui, à Ithaque.'),
             ex('Remets dans l\'ordre', 'Numérote de 1 à 5.', [['Icare monte trop près du Soleil.', 3], ['Dédale et Icare sont enfermés.', 1], ['La cire fond.', 4], ['Dédale fabrique des ailes.', 2], ['Icare tombe dans la mer.', 5]], 1),
             ex('Vocabulaire', 'Relie dans ta tête, puis écris le mot : héros, monstre, dieu.', [['Zeus', 'dieu'], ['Ulysse', 'héros'], ['le Cyclope', 'monstre'], ['Poséidon', 'dieu']])),
        page('Fractions et décimaux en 6e', 'maths',
             regle('Une fraction est un nombre', '3/4, c\'est 3 divisé par 4 : 0,75.', 'On obtient une fraction égale en multipliant en haut et en bas par le même nombre : 2/3 = 4/6 = 6/9.', 'Pour additionner, il faut le même nombre en bas : 1/2 + 1/4 = 2/4 + 1/4 = 3/4.'),
             ex('Fractions égales', 'Complète.', [['1/2 = ……/10', 5], ['3/4 = ……/12', 9], ['2/5 = ……/20', 8], ['10/15 = 2/……', 3]], 4),
             ex('En décimal', 'Écris en nombre décimal.', [[f, n(Fraction(f))] for f in ('3/4', '7/2', '1/5', '9/10')], 4),
             ex('J\'additionne', 'Calcule.', [[f'{a} + {b}', str(Fraction(a) + Fraction(b))] for a, b in (('1/3', '1/6'), ('1/2', '3/8'))], 2, 2)),
        page('Géométrie et calculs', 'maths',
             regle('Les priorités', 'On calcule d\'abord ce qui est entre parenthèses.', 'Puis les multiplications et les divisions, avant les additions et les soustractions.', '3 + 4 × 2 = 3 + 8 = 11. Mais (3 + 4) × 2 = 14.'),
             calculs('Dans le bon ordre', 'Calcule.', '5 + 3 × 4', '(5 + 3) × 4', '20 − 12 ÷ 4', '6 × 7 − 2', '18 ÷ (2 + 4)', '2 × 5 + 3 × 6'),
             ex('Le cercle et les triangles', 'Réponds.', [['Un cercle a un rayon de 4 cm. Son diamètre ?', '8 cm'], ['Un triangle qui a trois côtés égaux est…', 'équilatéral'], ['Un triangle qui a deux côtés égaux est…', 'isocèle']], 1)),
        page('Les premières civilisations', 'monde',
             regle('Quand l\'écriture apparaît', 'Vers 3300 avant J.-C., on écrit en Mésopotamie, sur des tablettes d\'argile : l\'écriture cunéiforme.', 'En Égypte, on écrit avec des hiéroglyphes, et le pharaon gouverne.', 'À Athènes, au Ve siècle avant J.-C., des citoyens votent : c\'est la démocratie.'),
             ex('Où est-ce ?', 'Écris : Égypte, Grèce ou Mésopotamie.', [['Les pyramides', 'Égypte'], ['La démocratie d\'Athènes', 'Grèce'], ['Les tablettes d\'argile', 'Mésopotamie'], ['Le pharaon', 'Égypte']]),
             ex('Mon collège', 'Vrai (V) ou faux (F) ?', [['Au collège, on change souvent de salle.', 'V'], ['Il y a un seul professeur pour tout.', 'F'], ['Un agenda aide à noter les devoirs.', 'V'], ['On peut demander de l\'aide.', 'V']])),
    ])

# ————————————————————————————————————————————————— 6e → 5e
C['sixieme'] = dict(
    de='6e', vers='5e',
    mots=['VOYAGE', 'TRAIN', 'VIADUC', 'VALISE', 'GARE', 'BILLET', 'TUNNEL', 'PAYS'],
    pages=[
        page('Maîtriser la langue', 'francais',
             ex('Classes grammaticales', 'Donne la classe du mot entre crochets.', [['Le train roule [vite].', 'adverbe'], ['[Nous] partons.', 'pronom'], ['Une valise [lourde]', 'adjectif'], ['Il part [avec] sa sœur.', 'préposition']]),
             ex('Conjugaison', 'Conjugue.', [['(pouvoir, présent) Je ……', 'peux'], ['(envoyer, futur) Tu ……', 'enverras'], ['(prendre, passé simple) Il ……', 'prit'], ['(être, plus-que-parfait) Nous ……', 'avions été']]),
             ex('Phrase simple ou complexe ?', 'Écris S ou C (complexe : plusieurs verbes conjugués).', [['Le train part à midi.', 'S'], ['Je lis pendant que tu dors.', 'C'], ['Quand il pleut, je reste ici.', 'C'], ['Quel beau paysage !', 'S']])),
        page('Nombres et calculs', 'maths',
             calculs('Opérations', 'Calcule.', '15,7 + 8,45', '50 − 17,35', '6,4 × 2,5', '0,3 × 0,2', '91 ÷ 4', '13,5 ÷ 5'),
             calculs('Priorités', 'Calcule.', '7 + 5 × 3', '(12 − 4) × 5', '36 ÷ 6 + 2', '100 − 4 × 15', '2 × (3 + 7) − 5', '48 ÷ (10 − 2)'),
             ex('Fractions', 'Simplifie le plus possible.', [[f, str(Fraction(f))] for f in ('6/8', '10/15', '12/18', '25/100')], 4)),
        page('Lire et écrire', 'francais',
             ex('Figures de style', 'Comparaison (C) ou métaphore (M) ?', [['La lune est un phare.', 'M'], ['Il court comme le vent.', 'C'], ['Ses yeux sont des étoiles.', 'M'], ['Blanc comme neige', 'C']]),
             ex('Racines grecques', 'Que veut dire la partie entre crochets ?', [['[biblio]thèque', 'livre'], ['[géo]graphie', 'Terre'], ['[chrono]mètre', 'temps'], ['[hydr]avion', 'eau']], 4),
             libre('J\'écris', 'Décris un paysage vu par la fenêtre d\'un train. Utilise une comparaison et une métaphore.', 7)),
        page('Problèmes et géométrie', 'maths',
             ex('Problèmes', 'Écris tes calculs, puis ta réponse.', [['Un train parcourt 240 km en 2 h, toujours à la même vitesse. Quelle distance en 5 h ?', f'{240 // 2 * 5} km'], ['Un billet à 40 € baisse de 25 %. Quel est son nouveau prix ?', '30 €'], ['Dans une classe de 28 élèves, 3/4 déjeunent à la cantine. Combien d\'élèves ?', 28 * 3 // 4]], 1, 2),
             ex('Mesures', 'Calcule.', [['Le périmètre d\'un cercle de 10 cm de diamètre (π ≈ 3,14)', '31,4 cm'], ['L\'aire d\'un triangle de base 8 cm et de hauteur 5 cm', '20 cm²'], ['Le volume d\'un pavé de 5 cm, 4 cm et 3 cm', '60 cm³'], ['Un angle plat mesure…', '180°']], 1)),
        page('Le quiz du monde', 'monde',
             quiz('Le quiz de Riko', ['Quel fleuve a fait vivre l\'Égypte antique ?', 'le Nil / la Seine / l\'Amazone', 'le Nil'], ['À Athènes, qui pouvait voter ?', 'tout le monde / les hommes citoyens / les enfants', 'les hommes citoyens'], ['Une ville de plus de 10 millions d\'habitants est une…', 'mégapole / commune rurale / région', 'mégapole'], ['Quelle est l\'unité du vivant ?', 'la cellule / le litre / la seconde', 'la cellule'], ['Que veut dire « to travel » ?', 'travailler / voyager / dormir', 'voyager'], ['Pour séparer le sable et l\'eau, on peut…', 'filtrer / congeler / colorier', 'filtrer'])),
    ],
    suite=['Les nombres négatifs, et le calcul avec des lettres.', 'Le Moyen Âge : Byzance, l\'Islam, les seigneurs et les rois.', 'Molière, la poésie, et les récits de chevalerie.', 'La respiration, la digestion, les circuits électriques.', 'Une deuxième langue vivante.'],
    prep=[
        page('Le récit de chevalerie', 'francais',
             regle('Un héros du Moyen Âge', 'Le chevalier est loyal et courageux. Il part à l\'aventure, au service de son roi ou de sa dame.', 'Chrétien de Troyes, au XIIe siècle, raconte les aventures de Lancelot, d\'Yvain et de Perceval.', 'Le conditionnel exprime un souhait ou une condition : « Si j\'étais chevalier, je partirais. »'),
             ex('Le conditionnel présent', 'Radical du futur + terminaisons de l\'imparfait.', [['(aimer) Je ……', 'aimerais'], ['(partir) Tu ……', 'partirais'], ['(avoir) Nous ……', 'aurions'], ['(être) Ils ……', 'seraient']]),
             ex('Vocabulaire', 'Écris le mot : heaume, destrier, adouber, tournoi.', [['Faire quelqu\'un chevalier', 'adouber'], ['Le casque du chevalier', 'heaume'], ['Son cheval de bataille', 'destrier'], ['Un combat pour le jeu', 'tournoi']])),
        page('Les nombres relatifs', 'maths',
             regle('Au-dessous de zéro', 'Il fait −5 °C : c\'est plus froid que −2 °C. Donc −5 < −2.', 'Ajouter un nombre négatif, c\'est reculer : 3 + (−5) = −2.', 'Deux nombres opposés s\'annulent : 7 + (−7) = 0.'),
             ex('Je compare', 'Écris < ou >.', [[f'{str(a).replace("-", "−")} …… {str(b).replace("-", "−")}', '<' if a < b else '>'] for a, b in ((-3, 2), (-8, -1), (0, -4), (-6, -9))], 4),
             ex('J\'additionne', 'Calcule.', [[f'{str(a).replace("-", "−")} + {f"({b})".replace("-", "−") if b < 0 else b}', str(a + b).replace('-', '−')] for a, b in ((5, -2), (-4, 6), (-3, -5), (8, -8), (2, -7), (-10, 4))], 3)),
        page('Le calcul avec des lettres', 'maths',
             regle('Une lettre pour un nombre', 'Le périmètre d\'un carré de côté c, c\'est 4 × c. On écrit 4c.', 'Si c = 5 cm, alors 4c = 4 × 5 = 20 cm.', '3x + 2x = 5x : trois x et deux x, cela fait cinq x.'),
             ex('Je remplace', 'Calcule pour x = 3.', [[e.replace('-', '−'), eval(e.replace('x', '*3').replace('*3', '*3') if e[0].isdigit() else e.replace('x', '3'))] for e in ('2x', '5x + 1', '10x - 4')] + [['x + 12', 15]], 4),
             ex('Je réduis', 'Écris plus simplement.', [['2x + 6x', '8x'], ['9a − 4a', '5a'], ['x + x + x', '3x'], ['7b − b', '6b']], 4),
             ex('Problème', 'Écris une formule.', [['Un billet coûte x €. Quel est le prix de 6 billets et d\'un goûter à 4 € ?', '6x + 4']], 1, 2)),
        page('Le Moyen Âge', 'monde',
             regle('Seigneurs, rois et villes', 'Du Ve au XVe siècle : c\'est le Moyen Âge.', 'Le seigneur protège les paysans, qui travaillent ses terres. Peu à peu, le roi de France devient le plus fort.', 'En 1492, Christophe Colomb atteint l\'Amérique : on entre dans les Temps modernes.'),
             ex('Je complète', 'Écris le bon mot : seigneur, cathédrale, siècle, roi.', [['Cent ans, c\'est un ……', 'siècle'], ['Il vit dans un château fort : le ……', 'seigneur'], ['Notre-Dame de Paris est une ……', 'cathédrale'], ['Philippe Auguste est un ……', 'roi']]),
             ex('Les siècles', 'De quel siècle s\'agit-il ?', [['1214', 'XIIIe'], ['987', 'Xe'], ['1492', 'XVe'], ['800', 'VIIIe']], 4)),
    ])

# Les jeux : (largeur, hauteur du labyrinthe), le sudoku (côté, bloc, cases vides), le message secret, le bingo.
JEUX = {
    'cp': ((8, 9), (4, 2, 2, 7), 'LE CRABE DANSE', ['un nuage rond', 'une plume', 'un escargot', 'une fleur jaune', 'un caillou lisse', 'un oiseau', 'une feuille en cœur', 'un arbre très haut', 'une fourmi', 'un bateau', 'un chien', 'un papillon']),
    'ce1': ((10, 11), (4, 2, 2, 9), 'RIKO CACHE UN TRESOR', ['une toile d\'araignée', 'une abeille', 'un nid', 'une pomme de pin', 'une fontaine', 'un arc-en-ciel', 'trois fleurs bleues', 'une trace de patte', 'un moulin', 'une coccinelle', 'un lézard', 'un vieux mur']),
    'ce2': ((13, 14), (6, 3, 2, 18), 'LA MARMOTTE SIFFLE QUAND ELLE A PEUR', ['une cascade', 'un rapace', 'une borne en pierre', 'un sentier balisé', 'de la mousse', 'un pont', 'une fougère', 'un chalet', 'un sommet', 'une sauterelle', 'une église', 'un troupeau']),
    'cm1': ((15, 17), (6, 3, 2, 22), 'LE DAUPHIN RESPIRE A LA SURFACE', ['un phare', 'un voilier', 'une algue rouge', 'un marché', 'une statue', 'une laisse de mer', 'un goéland', 'une écluse', 'une éolienne', 'un château', 'un drapeau de baignade', 'un crabe']),
    'cm2': ((18, 20), (9, 3, 3, 38), 'LA LUMIERE DU SOLEIL MET HUIT MINUTES POUR ARRIVER', ['la Grande Ourse', 'une étoile filante', 'un satellite', 'une chauve-souris', 'la Lune le jour', 'un hérisson', 'un panneau en anglais', 'un cadran solaire', 'une chouette', 'un planeur', 'un coucher de soleil', 'une ombre géante']),
    'sixieme': ((21, 23), (9, 3, 3, 46), 'VOYAGER C EST APPRENDRE A REGARDER AUTREMENT', ['un viaduc', 'une gare', 'un mot étranger', 'une plaque de rue ancienne', 'un monument du Moyen Âge', 'un métier rare', 'une spécialité locale', 'un pont suspendu', 'une carte postale', 'un musée', 'un arbre remarquable', 'un accent différent']),
}
PETITS = [('Jacques a dit', 'Un meneur donne des ordres. On obéit seulement s\'il commence par « Jacques a dit ».'), ('Le roi du silence', 'Celui qui reste muet le plus longtemps gagne. Idéal en voiture !'), ('1, 2, 3, soleil', 'On avance quand le meneur a le dos tourné. S\'il te voit bouger, retour au départ.'), ('Le jeu de Kim', 'Regarde 8 objets pendant une minute. On en cache un : lequel manque ?'), ('La chasse au trésor', 'Un adulte cache 5 indices dessinés. Le dernier mène au goûter.')]
MOYENS = [('Ni oui ni non', 'Réponds à toutes les questions sans jamais dire oui ni non.'), ('Le portrait', 'Pense à un personnage ou à un animal. Les autres posent des questions : on répond par oui ou par non.'), ('Le béret', 'Deux équipes numérotées. À l\'appel de ton numéro, attrape le foulard avant l\'autre.'), ('L\'histoire à relais', 'Chacun ajoute une phrase à l\'histoire. Celui qui répète un mot interdit a perdu.'), ('Les plaques', 'En voiture, prends les nombres des plaques et fais la plus grande somme possible.')]
GRANDS = [('Le compte est bon', 'Tire 5 nombres et un but entre 50 et 200. Approche-le avec + − × ÷.'), ('Le petit bac', 'Une lettre, six thèmes : pays, animal, métier, ville, fruit, objet. Deux minutes !'), ('Les ambassadeurs', 'Fais deviner un titre de livre en mimant, sans un mot.'), ('Le loup-garou du camping', 'Un joueur ment dans son récit de la journée : à vous de trouver qui.'), ('Le guide', 'Prépare la visite d\'un village en 5 étapes et guide ta famille.')]

# Ce que l\'on attend à la fin de la classe : la liste à cocher des parents.
for cle, c in C.items():
    c['cle'] = cle
    c['prep'] += PLUS[cle]
    assert len(c['pages']) == 5 and len(c['prep']) == 9 and len(c['suite']) == 5, cle
    for i, p in enumerate(c['pages'] + c['prep']):
        p['i'] = i
        for b in p['b']:
            if b['k'] == 'regle' and not b['e']:
                b['e'], b['s'] = EXEMPLES[b['t']]
            for q in b.get('i', []):
                assert q[1] not in ('', 'None'), q
    c['act'] = [dict(t=a[0], ou=LIEUX[a[1]], d=a[2], m=a[3], e=a[4], a=a[5], s=a[6], x=a[7], i=14 + i) for i, a in enumerate(ACTIVITES[cle])]
    c['grille'] = grille(c['mots'])
    (l, h), (cote, bl, bh, vides), message, bingo = JEUX[cle]
    c['laby'] = labyrinthe(cle, l, h)
    c['sudoku'] = sudoku(cle, cote, bl, bh, vides)
    c['message'] = message
    c['bingo'] = bingo
    c['defis'] = DEFIS[cle]
    c['jeux'] = PETITS if cle in ('cp', 'ce1') else MOYENS if cle in ('ce2', 'cm1') else GRANDS

Path(__file__).with_name('cahiers.json').write_text(json.dumps(C, ensure_ascii=False, separators=(',', ':')) + '\n')
for cle, c in C.items():
    print(cle, sum(len(b['i']) for p in c['pages'] + c['prep'] for b in p['b'] if b['k'] == 'ex'), 'questions,', sum(l.count(0) for l in c['sudoku']['g']), 'cases vides')
