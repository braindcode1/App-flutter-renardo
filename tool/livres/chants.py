"""Deux rayons à voix haute : les chansons (paroles qui s'allument en rythme) et les fables de La Fontaine."""
import json, random, re, subprocess
import pages as g
from pages import P, AGES, APPLI, FICHES, ICI, RANG, TEXTES, TRAVAIL, VOIX, couverture, decor, e_, esp, fin, illustration, image_lecon, lire, norme, perso, u
import jeux as J

DESSINS, DITES = ICI / 'dessins', ICI / 'voix'
MUS = APPLI / 'assets/musique'
KAR = {k['id']: k for k in lire(MUS / 'sons.json')['karaoke']}
CLIPS = {c['id']: c for c in lire(APPLI / 'assets/data/musique.json')['clips']}
MOTS = lire(APPLI / 'tool/clips/paroles.json')
NOTES = {'do': '#E4572E', 'ré': '#E08A00', 'mi': '#C9A400', 'fa': '#2E8B57', 'sol': '#1F8FB8', 'la': '#3D4DB7', 'si': '#8E4FB0'}
DECORS_CHANTS = {
    'la-chanson-de-la-foret': 'foret-printemps riviere foret-printemps jardin-fleurs', 'joyeux-anniversaire': 'ecole-foret scene-fete village-champignons scene-fete', 'bonne-annee': 'foret-nuit ville scene-fete foret-hiver',
    'vive-l-hiver': 'foret-hiver montagne foret-hiver terrier', 'vive-le-printemps': 'potager jardin-fleurs foret-printemps riviere', 'plouf-c-est-l-ete': 'mer riviere mer marche', 'marche-dans-les-feuilles': 'foret-automne village-champignons foret-automne ecole-foret',
    'c-est-la-rentree': 'ecole-foret bibliotheque ecole-foret laboratoire', 'noel-de-riko': 'foret-hiver ecole-foret terrier scene-fete', 'un-pas-de-plus': 'ecole-foret bibliotheque montagne scene-fete', 'ecole-de-riko': 'ecole-foret foret-printemps grotte chateau-brumes', 'miamonde': 'marche potager marche village-champignons'}
GENS_CHANTS = {'miamonde': ['noe', 'riko', 'carotte', 'brocoli', 'tomate', 'aubergine']}


def blocs(nom, champs):
    r = []
    for l in (TEXTES / nom).read_text().splitlines():
        if l.startswith('= '):
            r.append((dict(zip(champs, l[2:].split(' | '))), []))
        elif l and l[0] != '#':
            r[-1][1].append(l)
    return r


CHANSONS = blocs('chansons.txt', ['cle', 'titre', 'accroche', 'gestes', 'savais', 'images'])
FABLES = blocs('fables.txt', ['titre', 'origine', 'accroche', 'morale', 'question', 'images'])
VERS = lire(TEXTES / 'fables-vers.json')


def livres_chansons():
    return [dict(genre='chanson', src=c['cle'], titre=c['titre'], resume=c['accroche'], persos=['Riko'] if c['images'].strip() == '-' else [], lecons=[LECON_CHANT], clip=c['cle'] if c['cle'] in CLIPS else None, karaoke=c['cle'] if c['cle'] in KAR else None) for c, _ in CHANSONS]


def livres_fables():
    return [dict(genre='fable', src=i, titre=c['titre'], resume=c['accroche'], persos=[], lecons=[111, 399]) for i, (c, _) in enumerate(FABLES)]


LECON_CHANT = 592 if 592 in g.LECONS else 111


def dessin(nom, k):
    """Le dessin k ; quand il y en a moins de quatre, ils reviennent à tour de rôle."""
    v = [p for p in (DESSINS / f'{nom}-{j}.webp' for j in (1, 2, 3, 4)) if p.exists()]
    return v[(k - 1) % len(v)] if v else None


def morceau(cle, son, a, b):
    """Le bout de la chanson chanté sur cette page."""
    d = TRAVAIL / 'chants'
    d.mkdir(exist_ok=True)
    s = d / f'{cle}-{round(a * 1000)}-{round(b * 1000)}.wav'
    if not s.exists():
        t = s.with_suffix('.tmp.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', str(son), '-ac', '1', '-ar', '44100', '-af', f'afade=t=in:d=0.04,afade=t=out:st={max(0, b - a - .12):.3f}:d=0.12', str(t)], check=True)
        t.replace(s)
    return s


def lignes_chantees(cle):
    """[[(syllabe, début, durée, collée à la suivante)…]…], fichier, fin"""
    if cle in KAR:
        k, r = KAR[cle], []
        for s in k['syllabes']:
            while len(r) <= s['ligne']:
                r.append([])
            r[s['ligne']].append((s['texte'], s['debut'], s['duree'], s['lie']))
        return r, MUS / k['fichier'], k['duree']
    if cle in MOTS:
        m = MOTS[cle]
        return [[(w, a, max(.12, b - a), False) for w, a, b in l[2]] for l in m['lignes'] if l[2]], MUS / f'{cle}.ogg', m['duree']
    return None, None, 0


def rendu(ligne, t0, vive=True):
    """Une ligne de paroles ; chaque syllabe porte son heure, la lecture l'allume."""
    h = ''
    for t, d, n, lie in ligne:
        h += f'<span class="s" data-t="{round((d - t0) * 1000)},{round(n * 1000)}">{e_(esp(t))}</span>' if vive else e_(esp(t))
        # un trait d'union reste dans le mot ; une syllabe collée n'a pas d'espace après elle
        h += '' if lie else ' '
    return h


def paquets(l, n):
    n = min(n, len(l))
    q, r = divmod(len(l), n)
    o, i = [], 0
    for k in range(n):
        j = i + q + (k < r)
        o.append(l[i:j])
        i = j
    return o


def scene(c, k, total):
    """L'illustration : le dessin de la chanson, ou Riko et ses amis dans leur décor."""
    cle = c['cle']
    if cle in DECORS_CHANTS:
        d = DECORS_CHANTS[cle].split()
        l = GENS_CHANTS.get(cle) or ['riko', g.GAMINS[(len(cle) * 5 + k * 3) % 25], 'plume', 'riko', g.GAMINS[(len(cle) * 3 + k * 7 + 4) % 25], 'pico']
        q = [l[(k + z) % len(l)] for z in range(3)]
        if 'riko' not in q:
            q[1] = 'riko'
        return illustration(decor(f'decor-{d[k * len(d) // total]}.jpg'), [perso(x, '!' if (k + z) % 2 else 'x' * (z * 95), k + z) for z, x in enumerate(dict.fromkeys(q))])
    return f'<div class="ill"><img class="fond" src="{u(dessin("chanson-" + cle, k * 4 // total + 1))}"></div>'


def chanson(l):
    c, paroles = next(x for x in CHANSONS if x[0]['cle'] == l['src'])
    cle, a = c['cle'], RANG[l['age']]
    rnd = random.Random(l['id'])
    chant, son, fin_son = lignes_chantees(cle)
    if cle in DECORS_CHANTS:
        d = DECORS_CHANTS[cle].split()[1]
        r = [couverture(l, [perso('riko', '!', 0), perso(g.GAMINS[len(cle) * 5 % 25], '!', 1), perso('plume', '!', 0)], decor(f'decor-{d}.jpg'))]
    else:
        r = [couverture(l, image=dessin(f'chanson-{cle}', 1 + len(cle) % 4))]
    if chant:
        n = 4 if len(chant) <= 16 else min(10, -(-len(chant) // 4))
        pq = paquets(chant, n)
        for k, q in enumerate(pq):
            t0 = 0 if k == 0 else max(0, q[0][0][1] - .15)
            t1 = fin_son if k == n - 1 else pq[k + 1][0][0][1] - .08
            if k == 0:
                t0 = max(0, q[0][0][1] - 3)
            h = ''.join(f'<p>{rendu(x, t0)}</p>' for x in q)
            t = ' / '.join(''.join(s + ('' if lie else ' ') for s, _, _, lie in x).strip() for x in q)
            r.append(P('grand kar', scene(c, k, n) + f'<div class="txt ajuste">{h}</div>', [morceau(cle, son, t0, t1)], t))
        tout = ''.join(f'<p>{rendu(x, 0)}</p>' for x in chant)
        sans = MUS / KAR[cle]['sans_melodie'] if cle in KAR else son
        col = 2 if len(chant) > 14 else 1
        mot = 'La musique joue sans la mélodie. C’est toi le chanteur !' if cle in KAR else 'Toute la chanson, d’un seul trait. Chante avec Riko !'
        r.append(P('tout', f'<div class="f"><h2>À toi le micro !</h2><p class="cons">{mot}</p><div class="carte paroles ajuste" style="columns:{col}">{tout}</div></div>', [sans], mot + ' ' + ' / '.join(x['texte'] for x in r[1:])))
    else:
        if paroles:
            pq = [x.strip('\n').split('\n') for x in '\n'.join(paroles).split('\n/\n')]
        else:
            pq = paquets(CLIPS[cle]['paroles'], 4)
        for k, q in enumerate(pq):
            r.append(P('grand kar', scene(c, k, len(pq)) + '<div class="txt ajuste">' + ''.join(f'<p>{e_(esp(x))}</p>' for x in q) + '</div>', (), ' / '.join(q)))
        tout = ''.join('<p>' + '</p><p>'.join(e_(esp(x)) for x in q) + '</p><p class="vide"></p>' for q in pq)
        r.append(P('tout', f'<div class="f"><h2>À toi le micro !</h2><p class="cons">Tu connais l’air ? Chante ! Sinon, demande à un grand de te l’apprendre.</p><div class="carte paroles ajuste" style="columns:{2 if sum(map(len, pq)) > 14 else 1}">{tout}</div></div>', (), 'À toi le micro ! ' + ' / '.join(x for q in pq for x in q)))
    ge = c['gestes'].split(' ; ')
    en = [g.GAMINS[(len(cle) + k * 8) % 25] for k in range(len(ge))]
    r.append(P('', '<div class="f"><h2>Les gestes</h2><p class="cons">On chante aussi avec les mains, les pieds et tout le corps.</p><div class="gestes">' + ''.join(
        f'<div class="ge" style="--g:{["#E4572E", "#2E8B57", "#1F6FD0"][k % 3]}"><b>{k + 1}</b><p>{e_(esp(x))}</p><img src="{u(perso(en[k], ["!", "x" * 95, "ok"][k % 3], k))}"></div>' for k, x in enumerate(ge)) + '</div></div>', (), 'Les gestes. ' + ' '.join(ge)))
    if cle in KAR and cle != 'la-chanson-de-la-foret' or cle == 'la-chanson-de-la-foret':
        nt = [(s['texte'], re.match(r'[a-zé]+', s['note'].lower())[0], '#' in s['note'] or '♯' in s['note'] or '♭' in s['note']) for s in KAR[cle]['syllabes'] if s['ligne'] < 2][:16]
        if all(x[1] in NOTES for x in nt):
            r.append(P('', '<div class="f"><h2>Joue-la !</h2><p class="cons">Les premières notes, à taper sur un xylophone ou un piano. Chaque couleur est une note.</p><div class="notes">' + ''.join(f'<div style="--g:{NOTES[n]}"><i>{n}{"♯" if z else ""}</i><span>{e_(t)}</span></div>' for t, n, z in nt) + '</div>' + (f'<div class="carte" style="text-align:center;font-size:30px;font-weight:700">Les notes vont du grave à l’aigu : do, ré, mi, fa, sol, la, si… puis do, encore !</div>' if a > 1 else '') + '</div>', (), 'Joue-la ! ' + ' '.join(x[1] for x in nt)))
    r.append(P('recit', scene(c, 2, 4) + f'<div class="txt ajuste"><div class="t">Le savais-tu ?</div><p>{e_(esp(c["savais"]))}</p></div>', (), 'Le savais-tu ? ' + c['savais']))
    r.append(J.dessine(l, rnd, 'Dessine ta chanson : qui chante ? où ? avec quel chapeau ?'))
    plus = [('Clip', 'Le clip « ' + CLIPS[cle]['titre'] + ' »')] if cle in CLIPS else [('Karaoké', KAR[cle]['titre'])] if cle in KAR else [('Musique', 'Le karaoké et les instruments du monde')]
    return r + [fin(l, 'À qui vas-tu chanter cette chanson ?', plus)]


# ---------- les fables ----------
def fable(l):
    i = l['src']
    c, recit = FABLES[i]
    a, nom = RANG[l['age']], f'fable-{i + 1:02}'
    rnd = random.Random(l['id'])
    im = lambda k: dessin(nom, k)
    dite = lambda k: (lambda p: p if p.exists() else None)(DITES / f'{nom}-{k}.mp3')
    r = [couverture(l, image=im(1 + i % 4), voix=[dite(0)] if dite(0) else ())]
    for k, t in enumerate(recit, 1):
        r.append(P('grand' if a <= 3 else 'recit', f'<div class="ill"><img class="fond" src="{u(im(k))}"></div><div class="txt ajuste"><p class="{"let" if k == 1 and a > 3 else ""}">{e_(esp(t))}</p></div>', [dite(k)] if dite(k) else (), t))
    r.append(P('morale', f'<img class="fond" src="{u(im(4))}"><div class="voile"></div><div class="mo ajuste"><h2>La morale</h2><p>{e_(esp(c["morale"]))}</p></div>', [dite(5)] if dite(5) else (), 'La morale. ' + c['morale']))
    v = VERS[c['origine']]
    if a >= 2 or len(v) <= 30:
        n = max(1, -(-len(v) // 26))
        for k, q in enumerate(paquets(v, n)):
            h = ''.join(f'<p>{e_(esp(x))}</p>' if x else '<p class="vide"></p>' for x in q)
            t = (f'<h2>{e_(esp(c["origine"]))}</h2><p class="cons">La vraie fable de Jean de La Fontaine, à lire à voix haute' + (', avec un grand.' if a < 4 else '.') + '</p>') if k == 0 else ''
            r.append(P('vers', f'<div class="f">{t}<div class="carte poeme ajuste">{h}</div></div>', (), (c['origine'] + '. ' if k == 0 else '') + ' / '.join(x for x in q if x)))
    mel = [1, 2, 3, 4]
    while mel == [1, 2, 3, 4]:
        rnd.shuffle(mel)
    r.append(P('', '<div class="f"><h2>Dans quel ordre ?</h2><p class="cons">Raconte la fable en remettant ces images dans l’ordre.</p><div class="grille" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr">' + ''.join(
        f'<div class="c" style="padding:0"><img src="{u(im(k))}" style="width:100%;height:100%;object-fit:cover"><div class="lettre">{"ABCD"[z]}</div></div>' for z, k in enumerate(mel)) + '</div></div>', (), 'Raconte la fable en remettant ces images dans l’ordre.'))
    r.append(P('', '<div class="f"><h2>Deviens conteur</h2><p class="cons">Pour bien dire une fable, il faut la jouer.</p><div class="gestes">' + ''.join(
        f'<div class="ge" style="--g:{x}"><b>{k + 1}</b><p>{e_(esp(t))}</p><img src="{u(perso(g.GAMINS[(i * 3 + k * 8) % 25], "!" if k else "x" * 95, k))}"></div>' for k, (x, t) in enumerate(zip(('#E4572E', '#2E8B57', '#1F6FD0'), rnd.sample(CONTEUR, 3)))) + '</div></div>', (), 'Deviens conteur.'))
    r.append(J.dessine(l, rnd, 'Et si l’histoire finissait autrement ? Dessine ta fin.'))
    return r + [fin(l, c['question'] + '\nL’ordre des images : ' + ' '.join('ABCD'[mel.index(k)] for k in (1, 2, 3, 4)) + '.')]


CONTEUR = ['Choisis une voix pour chaque personnage : une petite, une grosse, une douce.', 'Fais une pause avant la surprise. Compte jusqu’à deux dans ta tête.', 'Regarde ceux qui t’écoutent, un par un.', 'Fais un geste pour chaque personnage : des oreilles, un bec, une queue.',
           'Dis la morale lentement, comme un secret.', 'Parle plus vite quand ça court, plus lentement quand ça réfléchit.', 'Apprends deux vers par cœur, puis deux autres demain.', 'Fais deviner la fin avant de la raconter.']
