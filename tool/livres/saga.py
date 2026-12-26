"""La saga des cinq éléments : des mangas dont les combats suivent la vraie règle du jeu (lib/data/familles.dart)."""
from pages import *

ELTS = {'eau': ('Eau', 'L’Eau', '#1492C8', '#9BE8FF', '#07365C', 'éteint le Feu'), 'feu': ('Feu', 'Le Feu', '#E8481C', '#FFC55A', '#5C1206', 'réchauffe l’Air'), 'air': ('Air', 'L’Air', '#2E9A8F', '#D8FFF4', '#0B4540', 'traverse l’Éther'),
        'ether': ('Éther', 'L’Éther', '#8A5BE0', '#E6D6FF', '#2B1660', 'entoure la Terre'), 'terre': ('Terre', 'La Terre', '#3F9A3A', '#F2E27A', '#173F16', 'boit l’Eau')}
ORDRE_E = list(ELTS)
bat = lambda a, b: ORDRE_E[(ORDRE_E.index(a) + 1) % 5] == b
FORCES = ['Savoir', 'Courage', 'Vitesse']
COUL_F = ['#2864B7', '#C0392B', '#2E8B57']
EFFETS = {'S': '+20 en Savoir', 'C': '+20 en Courage', 'V': '+20 en Vitesse', 'D': 'Double sa force la plus basse', 'P': 'Victoire : deux points', 'B': 'Défaite : l’autre ne marque pas'}
ULTRA = APPLI / 'assets/cartes/ultra'
SITE = Path('/home/user/l-cole-de-riko')
CARTES = lire(APPLI / 'assets/data/cartes.json')
FAM = {f['eleve']: f for f in lire(SITE / 'src/data/jeu-cartes.json')['familles']}
ELT_DE = {f['num']: f['element'] for f in FAM.values()}
CDEVN = {c['num']: c for c in DEVOIRS} if 'num' in DEVOIRS[0] else {c['num']: c for c in lire(SITE / 'src/data/jeu-cartes.json')['cartes']}


def element(num):
    """L'élément d'une leçon : celui du monde de sa matière."""
    return ELT_DE.get(num) or MONDES_E.get(matiere(num), 'terre')


def _mondes():
    """Lu dans le code du jeu, pour ne jamais s'en écarter."""
    s = (APPLI / 'lib/data/aventure.dart').read_text()
    return {x: e for e, l in re.findall(r"MondeElement\('\w+', ElementCarte\.(\w+), '(?:[^'\\]|\\.)*', \[([^\]]*)\]", s) for x in re.findall(r"'(\w+)'", l)}


MONDES_E = _mondes()


def forces(n):
    s, c = 30 + 5 * (n * 7 % 9), 30 + 5 * ((n * 4 + n // 9) % 9)
    return s, c, 150 - s - c


class Carte:
    def __init__(self, num, sorte, metal=0, amis=()):
        k = CARTES[str(num)]
        self.num, self.sorte, self.metal, self.elt = num, sorte, metal, element(num)
        f = forces(num)
        if sorte == 'nature':
            c = CDEVN[num]
            f = (f[2], f[0], f[1])
            self.nom, self.espece, self.effet = c['nom'], c['rayon'], c['effet']
            self.image = APPLI / f"assets/cartes/devoirs/{c['id']}.webp"
        elif sorte == 'ultra':
            el = next(f_ for f_ in FAM.values() if f_['num'] == num)
            self.nom, self.espece, self.effet = el['nom'], 'Ultra Instinct', 'P'
            self.eleve = el['nom']
            self.image = ULTRA / f'eleve-{el["eleve"]}.webp'
        else:
            v = k['vege'] if sorte == 'vege' else k
            self.nom, self.espece, self.effet = v['nom'], v['animal'], k['effet']
            self.image = APPLI / f'assets/cartes/{"carte" if sorte == "animal" else "vege"}-{num}.webp'
        self.effet = self.effet if self.effet in 'SCVDPB' else 'D'
        self.f = tuple(x + 20 + 50 for x in f) if sorte == 'ultra' else tuple(x + 10 * metal for x in f)
        self.amie = matiere(num) in ('cultures', 'evar') or sorte == 'nature' and CDEVN[num].get('lien', '') and any(a in CDEVN[num]['lien'].lower() for a in amis)

    def valeur(self, i):
        basse = min(range(3), key=lambda k: (self.f[k], k))
        plus = 20 if self.effet in 'SCV' and 'SCV'.index(self.effet) == i else self.f[i] if self.effet == 'D' and i == basse else 0
        return self.f[i] + plus + (10 if self.amie else 0)

    def calcul(self, autre, i, magie=0):
        """La liste lisible : [(90, 'Courage'), (20, 'son pouvoir'), …]."""
        r = [(self.f[i], FORCES[i])]
        p = self.valeur(i) - self.f[i] - (10 if self.amie else 0)
        if p:
            r.append((p, 'son pouvoir'))
        if self.amie:
            r.append((10, 'l’animal ami' if self.sorte == 'nature' else 'l’Amour'))
        if bat(self.elt, autre.elt):
            r.append((20, f'{ELTS[self.elt][1]} {ELTS[self.elt][5]}'))
        if magie:
            r.append((magie, 'la carte magique'))
        return r


def duel(main, rival, graine, magie=None):
    """Cinq cartes chacun, premier à trois points. Le héros choisit sa carte et sa force, puis le rival retourne la sienne."""
    rnd = random.Random(graine)
    main, rival = main[:], rival[:]
    rnd.shuffle(rival)
    moi = lui = 0
    r = []
    for k in range(5):
        c, face = main.pop(rnd.randrange(len(main))), rival[k]
        i = max(range(3), key=lambda z: (c.valeur(z) + rnd.choice([0, 0, 15]), z))
        m = 30 if magie and not any(x['magie'] for x in r) and (moi == 2 or lui == 2) else 0
        a, b = sum(x for x, _ in c.calcul(face, i, m)), sum(x for x, _ in face.calcul(c, i))
        g = 0
        if a > b:
            g = 2 if c.effet == 'P' else 1
            moi += g
        elif b > a and c.effet != 'B':
            lui += 1
        r.append({'c': c, 'face': face, 'force': i, 'a': a, 'b': b, 'gain': g, 'magie': m, 'moi': moi, 'lui': lui})
        if moi >= 3 or lui >= 3:
            break
    return r


def cherche(main, rival, voulu, magie=None, test=lambda r: True):
    """La première partie qui raconte la bonne histoire : tout est tiré selon la règle, rien n'est truqué."""
    for g in range(1500):
        r = duel(main, rival, g, magie)
        f = r[-1]
        if (f['moi'] > f['lui']) == voulu and max(f['moi'], f['lui']) >= 3 and len(r) >= 4 and test(r):
            return r
    return None


def carte_html(c, l=300, gris=False):
    e = ELTS[c.elt]
    met = ['#B87333', '#AEB9C4', '#F2B51D'][2 if c.sorte == 'ultra' else c.metal]
    fo = ''.join(f'<div style="--f:{COUL_F[i]}"><b>{v}</b><span>{FORCES[i]}</span></div>' for i, v in enumerate(c.f))
    return f'<div class="ct {"gris" if gris else ""}" style="font-size:{l / 300:.3f}px;--e:{e[2]};--ec:{e[3]};--es:{e[4]};--m:{met}"><div class="ct-in"><div class="ct-h"><b>{e_(esp(c.nom))}</b><img src="{u(ULTRA / f"element-{c.elt}.webp")}"></div><div class="ct-i"><img src="{u(c.image)}"></div><div class="ct-f">{fo}</div><div class="ct-e">{EFFETS[c.effet]}</div></div></div>'


ident_ = lambda n: 'riko' if n == 'Riko' else ident(n)


def case(ligne, k, fond, poids=1, cl=''):
    cast, t = ligne
    noms = [x.strip() for x in cast.split(',') if x.strip()]
    bul, cri = '', False
    for z, m in enumerate(t.split(' // ')):
        q = re.match(r'([A-ZÉÈ][\w’\'éèêîïç-]+(?: [A-ZÉ][\w’éèç-]+)*) : ', m)
        if q:
            m = m[q.end():]
            cri |= '!' in m and len(m) < 70
            bul += f'<div class="b {"d" if z % 2 else ""} {"crie" if "!" in m and len(m) < 40 else ""}" style="--n:{coul(q[1])}"><i>{e_(q[1])}</i>{e_(esp(m))}</div>'
        else:
            bul += f'<div class="cap">{e_(esp(m))}</div>'
    zoom = len(noms) == 1 and k % 3 != 1
    gens = ''.join(img(perso(ident_(n), t, k + z)) for z, n in enumerate(noms))
    return f'<div class="k {"cri" if cri else ""} {cl}" style="flex:{poids}"><img class="fond" style="{cadrage(k)}" src="{u(fond)}"><div class="trame"></div><div class="dit ajuste">{bul}</div><div class="act {"zoom" if zoom else ""}">{gens}</div></div>'


sansq = lambda t: re.sub(r' // ', ' ', t)


def planches(lignes_, fond, st, titre=None, depart=0):
    r, k = [], depart
    lots, i = [], 0
    while i < len(lignes_):
        t = [len(x) for _, x in lignes_[i:i + 3]]
        n = 3 if len(t) == 3 and t[1] + t[2] < 230 and sum(t) < 370 and len(lignes_) - i != 4 else 2
        lots.append(lignes_[i:i + n])
        i += n
    if len(lots) > 1 and len(lots[-1]) == 1 and len(lots[-2]) == 3:
        lots[-1].insert(0, lots[-2].pop())
    for n, lot in enumerate(lots):
        h = '<div class="pl">' + (f'<div class="titre-pl">{e_(esp(titre))}</div>' if titre and n == 0 else '')
        w = [1 + len(t) / 190 for _, t in lot]
        if len(lot) == 3 and len(lot[1][1]) + len(lot[2][1]) < 230:
            h += f'<div class="r biais" style="flex:1.25">{case(lot[0], k, fond)}</div><div class="r biais" style="flex:1">{case(lot[1], k + 1, fond, 1.15)}{case(lot[2], k + 2, fond)}</div>'
        else:
            h += ''.join(f'<div class="r biais" style="flex:{w[i]:.2f}">{case(x, k + i, fond)}</div>' for i, x in enumerate(lot))
        k += len(lot)
        r.append(P(f'saga {st}', h + '</div>', (), ' '.join(sansq(t) for _, t in lot)))
    return r


def pastilles(n, coul_, inv=False):
    return f'<div class="pts {"inv" if inv else ""}" style="--p:{coul_}">' + ''.join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(3)) + '</div>'


def page_vs(h, r, main, rival, st, nomh, nomr):
    m = lambda cs: '<div class="vs-main">' + ''.join(carte_html(c, 158) for c in cs) + '</div>'
    e1, e2 = main[0].elt, max(set(c.elt for c in rival), key=[c.elt for c in rival].count)
    return P(f'saga vs {st}', f'<div class="vs-h" style="background-image:url({u(ULTRA / f"ultra-{e1}.webp")})">{img(h)}<b>{e_(nomh)}</b></div><div class="vs-b" style="background-image:url({u(ULTRA / f"ultra-{e2}.webp")})">{img(r)}<b>{e_(nomr)}</b></div><div class="vs-l">DUEL !</div><div class="vs-c1">{m(main)}</div><div class="vs-c2">{m(rival)}</div>',
             [voix('cartes-duel')], f'{nomh} contre {nomr}. Que le duel commence !')


BOUMS = {1: ['VLAAAM !', 'ZWOOOSH !', 'KRAAAK !', 'TCHAC !', 'BRAOUM !'], 0: ['TING !'], -1: ['OUILLE !', 'PATATRAS !', 'ZUT !', 'BONK !']}


def bulles_(q, t):
    r = ''
    for z, m in enumerate(t.split(' // ')):
        a = re.match(r'([A-ZÉ][\w’é]+) : ', m)
        q, m = (a[1], m[a.end():]) if a else (q, m)
        r += f'<div class="b {"d" if z % 2 else ""}" style="--n:{coul(q)}"><i>{e_(q)}</i>{e_(esp(m))}</div>'
    return r


def page_manche(x, k, nomh, nomr, dit, imgh, imgr, st):
    c, f = x['c'], x['face']
    g = 1 if x['a'] > x['b'] else -1 if x['b'] > x['a'] else 0
    calc = lambda carte, l, tot, gagne: f'<div class="calc {"ok" if gagne else ""}"><b class="tot">{tot}</b><div>' + ''.join(f'<p><b>{"+" if i else ""}{v}</b> {e_(esp(t))}</p>' for i, (v, t) in enumerate(l)) + '</div></div>'
    lh, lr = c.calcul(f, x['force'], x['magie']), f.calcul(c, x['force'])
    res = f'{nomh} marque {"deux points" if x["gain"] == 2 else "un point"} !' if g == 1 else 'Égalité ! On continue.' if g == 0 else f'{nomr} ne marque pas : le pouvoir de cette carte protège.' if c.effet == 'B' else f'{nomr} marque un point.'
    q, t = dit
    ph = {nomh: imgh, nomr: imgr}.get(q) or perso(ident_(q), t)
    h = f'''<div class="mch"><div class="mch-t"><span>Manche {k + 1}</span>{pastilles(x["moi"], ELTS[c.elt][2])}<b>{x["moi"]} – {x["lui"]}</b>{pastilles(x["lui"], "#1b1b2f", True)}</div>
    <div class="arene"><div class="cote g" style="background-image:url({u(ULTRA / f"ultra-{c.elt}.webp")})"></div><div class="cote d" style="background-image:url({u(ULTRA / f"ultra-{f.elt}.webp")})"></div><div class="vit"></div>
    <div class="cc g {"gagne" if g == 1 else "perd" if g == -1 else ""}">{carte_html(c, 345)}</div><div class="cc d {"gagne" if g == -1 else "perd" if g == 1 else ""}">{carte_html(f, 345)}</div>
    <div class="force" style="background:{COUL_F[x["force"]]}">{FORCES[x["force"]]} !</div>{f'<img class="magie" src="{u(x["mimg"])}">' if x["magie"] and x.get("mimg") else ""}<div class="boumg">{BOUMS[g][k % len(BOUMS[g])]}</div></div>
    <div class="calcs">{calc(c, lh, x["a"], g == 1)}{calc(f, lr, x["b"], g == -1)}</div>
    <div class="k bande"><img class="fond" src="{u(ULTRA / "fin-ciel.webp")}"><div class="trame"></div><div class="dit ajuste"><div class="cap">{e_(esp(res))}</div>{bulles_(q, t)}</div>{img(ph, "tete")}</div></div>'''
    vs = [voix(f'cartes-{c.elt}'), voix(f'cartes-effet-{c.effet}'), voix('cartes-manche' if g == 1 else 'cartes-egalite' if g == 0 else 'cartes-perdue')]
    if g == -1:
        vs = vs[:2]
    dire = lambda l: ', plus '.join(f'{v} : {t}' for v, t in l)
    return P(f'saga {st}', h, vs, f'Manche {k + 1}. {nomh} joue {c.nom} et choisit la force {FORCES[x["force"]]}. {dire(lh)}, total {x["a"]}. {nomr} retourne {f.nom} : {dire(lr)}, total {x["b"]}. {res} {q} : {sansq(t)}')


def page_ultra(c, st, cri):
    e = ELTS[c.elt]
    return P(f'saga ultra {st}', f'<img class="fond" src="{u(c.image)}"><div class="u-h">PERFECT !</div><div class="u-b"><b>{e_(c.eleve)}</b><span>Ultra Instinct</span><p>{e_(esp(cri))}</p></div>', [voix('cartes-reunie'), voix('cartes-cri')], f'Perfect ! {c.eleve} : {cri} Ultra Instinct !')


de = lambda n: ('d’' if n[0] in 'AEIOUÉI' else 'de ') + n


def page_famille(el, st, gris=()):
    f = FAM[el]
    n = f['num']
    v = [('L’animal', f['animal'], APPLI / f'assets/cartes/carte-{n}.webp'), ('Le Végéfruité', f['vege'], APPLI / f'assets/cartes/vege-{n}.webp'), ('La nature', f['nature'], APPLI / f"assets/cartes/devoirs/{CDEVN[n]['id']}.webp"), ('Le pays', f['pays'], APPLI / f'assets/monde/capitale-{f["code"]}.webp'), ('L’élément', ELTS[f['element']][0], ULTRA / f'element-{f["element"]}.webp')]
    return P(f'saga fam {st}', f'<img class="fond" src="{u(ULTRA / ("ultra-" + f["element"] + ".webp"))}"><h2>La famille {de(f["nom"])}</h2>' + ''.join(f'<figure class="fm{k} {"gris" if k in gris else ""}"><img src="{u(p)}"><figcaption><b>{e_(esp(b))}</b>{a}</figcaption></figure>' for k, (a, b, p) in enumerate(v)), [voix('cartes-famille')], f'La famille {de(f["nom"])} : ' + ', '.join(f'{a} {b}' for a, b, _ in v) + '.')


def page_regle(cle, st):
    t = VOIX_TEXTES[cle]
    roue = ''
    if cle in ('cartes-elements', 'cartes-avantage') or cle[7:] in ELTS:
        roue = '<div class="roue">' + ''.join(f'<div class="re re{k}" style="--e:{ELTS[x][2]}"><img src="{u(ULTRA / f"element-{x}.webp")}"><b>{ELTS[x][0]}</b><span>{ELTS[x][5]}</span></div>' for k, x in enumerate(ORDRE_E)) + '<div class="coeur"><b>Amour</b>réunit</div></div>'
    else:
        im = {'cartes-magique': ULTRA / 'magie-histoire.webp', 'cartes-ultra': ULTRA / 'supreme-riko.webp'}.get(cle, ULTRA / 'dos-ultra.webp')
        roue = f'<div class="regle-im">{img(im)}</div>'
    return P(f'saga regle {st}', f'<h2>La règle du jour</h2>{roue}<p>{e_(esp(t))}</p>', [voix(cle)], 'La règle du jour. ' + t)


def lis_saga():
    r = []
    for l in (TEXTES / 'saga.txt').read_text().splitlines():
        if not l or l[0] == '#':
            continue
        if l[0] == '=':
            c, t, h, rv, d, i, cle, res = l[2:].split(' | ')
            s, e = map(int, re.match(r'S(\d)E(\d+)', c).groups())
            r.append(dict(s=s, e=e, titre=t, heros=h.split(','), rival=rv, decor=d, issue=i, regle=cle, resume=res, avant=[], apres=[], quips=[], ou='avant'))
        elif l[0] == '!':
            r[-1]['quips'].append(re.match(r'! ([+*-]) (.+?) : (.+)', l).groups())
            r[-1]['ou'] = 'apres'
        else:
            r[-1][r[-1]['ou']].append(l.split(' | ', 1))
    return r


SAISONS = {1: ('La montagne qui boude', 'terre', 'Roi Caillasse', 'histoire'), 2: ('La mer en bouteille', 'eau', 'Fourbi', 'maths'), 3: ('Le volcan en colère', 'feu', 'Grogne-Braise', 'ia'), 4: ('Le voleur de mots', 'air', 'Baron Bourrasque', 'anglais'), 5: ('La nuit des cinq pierres', 'ether', 'Comte Éclipse', 'citoyennete')}
LIBRES = {}


def paquet_rival(ep, rnd):
    """Les cartes du rival : trois de l'élément de la saison, deux d'ailleurs."""
    if not LIBRES:
        for n in CARTES:
            if n.isdigit() and int(n) in LECONS and matiere(int(n)) in MONDES_E:
                LIBRES.setdefault(element(int(n)), []).append(int(n))
    se = SAISONS[ep['s']][1]
    m = 2 if ep['issue'][0] == 'd' and ep['s'] > 1 or ep['e'] == 12 or ep['e'] == 10 and ep['s'] == 5 else min(2, (ep['s'] + 1) // 2)
    pris = {f['num'] for f in FAM.values()}
    els = ORDRE_E if (ep['s'], ep['e']) == (5, 12) else [se, se, se] + rnd.sample([x for x in ORDRE_E if x != se], 2)
    ns = [rnd.choice([n for n in LIBRES[x] if n not in pris]) for x in els]
    return [Carte(n, rnd.choice(['animal', 'vege']), m) for n in ns]


def episode(l):
    eps = lis_saga()
    k = l['src']
    ep = eps[k]
    s = SAISONS[ep['s']]
    e = ELTS[s[1]]
    rnd = random.Random(k * 31 + 7)
    boss = ep['e'] == 12 or (ep['s'], ep['e']) == (5, 10)
    final = (ep['s'], ep['e']) == (5, 12)
    ids = ep['heros']
    f0 = FAM[ids[0]]
    nomh, nomr = f0['nom'], ep['rival']
    ultra = ep['issue'].endswith('u')
    met = 2 if boss else 1 if ep['e'] > 5 else 0
    ani = [CARTES[str(FAM[i]['num'])]['animal'].lower() for i in ids]
    if boss:
        main = [Carte(f0['num'], 'ultra')] + [Carte(FAM[i]['num'], z, 2, ani) for i, z in zip(ids[1:], ['animal', 'vege', 'nature', 'animal'])]
        if final:
            main = [Carte(FAM[i]['num'], 'ultra') for i in ids]
        elif ep['s'] > 1:
            # la carte prêtée par la saison d'avant : son élément est la clé contre le boss
            main[-1] = Carte(FAM[{2: 'noe', 3: 'adam', 4: 'kenji', 5: 'lina'}[ep['s']]]['num'], 'animal', 2)
    else:
        am = [i for i in FAM if FAM[i]['element'] == f0['element'] and i != ids[0]]
        main = [Carte(f0['num'], z, met, ani) for z in ('animal', 'vege', 'nature')] + [Carte(FAM[am[0]]['num'], 'animal', met), Carte(FAM[am[1]]['num'], 'vege', met)]
        if ultra:
            main[-1] = Carte(f0['num'], 'ultra')
    mimg = ULTRA / ('supreme-riko.webp' if final else f'magie-{s[3]}.webp') if boss else None

    def test(r):
        if ultra and not any(x['c'].sorte == 'ultra' and x['a'] > x['b'] for x in r[len(r) // 2:]):
            return False
        if boss and not any(x['magie'] and x['a'] > x['b'] for x in r):
            return False
        return any(bat(x['c'].elt, x['face'].elt) or bat(x['face'].elt, x['c'].elt) for x in r)
    rd = None
    for essai in range(400):
        rival = paquet_rival(ep, random.Random(k * 101 + essai))
        rd = cherche(main, rival, ep['issue'][0] == 'v', mimg, test)
        if rd:
            break
    assert rd, ep['titre']
    fond = decor(f'decor-{ep["decor"]}.jpg')
    st = f's{ep["s"]}'
    imh, imr = perso(ids[0], '!', k), perso(ident_(nomr), 'x' * 95)
    l['persos'] = [FAM[i]['nom'] for i in ids] + [nomr, 'Riko']
    sty = f'--c:{e[2]};--clair:{e[3]};--es:{e[4]}'
    gens = ''.join(img(perso(i, '!', z)) for z, i in enumerate(ids[:5]))
    une = f'<img class="fond" src="{u(ULTRA / f"ultra-{s[1]}.webp")}"><div class="cv-r">{img(imr)}</div><div class="cv-g n{len(ids[:5])}">{gens}</div>' if boss or not ultra else f'<img class="fond" src="{u(ULTRA / f"eleve-{ids[0]}.webp")}">'
    r = [P(f'saga cv {st}', f'{une}<div class="cv-v"></div><div class="cv-l"><span>La saga des</span>CINQ ÉLÉMENTS</div><div class="cv-n">Saison {ep["s"]}<b>{ep["e"]}</b></div><h1 class="ajuste">{e_(esp(ep["titre"]))}</h1><div class="cv-b"><span>{e_(s[0])}</span><span>{l["age"]} ans</span></div>', [voix('cartes-duel')], f'La saga des cinq éléments. Saison {ep["s"]}, épisode {ep["e"]}. {ep["titre"]}. {ep["resume"]}')]
    pre = f'Dans l’épisode précédent… {eps[k - 1]["resume"]}' if k and eps[k - 1]['s'] == ep['s'] else None
    avant = ([['Riko', 'Riko : ' + pre]] if pre else []) + ep['avant']
    r += planches(avant, fond, st, ep['titre'])
    if not boss:
        r.append(page_famille(ids[0], st, () if ultra else {3, 4} if ep['e'] % 2 else {4}))
    r.append(page_vs(imh, imr, main, rival, st, nomh, nomr))
    q = {'+': [x for x in ep['quips'] if x[0] == '+'], '-': [x for x in ep['quips'] if x[0] == '-'], '*': [x for x in ep['quips'] if x[0] == '*']}
    deja = False
    for n, x in enumerate(rd):
        x['mimg'] = mimg
        if x['c'].sorte == 'ultra' and not deja:
            r.append(page_ultra(x['c'], st, next((t for a, _, t in q['*']), 'Tous ensemble !') if not deja else 'À nous maintenant !'))
        deja = deja or x['c'].sorte == 'ultra'
        g = '+' if x['a'] > x['b'] else '-'
        lot = q['*'][1 if ultra else 0:] or q[g] if n == len(rd) - 1 else q[g]
        d = lot.pop(0) if lot else ('', nomh, ['On ne lâche rien !', 'Encore une manche. Respire.', 'Je regarde bien sa carte…'][n % 3]) if g == '-' else ('', 'Riko', ['Bien joué ! Tu as lu ta carte avant de la poser.', 'Le bon élément, au bon moment.', 'Quel choix !'][n % 3])
        r.append(page_manche(x, n, nomh, nomr, d[1:], imh, imr, st))
    r += planches(ep['apres'], fond, st, depart=5)
    r.append(page_regle('cartes-' + ep['regle'], st))
    r.append(fin(l, f'Au prochain épisode : {eps[k + 1]["titre"]}' if k + 1 < len(eps) else ''))
    r[-1]['classe'] = f'saga {st}'
    for p in r:
        p['style'] = sty
    return r
