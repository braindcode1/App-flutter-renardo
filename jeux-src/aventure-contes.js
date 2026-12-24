// « Cinq petits riens » : les contes de l'aventure, joués en 3D dans le monde lui-même, en plein écran. Renardeau raconte en voix
// off, on ne le voit pas. Le héros de chaque conte est minuscule : une graine, une étincelle, une goutte, un mot, une question.
// `v` : un enregistrement de sa voix (assets/voix/). Sans `v`, la phrase est nouvelle : son fichier attendu est contes/<conte>-<n>
// et, tant qu'il n'existe pas, elle se lit en sous-titre, au rythme de la lecture (liste : node outils/contes-voix.mjs).
export const CONTES = {
  arbre: { titre: 'Cinq petits riens', sous: 'Prologue', plans: [
    { p: 'large', t: 'Il était une fois une forêt où l\'on n\'oubliait jamais rien.' },
    { p: 'monte', t: 'Au milieu, un arbre gardait tout ce que les enfants avaient appris. Chaque leçon y allumait une petite lumière.' },
    { p: 'arches', t: 'Un mardi, à 8 heures 27, un enfant a demandé : « Apprendre, à quoi ça sert ? » Personne n\'a su répondre.' },
    { p: 'brume', t: 'Alors la brume est venue. Et les cinq lumières se sont éteintes.' },
    { p: 'heros', h: 'tous', t: 'Pour les rallumer, il ne faut ni épée, ni magie. Il faut une graine, une étincelle, une goutte, un mot et une question.' },
    { p: 'large2', t: 'Cinq petits riens. Et toi.' },
  ] },
  terre: { titre: 'Le destin d\'une graine', sous: 'Le conte de la Terre', heros: 'graine', plans: [
    { p: 'chute', t: 'Ce matin-là, une graine tombe sur la Terre. Personne ne l\'entend.' },
    { p: 'macro', t: 'Elle aime : la pluie du soir et l\'odeur des feuilles. Elle n\'aime pas : qu\'on lui marche dessus.' },
    { p: 'ciel', v: 'contes/lecon-317-2', t: 'Le Soleil est une étoile, la plus proche de la Terre. C\'est une énorme boule de gaz très chaude.' },
    { p: 'pousse', v: 'contes/lecon-317-3', t: 'Il nous donne de la lumière et de la chaleur. Sans lui, les plantes ne pousseraient pas.' },
    { p: 'village', i: 0, v: 'presente-biologie', t: 'Avec le vivant, on découvre les plantes, les animaux, ton corps et ta santé, et comment tous les êtres vivants dépendent les uns des autres.' },
    { p: 'survol', t: 'Cent ans plus tard, la graine est un arbre. À son ombre, on a bâti un village, et on se raconte son histoire.' },
    { p: 'village', i: 1, v: 'contes/lecon-302-5', t: 'Les êtres humains aiment vivre là où il y a de l\'eau, un climat doux et des terres pour cultiver.' },
    { p: 'village', i: 3, v: 'contes/lecon-396-2', t: 'Partout dans le monde, on cuisine avec les produits qui poussent près de chez soi, et selon ses traditions.' },
    { p: 'temple', t: 'À quoi ça sert, d\'apprendre la Terre ? À prendre soin de ce qui pousse. Même tout petit. Même toi.' },
  ] },
  feu: { titre: 'Le destin d\'une étincelle', sous: 'Le conte du Feu', heros: 'etincelle', plans: [
    { p: 'chute', t: 'Une étincelle ne vit qu\'une seconde. Celle-ci a décidé de ne pas la gâcher.' },
    { p: 'macro', t: 'Elle aime : les idées qui arrivent sans prévenir. Elle n\'aime pas : « On a toujours fait comme ça. »' },
    { p: 'suivre', t: 'Un soir, elle a rencontré les premiers humains.' },
    { p: 'survol', v: 'contes/lecon-48-4', t: 'Ils taillent des outils en pierre. Ils maîtrisent le feu, et ils s\'habillent de peaux.' },
    { p: 'village', i: 0, v: 'presente-techno', t: 'En technologie, on comprend les objets, on allume une ampoule, on fait tourner des engrenages et on programme un robot.' },
    { p: 'village', i: 2, v: 'presente-art', t: 'En art, on joue avec les couleurs et les formes, on découvre les grands artistes, les instruments de musique et l\'histoire des arts.' },
    { p: 'mer', v: 'contes/lecon-332-8', t: 'Le savais-tu ? Le mot volcan vient de Vulcain, le dieu romain du feu et des forges.' },
    { p: 'suivre', v: 'contes/lecon-6-7', t: 'Se tromper, ce n\'est pas grave. Ce qui compte, c\'est de vérifier et de corriger.' },
    { p: 'temple', t: 'À quoi ça sert, d\'apprendre le Feu ? À inventer ce qui n\'existe pas encore.' },
  ] },
  eau: { titre: 'Le destin d\'une goutte', sous: 'Le conte de l\'Eau', heros: 'goutte', plans: [
    { p: 'chute', t: 'Une goutte tombe sur le nez d\'un escargot. Elle a quatre milliards d\'années. Lui, trois semaines.' },
    { p: 'ciel', v: 'contes/lecon-321-2', t: 'De quoi est fait un nuage ? De milliards de minuscules gouttelettes d\'eau, ou de petits cristaux de glace !' },
    { p: 'macro', t: 'Elle a été neige, larme, soupe et océan. Elle se souvient de tout.' },
    { p: 'village', i: 0, v: 'presente-chimie', t: 'En chimie, on observe la matière : solide, liquide ou gaz, les mélanges, l\'eau qui gèle ou qui bout, et les bons gestes de sécurité.' },
    { p: 'village', i: 1, v: 'presente-maths', t: 'Et les mathématiques, du CP au CM2 : compter, calculer, les fractions, la géométrie, les mesures… avec les animaux de la forêt !' },
    { p: 'mer', t: 'Goutte après goutte, on remplit un lac. Pièce après pièce, un rêve.' },
    { p: 'suivre', v: 'contes/lecon-381-3', t: 'L\'épargne sert à réaliser un projet : un livre, un jeu, un cadeau pour quelqu\'un qu\'on aime.' },
    { p: 'village', i: 3, v: 'presente-emc', t: 'En éducation civique, on apprend à vivre ensemble : comprendre ses émotions, respecter les règles, connaître la République, voter et coopérer.' },
    { p: 'temple', t: 'À quoi ça sert, d\'apprendre l\'Eau ? À savoir que tout se partage, et que chaque goutte compte.' },
  ] },
  vent: { titre: 'Le destin d\'un mot', sous: 'Le conte du Vent', heros: 'mot', plans: [
    { p: 'chute', t: 'Quelque part, quelqu\'un dit « bonjour ». Le vent l\'attrape, et l\'emporte à l\'autre bout du monde.' },
    { p: 'suivre', v: 'salle-anglais', mot: 'hello', t: 'Hello, my friend ! Dans la classe d\'anglais, tu apprends tes premiers mots, tu te présentes, et tu joues en anglais.' },
    { p: 'village', i: 2, v: 'presente-espagnol', mot: '¡hola!', t: '¡Hola! En espagnol, tu apprends à te présenter, à compter, à parler de ta famille et à découvrir les pays où l\'on parle espagnol.' },
    { p: 'macro', mot: 'bonjour', t: 'En chemin, le mot change d\'habit. Mais jamais de cœur.' },
    { p: 'village', i: 0, v: 'presente-francais', t: 'En français, on apprend à lire et à écrire, puis à accorder les mots, à comprendre les textes et à inventer ses histoires.' },
    { p: 'village', i: 3, v: 'contes/lecon-399-3', t: 'Une fable contient une morale : une leçon pour la vie.' },
    { p: 'survol', v: 'contes/lecon-28-6', t: 'Le savais-tu ? Raconter sa journée à quelqu\'un qu\'on aime aide à se sentir mieux.' },
    { p: 'temple', t: 'À quoi ça sert, d\'apprendre le Vent ? À dire ce qu\'on a dans le cœur, et à comprendre celui des autres.' },
  ] },
  air: { titre: 'Le destin d\'une question', sous: 'Le conte de l\'Air', heros: 'question', plans: [
    { p: 'envol', t: 'Une question est montée dans le ciel, légère comme une bulle : « Pourquoi ? »' },
    { p: 'macro', t: 'Elle aime : les enfants qui lèvent la main, même sans être sûrs. Elle n\'aime pas : les réponses trop rapides.' },
    { p: 'ciel', v: 'salle-terre', t: 'Lève les yeux ! Ici, on découvre le ciel, les ombres, les planètes… et même les volcans qui grondent !' },
    { p: 'large', v: 'contes/lecon-319-4', t: 'Depuis très longtemps, les gens relient des étoiles en imaginant des dessins : ce sont les constellations.' },
    { p: 'village', i: 1, v: 'salle-temps', t: 'Tic, tac, tic, tac ! Dans la classe du temps, on découvre le jour, la nuit, les saisons et le calendrier.' },
    { p: 'village', i: 2, v: 'salle-logique', t: 'Voici la classe de logique : on y cherche des règles et on découvre les échecs.' },
    { p: 'suivre', v: 'contes/lecon-360-7', t: 'Au lieu de dire « Je n\'y arrive pas », dis « Je n\'y arrive pas encore ». Ce petit mot change tout !' },
    { p: 'survol', v: 'contes/lecon-36-2', t: 'Voter, c\'est choisir ensemble les personnes qui vont décider : construire une école, réparer une route, écrire une loi.' },
    { p: 'temple', t: 'À quoi ça sert, d\'apprendre l\'Air ? À voir plus loin. Et à choisir, ensemble, où l\'on va.' },
  ] },
  ile: { titre: 'L\'île qui n\'existait pas', sous: 'Le conte des artefacts', plans: [
    { p: 'large', t: 'Hier encore, cette île n\'existait pas. Elle attendait que quelqu\'un l\'imagine.' },
    { p: 'route', v: 'presente-jeux', t: 'Et quand tu as appris, on joue ! La course aux étoiles, les solides, les lampions magiques… Chaque leçon terminée ouvre de nouveaux jeux.' },
    { p: 'survol', t: 'Chaque étoile gagnée devient un phare, un manège, un château.' },
    { p: 'large2', t: 'Ici, c\'est toi qui dessines le monde.' },
  ] },
  famille: { titre: 'Les lunettes rondes', sous: 'L\'histoire de la famille Renardeau', plans: [
    { p: 'large', t: 'Chez les Renardeau, tout le monde porte des lunettes rondes. Personne ne sait plus qui a commencé.' },
    { p: 'proche', qui: ['meme'], t: 'Mémé Violette aime : le bruit des pages qu\'on tourne. Elle n\'aime pas : les escaliers.' },
    { p: 'proche', qui: ['papi', 'mamie'], t: 'Son fils, Papi Marron, a rencontré Mamie Mirabelle dans une file d\'attente. La file n\'avançait pas. Eux, si.' },
    { p: 'proche', qui: ['papa', 'maman'], t: 'Leur fils, Papa Rouvre, a épousé Maman Églantine. Ils lisent le même livre, chacun par un bout.' },
    { p: 'proche', qui: ['tonton', 'tata'], t: 'Leur autre fils, Tonton Basile, a épousé Tata Capucine, un jour de grand vent.' },
    { p: 'proche', qui: ['tilleul', 'myrtille'], t: 'Tilleul, Prunelle et Myrtille sont leurs enfants. Ce sont donc les cousins de Renardeau.' },
    { p: 'proche', qui: ['soeur', 'bebe'], t: 'Luciole, sa petite sœur, pose 97 questions par jour. Noisette, le bébé, ne répond à aucune.' },
    { p: 'large2', t: 'Une famille, à quoi ça sert ? À savoir d\'où l\'on vient, pour oser aller plus loin. Et il y a mille façons d\'en être une.' },
  ] },
  harmonie: { titre: 'L\'enfant qui savait pourquoi', sous: 'Épilogue', plans: [
    { p: 'heros', h: 'tous', t: 'La graine, l\'étincelle, la goutte, le mot et la question se sont retrouvés un mardi, à 8 heures 28.' },
    { p: 'monte', t: 'Il n\'avait fallu qu\'une minute. Et tout ton courage.' },
    { p: 'large', t: 'Apprendre, à quoi ça sert ? À faire pousser. À inventer. À partager. À se comprendre. À choisir.' },
    { p: 'macro2', v: 'visite-revisions', t: 'Chaque jour, je te repose quelques questions déjà vues. C\'est comme ça qu\'on n\'oublie pas !' },
    { p: 'large2', t: 'La forêt n\'a plus rien oublié. Et toi, tu as encore tout à apprendre. Quelle chance !' },
  ] },
};
export const fichierVoix = (conte, i) => CONTES[conte].plans[i].v || `contes/${conte}-${i + 1}`;
/** Le temps de lire une phrase sans voix (secondes). */
export const lecture = (t) => 1.6 + t.length * 0.062;
