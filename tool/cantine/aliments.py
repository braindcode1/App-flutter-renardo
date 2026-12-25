"""Le garde-manger : les aliments présentés par leur végéfruité, et les 20 nutriments.
    python3 aliments.py <dépôt stockvisionai> <ciqual.json>
Valeurs pour 100 g : table Ciqual 2025 de l'ANSES (CC BY 4.0). « Riche en » et « source de » suivent les seuils européens
(règlement 1924/2006 et 1169/2011) : 15 % et 30 % des apports de référence, 3 g et 6 g de fibres."""
import collections, html, json, os, re, sys, unicodedata
from PIL import Image
from detourer import detourer
SRC, CIQ = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../'
sans = lambda s: unicodedata.normalize('NFD', str(s).lower().replace('œ', 'oe').replace('’', "'")).encode('ascii', 'ignore').decode()
C = json.load(open(CIQ)); cartes = json.load(open(SRC + '/resources/menu-enfant/cartes-1000.json'))['cartes']; textes = [sans(' ; '.join(i[0] for i in r['ing'])) for r in json.load(open(R + 'assets/data/recettes.json'))]
P = SRC + '/public/images/menu-enfant/cartes/personnages/'; RAYON = {
 'légumes': 'legumes', 'fruits': 'fruits', 'herbes': 'herbes', 'légumineuses': 'legumineuses', 'pommes de terre et autres tubercules': 'feculents', 'pâtes, riz et céréales': 'feculents', 'pains et assimilés': 'feculents', 'céréales de petit-déjeuner': 'feculents', 'poissons crus': 'poissons', 'produits à base de poissons et produits de la mer': 'poissons', 'mollusques et crustacés crus': 'crustaces', 'algues': 'algues',
 'laits': 'laitiers', 'produits laitiers frais et assimilés': 'laitiers', 'fromages et assimilés': 'laitiers', 'crèmes et spécialités à base de crème': 'gras', 'beurres': 'gras', 'huiles et graisses végétales': 'gras', 'fruits à coque et graines oléagineuses': 'noix', 'charcuteries et assimilés': 'viandes', 'autres produits à base de viande': 'viandes',
 'ingrédients divers': 'epicerie', 'condiments': 'epicerie', 'sauces': 'epicerie', 'aides culinaires': 'epicerie', 'chocolats et produits à base de chocolat': 'sucres', 'confitures et assimilés': 'sucres', 'biscuits sucrés': 'sucres', 'confiseries non chocolatées': 'sucres', 'gâteaux et pâtisseries': 'sucres'}
COEUR = {'legumes', 'fruits', 'herbes', 'legumineuses', 'poissons', 'crustaces', 'noix'}
NON = re.compile(r"\b(alcool|vins?|biere|rhum|cafe|absinthe|liqueur|cidre|energisant|foie gras|caviar|cheval|bebe|infantile|allege|0 ?%|additif|colorant|edulcorant|aspartame|paraffine|palme|margarine|sans sucre|betel|coca|kola|boisson|jus de|des|jacques|sauce|legumes|volaille|pizza|fruits rouges|compote|arachide|huile vegetale|batonnets|fugu|sirop de|foie|cru a|gelee royale)\b(?<!vinaigre de vin)")
# trop vagues, en double, menacés, ou déconseillés aux enfants (gros prédateurs riches en mercure)
HORS = set('Légume cuit|Fruit cru|Légume sec|Fromage|Purée de fruits|Purée de pommes|Salade de fruits|Haricots verts|Olives vertes|Petits pois et carottes|Requin|Espadon|Anguille|Esturgeon|Empereur|Grenadier|Mérou|Congre|Corb|Coulirou|Grenouille|Escargot|Ormeau|Anchois commun|Anchois au sel|Chinchard gras|Chinchard maigre|Hareng gras|Hareng maigre|Grondin perlon|Huître plate|Huître creuse|Moule|Joëls|Lompe|Denté|Bogue|Brème|Capelan|Corégone lavaret|Loup tacheté|Perche du Nil|Orphie commune|Cardine franche|Hoki|Mangue José|Papaye Colombo|Pêche jaune|Pêche blanche|Poire Williams|Poire Conférence|Pomme Canada|Pomme Chantecler|Pomme Gala|Pomme Golden|Raisin Chasselas|Oignon blanc ou jaune|Salade verte|Pomme de terre vapeur|Pâtes sèches|Ail séché|Noisette grillée|Laitue romaine|Banane|Abricot au sirop|Fève à écosser|Lupin|Farine de châtaigne|Bouillon de boeuf|Bicarbonate de soude|Lait concentré non sucré|Igname jaune|Tétragone cornue|Boudin|Meloukhia|Gélatine'.split('|')) - {'Banane'}
FORCES = {'calcium': "Il construit des os et des dents solides", 'vitamine-c': "Elle aide ton corps à se défendre et à absorber le fer", 'vitamine-d': "Elle aide le calcium à se fixer sur tes os ; ta peau en fabrique au soleil", 'vitamine-a': "Elle aide tes yeux à bien voir, même quand il fait sombre", 'vitamines-b': "Elles aident ton corps à transformer les aliments en énergie", 'vitamine-e': "Elle protège tes cellules", 'vitamine-k': "Elle aide une petite coupure à arrêter de saigner", 'fer': "Il aide ton sang à transporter l'oxygène", 'magnesium': "Il aide tes muscles et tes nerfs à bien travailler", 'potassium': "Il aide tes muscles à bouger, et ton cœur est un muscle", 'zinc': "Il aide ta peau et tes ongles à rester en bonne santé", 'iode': "Il aide ton corps à grandir normalement", 'omega-3': "Ce sont de bonnes graisses, utiles à ton cerveau et à tes yeux", 'fibres': "Elles aident ton ventre à bien digérer", 'proteines': "Elles construisent tes muscles et t'aident à grandir", 'eau': "C'est la seule boisson indispensable : ton corps en est plein", 'glucides-complexes': "Ils donnent une énergie qui dure toute la matinée", 'folates-b9': "Ils aident ton corps à fabriquer de nouvelles cellules"}
# les aliments du quotidien sans carte chiffrée : nom, code Ciqual, image du personnage, rayon, allergènes, mots des recettes
AJOUTS = [(*l, '')[:6] for l in [
    ('Bœuf', '6250', 'boeuf', 'viandes', ''), ('Poulet', '36017', 'filet-de-poulet', 'viandes', ''), ('Dinde', '36304', 'filet-de-dinde', 'viandes', ''), ('Porc', '28204', 'porc', 'viandes', ''), ('Agneau', '21502', 'agneau', 'viandes', ''), ('Veau', '6521', 'veau', 'viandes', ''), ('Œuf', '22000', 'oeuf', 'viandes', 'oeufs', "jaune d'oeuf|blanc d'oeuf"),
    ('Saumon', '26036', 'saumon', 'poissons', 'poissons'), ('Thon', '26053', 'thon-albacore', 'poissons', 'poissons'), ('Sardine', '26065', 'sardine', 'poissons', 'poissons'), ('Truite', '27008', 'truite', 'poissons', 'poissons'), ('Coquille Saint-Jacques', '10003', 'coquille-saint-jacques', 'crustaces', 'mollusques', 'saint-jacques'), ('Calmar', '10001', 'calmar-ou-calamar-ou-encornet', 'crustaces', 'mollusques', 'calamar|encornet'),
    ('Emmental', '12115', 'emmental-ou-emmenthal', 'laitiers', 'lait', 'emmenthal'), ('Mozzarella', '19590', 'mozzarella', 'laitiers', 'lait'), ('Camembert', '12001', 'camembert', 'laitiers', 'lait'), ('Parmesan', '12120', 'parmesan', 'laitiers', 'lait', 'parmigiano'), ('Fromage de chèvre', '12803', 'fromage-de-chevre-frais', 'laitiers', 'lait', 'chevre'),
    ('Lentille verte', '20587', 'lentille-blonde', 'legumineuses', '', 'lentille'), ('Lentille corail', '20589', 'lentille-jaune', 'legumineuses', ''), ('Tofu', '20904', 'tofu-ferme', 'legumineuses', 'soja'), ('Boulgour', '9691', 'boulgour-de-ble', 'feculents', 'gluten'), ('Pain complet', '7110', 'pain-complet-ou-integral', 'feculents', 'gluten'), ('Farine de blé', '9436', 'farine-de-ble', 'feculents', 'gluten', 'farine de ble|farine de froment|farine t45|farine t55'),
    ('Beurre', '16400', 'beurre-a-82-mg', 'gras', 'lait'), ("Huile d'olive", '17270', 'huile-d-olive-vierge-extra', 'gras', ''), ('Miel', '31008', 'miel', 'sucres', ''), ('Sucre', '31016', 'sucre', 'sucres', ''), ('Chocolat noir', '31074', 'chocolat-noir-a-70-cacao-minimum', 'sucres', '', 'chocolat noir'),
    ('Clémentine', '13024', 'clementine-ou-mandarine', 'fruits', '', 'mandarine'), ('Citron vert', '13067', 'citron-vert-ou-lime', 'fruits', ''), ('Nectarine', '13399', 'nectarine-ou-brugnon', 'fruits', ''), ('Ciboulette', '11003', 'ciboule-ou-ciboulette', 'herbes', ''), ('Cannelle', '11025', 'cannelle', 'herbes', ''), ('Haricot vert', '20061', 'haricot-vert', 'legumes', ''),
    ('Sel', '11017', 'sel', 'epicerie', ''), ('Poivre', '11015', 'poivre-noir', 'herbes', ''), ('Coriandre', '11094', 'cori-coriandre', 'herbes', ''), ('Gingembre', '11074', 'gigi-gingembre', 'herbes', ''), ('Curcuma', '11089', 'guru-curcuma', 'herbes', ''), ('Cumin', '11042', 'cumin', 'herbes', ''),
    ('Laurier', '11053', 'laurier', 'herbes', ''), ('Noix de muscade', '11048', 'noix-de-muscade', 'herbes', '', 'muscade'), ('Safran', '11039', 'safran', 'herbes', ''), ('Crème fraîche', '19410', 'creme-epaisse', 'gras', 'lait', 'creme|creme epaisse|creme liquide'), ('Burrata', '12072', 'burrata', 'laitiers', 'lait'),
    ('Roquefort', '12500', 'roquefort', 'laitiers', 'lait'), ('Chou de Bruxelles', '20309', 'chou-de-bruxelles', 'legumes', ''), ('Fruit de la passion', '13016', 'fruit-de-la-passion', 'fruits', ''), ('Canard', '36202', 'canard', 'viandes', ''), ("Sirop d'érable", '31034', 'sirop-d-erable', 'sucres', ''),
    ('Sauce soja', '11104', 'sauce-soja', 'epicerie', 'soja|gluten', 'sauce de soja|tamari'), ('Canneberge', '13178', 'canneberge-ou-cranberry', 'fruits', '', 'cranberry|cranberries'), ('Farine de riz', '9520', 'farine-de-riz', 'feculents', ''), ('Farine de sarrasin', '9540', 'farine-de-sarrasin', 'feculents', ''),
    ('Jambon', '28900', 'jambon-blanc', 'viandes', ''), ('Lardons', '28501', 'lardons', 'viandes', '', 'lardon|poitrine fumee|lard fume'), ('Tahini', '15203', 'tahin-ou-puree-de-sesame', 'noix', 'sesame', 'tahin'), ('Cacao', '18100', 'cacao-en-poudre', 'sucres', '')]]
# les épices : on en met une pincée, les valeurs pour 100 g ne veulent rien dire
EPICES = {'Poivre', 'Curcuma', 'Cumin', 'Laurier', 'Noix de muscade', 'Safran', 'Cannelle', 'Sel', 'Sauce soja'}
MOIS = {'Orange': [12, 1, 2, 3], 'Citron': [11, 12, 1, 2, 3], 'Clémentine': [11, 12, 1, 2], 'Citron vert': [], 'Kaki': [10, 11, 12], 'Pomelo': [1, 2, 3, 4], 'Grenade': [10, 11, 12], 'Litchi': [12, 1], 'Datte': [10, 11, 12], 'Nectarine': [6, 7, 8, 9], 'Pruneau': []}
VNR = {'cal': (800, 'calcium'), 'fer': (14, 'fer'), 'mag': (375, 'magnésium'), 'pot': (2000, 'potassium'), 'vita': (800, 'vitamine A'), 'vitd': (5, 'vitamine D'), 'vite': (12, 'vitamine E'), 'vitc': (80, 'vitamine C'), 'vitb9': (200, 'vitamine B9'), 'vitb12': (2.5, 'vitamine B12')}
def atouts(v, rayon):
    riche, source = [], []
    if (v['fib'] or 0) >= 3: (riche if v['fib'] >= 6 else source).append('fibres')
    if v['kcal'] and (v['prot'] or 0) * 4 / v['kcal'] >= .12 and (v['prot'] or 0) >= 5: (riche if v['prot'] * 4 / v['kcal'] >= .2 else source).append('protéines')
    l = sorted(((v[k] / m, n) for k, (m, n) in VNR.items() if v.get(k) is not None and v[k] / m >= .15), reverse=True)
    for t, n in l: (riche if t >= .3 else source).append(n)
    return riche[:4], source[:3]
SOUVENT = {'legumes': 'À chaque repas', 'fruits': 'Chaque jour', 'legumineuses': 'Au moins 2 fois par semaine', 'feculents': 'Chaque jour, complet si possible', 'poissons': '2 fois par semaine, dont un poisson gras', 'crustaces': 'De temps en temps', 'laitiers': 'Chaque jour', 'noix': 'Une petite poignée par jour, sans sel', 'viandes': 'Pas à tous les repas', 'gras': 'Un peu, en variant les huiles', 'sucres': 'De temps en temps, pour le plaisir', 'herbes': 'Autant que tu veux, pour le goût', 'epicerie': 'Un peu, pour donner du goût', 'algues': 'De temps en temps, en petite quantité'}
sortie, vus = [], set()
os.makedirs(R + 'assets/cantine/a', exist_ok=True)
def poser(src, i, ou='a', t=360):
    o = f'{R}assets/cantine/{ou}/{i}.webp'
    if os.path.exists(o) or '--voir' in sys.argv: return
    im = Image.open(src)
    if ou == 'i':  # toujours montrées sur une carte blanche : pas besoin de les détourer
        im = im.convert('RGBA'); f = Image.new('RGBA', im.size, 'white'); f.alpha_composite(im); im = f.convert('RGB'); im.thumbnail((t, t), Image.LANCZOS); im.save(o, quality=74, method=6); return
    if im.convert('RGBA').getchannel('A').getextrema()[0] > 200: im = detourer(im)
    im = im.convert('RGBA'); im.thumbnail((t, t), Image.LANCZOS); im.save(o, quality=78, alpha_quality=88, method=6)
for x in cartes:
    ray = RAYON.get(x['famille']); n = sans(x['ingredient']); m = re.search(r'code (\d+)', (x['nutrition'] or {}).get('source', '')); v = C.get(m.group(1)) if m else None
    img = next((q for q in (P + x['slug'] + '.webp', f"{SRC}/public/images/menu-enfant/personnages-detoures/{x['personnage']['slug']}.webp", f"{SRC}/public/images/menu-enfant/personnages/{x['personnage']['slug']}.webp") if os.path.exists(q)), '')
    if x['ingredient'] in HORS: continue
    if not ray or NON.search(n) and 'vinaigre' not in n or not v or v['kcal'] is None or not os.path.exists(img) or n.rstrip('s') in vus or n.replace('-', ' ') in vus: continue
    k = re.escape(n).replace('\\ ', 's? '); use = sum(bool(re.search(r'\b' + k + r's?\b', t)) for t in textes)
    if not use and not (ray in COEUR and x['brut'] and len(n) <= 16): continue
    if ray in ('epicerie', 'sucres', 'gras') and use < 2: continue
    vus |= {n.rstrip('s'), n.replace('-', ' ')}; r, s = atouts(v, ray); poser(img, x['slug'])
    sortie.append(dict(id=x['slug'], nom=x['ingredient'], rayon=ray, perso=x['personnage']['nom'], mois=(x.get('saison') or {}).get('mois') or [], v=[v[k] for k in ('kcal', 'prot', 'glu', 'suc', 'lip', 'fib', 'sel')], riche=r, source=s, souvent=SOUVENT[ray], allergenes=x['allergenes'], recettes=use, ciqual=html.unescape(v['nom'])))
sortie = [a for a in sortie if a['nom'] not in {x[0] for x in AJOUTS} | {"Huile d'olive vierge extra", 'Fromage de chèvre frais'}]
for nom, code, im, ray, al, autres in AJOUTS:
    v = C[code]; r, so = ([], []) if nom in EPICES else atouts(v, ray); i = re.sub(r'[^a-z0-9]+', '-', sans(nom)); d = SRC + '/public/images/menu-enfant/'
    img = next((q for q in (P + im + '.webp', f'{d}personnages-detoures/{im}.webp', f'{d}personnages/{im}.webp') if os.path.exists(q)), None)
    if not img: print('SANS IMAGE', nom); continue
    poser(img, i); sortie.append(dict(id=i, nom=nom, rayon=ray, perso=nom, mois=[], v=[v[k] for k in ('kcal', 'prot', 'glu', 'suc', 'lip', 'fib', 'sel')], riche=r, source=so, souvent="Un œuf, c'est parfait pour changer de la viande" if i == 'oeuf' else SOUVENT[ray], allergenes=al.split() , ciqual=html.unescape(v['nom'])))
for a in sortie:
    if a['nom'] in MOIS: a['mois'] = MOIS[a['nom']]
    a.pop('recettes', None)
nut = []
for x in cartes:
    if x['slug'] in FORCES and x['categorie'] == 'super-pouvoirs' and os.path.exists(P + x['slug'] + '.webp'): poser(P + x['slug'] + '.webp', x['slug']); nut.append(dict(id=x['slug'], nom=x['ingredient'], perso=x['personnage']['nom'], force=FORCES[x['slug']], ou=re.sub(r'^Se trouve dans\s*:\s*', '', x['recette_ideale'])))
sortie.sort(key=lambda a: (list(SOUVENT).index(a['rayon']), sans(a['nom'])))
json.dump(dict(source='Table Ciqual 2025, ANSES (CC BY 4.0), doi 10.5281/zenodo.17550133', aliments=sortie, nutriments=nut), open(R + 'assets/data/aliments.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# les aliments de chaque recette : le nom le plus long gagne (« pomme de terre » avant « pomme »)
FAUX = {'pomme': r' de terre| d\'amour', 'noix': r' de (?!grenoble)', 'olive': r'', 'ail': r' des ours', 'poivron': r'', 'lait': r' de (coco|soja|riz|amande|avoine)', 'orange': r'', 'mure': r'', 'pain': r' d\'epices', 'soja': r'', 'creme': r' (de|anglaise|patissiere|glacee|dessert|brulee|aigre|de coco)', 'sel': r' de cure', 'farine': r' (d|sans)', 'pates': r' (de|d)\b(?! ble)', 'semoule': r' de (mais|mil|riz)', 'betterave': r'', 'celeri': r'[- ]rave'}
cle = sorted(((sans(a['nom']), a['id']) for a in sortie), key=lambda x: -len(x[0])); REC = R + 'assets/data/recettes.json'; recs = json.load(open(REC))
cle += [(m, re.sub(r'[^a-z0-9]+', '-', sans(x[0]))) for x in AJOUTS for m in x[5].split('|') if m] + [("huile d'olive", 'huile-d-olive'), ('tomate', 'tomate-ronde'), ('radis', 'radis-rouge'), ('crevette', 'crevette'), ('moule', 'moule-commune'), ('pois casse', 'petits-pois'), ('petit pois', 'petits-pois'), ('asperge', 'asperge-verte'), ('haricot vert', 'haricot-vert')] + [(m, a) for a, l in {
    'betterave-rouge': 'betterave', 'celeri-branche': 'celeri', 'chou-frise': 'chou kale|kale', 'feta-aop': 'feta', 'cresson-de-fontaine': 'cresson', 'pates': 'spaghetti|penne|macaroni|tagliatelle|linguine|fusilli|farfalle|rigatoni|coquillette|orecchiette', 'pain': 'baguette',
    'melon-cantaloup': 'melon', 'laitue': 'salade verte|mesclun|salade melangee|jeunes pousses|romaine|frisee', 'bette-ou-blette': 'blette|bette', 'pomelo': 'pamplemousse|pamplemousse rose', 'citron-vert': 'lime', 'levure-de-boulanger': 'levure de boulanger|levure boulangere', 'fromage-blanc-nature': 'fromage blanc',
    'porc': 'lard|poitrine fumee|bacon|pancetta', 'crevette': 'gambas', 'champignon': 'cepe|shiitake|pleurote|girolle', 'farine-de-ble': 'farine', 'semoule-de-ble-dur': 'semoule|semoule de ble', 'epinard': 'pousses d\'epinard', 'orge-perlee': 'orge perle', 'biscuit-sec': 'biscuits sables'}.items() for m in l.split('|')]; cle.sort(key=lambda x: -len(x[0]))
autres = {}  # les ingrédients sans personnage : leur nom sur la liste de courses, et leur rayon
for r in recs:
    al = []
    for i in r['ing']:
        n = sans(i[0])
        n = re.sub(r"\b(bien )?mure?s?\b(?= |$|,)(?<!^mures)", '', n) if not n.startswith('mure') else n
        if not n.startswith("huile d'olive"): n = re.sub(r"\b(huile|bouillon|sauce|fecule|creme|vinaigre|farine) d[eu'].*|\bsauce soja.*|poudre d'ail", lambda m: m.group(0) if m.group(0).startswith(('farine de ble', 'farine de froment', 'vinaigre')) else '', n)
        plein = sans(i[0]); vrai = next((k for k, a in cle if k.startswith(('huile', 'vinaigre', 'farine d', 'sauce', 'sirop')) and plein.startswith(k)), None)
        if vrai: n = vrai
        n = re.sub(r"(graisse|gesiers?|foie gras|rillettes) .*canard.*|graines? de coriandre|coriandre (moulue|en (poudre|grains?|graines?))|(sucre|glace|yaourt|creme|extrait|arome)( a la| de)? vanillee?|farine de (?!ble|froment|riz\\b(?! glu)|sarrasin).*|semoule de (mais|mil|riz).*|pain d'epices.*", '', n)
        n = re.sub(r"sucre semoule", 'sucre', re.sub(r"\b(au sel|au lait|viande de chevre|aux? cepes|sel de celeri|(?<=sel) pour .*|saindoux.*)\b", '', n))
        # d'abord ce qui est écrit avant la parenthèse, « ou » et « pour »
        n0 = re.split(r" ou | pour |, ", re.sub(r"\(.*?\)", '', n))[0]
        for k, a, n in [(k, a, n0) for k, a in cle] + [(k, a, n) for k, a in cle]:
            m = a and re.search(r'\b' + re.escape(k).replace('\\ ', '[sx]? ') + r'[sx]?\b(?!' + (FAUX.get(k) or '\0') + ')', n)
            if m:
                if a not in al: al.append(a)
                i[3:] = [a]
                break
        else: del i[3:]; autres[i[0].lower()] = None
    r['al'] = al
json.dump(recs, open(REC, 'w'), ensure_ascii=False, separators=(',', ':'))
RAYONS = [('legumes', r"oignon|echalote|ail\b|salade|laitue|pousse|germe|radis|poireau|chou|courg|carotte|celeri|fenouil|epinard|champignon|bolet|cepe|girolle|poivron|piment (frais|vert|rouge|oiseau)|tomate|legume|bambou|manioc|taro|igname|okra|kimchi|choucroute|cornichon|mesclun|endive|cresson|haricots? (vert|plat)|navet|blette|cactus|nopal|concombre"), ('fruits', r"citron|orange|fruit|pomme\b|poire|raisin|baie|cerise|fraise|framboise|myrtille|mangue|ananas|banane|yuzu|combava|tamarin|cranberr|canneberge|pruneau|datte|figue|abricot|zeste|jus de|kiwi|melon|peche|grenade|goyave|litchi|papaye"),
 ('legumineuses', r"haricots? (rouge|blanc|noir)|lentille|pois |feve|tofu|tempeh|edamame|soja\b(?!.*sauce)"), ('laitiers', r"lait|creme|fromage|yaourt|beurre|mascarpone|ricotta|parmesan|feta|mozzarella|cheddar|gruyere|comte|emmental|brie|camembert|roquefort|bleu\b|skyr|petit.suisse|kefir|paneer|halloumi|burrata|ghee|mimolette|raclette|reblochon|cantal|tomme|chevre|faisselle|pecorino|gouda|labneh"),
 ('viandes', r"boeuf|veau|porc|agneau|mouton|poulet|dinde|canard|volaille|jambon|lardon|saucisse|chorizo|bacon|viande|steak|oeuf|pancetta|merguez|pintade|chapon|cote|gigot|epaule|foie|speck|bresaola|coppa|mortadelle|salami|pate en"), ('poissons', r"saumon|thon|cabillaud|morue|poisson|truite|sardine|anchois|maquereau|hareng|haddock|lotte|bar\b|dorade|sole\b|surimi|lieu|merlu|colin|tilapia|bonite"), ('crustaces', r"crevette|crabe|homard|langoustine|gambas|moule|calmar|poulpe|seiche|saint-jacques|palourde|coque|bulot"),
 ('feculents', r"pain|riz|pate|farine|semoule|boulgour|quinoa|nouille|vermicelle|spaghetti|tortilla|brioche|feuillet|brisee|polenta|mais|pomme de terre|patate|gnocchi|galette|biscotte|chapelure|flocon|avoine|cereale|fecule|maizena|lasagne|ravioli|macaroni|penne|tagliatelle|baguette|bun|naan|pita|biscuit|boudoir|speculoos|sable|crepe|wrap|blini|toast|tapioca|orge|epeautre|sarrasin|filo|brick|muesli|granola|couscous|millet|sorgho"), ('noix', r"noix|noisette|amande|pistache|cajou|pignon|sesame|graine|cacahuete|arachide|praline|chataigne|marron|tahin|lin\b|chia|pavot"),
 ('gras', r"huile|margarine|saindoux|graisse"), ('sucres', r"sucre|miel|sirop|chocolat|cacao|confiture|caramel|bonbon|vergeoise|cassonade|gelee|pate a tartiner|marshmallow|guimauve|nougat|pepite|vermicelles? (color|choco)|dragee|melasse|compote"), ('herbes', r"poivre|persil|coriandre|menthe|basilic|thym|laurier|romarin|aneth|ciboulette|estragon|cumin|paprika|cannelle|muscade|girofle|curry|curcuma|safran|gingembre|origan|epice|herbe|sauge|cardamome|anis|badiane|fenugrec|sumac|za'?atar|piment|massala|masala|ras el|vanille|citronnelle|bouquet garni|cerfeuil|marjolaine|livech|reine")]
ENLEVE = r"\b(frais|fraiche?s?|fraîche?s?|moulue?s?|finement|hachée?s?|râpée?s?|entière?s?|en poudre|du moulin|bien|mûre?s?|fine?s?|cisel\w+|émincée?s?|concassée?s?|froide?|tiède|fondue?|ramollie?|pommade|bio|non traitée?s?|environ|surgelée?s?|décongelée?s?|cuite?s?|séchée?s?|sèche?s?|liquide|grossièrement|en morceaux|en dés|fraîchement|de qualité|maison)\b"
NOMS = [(r"^(sel|fleur de sel|gros sel)\b", ('sel', 'epicerie')), (r"^poivre\b", ('poivre', 'herbes')), (r"^(clous? de girofle)", ('clous de girofle', 'herbes')), (r"muscade", ('noix de muscade', 'herbes')), (r"^huile (neutre|vegetale)", ('huile neutre', 'gras')), (r"^levure (boulangere|de boulanger)", ('levure de boulanger', 'epicerie')), (r"^(levure chimique|poudre a lever)", ('levure chimique', 'epicerie')), (r"^(extrait|arome) de vanille", ('extrait de vanille', 'epicerie')), (r"^bicarbonate", ('bicarbonate alimentaire', 'epicerie')),
 (r"^graines de (cumin|coriandre|fenouil|carvi|moutarde)", (None, 'herbes')), (r"betterave", ('betterave', 'legumes')), (r"^sauce (de )?soja|tamari\b", ('sauce soja', 'epicerie')), (r"^(sauce (de )?poisson|nuoc)", ('sauce de poisson', 'epicerie')), (r"^bouillon de legumes", ('bouillon de légumes', 'epicerie')), (r"^(bouillon|fond) de (volaille|poulet)", ('bouillon de volaille', 'epicerie')), (r"^bouillon de b", ('bouillon de bœuf', 'epicerie')), (r"^capres", ('câpres', 'epicerie')), (r"^fecule", (None, 'feculents')), (r"pitaya|physalis|ramboutan|durian|longane|airelle|pamplemousse|plantain|^lime$", (None, 'fruits')),
 (r"citronnelle|ciboule|\bcive|baies roses|carvi|dukkah|berbere|galanga|livech", (None, 'herbes')), (r"lard|poitrine fumee|pastrami|poule |bavette|vacio|figatellu", (None, 'viandes')), (r"provolone|cottage|yogourt|metton", (None, 'laitiers')), (r"shiitake|pleurote|trompette|pak.choi|frisee|romaine|puha", (None, 'legumes')), (r"niebe|flageolet|mogette|haricots secs", (None, 'legumineuses')), (r"eglefin|saint-pierre|sprat", (None, 'poissons')), (r"injera|linguine|rigatoni|farfalle|orecchiette|casarecce|trofie|fregola|attieke|fonio|couac|^ble\b|^atta", (None, 'feculents')), (r"wakame|kombu|nori|algue", (None, 'algues'))]
for x in autres:
    n = re.sub(r"\(.*?\)|,.*| pour .*| à température.*", '', x); n = re.sub(r"^(gousses?|feuilles?|brins?|tiges?|bâtons?|branches?|pincées?|bottes?|tranches?|zestes?|jus|blancs?|jaunes?) d(e |')", '', n.strip())
    court = re.sub(r'\s+', ' ', re.sub(ENLEVE, '', n)).strip(" -'") or n.strip() or x
    q = sans(court); t = sans(x); ray = next((k for k, e in RAYONS if re.search(e, q)), None) or next((k for k, e in RAYONS if re.search(e, t)), 'epicerie')
    if re.match(r"(sauce|vinaigre|bouillon|levure|sel\b|fleur de sel|gros sel|moutarde|concentre|fond de)", q): ray = 'epicerie'
    if re.search(r"^(extrait|arome|gousse de vanille|huile)", q): ray = 'gras' if q.startswith('huile') else 'epicerie'
    for e, (nom, rr) in NOMS:
        if re.search(e, q): court, ray = nom or court, rr
    autres[x] = [court, ray]
autres = {k: v for k, v in autres.items() if not re.match(r"(eau|glacons?|eau .*)$", sans(v[0])) or re.search(r"eau de (coco|rose|fleur)", k)}
# leur image : le personnage s'il existe, sinon la photo ; tous les mots du nom de l'image doivent être dans l'ingrédient
I = SRC + '/database/data/ingredients/images/'; d = SRC + '/public/images/menu-enfant/'; mots = lambda t: {re.sub(r'(?<=...)[sx]$', '', w) for w in re.split(r'[^a-z0-9]+', t) if len(w) > 1} - {'de', 'du', 'des', 'la', 'le', 'ou', 'et', 'en', 'aux', 'au', 'les', 'un', 'pour'}
IMG = {}
for dos in (I, d + 'personnages/', d + 'personnages-detoures/', P):
    for f in os.listdir(dos):
        if f.endswith('.webp'): IMG[f[:-5]] = dos + f
IDX = [(mots(k), k) for k in IMG]; PREF = [(r'sucre vanille', 'sucre-vanille'), (r'(glace|creme glacee) vanille', 'glace-a-la-vanille'), (r'biscuits vanille', 'biscuit-sable-digestif'), (r'arachide.*sucree|pate d.arachide', 'pate-d-arachide'), (r'speculoos', 'biscuit-speculoos'), (r'^jus de tamarin', 'tamarin'), (r'^sirop de rose|petales de rose', 'petale-de-rose'), (r"^fecule de mais|maizena|amidon de mais", 'fecule-de-mais'), (r"poudre a (lever|pate)|levure chimique", 'levure-chimique-ou-poudre-a-lever'), (r"vanille", 'vanessa-vanille'), (r"^baies? roses?", 'baie-de-poivrier-rose'), (r"nuoc.mam|sauce (de )?poisson", 'sauce-nuoc-mam-ou-sauce-au-poisson'), (r"badiane", 'anis-etoile'),
    (r"cream cheese|fromage (nature|a tartiner)|fromage type carre|^fromage$", 'fromage-frais-a-tartiner'), (r"huile (neutre|vegetale)", 'huile-vegetale'), (r"gelatine", 'gelatine'), (r"pitaya", 'pitaya'), (r"bouillon de (volaille|poul)|fond (blanc|brun)? ?de volaille", 'bouillon-de-volaille'), (r"bouillon", 'bouillon-de-legumes'), (r"citronnelle", 'citronnelle'), (r"^cive|ciboule", 'ciboule'),
    (r"fruits rouges", 'fruits-rouges'), (r"edamame", 'edamame'), (r"kombu", 'kombu'), (r"speculoos", 'biscuit-speculoos'), (r"durian", 'duriano'), (r"za.atar", 'za-atar'), (r"mais", 'mais'), (r"poisson", 'poisson-blanc'), (r"hibiscus", 'fleur-d-hibiscus'), (r"longane?", 'longan'), (r"glace (pilee|en bloc)|glacon", 'glace-pilee'),
    (r"wasabi", 'wasabi'), (r"yogourt", 'yaourt-nature'), (r"baies ou fruits", 'fruits-rouges'), (r"bicarbonate", 'bicarbonate-de-soude'), (r"lizano", 'sauce-worcestershire'), (r"labneh", 'labne'), (r"graisse de confit", 'graisse-de-canard'), (r"fenugrec", 'fenugrec'), (r"rocou", 'rocou'), (r"bleu d", 'fromage-bleu-d-auvergne'), (r"niebe", 'niebe'), (r"carvi", 'carvi'), (r"truffe", 'truffe-noire'), (r"bavette", 'bavette-de-boeuf'),
    (r"bois d.inde", 'piment-de-la-jamaique'), (r"nigelle", 'nigelle'), (r"canette", 'canard'), (r"casarecce", 'trofie'), (r"\bcolin", 'filet-de-colin'), (r"coquelet", 'poussin'), (r"eglefin", 'filet-de-poisson-blanc'), (r"galette de sarrasin", 'crepe'), (r"sarrasin", 'sarrasin-entier'), (r"flageolet", 'haricot-flageolet'), (r"lotte", 'lotte'), (r"figatellu", 'saucisse-fumee'), (r"lasagne", 'feuille-de-lasagne'), (r"mogette", 'haricot-blanc'), (r"\bbar\b", 'bar'),
    (r"nere", 'soumbala'), (r"pastrami", 'pastrami-de-boeuf'), (r"tome|tomme", 'tomme-de-brebis'), (r"combava|kaffir", 'feuille-de-combava'), (r"^atta", 'farine-atta'), (r"glucose", 'glucose-atomise'), (r"pandan", 'feuille-de-pandan'), (r"tapioca", 'perle-de-tapioca'), (r"guimauve", 'guimauve-ou-marshmallow'), (r"fleur d.oranger", 'eau-de-fleur-d-oranger'), (r"creme d.amande", 'puree-d-amande'), (r"biscuit roule", 'biscuit-de-savoie'), (r"estragon", 'estragon'), (r"stabilisant", 'stabilisateur-pour-sorbet'), (r"cardamome", 'cardamome-verte'), (r"ginger", 'ginger-ale'), (r"sirop de canne", 'sirop-de-sucre-de-canne')]
def image_de(x, court):
    for t in (sans(re.sub(r"\(.*?\)|,.*", '', x)), sans(court)):
        m = mots(t); l = [(len(a), k in IMG and I not in IMG[k], -len(k), k) for a, k in IDX if a and a <= m and k not in ('sauce', 'eau', 'sirop', 'cereales', 'legumes', 'fromage', 'huile', 'lait', 'farce', 'graines', 'poisson', 'pain', 'vert', 'feuille', 'sucre', 'beurre')]
        # le premier mot compte : « farine de manioc » n'est pas du manioc
        l = [q for q in l if next(iter(re.findall(r'[a-z0-9]{3,}', q[3])), '')[:4] == next(iter(re.findall(r'[a-z0-9]{3,}', t)), '')[:4] or q[0] == len(m) or len(m) > 3 and q[0] >= 2]
        if l: return max(l)[3]
    t = sans(x); return next((k for e, k in PREF if re.search(e, t) and k in IMG), None)
os.makedirs(R + 'assets/cantine/i', exist_ok=True); SANS = []; faits = set()
for x, v in autres.items():
    k = next((k for e, k in PREF[:19] if re.search(e, sans(x)) and k in IMG), None) or image_de(x, v[0])
    if k == 'pates': k = 'pate-brisee'
    if k: v.append(k); faits.add(k)
    else: SANS.append(x)
# la même image, le même produit : un seul nom sur la liste de courses
GARDE = {'vanessa-vanille', 'poisson-blanc', 'confiture', 'pate-brisee', 'mais', 'biscuit-speculoos', 'truffe-noire'}
for k in faits - GARDE:
    noms = collections.Counter(v[0] for v in autres.values() if v[2:] == [k]); nom = min(noms, key=lambda n: (-noms[n], len(n)))
    for v in autres.values():
        if v[2:] == [k]: v[0] = nom
print(len(faits), 'images ;', len(SANS), 'sans image :', SANS)
if '--voir' in sys.argv: print(sorted((v[2], x) for x, v in autres.items() if len(v) > 2)); sys.exit()
for k in sorted(faits): poser(IMG[k], k, 'i', 300)
for f in os.listdir(R + 'assets/cantine/i'):
    if f[:-5] not in faits: os.remove(R + 'assets/cantine/i/' + f)
# la recette montre aussi cette image
for r in recs:
    for i in r['ing']:
        v = autres.get(i[0].lower())
        if len(i) == 3 and v and len(v) > 2: i += [None, v[2]]
json.dump(recs, open(REC, 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(autres, open(R + 'assets/data/courses.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(autres), 'ingrédients sans personnage', len({v[0] for v in autres.values()}))
import collections; print('aliments par recette', collections.Counter(len(r['al']) for r in recs)); print(len(sortie), collections.Counter(a['rayon'] for a in sortie), len(nut)); print([a['nom'] for a in sortie]); print([(a['id'], a['riche'], a['source'], a['ciqual']) for a in sortie if a['id'] in ('carotte', 'orange', 'saumon', 'lentille-verte', 'emmental', 'oeuf', 'amande')]); print([(x['id'], x['ou']) for x in nut], set(FORCES) - {x['id'] for x in nut})