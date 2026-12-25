// Les objectifs écrits pour les dessins animés restent la première étape et la fin de chaque histoire reste inchangée.
// Une mission courte propose ensuite deux chemins : l'enfant choisit une enquête ou une construction.
// Aucun tirage réseau, aucune récompense supplémentaire : le choix modifie seulement les actions à réaliser.
const enquete = (nom, t, indices, conclusion) => ({ nom, objectif: { g: 'observer', n: indices.length, t, indices, conclusion } });
const construction = (genre, nom, t, pieces) => ({ nom, objectif: { g: 'assembler', n: pieces.length, t, genre, pieces } });
const indice = (nom, texte) => ({ nom, texte });
const conclusion = (question, attendue, autre, explication) => ({ question, attendue, autre, explication });
// La première réponse est la pièce attendue. La seconde est un mauvais ordre ou un accessoire décoratif,
// jamais une injonction dangereuse. Le contrôleur alterne les positions des deux boutons.
const piece = (attendue, autre, explication, confirmation) => ({ attendue, autre, explication, confirmation });
const profil = (lieu, question, a, b) => ({ lieu, question, options: [a, b] });

export const DEFIS_ELEMENTS = {
  terre: [
    profil('Le chantier de la forêt', 'Comment veux-tu aider la forêt ?',
      enquete('Observer le sentier', 'Observe les deux indices du sentier', [
        indice('Un tronc tombé', 'Le tronc sert d’abri aux petits animaux. Cherchons un autre passage sans le déplacer.'),
        indice('De jeunes pousses', 'Les jeunes plantes restent en place. Tu as repéré un passage qui ne les écrase pas.'),
      ], conclusion("Quel passage doit-on choisir ?", "Celui qui protège les pousses", "Celui qui écrase les pousses", "Les deux indices nous invitent à préserver les abris et les jeunes plantes.")),
      construction('pont', 'Construire un passage', 'Assemble la passerelle miniature', [
        piece('Les bases', 'Le panneau', 'La passerelle doit d’abord reposer sur ses bases.', 'Les bases sont solides.'),
        piece('Le tablier', 'La décoration', 'Le passage se pose sur les bases avant de le décorer.', 'On peut maintenant traverser.'),
        piece('Les garde-corps', 'Une fleur', 'Les garde-corps bordent le passage.', 'La passerelle est prête pour les amis.'),
      ])),
    profil('Le petit musée', 'Veux-tu examiner les traces ou préparer une vitrine ?',
      enquete('Examiner les traces', 'Examine deux traces du passé', [
        indice('Une empreinte', 'Une empreinte est un indice : elle nous aide à poser une question.'),
        indice('Une pierre marquée', 'Une seule trace ne raconte pas tout. En comparer plusieurs aide à comprendre.'),
      ], conclusion("Que faire avant de raconter le passé ?", "Comparer plusieurs traces", "Inventer ce que l’on n’a pas vu", "Plusieurs traces permettent de vérifier et de compléter nos idées.")),
      construction('vitrine', 'Préparer la vitrine', 'Construis une vitrine de musée', [
        piece('Le socle', 'L’étiquette', 'On commence par poser un socle.', 'Le socle est prêt.'),
        piece('La vitrine', 'Le ruban', 'La vitrine protège les objets posés sur le socle.', 'Les objets peuvent être exposés.'),
        piece('L’étiquette', 'Un deuxième socle', 'L’étiquette explique ce que l’on voit.', 'Les visiteurs pourront observer et apprendre.'),
      ])),
  ],
  feu: [
    profil('L’atelier des lumières', 'Que préfères-tu pour éclairer le village ?',
      enquete('Suivre les lumières', 'Observe deux lampes de l’atelier', [
        indice('La lanterne', 'La lanterne est éteinte. Nous allons chercher ce dont elle a besoin.'),
        indice('Le plan de lumière', 'Un plan permet de placer les lampes le long du passage.'),
      ], conclusion("Où placer les lumières ?", "Le long du passage", "Sans suivre le plan", "Les lampes doivent rendre le passage visible.")),
      construction('lampe', 'Monter une maquette', 'Assemble une lampe magique en trois parties', [
        piece('Le pied', 'L’abat-jour', 'La maquette a besoin d’un pied pour tenir.', 'Le pied tient debout.'),
        piece('La tige', 'Le ruban', 'La tige relie le pied à la lumière.', 'La lumière pourra être en hauteur.'),
        piece('Le globe', 'Un nouveau pied', 'Le globe se pose en haut.', 'La lampe magique éclaire le village.'),
      ])),
    profil('La salle des inventeurs', 'Comment veux-tu préparer la machine du village ?',
      enquete('Lire les schémas', 'Retrouve les deux indices du plan', [
        indice('Le dessin des pièces', 'Un dessin montre les pièces dont on a besoin.'),
        indice('Le dessin assemblé', 'Le second dessin montre où chaque pièce se place.'),
      ], conclusion("Quel dessin aide à assembler ?", "Le dessin des pièces assemblées", "Un dessin sans rapport", "Il montre où les pièces du modèle doivent se placer.")),
      construction('robot', 'Assembler le robot-jouet', 'Construis un robot-jouet miniature', [
        piece('La base', 'Le chapeau', 'Pour rester stable, le robot a besoin d’une base.', 'La base ne bouge plus.'),
        piece('Le corps', 'L’antenne', 'Le corps vient au-dessus de la base.', 'Le robot prend forme.'),
        piece('La tête', 'Un second corps', 'La tête vient terminer la maquette.', 'Bravo, ton robot-jouet est assemblé.'),
      ])),
  ],
  eau: [
    profil('Le port', 'Comment veux-tu remettre le petit port en ordre ?',
      enquete('Observer les quais', 'Examine deux repères du port', [
        indice('Le repère près du quai', 'Un repère aide les visiteurs à retrouver le bon chemin.'),
        indice('Le panneau du port', 'Les bateaux et les promeneurs ont chacun leur passage. Le plan nous aide à les distinguer.'),
      ], conclusion("À quoi sert le plan du port ?", "À repérer les passages", "À cacher les passages", "Les repères permettent aux visiteurs de s’orienter.")),
      construction('balise', 'Construire une balise', 'Assemble une balise miniature du port', [
        piece('La base', 'Le fanion', 'Une balise miniature commence par une base stable.', 'La base est prête.'),
        piece('Le mât', 'Le fanion', 'Le mât tient le fanion en hauteur.', 'Le mât est installé.'),
        piece('Le fanion', 'Une seconde base', 'Le fanion vient en haut, visible de loin.', 'La balise indique maintenant le passage.'),
      ])),
    profil('L’atelier des récipients', 'Veux-tu observer ou construire ?',
      enquete('Comparer les récipients', 'Observe les deux récipients', [
        indice('Le récipient haut', 'La hauteur ne suffit pas pour savoir combien un récipient contient.'),
        indice('Le récipient large', 'Pour comparer les contenances, on peut mesurer avec la même unité.'),
      ], conclusion("Comment comparer les contenances ?", "Mesurer avec la même unité", "Regarder seulement la hauteur", "La hauteur seule ne dit pas combien un récipient contient.")),
      construction('support', 'Organiser le laboratoire', 'Assemble un support de mesure miniature', [
        piece('Le plateau', 'L’étiquette', 'Le plateau doit être posé d’abord.', 'Le plateau est stable.'),
        piece('Le support', 'Un autocollant', 'Le support garde les objets en place.', 'Les récipients peuvent être rangés.'),
        piece('Les étiquettes', 'Un deuxième plateau', 'Les étiquettes aident à reconnaître les récipients.', 'Le support est bien organisé.'),
      ])),
  ],
  vent: [
    profil('La colline aux cerfs-volants', 'Comment veux-tu accompagner le vent ?',
      enquete('Observer les rubans', 'Examine deux rubans du chemin', [
        indice('Le ruban léger', 'Le ruban bouge quand l’air se déplace.'),
        indice('Le repère du chemin', 'Les rubans montrent une direction ; comparons leurs mouvements.'),
      ], conclusion("Que nous indiquent les rubans ?", "La direction de l’air", "La température exacte", "Leur mouvement aide à repérer vers où l’air se déplace.")),
      construction('cerf-volant', 'Monter un cerf-volant', 'Assemble une maquette de cerf-volant', [
        piece('L’armature', 'La queue', 'L’armature donne sa forme à la maquette.', 'La forme tient.'),
        piece('La voile', 'La queue', 'La voile se fixe sur l’armature.', 'On voit maintenant le cerf-volant.'),
        piece('La queue', 'Une autre armature', 'La queue termine la maquette.', 'Ton cerf-volant miniature est prêt.'),
      ])),
    profil('La maison des histoires', 'Veux-tu suivre les indices ou construire un petit théâtre ?',
      enquete('Suivre les mots', 'Retrouve deux indices de l’histoire', [
        indice('Le début du récit', 'Le début présente souvent les personnages et le lieu.'),
        indice('Le dernier indice', 'La fin raconte ce qui arrive après leurs aventures.'),
      ], conclusion("Que raconte la fin du récit ?", "Ce qui arrive après l’aventure", "Seulement le nom du lieu", "La fin permet de découvrir ce qui s’est passé.")),
      construction('theatre', 'Monter le théâtre', 'Assemble la scène du petit théâtre', [
        piece('Le plateau', 'Le rideau', 'Le plateau accueille le décor.', 'La scène tient.'),
        piece('Le décor', 'Le rideau', 'Le décor vient se placer sur la scène.', 'Le lieu de l’histoire apparaît.'),
        piece('Le rideau', 'Un deuxième plateau', 'Le rideau révèle la scène aux spectateurs.', 'Que le spectacle commence !'),
      ])),
  ],
  air: [
    profil('L’observatoire', 'Quelle mission veux-tu choisir dans le ciel ?',
      enquete('Observer les étoiles', 'Examine deux repères du ciel', [
        indice('Le premier repère', 'Les étoiles dessinent parfois des formes que l’on imagine en reliant leurs positions.'),
        indice('Le second repère', 'Un dessin du ciel nous aide à retrouver ce que nous avons observé.'),
      ], conclusion("Comment retrouver une forme dans le ciel ?", "Avec un dessin des positions", "En fermant les yeux", "Le dessin permet de comparer ce que l’on a observé.")),
      construction('observatoire', 'Monter un observatoire', 'Assemble un petit observatoire imaginaire', [
        piece('Le socle', 'Le toit', 'Le socle soutient l’observatoire.', 'La base est prête.'),
        piece('Les parois', 'Le toit', 'Les parois viennent au-dessus du socle.', 'La salle prend forme.'),
        piece('Le toit', 'Un autre socle', 'Le toit termine la maquette.', 'Ton observatoire miniature est prêt.'),
      ])),
    profil('La salle des voyages', 'Tu cherches le chemin ou tu montes une maquette ?',
      enquete('Lire la carte', 'Examine les deux repères de la carte', [
        indice('Le départ', 'Pour expliquer un trajet, il faut d’abord indiquer le point de départ.'),
        indice('La destination', 'Le repère de destination montre où l’on veut arriver.'),
      ], conclusion("Que faut-il pour expliquer le trajet ?", "Le départ et la destination", "Seulement la destination", "Il faut savoir d’où l’on part et où l’on arrive.")),
      construction('fusee', 'Assembler la fusée-jouet', 'Construis une fusée-jouet en trois parties', [
        piece('La base', 'La pointe', 'La base maintient la maquette debout.', 'La base tient.'),
        piece('Le corps', 'La pointe', 'Le corps vient au-dessus de la base.', 'La fusée-jouet prend forme.'),
        piece('La pointe', 'Un deuxième corps', 'La pointe termine la maquette.', 'Prêt pour le voyage imaginaire !'),
      ])),
  ],
  harmonie: [
    profil('Le jardin de l’amitié', 'Comment veux-tu faire plaisir aux amis ?',
      enquete('Écouter les amis', 'Écoute deux indices dans le jardin', [
        indice('Un ami silencieux', 'On peut proposer son aide sans obliger quelqu’un à parler.'),
        indice('Un ami enthousiaste', 'Chacun peut participer à son rythme. On décide ensemble.'),
      ], conclusion("Comment aider un ami ?", "L’écouter sans le forcer", "L’obliger à parler", "Chacun peut participer ou demander de l’aide à son rythme.")),
      construction('banc', 'Préparer un coin de repos', 'Assemble une maquette de banc pour les amis', [
        piece('Les pieds', 'Le dossier', 'Les pieds porteront le banc.', 'Les pieds sont prêts.'),
        piece('L’assise', 'Un ruban', 'L’assise vient sur les pieds.', 'Le banc peut accueillir des amis.'),
        piece('Le dossier', 'Une seconde assise', 'Le dossier termine la maquette.', 'Les amis ont un endroit pour discuter.'),
      ])),
    profil('La place des rencontres', 'Comment veux-tu accueillir les visiteurs ?',
      enquete('Chercher les idées', 'Écoute deux propositions des visiteurs', [
        indice('Un jeu tranquille', 'Un ami préfère un jeu calme. Son choix mérite d’être écouté.'),
        indice('Un jeu collectif', 'Un autre ami aime jouer en groupe. On peut prévoir une place pour chacun.'),
      ], conclusion("Comment accueillir tous les amis ?", "Prévoir plusieurs façons de jouer", "Choisir sans les écouter", "Chacun peut proposer une façon de participer.")),
      construction('table', 'Créer la table du partage', 'Assemble la table miniature du village', [
        piece('Les pieds', 'La nappe', 'La table doit avoir des pieds avant le plateau.', 'Les pieds tiennent.'),
        piece('Le plateau', 'La nappe', 'Le plateau se pose sur les pieds.', 'La table prend forme.'),
        piece('La nappe', 'Un autre plateau', 'La nappe vient en dernier.', 'La table attend tout le monde.'),
      ])),
  ],
};

/** Les 36 missions déjà longues restent telles quelles ; les missions courtes gardent leur objectif original. */
export function preparerObjectifs(m) {
  const origine = m?.o || [], profils = DEFIS_ELEMENTS[m?.w];
  if (origine.length !== 1 || !profils) return [...origine];
  const variante = (Number(m.id?.slice(-2)) + Number(m.id?.slice(1, 3))) % profils.length;
  const p = profils[Number.isInteger(variante) ? variante : 0];
  return [...origine, { g: 'choix', n: 1, t: 'Choisis la suite de ton aventure', ...p }];
}

/** Insère un seul itinéraire, sans modifier la mission source, ni permettre de sélectionner plusieurs fois. */
export function choisirSuite(objectifs, i, choix) {
  const o = objectifs[i];
  if (o?.g !== 'choix' || o.selection !== undefined || !Number.isInteger(choix) || !o.options[choix]) return objectifs;
  const suite = o.options[choix].objectif;
  return [...objectifs.slice(0, i), { ...o, selection: choix }, { ...suite }, ...objectifs.slice(i + 1)];
}

/** Le compteur annonce l'étape qui suivra un choix avant qu'il soit fait. */
export const nombreEtapes = (objectifs) => objectifs.length + objectifs.filter((o) => o.g === 'choix' && o.selection === undefined).length;

export function optionsAssemblage(p, alterner) {
  const bonne = alterner ? 1 : 0;
  return { bonne, boutons: alterner ? [p.autre, p.attendue] : [p.attendue, p.autre] };
}
