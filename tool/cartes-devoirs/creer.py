"""Assemble les 744 cartes des devoirs (une par leçon) : assets/data/cartes-devoirs.json et la liste des dessins.

Sources : arbres.txt et fleurs.txt (nom|nom latin|où|à savoir), materiel.txt (nom|à savoir, par rayon), jeu.txt (les
22 objets du jeu des éléments : sorte|cle|niveau|prix|nom|à savoir). L'ordre est stable : une leçon garde sa carte.
Les leçons 630 à 750 (Le monde et nous, Les langues du monde, l'alimentation) ont leur carte écrite dans monde.txt, avec son numéro.
"""
import json, os, re, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '..', '..')
lignes = lambda f: [l.strip() for l in open(os.path.join(ICI, f), encoding='utf-8') if l.strip()]

def slug(nom):
    n = unicodedata.normalize('NFD', nom.lower().replace('œ', 'oe').replace('’', "'")).encode('ascii', 'ignore').decode()
    n = re.sub(r"^(le |la |les |l')", '', n)
    return re.sub(r'[^a-z0-9]+', '-', n).strip('-')

def plantes(f, genre):
    r = []
    for l in lignes(f):
        cle, reste = (l.split('=', 1) if '=' in l.split('|')[0] else (None, l))
        nom, latin, ou, savais = reste.split('|')
        r.append({'id': f'{genre}-{cle or slug(nom)}', 'type': genre, 'nom': nom, 'latin': latin, 'rayon': ou, 'savais': savais})
    return r

def materiel():
    r, rayon = [], ''
    for l in lignes('materiel.txt'):
        if l[0] == '@': rayon = l[1:]; continue
        nom, savais = l.split('|'); r.append({'id': 'objet-' + slug(nom), 'type': 'objet', 'nom': nom, 'rayon': rayon, 'savais': savais})
    return r

def jeu():
    r = []
    for l in lignes('jeu.txt'):
        sorte, cle, niveau, prix, nom, savais = l.split('|')
        i = f'jeu-{cle}' + (f'-{niveau}' if niveau != '1' else '')
        r.append({'id': i, 'type': 'jeu', 'nom': nom, 'rayon': {'kart': 'Kart', 'artefact': 'Artefact'}.get(sorte, 'Chaussures'), 'savais': savais,
                  'sorte': sorte, 'cle': cle, 'niveau': int(niveau), 'prix': int(prix)})
    return r

def etaler(*listes):
    """Mélange les listes en les répartissant régulièrement, chacune dans son ordre."""
    t = [((k + .5) / len(l), n, x) for n, l in enumerate(listes) for k, x in enumerate(l)]
    return [x for _, _, x in sorted(t, key=lambda e: e[:2])]

def alterner(l, groupes):
    """Deux cartes voisines ne viennent pas du même rayon."""
    par = {}
    for x in l: par.setdefault(x[groupes], []).append(x)
    return etaler(*par.values())

SAISONS = {'p': 'au printemps', 'e': 'en été', 'a': 'en automne', 'h': 'en hiver', 't': 'presque toute l\'année', '1': 'une seule fois, ou très rarement'}
# ce que fait l'animal : abeille b = « L'abeille butine ses fleurs. »
GESTES = {'b': 'butine ses fleurs', 'n': 'boit son nectar', 'f': 'mange ses feuilles', 'g': 'mange ses graines', 'r': 'mange ses fruits', 'e': 'mange son écorce', 's': 'fouille ses racines',
          'v': 'transporte ses graines', 'a': 's\'abrite près d\'elle', 'p': None}
SPECIAL = {'coccinelle': 'chasse les pucerons sur ses tiges', 'mouche': 'peut finir dans son piège'}
# les noms qui diffèrent de la carte (un petit : la carte montre le petit, la phrase parle de l'espèce)
ESPECES = {'elephanteau': "L'éléphant", 'girafon': 'La girafe', 'corbeau': 'Le corbeau', 'chauve-souris': 'La chauve-souris'}
FEMININS = {'abeille', 'mesange', 'chevre', 'tortue', 'fourmi', 'mouche', 'coccinelle', 'libellule', 'chenille', 'pie', 'biche', 'grenouille'}
# comment elle se nourrit, quand ce n'est pas comme les autres
NOURRITURE = {
    'fleur-drosera': 'Elle colle de petits insectes et les digère.', 'fleur-dionee': 'Elle referme son piège sur des insectes et les digère.', 'fleur-rafflesie': 'Sans feuille verte, elle prend sa nourriture à une liane.',
    **{f'fleur-{x}': "Accrochée aux arbres, elle boit la pluie et l'air humide." for x in ('orchidee', 'cattleya', 'vanda-bleue', 'orchidee-singe', 'orchidee-pluie-d-or', 'cactus-de-noel', 'reine-de-la-nuit')},
    **{f'fleur-{x}': "Ses racines puisent dans la vase, ses feuilles prennent le soleil." for x in ('nenuphar', 'lotus', 'nenuphar-jaune', 'nenuphar-geant-d-amazonie', 'lotus-bleu-d-egypte', 'papyrus', 'jonc-fleuri', 'iris-des-marais')},
    'fleur-jacinthe-d-eau': "Ses racines flottent et puisent directement dans l'eau.", 'arbre-paletuvier-rouge': "Ses racines filtrent le sel de l'eau de mer.",
    **{f'fleur-{x}': "Elle garde l'eau dans sa tige ou ses feuilles épaisses." for x in ('saguaro', 'figuier-de-barbarie', 'coussin-de-belle-mere', 'aloes', 'rose-du-desert', 'joubarbe')},
    **{i: "Ses racines, aidées de bactéries, prennent l'azote de l'air." for i in ('fleur-trefle-blanc', 'fleur-trefle-violet', 'fleur-luzerne', 'fleur-sainfoin', 'fleur-lupin', 'fleur-genet', 'fleur-ajonc', 'fleur-pois-de-senteur', 'arbre-robinier', 'arbre-aulne', 'arbre-mimosa', 'arbre-filao')},
    'fleur-riz': "Ses racines sont dans l'eau, ses feuilles prennent le soleil.", 'fleur-haricot': "Ses racines, aidées de bactéries, prennent l'azote de l'air.",
    **{i: "Il garde beaucoup d'eau dans son gros tronc." for i in ('arbre-baobab', 'arbre-baobab-de-grandidier', 'arbre-arbre-bouteille')},
}
PAYS_JEU = ['no', 'fr', 'jp', 'ca', 'it', 'gb', 'us', 'ch', 'ma', 'dk', 'kr', 'at', 'pf', 'fr', 'ke', 'cn', 'nl', 'us', 'nz', 'gb', 'ch', 'fr']

def graver(c, l, especes, monde):
    """Écrit le dos d'une carte. l : pays|énergie|il sert à|matière|pouvoir, ou pays|saison|elle sert|elle donne|animal geste|pouvoir."""
    assert l[0] in monde, (l[0], c['id'])
    c['pays'] = l[0]
    if c['type'] == 'objet':
        _, c['energie'], c['sert'], c['matiere'], c['pouvoir'] = l
        return
    _, saison, c['sert'], c['donne'], betes, c['pouvoir'] = l
    c['saison'] = ('Ses fleurs s\'ouvrent ' if saison[0] == 'F' else 'Ses fruits mûrissent ') + SAISONS[saison[1]]
    c['mange'] = NOURRITURE.get(c['id'], "Ses racines boivent l'eau, ses feuilles prennent le soleil.")
    bete, geste, *quoi = betes.split(' ')
    if geste != '?':
        assert bete in especes, (bete, c['id'])
        nom = especes[bete]
        nom = ESPECES.get(bete) or (("L'" if nom[0] in 'AEIOUÉÂÊaeiou' else 'La ' if bete in FEMININS else 'Le ') + nom.split(' ')[0][0].lower() + nom.split(' ')[0][1:])
        acte = SPECIAL[bete] if geste == 'p' else 'mange ses ' + ' '.join(quoi) if quoi else GESTES[geste]
        if geste == 'a' and c['nom'].startswith(('Le ', "L'")): acte = "s'abrite près de lui"
        c['animal'], c['lien'] = bete, f'{nom} {acte}.'
    for k in ('sert', 'donne'): c[k] = c[k][0].upper() + c[k][1:]

def reperes():
    """Les animaux des fiches et les pays."""
    fiches = json.load(open(os.path.join(RAC, 'assets/data/cartes.json'), encoding='utf-8'))
    return {v['fiche']: v['animal'] for k, v in fiches.items() if k.isdigit()}, json.load(open(os.path.join(RAC, 'assets/data/monde.json'), encoding='utf-8'))

def dos(cartes, f):
    """Ajoute le dos à chaque carte, ligne par ligne, dans le même ordre que les fiches."""
    L = [l.split('|') for l in lignes(f)]
    assert len(L) == len(cartes), (f, len(L), len(cartes))
    for c, l in zip(cartes, L): graver(c, l, *REPERES)
    return cartes

def lecons_du_monde():
    """Les 121 cartes de monde.txt, recto et dos sur la même ligne : (numéro de leçon, carte)."""
    r = []
    for l in lignes('monde.txt'):
        if l[0] == '#': continue
        num, genre, nom, *reste = l.split('|')
        c = {'id': f'{genre}-{slug(nom)}', 'type': genre, 'nom': nom}
        if genre != 'objet': c['latin'] = reste.pop(0)
        c['rayon'], c['savais'], *verso = reste
        graver(c, verso, *REPERES)
        r.append((int(num), c))
    return r

if __name__ == '__main__':
    REPERES = reperes()
    nums = sorted(a['num'] for a in json.load(open(os.path.join(RAC, 'assets/data/ia-enfants.json'), encoding='utf-8'))['activites'])
    A, F, M, J = plantes('arbres.txt', 'arbre'), plantes('fleurs.txt', 'fleur'), materiel(), jeu()
    dos(A, 'dos-arbres.txt'); dos(F, 'dos-fleurs.txt'); M = alterner(dos(M, 'dos-materiel.txt'), 'rayon')
    for c, pays in zip(J, PAYS_JEU):
        c.update(pays='nz' if pays == 'pf' else pays, energie='tes crédits', sert='jouer au jeu des éléments', matiere='imagination', pouvoir={'baskets': 'Vent aux pieds', 'ressorts': 'Bond géant', 'kart': 'Plein gaz', 'artefact': 'Décor magique'}[c['sorte']])
    W = lecons_du_monde()
    assert [n for n, _ in W] == list(range(630, 751)), [n for n, _ in W]
    anciennes, nouvelles = [n for n in nums if n < 630], [n for n in nums if n >= 630]
    if not nouvelles: print('ATTENTION : les leçons 630 à 750 ne sont pas encore dans ia-enfants.json')
    else: assert nouvelles == [n for n, _ in W], nouvelles
    cartes = etaler(A, F, M, J)
    assert len(cartes) == len(anciennes) == 623, (len(cartes), len(anciennes))
    cartes, nums = cartes + [c for _, c in W], anciennes + [n for n, _ in W]
    ids = [c['id'] for c in cartes]
    assert len(set(ids)) == len(ids) == len(nums) == 744, (len(set(ids)), len(ids), len(nums), {i for i in ids if ids.count(i) > 1})
    assert len({c['nom'] for c in cartes}) == 744
    for c in cartes:
        assert len(c['savais']) <= 78 and len(c['nom']) <= 34, c
    for n, c in zip(nums, cartes): c['num'], c['effet'] = n, 'SCVDPB'[(n * 5 + n // 6) % 6]
    assert all(i in ids for i in NOURRITURE), [i for i in NOURRITURE if i not in ids]
    print('au plus', {k: max((len(c.get(k, '')), c.get(k)) for c in cartes) for k in ('sert', 'donne', 'saison', 'mange', 'lien', 'pouvoir')})
    json.dump(cartes, open(os.path.join(RAC, 'assets/data/cartes-devoirs.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(cartes), {t: sum(c['type'] == t for c in cartes) for t in ('arbre', 'fleur', 'objet', 'jeu')}, [c['nom'] for c in cartes[:14]])
