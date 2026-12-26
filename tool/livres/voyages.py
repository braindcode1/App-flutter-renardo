"""Deux rayons pour apprendre pour de vrai : les poèmes à savoir par cœur, et Riko chez ses amis du monde."""
import json, random, re
import pages as g
from pages import P, APPLI, ICI, RANG, TEXTES, couverture, decor, e_, esp, fin, illustration, img, lire, perso, u
import jeux as J
from chants import dessin, DITES

MOTS_VOIX = lire(APPLI / 'assets/voix/index.json')


def dite(n):
    p = DITES / f'{n}.mp3'
    return [p] if p.exists() else ()


# ---------- la poésie ----------
def lis_poemes():
    r = []
    for l in (TEXTES / 'poesie.txt').read_text().splitlines():
        if l.startswith('= '):
            c = dict(zip(('cle', 'titre', 'auteur', 'annee', 'age', 'accroche', 'astuce', 'source'), l[2:].split(' | ')))
            r.append((c, [[]]))
        elif r and l and l[0] != '#':
            r[-1][1][-1].append(l)
        elif r and not l and r[-1][1][-1]:
            r[-1][1].append([])
    r = [(c, [s for s in v if s]) for c, v in r]
    return sorted(r, key=lambda x: (int(x[0]['age']), sum(map(len, sum(x[1], [])))))


POEMES = lis_poemes()
POETES = {
    'Marceline Desbordes-Valmore': 'Elle a écrit des poèmes tendres pour les enfants, à une époque où l’on publiait peu les femmes.', 'Théophile Gautier': 'Il aimait les mots comme un bijoutier aime les pierres : il les polissait un par un.',
    'Guillaume Apollinaire': 'Il a dessiné des poèmes : les calligrammes. Et il a enlevé presque toute la ponctuation de ses livres.', 'Rosemonde Gérard': 'Poétesse et autrice de théâtre, elle a souvent écrit sur l’amour et le temps qui passe.',
    'Charles d’Orléans': 'Prince et poète, il est resté prisonnier en Angleterre pendant vingt-cinq ans. Il écrivait pour ne pas s’ennuyer.', 'Paul Verlaine': 'Il voulait que ses poèmes ressemblent à de la musique. Lis-le tout haut : tu l’entendras.',
    'Alfred de Musset': 'Il a publié ses premiers poèmes à dix-neuf ans. Il aimait faire rire, et surprendre.', 'Victor Hugo': 'Poète, romancier, dessinateur : il a écrit toute sa vie, souvent debout.',
    'Arthur Rimbaud': 'Il a écrit ses poèmes très jeune, entre quinze et vingt ans environ. Puis il est parti voyager.', 'Joachim du Bellay': 'Il voulait montrer que le français était une langue aussi belle que le latin.',
    'Gérard de Nerval': 'Il notait ses rêves, et il en faisait des livres.', 'Charles Baudelaire': 'Son livre le plus célèbre s’appelle Les Fleurs du mal. Il cherchait la beauté partout.',
    'Alphonse de Lamartine': 'Il chantait la nature et les souvenirs. Il a aussi fait de la politique.', 'Pierre de Ronsard': 'On l’appelait « le prince des poètes ». Il aimait beaucoup les roses.',
    'Riko': 'Ce poème a été écrit pour la bibliothèque de Riko. Et le prochain ? C’est toi qui l’écris !'}
DECORS_POEMES = dict(x.split(':') for x in '''ornicar:bibliotheque adam:montagne planetes:espace arc-en-ciel:jardin-fleurs cardinaux:foret-hiver mois:ecole-foret hibou:foret-nuit cime:montagne nourrir:potager grotte:grotte bosses:desert
 ou-accent:foret-printemps a-accent:ecole-foret neuf:ecole-foret matin:terrier escargot:jardin-fleurs goutte:riviere soupe:potager noir:terrier ami:ecole-foret sens:marche cartable:ecole-foret nuit-riko:foret-nuit semaine:ciel
 oreiller:terrier papillons-neige:mer ecrevisse:riviere chenille:jardin-fleurs dromadaire:desert chat-livres:bibliotheque bonne-annee:foret-hiver manteau:foret-printemps automne:foret-automne toit:ciel ballade-lune:foret-nuit
 mars:jardin-fleurs jeanne:terrier printemps-hugo:foret-printemps saltimbanques:scene-fete sensation:jardin-fleurs vanneur:jardin-fleurs avril:foret-printemps lune-blanche:foret-nuit demain:montagne homme-mer:mer albatros:mer
 ulysse:ville-antique boheme:foret-nuit papillon-lamartine:jardin-fleurs mignonne:jardin-fleurs'''.split())
ETAPES = [('J’écoute', 'Écoute le poème deux fois, les yeux fermés. Tu vois des images ? C’est gagné.'), ('J’apprends l’astuce', 'Une petite phrase drôle garde les mots importants, dans le bon ordre.'),
          ('J’accroche les wagons', 'Un vers. Puis deux. Puis trois. On repart toujours du début.'), ('Les mots s’envolent', 'Les mots disparaissent un par un. Ta mémoire les remet à leur place.'), ('Je récite', 'Debout, tranquille, pour ton doudou, ta famille ou ta classe.')]
SEMAINE = [('Jour 1', 'J’écoute, et je dis la phrase-astuce trois fois.'), ('Jour 2', 'J’apprends le début, vers après vers.'), ('Jour 3', 'Je redis le début, puis j’apprends la suite.'), ('Jour 4', 'Je joue aux mots envolés, sans tricher.'),
           ('Jour 5', 'Je récite en entier à quelqu’un.'), ('Jour 8', 'Surprise ! Je le redis, sans regarder.'), ('Jour 15', 'Je le sais pour longtemps.')]


def gras(t):
    return re.sub(r'\*([^*]+)\*', r'<b>\1</b>', e_(esp(t)))


def trous(vers, pas, k0=0):
    """Un mot sur « pas » s'envole ; pas=1 : il ne reste que la première lettre de chaque mot."""
    r, k = [], k0
    for v in vers:
        o = []
        for m in re.findall(r"[\wÀ-ÿœŒ]+|[^\wÀ-ÿœŒ]+", v):
            if re.match(r'[\wÀ-ÿœŒ]', m) and (len(m) > 3 or pas == 1):
                k += 1
                if pas == 1:
                    o.append(f'<span class="ini">{e_(m[0])}<i style="width:{max(.4, len(m) * .42):.2f}em"></i></span>')
                    continue
                if k % pas == 0:
                    o.append(f'<span class="trou" style="width:{len(m) * .56:.2f}em"></span>')
                    continue
            o.append(e_(m))
        r.append(''.join(o))
    return r


def vers_(st, classe=''):
    n = sum(map(len, st))
    return f'<div class="carte poeme ajuste {"court" if n < 7 else "moyen" if n < 13 else ""} {classe}">' + '<p class="vide"></p>'.join(''.join(f'<p>{x}</p>' for x in s) for s in st) + '</div>'


def morceaux(st):
    """Une image et une voix par morceau du poème."""
    plat = sum(st, [])
    mor = [s for s in st] if len(st) > 1 else [plat[k:k + 2] for k in range(0, len(plat), 2)]
    mor = [sum(mor[k:k + 2], []) for k in range(0, len(mor), 2)] if len(mor) > 6 else mor
    r = []
    for s in mor:  # un vers tout seul suit le morceau d'avant
        r = r[:-1] + [r[-1] + s] if r and len(s) == 1 else r + [s]
    return r


def poesie(l):
    c, st = next(x for x in POEMES if x[0]['cle'] == l['src'])
    cle, a, rnd = c['cle'], RANG[l['age']], random.Random(l['id'])
    d = decor(f'decor-{DECORS_POEMES[cle]}.jpg')
    ami = g.GAMINS[sum(map(ord, cle)) % 25]
    riko = c['auteur'] == 'Riko'
    sig = 'La bibliothèque de Riko' if riko else f'{c["auteur"]}, {c["annee"]}'
    im = lambda k: dessin(f'poesie-{cle}', k % 4 + 1)
    def vue(k):
        if im(k):
            return f'<div class="ill"><img class="fond" src="{u(im(k))}"></div>'
        return illustration(d, [perso(ami, '!' if k % 2 else 'x' * 95, k), perso('riko', 'x' * 95 if k % 2 else '!', k)])
    r = [couverture(l, image=im(sum(map(ord, cle)))) if im(0) else couverture(l, [perso(ami, '!', 0), perso('riko', '!', 1)], d)]
    r[0]['voix'] = list(dite(f'poesie-{cle}-0'))
    plat, mor = sum(st, []), morceaux(st)
    tout_dit = [x for k in range(len(mor)) for x in dite(f'poesie-{cle}-{k + 1}')]
    tout_dit = tout_dit if len(tout_dit) == len(mor) else ()
    r.append(P('vers', f'<div class="f"><h2>{e_(esp(c["titre"]))}</h2><p class="cons">{e_(sig)}</p>{vers_([[e_(esp(x)) for x in s] for s in st])}</div>', tout_dit, ' / '.join(plat)))
    # une image par morceau : ce que l'on voit, on le retient
    for k, s in enumerate(mor):
        r.append(P('grand kar' if max(map(len, s)) < 48 and len(s) < 6 else 'recit kar', vue(k) + '<div class="txt ajuste">' + ''.join(f'<p>{e_(esp(x))}</p>' for x in s) + '</div>', dite(f'poesie-{cle}-{k + 1}'), ' / '.join(s)))
    r.append(P('', '<div class="f"><h2>Par cœur, comme un pro</h2><p class="cons">Cinq étapes. Toujours les mêmes. Et ça marche !</p><div class="gestes petits">' + ''.join(
        f'<div class="ge" style="--g:{x}"><b>{k + 1}</b><p><strong>{t}</strong><br>{p}</p></div>' for k, (x, (t, p)) in enumerate(zip(('#E4572E', '#E08A00', '#2E8B57', '#1F6FD0', '#8E4FB0'), ETAPES))) + '</div></div>', dite('coeur-methode'), 'Par cœur, comme un pro. ' + ' '.join(f'{t}. {p}' for t, p in ETAPES)))
    quoi = 'Les mots en couleur sont les mots-clés du poème, dans le bon ordre.' if not riko or cle in ('matin', 'escargot', 'goutte', 'soupe', 'noir', 'ami', 'sens', 'cartable', 'nuit-riko', 'semaine') else 'Comme « Mais où est donc Ornicar ? » : une phrase drôle, et tu n’oublies plus.'
    r.append(P('astuce', f'<div class="f"><h2>La phrase-astuce</h2><p class="cons">{quoi}</p><div class="carte grosse ajuste"><p>{gras(c["astuce"])}</p></div><div class="duo2">{img(perso("riko", "!", 1))}<div class="dit">Dis-la trois fois : tout bas, tout haut, puis en marchant !</div></div></div>',
               dite(f'poesie-{cle}-a'), 'La phrase-astuce. ' + c['astuce'].replace('*', '')))
    for t, pas, m in (('Les mots s’envolent', 4, 'Dis le poème. Tu remplis les trous dans ta tête.'), ('Encore plus fort !', 2, 'Un mot sur deux a disparu. Courage !'), ('Il ne reste que les initiales', 1, 'La première lettre suffit. Tu y es presque !'))[:2 if a < 2 else 3]:
        s2, k = [], 0
        for s in st:
            s2.append(trous([esp(x) for x in s], pas, k))
            k += 1
        r.append(P('vers', f'<div class="f"><h2>{t}</h2><p class="cons">{m}</p>{vers_(s2)}</div>', (), f'{t}. {m}'))
    base = plat[:6 if a < 3 else 8]
    mel = list(range(len(base)))
    while mel == sorted(mel):
        rnd.shuffle(mel)
    r.append(P('', '<div class="f"><h2>Le poème a éternué</h2><p class="cons">Remets les vers dans l’ordre : écris leur numéro.</p><div class="gestes petits">' + ''.join(
        f'<div class="ge ordre" style="--g:var(--c)"><b class="v"></b><p>{e_(esp(base[k]))}</p><em>{"ABCDEFGH"[z]}</em></div>' for z, k in enumerate(mel)) + '</div></div>', (), 'Remets les vers dans l’ordre. ' + ' / '.join(base[k] for k in mel)))
    r.append(P('', '<div class="f"><h2>Mon devoir de poésie</h2><p class="cons">Un petit peu chaque jour. Coche quand c’est fait !</p><div class="gestes petits">' + ''.join(
        f'<div class="ge" style="--g:{["#E4572E", "#E08A00", "#C9A400", "#2E8B57", "#1F8FB8", "#3D4DB7", "#8E4FB0"][k]}"><b class="j">{t.split()[1]}</b><p><strong>{t}</strong><br>{e_(p)}</p><em class="case"></em></div>' for k, (t, p) in enumerate(SEMAINE)) + '</div></div>', dite('coeur-semaine'), 'Mon devoir de poésie. ' + ' '.join(f'{t} : {p}' for t, p in SEMAINE)))
    r.append(P('recit', vue(3) + f'<div class="txt ajuste"><div class="t">{"À propos de ce poème" if riko else e_(c["auteur"])}</div><p>{e_(esp(POETES[c["auteur"]]))}</p></div>', (), f'{c["auteur"]}. {POETES[c["auteur"]]}'))
    r.append(J.dessine(l, rnd, 'Écris ton poème à toi : quatre vers, et une phrase-astuce.' if a > 3 else 'Dessine ce que tu vois quand tu fermes les yeux et que tu dis ce poème.'))
    return r + [fin(l, 'À qui vas-tu offrir ce poème ?\nL’ordre des vers : ' + ' '.join('ABCDEFGH'[mel.index(k)] for k in range(len(base))) + '.', [('Jeu', 'Mon poème par cœur, dans l’atelier des mots')])]


# ---------- les amis du monde ----------
# mot écrit, comment on le dit, ce qu'il veut dire, enregistrement
V = lambda q, c, d, s: (q, d, s, c)
N = lambda q, d, s: (q, d, s, None)
LANGUES = {
    'en': ('l’anglais', [78, 82, 96], 'myrtille', [V('Hello!', 'en-hello', 'hèl-lo', 'Bonjour !'), V('Thank you!', 'en-thank-you', 'fènk you', 'Merci !'), V('This is my friend.', 'en-this-is-my-friend', 'zis iz maï frènd', 'Voici mon ami.'), N('water', 'ouo-teur', 'eau'), N('delicious', 'di-li-cheuss', 'délicieux'),
           V('Goodbye!', 'en-goodbye', 'goud-baï', 'Au revoir !'), V('What’s your name?', 'en-whats-your-name', 'ouats yor nèïm', 'Comment t’appelles-tu ?'), V('Excuse me, please.', 'en-excuse-me-please', 'ex-kiouz mi, pliz', 'Excusez-moi, s’il vous plaît.'), V('Go straight ahead.', 'en-go-straight-ahead', 'go strèït a-hèd', 'Va tout droit.'), V('It’s fantastic!', 'en-its-fantastic', 'its fan-tas-tik', 'C’est fantastique !')]),
    'es': ('l’espagnol', [177, 178, 190], 'tomate', [V('¡Hola!', 'es-hola', 'o-la', 'Bonjour !'), N('¡Gracias!', 'gra-ssiass', 'Merci !'), N('amigo, amiga', 'a-mi-go, a-mi-ga', 'ami, amie'), N('agua', 'a-goua', 'eau'), N('¡Qué rico!', 'ké ri-ko', 'Que c’est bon !'), N('¡Adiós!', 'a-dioss', 'Au revoir !'),
           N('¿Cómo te llamas?', 'ko-mo té lya-mass', 'Comment t’appelles-tu ?'), N('por favor', 'por fa-vor', 's’il te plaît'), N('¿Dónde está?', 'donn-dé ess-ta', 'Où est-ce ?'), N('¡Vamos!', 'va-moss', 'On y va !')]),
    'it': ('l’italien', [684, 689, 688], 'faon', [V('ciao', 'it-ciao', 'tcha-o', 'salut'), V('grazie', 'it-grazie', 'gra-tsié', 'merci'), N('amico, amica', 'a-mi-ko, a-mi-ka', 'ami, amie'), N('acqua', 'a-koua', 'eau'), N('Che buono!', 'ké bouo-no', 'Que c’est bon !'), V('arrivederci', 'it-arrivederci', 'ar-ri-vé-dèr-tchi', 'au revoir'),
           V('Come ti chiami?', 'it-come-ti-chiami', 'ko-mé ti kia-mi', 'Comment t’appelles-tu ?'), V('per favore', 'it-per-favore', 'pèr fa-vo-ré', 's’il te plaît'), V('gelato', 'it-gelato', 'djé-la-to', 'glace'), V('Mi piace la musica.', 'it-mi-piace-la-musica', 'mi pia-tché la mou-zi-ka', 'J’aime la musique.')]),
    'pt': ('le portugais', [678, 683, 682], 'faon', [V('olá', 'pt-ola', 'o-la', 'bonjour'), V('obrigado, obrigada', 'pt-obrigado', 'o-bri-ga-dou, o-bri-ga-da', 'merci (un garçon, une fille)'), N('amigo, amiga', 'a-mi-gou, a-mi-ga', 'ami, amie'), N('água', 'a-goua', 'eau'), N('Que bom!', 'ke bon', 'Que c’est bon !'), V('tchau', 'pt-tchau', 'tcha-o', 'au revoir'),
           V('por favor', 'pt-por-favor', 'pour fa-vor', 's’il te plaît'), V('bom dia', 'pt-bom-dia', 'bon di-a', 'bonjour (le matin)'), V('Gosto de música.', 'pt-gosto-de-musica', 'goch-tou de mou-zi-ka', 'J’aime la musique.'), V('gato', 'pt-gato', 'ga-tou', 'chat')]),
    'de': ('l’allemand', [690, 695, 694], 'faon', [V('hallo', 'de-hallo', 'ha-lo', 'bonjour'), V('danke', 'de-danke', 'dang-ke', 'merci'), N('Freund, Freundin', 'froynt, froyn-dinn', 'ami, amie'), V('das Wasser', 'de-das-wasser', 'dass va-sseur', 'l’eau'), N('Lecker!', 'lè-keur', 'C’est bon !'), V('tschüss', 'de-tschuss', 'tchuss', 'au revoir'),
           V('bitte', 'de-bitte', 'bi-te', 's’il te plaît'), V('guten Morgen', 'de-guten-morgen', 'gou-tenn mor-guenn', 'bonjour (le matin)'), V('gute Nacht', 'de-gute-nacht', 'gou-te nart', 'bonne nuit'), V('Ich spiele gern Fußball.', 'de-ich-spiele-gern-fussball', 'ich chpi-le guèrn fouss-bal', 'J’aime jouer au foot.')]),
    'ar': ('l’arabe', [672, 677, 676], 'faon', [V('مَرْحَبًا', 'ar-marhaban', 'mar-ha-bann', 'bonjour'), V('شُكْرًا', 'ar-choukran', 'chouk-rann', 'merci'), N('صَدِيق', 'sa-diq', 'ami'), N('مَاء', 'ma', 'eau'), N('لَذِيذ', 'la-dhidh', 'délicieux'), V('مَعَ السَّلَامَة', 'ar-maa-s-salama', 'ma-a ssa-la-ma', 'au revoir'),
           V('وَاحِد', 'ar-wahid', 'oua-hid', 'un'), V('اِثْنَان', 'ar-ithnan', 'ith-nann', 'deux'), V('ثَلَاثَة', 'ar-thalatha', 'tha-la-tha', 'trois'), V('بَاب', 'ar-bab', 'bab', 'porte')]),
    'zh': ('le chinois', [666, 671, 670], 'faon', [V('你好', 'zh-ni-hao', 'ni hao', 'bonjour'), V('谢谢', 'zh-xiexie', 'chiè-chiè', 'merci'), N('朋友', 'pong-yo', 'ami'), N('水', 'chouei', 'eau'), N('很好吃', 'hen hao tcheu', 'c’est délicieux'), V('再见', 'zh-zaijian', 'tsaï-djiènn', 'au revoir'),
           V('茶', 'zh-cha', 'tcha', 'thé'), V('山', 'zh-shan', 'chann', 'montagne'), V('你好吗？', 'zh-ni-hao-ma', 'ni hao ma', 'Comment vas-tu ?'), V('我喜欢音乐。', 'zh-wo-xihuan-yinyue', 'ouo chi-houann inn-yué', 'J’aime la musique.')]),
    'hi': ('le hindi', [696, 701, 700], 'faon', [V('नमस्ते', 'hi-namaste', 'na-mass-té', 'bonjour, et aussi au revoir'), V('धन्यवाद', 'hi-dhanyavad', 'dha-nya-vad', 'merci'), N('दोस्त', 'dost', 'ami'), N('पानी', 'pa-ni', 'eau'), N('स्वादिष्ट', 'sva-dicht', 'délicieux'), V('हाँ', 'hi-han', 'han', 'oui'),
           V('नहीं', 'hi-nahin', 'na-hin', 'non'), V('मोर', 'hi-mor', 'mor', 'paon'), V('बाघ', 'hi-baghh', 'bagh', 'tigre'), V('मुझे संगीत पसंद है।', 'hi-moudjhe-sanguit-passand-he', 'moud-jhé san-guit pa-ssand hè', 'J’aime la musique.')]),
    'ja': ('le japonais', [647, 641], 'faon', [V('こんにちは', 'ja-konnichiwa', 'kon-ni-tchi-wa', 'bonjour'), N('ありがとう', 'a-ri-ga-to', 'merci'), N('ともだち', 'to-mo-da-tchi', 'ami'), N('みず', 'mi-zou', 'eau'), N('おいしい', 'o-i-chi', 'c’est délicieux'), N('またね', 'ma-ta-né', 'à bientôt')]),
    'sw': ('le swahili', [647, 653], 'faon', [V('jambo', 'sw-jambo', 'djam-bo', 'bonjour'), N('asante', 'a-san-té', 'merci'), N('rafiki', 'ra-fi-ki', 'ami'), N('maji', 'ma-dji', 'eau'), N('tamu', 'ta-mou', 'c’est bon'), N('kwaheri', 'koua-hé-ri', 'au revoir')]),
    'el': ('le grec', [641, 647], 'faon', [N('γεια σου', 'ya sou', 'salut'), N('ευχαριστώ', 'ef-ra-ris-to', 'merci'), N('φίλος', 'fi-los', 'ami'), N('νερό', 'né-ro', 'eau'), N('νόστιμο', 'nos-ti-mo', 'délicieux'), N('αντίο', 'an-di-o', 'au revoir')]),
    'tr': ('le turc', [647, 653], 'faon', [N('merhaba', 'mèr-ha-ba', 'bonjour'), N('teşekkürler', 'té-ché-kur-lèr', 'merci'), N('arkadaş', 'ar-ka-dach', 'ami'), N('su', 'sou', 'eau'), N('lezzetli', 'lèz-zèt-li', 'délicieux'), N('görüşürüz', 'gueu-ru-chu-ruz', 'à bientôt')]),
    'nl': ('le néerlandais', [647, 653], 'faon', [N('hallo', 'ha-lo', 'bonjour'), N('dank je', 'dank-yeu', 'merci'), N('vriend', 'vrint', 'ami'), N('water', 'oua-teur', 'eau'), N('lekker', 'lè-keur', 'délicieux'), N('doei', 'dou-y', 'salut, au revoir')]),
    'wo': ('le wolof', [664, 647], 'faon', [N('Nanga def?', 'nan-ga dèf', 'Comment vas-tu ?'), N('jërëjëf', 'djeu-reu-djeuf', 'merci'), N('xarit', 'kha-rit', 'ami'), N('ndox', 'ndokh', 'eau'), N('neex na', 'nèkh na', 'c’est bon'), N('ba beneen', 'ba bé-nèn', 'à la prochaine')]),
    'ko': ('le coréen', [641, 647], 'faon', [N('안녕하세요', 'an-nyong-ha-sé-yo', 'bonjour'), N('감사합니다', 'kam-sa-ham-ni-da', 'merci'), N('친구', 'tchin-gou', 'ami'), N('물', 'moul', 'eau'), N('맛있어요', 'ma-chi-sso-yo', 'c’est délicieux'), N('안녕', 'an-nyong', 'salut')]),
    'pl': ('le polonais', [647, 653], 'faon', [N('cześć', 'tchèchtch', 'salut'), N('dziękuję', 'djin-kou-yé', 'merci'), N('przyjaciel', 'pchi-ya-tchèl', 'ami'), N('woda', 'vo-da', 'eau'), N('pyszne', 'pich-né', 'délicieux'), N('do widzenia', 'do vi-dzé-nia', 'au revoir')]),
    'sv': ('le suédois', [647, 653], 'faon', [N('hej', 'hèy', 'bonjour'), N('tack', 'tak', 'merci'), N('vän', 'vènn', 'ami'), N('vatten', 'va-tenn', 'eau'), N('gott', 'gott', 'c’est bon'), N('hej då', 'hèy do', 'au revoir')]),
    'vi': ('le vietnamien', [641, 647], 'faon', [N('xin chào', 'sinn tchao', 'bonjour'), N('cảm ơn', 'kam eun', 'merci'), N('bạn', 'bann', 'ami'), N('nước', 'nu-eu-k', 'eau'), N('ngon', 'ngonn', 'c’est bon'), N('tạm biệt', 'tam bièt', 'au revoir')]),
    'th': ('le thaï', [641, 647], 'faon', [N('สวัสดี', 'sa-ouat-di', 'bonjour'), N('ขอบคุณ', 'khop khoun', 'merci'), N('เพื่อน', 'pheuann', 'ami'), N('น้ำ', 'nam', 'eau'), N('อร่อย', 'a-roy', 'délicieux'), N('ลาก่อน', 'la konn', 'au revoir')]),
    'da': ('le danois', [647, 653], 'faon', [N('hej', 'haï', 'bonjour'), N('tak', 'tak', 'merci'), N('ven', 'vènn', 'ami'), N('vand', 'vann', 'eau'), N('hygge', 'hu-gueu', 'être bien, ensemble'), N('farvel', 'far-vèl', 'au revoir')]),
    'mg': ('le malgache', [664, 647], 'faon', [N('salama', 'sa-la-ma', 'bonjour'), N('misaotra', 'mi-sso-tcha', 'merci'), N('namana', 'na-ma-na', 'ami'), N('rano', 'ra-nou', 'eau'), N('matsiro', 'ma-tsi-rou', 'délicieux'), N('veloma', 'vé-lou-ma', 'au revoir')]),
    'uk': ('l’ukrainien', [641, 647], 'faon', [N('привіт', 'pry-vit', 'salut'), N('дякую', 'dia-kou-you', 'merci'), N('друг', 'drouh', 'ami'), N('вода', 'vo-da', 'eau'), N('смачно', 'smatch-no', 'c’est bon'), N('бувай', 'bou-vaï', 'au revoir')]),
    'ro': ('le roumain', [647, 653], 'faon', [N('bună', 'bou-neu', 'salut'), N('mulțumesc', 'moul-tsou-mèsk', 'merci'), N('prieten', 'pri-é-tenn', 'ami'), N('apă', 'a-peu', 'eau'), N('delicios', 'dé-li-tchoss', 'délicieux'), N('la revedere', 'la ré-vé-dé-ré', 'au revoir')]),
    'am': ('l’amharique', [641, 664], 'faon', [N('ሰላም', 'sé-lam', 'bonjour, paix'), N('አመሰግናለሁ', 'a-mé-sé-gué-na-lé-hou', 'merci'), N('ጓደኛ', 'goua-dé-gna', 'ami'), N('ውሃ', 'wou-ha', 'eau'), N('ጣፋጭ', 'ta-fatch', 'délicieux')]),
    'bm': ('le bambara', [664, 647], 'faon', [N('i ni ce', 'i ni tché', 'bonjour, merci'), N('teri', 'té-ri', 'ami'), N('ji', 'dji', 'eau'), N('a ka di', 'a ka di', 'c’est bon'), N('k’an ben', 'kan bèn', 'à bientôt')]),
}
JEUX_PAYS = dict(l.split(' = ', 1) for l in '''gb = Les conkers. Un marron percé, une ficelle : on tape celui de l’autre, chacun son tour.
ma = Les osselets. On lance un petit caillou en l’air, et on ramasse les autres avant qu’il retombe.
it = Le mora. On montre des doigts en criant un nombre. Celui qui devine le total gagne un point.
de = Topfschlagen. Les yeux bandés, à quatre pattes, on cherche une casserole en tapant avec une cuillère.
br = La peteca. Un volant à plumes, que l’on frappe avec la paume. Il ne doit jamais toucher le sol.
es = La rayuela. C’est la marelle : un caillou, des cases, et on saute à cloche-pied.
cn = Le jianzi. Un volant à plumes que l’on garde en l’air avec les pieds, jamais avec les mains.
in = Le kho-kho. Une file d’enfants assis, un coureur, un attrapeur : ça tourne à toute vitesse.
jp = Le kendama. Une boule percée, un bâton : il faut la faire atterrir sur la pointe.
ke = Le bao. Un plateau plein de trous et des graines : on sème, on compte, on ramasse.
ie = Le hurling. Une crosse en bois, une petite balle, et beaucoup de souffle.
pt = Le jeu de la malha. On lance un disque de métal pour renverser une quille.
tn = La kharbga. Un quadrillage dans le sable et des cailloux : on capture ceux de l’autre.
us = Le baseball. Une balle, une batte, quatre bases, et on court en criant.
mx = La lotería. Comme un loto, mais avec des images : le coq, la lune, l’échelle.
gr = Le tavli. Deux dés, des pions, et un grand-père qui gagne toujours.
tr = Les cinq pierres. Beş taş : on lance, on ramasse, on rattrape.
nl = Le sjoelen. On fait glisser des palets en bois dans de petites portes.
sn = La lutte dans le sable. On gagne quand l’autre touche le sol, puis on se relève ensemble.
at = La luge. Une colline, de la neige, et on remonte aussitôt.
eg = Le seega. Des pions sur un quadrillage tracé dans le sable.
ar = Le fútbol. Deux pulls par terre, et voilà un but.
kr = Le yutnori. On lance quatre bâtons à la place des dés, et les pions courent.
pl = Le jeu du capuchon. On lance des bouchons d’une pichenette, comme dans une course.
ao = Le jeu de semailles. Des trous, des graines, et il faut calculer trois coups d’avance.
se = Le kubb. On renverse des morceaux de bois en lançant des bâtons. Le roi en dernier !
vn = Le ô ăn quan. Dix cases, des cailloux, et on fait le tour du plateau.
cu = Les dominos. On tape la pièce sur la table, fort, en riant.
au = Le cricket. Un lanceur, une batte, et trois piquets à défendre.
dz = La marelle. On la dessine à la craie, du soleil jusqu’à la mer.
th = Le takraw. Une balle en rotin, un filet, et on joue avec les pieds et la tête.
dk = Attraper le petit drapeau. Deux équipes, un drapeau au milieu, et on file.
mg = Le fanorona. Un plateau, des pions noirs et blancs : on avance pour capturer.
pe = Le sapo. On lance des jetons dans la bouche d’une grenouille en métal.
ua = Les œufs à la coque. On tape son œuf dur contre celui de l’autre : le plus solide gagne.
ca = Le hockey. Des patins, une crosse, et une rondelle qui file.
lb = Le jeu de l’élastique. On saute, on croise, on monte l’élastique d’un cran.
nz = Le poi. Une balle au bout d’une corde, que l’on fait tourner en chantant.
mz = Le ntxuva. Des trous, des cailloux, et toute la rue donne son avis.
ro = L’oină. Une balle, une batte, et de grandes courses.
co = Le tejo des enfants. On lance un palet dans une cible en terre.
et = Le genna. Une sorte de hockey joué avec un bâton, au moment du Noël éthiopien.
tz = Le bao. Quatre rangées de trous, des graines, et beaucoup de réflexion.
ml = Le wari. On sème les graines une par une dans les trous. On ne laisse jamais l’autre sans graine.
ch = Le lancer de drapeau. On l’envoie haut, et on le rattrape avant qu’il touche le sol.
jm = Le dandy shandy. Deux lanceurs, une balle molle, et au milieu, on esquive en dansant.'''.splitlines())
# ce que Riko apprend à ses amis : un mot, une coutume, une recette de France
MOTS_FR = [('Bonjour', 'Le matin et l’après-midi'), ('Merci', 'Quand on te donne quelque chose'), ('S’il te plaît', 'Le mot magique'), ('Mon ami', 'Celui avec qui on partage'), ('C’est bon !', 'La bouche encore pleine de sourire'), ('Bon appétit', 'Avant de manger'), ('Au revoir', 'Quand on se quitte'), ('À bientôt', 'Quand on veut se revoir')]
COUTUMES_FR = [('La galette des rois', 'En janvier, on cache une fève dans la galette. Celui qui la trouve porte la couronne.'), ('La Chandeleur', 'Le 2 février, on fait sauter des crêpes. Attention au plafond !'), ('Le poisson d’avril', 'Le 1er avril, on colle un poisson en papier dans le dos de ses amis.'),
               ('Le muguet', 'Le 1er mai, on offre un brin de muguet pour porter bonheur.'), ('La Fête de la musique', 'Le 21 juin, on joue et on chante dans toutes les rues.'), ('Le 14 juillet', 'On danse sur les places, et le ciel se remplit de lumières.'),
               ('La baguette', 'On va la chercher au coin de la rue. Le petit bout croustillant s’appelle le quignon.'), ('La pétanque', 'On lance une boule tout près du cochonnet. Puis on discute longtemps.'), ('Le marché', 'On goûte une fraise, on dit bonjour, on repart avec trop de choses.'), ('Le Tour de France', 'L’été, des cyclistes traversent le pays, et on les applaudit au bord de la route.')]
RECETTES_FR = ['monde-france-16', 'patata-02', 'monde-france-12', 'framboise-01', 'rico-haricot-01', 'monde-france-26', 'vanessa-vanille-03', 'monde-france-23', 'theme-vegetarien-53', 'monde-france-24']
PRE = 'gb ma it de br es cn in jp ke ie pt tn us mx gr tr nl sn at eg ar kr pl ao se vn cu au dz th dk mg pe ua ca lb nz mz ro co et tz ml ch jm'.split()
EN_PAYS = dict(zip(PRE, 'au Royaume-Uni|au Maroc|en Italie|en Allemagne|au Brésil|en Espagne|en Chine|en Inde|au Japon|au Kenya|en Irlande|au Portugal|en Tunisie|aux États-Unis|au Mexique|en Grèce|en Turquie|aux Pays-Bas|au Sénégal|en Autriche|en Égypte|en Argentine|en Corée du Sud|en Pologne|en Angola|en Suède|au Viêt Nam|à Cuba|en Australie|en Algérie|en Thaïlande|au Danemark|à Madagascar|au Pérou|en Ukraine|au Canada|au Liban|en Nouvelle-Zélande|au Mozambique|en Roumanie|en Colombie|en Éthiopie|en Tanzanie|au Mali|en Suisse|en Jamaïque'.split('|')))
AMIS = [l.split(' | ') for l in (TEXTES / 'amis.txt').read_text().splitlines() if l and l[0] != '#']
PROFS = {'myrtille': 'Myrtillou', 'tomate': 'Tomatina', 'faon': 'Flore'}


def clips(ms):
    r = []
    for m in ms:
        p = g.voix(m[3]) if m[3] else None
        if not p:
            return ()
        r.append(p)
    return r


def table_mots(ms):
    return '<div class="mots">' + ''.join(f'<div class="mot"><b lang="x" class="ajuste">{e_(m)}</b><span>{e_(d)}</span><i>{e_(esp(s))}</i></div>' for m, d, s, _ in ms) + '</div>'


def bulles(b):
    return '<div class="dial">' + ''.join(f'<div class="bl {"dr" if k % 2 else ""}"><b>{e_(q)}</b><p>{e_(esp(t))}</p>{f"<i>{e_(esp(f))}</i>" if f else ""}</div>' for k, (q, t, f) in enumerate(b)) + '</div>'


def amis(l):
    i = l['src']
    c, ville, nom, vis, lg, titre, acc, cout, merv, rec, chute = AMIS[i]
    langue, lecons, prof, M = LANGUES[lg]
    a, rnd = RANG[l['age']], random.Random(l['id'])
    np = PROFS[prof]
    # deux voyages dans la même langue n'apprennent pas les mêmes mots en plus
    deja = sum(x[4] == lg for x in AMIS[:i])
    extra = M[6:] and (M[6:] * 3)[deja % 4:deja % 4 + 2] or M[5:6] or M[-1:]
    bonjour, merci = M[0], M[1] if lg != 'bm' else M[0]
    ami = M[2] if lg != 'bm' else M[1]
    eau, bon = (M[3], M[4]) if lg != 'bm' else (M[2], M[3])
    adieu = M[5] if len(M) > 5 else M[0] if lg == 'am' else M[4]
    mots = list(dict.fromkeys([bonjour, merci, ami, eau, bon, adieu]))
    vue = lambda t: next((p for p in (APPLI / f'assets/monde/{t}-{c}.webp',) if p.exists()), None)
    cap, pay = vue('capitale'), vue('pays') or vue('capitale')
    k_ = perso(vis, '!', 0) or perso('kenji', '!', 0)
    k2 = perso(vis, 'x' * 95, 1) or k_
    R = next(x for x in g.lire(APPLI / 'assets/data/recettes.json') if x['id'] == rec)
    F = next(x for x in g.lire(APPLI / 'assets/data/recettes.json') if x['id'] == RECETTES_FR[i % 10])
    r = [couverture(l, [k_, perso('riko', '!', 1)], cap if ville == g.MONDE[c]['capitale'] or c in 'us mx'.split() else pay)]
    de = 'd’' if nom[0] in 'AEIOUYÉ' and nom[:2] not in ('Ya', 'Yu') else 'de '
    # 1. à l'école, avec le professeur
    t = f'Demain, Riko part {EN_PAYS[c]} ! « À l’école, tu as appris {langue}, dit {np}. Maintenant, tu vas parler pour de vrai. On répète ? »' if lg in ('en', 'es', 'it', 'pt', 'de', 'ar', 'zh', 'hi') else f'Demain, Riko part {EN_PAYS[c]} ! « Je connais {langue}, dit {np}. Trois mots suffisent pour se faire un ami. On répète ? »'
    r.append(P('grand' if a < 2 else 'recit', illustration(decor('decor-ecole-foret.jpg'), [perso(prof, 'x' * 95), perso('riko', '!', 1)]) + f'<div class="txt ajuste"><p>{e_(esp(t))}</p></div>', (), t))
    d3 = [bonjour, merci, ami] if lg != 'bm' else [M[0], M[1], M[3]]
    r.append(P('', f'<div class="f"><h2>La leçon {"de " + np}</h2><p class="cons">Regarde le mot, lis comment on le dit, puis répète trois fois.</p>{table_mots(d3)}<div class="duo2">{img(perso(prof, "x" * 95))}<div class="dit">Un mot oublié ? Touche le bouton Aide : je te le redis !</div></div></div>', clips(d3), 'La leçon. ' + ' '.join(f'{m}, on dit {d} : {s}.' for m, d, s, _ in d3)))
    # 2. l'arrivée
    b = [(nom, bonjour[0], bonjour[2]), ('Riko', f'{bonjour[0]} Riko !' if lg not in ('zh', 'ja', 'ko', 'th') else bonjour[0], 'Moi, c’est Riko !')]
    r.append(P('', f'<div class="ill arr">{img(cap, "fond")}<div class="act">{img(k_)}{img(perso("riko", "!", 0))}</div></div>{bulles(b)}<div class="txt ajuste bas"><p>{e_(esp(f"{ville}. {acc}"))}</p></div>', clips([bonjour]), f'{ville}. {acc} {nom} : {bonjour[0]} Riko : {bonjour[0]}'))
    # 3. la ville
    r.append(P('recit', f'<div class="ill">{img(pay, "fond")}</div><div class="txt ajuste"><div class="t">{e_(nom)} me montre tout</div><p>{e_(esp(merv))}</p></div>', (), merv))
    q = extra[0]
    if a >= 1:
        r.append(P('', f'<div class="ill arr">{img(decor("decor-ville.jpg") if i % 2 else pay, "fond")}<div class="act">{img(k2)}{img(perso("riko", "?", 0))}</div></div>' + bulles([('Riko', q[0], q[2]), (nom, bon[0] if i % 2 else merci[0], bon[2] if i % 2 else merci[2])]) + '<div class="txt ajuste bas"><p>Dans la rue, Riko essaie une phrase tout seul. On lui répond. Ça marche !</p></div>', clips([q]), f'Dans la rue, Riko essaie une phrase tout seul : {q[0]} ({q[2]}). On lui répond. Ça marche !'))
    # 4. le restaurant
    r.append(P('', f'<div class="ill arr">{img(APPLI / f"assets/cantine/r/{rec}.webp", "fond")}<div class="act">{img(k2)}{img(perso("riko", "!", 1))}</div></div>' + bulles([('Riko', eau[0], eau[2]), (nom, bon[0], bon[2])]) + f'<div class="txt ajuste bas"><p><b>Au restaurant.</b> {nom} fait goûter à Riko : {e_(esp(re.sub(r" [(].*", "", R["nom"]).lower() if R["nom"][:2] != "Fu" else R["nom"]))}. Riko demande de l’eau, sans se tromper.</p></div>', clips([eau, bon]), f'Au restaurant, Riko demande : {eau[0]} ({eau[2]}). {nom} répond : {bon[0]} ({bon[2]}).'))
    r += g.recette_pages(R, a)[:4 if a > 1 else 2]
    # 5. les loisirs et la coutume
    jt, jr = JEUX_PAYS[c].split('. ', 1)
    r.append(P('recit', illustration(decor('decor-scene-fete.jpg' if i % 2 else 'decor-foret-printemps.jpg'), [k_, perso('riko', '!', 0)]) + f'<div class="txt ajuste"><div class="t">On joue ! {e_(jt)}</div><p>{e_(esp(jr))}</p></div>', (), f'On joue ! {JEUX_PAYS[c]}'))
    r.append(P('recit', f'<div class="ill">{img(cap, "fond")}</div><div class="txt ajuste"><div class="t">Chez {e_(nom)}, on fait comme ça</div><p>{e_(esp(cout))}</p></div>', (), cout))
    # 6. au tour de Riko
    fr = rnd.sample(MOTS_FR[2:], 2 if a < 2 else 4)
    fr = [MOTS_FR[0], MOTS_FR[1], *fr][:4 if a < 3 else 6]
    r.append(P('', f'<div class="f"><h2>Au tour {de}{e_(nom)} !</h2><p class="cons">« Maintenant, dit Riko, je t’apprends le français. »</p><div class="mots">' + ''.join(f'<div class="mot fr"><b>{x}</b><i>{y}</i></div>' for x, y in fr) + f'</div><div class="duo2">{img(perso("riko", "x" * 95))}<div class="dit">Joue au professeur : apprends ces mots à quelqu’un !</div></div></div>', (), 'Riko apprend le français à son ami. ' + ' '.join(f'{x} : {y}.' for x, y in fr)))
    ct, cr = COUTUMES_FR[(i * 3 + i // 10) % 10]
    r.append(P('recit', illustration(decor('decor-marche.jpg'), [perso('riko', '!', 1), k2]) + f'<div class="txt ajuste"><div class="t">En France : {e_(ct[0].lower() + ct[1:])}</div><p>{e_(esp(cr))}</p></div>', (), f'En France : {ct}. {cr}'))
    r += g.recette_pages(F, a)[:3 if a > 1 else 1]
    # 7. on vérifie, on s'aide
    n = 4 if a < 3 else 5
    ch = mots[:n]
    mel = ch[:]
    while mel == ch:
        rnd.shuffle(mel)
    r.append(P('', '<div class="f"><h2>Relie les mots</h2><p class="cons">Chaque mot a perdu sa traduction. Aide-les !</p><div class="relie"><div>' + ''.join(f'<p>{e_(m[0])}</p>' for m in ch) + '</div><div>' + ''.join(f'<p>{e_(esp(m[2]))}</p>' for m in mel) + '</div></div></div>', (), 'Relie chaque mot à sa traduction. ' + ', '.join(m[0] for m in ch)))
    tous = list(dict.fromkeys(mots + extra))
    r.append(P('', f'<div class="f"><h2>L’aide {de if np[0] not in "AE" else "d’"}{np}</h2>'.replace(f'{de}{np}', f'de {np}') + f'<p class="cons">Tous les mots du voyage. Reviens ici quand tu veux.</p>{table_mots(tous[:7]).replace('mots','mots serres',1)}</div>', clips(tous[:7]), 'Tous les mots du voyage. ' + ' '.join(f'{m} : {s}.' for m, d, s, _ in tous)))
    r.append(P('', f'<div class="ill arr">{img(pay, "fond")}<div class="act">{img(k_)}{img(perso("riko", "!", 1))}</div></div>' + bulles([('Riko', adieu[0], adieu[2]), (nom, 'Au revoir, mon ami !', 'en français !')]) + f'<div class="txt ajuste bas"><p>{e_(esp(chute))}</p></div>', clips([adieu]), f'Riko : {adieu[0]} ({adieu[2]}). {nom} : Au revoir, mon ami ! {chute}'))
    # le bouton Aide de l'application : tous les mots du voyage, dits par le professeur
    r[0]['aide'] = {'prof': prof, 'nom': np, 'mots': [[m, d, s, *( [x] if x else [])] for m, d, s, x in tous]}
    return r + [fin(l, f'Et toi, quel mot vas-tu apprendre à un ami ?', [('Monde', g.MONDE[c]['nom'] + ', sur la carte du monde'), ('Cantine', 'Les recettes du monde')])]


def livres_poesie():
    return [dict(genre='poesie', src=c['cle'], titre=c['titre'], resume=c['accroche'], persos=[] if c['auteur'] != 'Riko' else ['Riko'], lecons=[111], auteur=c['auteur']) for c, _ in POEMES]


def livres_amis():
    return [dict(genre='amis', src=i, titre=x[5], resume=x[6], persos=['Riko', x[2], PROFS[LANGUES[x[4]][2]]], lecons=LANGUES[x[4]][1][:3], pays=x[0], langue=x[4]) for i, x in enumerate(AMIS)]
