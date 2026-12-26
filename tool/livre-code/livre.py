"""Le livre du code de la route : celui de l'enfant et celui des parents, écrits avec les données de l'application.

  python3 tool/livre-code/livre.py <dossier des illustrations> <sortie>   → <sortie>/{enfant,parents}.html

Le même HTML sert deux fois : tool/livre-code/pages.cjs en fait les pages de l'application, et il est importé dans Figma, où tout
reste modifiable. Rien n'est écrit deux fois : panneaux, marques, questions et missions viennent d'assets/data/, les leçons de
tool/programme/code-route/lecons.txt."""
import base64
import html
import io
import json
import random
import re
import sys
from pathlib import Path

from PIL import Image

R = Path(__file__).parents[2]
ILL, SORTIE = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
CODE, ROUTE = (json.loads((R / f'assets/data/{n}.json').read_text()) for n in ('permis', 'route'))
SIGNE = {p['id']: p for p in CODE['panneaux']}
CLASSES = {'CP': '#C97A00', 'CE1': '#DE5F0B', 'CE2': '#CF3535', 'CM1': '#1279B8', 'CM2': '#2B4BC0', '6e': '#1F7A4D'}
EN_TETE = {'CP': 'Je marche', 'CE1': 'Je roule à vélo', 'CE2': 'Je lis la route', 'CM1': 'Qui passe en premier ?', 'CM2': 'Je comprends la conduite', '6e': 'Je passe mon permis'}
THEMES = {'CP': ['pieton', 'feux:3-5'], 'CE1': ['feux:0-3', 'velo'], 'CE2': ['voiture'], 'CM1': ['priorite'], 'CM2': ['vitesse', 'secours']}
VEHICULES = [('trottinette', 'La trottinette', 'Debout, un pied qui pousse.', 'Casque sur la tête !'), ('velo', 'Le vélo', 'C\'est toi le moteur !', 'Casque obligatoire avant 12 ans.'), ('moto', 'La moto', 'Deux grosses roues, un moteur.', 'Casque et gants, avec un permis.'), ('voiture', 'La voiture', 'Quatre roues et une carrosserie.', 'Ceinture pour tout le monde !'), ('camion', 'Le camion', 'Long et très lourd.', 'Ne reste jamais juste à côté.')]


def t(s):
    s = html.escape(s.replace("'", '’'), quote=False).replace('&lt;b&gt;', '<b>').replace('&lt;/b&gt;', '</b>')
    return re.sub(r' ([?!:;»])', '\u00a0\\1', s).replace('« ', '«\u00a0')


_vus = {}


def img(chemin, l=520, photo=False, h=None):
    """Une image dans le HTML, réduite à la bonne taille : [l] pixels de large."""
    c = Path(chemin)
    c = c if c.is_absolute() else R / 'assets' / c
    if (c, l, h) not in _vus:
        im = Image.open(c)
        if h:
            im = im.crop((0, h[0], im.width, h[1]))
        if im.width > l:
            im = im.resize((l, round(im.height * l / im.width)), Image.LANCZOS)
        o = io.BytesIO()
        im.convert('RGB').save(o, 'JPEG', quality=86) if photo else im.convert('RGBA').save(o, 'PNG', optimize=True)
        _vus[(c, l, h)] = f"data:image/{'jpeg' if photo else 'png'};base64,{base64.b64encode(o.getvalue()).decode()}"
    return _vus[(c, l, h)]


def balise(src, style='', cls=''):
    return f'<img src="{src}" class="{cls}" style="{style}" alt="">'


RIKO = {n: f'renardeau/renardeau-{n}.webp' for n in ('tete', 'applaudit', 'reflechit', 'tableau', 'eleve-tablette', 'eleve-trophee', 'eleve-livre', 'eleve-marche', 'cartable', 'famille', 'lecture')}


class Livre:
    def __init__(self, nom):
        self.nom, self.pages, self.reperes = nom, [], {}

    def pleine(self, image, haut, titre, sous='', bas='', couleur='#C0392B', repere=None):
        """Une couverture : l'illustration sur toute la page, le titre dans le ciel."""
        if repere:
            self.reperes[repere] = len(self.pages) + 1
        self.pages.append(f'''<section class="page"><img class="fond" src="{img(ILL / f'livre-code-{image}.webp', 1190, True)}" alt="">
<div class="cartouche"><p style="color:{couleur}" class="petit-titre">{t(haut)}</p><h1>{t(titre)}</h1>{f'<p class="sous" style="color:{couleur}">{t(sous)}</p>' if sous else ''}</div>
{f'<p class="bandeau" style="background:{couleur}">{t(bas)}</p>' if bas else ''}</section>''')

    def page(self, haut, titre, corps, couleur, riko='tete', repere=None):
        n = len(self.pages) + 1
        if repere:
            self.reperes[repere] = n
        self.pages.append(f'''<section class="page" style="--c:{couleur};background:color-mix(in srgb,{couleur} 7%,white)"><header style="background:{couleur}"><div><p>{t(haut)}</p><h2>{t(titre)}</h2></div><span class="rond">{balise(img(RIKO[riko], 200))}</span></header>
<main>{corps}</main><footer><span>L’école de Riko · {t(self.nom)}</span><b style="background:{couleur}">{n}</b><i></i></footer></section>''')

    def ecrire(self, fichier):
        texte = '\n'.join(self.pages)
        for k, n in self.reperes.items():
            texte = texte.replace(f'@@{k}@@', str(n))
        assert '@@' not in texte, re.findall('@@.*?@@', texte)
        css = (Path(__file__).parent / 'livre.css').read_text()
        (SORTIE / fichier).write_text(f'<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>{self.nom}</title><style>{css}</style></head><body>{texte}</body></html>')
        print(fichier, len(self.pages), 'pages', round((SORTIE / fichier).stat().st_size / 1e6, 1), 'Mo', self.reperes)


ETOILE = '<svg class="astre" width="44" height="44" viewBox="0 0 24 24" fill="#fff" stroke="COULEUR" stroke-width="1.5" stroke-linejoin="round"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>'


def visages(c):
    """Content, moyen, pas content : à entourer."""
    return ''.join(f'<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" stroke="{c}" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8.5 9.5v.6M15.5 9.5v.6M8 {y}"/></svg>' for y in ('14.5q4 4 8 0', '15.5h8', '16.5q4-4 8 0'))


def boite(titre, corps, cls='', c=None):
    return f'<div class="boite {cls}"{f" style=\"--c:{c}\"" if c else ""}>{f"<h3>{t(titre)}</h3>" if titre else ""}{corps}</div>'


def signe(i, l=170):
    return img(f'jeux/images/panneau-{i}.webp', l)


# ── Les leçons ────────────────────────────────────────────────────────────────────────────────────────────────────────────
LECONS = []
for bloc in re.split(r'^@', (R / 'tool/programme/code-route/lecons.txt').read_text(), flags=re.M)[1:]:
    lignes = bloc.split('\n')
    num, classe, titre, riko, _ = lignes[0].split('|')
    d = dict(num=int(num), classe=classe, titre=titre, riko=riko, vf=[])
    for l in lignes[1:]:
        if l[:2] in ('+ ', '- '):
            d['vf'].append((l[0] == '+', l[2:]))
        elif len(l) > 2 and l[1] == ' ' and l[0] in 'OBESV12MC' and l[0] not in d:
            d[l[0]] = l[2:]
    LECONS.append(d)
for l in LECONS:
    l['vf'] = random.Random(l['num']).sample(l['vf'][:4], 4)
for l in LECONS:   # du plus simple au plus difficile, dans l'ordre de l'année
    l['ordre'] = [751, 760, 756, 752, 753, 754, 763, 755, 764, 757, 758, 762, 759, 761, 765].index(l['num'])
LECONS.sort(key=lambda l: (list(CLASSES).index(l['classe']), l['ordre']))

# ── Les questions, réparties sur les cinq années ──────────────────────────────────────────────────────────────────────────
QUESTIONS, n = {}, 0
for classe, themes in THEMES.items():
    QUESTIONS[classe] = []
    for th in themes:
        nom, _, bornes = th.partition(':')
        l = [q for q in CODE['questions'] if q['theme'] == nom]
        a, b = map(int, bornes.split('-')) if bornes else (0, len(l))
        for q in l[a:b]:
            n += 1
            choix = q['choix'][:]
            random.Random(n * 7).shuffle(choix)
            QUESTIONS[classe].append({**q, 'n': n, 'ordre': choix, 'lettre': 'ABC'[choix.index(q['choix'][0])]})
assert n == len(CODE['questions']) == 40 and len({q['q'] + q.get('panneau', q.get('image', q.get('feu', ''))) for c in QUESTIONS.values() for q in c}) == 40


def visuel(q):
    if 'image' in q:
        return balise(img(f"jeux/images/{q['image']}.webp", 480, True), cls='photo')
    if 'panneau' in q:
        return f'<div class="vue">{balise(signe(q["panneau"], 260))}</div>'
    return '<div class="vue"><div class="feu">' + ''.join(f'<i style="background:{c if q["feu"] == f else "#3b4252"}"></i>' for f, c in (('rouge', '#FF3B30'), ('orange', '#FF9F0A'), ('vert', '#34C759'))) + '</div></div>'


def questions(liv, classe):
    c, l = CLASSES[classe], QUESTIONS[classe]
    for k in range(0, len(l), 4):
        liv.page(f'{classe} · Le code de la route', f'Questions {l[k]["n"]} à {l[k:k + 4][-1]["n"]}', ''.join(
            f'<div class="boite question">{visuel(q)}<div><h3><span class="no">{q["n"]}</span>{t(q["q"])}</h3>' + ''.join(f'<p class="choix"><i class="case"></i><b>{"ABC"[j]}</b>{t(x)}</p>' for j, x in enumerate(q['ordre'])) + '</div></div>' for q in l[k:k + 4]), c, 'reflechit', repere=f'q-{classe}' if k == 0 else None)


def missions(liv, classe):
    c = CLASSES[classe]
    corps = f'<p class="intro">{t("Dans l\'application, ouvre le Grand Monde et suis la flèche jaune. Colorie l\'étoile quand la mission est réussie !")}</p>'
    for m in ROUTE['missions']:
        if m['classe'] != classe:
            continue
        codes = [x for e in m['etapes'] for x in (e.get('codes') or ([e['code']] if 'code' in e else []))][:3]
        corps += f'<div class="boite mission">{balise(img(f"jeux/images/route-{m["vehicule"]}.webp", 300), cls="engin")}<div><h3>{t(m["titre"])}</h3>' + ''.join(f'<p class="etape"><b>{j + 1}</b>{t(e["texte"])}</p>' for j, e in enumerate(m['etapes'])) + f'</div>{ETOILE.replace("COULEUR", c)}</div>'
    corps += '<div class="boite pointilles"><h3>Je dessine ma plus belle mission</h3></div>'
    liv.page(f'{classe} · Dans le Grand Monde', 'Mes trois missions', corps, c, 'eleve-tablette', repere=f'm-{classe}')


def lecon(liv, l, premiere):
    vf = ''.join(f'<p class="vf"><span>{t(x)}</span><i class="case"></i><em>vrai</em><i class="case"></i><em>faux</em></p>' for _, x in l['vf'][:4])
    liv.page(f'{l["classe"]} · Ma leçon', l['titre'], f'''{balise(img(f'images/securite/cours-{l["num"]}.webp', 1000, True, ), cls='bandeau-image')}
<div class="bulle"><b>À retenir</b> {t(l['V'])}</div><p class="texte">{t(l['E'])}</p>
<div class="deux">{boite('Le savais-tu ?', f'<p>{t(l["S"])}</p>', 'teinte')}{boite('À toi de jouer', f'<p>{t(l["1"])}</p>', 'teinte')}</div>{boite('Vrai ou faux ?', vf)}''', CLASSES[l['classe']], l['riko'], repere=f'l-{l["num"]}')


def grille(l, col, sorte, case=True):
    return f'<div class="grille" style="grid-template-columns:repeat({col},1fr)">' + ''.join(f'<div class="vignette">{"<i class=case></i>" if case else ""}{balise(img(f"jeux/images/{sorte}-{x["id"]}.webp", 190))}<p>{t(x["nom"])}</p></div>' for x in l) + '</div>'


# ── Le livre de l'enfant ──────────────────────────────────────────────────────────────────────────────────────────────────
E = Livre('Mon livre du code de la route')
E.pleine('couverture', "L'école de Riko", 'Mon livre du code de la route', 'Du CP à la 6e', 'Tous les panneaux · 40 questions · des jeux · ton permis', '#C0392B')
som = ''.join(f'<div class="boite ligne" style="--c:{c}"><h3>{n}</h3><p>{t(EN_TETE[n])}</p><b class="puce">page @@c-{n}@@</b></div>' for n, c in CLASSES.items())
som += ''.join(f'<div class="boite ligne" style="--c:{c}"><h3>{t(a)}</h3><p>{t(b)}</p><b class="puce">page @@{r}@@</b></div>' for a, b, r, c in (('Panneaux', 'Les 177 panneaux à cocher', 'album', '#A61E1E'), ('Jeux', 'À jouer en voiture, sans écran', 'jeux', '#7A3FC1'), ('Marques', 'Les 51 marques de voitures', 'marques', '#0E7490'), ('Permis', 'Colle ton permis de Riko', 'permis', '#C2417C')))
E.page('Bienvenue !', 'Ce livre est à moi', f'''<div class="boite identite"><div class="photo-vide">Ma photo</div><div><p>Mon surnom<u></u></p><p>Ma classe<u></u></p><p>J’ai commencé le<u></u></p></div></div>{som}''', '#DE5F0B', 'applaudit')
regles = [('eleve-livre', 'Je choisis ma classe', 'Chaque année a sa couleur, ses leçons et ses questions.'), ('lecture', 'Je lis ma leçon', 'Dans ce livre, ou dans l\'application avec la voix.'), ('eleve-tablette', 'Je pars en mission', 'Dans le Grand Monde : trois missions par classe.'), ('reflechit', 'Je passe l\'examen', 'Vingt questions dans l\'application. Il faut 17 bonnes réponses.'), ('eleve-trophee', 'Je reçois mon permis', 'Un parent l\'imprime. Je le colle à la page @@permis@@ !')]
E.page('La règle du jeu', 'Comment avoir mon permis ?', ''.join(f'<div class="boite regle">{balise(img(RIKO[r], 260))}<div><h3><span class="no">{j + 1}</span>{t(a)}</h3><p>{t(b)}</p></div></div>' for j, (r, a, b) in enumerate(regles)) + '<div class="bulle"><b>C’est un jeu !</b> Le permis de Riko te fait apprendre en t’amusant. Dans la rue, tu es toujours avec un adulte.</div>', '#1F7A4D', 'eleve-trophee')
E.page('Je découvre', 'Mes cinq façons de rouler', ''.join(f'<div class="boite vehicule">{balise(img(f"jeux/images/route-{i}.webp", 420))}<div><h3>{t(a)}</h3><p>{t(b)}</p><p class="fort">{t(c)}</p></div></div>' for i, a, b, c in VEHICULES), '#0E7490', 'eleve-marche')
formes = [('danger', 'a13a'), ('interdiction', 'b1'), ('obligation', 'b21-1'), ('indication', 'c20a'), ('priorite', 'ab4'), ('fin', 'b31')]
fam = {f['id']: f for f in CODE['familles']}
formes = [(f, s if s in SIGNE else next(p['id'] for p in CODE['panneaux'] if p['famille'] == f)) for f, s in formes]
E.page('Je découvre', 'Une forme, un message', '<div class="formes">' + ''.join(f'<div class="boite forme" style="--c:{fam[f]["couleur"]}">{balise(signe(s, 260))}<h3>{t(fam[f]["titre"])}</h3><p>{t(fam[f]["forme"])}</p></div>' for f, s in formes) + '</div><div class="bulle"><b>Le secret</b> Le triangle prévient, le rond rouge interdit, le rond bleu oblige, le carré renseigne.</div>', '#A61E1E', 'tableau')
for classe, c in CLASSES.items():
    E.pleine(classe.lower(), f'Mon année de {classe}', EN_TETE[classe], '', {'6e': 'Trois missions, puis le grand examen'}.get(classe, f'{sum(l["classe"] == classe for l in LECONS)} leçon{"s" if sum(l["classe"] == classe for l in LECONS) > 1 else ""} · 3 missions · 8 questions'), c, repere=f'c-{classe}')
    for l in LECONS:
        if l['classe'] == classe:
            lecon(E, l, False)
    missions(E, classe)
    if classe in QUESTIONS:
        questions(E, classe)
E.page('6e · Le grand jour', 'Mon examen du permis', '<p class="intro">' + t("Passe l'examen dans l'application. Colorie une étoile pour chaque bonne réponse.") + '</p><div class="boite"><div class="vingt">' + ''.join(f'<span>{ETOILE.replace("COULEUR", CLASSES["6e"])}<small>{j}</small></span>' for j in range(1, 21)) + '</div></div>' + boite('Mes essais', ''.join(f'<p class="essai"><b>{j}</b>Le <u></u> j’ai eu <u class="court"></u> sur 20</p>' for j in range(1, 6))) + '<div class="bulle"><b>17 sur 20 ?</b> Bravo, tu as ton permis de Riko ! Sinon, relis les questions et recommence quand tu veux.</div>' + f'<div class="centre">{balise(img(RIKO["eleve-trophee"], 500), "height:210px")}</div>', CLASSES['6e'], 'eleve-trophee')
E.pleine('panneaux', 'Mon album', 'Tous les panneaux', '', 'Coche un panneau dès que tu le vois', '#A61E1E', repere='album')
for f in ('danger', 'priorite', 'interdiction', 'obligation', 'indication', 'service', 'fin', 'plaque'):
    l = [p for p in CODE['panneaux'] if p['famille'] == f]
    pages = -(-len(l) // 20)
    par = -(-len(l) // pages)
    for k in range(pages):
        bout = l[k * par:(k + 1) * par]
        E.page(f'Mon album · {len(l)} panneaux', fam[f]['titre'] + (f' ({k + 1} sur {pages})' if pages > 1 else ''), f'<p class="intro">{t(fam[f]["regle"])}</p>' + grille(bout, 4, 'panneau') + ('' if len(bout) > 12 else boite('J’invente mon panneau', '', 'pointilles')), fam[f]['couleur'])
VIOLET = '#7A3FC1'
E.pleine('jeux', 'En voiture, en bus ou en train', 'Les jeux du copilote', '', 'Le passager joue, le conducteur conduit', VIOLET, repere='jeux')
E.page('Les jeux du copilote', 'Les trois règles d’or', ''.join(f'<div class="boite regle">{balise(img(RIKO[r], 260))}<div><h3><span class="no">{j}</span>{t(a)}</h3><p>{t(b)}</p></div></div>' for j, r, a, b in ((1, 'famille', 'Je suis attaché', 'Clic ! Ma ceinture d\'abord, le jeu ensuite.'), (2, 'reflechit', 'Je parle doucement', 'Je ne demande jamais au conducteur de regarder.'), (3, 'eleve-marche', 'Je regarde loin devant', 'Si j\'ai mal au cœur, je pose le livre et je joue avec les yeux.'))) + boite('Le panneau mystère', '<p>' + t('Décris un panneau sans dire son nom : sa forme, sa couleur, son dessin. Celui qui trouve prend ta place.') + '</p>') + boite('Ni oui ni non', '<p>' + t('Pose des questions sur la route. Celui qui dit « oui » ou « non » a perdu !') + '</p>') + boite('La phrase des plaques', '<p>' + t('Lis les lettres d\'une plaque et invente une phrase. Avec B, R et L : « Bravo, Riko le lapin ! »') + '</p>'), VIOLET, 'famille')
courants = [p for p in CODE['panneaux'] if p.get('route') and p['famille'] != 'plaque']
for j in range(3):
    l = random.Random(40 + j).sample(courants, 16)
    E.page('Les jeux du copilote', f'Le loto des panneaux, grille {"ABC"[j]}', '<p class="intro">' + t('Coche le panneau que tu vois. Une ligne complète ? Crie « Riko ! » tout doucement.') + '</p>' + grille(l, 4, 'panneau') + f'<p class="score">Mon trajet : <u></u> &nbsp; Trouvés : <u class="court"></u> sur 16</p>', VIOLET)
E.page('Les jeux du copilote', 'Le loto des marques', '<p class="intro">' + t('Regarde l\'avant des voitures garées ou arrêtées. Coche leur logo !') + '</p>' + grille([m for m in CODE['marques'] if m['id'] in {x['id'] for x in CODE['marques'][:4] + CODE['marques'][6:13] + CODE['marques'][34:37] + CODE['marques'][42:46]}][:16], 4, 'marque') + '<p class="score">La marque la plus vue : <u></u></p>', VIOLET)
couleurs = [('Blanche', '#ffffff'), ('Noire', '#23262d'), ('Grise', '#9aa3b2'), ('Rouge', '#d8322f'), ('Bleue', '#2b63c9'), ('Verte', '#2c8a4f'), ('Jaune', '#f5c518'), ('Orange', '#ef7d1a')]
E.page('Les jeux du copilote', 'La course des couleurs', '<p class="intro">' + t('Chacun choisit une couleur. Colorie un rond pour chaque voiture croisée. Le premier à dix gagne !') + '</p>' + ''.join(f'<div class="boite couleur"><i style="background:{c}"></i><h3>{n}</h3><span>' + '<em></em>' * 10 + '</span></div>' for n, c in couleurs), VIOLET, 'applaudit')
# Le jeu de l'oie de la route
bons = {5: ('b22a', '+2'), 9: ('c20a', 'Rejoue'), 14: ('ab6', '+3'), 20: ('c1a', '+1'), 26: ('ab25', '+2')}
durs = {4: ('ab4', 'Passe 1 tour'), 7: ('b1', '−2'), 12: ('a4', '−1'), 17: ('b14', '−1'), 23: ('a14', '−2'), 28: ('ab3a', 'Passe 1 tour')}
cases = []
for r in range(5):
    rang = list(range(r * 6 + 1, r * 6 + 7))
    for q in rang if r % 2 == 0 else rang[::-1]:
        x = bons.get(q) or durs.get(q)
        dedans = f'{balise(signe(x[0], 160))}<small>{x[1]}</small>' if x else ('<strong>Départ</strong>' if q == 1 else (f'{balise(img(RIKO["eleve-trophee"], 200))}' if q == 30 else ''))
        cases.append(f'<div class="oie {"bon" if q in bons else "dur" if q in durs else ""}"><b>{q}</b>{dedans}</div>')
E.page('À la maison', 'La course au permis', '<p class="intro">' + t('Un dé, un pion par joueur. Suis les numéros. Avant de rester sur un panneau, dis son nom !') + f'</p><div class="plateau">{"".join(cases)}</div>' + '<div class="deux">' + boite('Vert : chance !', '<p>Tu avances ou tu rejoues.</p>', 'teinte', '#1F7A4D') + boite('Rouge : prudence !', '<p>Tu recules ou tu attends.</p>', 'teinte', '#C0392B') + '</div><div class="bulle"><b>Pour gagner</b> Arrive à la case 30 : le permis est à toi !</div>', VIOLET, 'eleve-trophee')
E.page('Les jeux du copilote', 'Mon carnet de voyage', ''.join(boite(f'Voyage {j}', '<p class="trait">De <u></u> à <u></u></p><p class="trait">Le panneau le plus drôle : <u></u></p><p class="trait">Nos pauses : <i class="case"></i> <i class="case"></i> <i class="case"></i> &nbsp; Mon humeur : ' + visages(VIOLET) + '</p>') for j in (1, 2)) + boite('Je dessine ce que je vois par la fenêtre', '', 'pointilles'), VIOLET, 'eleve-marche')
for k in range(2):
    l = CODE['marques'][k * 26:(k + 1) * 26]
    E.page('Mon carnet', f'Les marques de voitures ({k + 1} sur 2)', '<p class="intro">' + t('La marque est le nom de famille, le modèle est le prénom : une Renault Twingo !') + '</p>' + grille([{**m, 'nom': m['nom'] + ' · ' + m['terre']} for m in l], 5, 'marque').replace('class="grille"', 'class="grille serree"'), '#0E7490', repere='marques' if k == 0 else None)
ROSE = '#C2417C'
E.page('Le grand jour', 'Mon permis de Riko', '<p class="intro">' + t('Quand tu as réussi, un parent imprime ton permis. Découpe-le et colle-le sur le gris.') + f'''</p>
<div class="gris licence"><div class="g-haut"><b>RIKO</b><span>PERMIS DE RIKO</span></div><div class="g-corps">{balise(img(RIKO["tete"], 300))}<div><s></s><s></s><s></s><s></s></div></div><p>Colle ton permis ici</p></div>
<div class="colle"><div class="gris magique"><span>CARTE MAGIQUE</span>{balise(img(RIKO["eleve-trophee"], 400))}<p>Colle ta carte magique ici</p></div><div>{boite('Mes cinq promesses', ''.join(f'<p class="promesse"><i class="case"></i>{t(x)}</p>' for x in ("Je m'arrête au bord du trottoir.", 'Je regarde à gauche, à droite, encore à gauche.', 'À vélo et à trottinette, je mets mon casque.', "En voiture, j'attache ma ceinture.", 'Au stop, on s\'arrête vraiment.')))}<p class="trait signe">Je signe : <u></u></p></div></div>''', ROSE, 'eleve-trophee', repere='permis')
E.page('Bravo !', 'Bonne route !', f'<img class="fin" src="{img(ILL / "livre-code-couverture.webp", 1000, True, (560, 1500))}" alt="">' + '<div class="bulle"><b>Tu es champion de la route !</b> ' + t('Garde ce livre dans la voiture : il reste toujours des panneaux à trouver.') + '</div>' + boite('Le mot de mes parents', '<p class="trait"><u></u></p><p class="trait"><u></u></p><p class="trait"><u></u></p>'), ROSE, 'applaudit')

# ── Le livre des parents ──────────────────────────────────────────────────────────────────────────────────────────────────
P, V = Livre('Livre des parents'), '#1F6F54'
P.pleine('parents', "L'école de Riko", 'Le livre des parents', 'Code de la route', 'Les réponses, les conseils et le permis à imprimer', V)
P.page('Le permis de votre enfant', 'Son permis à imprimer', '', V)   # faite par l'application, avec le nom et la photo choisis
P.page('Pour bien commencer', 'Comment accompagner votre enfant ?', ''.join(boite(a, f'<p>{t(b)}</p>', 'conseil') for a, b in (('Dix minutes suffisent', 'Une leçon, une question, un panneau vu dehors : la régularité compte plus que la durée.'), ('Le livre et l\'application vont ensemble', 'Le livre se lit à l\'écran ou s\'imprime. L\'application ajoute la voix, les missions du Grand Monde et l\'examen.'), ('Le permis est un jeu', 'Il demande 17 bonnes réponses sur 20 et les missions de la 6e. Il n\'a aucune valeur officielle et ne remplace ni l\'école de conduite, ni l\'APER, ni l\'ASSR.'), ('En voiture', 'Le conducteur ne joue pas et ne regarde pas l\'écran. L\'enfant joue à l\'arrière, attaché, sur un siège adapté : obligatoire jusqu\'à 10 ans, sauf s\'il est déjà assez grand pour la ceinture.'), ('Dans la rue', 'Tenez la main du plus jeune, dites à voix haute ce que vous regardez, et montrez l\'exemple : l\'enfant copie ce qu\'il voit.'), ('Imprimer', 'Au format A4, en couleur. Pour le permis, un papier épais (200 g ou plus) donne une vraie carte.'))), V, 'famille')
P.page('Le programme', 'Six ans de code de la route', ''.join(f'<div class="boite ligne haute" style="--c:{c}"><h3>{n}</h3><p>' + (' · '.join(t(l['titre']) for l in LECONS if l['classe'] == n) or t('Révisions, trois missions et le grand examen')) + f'</p><b class="puce">page {E.reperes[f"c-{n}"]}</b></div>' for n, c in CLASSES.items()) + '<div class="bulle"><b>Sans ordre imposé</b> Votre enfant peut commencer par sa classe et revenir en arrière quand il veut.</div>', V, 'tableau')
for k in range(0, 15, 5):
    P.page('En famille', f'Que dire, que faire ? ({k // 5 + 1} sur 3)', ''.join(f'<div class="boite conseil" style="--c:{CLASSES[l["classe"]]}"><h3><span class="no">{l["classe"]}</span>{t(l["titre"])}</h3><p>{t(l["C"])}</p></div>' for l in LECONS[k:k + 5]), V, 'famille')
toutes = [q for c in QUESTIONS.values() for q in c]
for k in range(0, 40, 10):
    P.page('Les réponses', f'Questions {k + 1} à {k + 10}', ''.join(f'<div class="reponse"><b class="no">{q["n"]}</b><div><h4>{q["lettre"]} · {t(q["choix"][0])}</h4><p>{t(q["explication"])}</p></div></div>' for q in toutes[k:k + 10]), V, 'reflechit')
P.page('Les réponses', 'Vrai ou faux ?', '<table><tr><th>Leçon</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>' + ''.join(f'<tr><td><b style="color:{CLASSES[l["classe"]]}">{l["classe"]}</b> {t(l["titre"])}</td>' + ''.join(f'<td class="{"v" if v else "f"}">{"Vrai" if v else "Faux"}</td>' for v, _ in l['vf'][:4]) + '</tr>' for l in LECONS) + '</table><div class="bulle"><b>Une erreur ?</b> Demandez « Pourquoi ? » et relisez ensemble la leçon : la bonne réponse y est.</div>', V, 'lecture')
P.page('Bon à savoir', 'Les repères de la loi', ''.join(boite(a, f'<p>{t(b)}</p>', 'conseil') for a, b in (('À vélo', 'Casque obligatoire avant 12 ans, pour l\'enfant qui pédale comme pour le passager. Avant 8 ans, un enfant peut rouler sur le trottoir, au pas.'), ('En trottinette électrique', 'Interdite avant 14 ans, et jamais sur le trottoir sauf autorisation de la mairie.'), ('En voiture', 'Siège adapté jusqu\'à 10 ans. Les places arrière sont la règle avant 10 ans.'), ('En cas de panne', 'Gilet avant de sortir, tout le monde derrière la barrière, puis le 112.'), ('Le chemin jusqu\'au vrai permis', 'APER à l\'école primaire, ASSR en 5e et en 3e, conduite accompagnée dès 15 ans, permis dès 17 ans.'))) + '<p class="note">' + t('Panneaux : signalisation routière française, dessins Wikimedia Commons (voir les crédits de l\'application). Les logos appartiennent à leurs marques et servent seulement à les reconnaître : aucune n\'est partenaire de L\'école de Riko. Les règles changent parfois : le site securite-routiere.gouv.fr fait foi.') + '</p>', V, 'lecture')

SORTIE.mkdir(parents=True, exist_ok=True)
E.ecrire('enfant.html')
P.ecrire('parents.html')
