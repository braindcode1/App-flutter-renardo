#!/usr/bin/env python3
"""Les carnets scolaires à imprimer : un par classe, version élève et version parent, avec les cartes à découper.

    python3 tool/carnets/carnets.py cp ce1            (les carnets et les cartes de ces classes)
    python3 tool/carnets/carnets.py --seulement eleve,parent cp
    python3 tool/carnets/carnets.py --complet         (réunit les six classes déjà faites)
    python3 tool/carnets/carnets.py --tout            (tout refaire : six classes, cartes, carnets complets et versions légères)

Les fonds de page (livre/carnets/fonds/) viennent de la page Figma « 6 · Carnets scolaires » ; les textes sont posés
dessus en vrais caractères. Les scènes livre/profs/<matiere>.jpg et livre/eleves/eleves-<nom>.jpg sont prises
dès qu'elles existent ; sinon le professeur et l'élève de la leçon prennent leur place.

Les textes viennent tous de assets/data/ia-enfants.json. Seules exceptions : les réponses des exercices « coche »
et « relie », qui n'existent pas dans les données ; elles sont dans PROPOSE et marquées « réponse proposée ».
"""
import argparse, html, json, os, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

RACINE = Path(__file__).resolve().parents[2]
S = Path(os.environ.get('RIKO_S', RACINE.parent))
SORTIE, TMP = S / 'livre/carnets', S / 'livre-tmp/carnets'
CARTES = S / 'livre/cartes'
FONDS = SORTIE / 'fonds'
SCENES = S / 'livre'
# taille minimale du cours, du quiz et du devoir (en points), et écart entre deux lignes d'écriture (en mm)
MINI = {'cp': 15, 'ce1': 15, 'ce2': 13.5, 'cm1': 13.5, 'cm2': 12.5, '6e': 12.5}
MAXI = {'cp': 18, 'ce1': 17, 'ce2': 15.5, 'cm1': 15, 'cm2': 14.5, '6e': 14.5}
LIGNES = {'cp': 10, 'ce1': 10, 'ce2': 10, 'cm1': 8, 'cm2': 8, '6e': 8}
CLASSES = {'cp': ('CP', 6), 'ce1': ('CE1', 7), 'ce2': ('CE2', 8), 'cm1': ('CM1', 9), 'cm2': ('CM2', 10), '6e': ('6e', 11)}
insec = lambda t: re.sub(r'(?<![\w-])-(?=[a-zé])', '-\u2060', re.sub(r' (?=[?!:;»%])|(?<=«) ', '\u00a0', str(t)))  # espaces insécables : jamais de « ? » seul au début d'une ligne
e = lambda t: html.escape(insec(t), quote=True)

D = json.load(open(RACINE / 'assets/data/ia-enfants.json'))
MAT = {m['id']: m for m in D['matieres']}
CHAP = {c['n']: c for c in D['chapitres']}
FAM = {f['num']: f for i in (0, 1) for f in json.load(open(S / f'livre/familles-{i}.json'))}
PROFS = {}
for ligne in re.findall(r"Personnage\('(\w+)', \"([^\"]+)\", \"([^\"]+)\", '(\w*)'", (RACINE / 'lib/data/personnages.dart').read_text()):
    PROFS[ligne[0]] = dict(nom=ligne[1], role=ligne[2], matiere=ligne[3])
TEINTE = {}  # la couleur de l'élément de la matière, la même que sur les cartes et les fonds
for c1, c2, ms in (('#0B6FA0', '#E3F4FD', 'maths chimie emc argent'), ('#CB3A10', '#FFECE2', 'art techno sport securite ia'), ('#6B3CC4', '#F0E9FD', 'citoyennete monde temps terre logique apprendre langues'), ('#B3224C', '#FFE6ED', 'cultures'),
                   ('#167A71', '#E0F5F2', 'anglais francais espagnol musique contes'), ('#2B7A2C', '#E8F5E2', 'histoire biologie geographie cuisine')):
    for m in ms.split(): TEINTE[m] = (c1, c2)
for m in MAT.values(): m['couleur'], m['clair'] = TEINTE.get(m['id'], (m['couleur'], m['clair']))
PROF_DE = {p['matiere']: k for k, p in PROFS.items() if p['matiere']}
PROF_DE |= {m: PROF_DE[v] for m, v in re.findall(r"'(\w+)': '(\w+)'", re.search(r'_voisins = \{(.*?)\}', (RACINE / 'lib/data/personnages.dart').read_text())[1])}
MAGIE = dict(re.findall(r"'(\w+)': '((?:[^'\\]|\\.)+)',", (RACINE / 'lib/data/familles.dart').read_text().split('const objetsMagiques')[1].split('};')[0]))
MAGIE = {k: v.replace("\\'", "'") for k, v in MAGIE.items()}

ELEVES = {n: k for k, n in re.findall(r"EleveUltra\('(\w+)', '([^']+)'", (RACINE / 'lib/data/familles.dart').read_text())}
TEXTES = json.load(open(FONDS / 'textes.json'))

O, N = True, False
PROPOSE = {  # num : liste de vrai/faux (à cocher) ou de textes (à relier). Écrites pour ces carnets, à partir de l'explication.
    4: [O, N, O, N, O], 10: [O, N, O, N, N, O], 18: [N, O, N, O, O], 26: [O, N, O, O, N], 28: [O, N, O, O, N], 29: [O, N, O, O, O],
    43: [O, N, O, O, N, O], 47: [O, O, N, O, O], 51: [O, O, N, O, N, O], 55: [O, O, N, O, N, O], 59: [O, O, N, O, O, N],
    63: [O, O, N, O, O, N], 68: [O, O, N, O, O, N], 71: [O, O, O, N, O, N], 76: [O, N, N, N, O], 79: [O, N, O, O, N, O],
    85: [O, O, O, N, N], 87: [O, O, O, N, N], 89: [O, O, N, O, N], 93: [O, O, N, O, N], 100: [O, O, N, O, N, O],
    103: [O, N, O, O, N, O], 107: [O, N, O, N, O, N], 113: [O, N, O, O, N, O], 119: [O, N, O, N, O, N], 122: [O, O, O, N, O, N],
    123: [N, O, N, O, O, N],
    46: ['outil de pierre', 'amphore', 'château fort', 'caravelle', 'locomotive'],
    49: ['avant les villages', 'Néolithique', 'avant les villages', 'Néolithique'],
    53: ['agrandit beaucoup le royaume', "reine de France, puis d'Angleterre", "gouverne pendant l'enfance de Saint Louis", 'aide le roi Charles VII'],
    57: ["l'édit de Nantes, la paix (1598)", 'monarchie absolue, Versailles', "les gens d'Église", 'surtout les paysans'],
    61: ["fin des privilèges", "Déclaration des droits de l'Homme", 'marche des femmes à Versailles', 'prise de la Bastille'],
    66: ['appel du général de Gaulle', "rafle du Vel d'Hiv", 'débarquement en Normandie', "l'Allemagne nazie capitule"],
    73: ['fleuve ; sa crue rend la terre fertile', "grande ville d'Égypte", "grande ville d'Égypte", 'temple creusé pour Ramsès II'],
    74: ['croire en un seul dieu', 'croire en plusieurs dieux', 'premiers livres de la Bible hébraïque', 'départ forcé à Babylone'],
    77: ['Paris', 'Reims', 'Amiens', "l'Auvergne"],
    88: ['the bedroom', 'the kitchen', 'the living room', 'la chambre', 'la cuisine', 'le salon'],
    96: ['Va tout droit.', 'Tourne à gauche.', 'Tourne à droite.', "C'est à côté du parc."],
    109: ['avoir très peur', "s'enfuir en courant", 'il commence à faire nuit'],
    114: ['présent', 'imparfait', 'futur', 'passé composé'],
    117: ["la feuille d'un arbre", 'la feuille de papier', "la souris, le petit animal", "la souris de l'ordinateur"],
    124: ['quand ?', 'où ?', 'pourquoi ?', 'quand ?', 'où ?', 'pourquoi ?'],
}

# ---------------------------------------------------------------- images
def img(src, l, h=None, cadre=True, q=78, gris=False, png=False, haut=.5):
    """Copie [src] en JPEG (ou PNG transparent) de l×h points, et rend son adresse."""
    src = Path(src)
    if not src.exists(): raise SystemExit(f'image absente : {src}')
    d = TMP / 'img' / f"{src.parent.name}-{src.stem}-{l}x{h}{'-g' if gris else ''}-{q}-{int(src.stat().st_mtime)}.{'png' if png else 'jpg'}"
    if not d.exists():
        d.parent.mkdir(parents=True, exist_ok=True)
        a = Image.open(src).convert('RGBA' if png else 'RGB')
        if h is None: h = round(a.height * l / a.width)
        if cadre:
            r = max(l / a.width, h / a.height)
            w2, h2 = l / r, h / r
            x, y = (a.width - w2) / 2, (a.height - h2) * haut
            a = a.resize((l, h), Image.LANCZOS, box=(x, y, x + w2, y + h2))
        else: a.thumbnail((l, h), Image.LANCZOS)
        if gris:
            g = a.convert('L').point(lambda v: 150 + v * 90 // 255)
            a = g.convert('RGB')
        tmp = d.with_suffix(f'.{os.getpid()}' + d.suffix)
        a.quantize(200, method=Image.Quantize.FASTOCTREE).save(tmp, optimize=True) if png else a.save(tmp, quality=q, optimize=True)
        tmp.replace(d)
    return d.as_uri()

def prof(p, tete=False):
    return img(RACINE / f'assets/profs/{p}.webp', 300, 400, cadre=False, png=True)

def fond(nom):
    return (FONDS / f'{nom}.jpg').as_uri()

def figma(nom, dedans='', classe='', sauf=()):
    """Une page dessinée dans Figma : le fond en image, et ses textes posés dessus en vrais caractères."""
    k, s = 210 / 1240, ''
    for tx, x, y, w, h, po, gr, co, il, c, al in TEXTES.get(nom, []):
        if tx in sauf: continue
        x, y, w, h, co, il = (float(v) for v in (x, y, w, h, co, il))
        une = h < co * il / 100 * 1.6
        a = {'L': 'left', 'C': 'center'}[al]
        if c == '#ffffff' and al == 'L': a = 'center'  # rubans : centrés
        s += f'<span style="left:{(x-(8 if une and a == "center" else 0))*k:.2f}mm;top:{y*k:.2f}mm;width:{(w+(16 if une and a == "center" else 3))*k:.2f}mm;font:{gr} {co*k:.3f}mm/{il/100:.2f} {"B" if po == "B" else "Nu"};color:{c};text-align:{a}{";white-space:nowrap" if une else ""}">{e(tx)}</span>'
    return f'<section class="page fig {classe}" style="background-image:url({fond(nom)})">{s}{dedans}</section>'

SC_ELEVES = {  # les scènes d'élèves de chaque matière, à tour de rôle
    'maths': ('maths', 'ecriture', 'cartes'), 'argent': ('maths', 'cartes'), 'logique': ('cartes', 'maths'), 'chimie': ('sciences', 'nature'), 'biologie': ('nature', 'sciences'),
    'terre': ('monde', 'sciences'), 'geographie': ('monde', 'nature'), 'monde': ('monde', 'lecture'), 'histoire': ('lecture', 'ecriture'), 'art': ('peinture', 'decoupage'), 'musique': ('musique', 'bravo'),
    'sport': ('sport', 'bravo'), 'francais': ('lecture', 'ecriture'), 'contes': ('lecture', 'peinture'), 'anglais': ('lecture', 'monde'), 'espagnol': ('monde', 'cartes'), 'techno': ('decoupage', 'sciences'),
    'ia': ('sciences', 'ecriture'), 'cuisine': ('nature', 'decoupage'), 'emc': ('bravo', 'cartes'), 'citoyennete': ('ecriture', 'bravo'), 'securite': ('sport', 'lecture'), 'temps': ('ecriture', 'nature'), 'cultures': ('bravo', 'monde'), 'langues': ('monde', 'lecture'), 'apprendre': ('ecriture', 'lecture')}

def scene(m, qui='prof', nom=None, eleve=None, legende='', classe=''):
    """Une grande image : le professeur ou les élèves en action, ou, en attendant, les personnages déjà dessinés."""
    f = SCENES / (f'profs/{m}.jpg' if qui == 'prof' else f'eleves/eleves-{nom or SC_ELEVES[m][0]}.jpg')
    lg = f'<b>{legende}</b>' if legende else ''
    if f.exists(): return f'<div class="scene {classe}" style="background-image:url({img(f, 1200, 900, q=76)})">{lg}</div>'
    p = PROF_DE[m] if m else 'riko'
    g = S / f'livre/figma/fond-{m}.jpg'
    g = img(g, 900, 675, q=72) if m and g.exists() else img(RACINE / 'assets/cartes/ultra/fin-ciel.webp', 900, 675, q=74)
    if qui == 'eleves':  # trois élèves, dans leurs cadres
        noms = list(ELEVES); k = noms.index(eleve) if eleve in ELEVES else 0
        trio = [noms[(k + 8) % 25], noms[k], noms[(k + 16) % 25]]
        return f'<div class="scene trio {classe}" style="background-image:url({g})">' + ''.join(f'<div><i style="background-image:url({img(RACINE / f"assets/cartes/ultra/eleve-{ELEVES[x]}.webp", 420, 480, haut=.12, q=76)})"></i><b>{e(x)}</b></div>' for x in trio) + f'{lg}</div>'
    el = f'<i style="background-image:url({portrait(eleve)})"></i>' if eleve in ELEVES else ''
    return f'<div class="scene repli {classe}" style="background-image:url({g})"><img src="{img(RACINE / f"assets/profs/{p}.webp", 520, 700, cadre=False, png=True)}">{el}{lg}</div>'

def portrait(nom):
    """Le visage de l'élève, découpé dans sa carte."""
    src = RACINE / f'assets/cartes/ultra/eleve-{ELEVES[nom]}.webp'
    d = TMP / 'img' / f'portrait-{ELEVES[nom]}.jpg'
    if not d.exists():
        d.parent.mkdir(parents=True, exist_ok=True)
        Image.open(src).convert('RGB').crop((120, 20, 540, 440)).resize((300, 300), Image.LANCZOS).save(d, quality=82)
    return d.as_uri()

def carte(sorte, num, face='r', l=None, **k):
    f = CARTES / (f'ultra-{FAM[num]["element"]}-v.jpg' if sorte == 'ultra' and face == 'v' else f'{sorte}-{num}-{face}.jpg')
    return img(f, l or 410, round((l or 410) * 572 / 410), **k)

ETOILE = '<svg class="et" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7L12 17.6 5.6 21.1l1.4-7L1.8 9.200l7.1-.9z"/></svg>'
OK, NON = '<svg class="ok" viewBox="0 0 24 24"><path d="M4 13l5 5L20 6"/></svg>', '<svg class="ok non" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
FIL = ETOILE.replace('class="et"', 'class="fil"')
SORTES = [('animal', "L'animal", 'animal'), ('vege', 'Le Végéfruité', 'vege'), ('nature', 'La nature', 'nature'), ('ultra', 'Ultra Instinct', 'eleve')]
GAINS = {'animal': 'Quiz réussi : 1 étoile', 'vege': '2 étoiles', 'nature': 'Devoir fait', 'ultra': '3 étoiles et devoir fait'}

# ---------------------------------------------------------------- exercices
def ouvert(a): return a['num'] not in PROPOSE and 'reponses' not in a

def exercice(a, parent):
    t, items = a['type'], a.get('items', [])
    rep = a.get('reponses')
    if t == 'vraifaux':
        h = ''.join(f'<li><span>{e(x)}</span><b class="vf">' + ''.join(
            f'<i class="{"bon" if parent and rep[i] == v else ""}">{n}<u>{OK if parent and rep[i] == v else ""}</u></i>' for v, n in ((True, 'Vrai'), (False, 'Faux'))) + '</b></li>' for i, x in enumerate(items))
        return 'Vrai ou faux ?', f'<ul class="q">{h}</ul>'
    prop = PROPOSE.get(a['num'])
    consigne = next((s for s in a['etapes'] if re.match(r'(Coche|Relie|Colorie en|Remplis|Complète|Colorie une)', s)), None)
    if t == 'cocher':
        def coche(i):
            if not parent or prop is None: return '<u></u>'
            return f'<u class="{"bon" if prop[i] else "mal"}">{OK if prop[i] else NON}</u>'
        note = ''
        if parent: note = ('Vert : on peut le dire. Rouge : cela reste secret.' if a['num'] == 10 else 'Réponse proposée : les cases vertes sont à cocher.') if prop else "Réponse libre : l'enfant coche ses propres choix."
        return consigne or 'Coche.', f'<ul class="c">' + ''.join(f'<li>{coche(i)}<span>{e(x)}</span></li>' for i, x in enumerate(items)) + '</ul>' + (f'<p class="rep">{note}</p>' if note else '')
    if t == 'lignes' and items:
        r = ''.join(f'<li><span>{e(x)}</span><em>{e(prop[i]) if parent and prop else ""}</em></li>' for i, x in enumerate(items))
        note = f'<p class="rep">{"Réponse proposée." if prop else "Réponse libre : écoutez, lisez et encouragez."}</p>' if parent else ''
        return consigne or ('Lis, puis écris.' if a['num'] != 101 else 'Lis chaque ligne, puis recopie-la.'), f'<ul class="l">{r}</ul>{note}'
    if t == 'lignes':
        return 'À toi d\'écrire !', '<div class="e">' + ''.join(f'<p>{e(x)}</p>' for x in a['lignes']) + '</div>' + ('<p class="rep">Réponse libre.</p>' if parent else '')
    if t == 'tableau':
        return consigne or 'Remplis le tableau.', '<table class="t"><tr><th></th>' + ''.join(f'<th>{e(c)}</th>' for c in a['colonnes']) + '</tr>' + ''.join(
            f'<tr><td>{e(x)}</td>' + '<td></td>' * len(a['colonnes']) + '</tr>' for x in items) + '</table>' + ('<p class="rep">' + ('R : robot. I : I.A. Discutez-en ensemble : plusieurs réponses se défendent.' if a['num'] == 2 else 'Réponse libre.') + '</p>' if parent else '')
    if t == 'pacte':
        return 'Je coche ce que je promets.', '<ul class="c">' + ''.join(f'<li><u></u><span>{e(x)}</span></li>' for x in items) + '</ul><div class="sig"><p>Ma signature</p><p>Signature de l\'adulte</p></div>'
    if t == 'bd': return 'Ma bande dessinée', '<div class="bd"><i></i><i></i><i></i><i></i></div>'
    return ('Ma carte' if t == 'carte' else 'Mon dessin'), f'<div class="dessin"><p>{e(a.get("legende", ""))}</p></div>'

BLANCS = ('dessin', 'bd', 'carte')

def bande_cartes(a, parent, album):
    f = FAM[a['num']]
    if parent:
        return '<div class="bande bp"><div class="n20"><b>Note</b><span></span><b>/ 20</b></div><p>Vu le</p><p>Signature</p></div>'
    cs = ''.join(f'<div><b>{i}</b><p><strong>{e(f[c])}</strong><small>{GAINS[s]}</small></p></div>' for i, (s, n, c) in enumerate(SORTES, 1))
    return f'<div class="bande ba">{cs}<a href="#a{a["num"]}">Colle-les<br><b>page {album[a["num"]]}</b></a></div>'

def album_page(m, paire, jours, parent):
    """La page « Mes cartes » : neuf places de 63 × 88 mm, la taille exacte des cartes découpées."""
    M, p, cases = MAT[m], PROF_DE[m], []
    for a in paire:
        for i, (s, n, c) in enumerate(SORTES, 1):
            nom = e(FAM[a['num']][c])
            cases.append(f'<div class="place" id="{f"a{a["num"]}" if i == 1 else ""}"><img src="{carte(s, a["num"], l=260, q=76)}"><span>Leçon {a["num"]} · {i}. {nom}</span></div>' if parent else
                         f'<div class="place" id="{f"a{a["num"]}" if i == 1 else ""}"><em>colle ce bord</em><b>{i}</b>{FIL}<strong>{nom}</strong><span>{n}</span><small>Leçon {a["num"]}</small><small>{GAINS[s]}</small></div>')
    centre = f'<div class="place milieu"><img src="{prof(p)}"><strong>{e(PROFS[p]["nom"])}</strong><span>{"Cartes à donner quand elles sont gagnées" if parent else "Bravo pour tes cartes !"}</span></div>'
    if len(paire) == 2: cases.insert(4, centre)
    else: cases += [centre, f'<div class="place milieu"><div class="ets">{ETOILE*3}</div><strong>{e(M["titre"])}</strong><span>{"La matière est finie" if parent else "J\'ai fini la matière !"}</span></div>', '<div class="place idee"><h3>Ma carte inventée</h3><p>Dessine ton animal, sa force et son nom.</p></div><div class="place idee"><h3>Mon meilleur souvenir</h3><p>Ce que j\'ai aimé apprendre :</p></div><div class="place idee"><h3>Mon défi</h3><p>La prochaine fois, je voudrais :</p></div>']
    js = ' et '.join(str(jours[a['num']]) for a in paire)
    return f'<section class="page album" style="--c:{M["couleur"]};--k:{M["clair"]};background-image:url({fond("fond-cartes-" + m)})"><h2>{e(M["titre"])} · Jour{"s" if len(paire) > 1 else ""} {js}</h2><div class="gr">{"".join(cases)}</div></section>'

def lecon(a, jour, total, cl, parent, album, double=False):
    ch = CHAP[a['chap']]
    mid = ch['matiere']; m = MAT[mid]
    p, el = PROF_DE[mid], FAM[a['num']]['eleve']
    titre_ex, ex = exercice(a, parent)
    expl = re.sub(r'&lt;(/?b)&gt;', r'<\1>', html.escape(insec(a['explication']), quote=False))
    voc = ''.join(f'<span><b>{e(x)}</b> {e(y)}</span>' for x, y, *_ in a.get('anglais') or [])
    voc = f'<div class="voc">{voc}</div>' if voc else ''
    mag = ''
    if parent and mid == 'ia' and 'enard' not in a['magique']:
        mag = f'<p class="mag"><b>Phrase à essayer avec une I.A., avec vous :</b> « {e(a["magique"])} »</p>'
    bas = (f'<div class="cons"><b>Conseil au parent</b><p>{e(a["conseil"])}</p>{mag}</div><div class="remq"><b>Ce qui est réussi, ce qu\'on reverra :</b></div>' if parent else '<div class="ecrire"></div>')
    etapes = ''.join(f'<li>{e(x)}</li>' for x in a['etapes'])
    ouvre = lambda c, i='': f'''<section class="page lecon {c} t-{a['type']}" {i} data-num="{a['num']}" data-min="{MINI[cl]/11:.3f}" data-max="{MAXI[cl]/11:.3f}" style="--il:{LIGNES[cl]}mm;--c:{m['couleur']};--k:{m['clair']};background-image:url({fond("fond-lecon-" + mid)})">
<header><div class="jour"><small>Jour</small><b>{jour}</b></div><div class="tt"><small>{e(m['titre'])} · {e(ch['titre'])}</small><h2>{e(a['titre'])}</h2></div><div class="nm"><b>{e(PROFS[p]['nom'])}</b><small>Leçon {a['num']}</small></div></header>'''
    haut = f'''<div class="haut"><img class="im" src="{img(RACINE / a['image'], 640, 400, q=76)}"><p class="app"><b>J'apprends</b> {e(a['apprendre'])}</p><p class="exp">{expl}</p></div>{voc}
<p class="sav"><b>Le savais-tu ?</b> {e(a['savais'])}</p>'''
    vis = f'<div class="elv"><i style="background-image:url({portrait(el)})"></i><b>{e(el)}</b></div>' if el in ELEVES else ''
    quiz = f'''<div class="deux"><div class="quiz"><div class="qt"><h3>{e(titre_ex)}</h3>{vis}</div>{ex}<div class="score"><span>Mes étoiles</span>{ETOILE*3}<span class="fait">Fait le ____ / ____</span></div></div>
<div class="dev"><h3>Mon devoir</h3><ol>{etapes}</ol>{bas}</div></div>'''
    fin = bande_cartes(a, parent, album) + '</section>'
    if not double: return [f'{ouvre("une fin", f"""id="l{a["num"]}" """)}<div class="corps">{haut}{quiz}</div>{fin}']
    # double page : le cours et une grande image, puis le quiz et le devoir
    sc = scene(mid, 'prof', eleve=el) if jour % 2 else scene(mid, 'eleves', SC_ELEVES[mid][jour // 2 % len(SC_ELEVES[mid])], eleve=el)
    suite = 'La suite à la page suivante' if parent else 'Au quiz, page suivante !'
    return [f'''{ouvre("cours", f"""id="l{a["num"]}" """)}<div class="corps">{haut}{sc}</div></section>''',
            f'{ouvre("fin ex")}<div class="corps">{quiz}</div>{fin}']

# ---------------------------------------------------------------- autres pages
def couverture(cl, parent):
    return figma(f'couverture-{"parent" if parent else "eleve"}-{cl or "complet"}', classe='couv')

def mode_emploi(cl, parent, n):
    return figma(f'mode-d-emploi-{"parent" if parent else "eleve"}', f'<p class="nb">Ce carnet de {CLASSES[cl][0]} contient {n} leçons, soit {n} jours de découverte.</p>')

def regle(cl, parent):
    f = SCENES / 'eleves/eleves-ecriture.jpg'
    return figma('1-jour-1-cours', f'<div class="scene petite" style="background-image:url({img(f, 600, 600)})"></div>' if f.exists() else '')

def suivi(groupes, jours):
    l = ''.join(f'''<div class="su" style="--c:{MAT[m]['couleur']};--k:{MAT[m]['clair']}"><img src="{prof(PROF_DE[m])}"><b>{e(MAT[m]['titre'])}</b><p>{''.join(f'<a href="#l{a["num"]}">{jours[a["num"]]}</a>' for a in ls)}</p></div>''' for m, ls in groupes)
    return figma('tableau-de-suivi', f'<div class="pan sus {"serre" if max(len(x) for _, x in groupes) > 20 or len(groupes) > 20 else ""}">{l}<div class="lég"><span>En jaune : j\'ai lu</span><span>En vert : quiz et devoir faits</span><span>Une étoile : 3 étoiles au quiz</span></div></div>')

def ouverture(m, ls, jours, cl, parent):
    M = MAT[m]
    if len(ls) > 22:  # beaucoup de leçons : on montre les chapitres et leurs jours
        ch = {}
        for a in ls: ch.setdefault(a['chap'], []).append(a)
        li = ''.join(f'<li><a href="#l{x[0]["num"]}"><b class="lg">{jours[x[0]["num"]]}{f" à {jours[x[-1]["num"]]}" if len(x) > 1 else ""}</b>{e(CHAP[c]["titre"])}</a></li>' for c, x in ch.items())
        n = len(ch); tit = 'Mes chapitres, jour par jour'
    else:
        li = ''.join(f'<li><a href="#l{a["num"]}"><b>{jours[a["num"]]}</b>{e(a["titre"])}</a></li>' for a in ls); n = len(ls); tit = 'Mes leçons, jour par jour'
    im = img(CARTES / f'magie-{m}-r.jpg', 410, 572, gris=not parent, q=80)
    return figma(f'ouverture-{m}', f'''{scene(m, classe="grande") if (SCENES / f"profs/{m}.jpg").exists() else ""}<div class="omg {'' if parent else 'vide'}"><img src="{im}">{'' if parent else '<p>À gagner ! Finis toutes les leçons, puis <span style="white-space:nowrap">colle-la</span> ici.</p>'}</div>
<div class="opan" style="--c:{M['couleur']};--k:{M['clair']}"><div class="bul">{e(M['presentation'])}</div><h3>{tit}</h3><ol class="{'long' if n > 6 else ''}">{li}</ol><div class="env"><h3>Mes idées avant de commencer</h3><p>Ce que je sais déjà :</p><p>Ce que je voudrais savoir :</p></div></div>''', 'ouv').replace('<section ', f'<section id="m-{m}" ', 1)

def diplomes(cl, groupes, suivante):
    """Livre du parent : les vrais diplômes de l'application, un par feuille en A4 couché, verso vide pour les détacher."""
    N, d = CLASSES[cl][0], SCENES / 'diplomes'
    blanc = '<section class="page couche vide"></section>'
    li = ''.join(f'<li><u></u>{e(MAT[m]["titre"])}<small>{len(ls)} leçon{"s" if len(ls) > 1 else ""}</small></li>' for m, ls in groupes)
    aide = f'''<div class="pan guide"><div class="bloc"><h3>Quand donner un diplôme ?</h3><p>Quand <b>toutes les leçons de la matière</b> sont faites. Écrivez le prénom, la moyenne des notes, la date, puis signez. Chaque diplôme est seul sur sa feuille : son dos est vide, vous pouvez le détacher ou l'imprimer à part, en A4 couché.</p></div>
<div class="bloc or"><h3>Le grand diplôme de {N}</h3><p>Quand toutes les matières sont finies, faites la moyenne des notes et choisissez <b>un seul</b> grand diplôme :</p><div class="med"><span style="--m:#F2B51D"><b>Or</b>à partir de 16 / 20</span><span style="--m:#AEB8C6"><b>Argent</b>à partir de 12 / 20</span><span style="--m:#C98548"><b>Bronze</b>en dessous de 12 / 20</span></div></div>
<div class="bloc"><h3>Les {len(groupes)} diplômes de matière</h3><ul>{li}</ul></div>{scene(None, "eleves", "bravo", "Zoé")}</div>'''
    pages = [f'<section class="page fig" style="background-image:url({fond("diplomes-parent")})"><span class="rub">À remplir au stylo, à détacher et à offrir</span>{aide}</section>']
    if suivante % 2 == 0: pages.append('<section class="page vide"></section>')  # le premier diplôme tombe sur une page de droite
    for x in [m for m, _ in groupes] + ['grand-or', 'grand-argent', 'grand-bronze']:
        pages += [f'<section class="page couche dpl"><img src="{img(d / f"{cl}-{x}.jpg", 1684, 1191, q=84)}"></section>', blanc]
    return pages

def mes_diplomes(cl, groupes):
    """Livre de l'élève : une page pour cocher ou coller ses diplômes, puis le diplôme souvenir de la classe."""
    N = CLASSES[cl][0]
    li = ''.join(f'<div style="--c:{MAT[m]["couleur"]};--k:{MAT[m]["clair"]}"><img src="{prof(PROF_DE[m])}"><p><b>{e(MAT[m]["titre"])}</b><small>Le</small></p><u></u></div>' for m, ls in groupes)
    med = ''.join(f'<span style="--m:{c}">{ETOILE}<b>{n}</b></span>' for n, c in (('Or', '#F2B51D'), ('Argent', '#AEB8C6'), ('Bronze', '#C98548')))
    f = SCENES / 'eleves/eleves-bravo.jpg'
    sc = f'<div class="scene haute" style="background-image:url({img(f, 1200, 900, q=78)})"></div>' if f.exists() else ''
    return [f'<section class="page fig" style="background-image:url({fond("mes-diplomes")})"><span class="rub">Coche la case quand tu reçois un diplôme</span><div class="pan mesd"><div class="gd2">{li}</div><div class="grand"><h3>Mon grand diplôme de {N}</h3><div class="med">{med}</div><p>Colle ici une petite photo, ou dessine-toi avec ton diplôme !</p></div></div></section>',
            figma(f'diplome-de-classe-{cl}', f'{sc}<p class="pt">qui a terminé tout son carnet de {N} :<br>les leçons, les quiz et les devoirs de {len(groupes)} matières.</p>', 'gd')]

def lexique():
    r = ''.join(f'<div class="bloc"><h3>{e(x["titre"])}</h3><p>{e(x["texte"])}</p></div>' for x in D['regles'])
    q = -(-len(D['lexique']) // 3)
    l = [''.join(f'<p><b>{e(x["mot"])}</b> {e(x["definition"])}</p>' for x in D['lexique'][i:i+q]) for i in range(0, len(D['lexique']), q)]
    return [figma('lexique-de-l-i-a', f'<div class="pan lex">{"<div class=rg>" + r + "</div>" if i == 0 else ""}<div class="lx">{x}</div>{scene("ia", "prof" if i == 1 else "eleves", eleve="Emma") if i else ""}</div>') for i, x in enumerate(l)]

def notes(k):
    return figma('notes', scene(None, 'eleves', ('peinture', 'cartes', 'lecture')[k % 3], ('Jade', 'Tom', 'Zoé')[k % 3], classe='bas') , 'lib')

# ---------------------------------------------------------------- style
CSS = '''@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
''' + ''.join(f"@font-face{{font-family:{f};font-weight:{w};src:url({(RACINE / f'assets/fonts/{n}-{w}.ttf').as_uri()})}}" for f, n, ws in (('B', 'Baloo2', (600, 700, 800)), ('Nu', 'Nunito', (400, 600, 700, 800))) for w in ws) + '''
html{-webkit-print-color-adjust:exact}body{font:400 11pt/1.36 Nu,sans-serif;color:#22283A}b,strong{font-weight:800}ul,ol{list-style:none}a{color:inherit;text-decoration:none}
h1,h2,h3,h4{font-family:B;font-weight:800;line-height:1.05;color:#101A3C}small{font-size:.78em}
.page{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;background:#fff;background-size:100% 100%!important}
.pd{position:absolute;bottom:1.9mm;font:700 8.5pt/4.4mm B;color:#101A3C;background:#fff;border:.3mm solid #E0A21B;border-radius:3mm;padding:0 3mm;z-index:5}.page.g .pd{left:16mm}.page.d .pd{right:16mm}
.et{width:1.6em;height:1.6em;fill:#fff;stroke:#E0A21B;stroke-width:1.6;stroke-linejoin:round;vertical-align:middle}
.ok{width:100%;height:100%;display:block;fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
/* leçon */
.lecon{--f:1;padding:9.2mm 10.5mm 0}
.lecon header{height:21mm;color:#fff;display:flex;align-items:center;gap:3mm;padding:0 1.5mm 0 3mm;position:relative}
.jour{width:16mm;height:16mm;border-radius:50%;background:#fff;color:var(--c);text-align:center;font-family:B;line-height:1;padding-top:2.4mm;flex:none}.jour small{display:block;font-size:7.5pt;font-weight:700}.jour b{font-size:17pt;line-height:.95}
.tt{width:113mm;flex:none}.tt small{font-weight:700;font-size:9.5pt;display:block;line-height:1.1;color:#FFE9A8}.tt h2{color:#fff;font-size:21pt;line-height:1.02;text-shadow:0 .4mm 0 #0005}
.nm{font-family:B;line-height:1.1;text-align:center;position:absolute;right:2mm;width:27mm}.nm b{display:block;font-size:13pt}.nm small{background:#fff;color:var(--c);border-radius:3mm;padding:.3mm 2mm;font-size:8.5pt;font-weight:700}
.corps{height:236mm;padding:4mm 0 2.5mm;display:flex;flex-direction:column;gap:calc(2.2mm*var(--f));font-size:calc(11pt*var(--f))}.cours .corps{height:256mm}
.scene{position:relative;flex:1;min-height:0;border-radius:6mm;border:1mm solid #FFC83D;background-size:cover;background-position:center 12%;overflow:hidden}.repli img{position:absolute;bottom:3%;left:50%;transform:translateX(-50%);height:92%}.repli i{position:absolute;right:5%;bottom:8%;width:34mm;height:34mm;border-radius:50%;border:1.2mm solid #fff;background-size:cover}.trio{display:flex;justify-content:center;align-items:center;gap:7mm;padding:3mm}.trio div{height:86%;max-height:70mm;max-width:29%;aspect-ratio:.78;border:1.1mm solid #fff;border-radius:4mm;background:#fff;box-shadow:0 0 0 .5mm #E0A21B;display:flex;flex-direction:column;text-align:center;transform:rotate(-4deg)}.trio div:nth-child(2){transform:none;height:96%}.trio div:nth-child(3){transform:rotate(4deg)}.trio i{flex:1;border-radius:3mm 3mm 0 0;background-size:cover;background-position:center 20%}.trio b{font:800 12pt/6.5mm B;color:#101A3C}.scene.cachee{display:none}
.qt{display:flex;align-items:center;gap:3mm;justify-content:space-between}.elv{flex:none;text-align:center;font:800 9pt/1 B;color:var(--c)}.elv i{display:block;width:12mm;height:12mm;border-radius:50%;border:.7mm solid var(--c);background-size:cover;margin:0 auto .6mm}
.ex .deux{flex-direction:column}.ex .quiz{flex:0 1 auto}.ex .dev{flex:1}.ex .elv i{width:19mm;height:19mm}.ex .elv{font-size:12pt}.ex.t-dessin .quiz,.ex.t-bd .quiz,.ex.t-carte .quiz{flex:1.5}.ex .deux h3{font-size:1.4em}.ex .q li,.ex .c li{padding:1.3mm 0}.ex .c{gap:1.4mm}.ex .l{gap:1mm}.ex .elv{position:absolute;right:3mm;top:-3mm;background:#fff;border-radius:4mm;padding:1mm}.ex .quiz{position:relative}.ex .qt{padding-right:26mm;min-height:22mm}
.im{float:right;width:70mm;height:43.7mm;border-radius:4mm;margin:0 0 2mm 4mm;border:.7mm solid var(--c);object-fit:cover}.cours .im{width:88mm;height:55mm}.haut{display:flow-root}
.app{background:var(--k);border-radius:3mm;padding:1.6mm 3mm;margin-bottom:2mm;overflow:hidden;font-weight:600}.app b,.sav b{font-family:B;color:var(--c);font-size:1.12em;margin-right:1mm}
.exp b{color:var(--c)}.sav{background:#FFF8EC;border:.5mm dashed #E0A21B;border-radius:3mm;padding:1.5mm 3mm}.sav b{color:#9A5B00}
.voc{display:flex;flex-wrap:wrap;gap:1.2mm}.voc span{border:.3mm solid var(--c);border-radius:3mm;padding:.2mm 2mm;font-size:.94em;background:#fff}.voc b{color:var(--c)}
.deux{display:flex;gap:4mm;flex:1;min-height:0}.quiz,.dev{border-radius:4mm;padding:2.6mm 3.4mm;display:flex;flex-direction:column;min-width:0}.quiz{flex:1.12;border:.6mm solid var(--c);background:#fff}.dev{flex:1;background:var(--k);border:.6mm solid #fff}
.deux h3{color:var(--c);font-size:1.24em;margin-bottom:1.2mm;line-height:1.1}
.q{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}.q li{display:flex;gap:2mm;align-items:center;line-height:1.2;border-bottom:.2mm solid var(--k);padding:.7mm 0}.q li span{flex:1}
.vf{flex:none;display:flex;gap:1.6mm}.vf i{font:700 .9em B;text-align:center;width:2.4em;color:#444}.vf u,.c u,.contrat u{display:block;width:5mm;height:5mm;border:.5mm solid var(--c);border-radius:1.2mm;margin:0 auto;background:#fff;text-decoration:none}
.vf i.bon{color:#1B7F3B}.vf i.bon u,.c u.bon{background:#1F8E44;border-color:#1F8E44}.c u.mal{border-color:#C8453A}.ok.non{stroke:#C8453A;stroke-width:3}
.c{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}.c li{display:flex;gap:2.4mm;align-items:center;line-height:1.2}.c u{flex:none;margin:0}
.rep{color:#1B7F3B;font-weight:700;font-size:.88em;margin-top:1mm}
.l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}.l li{display:flex;gap:2mm;align-items:flex-end;line-height:1.2;min-height:var(--il)}.l li span{max-width:62%;font-weight:700}.l em{flex:1;border-bottom:.35mm dotted #777;min-height:5mm;font-style:normal;font-weight:700;color:#1B7F3B;font-size:.96em;line-height:1.12}
.e{flex:1;display:flex;flex-direction:column}.e p{flex:1;border-bottom:.3mm dotted #777;min-height:var(--il);line-height:1.15;font-weight:600}
.t{width:100%;border-collapse:collapse;flex:1}.t td,.t th{border:.35mm solid var(--c);padding:1mm 1.6mm;line-height:1.15;background:#fff}.t th{background:var(--k);font-family:B}.t td+td{min-width:9mm}
.dessin{flex:1;border:.5mm dashed var(--c);border-radius:3mm;min-height:44mm;padding:1.5mm 3mm;background:#fff}.dessin p{font-size:.92em;color:#666}.bd{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:2mm;min-height:50mm}.bd i{border:.6mm solid #101A3C;border-radius:1.5mm}
.sig{display:flex;gap:4mm;margin-top:2mm}.sig p{flex:1;border-top:.3mm solid #777;margin-top:8mm;font-size:.8em;text-align:center;color:#555}
.score{display:flex;align-items:center;gap:1mm;font:700 .92em B;color:#101A3C;padding-top:1.4mm}.score .et{width:6.4mm;height:6.4mm}.score .fait{margin-left:auto;font-size:.9em;white-space:nowrap}
.dev ol{counter-reset:s}.dev li{counter-increment:s;position:relative;padding-left:1.75em;line-height:1.24;margin-bottom:1mm}.dev li:before{content:counter(s);position:absolute;left:0;top:0;width:1.6em;height:1.6em;border-radius:50%;background:var(--c);color:#fff;font:700 .82em/1.72em B;text-align:center}
.ecrire{flex:1;min-height:calc(2*var(--il) + 1mm);margin-top:1mm;background:#fff;border-radius:2.5mm;background-image:repeating-linear-gradient(#fff 0 calc(var(--il) - .35mm),#9aa3b8 calc(var(--il) - .35mm) var(--il))}
.cons{margin-top:1.4mm;background:#fff;border-radius:2.5mm;border-left:1.4mm solid #1F8E44;padding:1.6mm 2.6mm;line-height:1.24;font-size:max(10.8pt,.84em)}.cons>b{font-family:B;color:#1B7F3B;font-size:1.08em}.mag{margin-top:1mm;font-size:.92em;color:#444}
.bande{height:18.5mm;display:flex;gap:2.5mm}.ba{border:.6mm dashed var(--c);border-radius:4mm;padding:1.4mm 2mm;align-items:center;background:#fff}.ba div{flex:1;display:flex;gap:1.6mm;align-items:center;min-width:0}.ba div>b{flex:none;width:7.5mm;height:7.5mm;border-radius:50%;background:var(--c);color:#fff;font:800 12pt/8.2mm B;text-align:center}.ba p{line-height:1.05;min-width:0}.ba strong{display:block;font:700 10.4pt/1.05 B;color:#101A3C}.ba small{font-size:8.6pt;color:#555;display:block;line-height:1.1}.ba a{flex:none;background:var(--c);color:#fff;border-radius:3mm;padding:1.6mm 2.6mm;font:700 9pt/1.15 B;text-align:center}
.bp{border:.6mm solid #1F8E44;border-radius:4mm;background:#F2FBF4;padding:2mm 5mm 3.5mm;align-items:flex-end;gap:7mm}.n20{display:flex;align-items:flex-end;gap:1.5mm;font:800 16pt/1 B;color:#1B7F3B}.n20 span{width:20mm;border-bottom:.5mm solid #1F8E44;height:10mm}.bp p{flex:1;font:700 11pt/1 B;border-bottom:.3mm dotted #555;color:#444}
.remq{flex:1;margin-top:2mm;min-height:21mm;border-radius:2.5mm;padding:1mm 2mm;font-size:.88em;background:repeating-linear-gradient(#fff 0 7.65mm,#b9c0d0 7.65mm 8mm)}.remq b{font-family:B;color:var(--c);background:#fff}
.album h2{position:absolute;right:12mm;top:7.500mm;font-size:15pt;color:#101A3C;background:#ffffffd0;border-radius:4mm;padding:1.2mm 4mm .6mm}.gr{position:absolute;top:20.5mm;left:9.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;gap:2mm 1mm}
.place{position:relative;width:63mm;height:88mm;border:.5mm dashed var(--c);border-radius:3mm;background:linear-gradient(#fff 60%,var(--k));display:flex;flex-direction:column;align-items:center;text-align:center;padding:4mm 3mm 4mm 8mm}.place>b{width:12mm;height:12mm;border-radius:50%;background:var(--c);color:#fff;font:800 18pt/13mm B}.fil{width:29mm;height:29mm;margin:auto;fill:var(--k);stroke:var(--c);stroke-width:.45;stroke-dasharray:1.2 1;stroke-linejoin:round}.place strong{font:800 14pt/1.05 B;color:var(--c)}.place span{font-weight:700;font-size:10pt}.place small{font-size:9.6pt;color:#555;line-height:1.2}
.place em{position:absolute;left:0;top:0;bottom:0;width:5mm;border-right:.3mm dashed var(--c);writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;font:700 7.5pt/5mm B;color:var(--c);border-radius:0 2.5mm 2.5mm 0;background:var(--k);border-right:0;border-left:.3mm dashed var(--c)}
.place>img{height:73mm;width:52.4mm;border-radius:2.6mm;object-fit:contain}.place:has(>img){padding:3mm 2mm 2mm;justify-content:space-between}.place:has(>img) span{font:700 9pt/1.05 B;color:#101A3C}.place.milieu{border:.8mm solid #FFC83D;background:#ffffffc8;padding:3mm;justify-content:center;gap:2mm}.milieu>img{height:58mm}.milieu .et{width:14mm;height:14mm}.place.idee{padding:4mm;background:#fff;text-align:left;align-items:flex-start}.idee h3{color:var(--c);font-size:13pt}.idee p{font-size:9pt;color:#555;margin-top:1mm}
/* pages venues de Figma */
.fig>span,.dip>span{position:absolute}.nb{position:absolute;left:14mm;right:14mm;top:278.5mm;text-align:center;font:700 12pt B;color:#101A3C}
.scene.petite{position:absolute;left:13.55mm;top:52.5mm;width:50.8mm;height:50.8mm;border-radius:6mm}.scene.haute{position:absolute;left:32mm;right:32mm;top:18.5mm;height:75mm;z-index:1}
.pan{position:absolute;left:12.8mm;right:12.8mm;top:52.4mm;height:231mm;padding:4mm 5mm}
.opan{position:absolute;left:13.6mm;top:165.2mm;width:182.8mm;height:118.4mm;padding:4mm 6mm;display:flex;flex-direction:column;gap:2mm}.opan h3{color:var(--c);font-size:16pt}.bul{text-align:center;font:600 14pt/1.2 B;color:#101A3C;background:var(--k);border-radius:4mm;padding:2mm 4mm}
.opan ol{font:700 15pt/1.1 B;display:flex;flex-direction:column;gap:1.6mm;color:#101A3C}.opan ol.long{display:grid;grid-template-columns:1fr 1fr;gap:1.3mm 5mm}.opan ol a{display:flex;align-items:center;gap:2mm}.opan ol b{flex:none;min-width:1.9em;height:1.9em;border-radius:1em;background:var(--c);color:#fff;text-align:center;font:700 .86em/2.06em B}.opan ol b.lg{padding:0 .7em}
.env{flex:1;min-height:0;border:.6mm dashed var(--c);border-radius:4mm;padding:2.5mm 5mm;overflow:hidden;display:flex;flex-direction:column}.env p{font:700 12pt/10mm B;flex:1;min-height:0;background:repeating-linear-gradient(#0000 0 9.7mm,#8d93a5 9.7mm 10mm)}
.omg{position:absolute;left:126mm;top:59.6mm;width:63mm;height:88.1mm}.omg img{width:63mm;height:88mm;border-radius:3mm;display:block}.omg.vide img{outline:.7mm dashed #101A3C;outline-offset:-.7mm}.omg p{position:absolute;left:5mm;right:5mm;top:33mm;background:#ffffffee;border-radius:4mm;padding:3mm;text-align:center;font:800 13pt/1.12 B;color:#101A3C}
/* pages générales */
.sec{padding:11mm 15mm;background:#FFF8EC}.tete{background:#101A3C;border-radius:6mm;color:#fff;padding:5mm 8mm;margin-bottom:6mm}.tete h2{color:#FFD873;font-size:27pt}.tete p{font:700 12pt B}
.bloc{background:#fff;border-radius:5mm;padding:4mm 6mm;margin-bottom:5mm;border:.5mm solid #F0D9AE}.bloc h3{color:#EA5B1F;font-size:15pt;margin-bottom:1.5mm}.bloc.or{background:#FFEFC9;border-color:#E0A21B}
.et5>div{display:flex;gap:4mm;align-items:center;margin-bottom:5.5mm;font-size:12pt;padding-right:42mm}.et5>div>b,.gains b{flex:none;width:12mm;height:12mm;border-radius:50%;background:#EA5B1F;color:#fff;font:800 19pt/13mm B;text-align:center}.et5 strong{display:block;font:800 14pt/1.1 B;color:#101A3C}.rk{position:absolute;right:15mm;top:50mm;height:74mm}
.gains{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}.gains li{text-align:center;font-size:9.5pt;line-height:1.2}.gains b{display:block;margin:0 auto 1mm;background:#101A3C;color:#FFD873}.gains strong{display:block;font:800 11.5pt B}
.porte{display:flex;gap:6mm;align-items:center;font-size:12pt}.porte svg{width:38mm;flex:none}.pied2{text-align:center;font:700 12pt B;color:#101A3C}
.su{display:flex;align-items:center;gap:2.5mm;border-left:1.6mm solid var(--c);border-radius:2.5mm;padding:.6mm 2mm;background:linear-gradient(90deg,var(--k),#fff)}.su img{height:9.5mm;width:7.5mm;object-fit:contain}.su b{width:42mm;font:800 11.5pt/1 B;color:#101A3C}.su p{flex:1;display:flex;flex-wrap:wrap;gap:1.2mm}.su a{width:8.2mm;height:8.2mm;border-radius:50%;border:.45mm solid var(--c);text-align:center;font:700 9.5pt/7.8mm B;color:#444;background:#fff}
.sus{display:flex;flex-direction:column;justify-content:space-evenly}.serre .su{padding:.2mm 2mm;gap:2mm}.serre .su img{height:8mm;width:6.5mm}.serre .su b{width:40mm;font-size:11pt}.serre .su a{width:7.2mm;height:7.2mm;font-size:8.5pt;line-height:6.8mm}.serre .su p{gap:.7mm}.lég{display:flex;justify-content:space-between;font:700 10.5pt B;color:#101A3C}
@page paysage{size:297mm 210mm;margin:0}.couche{page:paysage;width:297mm;height:210mm}.dpl img{width:297mm;height:210mm;display:block}
.scene.grande{position:absolute;left:13.5mm;top:57mm;width:105mm;height:100mm}
.guide{font-size:13pt;line-height:1.3;display:flex;flex-direction:column;gap:4mm;justify-content:space-evenly}.guide .scene{background-position:center 25%}.guide .bloc{margin:0;padding:3mm 5mm}.guide ul{display:grid;grid-template-columns:1fr 1fr;gap:1.7mm 6mm;font:700 12.5pt/1.1 B}.guide li{display:flex;align-items:center;gap:2.5mm}.guide li u{flex:none;width:5mm;height:5mm;border:.5mm solid #EA5B1F;border-radius:1.2mm}.guide li small{margin-left:auto;color:#666;font-size:10pt}
.med{display:flex;gap:4mm;margin-top:3mm}.med span{flex:1;text-align:center;border:1mm solid var(--m);border-radius:5mm;background:#fff;padding:2.5mm 1mm 1.5mm;font:700 12pt/1.15 B;color:#101A3C}.med b{display:block;font-size:19pt}.med .et{width:15mm;height:15mm;stroke:var(--m)}
.mesd{display:flex;flex-direction:column;gap:4mm}.gd2{display:grid;grid-template-columns:repeat(3,1fr);gap:2.2mm;flex:0 0 auto}.gd2>div{display:flex;align-items:center;gap:2mm;background:var(--k);border:.5mm solid var(--c);border-radius:4mm;padding:1.2mm 2mm;height:19mm}.gd2 img{width:11mm;height:15mm;object-fit:contain}.gd2 p{flex:1;line-height:1}.gd2 b{display:block;font:800 11pt/1.02 B;color:#101A3C}.gd2 small{display:block;margin-top:2mm;border-bottom:.3mm dotted #777;color:#666;font-size:8.5pt}.gd2 u{width:8mm;height:8mm;border:.7mm solid var(--c);border-radius:2mm;background:#fff}
.grand{flex:1;min-height:0;border:.7mm dashed #E0A21B;border-radius:6mm;background:#FFF8EC;padding:4mm 6mm}.grand h3{text-align:center;color:#EA5B1F;font-size:19pt}.grand p{text-align:center;font:700 12pt B;color:#666;margin-top:3mm}
.notes{flex:1;border:.6mm dashed #E0A21B;border-radius:6mm;padding:4mm 6mm;background:repeating-linear-gradient(#fff 0 9.7mm,#b9c0d0 9.7mm 10mm)}.notes h3{color:#EA5B1F;background:#fff;display:inline-block;padding-right:4mm;font-size:14pt}
.gd .pt{position:absolute;left:24mm;right:24mm;top:184mm;text-align:center;font:700 17pt/1.2 B;color:#101A3C}.gd .aide{position:absolute;left:24mm;right:24mm;top:270.500mm;text-align:center;font-size:10pt;font-weight:700;color:#1B7F3B}
.lex{display:flex;flex-direction:column;gap:4mm;font-size:13pt;line-height:1.28}.rg{display:grid;grid-template-columns:repeat(6,1fr);gap:2.5mm}.rg .bloc{grid-column:span 2;padding:2.5mm 3.5mm;font-size:11pt;margin:0}.rg .bloc:nth-child(n+4){grid-column:span 3}.rg h3{font-size:13pt;margin:0}.lx p{margin-bottom:2.6mm}.lx b{color:#B4460F;font-family:B;font-size:1.08em}
.lib .bas{position:absolute;left:18mm;right:18mm;bottom:19mm;height:88mm}
/* planches */
.pl{background:#fff}.pl .ca{position:absolute;width:66mm;height:91mm;background:#E3B03A}.pl .ca img{position:absolute;left:1.5mm;top:1.5mm;width:63mm;height:88mm;border-radius:4.2mm;display:block}.pl .ca span{position:absolute;z-index:2;left:0;right:0;bottom:-1.2mm;text-align:center;font:800 5.6pt/2.4mm Nu;color:#2B1D00}.pl .ca .dc{position:absolute;left:0;top:0;width:66mm;height:91mm;z-index:1;overflow:visible}.pl .ca .ci{position:absolute;z-index:3;left:7mm;top:-1.55mm;width:7mm;height:3.1mm;background:#fff;border-radius:1.55mm;padding:.2mm 1mm}
.pl .tr{position:absolute;background:#101A3C}.pl .coin{position:absolute;top:2mm;left:0;right:0;text-align:center;font:700 7pt B;color:#667}.pl .rp{position:absolute;width:5mm;height:5mm}
.rub{left:20mm;right:20mm;top:39.1mm;text-align:center;font:700 5.76mm/1.2 B;color:#fff}.cons5{display:grid;gap:3.4mm;margin-top:3mm;font-size:11.5pt}.cons5 .bloc{margin:0;padding:2.6mm 5mm}.pan .dec{height:92mm;margin-top:2mm}
'''

JS = '''()=>{const mm=96/25.4,r={ajuste:[],serre:[],coupe:[]};
document.querySelectorAll('.lecon').forEach(p=>{const c=p.querySelector('.corps'),d=c.querySelector('.deux'),h=c.querySelector('.haut'),sc=c.querySelector('.scene');
 const T=p.querySelector('.tt'),h2=p.querySelector('h2');let t=21;while(T.offsetHeight>16.2*mm&&t>13){t-=.5;h2.style.fontSize=t+'pt'}
 const plein=()=>c.scrollHeight>c.clientHeight+1||(d&&[...d.children].some(x=>x.scrollHeight>x.clientHeight+1))||(sc&&sc.offsetHeight<(f>min+.03?62:0)*mm);
 const min=+p.dataset.min;let f=+(p.dataset.max);p.style.setProperty('--f',f);while(plein()&&f>min){f=Math.max(min,f-.02);p.style.setProperty('--f',f.toFixed(3))}
 if(sc&&sc.offsetHeight<26*mm)sc.classList.add('cachee');
 r.ajuste.push([+p.dataset.num,+f.toFixed(3)]);if(plein())r.serre.push(+p.dataset.num);if(sc)r.scenes=(r.scenes||[]).concat(Math.round(sc.offsetHeight/mm))});
document.querySelectorAll('.opan').forEach(p=>{const o=p.querySelector('ol'),v=p.querySelector('.env');let s=15;v.style.display='none';while(p.scrollHeight>p.clientHeight+1&&s>9){s-=.3;o.style.fontSize=s+'pt'}
 r.titres=Math.min(r.titres||99,s);v.style.display='';if(v.offsetHeight<34*mm)v.remove()});
document.querySelectorAll('.page').forEach((p,i)=>{const P=p.getBoundingClientRect();
 p.querySelectorAll('*').forEach(x=>{if(x.closest('svg')||x.closest('.pl'))return;const b=x.getBoundingClientRect();if(!b.width)return;
  let m='';if(b.right>P.right+1||b.left<P.left-1||b.bottom>P.bottom+1||b.top<P.top-1)m='hors page';
  else if(x.scrollWidth>x.clientWidth+2&&x.clientWidth&&getComputedStyle(x).display!='inline')m='large';
  else if(x.matches('.opan,.pan,.place,.ba,.bp,.remq,.bul,.cons')&&x.scrollHeight>x.clientHeight+3)m='haut';
  if(m)r.coupe.push([i+1,m,x.className||x.tagName,x.textContent.slice(0,40)])});
 if(p.matches('.sec')&&!p.matches('.lib')){const bas=Math.max(...[...p.children].filter(x=>!x.matches('.pd')).map(x=>x.getBoundingClientRect().bottom));if(bas>P.bottom-7*mm)r.coupe.push([i+1,'déborde',p.className,Math.round((bas-P.bottom)/mm)])}});
r.places=[...document.querySelectorAll('.place')].map(x=>{const b=x.getBoundingClientRect();return [b.width/mm,b.height/mm,x.matches('.milieu,.idee')?0:1]});
r.pages=document.querySelectorAll('.page').length;
r.reponses=[...document.querySelectorAll('.lecon.fin')]
 .map(p=>[+p.dataset.num,[...p.querySelectorAll('.q li')].map(l=>{const b=[...l.querySelectorAll('i')].map(i=>i.classList.contains('bon'));return b[0]?true:b[1]?false:null})]);
r.cases=[...document.querySelectorAll('.ca')].map(x=>{const b=x.getBoundingClientRect(),P=x.closest('.page').getBoundingClientRect();return [x.dataset.p,x.dataset.f,x.dataset.id,+((b.left-P.left)/mm).toFixed(2),+((b.top-P.top)/mm).toFixed(2),+(b.width/mm).toFixed(2),+(b.height/mm).toFixed(2)]});
return r}'''

def pdf(nom, pages, titre, imprime=True):
    """Écrit la page HTML, la mesure, puis l'imprime en PDF. Rend les mesures."""
    TMP.mkdir(parents=True, exist_ok=True); SORTIE.mkdir(parents=True, exist_ok=True)
    out = []
    for i, p in enumerate(pages, 1):
        cote = 'd' if i % 2 else 'g'
        p = p.replace('class="page ', f'class="page {cote} ', 1)
        if not re.match(r'<section class="page \w (fig couv|fig dos|pl|vide|couche|fig gd)', p): p = p[:-len('</section>')] + f'<div class="pd">{e(titre)} · {i}</div></section>'
        out.append(p)
    h = TMP / f'{nom}.html'
    h.write_text(f'<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>{e(titre)}</title><style>{CSS}</style></head><body>{"".join(out)}</body></html>')
    js = TMP / f'pdf-{nom}.js'
    js.write_text(f'''const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();p.setDefaultTimeout(600000);await p.emulateMedia({{media:'print'}});await p.goto('file://'+process.argv[2],{{waitUntil:'load',timeout:600000}});await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate({JS});if({str(imprime).lower()})await p.pdf({{path:process.argv[3],preferCSSPageSize:true,printBackground:true,tagged:false,timeout:600000}});await b.close();console.log(JSON.stringify(r))}})().catch(e=>{{console.error(e);process.exit(1)}})''')
    s = subprocess.run(['node', str(js), str(h), str(SORTIE / f'{nom}.pdf')], capture_output=True, text=True)
    if s.returncode: raise SystemExit(s.stderr[-2000:])
    r = json.loads(s.stdout.strip().splitlines()[-1])
    if not imprime: return r
    from pypdf import PdfReader
    n = len(PdfReader(SORTIE / f'{nom}.pdf').pages)
    assert n == len(pages) == r['pages'], (n, len(pages), r['pages'])
    return r

def classe(cl):
    age = CLASSES[cl][1]
    ls = [a for a in D['activites'] if a['age'] == f'dès {age} ans']
    groupes = []
    for m in D['matieres']:
        g = sorted((a for a in ls if CHAP[a['chap']]['matiere'] == m['id']), key=lambda a: a['chap'])  # tri stable : l'ordre des données
        if g: groupes.append((m['id'], g))
    assert sum(len(g) for _, g in groupes) == len(ls)
    jours, j = {}, 0
    for _, g in groupes:
        for a in g: j += 1; jours[a['num']] = j
    return ls, groupes, jours

def doubles(cl):
    """Les leçons qui ne tiennent pas sur une page à la taille voulue, dans l'une ou l'autre version : elles ont une double page.
    Quand c'est le cas de la moitié des leçons, toute la classe passe en doubles pages : le carnet est plus régulier."""
    f = TMP / f'doubles-{cl}.json'
    if f.exists() and f.stat().st_mtime > Path(__file__).stat().st_mtime: return set(json.load(open(f)))
    ls, groupes, jours = classe(cl)
    al = {a['num']: 100 for a in ls}; s = set()
    for parent in (False, True):
        s |= set(pdf(f'_mesure-{cl}', [lecon(a, 100, len(ls), cl, parent, al)[0] for a in ls], 'mesure', False)['serre'])
    print(f'{cl} : {len(s)} leçons sur {len(ls)} demandent deux pages', flush=True)
    if len(s) >= len(ls) / 2: s = {a['num'] for a in ls}
    json.dump(sorted(s), open(f, 'w'))
    return s

REPERES = {}
def carnet(cl, parent):
    ls, groupes, jours = classe(cl)
    P = [couverture(cl, parent), mode_emploi(cl, parent, len(ls)), regle(cl, parent), figma('l-equipe-des-professeurs'), figma('les-eleves'), suivi(groupes, jours)]
    album, dbl, coupees = {}, doubles(cl), 0
    for m, g in groupes:
        P.append(ouverture(m, g, jours, cl, parent))
        for i in range(0, len(g), 2):
            paire = g[i:i+2]
            # l'ordre « leçons puis cartes », sauf si une double page tomberait à cheval sur une feuille
            def essai(ordre):
                n, mauvais, pa = len(P) + 1, 0, 0
                for x in ordre:
                    if x == 'c': pa = n; n += 1
                    elif x['num'] in dbl: mauvais += n % 2; n += 2
                    else: n += 1
                return mauvais, pa
            choix = [[*paire, 'c'], ['c', *paire]] + ([[paire[0], 'c', paire[1]]] if len(paire) == 2 else [])
            ordre = min(choix, key=lambda o: essai(o)[0]); mauvais, pa = essai(ordre); coupees += mauvais
            for a in paire: album[a['num']] = pa
            for x in ordre:
                P += [album_page(m, paire, jours, parent)] if x == 'c' else lecon(x, jours[x['num']], len(ls), cl, parent, album, x['num'] in dbl)
    if cl == '6e': P += lexique()
    REPERES[cl, parent] = (len(P), dict(album))  # tout ce qui précède a la même pagination dans les deux versions
    P += diplomes(cl, groupes, len(P) + 2) if parent else mes_diplomes(cl, groupes)
    k = 0
    while (len(P) + 1) % (2 if parent else 4): P.append(notes(k)); k += 1
    N = CLASSES[cl][0]
    P.append(figma(f'dos-{"parent" if parent else "eleve"}', classe='dos'))
    r = pdf(f'carnet-{cl}-{"parent" if parent else "eleve"}', P, f'L\'école de Riko · {N}' + (' · Parent' if parent else ''))
    # contrôle : chaque place de collage fait exactement 63 × 88 mm, et il y en a quatre par leçon
    assert min(f for _, f in r['ajuste']) * 11 >= MINI[cl] - .02
    assert all(abs(w - 63) < .03 and abs(h - 88) < .03 for w, h, _ in r['places']) and sum(c for *_, c in r['places']) == 4 * len(ls), r['places'][:3]
    # contrôles : toutes les leçons, dans l'ordre, et les réponses identiques aux données
    par = {a['num']: a for a in ls}
    assert [n for n, _ in r['reponses']] == [a['num'] for _, g in groupes for a in g] and len(r['reponses']) == len(ls)
    for n, rep in r['reponses']:
        if par[n]['type'] == 'vraifaux': assert rep == (par[n]['reponses'] if parent else [None] * len(par[n]['items'])), n
    f = sorted(x for _, x in r['ajuste'])
    print(f"{cl} {'parent' if parent else 'élève'} : {r['pages']} pages, {len(ls)} leçons, {len(dbl)} en double page ({coupees} à cheval), taille du texte {f[0]*11:.1f} à {f[-1]*11:.1f} pt (moitié ≥ {f[len(f)//2]*11:.1f}), trop pleines {r['serre']}, listes ≥ {r.get('titres', 0):.1f} pt, scènes cachées {sum(x < 26 for x in r.get('scenes', []))}, coupes {len(r['coupe'])} {r['coupe'][:8]}", flush=True)
    return r['pages']

# ---------------------------------------------------------------- planches à découper
def liste_cartes(cl):
    ls, groupes, jours = classe(cl)
    c = []
    for m, g in groupes:
        for a in g:
            for i, (s, n, _) in enumerate(SORTES, 1):
                c.append((f'{s}-{a["num"]}', CARTES / f'{s}-{a["num"]}-r.jpg', CARTES / (f'ultra-{FAM[a["num"]]["element"]}-v.jpg' if s == 'ultra' else f'{s}-{a["num"]}-v.jpg'), f'Leçon {a["num"]} · case {i}'))
    for m, g in groupes:
        c.append((f'magie-{m}', CARTES / f'magie-{m}-r.jpg', CARTES / f'ultra-{FAM[g[0]["num"]]["element"]}-v.jpg', f'Carte magique · {MAT[m]["titre"]}'))
    return c, len(ls), len(groupes)

CISEAUX = '<svg class="ci" viewBox="0 0 34 18"><g fill="none" stroke="#101A3C" stroke-width="2.4" stroke-linecap="round"><circle cx="6" cy="4.200" r="3"/><circle cx="6" cy="13.800" r="3"/><path d="M8.800 5.600L32 14M8.800 12.400L32 4"/></g></svg>'
POINTS = '<svg class="dc" viewBox="0 0 66 91"><rect x="1.5" y="1.5" width="63" height="88" rx="3" fill="none" stroke="#fff" stroke-width=".75"/><rect x="1.5" y="1.5" width="63" height="88" rx="3" fill="none" stroke="#101A3C" stroke-width=".6" stroke-dasharray="2.4 1.5"/></svg>' + CISEAUX
X0, Y0, LC, HC = (210 - 3 * 66) / 2, (297 - 3 * 91) / 2, 66, 91
def planche(cartes, n, total, verso, cl):
    h = ''
    for k, (i, r, v, t) in enumerate(cartes):
        l, c = divmod(k, 3)
        col = 2 - c if verso else c  # retournement sur le bord long : la colonne passe de l'autre côté
        h += f'<div class="ca" data-p="{n}" data-f="{"v" if verso else "r"}" data-id="{i}" style="left:{X0 + col * LC}mm;top:{Y0 + l * HC}mm"><img src="{img(v if verso else r, 410, 572, q=72)}"><span>{e(t)}</span>{"" if verso else POINTS}</div>'
    tr = ''
    for c in range(3):  # traits de coupe hors des cartes, à 1,5 mm du bord de chaque case
        for x in (X0 + c * LC + 1.5, X0 + (c + 1) * LC - 1.5): tr += f'<i class="tr" style="left:{x-.1}mm;width:.2mm;top:{Y0-6}mm;height:5mm"></i><i class="tr" style="left:{x-.1}mm;width:.2mm;top:{297-Y0+1}mm;height:5mm"></i>'
        for y in (Y0 + c * HC + 1.5, Y0 + (c + 1) * HC - 1.5): tr += f'<i class="tr" style="top:{y-.1}mm;height:.2mm;left:{X0-4.5}mm;width:3.8mm"></i><i class="tr" style="top:{y-.1}mm;height:.2mm;left:{210-X0+.7}mm;width:3.8mm"></i>'
    return f'<section class="page pl">{h}{tr}<div class="coin">{CLASSES[cl][0]} · Planche {n} / {total} · {"VERSO (dos des cartes)" if verso else "RECTO (face des cartes)"}</div></section>'

def decouper(cl):
    c, nl, nm = liste_cartes(cl)
    N = CLASSES[cl][0]; T = -(-len(c) // 9)
    aide = [('1. Le papier', 'Prenez du papier épais : 160 à 200 g. Le papier ordinaire marche aussi pour essayer.'),
            ('2. Les réglages', "Format A4, portrait. Échelle <b>100 %</b> ou « Taille réelle » (jamais « Ajuster à la page »). Recto verso, <b>retournement sur le bord long</b>. Couleur, qualité normale."),
            ('3. Un essai d\'abord', "Imprimez les pages 1 à 4. Mesurez une carte : 63 mm de large et 88 mm de haut. Regardez la feuille à la lumière : les bords du dos doivent tomber en face. Un écart de 1 mm est normal, le bord doré est là pour cela."),
            ('4. La découpe', "Découpez en suivant les pointillés, là où vous voyez les petits ciseaux. Les traits noirs au bord de la feuille servent au massicot ou à la règle. Le bord doré autour des cartes s'enlève : il porte le numéro de la leçon et de la case."),
            ('5. Le rangement', f"Rangez les cartes par leçon dans des enveloppes. Donnez-les quand elles sont gagnées : {GAINS['animal'].lower()} pour l'animal, 2 étoiles pour le Végéfruité, le devoir pour la nature, 3 étoiles et le devoir pour l'Ultra Instinct."),
            ('6. Le collage', "Un trait de colle seulement sur le bord gauche : la carte s'ouvre comme une porte, et on peut lire son dos.")]
    P = [f'''<section class="page fig" style="background-image:url({fond('cartes-conseils')})"><span class="rub">63 × 88 mm : la taille mondiale des cartes à collectionner</span><div class="pan"><p class="pied2">{N} : {len(c)} cartes, soit {nl} leçons de 4 cartes et {nm} cartes magiques</p><div class="cons5">{''.join(f'<div class="bloc"><h3>{a}</h3><p>{b}</p></div>' for a, b in aide)}</div><p class="pied2" style="margin-top:5mm">Cartes pour la maison : à imprimer pour son enfant, sans les revendre ni les mettre en ligne.</p></div></section>''',
         f'<section class="page fig" style="background-image:url({fond("cartes-suivi")})"><span class="rub">Coche chaque feuille imprimée</span><div class="pan"><div class="bloc"><div class="su" style="--c:#EA5B1F;--k:#fff;border:0"><p style="gap:3mm">{"".join(f"<a style=width:11mm;height:11mm;font-size:12pt;line-height:10.6mm>{i}</a>" for i in range(1, T + 1))}</p></div></div><div class="bloc or"><h3>Imprimer petit à petit</h3><p>Pas besoin de tout imprimer d\'un coup. La planche n° 1 est aux pages 3 et 4 du fichier, la planche n° 2 aux pages 5 et 6, et ainsi de suite. Une planche contient les cartes d\'environ deux leçons.</p></div>{scene(None, "eleves", "decoupage", "Mei", classe="dec")}</div></section>']
    for n in range(T):
        P += [planche(c[n*9:n*9+9], n + 1, T, v, cl) for v in (False, True)]
    nom = f'cartes-a-decouper-{cl}'
    r = pdf(nom, P, f'L\'école de Riko · {N} · Cartes')
    rec = {(p, i): x for p, f, i, *x in r['cases'] if f == 'r'}; ver = {(p, i): x for p, f, i, *x in r['cases'] if f == 'v'}
    assert len(rec) == len(ver) == len(c) and rec.keys() == ver.keys()
    ec = max(max(abs(210 - x[0] - x[2] - ver[k][0]), abs(x[1] - ver[k][1])) for k, x in rec.items())
    assert ec < .06, ec
    print(f'{nom} : {len(c)} cartes, {T} planches, écart recto verso maximal {ec:.2f} mm, coupes {r["coupe"][:4]}', flush=True)
    pixels(nom, c)

def pixels(nom, c):
    """Preuve sur le PDF : chaque case du recto et sa case en miroir au verso contiennent bien les deux faces de la même carte."""
    import numpy as np
    with tempfile.TemporaryDirectory(dir=TMP) as d:
        subprocess.run(['pdftoppm', '-r', '36', '-f', '3', '-png', str(SORTIE / f'{nom}.pdf'), f'{d}/p'], check=True)
        pg = sorted(Path(d).glob('p-*.png'), key=lambda f: int(f.stem.split('-')[1]))
        k = 36 / 25.4; vig = {}
        def ref(f):
            if f not in vig: vig[f] = np.asarray(Image.open(f).convert('RGB').resize((24, 34), Image.BOX), float)
            return vig[f]
        pire = 0
        for n in range(0, len(c), 9):
            R, V = (Image.open(pg[n // 9 * 2 + z]).convert('RGB') for z in (0, 1))
            for q, x in enumerate(c[n:n+9]):
                l, co = divmod(q, 3)
                for I, col, z in ((R, co, 1), (V, 2 - co, 2)):
                    a, b = X0 + col * LC + 1.5, Y0 + l * HC + 1.5
                    m = np.asarray(I.resize((24, 34), Image.BOX, box=(a*k, b*k, (a+63)*k, (b+88)*k)), float)
                    ec = abs(m - ref(x[z])).mean(); pire = max(pire, ec)
                    # parmi les 9 cartes de la feuille, la bonne doit être la plus proche (deux leçons peuvent avoir le même dos)
                    autres = min((abs(m - ref(y[z])).mean() for y in c[n:n+9] if abs(ref(y[z]) - ref(x[z])).mean() > 2), default=99)
                    assert ec < autres, (nom, x[0], z, ec, autres)
        print(f'   {len(c)*2} cases du PDF comparées aux cartes : toutes au bon endroit (écart moyen maximal {pire:.0f}/255)', flush=True)

def complet():
    from pypdf import PdfReader, PdfWriter
    for parent in (False, True):
        v = 'parent' if parent else 'eleve'
        som = ''.join(f'<li>Carnet de {CLASSES[c][0]} : {len(classe(c)[0])} leçons, {len(classe(c)[1])} matières</li>' for c in CLASSES)
        tot = len(D['activites'])
        pdf('_garde', [couverture(None, parent),
                       f'<section class="page fig" style="background-image:url({fond("grand-carnet")})"><span class="rub">Du CP à la 6e</span><div class="pan"><div class="bloc" style="font:700 17pt/1.7 B;padding:5mm 8mm"><ul>{som}</ul><p style="color:#EA5B1F">En tout : {tot} leçons</p></div><div class="bloc or"><h3>Comment l\'utiliser ?</h3><p>Chaque classe a sa couverture, ses pages numérotées, son tableau de suivi et ses diplômes. Imprime une classe à la fois : c\'est plus léger, et chaque carnet se relie tout seul.</p></div>{scene(None, "eleves", "bravo", "Zoé", classe="dec")}</div></section>'], "L'école de Riko")
        w = PdfWriter(); w.append(PdfReader(SORTIE / '_garde.pdf'), 'Couverture')
        for c in CLASSES: w.append(SORTIE / f'carnet-{c}-{v}.pdf', outline_item=CLASSES[c][0])
        w.compress_identical_objects(remove_identicals=True, remove_orphans=True) if hasattr(w, 'compress_identical_objects') else None
        w.add_metadata({'/Title': "L'école de Riko · carnet complet"})
        f = SORTIE / f'carnet-complet-{v}.pdf'; w.write(f)
        n = len(PdfReader(f).pages); assert n == 2 + sum(len(PdfReader(SORTIE / f'carnet-{c}-{v}.pdf').pages) for c in CLASSES)
        print(f'{f.name} : {n} pages, {f.stat().st_size / 1e6:.0f} Mo', flush=True)
        (SORTIE / '_garde.pdf').unlink()

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('classes', nargs='*'); p.add_argument('--seulement', default='eleve,parent,cartes'); p.add_argument('--complet', action='store_true'); p.add_argument('--tout', action='store_true'); p.add_argument('--legers', action='store_true')
    o = p.parse_args()
    if o.tout: o.classes, o.complet = list(CLASSES), True
    for cl in o.classes:
        n = {v: carnet(cl, v == 'parent') for v in ('eleve', 'parent') if v in o.seulement}
        if len(n) == 2: assert REPERES[cl, True] == REPERES[cl, False]; print(f'{cl} : même pagination élève et parent sur les {REPERES[cl, True][0]} premières pages', flush=True)
        if 'cartes' in o.seulement: decouper(cl)
    if o.complet: complet()
    if o.legers or o.tout:  # versions légères pour l'application : photos allégées, texte intact
        (S / 'livre/legers').mkdir(exist_ok=True)
        for f in sorted(SORTIE.glob('ca*-*.pdf')): subprocess.run([sys.executable, str(Path(__file__).with_name('compresser.py')), str(f), str(S / 'livre/legers' / f.name), '55'], check=True)
