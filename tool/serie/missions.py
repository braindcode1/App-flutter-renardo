"""Les missions du jeu des six éléments : une par épisode de la série (tool/serie/s01.txt … s12.txt), 360 en tout.
Le numéro de la leçon donne la matière, donc le village et le monde. Rien n'est tiré au sort : le même épisode donne toujours
la même mission. python3 tool/serie/missions.py  → assets/data/missions.json"""
import html, json, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../')
D = json.load(open(R + 'assets/data/ia-enfants.json')); L = {a['num']: a for a in D['activites']}; C = {c['n']: c['matiere'] for c in D['chapitres']}
SRC = open(R + 'lib/data/aventure.dart').read()
MONDE = {m: w for w, l in re.findall(r"MondeElement\('(\w+)', ElementCarte\.\w+, '(?:[^'\\]|\\.)*', \[([^\]]*)\]", SRC) for m in re.findall(r"'(\w+)'", l)}
# ce que l'on cherche dans chaque village : le modèle 3D (assets/3d/objets-anim), au pluriel, et au singulier
OBJETS = {'biologie': ('feuille', 'feuilles vivantes', 'la feuille vivante'), 'geographie': ('sac-a-dos', 'sacs de voyageur', 'le sac du voyageur'), 'histoire': ('couronne', 'couronnes anciennes', 'la couronne ancienne'),
  'cuisine': ('fraise', 'fraises', 'la fraise géante'), 'techno': ('cle', 'clés d\'atelier', 'la clé d\'atelier'), 'ia': ('robot', 'petits robots', 'le petit robot'), 'art': ('fleur', 'fleurs de couleur', 'la fleur de couleur'),
  'sport': ('chaussure', 'baskets', 'la basket d\'or'), 'securite': ('casque', 'casques', 'le casque'), 'chimie': ('lampe', 'lampes du labo', 'la lampe du labo'), 'maths': ('regle', 'règles', 'la règle magique'),
  'argent': ('tirelire', 'tirelires', 'la tirelire'), 'emc': ('panier', 'paniers à partager', 'le panier à partager'), 'francais': ('livre', 'livres perdus', 'le livre perdu'), 'anglais': ('parapluie', 'parapluies', 'le parapluie anglais'),
  'espagnol': ('orange', 'oranges', 'l\'orange du soleil'), 'contes': ('chapeau', 'chapeaux de conteur', 'le chapeau du conteur'), 'musique': ('tambour', 'tambours', 'le tambour'), 'terre': ('fusee', 'petites fusées', 'la petite fusée'),
  'temps': ('montre', 'montres', 'la montre'), 'logique': ('cavalier-echecs', 'cavaliers d\'échecs', 'le cavalier d\'échecs'), 'apprendre': ('cartable', 'cartables', 'le cartable'), 'monde': ('avion', 'petits avions', 'le petit avion'),
  'citoyennete': ('plume', 'plumes pour voter', 'la plume pour voter'), 'langues': ('telephone', 'téléphones', 'le téléphone'), 'cultures': ('toque', 'toques du monde', 'la toque du monde')}
def texte(t): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t or ''))).strip()
def court(t, n):
    t = texte(t)
    if len(t) <= n: return t
    s = ''
    for p in re.split(r'(?<=[.!?…]) ', t):
        if len(s) + len(p) + 1 > n: break
        s = (s + ' ' + p).strip()
    return s
def objectif(genre, mat, n):
    o, plusieurs, un = OBJETS[mat]
    return {'chercher': {'g': 'chercher', 'n': n, 'o': o, 't': f'Retrouve {n} {plusieurs}'}, 'calmer': {'g': 'calmer', 'n': n, 't': f'Saute sur {n} vilains pour les faire sourire'},
      'route': {'g': 'route', 'n': n + 2, 't': f'En kart, passe les {n + 2} portes de lumière'}, 'porter': {'g': 'porter', 'n': 1, 'o': o, 't': f'Porte {un} jusqu\'à la lumière'}, 'parler': {'g': 'parler', 'n': 1, 't': 'Va demander un indice au village voisin'}}[genre]
TOUR = ['chercher', 'calmer', 'route', 'porter', 'parler']
M = []
for s in range(1, 13):
    for e, l in enumerate(filter(str.strip, open(f'{R}tool/serie/s{s:02}.txt')), 1):
        num, titre, prof, debut, souci, mot, fin = (x.strip() for x in l.split('|')); a = L[int(num)]; mat = C[a['chap']]
        k = (e + s * 2) % 5; buts = [objectif(TOUR[k], mat, 3 + min(3, s // 3))]
        if e % 10 == 0: buts.append(objectif(TOUR[(k + 2) % 5], mat, 4))
        if e == 30: buts.append(objectif('calmer', mat, 5)) if 'calmer' not in [b['g'] for b in buts] else buts.append(objectif('chercher', mat, 5))
        q = None
        if a['type'] == 'vraifaux' and a.get('items'): i = (e + s) % len(a['items']); q = [i, texte(a['items'][i]), bool(a['reponses'][i])]
        m = {'id': f's{s:02}e{e:02}', 'n': int(num), 'v': mat, 'w': MONDE[mat], 't': titre, 'a': debut, 'b': souci, 'm': mot, 'f': fin, 'o': buts, 'p': 30 + s * 5 + (100 if e == 30 else 0)}
        if q: m['q'] = q
        if any(b['g'] == 'parler' for b in buts): m['i'] = court(a.get('savais') or a.get('bulle'), 210) or texte(a['bulle'])
        M.append(m)
assert len(M) == 360 and len({m['id'] for m in M}) == 360
open(R + 'assets/data/missions.json', 'w').write('{"missions":[\n' + ',\n'.join(json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in M) + '\n]}\n')
import collections
print(len(M), collections.Counter(m['w'] for m in M), collections.Counter(b['g'] for m in M for b in m['o']), 'sans question', sum('q' not in m for m in M), 'indice max', max(len(m.get('i', '')) for m in M))
