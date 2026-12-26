"""Monte la vidéo tutoriel d'un jeu : python3 tool/tuto-jeux/monter.py <id> …
Le vrai jeu filmé (filmer.cjs) dans un téléphone, à côté : le titre, l'icône et la règle, dite par Renardeau (assets/voix/jeu-<id>.mp3).
→ build/tuto-jeux/tuto-<id>.mp4 (1280 × 720) et build/tuto-jeux/<id>/planche.jpg pour la relecture.
"""
import html
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parents[2]
CAT = (R / 'lib/jeux/catalogue.dart').read_text()
COUL = dict(re.findall(r'static const (\w+) = Color\(0xFF(\w{6})\)', (R / 'lib/app/theme.dart').read_text()))
INDEX = {re.sub(r'\W+', ' ', v).strip().lower(): k for k, v in json.loads((R / 'assets/voix/index.json').read_text()).items()}
INTRO, FIN = 2.4, 3.4
# le professeur de la matière du cours qui ouvre le jeu ; un jeu sans cours est présenté par Riko
_PERSOS = re.findall(r"^  Personnage\('(\w+)', \"[^\"]*\", \"[^\"]*\", '(\w*)'", (R / 'lib/data/personnages.dart').read_text(), re.M)
_IA = json.loads((R / 'assets/data/ia-enfants.json').read_text())
_CHAP = {c['n']: c.get('matiere') for c in _IA['chapitres']}
_COURS = {a['num']: _CHAP.get(a['chap']) for a in _IA['activites']}


def presentateur(j):
    return next((i for i, m in _PERSOS if m and m == _COURS.get(j['activite'])), 'riko')


def portrait(j):
    return R / f'assets/profs/{presentateur(j)}.webp'



def jeux():
    ch = r"('(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")"
    for m in re.finditer(rf"Jeu\(id: '([^']+)', titre: {ch}, accroche: {ch}, regle: {ch}, pose: '([^']+)', couleur: Couleurs\.(\w+),.*?seuil: (\d+)(?:, activite: (\d+))?\)", CAT):
        s = [x[1:-1].replace("\\'", "'").replace('\\"', '"') for x in m.group(2, 3, 4)]
        yield m[1], dict(titre=s[0], accroche=s[1], regle=s[2], pose=m[5], couleur='#' + COUL[m[6]], activite=m[8] and int(m[8]))


def recre():
    """Les jeux de la récré : toujours ouverts, sans cours ni icône de catalogue."""
    voix = json.loads((R / 'assets/voix/index.json').read_text())
    teintes = dict(re.findall(r"'(\w+)': (?:const )?Color\(0xFF(\w{6})\)", re.search(r'_teintes = \{(.*?)\};', (R / 'lib/ecrans/recre.dart').read_text())[1])) | {'pingpong': COUL['bleu'], 'billes': COUL['violet']}
    for i, nom, regle in re.findall(r"\(id: '(\w+)', nom: '([^']+)', regle: '([^']+)'\)", (R / 'lib/jeux/recre.dart').read_text()):
        yield f'recre-{i}', dict(titre=nom, accroche=regle, regle=voix[f'jeu-recre-{i}'].split('! ', 1)[1], pose='', couleur='#' + teintes[i], activite=None)


def musique(j):
    if j.startswith('recre-'):
        return R / 'assets/musique/action.mp3'
    if j in re.search(r'jeuxSansMusique = \{(.*?)\}', CAT)[1]:
        return None
    for nom, bloc in re.findall(r"^  '([\w/-]+)': \{(.*?)\}", CAT, re.S | re.M):
        if f"'{j}'" in bloc:
            return R / f'assets/musique/{nom}.mp3'
    return R / 'assets/musique/reflexion.mp3'


def duree(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, check=True).stdout)


SONS = {}


def onde(nom):
    if nom not in SONS:
        brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(R / 'assets' / nom.lstrip('/')), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        SONS[nom] = np.frombuffer(brut, np.float32)
    return SONS[nom]


def sons_du_jeu(film, T, voix, sortie):
    """Les sons joués par le jeu, à leur heure ; ils baissent pendant que Renardeau parle."""
    H = 48000
    piste = np.zeros(int(T * H) + 1, np.float32)
    n = film['images'] / 20
    for s in film['musique']:
        if 'f' in s:  # un petit son fabriqué par la page de la récré : la note glisse de f à vers, et s'éteint
            t = np.arange(int(s['d'] * H)) / H
            phase = np.cumsum(s['f'] * (s['vers'] / s['f']) ** (t / s['d'])) / H % 1
            v = {'sine': np.sin(2 * np.pi * phase), 'triangle': 4 * np.abs(phase - .5) - 1, 'square': np.where(phase < .5, 1., -1.)}[s['type']] * s['vol'] * (.001 / s['vol']) ** (t / s['d'])
            a = int((INTRO + s['t']) * H)
            if s['t'] >= 0 and s['t'] + s['d'] < n:
                piste[a:a + len(v)] += v[:len(piste) - a]
            continue
        o = onde(s['nom'])
        duree_o = len(o) / H / s['taux']
        a = max(0, s['t'])
        b = min(n, s['arret'] if s['arret'] is not None else n if s['boucle'] else s['t'] + duree_o)
        if b <= a:
            continue
        t = np.arange(int(a * H), int(b * H)) / H
        lu = (t - s['t']) * s['taux'] * H
        if s['boucle']:
            lu = lu % len(o)
        v = np.interp(lu, np.arange(len(o)), o, right=0)
        g = np.array(s['gains']) if s['gains'] else np.array([[0, 1.0]])
        v *= g[np.clip(np.searchsorted(g[:, 0], t, 'right') - 1, 0, len(g) - 1), 1]
        k = min(len(v) // 2, 480)
        if k and (s['arret'] is not None or b == n):
            v[-k:] *= np.linspace(1, 0, k)
        d = int(a * H) + int(INTRO * H)
        piste[d:d + len(v)] += v[:len(piste) - d]
    force = np.ones(len(piste), np.float32)
    for f, t, _ in voix:
        force[int(max(0, t - .1) * H):int((t + duree(f) + .1) * H)] = .3
    m = H // 8
    force = np.convolve(np.pad(force, m, 'edge'), np.ones(m) / m, 'same')[m:-m]
    piste *= force
    crete = np.abs(piste).max()
    piste *= min(.8, .7 / crete if crete else 1)
    with wave.open(str(sortie), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(H)
        w.writeframes((piste * 32767).astype('<i2').tobytes())


TYPES = {a['num']: a['type'] for a in json.loads((R / 'assets/data/ia-enfants.json').read_text())['activites']}


def ouvrir(j, i=''):
    if i.startswith('recre-'):
        return 'Toujours ouvert : c’est la récré !'
    if not j['activite']:
        return 'Fais tes activités pour débloquer le jeu.'
    return f"Fais le cours et {'le quiz' if TYPES[j['activite']] == 'vraifaux' else 'l’activité'} pour débloquer le jeu."


def page(j, i, vue, phrases, actif):
    e = lambda x: html.escape(re.sub(r' ([?!:;»%€])', '\u00a0\\1', x).replace('« ', '«\u00a0'))
    a = lambda p: (R / 'assets' / p).as_uri()
    rec = i.startswith('recre-') and i[6:]
    icone = R / (f'assets/jeux/images/icone-{rec}.webp' if rec else f'assets/jeux/icones/icone-{i}.webp')
    affiche = f'jeux/images/terrain-{rec}.webp' if rec else f'jeux/affiches/affiche-{i}.webp'
    vignette = f'<div class=ic><img src="{icone.as_uri()}"></div>' if icone.exists() else ''
    lignes = ''.join(f'<li class="{"oui" if k == actif else "" if k < actif else "apres"}"><b>{k + 1}</b><span>{e(p)}</span></li>' for k, p in enumerate(phrases))
    corps = {
        'debut': f'<div class=milieu>{vignette}<h2>Comment jouer ?</h2><h1>{e(j["titre"])}</h1><p>{e(j["accroche"])}</p></div>',
        'jeu': f'<div class=gauche><div class=tete>{vignette}<h1>{e(j["titre"])}</h1></div><ol class="n{len(phrases)}{" long" if len(j["regle"]) > 150 else ""}">{lignes}</ol></div>{"" if len(phrases) > 2 or len(j["regle"]) > 130 else f"<img class=ami src={portrait(j).as_uri()}>"}<div class=tel></div>',
        'fin': f'<div class=milieu>{vignette}<h1>À toi de jouer !</h1><p class=cle><span>🔓</span>{e(ouvrir(j, i))}</p></div>',
    }[vue]
    return f'''<meta charset=utf-8><style>
@font-face{{font-family:B;src:url({a("fonts/Baloo2-800.ttf")})}}*{{box-sizing:border-box;margin:0}}
body{{width:1280px;height:720px;overflow:hidden;font-family:B;color:#23324A;background:#FFF8EC;--c:{j["couleur"]}}}
.fond{{position:absolute;inset:-40px;background:url({a(affiche)}) center/cover;filter:blur(14px)}}
.voile{{position:absolute;inset:0;background:#FFF8EC;opacity:{".80" if vue == "jeu" else ".62"}}}
.ic{{width:118px;height:118px;flex:none;border-radius:30px;border:5px solid var(--c);background:#fff;padding:9px}}.ic img{{width:100%;height:100%;object-fit:contain}}
h1{{color:var(--c);line-height:1.02}}
.gauche{{position:absolute;left:56px;top:44px;width:720px}}.tete{{display:flex;align-items:center;gap:24px}}.tete h1{{font-size:50px}}
ol{{list-style:none;padding:0;margin-top:26px;width:560px}}li{{display:flex;gap:16px;align-items:flex-start;background:#fff;border:4px solid #fff;border-radius:26px;padding:14px 18px;margin-bottom:14px;font-size:29px;line-height:1.16}}
.long li{{font-size:24px;padding:10px 16px;margin-bottom:10px}}
li b{{flex:none;width:46px;height:46px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-size:27px}}li span{{padding-top:4px}}
li.oui{{border-color:var(--c);box-shadow:0 7px 0 color-mix(in srgb,var(--c) 30%,transparent)}}li.apres{{opacity:.45}}
.tel{{position:absolute;right:86px;top:14px;width:344px;height:692px;border-radius:44px;background:#23324A;box-shadow:0 14px 40px rgba(35,50,74,.35)}}
.ami{{position:absolute;left:470px;bottom:22px;height:290px}}
.milieu{{position:absolute;left:470px;right:50px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:14px;align-items:flex-start}}
.milieu .ic{{width:190px;height:190px;border-radius:46px}}.milieu h2{{font-size:42px}}.milieu h1{{font-size:78px}}.milieu p{{font-size:38px;line-height:1.15}}
.cle{{background:#fff;border-radius:28px;padding:18px 26px;display:flex;gap:18px;align-items:center;border:5px solid var(--c)}}.cle span{{font-size:52px}}
</style><div class=fond></div><div class=voile></div>{corps}'''


def monter(nav, i, j):
    d = R / 'build/tuto-jeux' / i
    film = json.loads((d / 'film.json').read_text())
    voix = R / f'assets/voix/jeu-{i}.mp3'
    j = {**j, 'regle': json.loads((R / 'assets/voix/index.json').read_text()).get(f'jeu-{i}', j['regle']).replace('I.A.', 'IA')} if not i.startswith('recre-') else j  # à l'écran : ce que dit la voix
    # une phrase par étape ; au-delà de trois, les dernières vont ensemble
    ph = re.split(r'(?<=[.!?])\s+(?=[A-ZÀÉÊÎ«0-9])', j['regle'])
    if len(ph) > 3:
        ph = ph[:2] + [' '.join(ph[2:])]
    if len(ph) == 1 and ' : ' in ph[0]:
        g, dr = ph[0].split(' : ', 1)
        ph = [g + '.', dr[0].upper() + dr[1:]]
    # pas d'enregistrement pour ce jeu : la règle reste écrite, le temps de la lire, sur la seule musique
    parle = voix.exists()
    tv = duree(voix) if parle else len(j['regle']) / 14 + 1
    total = sum(map(len, ph))
    pg = nav.new_page(viewport={'width': 1280, 'height': 720})
    vues = ['debut'] + [f'jeu{k}' for k in range(len(ph))] + ['fin']
    for v in vues:
        f = d / f'{v}.html'
        f.write_text(page(j, i, v.rstrip('0123456789'), ph, int(v[3:]) if v.startswith('jeu') else 0))
        pg.goto(f.as_uri())
        pg.evaluate('document.fonts.ready')
        pg.evaluate("""for (const h of document.querySelectorAll('h1')) { let s = parseFloat(getComputedStyle(h).fontSize); const l = s, max = h.closest('.milieu') ? 1 : 2; while (s > l * .55 && (h.scrollWidth > h.clientWidth || h.getBoundingClientRect().height > s * 1.02 * max + 4)) { s -= 2; h.style.fontSize = s + 'px'; } }""")
        coupe = pg.evaluate("[...document.querySelectorAll('.gauche,.milieu')].some(e => { const u = [...e.querySelectorAll('li,h1,p')].pop().getBoundingClientRect(); return u.bottom > 715 || u.right > 1275 })")
        if coupe:
            print(i, v, 'TEXTE TROP LONG')
        pg.screenshot(path=d / f'{v}.png')
    # masque arrondi de l'écran du téléphone
    pg.set_content('<body style="margin:0;background:#000"><div style="width:320px;height:676px;border-radius:34px;background:#fff">')
    pg.set_viewport_size({'width': 320, 'height': 676})
    pg.screenshot(path=d / 'masque.png')
    pg.close()
    n = film['images'] / 20
    T = INTRO + n + FIN
    entrees = ['-loop', '1', '-framerate', '20', '-t', f'{INTRO}', '-i', d / 'debut.png']
    # les étapes s'allument au rythme de la voix
    t0 = [0]
    for p in ph:
        t0.append(t0[-1] + tv * len(p) / total)
    for k in range(len(ph)):
        fin = t0[k + 1] if k + 1 < len(ph) else n
        entrees += ['-loop', '1', '-framerate', '20', '-t', f'{max(.1, fin - t0[k]):.3f}', '-i', d / f'jeu{k}.png']
    entrees += ['-loop', '1', '-framerate', '20', '-t', f'{FIN}', '-i', d / 'fin.png', '-framerate', '20', '-i', d / 'f-%05d.jpg', '-loop', '1', '-framerate', '20', '-i', d / 'masque.png']
    k = len(ph) + 2
    fete = coucou = portrait(j)
    entrees += ['-loop', '1', '-framerate', '20', '-i', coucou, '-loop', '1', '-framerate', '20', '-i', fete]
    f = ''.join(f'[{x}:v]format=rgb24,setsar=1[p{x}];' for x in range(1, len(ph) + 1))
    f += ''.join(f'[p{x}]' for x in range(1, len(ph) + 1)) + f'concat=n={len(ph)}:v=1[pas];'
    f += f'[{k}:v]scale=320:676,format=rgb24[ec];[{k + 1}:v]format=gray[ma];[ec][ma]alphamerge[ecr];[pas][ecr]overlay=862:22:shortest=1,format=rgb24,setsar=1[jeu];'
    f += f"[{k + 2}:v]scale=-1:500[r1];[0:v][r1]overlay=x=60:y='150+8*sin(t*4)':shortest=1,format=rgb24,setsar=1[deb];"
    f += f"[{k + 3}:v]scale=-1:500[r2];[{k - 1}:v][r2]overlay=x=60:y='150-14*abs(sin(t*5))':shortest=1,format=rgb24,setsar=1[fi];"
    f += '[deb][jeu][fi]concat=n=3:v=1,format=yuv420p[v];'
    sons = [(voix, INTRO, 1.0)] if parle else []
    libre = INTRO + tv + .25 if parle else INTRO
    for s in film['sons']:
        nom = s.get('nom') if s['type'] == 'clip' else INDEX.get(re.sub(r'\W+', ' ', s.get('texte') or '').strip().lower())
        fs = nom and R / f'assets/voix/{nom}.mp3'
        t = INTRO + s['t']
        if fs and fs.exists() and t >= libre and t + duree(fs) < INTRO + n + .3:
            sons.append((fs, t, 1.0))
            libre = t + duree(fs) + .1
    if film.get('musique'):
        sons_du_jeu(film, T, sons, d / 'jeu.wav')
        sons.append((d / 'jeu.wav', 0, 1.0))
    a, noms = '', []
    base = k + 4
    for q, (fs, t, g) in enumerate(sons):
        entrees += ['-i', fs]
        a += f'[{base + q}:a]aresample=48000,aformat=channel_layouts=mono,adelay={int(t * 1000)}[s{q}];'
        noms.append(f'[s{q}]')
    if noms:
        a += ''.join(noms) + f'amix=inputs={len(noms)}:normalize=0,loudnorm=I=-19:TP=-2:LRA=9,aresample=48000,apad=whole_dur={T}[voix];'
    else:
        a += f'anullsrc=r=48000:cl=mono,atrim=duration={T}[voix];'
    mu = musique(i)
    if mu:
        entrees += ['-stream_loop', '-1', '-i', mu]
        a += f'[{base + len(sons)}:a]aresample=48000,aformat=channel_layouts=mono,loudnorm=I={-37 if noms else -24}:TP={-9 if noms else -3},aresample=48000,afade=t=out:st={T - 1.4}:d=1.4[mus];[voix][mus]amix=inputs=2:duration=first:normalize=0[a]'
    else:
        a += '[voix]anull[a]'
    sortie = R / f'build/tuto-jeux/tuto-{i}.mp4'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-threads', '2', *map(str, entrees), '-filter_complex', f + a, '-map', '[v]', '-map', '[a]', '-t', f'{T:.2f}', '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-movflags', '+faststart', str(sortie)], check=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(sortie), '-vf', f'fps={8 / T},scale=480:-1,tile=4x2', '-frames:v', '1', str(d / 'planche.jpg')], check=True)
    print(i, f'{T:.1f} s', f'{sortie.stat().st_size / 1e6:.2f} Mo', len(sons), 'voix', film['scenario'] or '')


if __name__ == '__main__':
    tous = dict(jeux()) | dict(recre())
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if Path('/opt/pw-browsers/chromium').exists() else None)
        for i in sys.argv[1:]:
            monter(nav, i, tous[i])
