"""Tout ce qui existe déjà et que les livres réutilisent : leçons, série, recettes, pays, cartes, Végé-fruités, voix."""
import functools, json, os, re, unicodedata
from functools import lru_cache
from pathlib import Path
from PIL import Image

ICI = Path(__file__).parent
APPLI = ICI.parents[1]
DEPOTS = APPLI.parent
SITE = DEPOTS / 'l-cole-de-riko'
VF = DEPOTS / 'print-foodie-studio/public/vegefruites'
STOCK = DEPOTS / 'stockvisionai'
# Images tirées des vidéos de leçons (extraire.py) et poses des personnages : dossier de travail.
TRAVAIL = Path(os.environ.get('LIVRES_TRAVAIL', '/tmp/claude-0/s/639580956639/scratchpad'))
EX, AT, PERSO = TRAVAIL / 'ex', TRAVAIL / 'at', ICI / 'perso'
VOIX = APPLI / 'assets/voix'
FONTS = APPLI / 'assets/fonts'


def lire(p):
    return json.loads(Path(p).read_text())


D = APPLI / 'assets/data'
LECONS = {a['num']: a for a in lire(D / 'ia-enfants.json')['activites']}
CARTES = {}
for c in (lambda x: x if isinstance(x, list) else list(x.values()))(lire(D / 'cartes.json')):
    if isinstance(c, dict) and 'num' in c:
        CARTES[c['num']] = c
DEVOIRS = lire(D / 'cartes-devoirs.json')
MISSIONS = {m['id']: m for m in lire(D / 'missions.json')['missions']}
MONDE = lire(D / 'monde.json')
RECETTES = {r['id']: r for r in lire(D / 'recettes.json')}
MIAM = {e['id']: e for e in lire(D / 'miamonde.json')['episodes']}
for _n in (1, 2):
    for _e in lire(APPLI / f'tool/miamonde/s{_n:02}.json')['episodes']:
        MIAM.setdefault(f"m{_n:02}e{_e['n']:02}", {**_e, 'id': f"m{_n:02}e{_e['n']:02}"})
SERIE = {e['id']: e for n in range(1, 13) for e in lire(SITE / f'src/data/serie/s{n:02}.json')}
VOIX_TEXTES = lire(VOIX / 'index.json')
RESS = lire(DEPOTS / 'print-foodie-studio/src/lib/jeux-menu/ressources.json')
FICHES = {p['slug']: p for p in lire(VF / 'fiches-personnages.json')['personnages']}
for _f in FICHES.values():  # Kevin Kiwi parle anglais dans sa fiche : dans les livres en français, sa phrase est traduite
    for _k, _v in _f.items():
        if isinstance(_v, str) and 'outside doesn' in _v:
            _f[_k] = 'Les amis, l’extérieur ne compte pas. C’est l’intérieur qui compte. Croyez-moi.'
HISTOIRES = {h['slug']: h for h in RESS['histoires']}
DEVINETTES = lire(STOCK / 'resources/menu-enfant/devinettes-50.json')
FILMS = set()


def _films(x):
    if isinstance(x, dict):
        if isinstance(x.get('film'), dict) and x['film'].get('chemin') and x.get('id'):
            FILMS.add(x['id'])
        for v in x.values():
            _films(v)
    elif isinstance(x, list):
        for v in x:
            _films(v)


_films(lire(SITE / 'src/data/histoires.json'))
_films(lire(D / 'histoires.json'))
FILMS |= {i for i, e in MIAM.items() if e.get('film')}


def matiere(num):
    im = LECONS[num].get('image')
    return im.split('/')[-2] if im else ''


@functools.lru_cache(None)
def encadree(im):
    """Vrai si l'image extraite est un tableau de cours (photo réduite et titres sur fond crème) et non une illustration pleine page."""
    p = Image.open(im).convert('RGB')
    w, h = p.size
    z = [p.crop(b).resize((1, 1), Image.BOX).getpixel((0, 0)) for b in ((12, 12, 60, 60), (w - 60, 12, w - 12, 60), (12, h - 60, 60, h - 12), (w - 60, h - 60, w - 12, h - 12))]
    return sum(min(c) > 205 for c in z) >= 3


@functools.lru_cache(None)
def scenes(num):
    """Les scènes d'une leçon : [{titre, texte, image, voix}]"""
    f = EX / str(num) / 'scenes.json'
    if not f.exists():
        return []
    d = lire(f)
    dos = Path(d['dossier'])
    if not dos.is_absolute():
        dos = next((b / dos for b in (APPLI, TRAVAIL / 'voix', TRAVAIL) if (b / dos).exists()), APPLI / dos)
    elif not dos.exists():
        dos = next(b / 'tool/lecon-video' / str(num) for b in (APPLI, TRAVAIL / 'voix') if (b / 'tool/lecon-video' / str(num) / 'storyboard.json').exists())
    sb = lire(dos / 'storyboard.json')
    r = []
    for k, s in enumerate(sb['scenes'], 1):
        im = EX / str(num) / f'{k}.jpg'
        v = dos / 'voix' / f"{s['clip']}.mp3"
        r.append({'titre': s.get('chapitre') or '', 'texte': re.sub(r'\s*\[[^\]]*\]\s*', ' ', re.sub('<[^>]+>', '', s.get('texte') or '')).strip(), 'image': (image_lecon(num) if encadree(str(im)) else str(im)) if im.exists() else None, 'voix': str(v) if v.exists() else None})
    for s in r:
        if 'Renardeau' in s['texte']:
            # l'ancien nom de Riko : le texte est corrigé, et la voix qui le dit n'est pas reprise
            s.update(texte=s['texte'].replace('Renardeau', 'Riko').replace('sweat bleu', 'sweat vert'), voix=None)
    return r


def image_lecon(num):
    a = LECONS[num].get('image')
    return str(APPLI / a) if a and (APPLI / a).exists() else None


def carte(num, sorte='carte'):
    p = APPLI / f'assets/cartes/{sorte}-{num}.webp'
    return str(p) if p.exists() else None


def voix(cle):
    p = VOIX / f'{cle}.mp3'
    return str(p) if p.exists() else None


def voix_replique(r):
    if r.get('fichier'):
        p = SITE / 'public/voix-riko' / r['fichier']
        if p.exists():
            return str(p)
    if r.get('existe'):
        return voix(r['existe'])
    return None


def norme(t):
    t = unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


NOMS = {k: v for ligne in '''vitesso=lievre pause=tortue juge-fourmi=fourmi la-fourmi=fourmi virgule=souris-grise zephirine=chauvesouris septembre=hirondelle tire-bouchon=ver quatorze=cloporte
piquante=herisson-feuilles madame-rainette=rainette grenouille=rainette la-grenouille=rainette boum=tambour droit=pantin petit-grain=grain nabou=scribe kuri=berger nina=marchande nebou=pharaon le-dixieme=crocodile athena=grecque chrysis=grecque
bran=forgeron titus=soldat perrine=paysanne frere-anselme=moine leonard=inventeur gustave=mecanicien le-jardinier=jardinier raymond=mouette ginette=mouette-rouge mado=mouette gaston=poisson berthe=poisson-dame marius=pecheur
chef=brigand le-chef=brigand treizieme=treizieme professeur-plouf=savant mamie-rosee=mamie theodore=vase le-vase=vase germaine=poussiere la-borne=borne piquou=herisson violette=yaourt zara=courgette aguacata=avocat leontine=lentille chicho=poischiche
reflet=miroir petit-brouillard=brouillard ploc=goutte-bleue la-goutte=goutte-bleue goutte-grise=perle dame-de-fer=tour-fer petite-histoire=livre capitaine-radis=radis monsieur-poulpe=poulpe le-boudeur=boudeur le-comte=brumeux comte-brumeux=brumeux le-comte-brumeux=brumeux
la-brume=brumeux dame-tempete=tempete roi-caillasse=caillasse le-roi-caillasse=caillasse princesse-solene=solene la-princesse=solene la-princesse-solene=solene le-roi=roi le-bijoutier=bijoutier la-couronne=couronne ama=grandmere-ama oum=homme-oum la-mouche=mouche le-pigeon=pigeon le-cheval=cheval
riko=riko carotin=carotte plume=souris bruno=ours lupo=loup flore=faon cannelle=ecureuil baptiste=castor pico=herisson pixel=chat barnabe=blaireau dormette=marmotte laina=mouton rocky=raton fraisie=fraise citronella=citron myrtillou=myrtille
tomatina=tomate potiron=citrouille pommeline=pomme aubergina=aubergine orangine=orange poirella=poire broco=brocoli pisette=petitpois champi=champignon
vanne=robinet grande-aiguille=horloge petite-aiguille=horloge tournesols=tournesol bouteille=bidon chronometre=chrono amis-filles=emma amis-garcons=tom rouge=goutte-rouge bleu=goutte-bleue biscuit=gateau'''.splitlines() for k, v in (x.split('=') for x in ligne.split())}
POSES = {}
for f in os.listdir(AT):
    m = re.match(r'perso-(.+)-(explique|moi|montre|reflechit|salut|victoire)\.webp$', f)
    if m:
        POSES.setdefault(m[1], {})[m[2]] = str(AT / f)
DECOUPES = {f.stem: str(f) for f in PERSO.glob('*.webp')}
MANQUANTS = {}


@lru_cache(None)
def ident(nom):
    n = norme(nom)
    for c in (n, re.sub(r'^(le|la|l|les|un|une|petit|petite|madame|monsieur|vieux|vieille)-', '', n)):
        if c in NOMS:
            return NOMS[c]
        if c in POSES or c in DECOUPES:
            return c
    for mot in n.split('-'):
        if len(mot) > 3 and (mot in NOMS or mot in POSES or mot in DECOUPES):
            return NOMS.get(mot, mot)
    MANQUANTS[nom] = MANQUANTS.get(nom, 0) + 1
    return None


def perso(nom, texte='', i=0):
    """L'image détourée d'un personnage, avec la pose qui va avec sa phrase."""
    q = nom if nom in POSES or nom in DECOUPES else ident(nom)
    if q is None:
        return None
    if q in POSES:
        p = POSES[q]
        if '!' in texte:
            v = ['victoire', 'salut'][i % 2]
        elif '?' in texte:
            v = 'reflechit'
        elif len(texte) > 90:
            v = 'explique'
        else:
            v = ['moi', 'montre', 'salut'][i % 3]
        return p.get(v) or next(iter(p.values()))
    return DECOUPES[q]


def vf(slug, emotion=None):
    if emotion:
        p = VF / f'expressions/{slug}-{emotion}.webp'
        if p.exists():
            return str(p)
    p = VF / f'personnages/{slug}.webp'
    return str(p) if p.exists() else None


def decor(nom):
    p = AT / nom
    return str(p) if p.exists() else str(AT / 'decor-foret-printemps.jpg')


TEXTES = ICI / 'textes'


def lignes(nom):
    return [l.split(' | ') for l in (TEXTES / nom).read_text().splitlines() if l.strip() and l[0] != '#']


def metiers():
    r = []
    for l in (TEXTES / 'metiers.txt').read_text().splitlines():
        if not l or l[0] == '#':
            continue
        if l[0] == '=':
            t, d, f = l[2:].split(' | ')
            r.append({'titre': t, 'debut': d, 'fin': f, 'gens': []})
        else:
            m, p = l.rsplit(' | ', 1)
            r[-1]['gens'].append((m, p))
    return r
