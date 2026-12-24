"""Le script de la présentation (4 minutes au plus) : écrit script.json et script.md. python3 brochure_script.py <dossier>"""
import json, re, sys
SCENES = [  # id, titre de la page, texte dit (avec les indications de jeu entre crochets), image principale
 ('couverture', "L'école de Riko", "[excited] Et si chaque leçon cachait 5 cartes à collectionner ? Bienvenue à l'école de Riko !", 'supreme-riko'),
 ('bref', "Tout dans une seule application", "Ici, on apprend, on joue et on collectionne. 719 leçons, 26 matières, 196 jeux. Le tout sans publicité, et sans compte à créer.", 'accueil'),
 ('classes', "Du CP au CM2, et la 6e en bonus", "Du CP au CM2, chaque classe a ses leçons. Et en bonus : la sixième ! Pour découvrir le collège en douceur, sans en avoir peur.", 'école en 3D'),
 ('profs', "24 professeurs pas comme les autres", "Qui fait la classe ? Riko le lapin, Carotin la carotte, et leurs 24 professeurs ! Bruno l'ours aime les maths. Plume la souris enseigne le français. Et Lupo le loup raconte l'histoire.", 'équipe'),
 ('lecons', "Des leçons en vidéo", "719 leçons sont en vidéo. Le professeur parle, montre, explique. On met pause, on recommence, autant de fois qu'on veut.", 'leçon vidéo'),
 ('quiz', "Des quiz qui aident à retenir", "Ensuite, place au quiz ! Une question ratée ? Pas grave. Elle revient le lendemain, puis quelques jours plus tard, jusqu'à être acquise.", 'quiz'),
 ('devoirs', "Un devoir par leçon", "Puis vient le devoir. J'écoute. Je lis. Je présente. On est bloqué ? Un bouton suffit : demander de l'aide. Et le professeur réexplique.", 'devoir'),
 ('ia', "L'I.A., en toute sécurité", "Et l'intelligence artificielle ? On apprend à la comprendre, et à s'en méfier un peu. Ses réponses sont déjà préparées et relues : l'enfant ne discute avec aucune I.A. dans l'application.", "réponse d'I.A."),
 ('jeux', "196 jeux en 3D", "[excited] On a bien travaillé ? On joue ! Couper une pizza en parts égales, ranger les planètes, piloter un kart… On apprend d'abord, on joue ensuite.", 'jeu des pizzas'),
 ('manuels', "196 jeux à fabriquer", "Envie de lâcher l'écran ? 196 jeux à fabriquer à la maison. On imprime, on découpe, on plie, et toute la famille joue.", 'jeux à fabriquer'),
 ('aventure', "La grande aventure des 6 éléments", "[dramatically] Et voici le cœur du jeu : l'aventure des 6 éléments. La Terre, le Feu, l'Eau, l'Air, l'Éther… et l'Amour, qui réunit tout le monde. Des mondes à explorer, des énigmes, des courses, et des habitants à aider !", "aventure"),
 ('famille', "5 cartes par leçon", "Et maintenant, les cartes ! Chaque leçon cache une famille de 5. Une étoile : l'animal. Deux étoiles : le Végéfruité. Trois étoiles : le pays. Le devoir donne la carte nature. Et le jeu du cours, l'élément.", 'famille'),
 ('ultra', "La carte Ultra Instinct", "[excited] La famille est réunie ? Perfect ! Les cartes tournent, elles fusionnent… et la plus forte apparaît : la carte Ultra Instinct !", 'fusion'),
 ('eleves', "Les 28 élèves de l'école", "Et voici les élèves de l'école ! Adam, Arjun, Awa, Aya, Chloé, Emma, Fatou. Hugo, Ibrahim, Inès, Jade, Kenji, Léo, Lina. Lucas, Lucía, Malik, Mei, Nathan, Noé, Priya. Rayan, Samuel, Sofia, Tom, Weï, Yuki et Zoé. Ils sont 28, et l'enfant choisit le sien.", 'élèves'),
 ('avatar', "Son avatar, sa récré", "Il l'habille, et il gagne des accessoires avec ses leçons. Puis, c'est la récré ! Foot, basket, ping-pong, tennis ou billes : on joue seul, ou avec un ami.", 'avatar et récré'),
 ('duel', "Le duel contre Riko", "Avec ses cartes, on défie Riko. Savoir, Courage ou Vitesse : on choisit sa force. L'eau éteint le feu, le feu réchauffe l'air… Le premier à 3 points gagne !", 'duel'),
 ('supreme', "26 cartes magiques, 1 carte suprême", "Toutes les familles d'une matière réunies ? Une carte magique apparaît. Il y en a 26. Et quand on les a toutes… [whispers] Riko se transforme. [excited] C'est la carte suprême !", 'carte suprême'),
 ('rituel', "1 jour, 1 cours, 1 jeu", "[warmly] Le secret ? Une règle toute simple : 1 jour, 1 cours, 1 jeu. Un petit pas, chaque jour.", 'défi du jour'),
 ('parents', "Les parents gardent la main", "Parents, c'est vous qui décidez. Un code à quatre chiffres, une limite de temps par jour, et un bilan chaque semaine. Les cartes ne s'achètent pas : elles se méritent.", 'espace parents'),
 ('carnets', "Les carnets à imprimer", "Et sans téléphone ? On continue ! Les carnets s'impriment. Celui de l'élève, classe par classe, avec ses cartes à découper et à coller. Et celui des parents, avec les réponses, pour comparer et mettre une note.", 'carnets'),
 ('fin', "On commence ?", "[warmly] Apprendre. Jouer. Collectionner. L'école de Riko : un jour, un cours, et de nouvelles cartes à gagner. [excited] Alors, on commence ?", "toute l'école"),
]
nu = lambda t: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]+\]', '', t)).strip()
if __name__ == '__main__':
    d = sys.argv[1]
    L = [dict(id=f'{i:02d}-{n}', page=i, titre=t, texte=nu(x), voix=x, image=im) for i, (n, t, x, im) in enumerate(SCENES, 1)]
    json.dump(L, open(d + '/script.json', 'w'), ensure_ascii=False, indent=1)
    mots = sum(len(s['texte'].split()) for s in L)
    open(d + '/script.md', 'w').write(f"# L'école de Riko : la présentation\n\n{len(L)} scènes, {mots} mots, 4 minutes au plus. La même voix sert à la vidéo verticale et à la vidéo de la brochure.\n\n" + '\n'.join(f"## {s['page']}. {s['titre']}\n\n{s['texte']}\n\n*À l'image : {s['image']} (brochure, page {s['page']}).*\n" for s in L))
    print(mots, 'mots', sum(len(s['voix']) for s in L), 'signes')
