"""Les rayons du savoir : dictionnaires, langues, aliments, grands livres de l'école, France, élections, « C'est facile ! »."""
import math, random
from collections import defaultdict
from pages import *
import jeux as J

AN = {a['num']: a for a in LECONS.values()}
CLASSES = [(6, 'CP', '6'), (7, 'CE1', '7'), (8, 'CE2', '8'), (9, 'CM1', '9'), (10, 'CM2', '10'), (11, 'sixième', '11+')]
_ia = lire(D / 'ia-enfants.json')
MAT = {m['id']: m for m in _ia['matieres']}
CHAP = {c['n']: c for c in _ia['chapitres']}
LEXIQUE = _ia['lexique']
_al = lire(D / 'aliments.json')
ALIM = {a['id']: a for a in _al['aliments']}
NUTRI = _al['nutriments']
FICHES_ALIM = lire(STOCK / 'resources/cocuisinage/fiches-ingredients.json')['fiches']
CARTES_ANIM = lire(D / 'cartes.json')
CARTE = lire(ICI / 'carte-france.json')
nu = lambda t: re.sub(r'<[^>]+>', '', t or '').replace("'", '’')
T_ = lambda t: e_(esp(nu(t)))
im_al = lambda i: APPLI / f'assets/cantine/a/{i}.webp'
annee = lambda n: int(re.search(r'\d+', LECONS[n]['age'])[0])
mat_ = lambda n: CHAP[int(LECONS[n]['chap'])]['matiere']


_image = image_lecon


ROUTES = dict(zip(range(751, 766), 'ab4 a13a b1 b22a c1a ab4 ab1 ab25 b14 c1a c207 b21b a18 ce7 b22a'.split()))
ROUTE = ['c20a']


def image_lecon(n):
    p = _image(n)
    if p:
        return p
    s = next((s['image'] for s in scenes(n) if s['image']), None)
    return s or APPLI / f'assets/jeux/images/panneau-{ROUTE[n % len(ROUTE)] if n not in ROUTES else ROUTES[n]}.webp'


def clips(*ids):
    return [v for v in (voix(i) for i in ids) if v]


DECORS = dict(x.split('=') for x in '''volcan=montagne plage=mer ile=mer village=village-champignons rue=ville place=ville gare=ville route=ville mairie=musee parlement=musee cathedrale=moyen-age
chateau=moyen-age theatre=scene-fete empire=ville neige=foret-hiver nuit=foret-nuit prairie=jardin-fleurs ferme=potager champ=potager jardin=potager foret-ete=foret-printemps atelier=forge rome=ville-antique
classe=ecole-foret cour=ecole-foret maison=terrier noel=foret-hiver fete=scene-fete tempete=ciel carte=bibliotheque'''.split())
VRAIS = {'cuisine': APPLI / 'assets/cantine/decor-cuisine.webp', 'versailles': APPLI / 'assets/jeux/images/decor-versailles.webp', 'cathedrale': APPLI / 'assets/jeux/images/decor-village-medieval.webp', 'revolution': APPLI / 'assets/jeux/images/decor-etats-generaux.webp', 'empire': APPLI / 'assets/jeux/images/decor-industriel.webp'}
GENS = {'abeille': 'bourdon', 'chouette': 'harfang', 'hibou': 'hulot', 'goutte': 'bulle', 'canard': 'colvert', 'scribe': 'livre'}


def lieu(d):
    if d in VRAIS and VRAIS[d].exists():
        return VRAIS[d]
    p = Path(decor(f'decor-{d}.jpg'))
    return p if p.name == f'decor-{d}.jpg' else decor(f'decor-{DECORS.get(d, d)}.jpg')


def vue(i, texte='', k=0, haut=None, alims=()):
    """decor:lieu:gens, L<leçon>[:scène], monde:<pays>, aliments."""
    st = f' style="height:{haut}px;flex:none"' if haut else ''
    plein = lambda p: f'<div class="ill"{st}><img class="plein" src="{u(p)}"></div>'
    if i == 'aliments':
        return f'<div class="ill panier"{st}>' + ''.join(img(im_al(a)) for a in alims) + '</div>'
    if m := re.match(r'L(\d+)(?::(\d+))?$', i):
        return plein(scenes(int(m[1]))[int(m[2]) - 1]['image'] if m[2] and scenes(int(m[1]))[int(m[2]) - 1]['image'] else image_lecon(int(m[1])))
    if i.startswith('monde:'):
        return plein(APPLI / f'assets/monde/capitale-{i[6:]}.webp')
    _, d, p = i.split(':')
    return f'<div class="ill"{st}><img class="fond" src="{u(lieu(d))}"><div class="act">' + ''.join(img(perso(GENS.get(x, x), texte, k + z)) for z, x in enumerate(p.split(','))) + '</div></div>'


def page(titre, texte, haut, v=(), classe='', plus=''):
    t = f'<div class="t">{T_(titre)}</div>' if titre else ''
    return P(classe, haut + f'<div class="txt ajuste">{t}<p>{T_(texte)}</p>{plus}</div>', v, (nu(titre) + '. ' if titre else '') + nu(texte))


def quiz(titre, cons, qs):
    """Des devinettes, et les réponses à l'envers en bas de page."""
    h = f'<div class="f"><h2>{T_(titre)}</h2><p class="cons">{T_(cons)}</p><div class="qz">' + ''.join(f'<p><b>{k + 1}</b>{T_(q)}</p>' for k, (q, _) in enumerate(qs)) + '</div><p class="rep">Réponses : ' + ' · '.join(f'{k + 1}. {T_(r)}' for k, (_, r) in enumerate(qs)) + '</p></div>'
    return P('', h, (), titre + '. ' + ' '.join(q for q, _ in qs))


def paquets(l, n):
    """Des pages de n au plus, remplies aussi également que possible."""
    k = max(1, -(-len(l) // n))
    q, m = divmod(len(l), k)
    r, i = [], 0
    for j in range(k):
        r.append(l[i:i + q + (j < m)])
        i += q + (j < m)
    return r


def blocs(nom):
    r = []
    for l in (TEXTES / f'{nom}.txt').read_text().splitlines():
        if not l.strip() or l[0] == '#':
            continue
        if l.startswith('= '):
            r.append((l[2:].split(' | '), []))
        else:
            r[-1][1].append(l.split(' | '))
    return r


def ouvre(l, texte, d='ecole-foret', gens=('riko',), v=()):
    return page('', texte, vue(f'decor:{d}:{",".join(gens)}', '!'), v, 'grand' if RANG[l['age']] <= 2 else 'recit')


# ---------- le dictionnaire ----------
sans_article = lambda t: re.sub(r"^(Les |Le |La |L['’]|Un |Une )", '', t)
maj = lambda t: t[:1].upper() + t[1:]
plat = lambda t: unicodedata.normalize('NFD', t.replace('œ', 'oe').replace('Œ', 'Oe')).encode('ascii', 'ignore').decode().lower()
point = lambda t: t.rstrip(' .') + '.'
ALCOOL = re.compile(r'\bvins?\b|bière|alcool|cognac|rhum|liqueur|champagne|apéritif|porto\b|whisky|kirsch|vodka|digestif|cidre|\bmarc\b|ivre|distill', re.I)


def propre(t, n=9):
    """Les phrases d'une fiche, sans alcool."""
    return ' '.join([x for x in coupe(nu(t), 1) if not ALCOOL.search(x)][:n])


@lru_cache(None)
def index_fiches():
    r = {}
    for s, f in FICHES_ALIM.items():
        r.setdefault(plat(s.replace('-', ' ')), s)
    for s, f in FICHES_ALIM.items():
        for y in f.get('synonymes') or []:
            r.setdefault(plat(y), s)
    return r


def fiche(i):
    x = index_fiches()
    for c in (ALIM[i]['nom'], i.replace('-', ' ')):
        if plat(c) in x:
            return FICHES_ALIM[x[plat(c)]]


@lru_cache(None)
def mots():
    """Tous les mots du dictionnaire : (mot, famille, définition, image, voix)."""
    r = []
    for a in ALIM.values():
        f = fiche(a['id'])
        if f and im_al(a['id']).exists():
            d = propre(f['description'], 1)
            if 20 < len(d) < 190:
                r.append((a['nom'], 'aliment', d, im_al(a['id']), f'aliment-{a["id"]}'))
    for n in NUTRI:
        r.append((n['nom'], 'nutriment', point(n['force'].replace(' ;', ' :')) + f' On en trouve ici : {n["ou"].lower()}.', None, f'nutriment-{n["id"]}'))
    for c in DEVOIRS:
        p = APPLI / f'assets/cartes/devoirs/{c["id"]}.webp'
        if c['type'] == 'jeu' or not p.exists() or re.search('Artefact|Kart|Chaussures$|Marque', c['rayon']):
            continue
        if c['type'] == 'objet':
            clef = set(re.findall(r'\w{5,}', plat(c['sert']))) & set(re.findall(r'\w{5,}', plat(c['savais'])))
            d = f'Pour {c["sert"][0].lower() + c["sert"][1:].rstrip(".")}. ' if re.match(r"(s[’'])?\w+(er|ir|re|oir)\b", c['sert']) and not clef else ''
            d += point(c['savais'])
        else:
            d = point(c['savais']) + ' ' + point(c['sert'])
        r.append((sans_article(c['nom']), {'objet': 'objet', 'arbre': 'arbre', 'fleur': 'fleur'}[c['type']], d, p, c['id']))
    vus = set()
    for n, c in CARTES_ANIM.items():
        if n.isdigit() and c.get('fiche') in CARTES_ANIM['fiches'] and c['fiche'] not in vus and carte(int(n), 'carte'):
            vus.add(c['fiche'])
            f = CARTES_ANIM['fiches'][c['fiche']]
            r.append((c['animal'], 'animal', f'{point(f[4])} Où ? {point(f[0])}', carte(int(n), 'carte'), None))
    for x in LEXIQUE:
        r.append((x['mot'], 'mot savant', point(x['definition']), None, None))
    vu, s = set(), []
    for m in r:
        k = plat(m[0])
        if k not in vu and not re.search('marque|logo', m[2], re.I):
            vu.add(k)
            s.append((maj(m[0]), m[1], nu(m[2]), m[3], voix(m[4]) if m[4] else None))
    return sorted(s, key=lambda m: plat(m[0]))


COUL_F = {'aliment': '#3E8E2F', 'nutriment': '#C8511B', 'objet': '#1F6FD0', 'arbre': '#2C7A4B', 'fleur': '#B8336A', 'animal': '#A0660A', 'mot savant': '#6B4FB0', 'panneau': '#D7263D'}


def rang_mot(m):
    a, f, d, i, _ = m
    return f'<div class="dm" style="--g:{COUL_F[f]}">' + (f'<figure class="{f}">{img(i)}</figure>' if i else f'<figure class="ini0">{e_(a[0])}</figure>') + f'<div><h3>{T_(a)}</h3><i>{f}</i><p>{T_(d)}</p></div></div>'


def pages_mots(ms, n=5, titre=''):
    r = []
    for g in paquets(ms, n):
        t = titre or f'{g[0][0]} … {g[-1][0]}'
        r.append(P('dico', f'<div class="f"><div class="dt">{T_(t)}</div><div class="dms">' + ''.join(map(rang_mot, g)) + '</div></div>', [m[4] for m in g if m[4]], ' '.join(f'{m[0]}. {m[2]}' for m in g)))
    return r


def dico(l):
    s = l['src']
    M = {m[0]: m for m in mots()}
    if s[0] == 'panneaux':
        ms = panneaux()[s[1]:s[2]]
    else:
        ms = [M[x] for x in s[2]]
    im = next((m[3] for m in ms if m[3] and m[1] != 'panneau'), None)
    if s[0] == 'lettre':
        cv = couverture(l, image=im, contient=True)
        cv['html'] = cv['html'].replace('<div class="cadre contient">', f'<div class="cadre contient let-c"><b>{s[1]}</b>')
    elif im:
        cv = couverture(l, image=im, contient=ms[0][1] == 'aliment')
    else:
        cv = couverture(l, [ms[0][3], ms[2][3]], fond=decor('decor-ville.jpg')) if ms[0][3] else couverture(l, [perso('chouette' if False else 'harfang', '!'), perso('riko', '!')], fond=decor('decor-bibliotheque.jpg'))
    r = [cv, ouvre(l, 'Dans ce livre, chaque mot a sa petite place : son dessin, sa famille et ce qu’il veut dire. Touche le haut-parleur : plusieurs mots parlent !', 'bibliotheque', ('riko', 'livre'))]
    r += pages_mots(ms, 5, '' if s[0] == 'lettre' else maj(re.sub(r'^(Le dictionnaire (de la |de l’|des |du )|Mon dictionnaire : )', '', l['titre'])))
    rnd = random.Random(l['id'])
    ch = rnd.sample([m for m in ms if len(m[2]) < 170 and plat(m[0]).split()[0][:4] not in plat(m[2])] or ms, min(5, len(ms), len([m for m in ms if len(m[2]) < 170 and plat(m[0]).split()[0][:4] not in plat(m[2])]) or 5))
    r.append(quiz('Qui suis-je ?', 'Lis la définition, et trouve le mot.', [(m[2], m[0]) for m in ch]))
    return r + [fin(l, 'Quel mot vas-tu utiliser aujourd’hui ?', [('Bibliothèque', 'Tous les dictionnaires de Riko')])]


@lru_cache(None)
def panneaux():
    r = []
    for k, t in VOIX_TEXTES.items():
        p = APPLI / f'assets/jeux/images/{k}.webp'
        if k.startswith('panneau-') and p.exists():
            a, _, b = nu(t).partition('. ')
            r.append((a.rstrip('.'), 'panneau', b or a, p, voix(k)))
    return r


THEMES = [('Le dictionnaire des animaux de la ferme et des bois', 'animal', 0, '5'), ('Le dictionnaire des animaux lointains', 'animal', 1, '7'), ('Le dictionnaire des animaux de l’eau', 'animal', 2, '9'),
          ('Le dictionnaire des arbres', 'arbre', 0, '7'), ('Le dictionnaire des arbres lointains', 'arbre', 1, '9'), ('Le dictionnaire des fleurs', 'fleur', 0, '6'), ('Le dictionnaire des fleurs lointaines', 'fleur', 1, '8'),
          ('Le dictionnaire des bonnes choses à manger', 'aliment', 0, '5'), ('Le dictionnaire du marché', 'aliment', 1, '7'), ('Le dictionnaire du petit chef', 'aliment', 2, '8')]
OBJETS = [('Le dictionnaire de la cuisine', 'Cuisine', '6'), ('Le dictionnaire de la musique', 'Musique', '7'), ('Le dictionnaire du savant', 'Sciences', '9'), ('Le dictionnaire de l’école', 'École', '6'), ('Le dictionnaire de l’explorateur', 'Exploration', '8'),
          ('Le dictionnaire du sport', 'Sport', '7'), ('Le dictionnaire de la fête', 'Fêtes', '5'), ('Le dictionnaire du jardinier', 'Jardin', '6'), ('Le dictionnaire du bricoleur', 'Atelier', '8'), ('Le dictionnaire du voyageur', 'Voyage', '7')]


def livres_dico():
    r, ms = [], mots()
    par = defaultdict(list)
    for m in ms:
        par[plat(m[0])[0].upper()].append(m)
    petit = [k for k in sorted(par) if len(par[k]) < 12 or not k.isalpha()]
    ages = ['6', '7', '8', '9', '10']
    for k in sorted(par):
        if k in petit:
            continue
        g = par[k]
        if len(g) > 65:   # les lettres très riches tiennent en 65 mots : ceux qui parlent d'abord
            g = sorted(sorted(g, key=lambda m: (not m[4], random.Random(m[0]).random()))[:65], key=lambda m: plat(m[0]))
        r.append(dict(age=ages[len(r) % 5], genre='dico', src=['lettre', k, [m[0] for m in g]], titre=f'Mon dictionnaire : la lettre {k}', resume=f'{len(g)} mots qui commencent par {k}, avec leur dessin et leur définition.', persos=['Riko'], lecons=[]))
    g = [m for k in petit for m in par[k]]
    r.append(dict(age='8', genre='dico', src=['theme', '', [m[0] for m in g]], titre='Mon dictionnaire : les lettres rares', resume=f'{", ".join(k for k in petit if k.isalpha())} : elles sont peu nombreuses, mais elles comptent.', persos=['Riko'], lecons=[]))
    for t, f, k, a in THEMES:
        g = [m for m in ms if m[1] == f]
        if f == 'animal':
            loin = re.compile(r'Afrique|Amérique|Asie|Austral|Arctique|Antarctique|Inde\b|Chine|Madagascar|savane|tropic|désert|jungle|pôle|Amazon|mexic|Himalaya|Japon', re.I)
            eau = re.compile(r'\bmers?\b|océan|récif|corail|coraux|rivière|\blacs?\b|étang|mare|côte|plage|torrent|\beau', re.I)
            sorte = lambda m: 2 if eau.search(m[2].split(' Où ? ')[-1]) else 1 if loin.search(m[2].split(' Où ? ')[-1]) else 0
            g = [m for m in g if sorte(m) == k]
        elif f == 'aliment':
            g = random.Random(f).sample(g, len(g))[k::3][:50]
        else:
            pres = {plat(maj(sans_article(c['nom']))) for c in DEVOIRS if c.get('pays') in ('fr', 'be', 'ch', 'de', 'it', 'es', 'pt', 'gb', 'ie', 'nl', 'at', 'gr', 'pl', 'se', 'no', 'fi', 'dk')}
            g = [m for m in g if (plat(m[0]) in pres) == (k == 0)]
            g = random.Random(f).sample(g, min(50, len(g)))
        g.sort(key=lambda m: plat(m[0]))
        r.append(dict(age=a, genre='dico', src=['theme', f, [m[0] for m in g]], titre=t, resume=f'{len(g)} mots rangés de A à Z, chacun avec son image.', persos=['Riko'], lecons=[]))
    ray = {plat(maj(sans_article(c['nom']))): c['rayon'] for c in DEVOIRS}
    for t, f, a in OBJETS:
        g = [m for m in ms if m[1] == 'objet' and ray.get(plat(m[0])) == f]
        r.append(dict(age=a, genre='dico', src=['theme', f, [m[0] for m in g]], titre=t, resume=f'{len(g)} mots pour nommer les choses, une par une.', persos=['Riko'], lecons=[]))
    np = len(panneaux())
    for k, (t, a) in enumerate([('Le dictionnaire des panneaux : attention !', '7'), ('Le dictionnaire des panneaux : la règle', '8'), ('Le dictionnaire des panneaux : par ici', '9')]):
        r.append(dict(age=a, genre='dico', src=['panneaux', np * k // 3, np * (k + 1) // 3], titre=t, resume='À pied, à vélo ou en voiture : ce que disent les panneaux de la route, à voix haute.', persos=['Riko'], lecons=[[751, 752, 753][k]] if 753 in LECONS else []))
    g = [m for m in ms if m[1] in ('nutriment', 'mot savant')]
    r.append(dict(age='10', genre='dico', src=['theme', 'savant', [m[0] for m in g]], titre='Le dictionnaire des mots savants', resume='Pixel, calcium, algorithme : des mots difficiles, expliqués simplement.', persos=['Riko'], lecons=[]))
    return r


# ---------- les dictionnaires de langues ----------
LG = {'en': ('anglais', 'l’anglais', 'gb', 1), 'es': ('espagnol', 'l’espagnol', 'es', 2), 'it': ('italien', 'l’italien', 'it', 3), 'de': ('allemand', 'l’allemand', 'de', 4), 'pt': ('portugais', 'le portugais', 'pt', 5), 'ar': ('arabe', 'l’arabe', 'ma', 0), 'zh': ('chinois', 'le chinois', 'cn', 0), 'hi': ('hindi', 'le hindi', 'in', 0)}
ordre_lg = ['en', 'es', 'it', 'de', 'pt']
PASTILLE = {'rouge': '#E03131', 'bleu': '#1C7ED6', 'jaune': '#FFD43B', 'vert': '#2F9E44', 'noir': '#1B1B1B', 'blanc': '#fff', 'orange': '#FD7E14', 'marron': '#7B4B2A'}
IMG_MOT = {'la pomme': 'pomme', 'le pain': 'pain', 'le lait': 'lait', 'l’œuf': 'oeuf', 'la banane': 'banane', 'le fromage': 'gruyere', 'le chocolat': 'chocolat', 'le poisson': 'saumon'}


DESSINS = dict(re.findall(r'(?:^|[ |])([^=|]+?)=([^ |]+)', 'bonjour=👋 au revoir=🙋 merci=🙏 s’il te plaît=🤲 oui=✅ non=❌ bonne nuit=🌙 pardon=🤝|la maman=👩 le papa=👨 la sœur=👧 le frère=👦 la grand-mère=👵 le grand-père=👴 le bébé=👶 l’ami=🫂|le chat=🐱 le chien=🐶 le cheval=🐴 la vache=🐮 l’oiseau=🐦 le poisson=🐟 le lièvre=🐰 la souris=🐭 l’eau=💧|la tête=🙂 les yeux=👀 le nez=👃 la bouche=👄 la main=✋ le pied=🦶 le bras=💪 le cœur=❤️|l’école=🏫 le livre=📖 le stylo=🖊️ le cahier=📓 la table=🍽️ la chaise=🪑 le cartable=🎒 les ciseaux=✂️|le soleil=☀️ la lune=🌙 la pluie=🌧️ la neige=❄️ l’arbre=🌳 la fleur=🌸 la mer=🌊 la montagne=⛰️|manger=😋 boire=🥤 dormir=😴 jouer=🎲 courir=🏃 lire=🤓 chanter=🎤 rire=😂'))


@lru_cache(None)
def dits(lg):
    return {plat(re.sub(r'^(la|el|il|lo|o|a|der|die|das|l)[ ’\']', '', nu(t).split(' · ')[0].strip('!?¡¿. ').lower())): k for k, t in VOIX_TEXTES.items() if k.startswith(lg + '-')}


def clip_mot(lg, m):
    k = plat(re.sub(r"^(la|los|las|el|il|lo|gli|le|os|o|a|der|die|das|l|to)[ ’']", '', m.strip('!?¡¿. ').lower()))
    return dits(lg).get(k)


drap = lambda c: next((APPLI / 'assets/drapeaux').glob(f'{c}.*'))


def vignette(fr, k):
    if fr in PASTILLE:
        return f'<figure style="background:{PASTILLE[fr]};border:4px solid #0002"></figure>'
    if fr in ('un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'):
        return f'<figure class="ini0">{["un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit"].index(fr) + 1}</figure>'
    if fr in IMG_MOT:
        return f'<figure class="aliment">{img(im_al(IMG_MOT[fr]))}</figure>'
    if fr in DESSINS:
        return f'<figure class="emo">{DESSINS[fr]}</figure>'
    a = plat(sans_article(maj(fr)))
    m = next((x for x in mots() if x[3] and (plat(x[0]) == a or plat(x[0]).split()[0] == a and x[1] == 'animal')), None)
    if m:
        return f'<figure class="{m[1]}">{img(m[3])}</figure>'
    return f'<figure class="ini0">{e_(sans_article(maj(fr))[0].upper())}</figure>'


def aide(l, lg, ms):
    """ms : (mot, prononciation, sens, enregistrement)."""
    return {'prof': PROF_LG.get(lg, 'faon'), 'nom': f'La leçon : {LG[lg][1]}', 'mots': [[a, b, c, *([k] if k else [])] for a, b, c, k in ms]}


PROF_LG = {'en': 'myrtille', 'es': 'tomate'}


def dico_langue(l):
    a = RANG[l['age']]
    s = l['src']
    r = []
    TH = blocs('lexique')
    if s[0] == 'langue':
        lg = s[1]
        nom, art, pays, col = LG[lg]
        gens = [perso(PROF_LG.get(lg, 'faon'), '!'), perso('riko', '!')]
        r.append(couverture(l, image=APPLI / f'assets/monde/capitale-{pays}.webp'))
        tout = []
        r.append(page('', f'Riko ouvre le cahier. « Aujourd’hui, on parle {nom}. » À gauche, le mot en français. À droite, le mot en {nom}. Dessous, en petit : comment on le dit.', illustration(decor('decor-ecole-foret.jpg'), gens), (), 'grand' if a <= 2 else 'recit'))
        for t in s[2]:
            (nt, ex), ls = TH[t]
            for k in range(0, 8, 4):
                h, vs, tx = '', [], ''
                for x in ls[k:k + 4]:
                    m, _, d = x[col].partition(' / ')
                    c = clip_mot(lg, m)
                    vs += clips(c) if c else []
                    tout.append((m, d, maj(x[0]), c))
                    tx += f'{maj(x[0])} : {m} ({d}). '
                    h += f'<div class="lg">{vignette(x[0], k)}<div><span>{T_(x[0])}</span><b>{e_(m)}</b><em>{e_(d)}</em></div></div>'
                r.append(P('dico', f'<div class="f"><div class="dt">{T_(nt)}</div><div class="lgs">{h}</div></div>', vs, tx))
        rnd = random.Random(l['id'])
        ch = rnd.sample(tout, 5)
        mel = rnd.sample(ch, 5)
        r.append(P('', f'<div class="f"><h2>Relie les jumeaux</h2><p class="cons">Un mot en {nom}, son sens en français.</p><div class="relie"><div>' + ''.join(f'<p>{e_(x[0])}</p>' for x in ch) + '</div><div>' + ''.join(f'<p>{T_(x[2])}</p>' for x in mel) + '</div></div></div>', (), 'Relie chaque mot à son sens.'))
        r[0]['aide'] = aide(l, lg, tout)
    elif s[0] == 'phrases':
        lg = s[1]
        nom, art, pays, col = LG[lg]
        ls = blocs_phrases()[s[2]][1]
        r.append(couverture(l, image=APPLI / f'assets/monde/capitale-{pays}.webp'))
        r.append(page('', f'Écoute d’abord. Répète ensuite, tout bas, puis tout haut. Personne ne compte les erreurs : c’est comme ça que l’on apprend {art}.', illustration(decor('decor-ecole-foret.jpg'), [perso(PROF_LG.get(lg, 'faon'), 'x' * 95), perso('riko', '!')]), (), 'recit'))
        tout = []
        for c, fr in ls:
            t = VOIX_TEXTES[f'{lg}-{c}']
            d, _, e = t.partition(' · ')
            tout.append((e or d, d if e else '', maj(fr), f'{lg}-{c}'))
        n = -(-len(tout) // -(-len(tout) // 5))
        for k in range(0, len(tout), n):
            g = tout[k:k + n]
            r.append(P('dico', f'<div class="f"><div class="dt">{T_(l["titre"])}</div><div class="phs">' + ''.join(f'<div><b{" class=gros" if len(m) < 6 else ""}{" dir=rtl" if lg == "ar" else ""}>{e_(m)}</b>' + (f'<em>{e_(d)}</em>' if d else '') + f'<span>{T_(f)}</span></div>' for m, d, f, _ in g) + '</div></div>', clips(*[x[3] for x in g]), ' '.join(f'{m} : {f}' for m, _, f, _ in g)))
        r.append(quiz('Qu’est-ce que ça veut dire ?', 'Cache le reste de la page avec ta main.', [(f'{m}' + (f' ({d})' if d else ''), f) for m, d, f, _ in random.Random(l['id']).sample(tout, 5)]))
        r[0]['aide'] = aide(l, lg, tout)
    else:
        (nt, ex), ls = TH[s[1]]
        r.append(couverture(l, [img_ for img_ in (perso('tomate', '!'), perso('riko', '!'), perso('myrtille', '!'))], fond=decor('decor-scene-fete.jpg')))
        r.append(page('', 'Cinq amis disent la même chose, et pourtant ce n’est jamais le même mot. Parfois, ils se ressemblent comme des cousins. Cherche-les !', illustration(decor('decor-ville.jpg'), [perso('tomate', '!'), perso('riko', '!'), perso('myrtille', '!')]), (), 'grand' if a <= 2 else 'recit'))
        tout = []
        for x in ls:
            h, vs, tx = '', [], f'{maj(x[0])}. '
            for g in ordre_lg:
                m, _, d = x[LG[g][3]].partition(' / ')
                c = clip_mot(g, m)
                vs += clips(c) if c else []
                tx += f'En {LG[g][0]} : {m} ({d}). '
                tout.append((m, f'{d} · {LG[g][0]}', maj(x[0]), c))
                h += f'<div class="cq">{img(drap(LG[g][2]))}<div><i>{LG[g][0]}</i><b>{e_(m)}</b></div><em>{e_(d)}</em></div>'
            r.append(P('dico', f'<div class="f"><div class="cq0">{vignette(x[0], 0)}<h2>{T_(maj(x[0]))}</h2></div><div class="cqs">{h}</div></div>', vs, tx))
        r[0]['aide'] = {'prof': 'faon', 'nom': 'Cinq langues à la fois', 'mots': [[a_, b_, c_, *([k_] if k_ else [])] for a_, b_, c_, k_ in tout]}
    return r + [fin(l, 'À qui vas-tu dire un de ces mots ?', [('Bibliothèque', 'Riko et ses amis du monde')])]


def blocs_phrases():
    r = []
    for l in (TEXTES / 'phrases.txt').read_text().splitlines():
        if l.startswith('= '):
            r.append((l[2:].split(' | '), []))
        elif l and l[0] != '#':
            r[-1][1].append(l.split(' = ', 1))
    return r


def livres_langues():
    r = []
    TH = blocs('lexique')
    duos = [('Mes premiers mots', [0, 1], '5'), ('Les couleurs et les animaux', [3, 4], '6'), ('La famille et mon corps', [2, 6], '6'), ('À table et à l’école', [5, 7], '7'), ('Dehors, et en mouvement', [8, 9], '8')]
    capit = {'en': 'London, Dublin et compagnie', 'es': 'de Madrid à Mexico', 'it': 'de Rome à Venise', 'de': 'de Berlin à Vienne', 'pt': 'de Lisbonne à Rio'}
    ls = {'en': [16, 17], 'es': [177, 178], 'it': [684], 'de': [690], 'pt': [678], 'ar': [672], 'zh': [666], 'hi': [696]}
    for g in ordre_lg:
        n, art = LG[g][0], LG[g][1]
        for t, th, a in duos:
            noms = ' et '.join(TH[k][0][0].lower() for k in th)
            r.append(dict(age=a, genre='dico-langue', src=['langue', g, th], titre=f'Dictionnaire français-{n} : {t[0].lower() + t[1:]}', resume=f'Seize mots pour parler {n}, {capit[g]} : {noms}.', persos=['Riko'], lecons=[x for x in ls[g] if x in LECONS][:1], langue=g))
    for k, ((lg, t, d, a), _) in enumerate(blocs_phrases()):
        r.append(dict(age=a, genre='dico-langue', src=['phrases', lg, k], titre=t, resume=d, persos=['Riko'], lecons=[x for x in ls[lg] if x in LECONS][:1], langue=lg))
    for k, ((t, d), _) in enumerate(TH):
        r.append(dict(age=['5', '6', '7', '8', '9'][k // 2], genre='dico-langue', src=['cinq', k], titre=f'Un mot, cinq langues : {t[0].lower() + t[1:]}', resume=f'{maj(d)}, en anglais, en espagnol, en italien, en allemand et en portugais.', persos=['Riko'], lecons=[]))
    return r


# ---------- les aliments ----------
RAY_AL = {'legumes': ('potager', '#3E8E2F'), 'fruits': ('jardin-fleurs', '#D7263D'), 'feculents': ('potager', '#A0660A'), 'poissons': ('mer', '#0B6E99'), 'laitiers': ('montagne', '#C79A2B'), 'herbes': ('jardin-fleurs', '#2C7A4B'), 'noix': ('foret-automne', '#8A5A12'), 'epicerie': ('marche', '#B0483A'), 'crustaces': ('mer', '#C8511B'), 'viandes': ('marche', '#8E3B46'), 'gras': ('marche', '#C79A2B'), 'legumineuses': ('potager', '#6B4FB0'), 'sucres': ('marche', '#B8336A'), 'algues': ('mer', '#0E7C7B')}
MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()


def saison(f):
    s = f.get('saison') or {}
    m = s.get('mois') or []
    if not m or len(m) == 12:
        return 'On en trouve toute l’année.'
    if s.get('commentaire') and len(s['commentaire']) < 130 and not ALCOOL.search(s['commentaire']):
        return nu(s['commentaire'])
    ruptures = [x for x in m if (x - 2) % 12 + 1 not in m]
    d = ruptures[0]
    e = d
    while e % 12 + 1 in m:
        e = e % 12 + 1
    return f'Sa saison va de {MOIS[d - 1]} à {MOIS[e - 1]}.'.replace('de avril', 'd’avril').replace('de août', 'd’août').replace('de octobre', 'd’octobre')


def heros_al(i):
    p = (ALIM[i].get('perso') or '')
    s = plat(p).replace(' ', '-').replace("'", '-')
    q = VF / f'personnages/{s}.webp'
    return q if q.exists() else None


def aliments(l):
    a = RANG[l['age']]
    ids = l['src']
    ray = ALIM[ids[0]]['rayon']
    fond, _ = RAY_AL[ray]
    cv = couverture(l, image=im_al(ids[0]), contient=True)
    cv['html'] = cv['html'].replace('<div class="cadre contient">', '<div class="cadre contient six">').replace(img(im_al(ids[0])), ''.join(img(im_al(x)) for x in ids[:4]), 1)
    r = [cv, page('', f'{l["resume"]} Riko pose son panier sur la table. « Chacun de vous a une histoire, dit-il. Qui commence ? »', illustration(decor(f'decor-{fond}.jpg'), [im_al(x) for x in ids[:2]] + [perso('riko', '!')]), (), 'grand' if a <= 2 else 'recit')]
    qs = []
    for k, i in enumerate(ids):
        f, n = fiche(i), ALIM[i]['nom']
        v = clips(f'aliment-{i}')
        r.append(P('al', f'<div class="al-h">{img(im_al(i))}<h2>{T_(n)}</h2></div><div class="txt ajuste"><p>{T_(propre(f["description"], 2))}</p><p><b>Son histoire.</b> {T_(propre(f["histoire"], 2 if a <= 2 else 4))}</p></div>', v, f'{n}. {propre(f["description"], 2)} {propre(f["histoire"], 2 if a <= 2 else 4)}'))
        if a > 2:
            va = next((x for x in f.get('varietes') or [] if not ALCOOL.search(x['description'])), None)
            c = [('D’où il vient', propre(f.get('origine') or '', 2)), ('Sa saison', saison(f)), ('Bien choisir', propre(f.get('choisir') or '', 1)), ('Des idées en cuisine', point(' · '.join([x for x in f.get('idees') or [] if not ALCOOL.search(x)][:3])))]
            if va:
                c.append(('Dans la famille', f'{va["nom"]} : {va["description"][0].lower() + va["description"][1:]}'))
            c = [(x, y) for x, y in c if y][:5]
            r.append(P('al2', f'<div class="f"><div class="al-t">{img(im_al(i))}<h2>{T_(n)}</h2></div><div class="faits2">' + ''.join(f'<div><b>{T_(x)}</b><p>{T_(y)}</p></div>' for x, y in c) + '</div></div>', (), ' '.join(f'{x} : {y}' for x, y in c)))
        d = propre(f['description'], 1)
        if plat(n).split()[0][:5] not in plat(d):
            qs.append((d, n))
        elif f.get('origine'):
            qs.append((re.sub(re.escape(sans_article(n)), '…', propre(f['origine'], 1), flags=re.I), n))
    r.append(quiz('Qui a parlé ?', 'Retrouve l’aliment grâce à sa phrase.', [(re.sub(r'\b' + re.escape(n.split()[0]) + r's?\b', '…', q, flags=re.I), n) for q, n in qs[:5]]))
    return r + [fin(l, 'Lequel aimerais-tu goûter ?', [('Cantine', 'Le marché, les fiches et les recettes de Riko')])]


def livres_aliments():
    par = defaultdict(list)
    for i in ALIM:
        f = fiche(i)
        if f and im_al(i).exists() and f.get('histoire') and len(propre(f['histoire'])) > 90 and len(propre(f['description'], 2)) > 40 and ALIM[i]['rayon'] != 'algues':
            par[{'gras': 'noix', 'legumineuses': 'feculents', 'crustaces': 'poissons', 'sucres': 'epicerie'}.get(ALIM[i]['rayon'], ALIM[i]['rayon'])].append(i)
    phr = {'legumes': 'Ils poussent dans la terre, dessous ou dessus.', 'fruits': 'Ils sont tombés de l’arbre, ou presque.', 'feculents': 'Ils tiennent au ventre et donnent de l’élan.', 'poissons': 'Ils arrivent du port, encore pleins de vent.', 'laitiers': 'Tout commence par une goutte de lait.', 'herbes': 'Une pincée suffit, et tout le plat change.', 'noix': 'Petits, ronds, et bien cachés.', 'epicerie': 'Ils dorment dans le placard et réveillent les plats.', 'viandes': 'Un métier, un élevage, et beaucoup de soin.'}
    r = []
    for ray, g in par.items():
        n = max(1, round(len(g) / 6))
        g = [g[k::n] for k in range(n)]    # on mélange : jamais six sortes de tomates dans le même livre
        for k, x in enumerate(g):
            x = x[:7]
            noms = [ALIM[i]['nom'] for i in x]
            t = f'{noms[0]}, {noms[1][0].lower() + noms[1][1:]} et {noms[2][0].lower() + noms[2][1:]}'
            r.append(dict(age=AGES[1:][(k + len(ray)) % 7], genre='aliments', src=x, titre=f'{t} : leur grande histoire', resume=f'{phr[ray]} {len(x)} aliments racontent d’où ils viennent.'.replace(' 7 ', ' Sept ').replace(' 6 ', ' Six ').replace(' 5 ', ' Cinq '), persos=[ALIM[i]['perso'] for i in x if heros_al(i)][:3] or ['Riko'], lecons=[389]))
    return r


# ---------- les grands livres de l'école ----------
def grille_lecons(titre, ns, couleur, v=(), sous=''):
    h = ''.join(f'<div>{img(image_lecon(n))}<b>{T_(LECONS[n]["titre"])}</b><p>{T_(premiere(LECONS[n]["apprendre"], 90))}</p></div>' for n in ns)
    return P('tome', f'<div class="f" style="--c:{couleur}"><div class="tt"><h2 class="ajuste">{T_(titre)}</h2>{f"<p>{T_(sous)}</p>" if sous else ""}</div><div class="six6">{h}</div></div>', v, f'{titre}. ' + ' '.join(f'{LECONS[n]["titre"]}. {LECONS[n]["apprendre"]}' for n in ns))


CODES = lire(ICI / 'codes.json')


def initiales(mot):
    """Un code en images : la première lettre de chaque aliment."""
    pris, r = set(), []
    for c in mot:
        x = next(a for a in sorted(ALIM.values(), key=lambda a: len(a['nom'])) if plat(a['nom'])[0].upper() == c and ' ' not in a['nom'] and a['id'] not in pris and im_al(a['id']).exists())
        pris.add(x['id'])
        r.append(x)
    return r


def page_code(c, k):
    """Une page d'énigme : le mot trouvé s'écrit dans l'application."""
    m, g = c['mot'], c['genre']
    if g == 'images':
        x = initiales(m)
        d = '<div class="ci">' + ''.join(f'<div>{img(im_al(a["id"]))}<b><u>?</u>{T_(a["nom"][1:])}</b></div>' for a in x) + '</div>'
        t = 'Chaque aliment a perdu la première lettre de son nom. Retrouve-les, dans l’ordre.'
    elif g == 'nombres':
        d = '<div class="cn">' + ''.join(f'<b>{ord(x) - 64}</b>' for x in m) + '</div><p class="cl">' + ' '.join(f'<span>{chr(65 + i)} = {i + 1}</span>' for i in range(26)) + '</p>'
        t = 'Chaque nombre cache une lettre. A vaut 1, B vaut 2…'
    elif g == 'miroir':
        d = f'<div class="cm">{m}</div>'
        t = 'Ce mot regarde dans le mauvais sens. Un miroir va t’aider.'
    elif g == 'envers':
        d = f'<div class="cn"><b>{"</b><b>".join(m[::-1])}</b></div>'
        t = 'Lis de la droite vers la gauche.'
    else:
        d = '<div class="ac">' + ''.join(f'<p>{T_(x)}</p>' for x in c['vers']) + '</div>'
        t = 'Un poème tout simple ? Pas si simple. Regarde le début de chaque ligne.'
    cases = '<div class="cc0">' + '<i></i>' * len(m) + '</div>'
    return P('secret', f'<div class="f"><h2>Code secret {k}</h2><p class="cons">{T_(t)}</p>{d}{cases}<p class="ou">Écris-le dans l’application : Bibliothèque, puis « Codes secrets ».<br><b>À gagner : {T_(c["gain"])}</b></p></div>', (), f'Code secret {k}. {t}')


ROM = ['I', 'II', 'III', 'IV', 'V', 'VI']


def tome(l):
    k = l['src']
    an, nom, _ = CLASSES[k]
    ns = [n for n in LECONS if annee(n) == an]
    c = CODES['tomes'][k]
    par = defaultdict(list)
    for n in sorted(ns):
        par[mat_(n)].append(n)
    cv = couverture(l, [perso('riko', '!'), perso('souris', '!') if k % 2 else perso('ours', '!')], fond=decor(['decor-ecole-foret.jpg', 'decor-jardin-fleurs.jpg', 'decor-riviere.jpg', 'decor-montagne.jpg', 'decor-ville-antique.jpg', 'decor-espace.jpg'][k]))
    cv['html'] += f'<div class="tomaison">Tome {ROM[k]}</div>'
    r = [cv, page('', f'Voici le grand livre {"de la" if an == 11 else "du"} {nom}. Il contient toute ton année : {len(ns)} leçons, rangées par matière. Coche celles que tu connais. Commence par celles qui te font envie !', illustration(decor('decor-ecole-foret.jpg'), [perso('riko', '!'), perso('harfang', '!')]), (), 'grand' if k == 0 else 'recit')]
    ordre = [m for m in MAT if m in par]
    gros = [m for m in ordre if len(par[m]) >= 4]
    petits = [m for m in ordre if len(par[m]) < 4]
    for m in gros:
        x = par[m]
        for z, y in enumerate(paquets(x, 6)):
            r.append(grille_lecons(MAT[m]['titre'], y, MAT[m]['couleur'], clips(f'salle-{m}') if z == 0 else (), f'{len(x)} leçons' if z == 0 else 'suite'))
    x = [n for m in petits for n in par[m]]
    for y in paquets(x, 6) if x else ():
        r.append(grille_lecons('Et aussi…', y, '#8A5A12', (), ' · '.join(dict.fromkeys(MAT[mat_(n)]['titre'] for n in y))))
    r.append(page_code(c, f'du tome {ROM[k]}'))
    return r + [fin(l, 'Quelle leçon veux-tu ouvrir en premier ?', [('Classe', f'Toutes les leçons {"de sixième" if an == 11 else "du " + nom}')])]


def matiere_livre(l):
    m = MAT[l['src']]
    ns = sorted((n for n in LECONS if mat_(n) == m['id']), key=lambda n: (annee(n), n))
    sc = [image_lecon(n) for n in ns[:1]]
    r = [couverture(l, image=sc[0]), page('', nu(m['presentation']), illustration(decor('decor-ecole-foret.jpg'), [perso('riko', '!'), perso('chat', '!')]), clips(f'salle-{m["id"]}'), 'grand')]
    blocs_ = []
    for a, nom, _ in CLASSES:
        x = [n for n in ns if annee(n) == a]
        for y in paquets(x, 6) if x else ():
            blocs_.append((nom, y, len(x)))
    for nom, x, t in blocs_[:24]:
        r.append(grille_lecons(f'{m["titre"]} · {nom[0].upper() + nom[1:]}', x, m['couleur'], (), f'{t} leçons' if t > 1 else 'une leçon'))
    if len(r) < 7:
        for n in ns[:7 - len(r) + 1]:
            r += pages_cours(n, 1)
    return r + [fin(l, 'Qu’as-tu envie d’apprendre ensuite ?', [('Classe', m['titre'])])]


def livre_ecole(l):
    cv = couverture(l, [perso('riko', '!'), perso('carotte', '!'), perso('ours', '!')], fond=decor('decor-ecole-foret.jpg'))
    r = [cv]
    C = iter(enumerate(CODES['ecole'], 1))
    for i, (t, x, im, *_) in enumerate(blocs('ecole')[0][1]):
        r.append(page(t, x, vue(im, '!', i), (), 'recit' if i else 'grand'))
        if i % 2 == 1:
            k, c = next(C, (0, None))
            if c:
                r.append(page_code(c, k))
    for k, c in C:
        r.append(page_code(c, k))
    return r + [fin(l, 'Combien de codes as-tu trouvés ?', [('Bibliothèque', 'Les codes secrets')])]


def livres_mega():
    r = [dict(age='8', genre='ecole', src='ecole', titre='Le grand livre secret de l’école de Riko', resume='Toute l’école, pièce par pièce. Et, bien cachés dans les pages, huit codes secrets.', persos=['Riko'], lecons=[])]
    for k, (an, nom, a) in enumerate(CLASSES):
        n = sum(annee(x) == an for x in LECONS)
        r.append(dict(age=a, genre='tome', src=k, titre=f'Le méga livre de Riko, tome {k + 1} : {"la" if an == 11 else "le"} {nom}', resume=f'Les {n} leçons de l’année, matière par matière, dans un seul grand livre.', persos=['Riko'], lecons=[]))
    for m in MAT.values():
        ns = [n for n in LECONS if mat_(n) == m['id']]
        if m['id'] == 'evar' or len(ns) < 4:
            continue
        ag = sorted(map(annee, ns))[len(ns) // 2]
        r.append(dict(age=str(ag) if ag < 11 else '11+', genre='matiere', src=m['id'], titre=f'Tout le programme : {m["titre"][0].lower() + m["titre"][1:] if not m["titre"].startswith("L’I") and not m["titre"].startswith("L" + chr(39) + "I") else m["titre"]}'.replace("'", '’'), resume=f'{len(ns)} leçons, du CP à la sixième, d’un seul coup d’œil.', persos=['Riko'], lecons=[]))
    return r


# ---------- la France ----------
DOM = {'971': 'dans la mer des Caraïbes', '972': 'dans la mer des Caraïbes', '973': 'en Amérique du Sud, au nord du Brésil', '974': 'dans l’océan Indien, à l’est de Madagascar', '976': 'dans l’océan Indien, entre l’Afrique et Madagascar'}
REG = [x[0][2].split() for x in blocs('france')]
TEINTES = ['#F6C667', '#8FC9A9', '#F2A29A', '#9CC4EE', '#C9B2E8', '#F7D9A0', '#A9D6D2', '#F0B7D0', '#C8DB8E', '#E8B98B', '#B5C7F2', '#DDD08A', '#A6DDB9']


def sur_carte(lng, lat):
    """Longitude, latitude → place sur le dessin (Lambert ajusté sur quatre villes)."""
    n, F, r0 = 0.7604, 0, 0
    s = math.radians
    ph1, ph2, ph0 = s(44), s(49), s(46.5)
    n = math.log(math.cos(ph1) / math.cos(ph2)) / math.log(math.tan(math.pi / 4 + ph2 / 2) / math.tan(math.pi / 4 + ph1 / 2))
    F = math.cos(ph1) * math.tan(math.pi / 4 + ph1 / 2) ** n / n
    rho = lambda p: F / math.tan(math.pi / 4 + p / 2) ** n
    th = n * s(lng - 3)
    return rho(s(lat)) * math.sin(th), rho(ph0) - rho(s(lat)) * math.cos(th)


@lru_cache(None)
def cale():
    """Cale la projection sur les bords du pays : Brest à l'ouest, Lauterbourg à l'est, Dunkerque au nord, le Perthus au sud."""
    xs, ys = [], []
    for i, (n, p) in CARTE['departements'].items():
        if i in ('2A', '2B'):
            continue
        x = y = 0
        for cmd, body in re.findall(r'([mMlLzZhHvV])([^mMlLzZhHvV]*)', p):
            v = list(map(float, re.findall(r'-?\d*\.?\d+(?:e-?\d+)?', body)))
            if cmd in 'zZ':
                continue
            for a, b in zip(v[::2], v[1::2]):
                x, y = (a, b) if cmd in 'ML' else (x + a, y + b)
                xs.append(x)
                ys.append(y)
    o, e = sur_carte(-4.795, 48.41)[0], sur_carte(8.233, 48.97)[0]
    h, b = sur_carte(2.54, 51.09)[1], sur_carte(2.53, 42.33)[1]
    kx, ky = (max(xs) - min(xs)) / (e - o), (max(ys) - min(ys)) / (h - b)
    return min(xs) - o * kx, kx, min(ys) + h * ky, -ky


def point_carte(lng, lat):
    x, y = sur_carte(lng, lat)
    x0, kx, y0, ky = cale()
    return x0 + kx * x, y0 + ky * y


GRANDES = {'Paris': (2.35, 48.86), 'Marseille': (5.37, 43.30), 'Lyon': (4.84, 45.76), 'Toulouse': (1.44, 43.60), 'Nantes': (-1.55, 47.22), 'Strasbourg': (7.75, 48.58), 'Bordeaux': (-0.58, 44.84), 'Lille': (3.06, 50.63), 'Rennes': (-1.68, 48.11)}


def cadre_de(ids):
    xs, ys = [], []
    for i in ids:
        x = y = 0
        for cmd, body in re.findall(r'([mMlLzZ])([^mMlLzZ]*)', CARTE['departements'][i][1]):
            v = list(map(float, re.findall(r'-?\d*\.?\d+(?:e-?\d+)?', body)))
            for a, b in zip(v[::2], v[1::2]):
                x, y = (a, b) if cmd in 'ML' else (x + a, y + b)
                xs.append(x)
                ys.append(y)
    m = 26
    return f'{min(xs) - m:.0f} {min(ys) - m:.0f} {max(xs) - min(xs) + 2 * m:.0f} {max(ys) - min(ys) + 2 * m:.0f}'


def carte_france(allume=(), villes=(), regions=False, haut=560, pres=False):
    h = f'<div class="ill carte" style="height:{haut}px;flex:none"><svg viewBox="{cadre_de(allume) if pres else CARTE["vue"]}">'
    for i, (n, p) in CARTE['departements'].items():
        c = '#EFE6D2'
        if regions:
            c = TEINTES[next(k for k, d in enumerate(REG) if i in d) % 13]
        if i in allume:
            c = 'var(--c)'
        h += f'<path d="{p}" fill="{c}" stroke="#fff" stroke-width="{1 if i in allume or regions else .8}"/>'
    for n, (a, b) in villes:
        x, y = point_carte(a, b)
        dr = x > 430
        h += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="#D7263D" stroke="#fff" stroke-width="3"/><text x="{x + (-13 if dr else 13):.1f}" y="{y + 7:.1f}" text-anchor="{"end" if dr else "start"}">{e_(n)}</text>'
    return h + f'</svg><small>Carte : Victor Cazanave, CC BY 4.0</small></div>'


CHEFS = {'Dijon': (5.04, 47.32), 'Orléans': (1.91, 47.90), 'Ajaccio': (8.74, 41.93), 'Rouen': (1.10, 49.44), **GRANDES}


def region(l):
    (nom, chef, deps, res, age, al), ls = blocs('france')[l['src']]
    deps, al = deps.split(), al.split()
    dom = deps[0] in DOM
    a = RANG[l['age']]
    gens = [perso('riko', '!'), perso('faon', 'x' * 95)]
    im1 = next(i for _, _, i in ls if i.startswith('decor'))
    r = [couverture(l, [perso(GENS.get(x, x), '!') for x in im1.split(':')[2].split(',')], fond=lieu(im1.split(':')[1]))]
    r.append(page('', f'{res} Flore plie la carte. « En route pour {nom[0].lower() + nom[1:]} ! »'.replace('pour les Pays', 'pour les Pays').replace('pour mayotte', 'pour Mayotte'), illustration(decor('decor-riviere.jpg'), gens), (), 'grand' if a <= 2 else 'recit'))
    if dom:
        ou = f'{nom} est très loin de Paris : {DOM[deps[0]]}. C’est pourtant la France. Le chef-lieu est {chef}.'
        c = f'<div class="ill dom"><b>{T_(nom)}</b><span>{T_(DOM[deps[0]])}</span>{img(perso("riko", "!"))}</div>'
    else:
        nd = len([d for d in deps])
        ou = f'La voici, en couleur. Elle compte {nd} départements. Son chef-lieu est {chef}.'
        c = carte_france(deps, [(chef, CHEFS[chef])], haut=640)
    r.append(page('Où est-ce ?', ou, c))
    for k, (t, x, i) in enumerate(ls):
        r.append(page(t, x, carte_france(deps, haut=600, pres=True) if i == 'carte' else vue(i, x, k, alims=al)))
    ms = [ALIM[x]['nom'] for x in al]
    r.append(page('Dans le panier', f'Trois goûts de là-bas : {ms[0].lower()}, {ms[1].lower()} et {ms[2].lower()}. Lequel choisis-tu ?', vue('aliments', alims=al), clips(*[f'aliment-{x}' for x in al])))
    if not dom and len(deps) > 2:
        r.append(P('', f'<div class="f"><h2>Les départements</h2><p class="cons">Chacun a un numéro. On le voit souvent sur les voitures.</p><div class="deps">' + ''.join(f'<div><b>{d}</b>{T_(CARTE["departements"][d][0])}</div>' for d in deps) + '</div></div>', (), 'Les départements : ' + ', '.join(f'{CARTE["departements"][d][0]}, {d}' for d in deps) + '.'))
    r.append(quiz('As-tu bien voyagé ?', 'Réponds avant de regarder en bas.', [(f'Quel est le chef-lieu ?', chef)] + [(f'De quoi parle-t-on ? « {premiere(x, 120)} »', t) for t, x, _ in random.Random(l['id']).sample([z for z in ls if z[0] != 'Le mot du coin'], 3)]))
    return r + [fin(l, 'Quel endroit aimerais-tu voir en vrai ?', [('Carte', 'Le grand monde de Riko')])]


def ville(l):
    (nom, ll, reg, res, age), ls = blocs('villes')[l['src']]
    a = RANG[l['age']]
    court = nom.split(',')[0]
    im1 = ls[-1][2] if ls[0][2][0] == 'L' else ls[0][2]
    r = [couverture(l, image=APPLI / 'assets/monde/capitale-fr.webp') if court == 'Paris' else couverture(l, [perso(GENS.get(x, x), '!') for x in im1.split(':')[2].split(',')], fond=lieu(im1.split(':')[1]))]
    r.append(page('', f'{res} Le train ralentit. Riko colle son nez à la vitre. « {court} ! On descend ! »', illustration(decor('decor-ville.jpg'), [perso('riko', '!'), perso('souris', '!')]), (), 'grand' if a <= 2 else 'recit'))
    r.append(page('Où est-ce ?', f'{court} est ici, dans la région {reg}.', carte_france(villes=[(court, tuple(map(float, ll.split())))], haut=680)))
    r += [page(t, x, vue(i, x, k)) for k, (t, x, i) in enumerate(ls)]
    r.append(P('', f'<div class="f"><h2>Ma carte postale</h2><p class="cons">Dessine ce que tu verrais à {T_(court)}, et écris à quelqu’un.</p><div class="cp"><div></div><div><i></i><p>À :</p><p></p><p></p><p></p></div></div></div>', (), f'Dessine une carte postale de {court}.'))
    r.append(quiz('Le guide, c’est toi', 'Trouve ce que l’on visite.', [(premiere(x, 130), t) for t, x, _ in ls[:4]]))
    return r + [fin(l, f'Que montrerais-tu en premier à {court} ?')]


def tour(l):
    (nom, sorte, res, age, lec), ls = blocs('tours')[l['src']]
    a = RANG[l['age']]
    im1 = next(i for _, _, i in ls if i.startswith('decor'))
    r = [couverture(l, [perso(GENS.get(x, x), '!') for x in im1.split(':')[2].split(',')], fond=lieu(im1.split(':')[1])),
         page('', res + ' Riko met trois biscuits dans sa poche. On ne sait jamais.', illustration(decor('decor-bibliotheque.jpg'), [perso('riko', '!'), perso('faon', 'x' * 95)]), (), 'grand' if a <= 2 else 'recit')]
    for k, (t, x, i) in enumerate(ls):
        r.append(page(t, x, carte_france(regions=True, villes=CHEFS.items() if sorte == 'villes' else (), haut=640) if i == 'carte' else vue(i, x, k, alims=['comte', 'roquefort', 'camembert'])))
    r += pages_cours(l['lecons'][0], 2, 2)
    r.append(quiz('Le jeu du voyageur', 'De quoi parle-t-on ?', [(premiere(x, 130), t) for t, x, _ in ls[1:6]]))
    return r + [fin(l, 'Où commence ton voyage ?', [('Carte', 'Le grand monde de Riko')])]


def livres_france():
    r = [dict(age=age, genre='tour', src=k, titre=nom, resume=res, persos=['Riko', 'Flore'], lecons=[int(x) for x in lec.split()]) for k, ((nom, s, res, age, lec), _) in enumerate(blocs('tours'))]
    r += [dict(age=age, genre='region', src=k, titre=f'{nom} avec Riko', resume=res, persos=['Riko', 'Flore'], lecons=[526]) for k, ((nom, c, d, res, age, al), _) in enumerate(blocs('france'))]
    return r + [dict(age=age, genre='ville', src=k, titre=nom, resume=res, persos=['Riko', 'Mimi Souris'], lecons=[527]) for k, ((nom, ll, reg, res, age), _) in enumerate(blocs('villes'))]


# ---------- les élections ----------
def election(l):
    (nom, lec, res, age, q), ls = blocs('elections')[l['src']]
    a = RANG[l['age']]
    im1 = next((i for _, _, i in ls if i.startswith('decor')))
    r = [couverture(l, [perso(GENS.get(x, x), '!') for x in im1.split(':')[2].split(',')], fond=lieu(im1.split(':')[1]))]
    cl = 'grand' if a <= 2 else ''
    r += [page(t.strip(), x, vue(i, x, k), (), cl) for k, (t, x, i) in enumerate(ls)]
    for n in l['lecons'][:2]:
        r += pages_cours(n, 2 if a < 2 else 4 if len(l['lecons']) < 2 else 3, 1, a <= 1)
    if a > 2:
        qs = [(premiere(x, 130), t) for t, x, _ in ls if t.strip()][:5]
        r.append(quiz('Le bon mot', 'De quoi parle-t-on ?', qs))
    if a > 0:
        r.append(P('', '<div class="f"><h2>Mon bulletin</h2><p class="cons">Écris ta question, puis tes deux réponses. Fais voter ta famille !</p><div class="bul"><p></p><div><i></i><span></span></div><div><i></i><span></span></div></div></div>', (), 'Fabrique ton bulletin de vote.'))
    return r + [fin(l, q)]


def livres_elections():
    return [dict(age=age, genre='election', src=k, titre=nom, resume=res, persos=['Riko'], lecons=[int(x) for x in lec.split() if int(x) in LECONS]) for k, ((nom, lec, res, age, q), _) in enumerate(blocs('elections'))]


# ---------- C'est facile ! ----------
FACILE = [l.split(' = ') for l in '''L’électricité = 57 = Une pile, une ampoule, et tout s’allume.
L’ordinateur = 296 292 255 547 314 = Ce qui se passe derrière l’écran.
Les robots = 293 294 476 2 295 = Des capteurs, des moteurs, et des ordres bien donnés.
La programmation = 292 293 476 547 548 = On donne des ordres, dans l’ordre.
Internet et les écrans = 314 255 383 4 5 = S’en servir sans se faire avoir.
L’intelligence artificielle = 1 = Une machine qui a appris avec beaucoup d’exemples.
Le corps humain = 42 = Un moteur, des tuyaux, une charpente : c’est toi.
Les animaux = 41 = Naître, manger, bouger, grandir.
La nature = 43 = Qui mange qui, et pourquoi tout se tient.
Le vivant = 40 = Un caillou ou un escargot ? Comment être sûr.
Les états de la matière = 44 = Solide, liquide, gaz : tout change, rien ne se perd.
Les mélanges = 45 = Pourquoi l’huile flotte et pourquoi le sel disparaît.
L’eau = 46 = Elle monte, elle descend, elle gèle, elle revient.
La chimie de tous les jours = 47 = La rouille, la bougie, la cuisine.
Le ciel = 64 = Le jour, la nuit, et ce qui brille.
L’ombre et la lumière = 65 = Pourquoi ton ombre te suit partout.
Les planètes = 66 = Huit planètes, une étoile, et nous dessus.
La Terre qui bouge = 67 = Volcans, séismes et montagnes, sans avoir peur.
Les machines = 58 = Roues, poulies, leviers : la force sans l’effort.
Les objets = 56 = À quoi ça sert, et de quoi c’est fait.
Les fractions = 90 = Un gâteau, un couteau, et des parts égales.
Les grands nombres = 32 = Des milliers, des millions, et même après la virgule.
La géométrie = 29 = Des côtés, des angles et une règle bien posée.
Les formes et les mesures = 27 = Plus long, plus lourd, plus rond.
Les solides et la symétrie = 31 = Des boîtes, des boules et des papillons.
Les angles = 33 = Aigu, droit, obtus : ouvre la bouche du crocodile.
La logique = 70 = Trouver la règle quand personne ne la dit.
Les échecs = 71 = Seize pièces, un roi, et beaucoup de patience.
La préhistoire = 11 = Du silex aux premières maisons.
Les châteaux forts = 12 = Des rois, des tours et une révolution.
L’histoire récente = 13 = Du chapeau de Napoléon aux fusées.
L’Antiquité = 15 = Les premières villes, les Grecs et les Celtes.
Le temps qui passe = 9 = Hier, demain, les saisons et les horloges.
Les cartes = 60 = Se repérer sans se perdre.
La France = 109 = Des communes, des villes, des îles et de l’eau.
Le monde = 8 = Des continents, des océans et des pays.
La République = 49 = Marianne, un drapeau et trois grands mots.
La loi = 51 253 254 = Des règles pour vivre tranquilles, ensemble.
Les émotions = 48 = Ce qui se passe dedans, et comment le dire.
L’argent = 76 = D’où il vient, où il va, et comment le garder un peu.
Les achats malins = 77 = Comparer, réfléchir, et dire non à la pub.
Le cerveau = 72 = Comment on retient, et pourquoi on oublie.
L’organisation = 73 = Un cartable, un cahier, et plus jamais de panique.
Le collège = 131 132 = Sixième : même pas peur.
La musique = 54 = Fort, doux, grave, aigu : ouvre les oreilles.
Les instruments = 135 = Ceux que l’on frotte, que l’on frappe et où l’on souffle.
Les couleurs = 52 = Trois couleurs, et tu peux toutes les faire.
Les grands artistes = 53 = Des tableaux, et les gens qui les ont faits.
Les familles d’aliments = 157 = Ce qu’il y a dans l’assiette, et à quoi ça sert.
La route = 160 = À pied, à vélo : lire la rue comme un livre.'''.splitlines()]


def lecons_facile(s):
    r = []
    for x in map(int, s.split()):
        c = [n for n in sorted(LECONS) if int(LECONS[n]['chap']) == x]
        # un petit nombre seul désigne un chapitre ; dans une liste, ce sont des leçons (sauf 109, 131, 132, 51)
        r += c if len(s.split()) == 1 or x in (131, 132) or (x == 51 and s.startswith('51')) else [x] if x in LECONS else []
    return list(dict.fromkeys(r))[:5]


def bloc_facile(c, ic, t, x):
    return f'<div class="bf" style="--g:{c}"><b>{ic}</b><div><h3>{t}</h3><p>{T_(x)}</p></div></div>'


def facile(l):
    ns = l['lecons']
    a = RANG[l['age']]
    sujet = l['src']
    im0 = image_lecon(ns[0])
    cv = P('fa-cv', f'<div class="fa-h"><span>C’est facile !</span></div><h1 class="ajuste">{T_(sujet)}</h1><div class="fa-s">pour les enfants</div><figure>{img(im0)}</figure>{img(perso("riko", "!"), "rk")}<div class="fa-b"><b>Expliqué par Riko</b><span>{l["age"]} ans · L’école de Riko</span></div>', (), f'{l["titre"]}. {l["resume"]}')
    r = [cv, P('fa', '<div class="f"><h2>Comment marche ce livre ?</h2>' + bloc_facile('#1F6FD0', '1', 'L’idée', 'Une phrase, pas plus. Si tu ne retiens qu’une chose, prends celle-là.') + bloc_facile('#2C7A4B', '2', 'Riko explique', 'La même idée, avec des images et des exemples.') + bloc_facile('#C8511B', '3', 'À toi d’essayer', 'Une petite expérience, avec ce que tu as chez toi.') + bloc_facile('#6B4FB0', '4', 'Vrai ou faux ?', 'Deux phrases pour vérifier. Se tromper, c’est permis.') + f'<p class="cons">Aucune question n’est bête. Promis, juré, craché. (Pas sur le livre.)</p></div>', (), 'Comment marche ce livre ? D’abord l’idée, puis Riko explique, puis tu essaies, et enfin : vrai ou faux ?')]
    sol = []
    for k, n in enumerate(ns, 1):
        c = LECONS[n]
        ex = nu(c['explication'])
        if a <= 3:
            ex = coupe(ex, 330)[0]
        elif len(ex) > 620:
            ex = coupe(ex, 620)[0]
        r.append(P('fa', f'<div class="fa-t"><b>{k}</b><h2 class="ajuste">{T_(c["titre"])}</h2></div><div class="ill" style="height:430px;flex:none"><img class="plein" src="{u(image_lecon(n))}"></div><div class="txt ajuste"><p class="idee">{T_(premiere(c["apprendre"], 150))}</p><p>{T_(ex)}</p></div>', clips(f'cours-{n:02}'), f'{c["titre"]}. {c["apprendre"]} {ex}'))
        vf = [(i, v) for i, v in zip(c.get('items') or [], c.get('reponses') or []) if isinstance(i, str) and isinstance(v, bool)]
        vf = [x for x in vf if x[1]][k % 2:][:1] + [x for x in vf if not x[1]][:1] or vf[:2]
        vf = vf[::-1] if k % 2 else vf
        b = bloc_facile('#C79A2B', '!', 'Le savais-tu ?', c['savais']) if c.get('savais') else ''
        et = [x for x in c.get('etapes') or [] if not re.match(r'(Réponds|Lis le texte)', x) and not re.search(r'\bIA\b|vidéo|application', x)]
        if et:
            b += bloc_facile('#C8511B', '✎', 'À toi d’essayer', et[0])
        if vf:
            b += f'<div class="bf vf" style="--g:#6B4FB0"><b>?</b><div><h3>Vrai ou faux ?</h3>' + ''.join(f'<p>{T_(i)}<span>vrai</span><span>faux</span></p>' for i, _ in vf) + '</div></div>'
            sol += [(k, i, v) for i, v in vf]
        r.append(P('fa', f'<div class="f"><div class="fa-m">{img(perso("riko", "!?"[k % 2], k))}<p>{T_(c["bulle"])}</p></div>{b}</div>', (), f'{nu(c["bulle"])} Le savais-tu ? {nu(c.get("savais") or "")} ' + (f'À toi d’essayer : {nu(et[0])}' if et else '')))
    h = '<div class="f"><h2>Les réponses</h2><div class="sol">' + ''.join(f'<p><b class="{"v" if v else "x"}">{"vrai" if v else "faux"}</b>{T_(i)}</p>' for k, i, v in sol) + '</div></div>'
    if sol:
        r.append(P('fa', h, (), 'Les réponses. ' + ' '.join(f'{i} {"Vrai" if v else "Faux"}.' for _, i, v in sol)))
    d = P('fa', f'<div class="f dip"><h2>Diplôme</h2><p>Moi,</p><i></i><p>j’ai tout compris à ce livre :</p><h3>{T_(sujet)}</h3><p>Et ce n’était même pas difficile.</p>{img(perso("riko", "!"))}</div>', (), f'Diplôme. J’ai tout compris : {sujet}.')
    return r + [d, fin(l, 'À qui vas-tu l’expliquer ce soir ?')]


def livres_facile():
    r = []
    for s, n, d in FACILE:
        ns = lecons_facile(n)
        ag = max(annee(x) for x in ns)
        r.append(dict(age='11+' if ag >= 11 else str(ag), genre='facile', src=s, titre=f'C’est facile ! {s} pour les enfants', resume=d, persos=['Riko'], lecons=ns))
    return r


RAYONS = [('dico', livres_dico), ('dico-langues', livres_langues), ('aliments', livres_aliments), ('mega', livres_mega), ('france', livres_france), ('elections', livres_elections), ('facile', livres_facile)]
GENRES_SAVOIR = {'dico': dico, 'dico-langue': dico_langue, 'aliments': aliments, 'tome': tome, 'matiere': matiere_livre, 'ecole': livre_ecole, 'tour': tour, 'region': region, 'ville': ville, 'election': election, 'facile': facile}
