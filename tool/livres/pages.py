"""Les gabarits : chaque livre devient une suite de pages {classe, html, voix, texte}."""
from functools import lru_cache
import html as H, random
from catalogue import *
import jeux as J

RANG = {a: i for i, a in enumerate(AGES)}
e_ = lambda t: H.escape(str(t), quote=False)
u = lambda p: 'file://' + str(p)
STYLES = {'super-heros': 'hero', 'manga': 'manga', 'enquetes': 'enq'}
RECIT = {'contes', 'cultures', 'arts', 'monde', 'langues', 'emotions'}
COULEURS = {'Riko': '#2E8B57', 'Narrateur': '#555'}
PALETTE = ['#1F6FD0', '#B8336A', '#0E7C7B', '#C8511B', '#6B4FB0', '#A0660A', '#2C7A4B', '#D7263D']
ELEVES = {'Lina', 'Noé', 'Sofia'}


def esp(t):
    """Espaces insécables du français : pas de « ! » tout seul en début de ligne."""
    t = re.sub(r' ([!?;:»])', '\u00a0\\1', re.sub('</?[bi]>', '', str(t)).replace('Renardeau', 'Riko').replace('\u202f', '\u00a0'))
    return re.sub(r'« ', '«\u00a0', t).replace("'", '’')


def coul(nom):
    return COULEURS.get(nom) or PALETTE[sum(map(ord, nom)) % len(PALETTE)]


def img(p, c=''):
    return f'<img src="{u(p)}"{f" class={c!r}" if c else ""}>' if p else ''


def P(classe, html, voix=(), texte=''):
    v = list(voix)
    return {'classe': classe, 'html': html, 'voix': v if v and all(v) else [], 'texte': esp(re.sub(r'<[^>]+>', ' ', texte)).strip()}


def coupe(t, n):
    """Coupe un texte long entre deux phrases."""
    r = ['']
    for ph in re.findall(r'.+?(?:[.!?…]+[»”]?(?=\s|$)|$)\s*', t, re.S):
        if r[-1] and len(r[-1]) + len(ph) > n:
            r.append('')
        r[-1] += ph
    return [x.strip() for x in r if x.strip()]


def premiere(t, n=150):
    return coupe(t, n)[0]


# ---------- pages communes ----------
def couverture(l, gens=(), fond=None, image=None, contient=False, voix=()):
    c = NOMS_CATS[l['cat']]
    st = STYLES.get(l['cat'], '')
    n = len(l['titre'])
    haut = f'<div class="haut"><span>{e_(c[1])}</span><b>{l["age"]} ans</b></div><h1 class="ajuste">{e_(esp(l["titre"]))}</h1>'
    bas = '<div class="bas"><span>La bibliothèque de Riko</span><span>L’école de Riko</span></div>'
    if image:
        corps = f'<div class="cadre {"contient" if contient else ""}">{img(image)}</div>'
        f = ''
    else:
        f = img(fond, 'fond') + ('<div class="rayons"></div>' if st == 'hero' else '') + '<div class="voile"></div>'
        corps = '<div class="gens">' + ''.join(img(g) for g in gens if g) + '</div>'
    return P(f'couv {st}', f + haut + corps + bas, voix, l['titre'] + '. ' + l['resume'])


def fin(l, question='', plus=()):
    liens = []
    for n in l['lecons']:
        liens.append(('Leçon', LECONS[n]['titre']))
    if l.get('episode'):
        liens.append(('Film', (MIAM.get(l['episode']) or SERIE.get(l['episode']))['titre']))
    liens += list(plus)
    if l['genre'] == 'miam' or l['genre'] == 'menu':
        liens.append(('Cantine', 'Toutes les recettes, étape par étape'))
    if not liens:
        liens = [{'metiers': ('Jeu', 'Le grand forum des métiers'), 'jeux': ('Jeux', 'La salle de jeux de Riko'), 'coloriage': ('Atelier', 'Les coloriages et les kits à fabriquer'),
                  'vf': ('Cantine', 'Les Végé-fruités et leurs recettes'), 'pays': ('Carte', 'Le grand monde et ses 195 pays'), 'arbres': ('Cartes', 'L’album des arbres et des fleurs')}[l['genre']]]
    vue = image_lecon(l['lecons'][0]) if l['lecons'] else None
    if l.get('recettes') or l['genre'] == 'miam':
        vue = APPLI / f"assets/cantine/r/{(l.get('recettes') or [MIAM[l['src']]['recette']])[0]}.webp"
    h = f'<div class="f fin"><div class="duo">{img(perso("riko", "!", len(l["titre"])), "rk")}{"<figure>" + img(vue) + "</figure>" if vue else ""}</div><h2>Fin</h2>'
    if question:
        h += f'<p class="q">{e_(esp(question))}</p>'
    h += '<div class="li"><h3>À retrouver dans l’application</h3>' + ''.join(f'<p><i>{a}</i>{e_(esp(b))}</p>' for a, b in liens) + '</div></div>'
    return P('', h, (), 'Fin. ' + question)


def page_lecon(n, s, titre, court=False):
    t = premiere(s['texte'], 130) if court else s['texte']
    h = f'<div class="ill"><img class="fond" src="{u(s["image"])}"></div><div class="txt ajuste">' + (f'<div class="t">{e_(esp(titre))}</div>' if not court else '') + f'<p>{e_(esp(re.sub("^Le savais-tu ?. ", "", t) if not court and "savais" in titre else t))}</p></div>'
    # La voix lit la scène entière : pour les petits, l'image reste et l'écran n'affiche que la première phrase.
    return P('grand' if court else '', h, [s['voix']], s['texte'])


RECAP = re.compile(r"(On récapitule|Vrai ou faux|Et celle-ci|Bravo|Tu as tout compris|À toi de jouer|C[’']est (vrai|faux))")


def pages_cours(n, combien, saut=1, court=False):
    sc = [s for s in scenes(n)[saut:] if s['image'] and 40 < len(s['texte']) < 520 and not RECAP.match(s['texte']) and not RECAP.match(s['titre'] or '')]
    if combien < len(sc):
        sc = [sc[round(i * (len(sc) - 1) / max(1, combien - 1))] for i in range(combien)] if combien > 1 else sc[:1]
    return [page_lecon(n, s, s['titre'] or LECONS[n]['titre'], court) for s in sc]


def illustration(fond, gens, haute=False):
    return f'<div class="ill"><img class="fond" src="{u(fond)}"><div class="act">' + ''.join(img(g) for g in gens if g) + '</div></div>'


# ---------- la série ----------
COMMUNES = {(r['qui'], r['texte']): voix_replique(r) for e in SERIE.values() for r in e['script'] if voix_replique(r)}


def cases_serie(e):
    """Une case par plan parlé, avec ses répliques découpées."""
    r = []
    for b in e['storyboard']:
        if not b['repliques'] or 'Carton' in b['cadre']:
            continue
        lignes_ = [e['script'][i] for i in b['repliques'] if i < len(e['script'])]
        cour = []
        for x in lignes_:
            v = voix_replique(x) or COMMUNES.get((x['qui'], x['texte']))
            for k, m in enumerate(coupe(x['texte'], 210)):
                if m.startswith('Au prochain épisode'):
                    continue
                if cour and sum(len(y[1]) for y in cour) + len(m) > 235 or len(cour) == 3:
                    r.append((b, cour))
                    cour = []
                cour.append((x['qui'], m, v if k == 0 else 'suite'))
        if cour:
            r.append((b, cour))
    return r


def cadrage(i):
    """Un autre bout du décor à chaque case, sans jamais dépasser le bord."""
    z = 1.04 + (i * 7 % 4) * .2
    return f'transform:scale({z:.2f}) translateX({(i * 3 % 5 - 2) * (z - 1) / z * 22:.1f}%)'


def dessin(b, dit, e, st, i, fige):
    c = b['cadre']
    fond = decor(e['decor']['fichier'])
    n = e['lecon']['num']
    if 'cartes' in c and any(carte(n, s) for s in ('carte', 'vege')):
        l = [(carte(n, 'carte'), ''), (carte(n, 'vege'), '')]
        inn = '<div class="cartes">' + ''.join(f'<figure>{img(p)}</figure>' for p, _ in l if p) + '</div>'
        gens = []
    elif 'tableau' in c or 'objet de la leçon' in c:
        sc = [s['image'] for s in scenes(n)[1:] if s['image']]
        im = image_lecon(n) if fige['cours'] == 0 or not sc else sc[(fige['cours'] - 1) % len(sc)]
        fige['cours'] += 1
        pr = next((q for q, _, _ in dit if q != 'Narrateur'), None) or next((q for q in b['qui'] if q not in ELEVES), None)
        inn = f'<div class="ecran"><div class="im">{img(im)}</div>' + (f'<div class="pr">{img(perso(pr, dit[-1][1], i))}</div>' if pr and ident(pr) else '') + '</div>'
    else:
        noms = list(dict.fromkeys([q for q, _, _ in dit if q != 'Narrateur'] + list(b['qui'])))
        noms = [q for q in noms if ident(q)][:3]
        t = {q: m for q, m, _ in dit}
        zoom = len(noms) == 1 and re.search('épaule|rapproché|gros plan', c, re.I)
        inn = f'<div class="act {"zoom" if zoom else ""}">' + ''.join(img(perso(q, t.get(q, ''), i + k)) for k, q in enumerate(noms)) + '</div>'
    cri = any(m.count('!') and len(m) < 60 for _, m, _ in dit)
    bul = ''
    for k, (q, m, _) in enumerate(dit):
        m = e_(esp(m))
        bul += f'<div class="cap">{m}</div>' if q == 'Narrateur' else f'<div class="b {"d" if k % 2 else ""}" style="--n:{coul(q)}"><i>{e_(q)}</i>{m}</div>'
    boum = ''
    if st == 'hero' and cri:
        boum = f'<div class="boum">{["ZOUM !", "TADAM !", "HOP !", "VLAN !", "WAOUH !"][i % 5]}</div>'
    return f'<div class="k {"cri" if cri else ""}" style="flex:POIDS"><img class="fond" style="{cadrage(i)}" src="{u(fond)}"><div class="trame"></div><div class="dit ajuste">{bul}</div>{inn}{boum}</div>'


def bd(l, e):
    st = STYLES.get(l['cat'], '')
    pages, page, poids_ = [], [], 0
    fige = {'cours': 0}
    cases = cases_serie(e)
    pd = lambda d: 1.15 + sum(len(m) for _, m, _ in d) / 170 + .12 * len(d)
    for i, (b, d) in enumerate(cases):
        w = pd(d)
        if page and (poids_ + w > 5.2 or len(page) == 4):
            pages.append(page)
            page, poids_ = [], 0
        page.append((i, b, d, w))
        poids_ += w
    if page:
        if len(page) == 1 and len(pages) and len(pages[-1]) > 2:
            page.insert(0, pages[-1].pop())
        pages.append(page)
    r = []
    for k, pg in enumerate(pages):
        rangs, j = [], 0
        while j < len(pg):
            a = pg[j]
            suiv = pg[j + 1] if j + 1 < len(pg) else None
            court = lambda x: sum(len(m) for _, m, _ in x[2]) < 105 and len(x[2]) < 3 and 'tableau' not in x[1]['cadre'] and 'objet' not in x[1]['cadre']
            if suiv and len(pg) > 2 and court(a) and court(suiv):
                rangs.append(([a, suiv], 1.9))
                j += 2
            else:
                rangs.append(([a], a[3]))
                j += 1
        h = '<div class="pl">' + (f'<div class="titre-pl">{e_(esp(e["titre"]))}</div>' if k == 0 else '')
        for cs, w in rangs:
            h += f'<div class="r" style="flex:{w:.2f}">' + ''.join(dessin(b, d, e, st, i, fige).replace('POIDS', '1.25' if z == k % 2 and len(cs) > 1 else '1') for z, (i, b, d, _) in enumerate(cs)) + '</div>'
        vs = [v for _, _, d, _ in pg for _, _, v in d if v != 'suite']
        r.append(P(st, h + '</div>', vs, ' '.join((f'{q} : ' if q != 'Narrateur' else '') + m for _, _, d, _ in pg for q, m, _ in d)))
    return r


def recit(l, e):
    """La même histoire racontée en grand : une illustration, puis le texte."""
    blocs, cour, tot = [], [], 0
    for b, d in cases_serie(e):
        n = sum(len(m) for _, m, _ in d)
        if cour and tot + n > 430:
            blocs.append(cour)
            cour, tot = [], 0
        cour.append((b, d))
        tot += n + 30
    if cour:
        blocs.append(cour)
    r, fc = [], 0
    n = e['lecon']['num']
    sc = [image_lecon(n)] + [s['image'] for s in scenes(n)[1:] if s['image']]
    for i, bl in enumerate(blocs):
        dits = [x for _, d in bl for x in d]
        if any('tableau' in b['cadre'] or 'objet' in b['cadre'] for b, _ in bl) and fc < len(sc) and sc[fc]:
            pr = next((q for q, _, _ in dits if q not in ELEVES and q != 'Narrateur' and ident(q)), None)
            ill = f'<div class="ill"><img class="fond" src="{u(sc[fc])}"></div>'
            fc += 1
        else:
            noms = [q for q in dict.fromkeys([q for q, _, _ in dits if q != 'Narrateur'] + [q for b, _ in bl for q in b['qui']]) if ident(q)][:3]
            t = {q: m for q, m, _ in dits}
            ill = illustration(decor(e['decor']['fichier']), [perso(q, t.get(q, ''), i + k) for k, q in enumerate(noms)])
        tx = ''
        for k, (q, m, v) in enumerate(dits):
            m = e_(esp(m))
            tx += f'<p{" class=let" if i == 0 and k == 0 else ""}>{m}</p>' if q == 'Narrateur' else f'<p style="--n:{coul(q)}"><b>{e_(q)}</b> — {m}</p>'
        r.append(P('recit', ill + f'<div class="txt ajuste">{tx}</div>', [v for _, _, v in dits if v != 'suite'], ' '.join((f'{q} : ' if q != 'Narrateur' else '') + m for q, m, _ in dits)))
    return r


def album(l, e):
    """Pour les 3-6 ans : une phrase par page, une grande image."""
    m = MISSIONS[e['id']]
    d, n = decor(e['decor']['fichier']), e['lecon']['num']
    noms = [p['nom'] for p in e['personnages'] if ident(p['nom']) and 'carte' not in p['role']]
    pr = [q for q in noms if q not in ELEVES]
    par_texte = {r['texte'].replace('’', "'"): voix_replique(r) or COMMUNES.get((r['qui'], r['texte'])) for r in e['script']}
    v = lambda t: par_texte.get(t.replace('’', "'"))
    st = STYLES.get(l['cat'], '')
    G = lambda f, t, vo=None: P('grand ' + st, f + f'<div class="txt ajuste"><p>{e_(esp(t))}</p></div>', [vo] if vo else [], t)
    r = [G(illustration(d, [perso(q, m['a'], k) for k, q in enumerate(noms[:2])]), m['a'], v(m['a'])),
         G(illustration(d, [perso(q, '?', k) for k, q in enumerate((pr[1:3] or noms[1:3]) + noms[:1])]), m['b'], v(m['b']))]
    courts = [x for x in e['script'] if x['qui'] != 'Narrateur' and len(x['texte']) < 120 and x['texte'].replace('’', "'") not in (m['a'], m['b'], m['m'], m['f']) and ident(x['qui']) and x['texte'] not in ('Le saviez-vous ?',) and 'Vrai ou faux' not in x['texte'] and "C’est vrai" not in x['texte'] and "C’est faux" not in x['texte']]
    for k in range(0, min(len(courts), 6) - 1, 2):
        a, b = courts[k], courts[k + 1]
        r.append(P('grand ' + st, illustration(d, [perso(a['qui'], a['texte'], k), perso(b['qui'], b['texte'], k + 1) if b['qui'] != a['qui'] else None]) + '<div class="txt ajuste">' + ''.join(f'<p style="--n:{coul(x["qui"])}"><b>{e_(x["qui"])}</b> — {e_(esp(x["texte"]))}</p>' for x in (a, b)) + '</div>',
                   [voix_replique(x) or COMMUNES.get((x['qui'], x['texte'])) for x in (a, b)], ' '.join(f'{x["qui"]} : {x["texte"]}' for x in (a, b))))
    r.append(G(illustration(d, [perso(noms[0], '!', 0), perso(pr[0] if pr else 'riko', '!', 1)]), m['m'], voix(f'mission-{e["id"]}')))
    r += pages_cours(n, 2, 1, True)
    r.append(G(illustration(d, [perso(q, '!', k) for k, q in enumerate(noms[:3])]), m['f'], v(m['f'])))
    return r


def question_serie(e):
    q = MISSIONS[e['id']].get('q')
    if not q:
        return 'Et toi, qu’aurais-tu fait ?'
    return f'Vrai ou faux ? {q[1]}\n(C’est {"vrai" if q[2] else "faux"} !)'


def serie(l):
    e = SERIE[l['src']]
    n = e['lecon']['num']
    noms = [p['nom'] for p in e['personnages'] if ident(p['nom']) and 'carte' not in p['role']]
    pr = [q for q in noms if q not in ELEVES and q != 'Riko']
    vus = list(dict((ident(q), q) for q in noms[:1] + pr[:2] + ['Riko']).values())[:3]
    gens = [perso(q, '!', k) for k, q in enumerate(vus)]
    sc = scenes(n)
    c = couverture(l, gens, decor(e['decor']['fichier']), voix=[voix(f'mission-{e["id"]}') or sc[0]['voix']])
    a = RANG[l['age']]
    if a <= 2:
        corps = album(l, e)
    elif l['cat'] in RECIT:
        corps = recit(l, e) + pages_cours(n, 1 if a < 5 else 2)
    else:
        corps = bd(l, e)
        corps += pages_cours(n, max(1 if a < 5 else 2, 8 - len(corps)))
    return [c] + corps + [fin(l, question_serie(e))]


# ---------- le potager ----------
def vf_page(cases, slug, solo=False):
    return ('<div class="f solo" style="padding:34px 34px 66px">' if solo else '<div class="f" style="padding:34px 34px 66px">') + ''.join(
        f'<div class="case">{"" if solo else "<div class=no>%d</div>" % c["n"]}{img(DEPOTS / ("print-foodie-studio/public" + c["image"]))}<div class="b ajuste">{e_(esp(c["texte"]))}</div></div>' for c in cases) + '</div>'


def potager(l):
    h = HISTOIRES[l['src']]
    son = lambda n: (lambda p: str(p) if p.exists() else None)(STOCK / f'resources/menu-enfant/bd-voix/audio/{l["src"]}/{n}.mp3')
    a = RANG[l['age']]
    cs = h['cases']
    rnd = random.Random(l['id'])
    im = lambda c: DEPOTS / ('print-foodie-studio/public' + c['image'])
    r = [couverture(l, image=im(cs[rnd.choice([4, 5, 6])]))]
    pas = 1 if a <= 2 else 2
    for i in range(0, 8, pas):
        r.append(P('manga' if l['cat'] == 'manga' and a > 2 else '', vf_page(cs[i:i + pas], l['src'], pas == 1), [son(c['n']) for c in cs[i:i + pas]], ' '.join(c['texte'] for c in cs[i:i + pas])))
    choix = sorted(rnd.sample(range(8), 4))
    mel = choix[:]
    while mel == choix:
        rnd.shuffle(mel)
    r.append(P('', '<div class="f"><h2>Dans quel ordre ?</h2><p class="cons">Raconte l’histoire en remettant ces images dans l’ordre.</p><div class="grille" style="grid-template-columns:1fr 1fr">' + ''.join(f'<div class="c" style="padding:0"><img src="{u(im(cs[k]))}" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:14px;top:14px;background:#fff;border-radius:99px;width:58px;height:58px;font-size:32px;display:grid;place-items:center;color:var(--c)">{"ABCD"[z]}</div></div>' for z, k in enumerate(mel)) + '</div></div>', (), 'Raconte l’histoire en remettant ces images dans l’ordre.'))
    rep = ' '.join('ABCD'[mel.index(k)] for k in choix)
    d = DEVINETTES[sum(map(ord, l['src'])) % len(DEVINETTES)]
    if a >= 2:
        r.append(J.devinettes(rnd, a, 3))
    r.append(J.dessine(l, rnd, f'Dessine ta neuvième case : que se passe-t-il après ?'))
    return r + [fin(l, f'Les images dans l’ordre : {rep}.')]


# ---------- les leçons ----------
DECORS = sorted(p.name for p in AT.glob('decor-*.jpg'))
DECOR_MAT = {'geographie': 'decor-montagne.jpg', 'biologie': 'decor-foret-printemps.jpg', 'terre': 'decor-ciel.jpg', 'chimie': 'decor-laboratoire.jpg', 'techno': 'decor-forge.jpg', 'ia': 'decor-laboratoire.jpg', 'histoire': 'decor-portail-temps.jpg',
             'art': 'decor-musee.jpg', 'maths': 'decor-ecole-foret.jpg', 'francais': 'decor-bibliotheque.jpg', 'anglais': 'decor-ville.jpg', 'espagnol': 'decor-marche.jpg', 'langues': 'decor-scene-fete.jpg', 'cultures': 'decor-scene-fete.jpg', 'sport': 'decor-jardin-fleurs.jpg', 'emc': 'decor-ville.jpg'}
PROFS = {x['matiere']: x['id'] for x in lire(SITE / 'src/data/equipe.json') if x.get('matiere') and x['id'] in POSES}
GAMINS = ['adam', 'awa', 'aya', 'chloe', 'emma', 'fatou', 'hugo', 'ibrahim', 'ines', 'jade', 'kenji', 'leo', 'lina', 'lucas', 'lucia', 'malik', 'mei', 'nathan', 'noe', 'priya', 'rayan', 'samuel', 'sofia', 'tom', 'zoe']
JOLIS = dict(zip(GAMINS, 'Adam Awa Aya Chloé Emma Fatou Hugo Ibrahim Inès Jade Kenji Léo Lina Lucas Lucia Malik Mei Nathan Noé Priya Rayan Samuel Sofia Tom Zoé'.split()), yuki='Yuki', arjun='Arjun', wei='Wei')
OUVERTURES = ['{e} a trouvé une question dans sa poche. Elle était un peu froissée. « {t} », disait-elle.', 'Ce matin-là, {e} arriva la première idée sous le bras : « {t} ». Il ne restait plus qu’à la déplier.',
              'Il pleuvait. {e} regardait les gouttes et pensait à une seule chose : « {t} ».', 'Au fond du cartable de {e}, il y avait un goûter, un caillou, et ce titre : « {t} ».',
              '{e} pose toujours trois questions avant le petit-déjeuner. Voici la troisième : « {t} ».', 'Le tableau était vide. {e} y écrivit un titre, juste pour voir : « {t} ».',
              '« Pari tenu ! dit {e}. Avant la fin de ce livre, je saurai tout sur : {t}. »']
SUITES = ['« Bonne question ! répondit {p}. Suis-moi, on va la regarder de près. »', '« Je connais un endroit où cette question habite, dit {p}. En route ! »', '{p} leva un doigt, ou plutôt une patte. « On commence par observer. »',
          '« On ne sait pas encore, dit {p}. C’est le meilleur moment. »', '{p} ouvrit la porte de la classe. Derrière, il y avait un monde entier.']
CHUTES = ['{e} rangea la réponse dans sa poche. À côté du caillou.', 'Le soir, {e} raconta tout à la maison. Même le chat écouta.', '{e} referma le livre. Puis le rouvrit. On ne sait jamais.', 'Sur le chemin du retour, {e} trouva une autre question. Il restait de la place dans la poche.',
          '{e} dit merci. Riko fit une cabriole. La journée pouvait finir.', 'Cette nuit-là, {e} rêva de tout ça, en couleurs.']


def nom_eq(i):
    return next((x['nom'] for x in lire(SITE / 'src/data/equipe.json') if x['id'] == i), i.capitalize())


def lecon(l):
    n, a = l['src'], RANG[l['age']]
    L, m = LECONS[n], matiere(n)
    sc = [s for s in scenes(n) if s['image']]
    g = GAMINS[n * 7 % 25]
    prof = PROFS.get(m, 'riko')
    d = decor(DECOR_MAT.get(m, 'decor-ecole-foret.jpg'))
    l['persos'] = [JOLIS[g], nom_eq(prof)] + (['Riko'] if prof != 'riko' else [])
    F = lambda t: t.format(e=JOLIS[g], p=nom_eq(prof), t=L['titre'].rstrip(' .'))
    k = n % 97
    ouv, sui, chu = F(OUVERTURES[k % 7]), F(SUITES[k % 5]), F(CHUTES[k % 6])
    if a <= 1 and len(ouv) > 130:
        ouv = f'« {L["titre"]} ? » demande {JOLIS[g]}.'
    cl = 'grand' if a <= 2 else 'recit'
    r = [couverture(l, [perso(g, '!', n), perso(prof, '!', n + 1), perso('riko', 'x') if prof != 'riko' else None], d, voix=[sc[0]['voix']])]

    r.append(P(cl, illustration(d, [perso(g, ouv, n), perso(prof, sui, n + 1)]) + f'<div class="txt ajuste"><p class="{"" if a <= 2 else "let"}">{e_(esp(ouv))}</p><p>{e_(esp(sui))}</p></div>', (), ouv + ' ' + sui))
    combien = [4, 5, 5, 6, 6, 7, 7, 8][a]
    r += pages_cours(n, combien, 1, a <= 2)
    if a >= 3 and L.get('explication') and image_lecon(n):
        r.insert(2, P('recit', f'<div class="ill">{img(image_lecon(n), "fond")}</div><div class="txt ajuste"><div class="t">{e_(esp(L["titre"]))}</div><p>{e_(esp(L["explication"]))}</p></div>', (), L['explication']))
    items, rep = L.get('items') or [], L.get('reponses') or []
    q = ''
    if L.get('type') == 'vraifaux' and items and len(items) == len(rep):
        it = items[:3 if a <= 2 else 5]
        r.append(P('', f'<div class="f"><h2>Vrai ou faux ?</h2><p class="cons">Montre du doigt, ou écris V ou F dans le rond.</p><div class="grille">' + ''.join(f'<div class="c" style="flex-direction:row;justify-content:flex-start;gap:26px;padding:14px 30px;text-align:left;font-size:32px"><span class="trou" style="flex:none;width:74px;height:74px;border-radius:99px"></span>{e_(esp(x))}</div>' for x in it) + '</div></div>', (), 'Vrai ou faux ? ' + ' '.join(it)))
        q = 'Réponses : ' + ', '.join('vrai' if x else 'faux' for x in rep[:len(it)]) + '.'
    r.append(P(cl, illustration(d, [perso(g, '!', n + 1), perso('riko', '!', n)]) + f'<div class="txt ajuste">' + (f'<div class="t">Le sais-tu ?</div><p>{e_(esp(L["savais"]))}</p>' if a > 1 and L.get('savais') else '') + f'<p>{e_(esp(chu))}</p></div>', (), (L.get('savais', '') if a > 1 else '') + ' ' + chu))
    return r + [fin(l, q)]


# ---------- Miamonde ----------
DECOR_MIAM = {'marche': 'decor-marche.jpg', 'potager': 'decor-potager.jpg', 'mer': 'decor-mer.jpg'}


def dialogue_miam(i):
    d = lire(APPLI / f'tool/serie/dialogues/{i}.json')
    q = {}
    for nom, x in d.items():
        if isinstance(x, dict):
            for k, v in x.items():
                q[k] = (nom, v if isinstance(v, str) else v.get('texte', ''))
    return q


ORDRE = [['n1', 'o1', 'r1'], ['n2', 'o2', 'r2', 's1'], ['f1'], ['n3', 'o3', 'r3'], ['o4', 'r4', 'o5', 'r5'], ['n7', 'n8', 'f2']]
SPECIAL = {'m02e30': [['n1', 'r1', 'o1'], ['n2', 'f1', 'n3'], ['o2', 'r2', 's1'], ['o3', 'r3', 'o5'], ['n7', 'f2', 'n8']],
           'm01e01': [['n1', 'o1', 'o2'], ['n2', 't1', 'o3'], ['f1', 'n3', 't2'], ['o4', 't3', 'n6'], ['o5', 't4', 'o6'], ['n7', 'n8']]}


def recette_pages(r, a, petit=False):
    import recettes
    return recettes.recette_pages(r, a, petit)


def miam(l):
    e = MIAM[l['src']]
    a = RANG[l['age']]
    q = dialogue_miam(e['id'])
    deco = decor(DECOR_MIAM.get(e.get('decor', 'potager'), 'decor-potager.jpg'))
    fd = DECOUPES['fadasse']
    hote = perso(e['hote'])
    r = [couverture(l, [perso('noe', '!', 1), hote or APPLI / f'assets/cantine/a/{e["aliment"]}.webp', fd], deco, voix=[scenes(e['cours'])[0]['voix'] if scenes(e['cours']) else None])]
    ordre = SPECIAL.get(e['id'], ORDRE)
    decs = [deco, deco, decor('decor-chateau-brumes.jpg'), decor('decor-potager.jpg'), decor('decor-scene-fete.jpg'), decor('decor-foret-nuit.jpg')]
    milieu = []
    for i, cles in enumerate(ordre):
        d = [q[k] for k in cles if k in q]
        if not d:
            continue
        noms = [x for x in dict.fromkeys(n for n, _ in d if n != 'Narrateur') if ident(x)] or (['Fadasse'] if any('f' in k for k in cles) else ['Noé'])
        gens = [perso(x, dict(d).get(x, ''), i + z) for z, x in enumerate(noms[:3])]
        tx = ''.join(f'<p{" class=let" if i == 0 and z == 0 and a > 2 else ""}>{e_(esp(m))}</p>' if n == 'Narrateur' else f'<p style="--n:{coul(n)}"><b>{e_(n)}</b> — {e_(esp(m))}</p>' for z, (n, m) in enumerate(d))
        milieu.append(P('grand' if a <= 2 and sum(len(m) for _, m in d) < 230 else 'recit', illustration(decs[min(i, 5)], gens) + f'<div class="txt ajuste">{tx}</div>', (), ' '.join(f'{n} : {m}' if n != 'Narrateur' else m for n, m in d)))
    rec = recette_pages(RECETTES[e['recette']], a)
    sc = pages_cours(e['cours'], 1 if a < 4 else 2, 1, a <= 2) if scenes(e['cours']) else []
    return r + milieu[:3] + rec + milieu[3:] + sc + [fin(l, 'Et toi, quel goût voudrais-tu réveiller ?')]


def menu(l):
    t, deb, mil, fi, hote, plats = lignes('menus.txt')[l['src']]
    recs = [next(r for r in RECETTES.values() if r['nom'].startswith(x.strip()) and (APPLI / f'assets/cantine/r/{r["id"]}.webp').exists()) for x in plats.split(' ; ')]
    l['recettes'] = [r['id'] for r in recs]
    a, rnd = RANG[l['age']], random.Random(l['id'])
    im = lambda r: APPLI / f'assets/cantine/r/{r["id"]}.webp'
    H_ = vf(hote)
    nom = FICHES[hote]['nom']
    l['persos'] = [nom]
    col = f'<div class="ill scene">{img(H_, "mult")}</div>'.replace('<img ', '<img style="height:100%;margin:auto" ')
    r = [couverture(l, image=im(recs[0]), voix=[voix('cantine-recettes')])]
    r[0]['html'] = r[0]['html'].replace('</div><div class="bas">', f'<div style="position:absolute;right:26px;bottom:26px;width:270px;height:270px;border-radius:99px;overflow:hidden;border:9px solid var(--c);background:#fff">{img(H_)}</div></div><div class="bas">')
    G = lambda tx, k: P('grand', (col if k != 1 else '<div class="ill" style="display:flex">' + ''.join(f'<img src="{u(im(x))}" style="flex:1;min-width:0;object-fit:cover;border-right:8px solid #fff">' for x in recs) + '</div>') + f'<div class="txt ajuste"><p>{e_(esp(tx))}</p></div>', (), tx)
    r += [G(deb, 0), G(mil, 1)]
    for x in recs:
        r += recette_pages(x, a)
    r.append(J.intrus_ingredients(recs[rnd.randrange(len(recs))], rnd, a))
    return r + [G(fi, 2), fin(l, 'Quel plat as-tu préféré ? Coche-le dans ta tête, et refais-le dimanche.', [])]


# ---------- métiers, pays, arbres ----------
CARTES_VF = RESS['cartes']
ALCOOL = re.compile(r'vin\b|bière|rhum|cognac|calvados|whisky|vodka|liqueur|champagne|cidre|kirsch|marsala|porto', re.I)


def carte_metier(rx, pris, k=0):
    r = re.compile(rx, re.I)
    c = [x for x in CARTES_VF if x.get('metier') and r.search(x['metier']) and x['slug'] not in pris and not ALCOOL.search(x['ingredient'] + x['nom']) and vf(x['slug'])]
    c.sort(key=lambda x: (not re.match(r'(légume|fruit)', x['famille']), x['slug']))
    return c[k % min(len(c), 3)] if c else None


def metier(l):
    g = metiers()[l['src']]
    a, rnd = RANG[l['age']], random.Random(l['id'])
    gens = []
    for rx, ph in g['gens']:
        c = carte_metier(rx, {x['slug'] for x, _ in gens}, l['src'])
        if not c:  # le seul personnage de ce métier est déjà dans le livre
            continue
        gens.append((c, ph))
    l['persos'] = [c['nom'] for c, _ in gens]
    r = [couverture(l, image=vf(gens[0][0]['slug']), contient=True)]
    mos = '<div class="ill" style="background:#fff;display:grid;grid-template-columns:repeat(3,1fr);padding:16px 16px 0">' + ''.join(f'<img src="{u(vf(c["slug"]))}" style="width:100%;height:100%;object-fit:contain;min-height:0">' for c, _ in gens) + '</div>'
    r.append(P('grand', mos + f'<div class="txt ajuste"><p>{e_(esp(g["debut"]))}</p></div>', (), g['debut']))
    for c, ph in gens:
        f = FICHES.get(c['slug'], {})
        plus = f'<p style="font-size:.72em;font-weight:500">{e_(c["nom"])} est aussi un personnage du potager : {e_(c["ingredient"].lower())}.</p>' if a > 3 and c["ingredient"].lower() not in c["nom"].lower() else ''
        r.append(P('grand', f'<div class="ill scene">{img(vf(c["slug"]), "mult")}</div>'.replace('<img ', '<img style="height:100%;margin:auto" ') + f'<div class="txt ajuste"><div class="t">{e_(c["nom"])}, {e_(c["metier"])}</div><p>{e_(esp(ph))}</p>{plus}</div>', (), f'{c["nom"]}, {c["metier"]}. {ph}'))
    k = 3 if a <= 2 else 5
    lot = rnd.sample(gens, k)
    dr = lot[:]
    while [x[0]['slug'] for x in dr] == [x[0]['slug'] for x in lot]:
        rnd.shuffle(dr)
    r.append(P('', f'<div class="f"><h2>Qui fait quoi ?</h2><p class="cons">Relie chaque personnage à son métier.</p><div class="grille" style="grid-template-columns:260px 1fr 380px">' + ''.join(f'<div class="c">{img(vf(x[0]["slug"]))}</div><div style="display:flex;justify-content:space-between;align-items:center"><span style="width:22px;height:22px;border-radius:99px;background:var(--c)"></span><span style="width:22px;height:22px;border-radius:99px;background:var(--c)"></span></div><div class="c" style="font-size:33px">{e_(y[0]["metier"])}</div>' for x, y in zip(lot, dr)) + '</div></div>', (), 'Relie chaque personnage à son métier.'))
    r.append(P('grand', f'<div class="ill scene">{img(vf(gens[-1][0]["slug"], "joy"), "mult")}</div>'.replace('<img ', '<img style="height:100%;margin:auto" ') + f'<div class="txt ajuste"><p>{e_(esp(g["fin"]))}</p></div>', (), g['fin']))
    return r + [fin(l, 'Et toi, quel métier voudrais-tu essayer pour un jour ?')]


def pays_(l):
    a, rnd = RANG[l['age']], random.Random(l['id'])
    im = lambda c: APPLI / f'assets/monde/capitale-{c}.webp'
    g = GAMINS[len(l['titre']) * 5 % 25]
    l['persos'] = [JOLIS[g], 'Flore', 'Riko']
    d = decor('decor-montagne.jpg')
    r = [couverture(l, image=im(l['src'][0]))]
    ouv = f'{l["resume"]} {JOLIS[g]} ferme son sac. « Prête ? » demande Flore. « On regarde, on écoute, et on goûte. »'.replace('Prête', 'En route')
    r.append(P('grand' if a <= 2 else 'recit', illustration(d, [perso(g, '!', 1), perso('faon', 'x' * 95), perso('riko', '!')]) + f'<div class="txt ajuste"><p>{e_(esp(ouv))}</p></div>', (), ouv))
    for c in l['src']:
        m = MONDE[c]
        dr = APPLI / f'assets/drapeaux/{c}.webp'
        if not dr.exists():
            dr = next(iter((APPLI / 'assets/drapeaux').glob(f'{c}.*')), None)
        faits = [('Capitale', m['capitale']), ('On y parle', m['langues']), ('À goûter', m['plat']), ('Le plus haut point', m.get('sommet') or '')]
        if a > 2:
            faits += [('Taille', m.get('fois') or ''), ('Habitants', m.get('population') or '')]
        im2 = APPLI / f'assets/monde/pays-{c}.webp'
        tx = f'{m["culture"]}' + (f' {m["histoire"]}' if a > 3 else '')
        r.append(P('', f'<div class="ill" style="height:560px">{img(im(c), "fond")}</div><div class="txt ajuste" style="font-size:29px;gap:18px"><div class="pays">{img(dr).replace("<img ", "<img style=height:74px;border-radius:9px;outline:3px_solid_#fff ".replace("_", " ")) if dr else ""}<div class="t">{e_(m["nom"])}</div></div><p>{e_(esp(tx))}</p><div class="faits">' + ''.join(f'<div><b>{x}</b>{e_(esp(y))}</div>' for x, y in faits if y) + '</div></div>', (), f'{m["nom"]}. {tx} ' + ' '.join(f'{x} : {y}.' for x, y in faits if y)))
    r[2:] = [dict(p, html=p['html'].replace('style=height:74px;border-radius:9px;outline:3px solid #fff ', 'style="height:74px;border-radius:9px;outline:3px solid #fff" ')) for p in r[2:]]
    lot = l['src'][:4 if a <= 2 else 6]
    mel = lot[:]
    rnd.shuffle(mel)
    r.append(P('', '<div class="f"><h2>Quel drapeau ?</h2><p class="cons">Relie chaque drapeau à sa capitale.</p><div class="grille" style="grid-template-columns:260px 1fr 340px">' + ''.join(f'<div class="c">{img(next(iter((APPLI / "assets/drapeaux").glob(x + ".*"))))}</div><div></div><div class="c" style="font-size:32px">{e_(MONDE[y]["capitale"])}</div>' for x, y in zip(lot, mel)) + '</div></div>', (), 'Relie chaque drapeau à sa capitale.'))
    f = f'{JOLIS[g]} a rapporté un caillou de chaque pays. Le sac est lourd. Le sourire aussi.'
    r.append(P('grand' if a <= 2 else 'recit', illustration(decor('decor-ecole-foret.jpg'), [perso(g, '!', 0), perso('riko', '!', 1)]) + f'<div class="txt ajuste"><p>{f}</p></div>', (), f))
    return r + [fin(l, ' '.join(f'{MONDE[c]["capitale"]} : {MONDE[c]["nom"]}.' for c in lot))]


CDEV = {c['id']: c for c in DEVOIRS}


def arbres_(l):
    a, rnd = RANG[l['age']], random.Random(l['id'])
    im = lambda i: APPLI / f'assets/cartes/devoirs/{i}.webp'
    cs = [CDEV[i] for i in l['src']]
    d = decor('decor-jardin-fleurs.jpg' if cs[0]['type'] == 'fleur' else 'decor-foret-printemps.jpg')
    l['persos'] = ['Cannelle', 'Riko']
    r = [couverture(l, image=im(cs[0]['id']), contient=False)]
    ouv = f'{l["resume"]} Cannelle ouvre son carnet. « Une page par rencontre, dit-elle. On regarde, on ne cueille pas. »'
    r.append(P('recit' if a > 2 else 'grand', illustration(d, [perso('ecureuil', 'x' * 95), perso('riko', '!')]) + f'<div class="txt ajuste"><p>{e_(esp(ouv))}</p></div>', (), ouv))
    for c in cs:
        faits = [('Où ?', c['rayon']), ('Quand ?', c['saison']), ('Il donne' if c['nom'].startswith(('Le', 'L')) and not c['nom'].startswith('La') else 'Elle donne', c['donne']), ('Son usage', c['sert'])]
        r.append(P('', f'<div class="ill">{img(im(c["id"]), "fond")}</div><div class="txt ajuste" style="gap:18px"><div class="t">{e_(c["nom"])}</div><p>{e_(esp(c["savais"]))}</p><div class="faits">' + ''.join(f'<div><b>{x}</b>{e_(esp(y))}</div>' for x, y in faits[:2 if a <= 1 else 4]) + (f'</div><p>{e_(esp(c["lien"]))}</p>' if c.get('lien') and a > 1 else '</div>') + '</div>', (), f'{c["nom"]}. {c["savais"]} ' + ' '.join(f'{x} : {y}.' for x, y in faits)))
    r.append(J.dessine(l, rnd, 'Dans ton carnet, dessine un arbre ou une fleur près de chez toi. Écris où tu l’as vu.' if a else 'Dessine l’arbre ou la fleur que tu préfères.'))
    f = 'Cannelle referme le carnet. Il sent l’herbe. « Demain, dit-elle, tout aura encore poussé d’un millimètre. »'
    r.append(P('recit' if a > 2 else 'grand', illustration(d, [perso('ecureuil', '!', 0), perso('riko', '!', 1)]) + f'<div class="txt ajuste"><p>{e_(esp(f))}</p></div>', (), f))
    return r + [fin(l, 'Laquelle de ces plantes as-tu déjà croisée ?')]


def vue_recueil(i, texte, k):
    """L'illustration d'une ligne de recueil : carte de princesse, château, scène de leçon, capitale ou décor."""
    plein = lambda p: f'<div class="ill"><img class="plein" src="{u(p)}"></div>'
    if m := re.match(r'L(\d+)(?::(\d+))?$', i):
        return plein(scenes(int(m[1]))[int(m[2]) - 1]['image'] if m[2] else image_lecon(int(m[1])))
    if i[0] == 'M':
        return plein(APPLI / f'assets/monde/capitale-{i[1:]}.webp')
    if i[0] == 'D':
        return plein(APPLI / f'assets/fetes/{i[1:]}.webp')
    if ':' in i:
        d, p = i.split(':')
        return illustration(decor(f'decor-{d}.jpg'), [perso(x, texte, k + z) for z, x in enumerate(p.split(','))])
    p = TRAVAIL / 'perfect' / f'{i}.webp'
    return plein(p if p.exists() else APPLI / f'assets/cartes/perfect/{i}.webp')


def recueil(l):
    a = RANG[l['age']]
    pr = l['cat'] == 'princesses'
    lig = l['pages']
    gens = list(dict.fromkeys(i.split('-')[1] for i, _ in lig if pr and ':' not in i and not i.startswith('chateau')))
    l['persos'] = [JOLIS[x] for x in gens][:4] or ['Riko']
    une = next((i for i, _ in lig if pr and not i.startswith('chateau') and ':' not in i), None) or next(i for i, _ in lig if i[0] in 'LMD')
    v = vue_recueil(une, '', 0)
    c = couverture(l, image=re.search('file://([^"]+)', v)[1])
    c['html'] = c['html'].replace('object-position', '')
    cl = 'grand roy' if a <= 3 else 'roy'
    ch = next((i for i, _ in lig if i.startswith('chateau')), None)
    premier = vue_recueil(ch if pr and ch else lig[0][0] if lig[0][0] != une else une, l['resume'], 0)
    T = lambda t, let=False: f'<div class="txt ajuste"><p{" class=let" if let and a > 3 else ""}>{e_(esp(t))}</p></div>'
    r = [c, P(cl, premier + T(l['resume'], True), (), l['resume'])]
    r += [P(cl, vue_recueil(i, t, k) + T(t), (), t) for k, (i, t) in enumerate(lig)]
    r.append(P(cl, vue_recueil(une, '!', 9) + T(l['fin']), (), l['fin']))
    r += pages_cours(l['lecons'][0], 1 if a < 3 else 2, 1, a <= 2)
    return r + [fin(l, ['Quel moment as-tu préféré ?', 'Et toi, qu’aurais-tu fait ?', 'À qui vas-tu raconter cette histoire ?', 'Quelle question te reste-t-il ?'][len(l['titre']) % 4])]


GENRES = {'poesie': lambda l: __import__('voyages').poesie(l), 'amis': lambda l: __import__('voyages').amis(l), 'chanson': lambda l: __import__('chants').chanson(l), 'fable': lambda l: __import__('chants').fable(l), 'saga': lambda l: __import__('saga').episode(l), 'recueil': recueil, 'serie': serie, 'vf': potager, 'lecon': lecon, 'miam': miam, 'menu': menu, 'metiers': metier, 'pays': pays_, 'arbres': arbres_, 'jeux': lambda l: J.livre_jeux(l), 'coloriage': lambda l: J.livre_coloriage(l)}


def fabrique(l):
    pg = (GENRES.get(l['genre']) or __import__('nouveaux').GENRES_SAVOIR[l['genre']])(l)
    if not pg[0]['voix'] and l['lecons'] and scenes(l['lecons'][0]):
        pg[0]['voix'] = [scenes(l['lecons'][0])[0]['voix']]
    for p in pg:  # une page muette dont le texte exact a déjà été dit quelque part : on reprend cette voix
        if not p['voix'] and p['texte'] and (v := dits().get(__import__('voix').dit(p['texte']))):
            p['voix'] = [v]
        p['texte'] = lier(p['texte'])
        p['html'] = re.sub(r'>[^<]+', lambda m: lier(m[0]), p['html'])
    return pg


def lier(t):
    """« oeufs » s'écrit « œufs »."""
    return re.sub(r'\b(c|b|s|n|m|v)?(o)e(?=uf|ur|ud|uvr|il|u\b|ux\b)', lambda m: (m[1] or '') + ('Œ' if m[0].isupper() or m[2] == 'O' else 'œ'), t, flags=re.I) if re.search('oe', t, re.I) else t


@lru_cache(None)
def dits():
    d = ICI / 'voix'
    return {t: d / f'{k}.mp3' for q in json.loads((d / 'lots.json').read_text()) for k, t in q if k.startswith('page-') and (d / f'{k}.mp3').exists()}


def document(l, pg):
    c = NOMS_CATS[l['cat']]
    css = (ICI / 'style.css').read_text().replace('FONTS', u(FONTS))
    return f'<!doctype html><meta charset=utf-8><style>{css}</style><body style="--c:{c[3]};--clair:{c[4]}">' + ''.join(f'<section class="p {p["classe"]}" style="{p.get("style", "")}">{p["html"]}' + (f'<span class=num>{i}</span>' if 0 < i < len(pg) - 1 else '') + '</section>' for i, p in enumerate(pg))
