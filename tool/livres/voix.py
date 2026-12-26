"""Les voix de la bibliothèque (Simon - Voix Radio, eleven_v4) : de longs enregistrements, recoupés aux silences.

  python3 voix.py textes                 écrit voix/lots.json et montre les lots à enregistrer (une seule génération par lot)
  python3 voix.py couper <n> <fichier.mp3>   coupe le lot n en morceaux dans voix/<nom>.mp3, et vérifie les durées"""
import json, re, subprocess, sys
from pathlib import Path
import chants as C

ICI = Path(__file__).parent
V = ICI / 'voix'
APPLI = {
    'contes/bibliotheque-1': "Au pied de l'Arbre-Livre, il y a une maison dont le toit est un livre ouvert.",
    'contes/bibliotheque-2': "Ici, les histoires ne dorment jamais. Elles volent, elles tournent, elles attendent quelqu'un.",
    'contes/bibliotheque-3': "Des héros, des princesses, des fables, des chansons et des recettes : sept pupitres, sept univers.",
    'contes/bibliotheque-4': "Bonjour ! Moi, c'est Riko, et voici ma bibliothèque. Choisis un livre, tourne les pages, et écoute.",
    'contes/bibliotheque-5': "Pousse la porte. Une histoire a déjà ton nom sur le bout de la langue.",
    'livres-accueil': "Et voici ma bibliothèque ! Des héros, des mangas, des fables et des chansons. Tu lis tout seul, ou tu écoutes.",
    'livres-visite': "Ici, c'est ma bibliothèque. Touche-la, et choisis un livre !",
    'livres-bienvenue': "Bienvenue dans la bibliothèque ! Fais glisser les étagères, et touche le livre qui te fait envie.",
    'livres-geste-tourner': "Pour tourner la page, glisse ton doigt vers la gauche. Comme avec un vrai livre !",
    'livres-geste-ecouter': "Touche le haut-parleur, et la page te raconte son histoire.",
    'livres-geste-retour': "Tu veux revoir la page d'avant ? Glisse ton doigt vers la droite.",
    'livres-geste-coeur': "Un livre te plaît ? Touche le cœur, il restera dans tes favoris.",
    'livres-geste-plus-tard': "Pas le temps ? Touche le marque-page, et garde ce livre pour ce soir.",
    'livres-fin': "C'est la fin ! Tu as tout lu ? Alors, touche le bouton doré !",
    'livres-bravo': "Bravo ! Tu as lu ce livre jusqu'au bout. Regarde, sa couverture devient dorée !",
    'livres-suite': "L'aventure continue : une leçon, un dessin animé ou une recette t'attendent.",
    'film-livres-1': "Bonjour ! C'est Riko. Aujourd'hui, je t'ouvre une porte secrète.",
    'film-livres-2': "Derrière, il y a ma bibliothèque. Des étagères de bois, et des livres partout, partout !",
    'film-livres-3': "Des super-héros en cape, des mangas qui bougent, des enquêtes, et un château plein de princesses courageuses.",
    'film-livres-4': "Il y a aussi les fables de La Fontaine, et des chansons dont les mots s'allument en musique.",
    'film-livres-5': "Tu as faim ? Les livres de cuisine de Miamonde se lisent, puis ils se mangent. Enfin, les recettes !",
    'film-livres-6': "Pour lire, c'est facile. Glisse ton doigt, et la page tourne. Touche le haut-parleur, et je lis avec toi.",
    'film-livres-7': "Un livre fini, c'est une couverture dorée, et une aventure de plus dans ta tête.",
    'film-livres-8': "Alors, quel livre va te choisir ? À tout de suite, dans la bibliothèque de Riko !",
}
RAYONS = {
    'super-heros': "Les super-héros. Ils ont une cape, un pouvoir, et parfois très peur. C'est comme ça qu'on devient courageux.",
    'manga': "Les mangas. Ça court, ça saute, ça crie ! Des images en noir et blanc, et des héros pleins d'énergie.",
    'bd': "Les BD d'aventure. Des cases, des bulles, et une surprise à chaque coin de page.",
    'vegefruites': "Les Végé-fruités. Brocoli, Tomate et leurs amis ont mille idées, et aucune n'est raisonnable.",
    'enquetes': "Enquêtes et mystères. Prends ta loupe. Quelqu'un a laissé des traces de confiture.",
    'contes': "Contes et merveilles. Il était une fois… et après, tout peut arriver.",
    'nature': "Animaux et nature. Approche sans bruit. La forêt te regarde aussi.",
    'sciences': "Sciences et espace. Pourquoi ? Comment ? Et si on essayait ?",
    'histoire': "Voyages dans le temps. Attention à la marche : on descend chez les chevaliers.",
    'monde': "Le tour du monde. Pas besoin de valise. Une carte et une page suffisent.",
    'cultures': "Fêtes et cultures. Chacun fait la fête à sa façon, et on est toujours invité.",
    'miamonde': "Les cuisines de Miamonde. Une histoire à lire, une recette à faire, une assiette à finir.",
    'menus': "Les menus des petits chefs. Mets ton tablier, on passe en cuisine !",
    'metiers': "Les métiers. Boulangère, pompier, astronaute… Et toi, tu feras quoi ?",
    'maths': "Nombres et logique. Les chiffres aussi racontent des histoires. Il suffit de les compter.",
    'langues': "Mots et langues. Les mots se cachent, se déguisent, et font des farces.",
    'arts': "Musique et arts. Une tache de bleu, une note de violon, et tout change.",
    'emotions': "Moi et les autres. Rire, pleurer, bouder… Ici, on en parle doucement.",
    'jeux': "Jeux et énigmes. Un crayon, une bonne idée, et la porte s'ouvre.",
    'princesses': "Le château des princesses. Elles ont des couronnes, des bottes, et beaucoup de choses à faire.",
    'carnets': "Cultures du monde. Un carnet, et des voisins de toute la planète.",
    'langues-monde': "Langues du monde. Dis bonjour en chinois, en arabe ou en portugais !",
    'religions': "Religions et sagesses. Des lumières, des fêtes, et le respect de chacun.",
    'ia': "L'I.A. et les robots. On regarde dedans, pour comprendre comment ça marche.",
    'saga': "La saga des cinq éléments. Des cartes, des combats, cinq saisons, et un dernier grand défi.",
    'chansons': "Chansons et karaoké. Les mots s'allument, et tout le monde chante !",
    'fables': "Les fables de La Fontaine. Des animaux qui parlent, et qui nous ressemblent un peu.",
    'coloriages': "Les coloriages. Riko a perdu ses couleurs. Tu lui prêtes les tiennes ?",
}

# Apprendre à lire : les sons (une phrase chacun), les mots dits syllabe par syllabe puis d'un trait, et les consignes des jeux.
SONS = {
    'a': ('a', 'ananas', 'papa'), 'i': ('i', 'kiwi', 'lit'), 'o': ('o', 'abricot', 'moto'), 'u': ('u', 'laitue', 'lune'), 'e': ('e', 'melon', 'cheval'), 'é': ('é', 'épinard', 'école'), 'è': ('è', 'crème', 'forêt'),
    'ou': ('ou', 'citrouille', 'loup'), 'on': ('on', 'citron', 'lion'), 'an': ('an', 'mangue', 'enfant'), 'in': ('in', 'raisin', 'lapin'), 'oi': ('oi', 'poire', 'roi'), 'eu': ('eu', 'bleu', 'feu'), 'ch': ('ch', 'champignon', 'chat'), 'gn': ('gn', 'châtaigne', 'montagne'), 'eil': ('eil', 'oseille', 'soleil'),
    'm': ('mmm', 'melon', 'maman'), 'l': ('lll', 'lapin', 'livre'), 'r': ('rrr', 'radis', 'Riko'), 's': ('sss', 'salade', 'souris'), 'f': ('fff', 'fraise', 'forêt'), 'v': ('vvv', 'avocat', 'vélo'), 'n': ('nnn', 'navet', 'nuage'), 'j': ('jjj', 'orange', 'jardin'), 'z': ('zzz', 'raisin', 'zèbre'),
}
MOTS = ('a-na-nas ba-na-ne to-ma-te na-vet me-lon ki-wi ra-dis ca-nard ca-rot-te o-li-ve a-vo-cat ci-tron sa-la-de ce-ri-se pa-pa-ye bro-co-li a-bri-cot poi-re poi-reau poi-vron pru-ne fi-gue rai-sin fram-boi-se '
        'cho-co-lat cham-pi-gnon ci-trouille con-com-bre man-gue o-ran-ge noi-set-te sau-mon sar-di-ne cre-vet-te pou-let fro-ma-ge').split()
LECTURE = {
    'lire-bienvenue': "Bienvenue à l'atelier des mots ! Ici, tu apprends à lire avec tes livres.",
    'lire-train': "Le train des syllabes ! Accroche les wagons dans le bon ordre.",
    'lire-train-fin': "En voiture ! Le mot est complet.",
    'lire-chasse': "La chasse au son ! Touche tous les mots où tu entends ce son.",
    'lire-manque': "Un mot s'est envolé ! Lequel faut-il remettre dans la phrase ?",
    'lire-ordre': "La bulle a éternué, et tous les mots sont mélangés. Remets la phrase dans l'ordre !",
    'lire-oreille': "Ouvre bien tes oreilles. Quel mot est-ce que tu entends ?",
    'lire-image': "Lis le mot, puis touche la bonne image.",
    'lire-eclair': "Le mot éclair ! Regarde vite… Pouf ! Quel mot as-tu vu ?",
    'lire-page': "Lis la phrase. Dans quelle page du livre se trouve-t-elle ?",
    'lire-qui': "Qui a dit ça ? Lis la bulle, et retrouve le personnage.",
    'lire-touche': "Touche un mot, et je te montre ses syllabes.",
    'lire-seul': "À toi ! Lis la page tout haut, pour ton doudou ou pour ta famille.",
    'lire-presque': "Presque ! Regarde bien les lettres, et essaie encore.",
    'lire-oui': "Oui ! Tu sais lire ce mot !",
    'lire-jardin': "Une fleur de plus dans ton jardin des mots !",
    'lire-niveau': "Tu changes de ceinture ! Tu lis de mieux en mieux.",
    'lire-pro': "Tu as tout réussi. Tu es un vrai lecteur, une vraie lectrice !",
}


def lots():
    L = json.loads((ICI / 'livres.json').read_text())
    m = list(APPLI.items()) + [(f'rayon-{k}', t) for k, t in RAYONS.items()]
    for c in dict.fromkeys(l['cat'] for l in L):  # deux livres à découvrir par rayon : un pour les petits, un pour les plus grands
        v = [l for l in L if l['cat'] == c]
        v = [l for l in v if not re.match(r"((S')?\w+(er|ir|re|oir)|Se \w+er|Je compte)[ ,]", l['resume']) and len(l['resume']) < 130] or v
        for a in (0, .6)[:len(v)]:
            l = v[int(len(v) * a)]
            m.append((f"livre-{l['id']}", re.sub(r'\s+', ' ', f"{l['titre'].rstrip('.')}{'' if l['titre'][-1] in '!?.…' else '.'} {l['resume']}")))
    for i, (c, r) in enumerate(C.FABLES[:19], 1):
        n = f'fable-{i:02}'
        m += [(f'{n}-0', f"{c['titre']}. {c['accroche']}"), *[(f'{n}-{k}', t) for k, t in enumerate(r, 1)], (f'{n}-5', f"La morale. {c['morale']}")]
    m += LECTURE.items()
    m += [(f'son-{k}', f"Le son {s}. Comme dans {x}, ou dans {y}.") for k, (s, x, y) in SONS.items()]
    m += [(f"mot-{w.replace('-', '')}", f"{w.replace('-', '… ').capitalize()}. {w.replace('-', '').capitalize()} !") for w in MOTS]
    r, q = [], []
    for nom, t in m:
        if sum(len(x[1]) for x in q) + len(t) > 2300 and len(r) or sum(len(x[1]) for x in q) + len(t) > 1900 and not r:
            r.append(q)
            q = []
        q.append((nom, t.replace('’', "'").replace('\xa0', ' ').replace('\u202f', ' ')))
    return r + [q]


# La deuxième série : l'atelier de lecture en grand, les poèmes restés sans voix, les nouveaux rayons, et quelques histoires lues en entier.
RAYONS2 = {
    'dico': "Les dictionnaires. Un mot, un dessin, et on comprend tout. Ouvre au hasard, tu verras !",
    'dico-langues': "Les dictionnaires de langues. Un mot en français, le même ailleurs, et comment on le dit.",
    'aliments': "L'histoire des aliments. La carotte a voyagé avant d'arriver dans ta soupe. Écoute-la raconter !",
    'mega': "Les méga livres de Riko. Un tome par classe, et des codes secrets cachés dans les pages. Chut !",
    'france': "La France. Des régions, des grandes villes, et un train qui part tout de suite.",
    'elections': "Les élections. Une urne, une enveloppe, et chaque voix compte pareil.",
    'facile': "C'est facile ! L'électricité, l'ordinateur, la musique… Riko explique tout, même ce qui avait l'air compliqué.",
}
LECTURE2 = {
    'lire-syllabe': "Deux lettres se donnent la main. Quel son font-elles ensemble ?",
    'lire-machine': "La machine à syllabes ! Tourne les roues, et lis ce qui sort.",
    'lire-outils': "Les petits mots malins ! On les voit partout. Apprends-les par cœur, comme des copains.",
    'lire-histoire': "Tu connais assez de mots. Et si tu lisais une vraie page ?",
    'lire-tape': "Tape dans tes mains, une fois par syllabe. Combien en as-tu compté ?",
    'lire-rime': "Quels sont les deux mots qui riment ?",
    'lire-mot-du-jour': "Voici ton mot du jour. Essaie de le dire trois fois avant ce soir !",
    'lire-pause': "Tes yeux ont bien travaillé. On fait une petite pause ?",
    'lire-ecoute': "Écoute d'abord. Ensuite, c'est toi qui lis.",
    'codes-bienvenue': "Tu as trouvé un code secret dans un livre ? Écris-le ici !",
    'codes-oui': "Code accepté ! Un cadeau t'attend dans le grand monde.",
    'codes-non': "Hum… Ce code ne marche pas. Retourne voir dans le livre, et cherche encore !",
    'codes-deja': "Celui-là, tu l'as déjà trouvé. Quel détective !",
}
SYLLABES = {c: 'a e i o u é ou'.split() for c in 'm l r s f v n j t p b d'.split()} | {c: 'a o u ou'.split() for c in 'cg'} | {'ch': 'a i o u ou'.split()}
OUTILS = """le: Le chat dort. | la: La lune brille. | les: Les amis arrivent. | un: Un lapin saute. | une: Une fleur pousse. | des: Des oiseaux chantent. | et: Toi et moi. | est: Il est content. | il: Il rit. | elle: Elle court.
je: Je lis. | tu: Tu joues. | nous: Nous chantons. | vous: Vous dansez. | ils: Ils mangent. | dans: Dans la forêt. | sur: Sur la table. | sous: Sous le lit. | avec: Avec Riko. | pour: Pour maman.
pas: Je ne dors pas. | plus: Encore plus haut. | mais: Petit, mais fort. | ou: Fromage ou dessert ? | où: Où es-tu ? | qui: Qui est là ? | que: Que fais-tu ? | quand: Quand il pleut. | comme: Comme un roi. | aussi: Moi aussi !
mon: Mon livre. | ma: Ma maison. | mes: Mes chaussures. | ton: Ton cahier. | son: Son chapeau. | ce: Ce matin. | cette: Cette histoire. | très: Très grand. | bien: Bien joué ! | tout: Tout doux.
petit: Un petit pas. | grand: Un grand saut. | chez: Chez moi. | puis: Puis il part. | alors: Alors, on y va ? | toujours: Toujours ensemble. | jamais: Jamais sans toi. | beaucoup: Beaucoup de neige. | parce que: Parce que je t'aime. | aujourd'hui: Aujourd'hui, je lis tout seul."""
MOTS2 = ('riz lait sel pain miel ail noix crabe cas-sis ca-ca-o cour-ge cour-get-te dat-te din-de en-di-ve é-pi-nard frai-se gre-na-de ha-ri-cot lai-tue ma-nioc men-the mû-re myr-til-le o-ri-gan pa-nais pas-tè-que pê-che per-sil '
         'pi-ment pis-ta-che pom-me po-ti-ron ro-ma-rin seiche a-man-de an-chois as-per-ge ba-si-lic bis-cuit can-nel-le').split()
HISTOIRES = ('super-heros-01 super-heros-19 manga-01 manga-22 bd-01 bd-28 vegefruites-01 vegefruites-31 enquetes-01 enquetes-25 contes-01 contes-17 nature-01 sciences-15 sciences-27 histoire-01 histoire-29 monde-01 cultures-31 miamonde-01 '
             'metiers-01 metiers-31 maths-01 langues-01 arts-03 arts-39 emotions-01 jeux-01 princesses-01 princesses-31 carnets-01 langues-monde-01 religions-01 religions-30 ia-01 saga-01 fables-01 mega-01').split()


def parle(t, noms=()):
    """Le texte d'une page, tel qu'on le dit : sans « Noé : », sans barres de vers, sans parenthèses de solutions."""
    t = re.sub(r'\s+', ' ', t.replace('\u202f', ' ').replace('\xa0', ' ').replace(' / ', '\n').replace('’', "'"))
    t = re.sub(r'\? :', '?', t).replace('Au prochain épisode : ', 'Au prochain épisode, ')
    t = re.sub(r"(^|(?<=[.!?…»] ))[A-ZÉ][\w' -]{1,22} : (?=[A-ZÉÀÊÇ¡«])", ' ', t)
    t = re.sub(r"([!?.…]) ?\.(?=\s|$)", r'\1', t).replace(':?', '?')
    return re.sub(r' {2,}', ' ', t).strip()


def dit(t):
    return parle(re.sub(r"\s*\(C.est (vrai|faux)[\s\u202f\xa0]*!\)|(Les images dans l.ordre|L.ordre des images|Réponses)[\s\u202f\xa0]*:.*", '', t, flags=re.S))


COMMUNES = json.loads((V / 'communes.json').read_text()) if (V / 'communes.json').exists() else []


def lots2():
    import pages, voyages
    L = {l['id']: l for l in json.loads((ICI / 'livres.json').read_text())}
    m = [(f'rayon-{k}', t) for k, t in RAYONS2.items()] + list(LECTURE2.items())
    m += [(f"syl-{re.sub('é', 'ee', c + v)}", f"{c.upper()}, {v}. {c + v}.") for c, vs in SYLLABES.items() for v in vs]
    m += [(f"outil-{re.sub(r'[^a-z]', '', x.split(':')[0].replace('ù', 'uu').replace('è', 'e'))}", f"{x.split(': ')[0].capitalize()}. {x.split(': ')[1]}") for l in OUTILS.splitlines() for x in l.split(' | ')]
    nu = lambda w: w.translate(str.maketrans('éèêû', 'eeeu', '-'))
    m += [(f'mot-{nu(w)}', (f"{w.replace('-', '… ').capitalize()}. " if '-' in w else '') + f"{w.replace('-', '').capitalize()} !") for w in MOTS2]
    for c, st in voyages.POEMES:
        if c['cle'] in 'avril papillon-lamartine albatros boheme ulysse'.split():
            q = [('0', f"{c['titre']}. {c['auteur']}."), *[(str(k), '\n'.join(x)) for k, x in enumerate(voyages.morceaux(st), 1)], ('a', c['astuce'].replace('*', ''))]
            m += [(f"poesie-{c['cle']}-{k}", t) for k, t in q if not (V / f"poesie-{c['cle']}-{k}.mp3").exists()]
    r, vus = [], set()
    for i, t in enumerate(COMMUNES):  # des consignes qui reviennent dans beaucoup de livres : une seule voix pour toutes
        vus.add(t)
        r.append((f'page-commune-{i}', t))
    for i in HISTOIRES:
        for k, p in enumerate(pages.fabrique(L[i])):
            t = dit(p['texte'])
            if p['voix'] or not t or t.startswith('Les solutions') or t in vus:
                continue
            vus.add(t)
            r.append((f'page-{i}-{k}', t))
    lots_, q = [], []
    for nom, t in m + r:
        if q and sum(len(x[1]) + 4 for x in q) + len(t) > 2300:
            lots_.append(q)
            q = []
        q.append((nom, t.replace('’', "'")))
    return lots_ + [q]


def couper(n, f):
    q = json.loads((V / 'lots.json').read_text())[n]
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.32', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = list(zip(map(float, re.findall(r'silence_start: ([\d.]+)', e)), map(float, re.findall(r'silence_end: ([\d.]+)', e))))
    s = [(a, b) for a, b in s if a > .3 and b < d - .3]
    p = [len(t) + 12 for _, t in q]
    k, total = len(q), sum(p)
    parle = lambda a, b: b - a
    # le meilleur découpage : des silences longs, et des durées proches de la longueur des textes
    INF = 1e9
    nb = len(s)
    deb = [0] + [b for _, b in s]
    fin = [a for a, _ in s] + [d]
    cout = [[INF] * (nb + 1) for _ in range(k)]
    pred = [[-1] * (nb + 1) for _ in range(k)]
    vit = sum(b - a for a, b in zip(deb, fin)) / total
    seg = lambda i, j, m: (abs((fin[j] - deb[i]) - p[m] * d / total) / (p[m] * vit)) ** 2 * 6
    for j in range(nb + 1):
        cout[0][j] = seg(0, j, 0)
    for m in range(1, k):
        for j in range(m, nb + 1):
            for i in range(m, j + 1):
                x = cout[m - 1][i - 1] + seg(i, j, m) - min(2.5, s[i - 1][1] - s[i - 1][0]) * 2.2
                if x < cout[m][j]:
                    cout[m][j], pred[m][j] = x, i
    j, morceaux = nb, []
    for m in range(k - 1, -1, -1):
        i = pred[m][j] if m else 0
        morceaux.append((deb[i], fin[j], s[i - 1][1] - s[i - 1][0] if i else 9))
        j = i - 1
    for (nom, t), (a, b, sil) in zip(q, reversed(morceaux)):
        o = V / f'{nom}.mp3'
        o.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a - .06):.3f}', '-to', f'{min(d, b + .16):.3f}', '-i', f, '-af', 'loudnorm=I=-17:TP=-1.5,afade=t=in:d=0.02', '-ac', '1', '-ar', '44100', '-b:a', '64k', str(o)], check=True)
        v = len(t) / (b - a)
        print(f"{'⚠ ' if not 9 < v < 22 or sil < .55 else '  '}{nom:28}{b - a:6.1f} s {v:5.1f} car/s  silence avant {sil:.2f}")


def chercher(debut):
    """L'enregistrement dont le texte commence ainsi : son lien, dans l'historique de la session. Une réponse peut porter
    plusieurs enregistrements : on suit le numéro de celui dont le texte est le bon."""
    def blocs(x):
        if isinstance(x, dict):
            yield x
            x = list(x.values())
        if isinstance(x, list):
            for y in x:
                yield from blocs(y)
        elif isinstance(x, str) and x.startswith('{') and 'generation_links' in x:
            try:
                yield from blocs(json.loads(x))
            except ValueError:
                pass
    d = debut[:60]
    for f in sorted((Path.home() / '.claude/projects').rglob('*.jsonl'), key=lambda f: -f.stat().st_mtime)[:2]:
        for l in reversed(f.read_text(errors='ignore').splitlines()):
            if 'fallback_download_url' not in l:
                continue
            tout = list(blocs(json.loads(l)))
            n = next((x['id'] for x in tout if x.get('id') and str(x.get('prompt', '')).startswith(d)), None)
            u = next((x['fallback_download_url'] for x in tout if x.get('generation_id') == n and x.get('fallback_download_url')), None) if n else None
            if u:
                return u


if __name__ == '__main__':
    if sys.argv[1] == 'prendre':
        for n in map(int, sys.argv[2:]):
            q = json.loads((V / 'lots.json').read_text())[n]
            u = chercher(q[0][1])
            if not u:
                print('lot', n, 'introuvable')
                continue
            f = Path('/tmp') / f'lot-{n}.mp3'
            subprocess.run(['curl', '-sfL', '-o', str(f), u], check=True)
            print('lot', n)
            couper(n, str(f))
        sys.exit()
    if sys.argv[1] == 'suite':  # ajoute la deuxième série à la suite des lots déjà enregistrés (une seule fois)
        r = json.loads((V / 'lots.json').read_text())
        assert not any(k.startswith('syl-') for q in r for k, _ in q), 'déjà ajoutée'
        (V / 'lots.json').write_text(json.dumps(r + lots2(), ensure_ascii=False, indent=0))
        sys.exit()
    if sys.argv[1] == 'textes':
        V.mkdir(exist_ok=True)
        r = lots()
        (V / 'lots.json').write_text(json.dumps(r, ensure_ascii=False, indent=0))
        for i, q in enumerate(r):
            print(f'\n=== {i} : {len(q)} morceaux, {sum(len(t) for _, t in q)} caractères\n' + '\n\n[long pause]\n\n'.join(t for _, t in q))
    else:
        couper(int(sys.argv[2]), sys.argv[3])
