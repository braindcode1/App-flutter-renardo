"""Le catalogue : 27 catégories × 50 livres, 6 ou 7 livres par tranche d'âge dans chacune.

  python3 tool/livres/catalogue.py        écrit tool/livres/livres.json et vérifie les comptes"""
import json, random, re
from collections import Counter
from donnees import *

AGES = ['3-4', '5', '6', '7', '8', '9', '10', '11+']
CATS = [
    # id, nom, accroche, couleur, couleur claire, gabarit de style
    ('super-heros', 'Super-héros', 'Des pouvoirs, des capes et beaucoup de cœur', '#D7263D', '#FFE3DC'),
    ('manga', 'Mangas', 'Des planches en noir et blanc pleines d’énergie', '#1B1B2F', '#ECEAF4'),
    ('bd', 'BD d’aventure', 'Des bulles, des gags et de grandes traversées', '#1F6FD0', '#DCEBFF'),
    ('vegefruites', 'Les Végé-fruités', 'Les folles journées du potager', '#3E8E2F', '#E6F5DC'),
    ('enquetes', 'Enquêtes et mystères', 'Un indice, un doute, une solution', '#4B3B78', '#E9E3F7'),
    ('contes', 'Contes et merveilles', 'Des histoires à lire à voix basse', '#A8480F', '#FFEBD6'),
    ('nature', 'Animaux et nature', 'La forêt, la mare et tout ce qui vit', '#2C7A4B', '#DFF3E3'),
    ('sciences', 'Sciences et espace', 'Des expériences et des étoiles', '#0B6E99', '#DAF1F8'),
    ('histoire', 'Voyages dans le temps', 'Des mammouths aux trains à vapeur', '#8A5A12', '#FBEFD5'),
    ('monde', 'Tour du monde', 'Des pays, des cartes et des horizons', '#0E7C7B', '#DDF4F1'),
    ('cultures', 'Fêtes et cultures', 'Ce qui nous ressemble, ce qui nous rassemble', '#B8336A', '#FCE1EC'),
    ('miamonde', 'Les cuisines de Miamonde', 'Une histoire, un goût, une recette', '#C8511B', '#FFE8D9'),
    ('menus', 'Menus des petits chefs', 'Des menus d’enfants à lire puis à cuisiner', '#B07A00', '#FFF3CF'),
    ('metiers', 'Les métiers', 'Ceux qui font tourner le monde', '#34568B', '#E1E9F6'),
    ('maths', 'Nombres et logique', 'Compter, mesurer, raisonner', '#C0392B', '#FDE4E0'),
    ('langues', 'Mots et langues', 'Les mots d’ici et ceux d’ailleurs', '#8E4FB0', '#F1E4F8'),
    ('arts', 'Musique et arts', 'Des sons, des couleurs et des artistes', '#C2407E', '#FBE3EF'),
    ('emotions', 'Moi et les autres', 'Le corps, les émotions, vivre ensemble', '#D9602B', '#FFE9DE'),
    ('jeux', 'Jeux et énigmes', 'Labyrinthes, codes et mots cachés', '#5B3CC4', '#EAE4FD'),
    ('princesses', 'Le château des princesses', 'Six royaumes, treize princesses, zéro sieste', '#C2347B', '#FDE3F0'),
    ('carnets', 'Cultures du monde', 'La carte du monde s’ouvre et raconte', '#1C6E5A', '#DFF3EA'),
    ('langues-monde', 'Langues du monde', 'Dire bonjour, compter et écrire autrement', '#3A56B8', '#E3E9FC'),
    ('religions', 'Religions et sagesses', 'Comprendre pour mieux vivre ensemble', '#7A5A1E', '#F8EFDC'),
    ('ia', 'L’I.A. et les robots', 'Des machines, des idées et ta tête à toi', '#3D4DB7', '#E4E7FB'),
    ('saga', 'La saga des cinq éléments', 'Cinq saisons, cinq boss et une brume', '#3F9A3A', '#F2E27A'),
    ('chansons', 'Chansons et karaoké', 'Des paroles qui s’allument et des gestes à faire', '#D4447A', '#FFE4EE'),
    ('fables', 'Les fables de La Fontaine', 'Des animaux qui en savent long', '#9A5B12', '#FBEBD0'),
    ('poesie', 'Poèmes par cœur', 'Des poèmes à dire, et une phrase-astuce pour ne plus les oublier', '#6C5BB8', '#ECE8FB'),
    ('amis', 'Riko et ses amis du monde', 'Un pays, un ami, une langue, une ville à visiter et une recette', '#14809C', '#DDF3F8'),
    ('coloriages', 'Coloriages', 'Des histoires à finir avec tes crayons', '#137A8B', '#E0F4F6'),
    # les rayons du savoir (nouveaux.py) : autant de livres que de sujets, pas forcément cinquante
    ('dico', 'Mon dictionnaire', 'Chaque mot a son dessin et sa définition', '#24508F', '#E3ECFA'),
    ('dico-langues', 'Dictionnaires de langues', 'Le mot, comment on le dit, ce qu’il veut dire', '#8A3FA0', '#F3E4F8'),
    ('aliments', 'L’histoire des aliments', 'D’où vient ce que tu manges ?', '#4B7F1B', '#EBF5DA'),
    ('mega', 'Les méga livres de Riko', 'Un tome par classe, et toute l’école en secrets', '#B3261E', '#FCE6DC'),
    ('france', 'La France', 'Ses régions, ses villes, ses capitales', '#1D4E9E', '#E2EBFA'),
    ('elections', 'Les élections', 'Choisir ensemble, ça s’apprend', '#3C4F76', '#E7ECF6'),
    ('facile', 'C’est facile !', 'De grands sujets expliqués aux enfants', '#0B7A75', '#FFF3D6'),
]
SAVOIR = ['dico', 'dico-langues', 'aliments', 'mega', 'france', 'elections', 'facile']
NOMS_CATS = {c[0]: c for c in CATS}
HEROS_VF = 'breakers-origin-story healers-rescue-mission warriors-final-stand legends-throne-claim rse-04-brigade-verte feu-11-origin-story-carotte feu-18-restaurant-sauve cc-04-frigo-sauve rse-05-2050-zero-dechet humour_omar_epinard_popeye cm-07-carotte-arbitre-finale cm-10-carotte-remplace-mbappe cc-10-pomme-vs-ultraprocess feu-17-zero-gaspi-marge feu-20-restaurant-zero-dechet'.split()
MANGA_VF = 'cm-01-secret-bleus cm-04-tomate-predit-scores cm-05-pays-legumes cm-06-5-legumes-bleus cm-08-oignon-pleure cm-02-brocoli-staff-medical cm-03-ail-vestiaire absurde_champions_league_potager_frigo feu-08-predibot-chef bc-06-startup-3-employes-6-agents'.split()
BD_VF = 'business_elon_brocoli_mars humour_gad_couscous_ny bc-11-sncf-fait-confiance feu-16-10-millions-repas bc-05-workflow-n8n-vie'.split()
ENQUETES_VF = 'tricksters-heist-plan humour_omar_epinard feu-04-oignon-haccp feu-07-haccp-audit bc-10-14-agents-rapidocrm medias_jt_potager_20h conference_presse_ail feu-06-stockvision-tomate rse-01-10-millions-tonnes cc-06-medecin-prevention feu-02-brocoli-stockvision cc-09-frigo-intelligent feu-09-ocr-facture'.split()
CONTES_VF = 'dreamers-vision-quest cc-05-23h-nutella rse-02-circuit-court-48h rse-03-bilan-carbone-resto humour_florence_citron_acide absurde_nobel_carotte absurde_oscar_legume_ceremonie vote_legume_election act-04-inflation-alimentaire feu-10-multi-restaurants-canape business_bezos_gingembre_prime humour_kyan_concombre_cool politique_melenchon_aubergine humour_roumanoff_oignon_larmes business_levee_brococorp_seriesA business_zuckerberg_concombre_metavers act-99-generateur-dynamique'.split()


def age_lecon(n):
    m = re.search(r'(\d+)', LECONS[n].get('age') or '')
    return int(m[1]) if m else 8


def lecons_de(*mats):
    r = [n for n in LECONS if matiere(n) in mats and image_lecon(n) and (EX / str(n) / 'scenes.json').exists()]
    return sorted(r, key=lambda n: (age_lecon(n), n))


def episodes(*saisons):
    return [e for e in SERIE.values() if e['saison'] in saisons]


UTILISES, LIVRES = set(), []
DANS_SERIE = {e['lecon']['num'] for e in SERIE.values()}


def pose(cat, liste):
    """Range 50 livres du plus simple au plus long, puis coupe en 8 tranches d'âge (7, 6, 6, 6, 6, 6, 6, 7)."""
    assert len(liste) == 50, (cat, len(liste))
    bornes = [a for a, n in zip(AGES, (7, 6, 6, 6, 6, 6, 6, 7)) for _ in range(n)]
    for i, (l, a) in enumerate(zip(liste, bornes), 1):
        LIVRES.append({'id': f'{cat}-{i:02}', 'cat': cat, 'age': a, **l})


def l_serie(e):
    UTILISES.add(e['id'])
    qui = [p['nom'] for p in e['personnages'] if 'carte' not in p['role']]
    return {'genre': 'serie', 'src': e['id'], 'titre': e['titre'], 'resume': e['resume'], 'persos': qui, 'lecons': [e['lecon']['num']], 'episode': e['id'] if e['id'] in FILMS else None}


def l_vf(slug):
    h = HISTOIRES[slug]
    UTILISES.add(slug)
    return {'genre': 'vf', 'src': slug, 'titre': {'medias_grand_entretien_brocoli_24h': 'Vingt-quatre heures avec Brocoli'}.get(slug, h['titre']), 'resume': h['description'], 'persos': [], 'lecons': []}


def l_lecon(n):
    a = LECONS[n]
    UTILISES.add(('l', n))
    return {'genre': 'lecon', 'src': n, 'titre': a['titre'], 'resume': a['apprendre'], 'persos': ['Riko'], 'lecons': [n]}


def poids(e):
    """Un épisode court et facile d'abord."""
    return age_lecon(e['lecon']['num']) * 1000 + sum(len(r['texte']) for r in e['script'])


def melange(serie, autres):
    """Les histoires dessinées du potager pour les petits, la série pour la suite."""
    autres, serie = list(autres), sorted(serie, key=poids)
    petits, k = [], 0
    n = 50 - len(serie) - len(autres)
    assert n == 0, (len(serie), len(autres))
    # Dans les quatre premières tranches, une histoire du potager sur deux environ.
    r, tot = [], len(autres)
    pas = max(1, 25 // max(1, tot))
    while serie or autres:
        if autres and (len(r) % (pas + 1) == 0 or not serie):
            r.append(autres.pop(0))
        else:
            r.append(serie.pop(0))
    return r


def lecons_libres(n, *mats):
    libres = [x for x in lecons_de(*mats) if ('l', x) not in UTILISES]
    libres.sort(key=lambda x: (x in DANS_SERIE, age_lecon(x), x))
    r = libres[:n]
    assert len(r) == n, (mats, len(r), n)
    return sorted((l_lecon(x) for x in r), key=lambda l: (age_lecon(l['src']), l['src']))


def fabriquer():
    s = {n: episodes(n) for n in range(1, 13)}
    # Les épisodes, chacun une seule fois.
    mat = lambda e: e['lecon']['matiere']
    ia, art, sport4 = [e for e in s[4] if mat(e) == 'Intelligence artificielle'], [e for e in s[4] if mat(e) == 'Art'], [e for e in s[4] if mat(e) == 'Sport']
    logique = [e for e in s[9] if mat(e) in ('Logique', 'Le temps')]
    espace = [e for e in s[9] if mat(e) == 'Terre et espace']
    musique = [e for e in s[8] if mat(e) == 'Musique']
    langues8 = [e for e in s[8] if mat(e) != 'Musique']
    chimie = [e for e in s[5] if mat(e) == 'Chimie']
    maths5 = [e for e in s[5] if mat(e) == 'Maths']
    s10ap = [e for e in s[10] if mat(e) == 'Apprendre à apprendre']
    s10autres = [e for e in s[10] if e not in s10ap]
    # Super-héros : la bataille du château (saison 12) et les athlètes du feu.
    heros = s[12] + sport4[:5]
    manga = ia + s[6][:27]
    bd = s[3] + langues8 + sport4[5:]
    enquetes = logique + s10ap + s[5][-4:] + maths5 + s[6][27:] + s10autres
    contes = s[7] + [e for e in espace if 'Lune' in e['titre'] or 'sœurs' in e['titre'] or 'nuage' in e['titre'].lower()]
    pris = {e['id'] for l in (heros, manga, bd, enquetes, contes) for e in l}
    return s, heros, manga, bd, enquetes, contes, espace, chimie, musique, art, pris


def construire():
    s, heros, manga, bd, enquetes, contes, espace, chimie, musique, art, pris = fabriquer()
    uniq = lambda l: list({e['id']: e for e in l}.values())
    reste = lambda l: [e for e in uniq(l) if e['id'] not in UTILISES]
    tout = uniq([e for n in range(1, 13) for e in s[n]])

    def prendre(l, n):
        l = reste(l)[:n]
        if len(l) < n:  # on complète avec les épisodes encore libres des saisons sans rayon attitré
            libres = [e for e in reste(tout) if e not in l and e['saison'] in (3, 4, 5, 6, 8, 9, 10) and e not in RESERVE]
            l += libres[:n - len(l)]
        assert len(l) == n, (n, len(l))
        for e in l:
            UTILISES.add(e['id'])
        return l

    RESERVE = s[10] + s[1] + s[2] + s[11] + espace + chimie[:18] + musique + art
    H = [e for slug in (HEROS_VF, MANGA_VF, BD_VF, ENQUETES_VF, CONTES_VF) for e in slug]
    manq = [x for x in H if x not in HISTOIRES]
    HV, MV, BV, EV, CV = ([x for x in l if x in HISTOIRES] for l in (HEROS_VF, MANGA_VF, BD_VF, ENQUETES_VF, CONTES_VF))
    pose('super-heros', melange_livres(prendre(heros, 50 - len(HV)), HV))
    pose('manga', melange_livres(prendre(manga, 50 - len(MV)), MV))
    pose('bd', melange_livres(prendre(bd, 50 - len(BV)), BV))
    pose('enquetes', melange_livres(prendre(enquetes, 50 - len(EV)), EV))
    pose('contes', melange_livres(prendre(contes, 50 - len(CV)), CV))
    libres_vf = [h for h in HISTOIRES if h not in UTILISES]
    libres_vf.sort(key=lambda h: sum(len(c['texte']) for c in HISTOIRES[h]['cases']))
    pose('vegefruites', [l_vf(h) for h in libres_vf[:50]])
    pose('nature', par_age([l_serie(e) for e in s[1]] + lecons_libres(12, 'biologie', 'terre') + arbres(8)))
    r = reste(espace) + reste(chimie)
    pose('sciences', par_age([l_serie(e) for e in r[:34]] + lecons_libres(50 - len(r[:34]), 'chimie', 'terre', 'techno')))
    r = reste(s[2])
    pose('histoire', par_age([l_serie(e) for e in r] + lecons_libres(50 - len(r), 'histoire')))
    m10 = [e for e in reste(s[10]) if e['lecon']['matiere'] == 'Le monde']
    pose('monde', par_age([l_serie(e) for e in m10] + lecons_libres(36 - len(m10), 'geographie') + pays(14)))
    # Les nouveaux rayons d'abord : leurs leçons leur sont réservées.
    pose('religions', recueils('religions'))
    hors_ia = set(range(34, 42))
    ia_ = [l_lecon(n) for n in lecons_de('ia') if n not in hors_ia]
    pose('ia', par_age(ia_ + lecons_libres(50 - len(ia_), 'techno')))
    pose('langues-monde', par_age(lecons_libres(36, 'langues') + lecons_libres(7, 'anglais') + lecons_libres(7, 'espagnol')))
    r = reste(s[11])
    pose('cultures', par_age([l_serie(e) for e in r] + lecons_libres(50 - len(r), 'cultures')))
    p = [dict(genre='pays', src=t[2].split(), titre=t[0], resume=t[1], persos=['Flore', 'Riko'], lecons=[], poids=float(t[3]), fin=t[4]) for t in lignes('pays.txt')]
    pose('carnets', par_age(p + lecons_libres(50 - len(p), 'cultures')))
    pose('princesses', recueils('princesses'))
    m = sorted(MIAM.values(), key=lambda e: e['id'])
    pose('miamonde', [l_miam(e) for e in m[:50]])
    menus = [dict(genre='menu', src=i, titre=t[0], resume=t[1], persos=[FICHES[t[4]]['nom']], lecons=[389 + i % 8]) for i, t in enumerate(lignes('menus.txt'))]
    x = menus[:6] + [None]
    fin = [l_miam(e) for e in m[50:]]
    r = []
    while menus or fin:
        for _ in range(4):
            if menus:
                r.append(menus.pop(0))
        if fin:
            r.append(fin.pop(0))
    pose('menus', r)
    pose('metiers', [dict(genre='metiers', src=i, titre=g['titre'], resume=g['debut'], persos=[], lecons=[]) for i, g in enumerate(metiers())])
    pose('maths', lecons_libres(50, 'maths', 'logique', 'argent'))
    l10 = [e for e in reste(s[10]) if e['lecon']['matiere'] == 'Langues du monde']
    pose('langues', entrelace([l_serie(e) for e in sorted(l10, key=poids)], lecons_libres(23 - len(l10), 'francais'), lecons_libres(14, 'anglais'), lecons_libres(13, 'espagnol')))
    r = reste(musique) + reste(art)
    pose('arts', par_age([l_serie(e) for e in r] + lecons_libres(50 - len(r), 'art')))
    r = reste(tout)
    print('épisodes encore libres :', len(r), Counter(e['saison'] for e in r))
    pose('emotions', par_age([l_serie(e) for e in r] + lecons_libres(50 - len(r), 'emc', 'sport', 'securite', 'apprendre')))
    pose('jeux', [dict(genre='jeux', src=i, titre=t[0], resume=t[1], persos=[t[4]], lecons=[]) for i, t in enumerate(lignes('jeux.txt'))])
    pose('coloriages', [dict(genre='coloriage', src=i, titre=t[0], resume=t[1], persos=[FICHES[x]['nom'] for x in t[3].split()], lecons=[]) for i, t in enumerate(lignes('coloriages.txt'))])
    import chants
    pose('chansons', chants.livres_chansons())
    pose('fables', chants.livres_fables())
    import voyages
    pose('poesie', voyages.livres_poesie())
    pose('amis', voyages.livres_amis())
    ordre = {c[0]: i for i, c in enumerate(CATS)}
    LIVRES.sort(key=lambda l: (ordre[l['cat']], l['id']))
    if manq:
        print('histoires inconnues :', manq)


def recueils(nom):
    r = []
    for l in (TEXTES / f'{nom}.txt').read_text().splitlines():
        if not l or l[0] == '#':
            continue
        if l[0] == '=':
            t, d, f, n = l[2:].split(' | ')
            r.append(dict(genre='recueil', src=[nom, len(r)], titre=t, resume=d, persos=[], lecons=[int(x) for x in n.split(',')], fin=f, pages=[]))
        else:
            r[-1]['pages'].append(l.split(' | ', 1))
    return r


def melange_livres(serie, vfs):
    return melange_ages([l_serie(e) for e in sorted(serie, key=poids)], [l_vf(x) for x in vfs])


def melange_ages(serie, vfs):
    """Les histoires du potager (8 cases, peu de texte) vont aux premières tranches, une fois sur deux."""
    r = []
    while serie or vfs:
        if vfs and (len(r) % 2 == 0 or not serie):
            r.append(vfs.pop(0))
        else:
            r.append(serie.pop(0))
    return r


def par_age(l):
    def cle(x):
        if x['genre'] == 'serie':
            return poids(SERIE[x['src']]) / 1000
        return x.get('poids') or (age_lecon(x['src']) + 1.2 if x['genre'] == 'lecon' else 8)
    return sorted(l, key=cle)


def entrelace(*ls):
    r = [(i / len(l), k, x) for k, l in enumerate(ls) for i, x in enumerate(l)]
    return [x for _, _, x in sorted(r, key=lambda t: t[:2])]


def l_miam(e):
    return {'genre': 'miam', 'src': e['id'], 'titre': e['titre'], 'resume': e['probleme'] + ' ' + e['decouverte'], 'persos': ['Noé', e['hote'], 'Fadasse'], 'lecons': [e['cours']], 'episode': e['id'] if e['id'] in FILMS else None, 'recette': e['recette']}


ARBRES = [('Les arbres qui nous nourrissent', 'arbre', r'fruit|jus|confiture|mange|huile|noix|farine|sirop', 'Au verger, chaque arbre a mis la table.', 6),
          ('Les géants de la forêt', 'arbre', r'bois|charpente|tonneau|planche|meuble', 'Ils étaient là avant nous. Ils ont tout leur temps.', 7),
          ('Les fleurs du bord du chemin', 'fleur', r"Europe|prairie|chemin|champ", 'Baisse les yeux : le chemin est plein de couleurs.', 6.5),
          ('Les fleurs qui sentent bon', 'fleur', r'parfum|sent|odeur', 'Ferme les yeux. Devine qui est là, rien qu’à l’odeur.', 7.5),
          ('Les arbres du bout du monde', 'arbre', r'Asie|Afrique|Australie|Amérique|Océanie', 'Certains arbres stockent de l’eau. D’autres marchent presque.', 9),
          ('Les fleurs qui soignent', 'fleur', r'soign|médicament|tisane|remède|pharmac', 'Dans le jardin du savant, chaque fleur a une étiquette.', 9.5),
          ('Les fleurs venues de loin', 'fleur', r'Asie|Afrique|Australie|Amérique|Océanie', 'Elles ont traversé des océans dans la poche des voyageurs.', 10),
          ('Le peuple des arbres rares', 'arbre', r'.', 'Peu de gens les ont vus. Après ce livre, tu les reconnaîtras.', 11)]


def arbres(n):
    vus, r = set(), []
    for t, ty, rx, d, p in ARBRES[:n]:
        l = [c for c in DEVOIRS if c['type'] == ty and c['id'] not in vus and re.search(rx, json.dumps(c, ensure_ascii=False)) and (APPLI / f"assets/cartes/devoirs/{c['id']}.webp").exists()][:7]
        assert len(l) == 7, (t, len(l))
        vus |= {c['id'] for c in l}
        r.append(dict(genre='arbres', src=[c['id'] for c in l], titre=t, resume=d, persos=['Cannelle'], lecons=[], poids=p))
    return r


PAYS = [('Mes premiers voisins', 'fr be lu ch de it es', 'On sort du jardin, et déjà on change de pays.', 6), ('Les pays du soleil levant', 'jp kr cn mn vn th la', 'Là-bas, il fait déjà demain.', 7),
        ('Le long de la Méditerranée', 'ma dz tn gr tr lb eg', 'Une seule mer, et tant de façons de dire bonjour.', 7.5), ('Au pays des grands froids', 'is no se fi dk ca gl', 'Enfile ton bonnet : la mer est parfois blanche.', 7.8),
        ('La route des savanes', 'ke tz ug rw za bw na', 'Ce matin, des girafes ont traversé la route.', 8), ('Les îles de l’océan Indien', 'mg mu sc km mv lk', 'Une île, puis une autre, comme des pas dans l’eau.', 8.2),
        ('Des Andes à l’Amazonie', 'pe bo ec co br cl py', 'On monte dans les nuages, puis on descend dans la forêt.', 8.8), ('Les Caraïbes en musique', 'cu jm ht do tt bb ag', 'Ici, les vagues marquent le rythme.', 9),
        ('Le grand fleuve Niger', 'ml ne ng gn bf bj tg', 'Un fleuve qui dessine un croissant de lune sur la carte.', 9.4), ('Sur la route de la soie', 'uz kz kg tj tm ir az', 'Des marchands y passaient avec des chameaux et des secrets.', 9.8),
        ('Les perles du Pacifique', 'nz fj ws to vu sb pg', 'Des îles si loin que les étoiles servaient de panneaux.', 10.2), ('Entre Danube et Balkans', 'at hu ro bg rs hr si', 'Un fleuve, sept pays et mille ponts.', 10.6),
        ('L’Amérique au milieu', 'mx gt hn ni cr pa sv', 'Deux océans se regardent. Entre eux, des volcans.', 11), ('Himalaya et mousson', 'np bt in bd mm pk', 'Les plus hautes montagnes, et la pluie qui décide de tout.', 11.4)]


def pays(n):
    r = []
    for t, codes, d, p in PAYS[:n]:
        c = [x for x in codes.split() if x in MONDE and (APPLI / f'assets/monde/capitale-{x}.webp').exists()]
        assert len(c) >= 6, (t, codes, c)
        r.append(dict(genre='pays', src=c, titre=t, resume=d, persos=['Flore'], lecons=[], poids=p))
    return r


if __name__ == '__main__':
    construire()
    for l in LIVRES:
        if l['id'] == 'carnets-09':
            l['titre'] = 'Dix bonjours autour du monde'
    from saga import FAM, SAISONS, lis_saga
    n = len(LIVRES)
    for k, e in enumerate(lis_saga()):
        # la difficulté monte avec les saisons : ce rayon-là n'a pas les huit tranches d'âge
        LIVRES.append({'id': f'saga-{k + 1:02}', 'cat': 'saga', 'age': ['7', '8', '9', '10', '11+'][e['s'] - 1], 'genre': 'saga', 'src': k, 'titre': e['titre'], 'resume': e['resume'],
                       'persos': [FAM[h]['nom'] for h in e['heros']] + [e['rival'], 'Riko'], 'lecons': [FAM[h]['num'] for h in e['heros']], 'saison': e['s'], 'episode_saga': e['e']})
    from nouveaux import RAYONS
    for cat, f in RAYONS:
        r = sorted(f(), key=lambda l: AGES.index(l['age'])) if cat != 'mega' else f()
        LIVRES.extend({'id': f'{cat}-{k:02}', 'cat': cat, **l} for k, l in enumerate(r, 1))
        print(cat, len(r))
    assert len({l['titre'] for l in LIVRES}) == len(LIVRES), [t for t, v in Counter(l['titre'] for l in LIVRES).items() if v > 1]
    assert n == 50 * (len(CATS) - 1 - len(SAVOIR))
    c = Counter((l['cat'], l['age']) for l in LIVRES if l['cat'] not in ('saga', *SAVOIR))
    assert all(6 <= v <= 7 for v in c.values()) and len(c) == 8 * (len(CATS) - 1 - len(SAVOIR))
    t = Counter(l['titre'] for l in LIVRES)
    print('titres en double :', [k for k, v in t.items() if v > 1])
    print(Counter(l['genre'] for l in LIVRES), 'épisodes', sum(l['genre'] == 'serie' for l in LIVRES))
    for l in LIVRES:
        l["titre"], l["resume"] = (re.sub(r"\bcoeur", "cœur", re.sub(r"\boeuf", "œuf", t)) for t in (l["titre"], l["resume"]))
    (ICI / 'livres.json').write_text('[\n' + ',\n'.join(json.dumps(l, ensure_ascii=False) for l in LIVRES) + '\n]\n')
