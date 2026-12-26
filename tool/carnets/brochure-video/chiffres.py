"""Les chiffres officiels de l'application dans la vidéo de présentation et la brochure (26 décembre 2026).
    python3 chiffres.py <dossier S> <travail> pages     -> <travail>/{p-NNN,ecran-accueil,ecran-lecon,eleves-*}.html, à photographier avec chiffres_pages.cjs
    python3 chiffres.py <dossier S> <travail> films     -> <travail>/S/livre/brochure/tmp/{vertical,paysage}.html (preparer.py), et la liste des images à filmer
    python3 chiffres.py <dossier S> <travail> assembler <vidéos d'avant> <sortie>   -> presentation.mp4 et brochure.mp4 aux bons chiffres, à donner à fil_monter.py
Quand un chiffre change : modifier NB, refaire la voix chiffres.mp3 et ses temps (MOTS)."""
import json, os, subprocess, sys
NB = dict(lecons=765, videos=760, matieres=27, jeux=220, elements=6, livres='1 500', fabriquer=205, magiques=27, classes=dict(CP=126, CE1=124, CE2=130, CM1=125, CM2=113, **{'6e': 147}))
IPS = 24; ICI = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(ICI + '/../../..') + '/'
DEC_INTRO, DEC_KITS = 143, 38                       # images ajoutées : l'intro et les jeux à fabriquer sont plus longs qu'avant
decale = lambda i: DEC_INTRO + (DEC_KITS if i > 84 * IPS else 0) if i > 15 * IPS else 0      # de combien l'image i de l'ancienne vidéo est décalée

# chaque mot de la voix neuve : (mot, début) dans chiffres.mp3 ; les quatre bouts et leur place dans l'ancienne vidéo (coupe de, coupe à, début de la voix)
VOIX = {2: [('Ici,', 0), ('on', .6), ('apprend,', .72), ('on', 1.36), ('joue', 1.52), ('et', 1.92), ('on', 2.04), ('collectionne.', 2.16), ('765', 3.15), ('leçons,', 4.1), ('27', 4.72), ('matières,', 5.2), ('220', 5.9), ('jeux,', 6.5), ('et', 7.04), ('la', 7.16), ('grande', 7.3), ('aventure', 7.64), ('des', 8.16), ('6', 8.4), ('éléments', 8.68), ('!', 9.28), ('Et', 9.17), ('plus', 9.33), ('de', 9.57), ('1 500', 9.81), ('livres,', 10.37), ('à', 10.93), ('lire', 11.01), ('ou', 11.49), ('à', 11.61), ('télécharger\xa0!', 11.69), ('Le', 12.74), ('tout', 12.85), ('sans', 13.21), ('publicité,', 13.49), ('et', 14.21), ('sans', 14.41), ('compte', 14.57), ('à', 14.77), ('créer.', 14.93)],
        5: [('760', 15.92), ('leçons', 16.78), ('sont', 17.1), ('en', 17.3), ('vidéo.', 17.42)],
        10: [('Envie', 18.1), ('de', 18.34), ('lâcher', 18.42), ("l'écran", 18.65), ('?', 19.34), ('205', 19.32), ('jeux', 19.94), ('à', 20.14), ('fabriquer', 20.22), ('à', 20.66), ('la', 20.74), ('maison,', 20.86), ('et', 21.38), ('parmi', 21.5), ('eux,', 21.82), ('son', 22.18), ('avatar', 22.42), ('en', 22.74), ('3D', 22.86), ('!', 23.52)],
        16: [('Une', 23.64), ('carte', 23.82), ('magique', 24.12), ('apparaît.', 24.46), ('Il', 25.22), ('y', 25.34), ('en', 25.39), ('a', 25.5), ('27.', 25.66)]}
# scène : (début, fin dans chiffres.mp3), (coupe de, coupe à dans l'ancienne bande-son), début de la voix neuve
SONS = {2: ((0, 15.6), (5.05, 15.06), 5.35), 5: ((15.84, 18.02), (36.40, 38.97), 36.64), 10: ((18.02, 23.4), (82.05, 86.15), 82.34), 16: ((23.52, 26.37), (202.62, 205.98), 202.99)}

def lire_script(S): s = json.load(open(S + '/livre/brochure/script.json')); return s if isinstance(s, list) else s['scenes']
def script(S):
    s = lire_script(S); w = lambda l, d: [[m, round(t + d, 3), round(t + d + .1, 3)] for m, t in l]
    s[1].update(mots=w(VOIX[2], 0), duree=round(s[1]['duree'] + DEC_INTRO / IPS, 6))
    v5 = sum(x['duree'] + .35 for x in lire_script(S)[:4]) + .12; reste = [m[0] for m in s[4]['mots'][5:]]; s[4]['mots'] = w(VOIX[5], SONS[5][2] - SONS[5][0][0] - v5) + w(list(zip(reste, [39.05, 39.32, 39.8, 40.34, 41.04, 41.86, 41.96, 42.15, 42.62, 42.72, 43.24, 43.68, 43.8, 43.94, 44.12])), -v5)
    k = next(i for i, m in enumerate(s[9]['mots']) if m[0] == 'maison.') + 1; s[9].update(mots=w(VOIX[10], -18.07) + w([(m[0], m[1]) for m in s[9]['mots'][k:]], DEC_KITS / IPS), duree=round(s[9]['duree'] + DEC_KITS / IPS, 6))
    m = s[15]['mots']; a = next(i for i, x in enumerate(m) if x[0] == 'Une'); b = next(i for i, x in enumerate(m) if x[0] == '26.') + 1; s[15]['mots'] = m[:a] + w(VOIX[16], -21.587) + m[b:]
    return s

def pages(S, C):
    sys.argv[1:] = [C]; from eleves import A, tt, pol
    FIG = 'file://' + S + '/livre/brochure/tmp/fig/'; PG = 'file://' + S + '/fil/B/pages/'; CT = 'file://' + C + '/S/livre/cartes/'
    css = pol + f"@font-face{{font-family:Nunito;font-weight:600;src:url('{A}fonts/Nunito-600.ttf')}}" + """*{box-sizing:border-box}body{margin:0}#s,.fd{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden}.a{position:absolute}
.tt{position:absolute;font:800 100px/1.05 Baloo2;white-space:pre;filter:drop-shadow(0 8px 7px #0006)}.tt b,.tt i{display:block;font:inherit}.tt b{position:absolute;inset:0;-webkit-text-stroke:.24em #101A3C;stroke-linejoin:round;color:#101A3C}.tt i{position:relative;background:linear-gradient(#FFE48A 18%,#FFC83D 48%,#F09A1C 86%);background-clip:text;-webkit-background-clip:text;color:transparent}
.n{position:absolute;font:800 124px/1 Baloo2;-webkit-text-stroke:14px #fff;paint-order:stroke fill;filter:drop-shadow(0 6px 5px #0003);white-space:nowrap}.l{position:absolute;font:700 32px/1.15 Nunito;color:#101A3C;white-space:nowrap}.pu{position:absolute;border-radius:50px;border:5px solid #FFC83D;color:#fff;font:800 40px/1 Baloo2;text-align:center;padding-top:22px;box-shadow:0 10px 20px #0004}
.ca{position:absolute;overflow:hidden;box-shadow:0 0 14px #FFC83D99}.ca img{display:block;width:100%}"""
    cache = lambda f, x, y, X, Y: f'<div class="a" style="left:{x}px;top:{y}px;width:{X-x}px;height:{Y-y}px;overflow:hidden"><img class="a" src="{f}" style="left:{-x}px;top:{-y}px;width:1920px;height:1080px"></div>'
    def ec(nom, corps, l=1920, h=1080): open(f'{C}/{nom}.html', 'w').write(f'<!doctype html><html lang=fr><meta charset=utf-8><style>{css}</style><div id=s data-l={l} data-h={h} style="width:{l}px;height:{h}px">{corps}</div></html>')
    P = lambda n: f'<img class="fd" src="{PG}p-{n:03d}.jpg">'; F = lambda n, *z: cache(f'{FIG}f{n:02d}.jpg', *z); c = NB['classes']
    # l'écran d'accueil et l'écran de leçon
    ec('ecran-accueil', f'<img class="a" src="file://{C}/play/08-accueil-base.png" style="left:0;top:0"><div class="a" style="left:80px;top:1600px;width:920px;height:148px;background:#fff;border-radius:44px"></div><div class="a" style="left:80px;top:1622px;width:920px;text-align:center;font:800 42px/52px Baloo2;color:#1B2A52">Coucou ! Ici, {NB["lecons"]} leçons et {NB["jeux"]} jeux<br>t\'attendent.</div>', 1080, 2160)
    ec('ecran-lecon', f'<img class="a" src="{PG}p-004.jpg" style="left:-1283px;top:-62px;width:1920px;height:1080px;transform-origin:1515px 521px;transform:rotate(-3.7deg)">', 464, 918)
    # 2 — en bref
    q = [(NB['matieres'], 'matières', 112, '#1F6B4A'), (NB['jeux'], 'jeux', 372, '#6B45C6'), (NB['elements'], "éléments,<br>une grande aventure", 700, '#2456B8')]
    ec('p-001', f'<img class="fd" src="{FIG}f02.jpg">' + tt(110, 78, 88, 'On apprend, on joue,\non collectionne.') + tt(110, 292, 270, NB['lecons']) + f'<div class="l" style="left:700px;top:430px;font:800 48px/1.12 Baloo2">leçons,<br>du CP à la 6e</div>' + ''.join(f'<div class="n" style="left:{x}px;top:618px;color:{k}">{n}</div><div class="l" style="left:{x + 6}px;top:742px">{t}</div>' for n, t, x, k in q)
       + f'<div class="pu" style="left:110px;top:842px;width:960px;height:82px;background:#E0315B">Plus de {NB["livres"]} livres à lire ou à télécharger</div><div class="pu" style="left:110px;top:944px;width:960px;height:82px;background:#101A3C">Sans publicité. Sans compte à créer.</div>'
       + f'<div class="a" style="left:1360px;top:88px;width:440px;height:880px;border:12px solid #FFC83D;border-radius:52px;overflow:hidden;transform:rotate(5deg);box-shadow:0 26px 50px #0007"><img src="file://{C}/play/08-accueil.png" style="display:block;width:100%;height:100%;object-fit:cover"></div>')
    # 3 — l'escalier des classes : le nombre de leçons, sur la couleur de chaque marche
    ec('p-002', P(2) + ''.join(cache_marche(PG + 'p-002.jpg', 330 + i * 250, 960 - (210 + i * 92)) + f'<div class="a" style="left:{330 + i * 250}px;top:{960 - (210 + i * 92) + 114}px;width:238px;text-align:center;color:#fff;font:600 32px/42px Nunito">{n} leçons</div>' for i, n in enumerate(c.values())))
    ec('p-004', P(4) + F(5, 80, 90, 640, 400) + tt(110, 112, 290, NB['videos']))
    ec('p-008', P(8) + F(9, 70, 40, 960, 201) + tt(100, 62, 100, f'{NB["jeux"]} jeux, dont 204 en 3D.'))
    ec('p-009', P(9) + F(10, 60, 60, 832, 345) + tt(110, 75, 270, NB['fabriquer'])
       + f'<div class="a" style="left:1240px;top:680px;width:300px;height:300px;border-radius:50%;border:10px solid #FFC83D;background:radial-gradient(circle at 50% 38%,#fff,#fff0 66%),#6B45C6;overflow:hidden;box-shadow:0 18px 34px #0009"><img src="{A}eleves/lina.webp" style="position:absolute;left:22px;top:6px;width:236px"></div><div class="pu" style="left:1165px;top:950px;width:450px;height:80px;background:#6B45C6">Son avatar en 3D</div>')
    # 19 — les cartes magiques
    M = 'ia maths francais histoire geographie biologie chimie terre anglais art musique cultures evar techno sport logique emc apprendre securite argent espagnol citoyennete contes monde cuisine temps langues'.split(); assert len(M) == NB['magiques'] == len(set(M))
    o = ''
    for x0, l, rangs in ((30, M[:13], (3, 3, 3, 4)), (1262, M[13:], (3, 3, 4, 4))):
        k = 0
        for r, nb in enumerate(rangs):
            for j in range(nb): o += f'<div class="ca" style="left:{x0 + (628 - nb * 132 - (nb - 1) * 26) / 2 + j * 158:.0f}px;top:{56 + r * 195}px;width:132px;height:184px;border-radius:9px"><img src="{CT}magie-{l[k]}-r.jpg"></div>'; k += 1
    ec('p-018', f'<img class="fd" src="{FIG}f16.jpg">{o}<div class="ca" style="left:702px;top:72px;width:516px;height:720px;border-radius:34px;box-shadow:0 0 40px #FFC83D88"><img src="{CT}supreme-r.jpg"></div>' + tt(256, 852, 84, f'{NB["magiques"]} cartes magiques, 1 carte suprême.') + '<div class="a" style="left:160px;top:962px;width:1600px;text-align:center;color:#fff;font:700 36px/1.3 Nunito">Une matière complète donne sa carte magique. Toutes les matières : Riko se transforme.</div>')
    # les trois photos des élèves (page 2 de la vidéo), déjà dessinées par eleves.py
    import re
    t = open(S + '/fil/B/p2.html').read(); t = re.sub(r'<script>const T0.*?</script>', '', t, flags=re.S); t = re.sub(r'<img [^>]*src="[^"]*/(vide2|p-001)\.jpg"[^>]*>', '', t)
    for k, n in enumerate(('lecture', 'sport', 'cartes')): open(f'{C}/eleves-{n}.html', 'w').write(t.replace('</html>', f'<style>.a,.ph,.fd:not(#h{k} *),#cv{{display:none}}#h{k}{{display:block!important;left:0!important;top:0!important;border:0;border-radius:0;box-shadow:none;transform:none!important}}</style><script>document.getElementById("s").dataset.l=580;document.getElementById("s").dataset.h=435</script></html>'))
def cache_marche(f, x, y):    # recopie la bande de couleur juste au-dessous du texte
    return ''.join(f'<div class="a" style="left:{x + 8}px;top:{y + 116 + k * 12}px;width:222px;height:12px;overflow:hidden"><img class="a" src="{f}" style="left:{-x - 8}px;top:{-(y + 158)}px;width:1920px;height:1080px"></div>' for k in range(4))

def ombre(S, C):
    """Un dossier de travail qui ressemble à S, avec les cartes, les pages et le script neufs."""
    def lie(a, b): os.makedirs(os.path.dirname(b), exist_ok=True); os.path.lexists(b) or os.symlink(a, b)
    o = C + '/S/'
    for d in ('com', 'captures-cartes', 'livre/couvertures', 'livre/profs', 'livre/diplomes', 'livre/brochure/ecrans', 'livre/brochure/tmp/couv', 'livre/brochure/tmp/amour.png', 'enfants/assets', 'enfants/tool'): lie(f'{S}/{d}', o + d)
    lie(C + '/play', o + 'enfants/play/captures')
    for f in os.listdir(S + '/livre/cartes'): lie(f'{C}/cartes/{f}' if os.path.exists(f'{C}/cartes/{f}') else f'{S}/livre/cartes/{f}', o + 'livre/cartes/' + f)
    for f in os.listdir(C + '/cartes'): lie(f'{C}/cartes/{f}', o + 'livre/cartes/' + f)
    for f in os.listdir(S + '/livre/eleves'): lie(f'{C}/{f}' if os.path.exists(f'{C}/{f}') else f'{S}/livre/eleves/{f}', o + 'livre/eleves/' + f)
    neuf = {'p02': 1, 'p03': 2, 'p05': 4, 'p09': 8, 'p10': 9, 'p16': 17}
    for f in os.listdir(S + '/livre/brochure/tmp/fig'): n = neuf.get(f[:-4]); lie(f'{C}/p-{n:03d}.jpg' if n else f'{S}/livre/brochure/tmp/fig/{f}', o + 'livre/brochure/tmp/fig/' + f)
    json.dump(script(S), open(o + 'livre/brochure/script.json', 'w'), ensure_ascii=False)

# les images à refaire : (de, à) dans l'ancienne vidéo, et l'écart avec le film neuf (qui n'a pas les scènes ajoutées depuis)
def morceaux(S, nom):
    d = [0]; [d.append(d[-1] + x['duree'] + .35) for x in lire_script(S)]; im = lambda t: round(t * IPS); s16 = d[15] + 1252 / IPS
    v = nom == 'presentation'
    z = [(5.2, 15.85), (36.4, 45.25), (82.2, 90.8), (s16 - .05, s16 + 10.75)] if v else [(4.75, 24.5), (36.0, 45.1), (73.3, 90.65), (s16 - .4, s16 + 9.8)]
    return [(im(a), im(b)) for a, b in z]
# 1252 : les scènes ajoutées entre-temps, mesurées sur les images
def film(S, nom, i): e = 1252 if i > 170 * IPS else 0; return i - e + decale(i - e)      # l'image du film neuf qui correspond à l'image i de l'ancienne vidéo

def assembler(S, C, P, O):
    import numpy as np
    H = 44100; E = lambda t: int(round(t * H)); lire = lambda *a: np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *map(str, a), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).copy()
    avant = lire('-i', P + '/brochure.mp4'); voix = lire('-i', ICI + '/chiffres.mp3'); actif = lambda x: (lambda r: np.median(r[r > .02]))(np.sqrt((x[:len(x) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1)))
    voix *= actif(avant[E(60):E(120)]) / actif(voix); lit = lire('-stream_loop', '-1', '-i', R + 'assets/musique/aventure.mp3', '-t', 60, '-af', 'aformat=channel_layouts=mono,aresample=44100,loudnorm=I=-31:TP=-3,aresample=44100')
    f = E(.04); r = np.linspace(0, 1, 2 * f, dtype=np.float32); bouts = []; ou = 0; q = E(20)
    for k in (2, 5, 10, 16):
        (a, b), (de, au), t = SONS[k]; n = E(au) - E(de) + E({2: DEC_INTRO, 10: DEC_KITS}.get(k, 0) / IPS); m = lit[q:q + n + 2 * f].copy(); q = (q + n) % E(40); v = voix[E(a):E(b)].copy(); g = np.linspace(0, 1, E(.02), dtype=np.float32); v[:len(g)] *= g; v[-len(g):] *= g[::-1]; j = E(t) - E(de) + f; assert j + len(v) <= len(m), k; m[j:j + len(v)] += v
        bouts += [(avant, ou, E(de)), (m, None, n)]; ou = E(au)
    bouts.append((avant, ou, len(avant))); L = sum(b - a if a is not None else b for _, a, b in bouts); s = np.zeros(L + 2 * f, np.float32); p = 0
    for x, a, b in bouts:
        if a is not None: n = b - a; x = np.pad(x, (f, f))[a:b + 2 * f].copy()
        else: n = b; x = x.copy()
        if p: x[:2 * f] *= r
        if p + n < L: x[-2 * f:] *= r[::-1]
        s[p:p + len(x)] += x; p += n
    np.clip(s[f:-f], -.92, .92).tofile(C + '/son.raw'); os.makedirs(O, exist_ok=True)
    open(O + '/chiffres.txt', 'w').write('vidéos refaites par chiffres.py\n')
    for nom, l, h, neuf in (('presentation', 720, 1280, 'vertical'), ('brochure', 1280, 720, 'paysage')):
        tot = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{P}/{nom}.mp4'], capture_output=True, text=True, check=True).stdout.strip().strip(',')); e = []; g = []; ou = 0; z = morceaux(S, nom); pr = f'scale={l}:{h}:flags=lanczos,setsar=1,fps={IPS},format=yuv420p'
        for i, (a, b) in enumerate(z): e += ['-i', f'{C}/{neuf}-{i}.mp4']; g.append(f'[0:v]trim=start_frame={ou}:end_frame={a},setpts=PTS-STARTPTS,{pr}[a{i}];[{i + 1}:v]setpts=PTS-STARTPTS,{pr}[n{i}]'); ou = b
        g.append(f'[0:v]trim=start_frame={ou}:end_frame={tot},setpts=PTS-STARTPTS,{pr}[a{len(z)}]'); g = ';'.join(g) + ';' + ''.join(f'[a{i}][n{i}]' for i in range(len(z))) + f'[a{len(z)}]concat=n={2 * len(z) + 1}:v=1[v]'
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f'{P}/{nom}.mp4', *e, '-f', 'f32le', '-ac', '1', '-ar', str(H), '-i', C + '/son.raw', '-filter_complex', g, '-map', '[v]', '-map', f'{len(z) + 1}:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-g', '24', '-c:a', 'aac', '-b:a', '192k', f'{O}/{nom}.mp4'], check=True); print(nom, tot, '+', DEC_INTRO + DEC_KITS, 'images')

if __name__ == '__main__':
    S, C, quoi = [os.path.abspath(x) for x in sys.argv[1:3]] + [sys.argv[3]]; reste = sys.argv[4:]
    if quoi == 'pages': ombre(S, C) if '--ombre' in reste else pages(S, C)
    if quoi == 'films':
        ombre(S, C); subprocess.run([sys.executable, ICI + '/preparer.py', C + '/S'], check=True)
        N = round((sum(x['duree'] + .35 for x in script(S)) + .8) * IPS)
        for nom, neuf in (('presentation', 'vertical'), ('brochure', 'paysage')):
            for i, (a, b) in enumerate(morceaux(S, nom)): x = film(S, nom, a); print(neuf, i, f'{x / N!r},{(film(S, nom, b - 1) + 1) / N!r}', x, film(S, nom, b - 1) + 1)
    if quoi == 'assembler': assembler(S, C, *map(os.path.abspath, reste))
