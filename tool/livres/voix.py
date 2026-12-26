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
    """L'enregistrement dont le texte commence ainsi : son lien, dans l'historique de la session."""
    d = json.dumps(debut, ensure_ascii=False)[1:60].split('\\')[0].rstrip('"')
    for f in sorted((Path.home() / '.claude/projects').rglob('*.jsonl'), key=lambda f: -f.stat().st_mtime)[:2]:
        for l in reversed(f.read_text(errors='ignore').splitlines()):
            if 'fallback_download_url' in l and d in l:
                u = re.findall(r'fallback_download_url[\\"]+:[\\"]+(https://storage[^"\\]+)', l)
                if u:
                    return u[0].replace('\\u0026', '&')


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
    if sys.argv[1] == 'textes':
        V.mkdir(exist_ok=True)
        r = lots()
        (V / 'lots.json').write_text(json.dumps(r, ensure_ascii=False, indent=0))
        for i, q in enumerate(r):
            print(f'\n=== {i} : {len(q)} morceaux, {sum(len(t) for _, t in q)} caractères\n' + '\n\n[long pause]\n\n'.join(t for _, t in q))
    else:
        couper(int(sys.argv[2]), sys.argv[3])
