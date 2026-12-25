"""Choisit les 1 500 recettes FoodEatUp des enfants et les aliments de la cantine.
    python3 choisir.py <dépôt stockvisionai> <ciqual.json> [--images]
Source : les recettes et les cartes d'aliments FoodEatUp. Écartés : les recettes tirées de livres d'auteurs, l'alcool,
le café, le cru (viande, poisson, œuf), la friture, le difficile, et les valeurs nutritionnelles qui ne se tiennent pas."""
import collections, functools, glob, json, os, re, sys, unicodedata
SRC, CIQ = sys.argv[1:3]; D = SRC + '/database/data/'; R = os.path.dirname(os.path.abspath(__file__)) + '/../../'
sans = lambda s: unicodedata.normalize('NFD', str(s).lower().replace('œ', 'oe').replace('’', "'")).encode('ascii', 'ignore').decode()
ALCOOL = re.compile(r"\b(vins?|biere|rhum|vodka|gin|whisky|whiskey|absinthe|liqueur|cognac|armagnac|calvados|porto|madere|marsala|champagne|cremant|prosecco|cava|cidre|sake|mirin|shaoxing|kirsch|vermouth|martini|amaretto|cointreau|grand marnier|ouzo|pastis|anisette|guinness|stout|eau[- ]de[- ]vie|cachaca|pisco|tequila|mezcal|triple sec|arak|raki|grappa|limoncello|baileys|kahlua|xeres|sherry|sangria|soju|makgeolli|muscat|aquavit|akvavit|schnaps|curacao|campari|aperol|chartreuse|alcool|brandy|bourbon|hydromel|pommeau|picon|noilly|flamber|flambe)\b")
PERMIS = re.compile(r"vinaigre[^,;]*|vanille[^,;]*bourbon|bourbon[^,;]*vanille|sans alcool|desalcoolise\w*|feuilles? de vigne|raisins? muscat|levure de biere|gingembre|ginger beer|panais|sucre de vin")
CAFE = re.compile(r"\b(cafe|espresso|expresso|nescafe|matcha|guarana|energisante|red bull|cola|the (noir|vert)|earl grey|sencha|chai|mate|khat|coca|chanvre|cannabis|betel)\b")
CRU = re.compile(r"\b(tartare|carpaccio|sashimi|ceviche|cebiche|tiradito|sushis?|nigiri|chirashi|poke|gravlax|huitres?|kitfo|crudo|steak tartare|marine[es]? cru|poisson cru|boeuf cru|oursins?|mett|kibbeh nayyeh|foie gras|escargots?|insectes?|grillons?|chenilles?|cervelle|testicules?|rognons?|tripes?|andouillette|boudin noir|sang|vivante?s?)\b")
OEUF = re.compile(r"\b(mayonnaise|aioli|rouille|mousse|tiramisu|sabayon|zabaione|royal icing|glace royale|lait de poule|eggnog|ile flottante)\b")
FRIT = re.compile(r"friteuse|bain d'huile|huile de friture|huile pour friture|huile .{0,18}friture|\bfrire\b|plonge\w* dans l'huile|fugu|azote|siphon|chalumeau")
ADULTE = re.compile(r"couteau|coupe|emince|taille|tranche|hache|cisele|epluche|pele|rape|mandoline|denoyaute|four\b|enfourne|prechauff|feu|poele|casserole|cocotte|bouill|ebullition|frem|mijot|saisi|dorer|revenir|cuire|cuisson|grill|mixe|mixeur|blender|robot|batteur|huile chaude|caramel|bain-marie|vapeur|egoutte|chaud|barbecue|plancha|air fryer|demoule|\bsuer\b|chauff|faire fondre|fais fondre|\bfondre\b|color[ea]|\bsaute[rsz]?\b|\bwok\b|braise|brulant|\bdores?\b|\bdoree?s?\b|blondir|\broux\b|reduire|reduction|torref|flamb|saisir|\blames?\b|decoup|desoss|decortiqu|ciseau|noyau|parer\b|zeste[rz]\b|centrifug|hachoir|\b(6|7|8|9|1\d|2\d)\d ?°")
PETIT = re.compile(r"melange|verse|ajoute|lave|rince|petri|parseme|saupoudre|decore|dispose|repartis|garni|ecrase|roule|forme|faconne|emiette|etale|arrose|dresse|depose|assemble|remue|fouette|effeuille|sers|servir|pose|recouvre|tartine|superpose|presse|badigeonne|monte")
POISSON = re.compile(r"nuoc|sauce poisson|dashi|bonito|saumon|thon|cabillaud|morue|colin|lieu|merlu|truite|sardine|maquereau|dorade|daurade|\bbar\b|\bsole\b|poisson|anchois|hareng|crevette|moule|calmar|seiche|poulpe|crabe|homard|langoust|saint-jacques|palourde|coque\b|surimi|haddock|lotte|tilapia|capitaine|gambas")
VIANDE = re.compile(r"gelatine|boeuf|veau|porc|agneau|mouton|poulet|dinde|canard|pintade|lapin|jambon|lardon|saucisse|merguez|chorizo|bacon|viande|steak|caille|chevreuil|coq\b|poitrine|pancetta|boudin|volaille|\boie\b|salami|speck")
FITNESS = re.compile(r'protein|post-entrain|musculation|minceur|regime|brule|detox|light\b|allege|keto|cetogene|seche\b.{0,8}sport')
COCKTAIL = re.compile(r'cocktail|mojito|caipirinha|tonic|spritz|margarita|daiquiri|pina colada|mocktail|punch|bellini|mimosa sans|sangria|biere|shot|\btruffe noire')
def repas(x, col):
    n, c, t = sans(x['nom']), x.get('categorie') or '', sans(' '.join(x.get('tags') or []) + ' ' + str(x.get('sous_categorie')))
    if c in ('sauce', 'assaisonnement', 'cocktail') and c != 'cocktail' or col in ('sauces', 'assaisonnements'): return None
    if c in ('boisson', 'cocktail') or col == 'cocktails-sans-alcool' or re.search(r'smoothie|milk-?shake|limonade|citronnade|\bjus\b(?! de (viande|cuisson))|infusion|chocolat chaud|lassi|orangeade', n): return 'boisson'
    if col == 'gouters-enfants' or 'gouter' in t: return 'gouter' if c in ('dessert', 'snack', 'boulangerie', 'petit_dejeuner') or col == 'gouters-enfants' else None
    if c == 'petit_dejeuner': return 'petit-dej'
    if re.search(r'fromage', t + ' ' + n) and c in ('aperitif', 'snack', 'amuse_bouche', 'entree_salade', 'accompagnement') and re.search(r'fromage|chevre|feta|halloumi|camembert|brie|comte|mozzarella|labneh|ricotta|paneer', n): return 'fromage'
    if c == 'dessert': return 'gouter' if re.search(r'biscuit|cookie|sable|madeleine|financier|muffin|cake|brownie|barre|gaufre|beignet|crepe|pancake|boule|galette|scone|goz|brioche|langue', n + ' ' + t) else 'dessert'
    if c in ('entree_salade', 'soupe', 'amuse_bouche', 'aperitif'): return 'entree'
    if c == 'accompagnement': return 'accompagnement'
    if c in ('plat_principal', 'plat_francais', 'cuisine_du_monde', 'vegetarien', 'street_food', 'burger', 'pizza', 'kebab', 'plat_poisson'): return 'plat'
    return None
KCAL = {'petit-dej': (120, 560), 'entree': (40, 420), 'plat': (220, 780), 'accompagnement': (60, 420), 'fromage': (60, 400), 'dessert': (60, 480), 'gouter': (70, 400), 'boisson': (5, 260)}
QUOTA = {'petit-dej': 128, 'entree': 300, 'plat': 508, 'accompagnement': 130, 'fromage': 19, 'dessert': 212, 'gouter': 114, 'boisson': 89}
FETE = {'noel': 'noel', 'nouvel-an': 'nouvel-an'}
raisons = collections.Counter(); bons = []
for f in sorted(glob.glob(D + 'recettes-collections/*.json') + glob.glob(D + 'recettes-monde/*.json') + glob.glob(D + 'recettes-maitres/*.json')):
    d = json.load(open(f)); g = f.split('/')[-2]; pre = {'recettes-monde': 'monde', 'recettes-maitres': ''}.get(g, d.get('prefixe') or '')
    if os.path.basename(f).startswith('livre-') or d['slug'] in ('cocktails-alcool', 'foodporn'): raisons['livre ou collection écartée'] += len(d['recettes']); continue
    for rang, x in enumerate(d['recettes'], 1):
        x.setdefault('etapes', x.get(' etapes') or [])
        slug = (pre + '-' if pre else '') + f"{d['slug']}-{rang:02d}"
        im = next((p for p in (f'{D}{g}/images-ia/{slug}.webp', f'{D}{g}/images/{slug}.webp') if os.path.exists(p)), None)
        if im and '/images/' in im and x.get('image_credit'): im = None
        ing = sans(' ; '.join(i['nom'] for i in x['ingredients'])); et = sans(' '.join(e.get('titre', '') + ' ' + e.get('texte', '') for e in x.get('etapes') or [])); n = sans(x['nom']); tout = PERMIS.sub(' ', ing + ' ; ' + n)
        q = x.get('nutrition_estimative'); q = q if isinstance(q, dict) else {}; k, p, gl, l = (q.get(a) or 0 for a in ('kcal_portion', 'proteines_g', 'glucides_g', 'lipides_g')); m = repas(x, d['slug'])
        def non():
            if x.get('source_livre') or x.get('doublon_de'): return 'livre ou doublon'
            if FITNESS.search(n + ' ' + sans(x.get('tags'))) or d['slug'] in ('hyperproteine', 'poids-sante'): return 'régime ou sport'
            if COCKTAIL.search(n): return 'faux cocktail'
            if n.strip() in ('soupe aux pois', 'pouding chomeur', 'tarte au sucre', 'morue salee de terre-neuve', 'bagel de montreal', 'pate au saumon', 'XX'): return 'pas de photo'
            if m is None: return 'sauce ou hors repas'
            if x.get('difficulte') == 'difficile': return 'difficile'
            if ALCOOL.search(tout) or ALCOOL.search(PERMIS.sub(' ', et)): return 'alcool'
            if CAFE.search(ing + ' ; ' + n): return 'café, thé'
            if CRU.search(n + ' ; ' + ing): return 'cru ou abats'
            if OEUF.search(n + ' ' + ing) or (re.search(r'\boeufs?\b|jaunes?|blancs? d', ing) and not x.get('temps_cuisson_min')): return 'œuf cru possible'
            if FRIT.search(et + ' ' + ing + ' ' + sans(x['cuisson'])) : return 'friture'
            if not 3 <= len(x['etapes']) <= 9 or not 3 <= len(x['ingredients']) <= 14: return 'trop long ou trop court'
            if x['temps_preparation_min'] > 50 or x['temps_cuisson_min'] > 150: return 'trop long ou trop court'
            if not KCAL[m][0] <= k <= KCAL[m][1] or abs(4 * p + 4 * gl + 9 * l - k) > max(25, .22 * k): return 'valeurs nutritionnelles'
        r = non()
        if r: raisons[r] += 1; continue
        sansphoto = not im
        t = n + ' ' + sans(' '.join((x.get('tags') or []) + (x.get('occasions') or [])))
        fete = FETE.get(d['slug']) or ('noel' if re.search(r'\bnoel\b', t) else 'paques' if re.search(r'\bpaques\b|\bpascal|mona de|hot cross|kulich|paskha|tsoureki|colomba|osterlamm|lamala', t) else 'nouvel-an' if re.search(r'nouvel an|reveillon|osechi|vasilopita', t) else 'carnaval' if 'carnaval' in t else 'halloween' if 'halloween' in t else 'chandeleur' if 'chandeleur' in t else 'epiphanie' if re.search(r'epiphanie|galette des rois', t) else None)
        note = {'facile': 6}.get(x['difficulte'], 0) + (3 if len(x['ingredients']) <= 9 else 0) + (2 if x['temps_preparation_min'] <= 25 else 0) + (4 if x.get('popularite') in ('grand_classique', 'classique') else 0) + (3 if d['slug'] in ('gouters-enfants', 'economiques', 'noel', 'nouvel-an', 'vegetarien') else 0) + (2 if g == 'recettes-maitres' else 0) - (3 if x.get('_a_revoir') else 0) + (5 if fete else 0) - (2 if d['slug'] == 'air-fryer' else 0)
        prot = 'poisson' if POISSON.search(ing) else 'viande' if VIANDE.search(ing) else 'vege'
        bons.append(dict(slug=slug, x=x, repas=m, im=im, prompt=x.get('prompt_image') if sansphoto else None, note=note, fete=fete, pays=d['slug'] if g == 'recettes-monde' else None, hote=d['slug'] if g == 'recettes-maitres' else None, region=x.get('terroir_region'), prot=prot, groupe=d['slug']))
print(len(bons), 'recettes possibles, dont sans photo', sum(not b['im'] for b in bons)); print(raisons.most_common()); print(collections.Counter(b['repas'] for b in bons)); print('fêtes', collections.Counter(b['fete'] for b in bons)); print('pays', len({b['pays'] for b in bons if b['pays']}), sorted(collections.Counter(b['pays'] for b in bons if b['pays']).items(), key=lambda e: e[1])[:12])

def principal(n): return sans(n).split('(')[0].strip()
@functools.lru_cache(None)
def mots(n): return frozenset(m.rstrip('s') for m in re.findall(r'[a-z]{4,}', principal(n)) if m not in ('avec', 'maison', 'facon', 'pour', 'petits', 'petites', 'grand', 'aux', 'fryer'))
def paques():
    """Les recettes de Pâques écrites pour l'école : nutriments calculés sur la table Ciqual 2025 (ANSES)."""
    C = json.load(open(CIQ)); r = []
    for bloc in open(os.path.dirname(os.path.abspath(__file__)) + '/paques.txt', encoding='utf-8').read().split('\n@')[1:]:
        L = bloc.strip().split('\n'); nom, m, pays, por, pre, cui, tem, al, desc, mot = L[0].split('|'); por = int(por); ing, et, v = [], [], collections.Counter()
        for l in L[1:]:
            if l[0] == '>': a, b, c = l[1:].strip().split('|'); et.append(dict(titre=a, texte=b, duree_min=int(c)))
            else:
                q, u, n, code, g = l.split('|'); ing.append(dict(nom=n, quantite=float(q), unite=u or 'pièce'))
                if code and float(g):
                    for k in ('kcal', 'prot', 'glu', 'lip', 'fib', 'suc', 'sel'): v[k] += (C[code][k] or 0) * float(g) / 100 / por
        r.append(dict(slug='paques-' + re.sub(r'[^a-z0-9]+', '-', sans(nom)).strip('-')[:40].strip('-'), repas=m, im=None, prompt=nom + ' : ' + desc, note=99, fete='paques', pays=None if pays == '-' else pays, hote=None, region=None, prot='poisson' if False else 'viande' if 'gigot' in sans(nom) else 'vege', groupe='paques', vf=None,
            x=dict(nom=nom, description_client=desc, mot_du_vegefruit=mot, portions=por, difficulte='facile' if int(pre) <= 25 else 'moyenne', temps_preparation_min=int(pre), temps_cuisson_min=int(cui), temps_repos_min=0, cuisson=dict(temperature_c=int(tem) if tem else None), ingredients=ing, etapes=et, allergenes=[a for a in al.split(',') if a], materiel=[], conservation='', tags=[], nutrition_estimative=dict(kcal_portion=round(v['kcal']), proteines_g=round(v['prot'], 1), glucides_g=round(v['glu'], 1), lipides_g=round(v['lip'], 1)))))
    return r
def choisir():
    pris, vus, dedans = [], [], set(); place = dict(QUOTA)
    def ajoute(b):
        w = mots(b['x']['nom'])
        if b['slug'] in dedans or place[b['repas']] <= 0 or any(len(w & v) >= max(2, .75 * min(len(w), len(v))) if len(w) > 1 else w == v for v in vus): return False
        dedans.add(b['slug']); pris.append(b); vus.append(w); place[b['repas']] -= 1; return True
    for b in paques(): ajoute(b)
    tri = sorted(bons, key=lambda b: (-b['note'], b['slug']))
    for p in sorted({b['pays'] for b in tri if b['pays']}):  # chaque pays a sa table : avec photo si possible
        l = sorted([b for b in tri if b['pays'] == p], key=lambda b: b['im'] is None); n = 0; repas_vus = collections.Counter()
        limite = 6 if l and l[0]['im'] else 3
        for b in l:
            if n >= limite: break
            if repas_vus[b['repas']] >= 2 or (limite == 6 and not b['im'] and n >= 3): continue
            if ajoute(b): n += 1; repas_vus[b['repas']] += 1
    for fete, but in (('noel', 110), ('nouvel-an', 50)):
        for b in tri:
            if sum(c['fete'] == fete for c in pris) >= but: break
            if b['fete'] == fete and b['im'] and place[b['repas']] > .35 * QUOTA[b['repas']]: ajoute(b)
    parhote = collections.Counter()
    for b in tri:
        if b['im'] and b['hote'] and parhote[b['hote']] < 4 and ajoute(b): parhote[b['hote']] += 1
    for b in tri:
        if b['im'] and not (b['groupe'] == 'air-fryer' and sum(c['groupe'] == 'air-fryer' for c in pris) >= 60): ajoute(b)
    return pris, place
pris, place = choisir()
print(len(pris), 'choisies ; places libres', {k: v for k, v in place.items() if v}); print('à dessiner', sum(not b['im'] for b in pris)); print(collections.Counter(b['fete'] for b in pris), len({b['pays'] for b in pris if b['pays']}), 'pays'); print(collections.Counter(b['prot'] for b in pris)); print(collections.Counter(b['groupe'] for b in pris if not b['pays'] and not b['hote']))

# ---- ce que l'application lit
NOMS = {'maitre': None}
perso = {p['slug']: p for p in json.load(open(SRC + '/resources/menu-enfant/personnages.json'))}
def nombre(q):
    if q in (None, ''): return None
    try: q = float(q)
    except (TypeError, ValueError): return str(q)
    return int(q) if q == int(q) else round(q, 2)
def qui(e):
    t = sans(e.get('titre', '') + ' ' + e.get('texte', ''))
    return 'a' if 'adulte' in t or ADULTE.search(t) else 'm'  # a : avec un adulte ; m : à toi
# un allergène oublié est ajouté d'après les ingrédients : on n'en retire jamais
ALLERGENES = {'gluten': r"\b(farine(?! de (riz|mais|sarrasin|pois|coco|manioc|chataigne|mil|teff|sorgho|lentille))|ble\b|semoule(?! de (mais|riz))|pain|pates?\b(?! d(e|'| ))|spaghetti|penne|macaroni|boulgour|couscous|orge|seigle|epeautre|chapelure|baguette|brioche|pate (feuilletee|brisee|sablee|a pizza|filo))",
    'lait': r"\b(lait(?! de (coco|soja|amande|riz|avoine))|beurre(?! de (cacahuete|cacao|amande|noix|sesame))|creme (fraiche|liquide|epaisse|entiere)|yaourt|yogourt|fromage|emmental|comte|parmesan|mozzarella|feta|cheddar|ricotta|mascarpone|chevre|gruyere|roquefort|camembert|skyr|ghee|halloumi|burrata)",
    'oeufs': r'\b(oeufs?|mayonnaise)\b', 'arachides': r'cacahuete|arachide', 'fruits_a_coque': r'\b(amandes?|noisettes?|noix(?! de (coco|muscade|saint|jambon|veau))|pistaches?|cajou|pecan|macadamia|pralin|pignons?)\b',
    'poissons': r'\b(saumon|thon|cabillaud|morue|colin|merlu|truite|sardines?|maquereau|dorade|daurade|anchois|hareng|nuoc|poisson|dashi|bonite|tilapia|haddock|lotte|sole)\b', 'crustaces': r'\b(crevettes?|crabe|homard|langoustines?|gambas|ecrevisses?)\b', 'mollusques': r'\b(moules|calmars?|poulpe|seiche|saint-jacques|palourdes?|coques|encornets?)\b',
    'soja': r'\b(soja|tofu|tempeh|miso|edamame|shoyu|tamari)\b', 'sesame': r'\b(sesame|tahini|tahin|tahine)\b', 'moutarde': r'\bmoutarde\b', 'celeri': r'\bceleris?\b', 'lupin': r'\blupin\b'}
VEGETAL = re.compile(r"sans gluten|vegetal\w*|vegan\w*|sans lactose|sans lait")
def allergenes(x):
    r = {re.sub(r'[ -]', '_', sans(a)) for a in x.get('allergenes') or []}; r = {{'oeuf': 'oeufs', 'poisson': 'poissons'}.get(a, a) for a in r}
    for i in x['ingredients']:
        n = sans(i['nom'])
        if not VEGETAL.search(n): r |= {a for a, m in ALLERGENES.items() if re.search(m, n)}
    return sorted(r)
def fiche(b, n):
    x = b['x']; q = x['nutrition_estimative']; reg = [sans(r) for r in x.get('regimes') or []]
    f = dict(n=n, id=b['slug'], nom=re.sub(r'\s+', ' ', x['nom']).strip(), repas=b['repas'], pour=x['portions'], prep=x['temps_preparation_min'], cuit=x['temps_cuisson_min'], repos=x.get('temps_repos_min') or 0, niveau=1 if x['difficulte'] == 'facile' else 2,
        texte=x.get('description_client') or '', kcal=round(q['kcal_portion']), prot=round(q['proteines_g']), glu=round(q['glucides_g']), lip=round(q['lipides_g']),
        ing=[[i['nom'], nombre(i.get('quantite')), (i.get('unite') or '') if i.get('unite') != 'pièce' else ''] for i in x['ingredients']], etapes=[[e.get('titre') or '', e.get('texte') or '', e.get('duree_min') or 0, qui(e)] for e in x['etapes']],
        allergenes=allergenes(x), sorte=b['prot'] if b['prot'] != 'vege' else 'vege' if b['fete'] == 'paques' or 'vegetarien' in reg or 'vegan' in reg or 'vegetalien' in reg else 'autre')
    vf = b['hote'] or sans(x.get('vegefruit') or b.get('vf') or ''); f['hote'] = vf if vf in perso else None; mot = x.get('mot_du_vegefruit') or ''
    if mot: f['mot'] = mot
    a = next((e['astuce'] for e in x['etapes'] if e.get('astuce')), None)
    if a: f['astuce'] = a
    t = (x.get('cuisson') or {}).get('temperature_c')
    if isinstance(t, (int, float)) and t: f['four'] = int(t)
    if x.get('conservation'): f['garde'] = x['conservation']
    for k in ('pays', 'fete', 'region'):
        if b.get(k): f[k] = b[k]
    if b.get('pays'): c = CODE.get(b['pays']); f['pays'] = MONDE[c]['nom'] if c else 'Taïwan'; f.update({'code': c} if c else {})
    if not b['im']: f['prompt'] = b['prompt']
    return f
MONDE = json.load(open(R + 'assets/data/monde.json')); CODE = {re.sub(r'[^a-z]+', '-', sans(v['nom'])).strip('-'): k for k, v in MONDE.items()}
CODE |= {'royaume-uni': 'gb', 'coree-du-sud': 'kr', 'republique-tcheque': 'cz', 'birmanie': 'mm', 'congo': 'cd', 'cote-divoire': 'ci', 'etats-unis': 'us', 'pays-bas': 'nl', 'philippines': 'ph', 'maurice': 'mu', 'republique-dominicaine': 'do', 'vietnam': 'vn'}
ORDRE = list(QUOTA); pris.sort(key=lambda b: (ORDRE.index(b['repas']), sans(b['x']['nom'])))
fiches = [fiche(b, i) for i, b in enumerate(pris, 1)]
os.makedirs(R + 'assets/cantine/r', exist_ok=True); os.makedirs(R + 'assets/cantine/persos', exist_ok=True)
if '--images' in sys.argv:
    from PIL import Image
    for b in pris:
        o = f"{R}assets/cantine/r/{b['slug']}.webp"
        if b['im'] and not os.path.exists(o): im = Image.open(b['im']).convert('RGB'); im.thumbnail((560, 420), Image.LANCZOS); im.save(o, quality=66, method=6)
    for s in perso:
        i = next((p for p in (f'{SRC}/public/images/menu-enfant/personnages-detoures/{s}.webp', f'{SRC}/public/images/menu-enfant/personnages/{s}.webp') if os.path.exists(p)), None)
        if i and not os.path.exists(f'{R}assets/cantine/persos/{s}.webp'): im = Image.open(i).convert('RGBA'); im.thumbnail((420, 420), Image.LANCZOS); im.save(f'{R}assets/cantine/persos/{s}.webp', quality=74, method=6)
manque = [dict(id=f['id'], nom=f['nom'], prompt=f.pop('prompt')) for f in fiches if 'prompt' in f]
json.dump(manque, open(os.path.dirname(os.path.abspath(__file__)) + '/images-a-creer.json', 'w'), ensure_ascii=False, indent=1)
json.dump(fiches, open(R + 'assets/data/recettes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(fiches), 'fiches', round(os.path.getsize(R + 'assets/data/recettes.json') / 1e6, 2), 'Mo ;', len(manque), 'images à créer ; hôtes', len({f['hote'] for f in fiches}), 'sans hôte', sum(not f['hote'] for f in fiches), collections.Counter(e[3] for f in fiches for e in f['etapes']), collections.Counter(f['sorte'] for f in fiches))
print(collections.Counter(a for f in fiches for a in f['allergenes']).most_common(40))
