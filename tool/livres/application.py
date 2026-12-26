"""Range la bibliothèque dans l'application : python3 application.py <dossier des livres fabriqués> [<commit où sont les .livre>]

Écrit assets/data/bibliotheque.json (le catalogue) et assets/bibliotheque/<id>.webp (les petites couvertures). Les pages et les
sons restent en ligne : l'application va chercher un .livre à la fois, avec sa taille et son empreinte (docs/TAILLE-APPLICATION.md).
Le <commit> est celui où en-ligne/bibliotheque/ contient tous les livres ; sans lui, on garde l'adresse déjà écrite."""
import json, re, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

ICI = Path(__file__).parent
APPLI = ICI.parents[1]
SORTIE = APPLI / 'assets/data/bibliotheque.json'
COUV = APPLI / 'assets/bibliotheque'
DEPOT = 'https://raw.githubusercontent.com/braindcode1/App-flutter-renardo/'
FAMILLES = {
    'histoires': ('Histoires', 'saga super-heros manga bd vegefruites enquetes princesses'),
    'contes': ('Contes, fables et poèmes', 'contes fables poesie'),
    'chansons': ('Chansons', 'chansons'),
    'cantine': ('Cuisine', 'miamonde menus aliments'),
    'monde': ('Le monde', 'amis monde carnets langues-monde cultures france'),
    'apprendre': ('Apprendre', 'maths langues sciences nature histoire metiers arts emotions ia religions mega dico dico-langues elections facile'),
    'jeux': ('Jeux et coloriages', 'jeux coloriages'),
}
SORTES = dict(zip(' '.join(v for _, v in FAMILLES.values()).split(), (
    'Saga', 'Super-héros', 'Manga', 'BD', 'Végé-fruités', 'Enquête', 'Princesses', 'Conte', 'Fable', 'Poème', 'Chanson', 'Cuisine', 'Menu', 'Aliment', 'Amis du monde', 'Voyage', 'Carnet', 'Langue', 'Fête', 'France',
    'Nombres', 'Mots', 'Sciences', 'Nature', 'Histoire', 'Métier', 'Arts', 'Émotions', 'I.A.', 'Religions', 'Méga livre', 'Dictionnaire', 'Langues', 'Élections', 'C’est facile !', 'Jeux', 'Coloriage')))


# l'image d'un mot, quand elle ne porte pas son nom
IMAGES = {'asperge': 'asperge-verte', 'haricot': 'haricot-plat', 'tomate': 'tomate-ronde', 'biscuit': 'biscuit-sec', 'fromage': 'fromage-de-chevre', 'melon': 'melon-cantaloup', 'radis': 'radis-rouge', 'salade': 'salade-sucrine'}


def lire_et_apprendre(L):
    """Les poèmes à savoir par cœur (leurs voix sont dans l'application), et les mots qui ont une voix et une image."""
    voix = json.loads((APPLI / 'assets/voix/index.json').read_text())
    beau = lambda t: t.replace("'", '’')
    poemes = []
    for l in L:
        c = f"poesie-{l['src']}"
        if l['cat'] != 'poesie' or f'{c}-0' not in voix:
            continue
        n = [k for k in range(1, 12) if f'{c}-{k}' in voix]
        poemes.append({'i': l['id'], 'c': c, 'a': beau(voix[f'{c}-a']), 'v': [beau(voix[f'{c}-{k}']).split('\n') for k in n], **({'par': l['auteur']} if l.get('auteur') else {})})
    mots = []
    for k, t in voix.items():
        if k.startswith('mot-') and '!' in t and k != 'mot-myrtille':  # la voix dit « myr-til-le », l'école écrit « myr-tille »
            im = IMAGES.get(k[4:], k[4:])
            if (APPLI / f'assets/cantine/a/{im}.webp').exists():
                mots.append([beau(t.split('.')[-1].strip(' !\u00a0').lower()), k, im])
    return {'poemes': poemes, 'mots': mots}


def petite(p):
    Image.open(p).convert('RGB').resize((225, 300), Image.LANCZOS).save(COUV / Path(p).name, quality=52, method=6)


if __name__ == '__main__':
    from catalogue import CATS
    dos = Path(sys.argv[1])
    L = json.loads((ICI / 'livres.json').read_text())
    ancien = json.loads(SORTIE.read_text()) if SORTIE.exists() else {}
    site = f'{DEPOT}{sys.argv[2]}/en-ligne/bibliotheque/' if len(sys.argv) > 2 else ancien.get('site', f'{DEPOT}COMMIT/en-ligne/bibliotheque/')
    COUV.mkdir(exist_ok=True)
    cats, livres = {c[0]: c for c in CATS}, []
    for l in L:
        f = json.loads((dos / f"{l['id']}.json").read_text())
        x = {'i': l['id'], 't': l['titre'], 'r': l['resume'], 'a': l['age'], 'n': f['pages'], 'o': f['octets'], 's': f['sha256']}
        rec = l.get('recette') or next(iter(l.get('recettes') or []), None)
        # l'épisode sur lequel le livre est fait : l'application ne le propose que lorsque son film est sorti
        ep = l.get('episode') or (l.get('src') if re.fullmatch(r'[sm]\d\de\d\d', str(l.get('src'))) else None)
        for k, v in (('l', l.get('lecons')), ('e', ep), ('c', rec), ('k', l.get('karaoke')), ('m', l.get('clip')), ('p', l.get('pays')), ('x', l.get('persos')), ('v', f['voix'])):
            if v:
                x[k] = v
        livres.append(x)
    attendus = {l['id'] for l in L}
    for p in COUV.glob('*.webp'):
        if p.stem not in attendus:
            p.unlink()
    with ProcessPoolExecutor(3) as e:
        list(e.map(petite, [str(dos / f'{i}.webp') for i in sorted(attendus)], chunksize=40))
    rayons = [{'id': c, 'nom': cats[c][1], 'accroche': cats[c][2], 'couleur': cats[c][3], 'clair': cats[c][4], 'famille': f, 'sorte': SORTES[c]} for f, (_, v) in FAMILLES.items() for c in v.split()]
    assert {r['id'] for r in rayons} == set(cats)
    SORTIE.write_text(json.dumps({'site': site, 'familles': {f: n for f, (n, _) in FAMILLES.items()}, 'rayons': rayons, 'livres': livres, **lire_et_apprendre(L)}, ensure_ascii=False, separators=(',', ':')))
    print(len(livres), 'livres,', SORTIE.stat().st_size // 1000, 'Ko de catalogue,', sum(p.stat().st_size for p in COUV.glob('*')) // 10**6, 'Mo de couvertures,', sum(l['o'] for l in livres) // 10**6, 'Mo en ligne')
