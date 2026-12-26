"""python3 atelier.py <S> prepare : range les fichiers de création dans S/camp/atelier/ et leur catalogue ; <S> paquets : les paquets de 20 Mo, l'index et le catalogue du site."""
import glob, json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S, quoi = sys.argv[1:3]; E = S + '/enfants/'; A = S + '/camp/atelier/'; SITE = '/home/user/l-cole-de-riko/src/data/'; lire = lambda f: json.load(open(f)); os.makedirs(A, exist_ok=True)
FAM = {f['num']: f for g in glob.glob(S + '/livre/familles-*.json') for f in lire(g)}; ia = lire(E + 'assets/data/ia-enfants.json'); ACT = {int(a['num']): a for a in ia['activites']}; MAT = {m['id']: m['titre'] for m in ia['matieres']}
EQ = {e['id']: e for e in lire(SITE + 'equipe.json')}; EL = {e['id']: e['nom'] for e in lire(E + 'tool/enfants/eleves.json')}
G = dict(salut='dit bonjour', explique='explique, mains ouvertes', montre='montre à côté', moi='main sur le cœur', reflechit='réfléchit', victoire='saute de joie')
TH = {'astuce': 'astuce', 'cours': 'cours', 'fait-main': 'jeux à fabriquer', 'conseil': 'conseil', 'quiz': 'quiz', 'jeu': 'jeux', 'parents': 'parents', 'livres': 'les livres'}
DEB = {'fond': 'Fond', 'ecran': "Écran de l'application :", 'livre-couverture': 'Couverture de livre :', 'musique': 'Musique, ambiance', 'scene-eleves': 'Scène : les élèves,', 'reseau-bulle': 'Bulle de story :', 'reseau-rond': 'Icône de bulle, ronde :', 'reseau-liste': 'Image de playlist YouTube :', 'reseau': 'Réseaux sociaux :', 'modele-post': 'Modèle vide de post :', 'modele-story': 'Modèle vide de story :', 'modele-video': 'Modèle vide, plan de vidéo :'}
NOMP = {}
for f in FAM.values(): NOMP[f['pays']] = f['nompays']
qui = lambda i: f"{EQ[i]['nom']}, {EQ[i]['role']}" if i in EQ else f'{EL[i]}, élève'
def titre(n):
    b = n.rsplit('.', 1)[0]; q = b.split('-')
    if q[0] == 'perso': return f"{qui(q[1])} : {G[q[2]]}"
    if q[0] == 'glb': return f"Modèle 3D animé (18 gestes) : {qui(q[2])}"
    if q[0] == 'lecon': n = int(q[1]); return f"Image de la leçon {n} : {ACT[n]['titre']} ({MAT.get(FAM[n]['matiere'], '')})"
    if q[0] == 'carte':
        if q[1] in ('animal', 'vege', 'nature', 'ultra') and q[2].isdigit(): n = int(q[2]); f = FAM[n]; return f"Carte {dict(animal='animal', vege='Végéfruité', nature='nature', ultra='Ultra Instinct')[q[1]]} « {f[dict(ultra='eleve').get(q[1], q[1])]} », leçon {n} : {ACT[n]['titre']}"
        if q[1] == 'pays': return f"Carte pays « {NOMP.get(q[2], q[2])} »"
        return f'Carte magique : {MAT.get(q[2], q[2])}' if q[1] == 'magie' else f"Carte {dict(element='élément', supreme='suprême : Riko Ultra Instinct').get(q[1], q[1])} {' '.join(q[2:])}".strip()
    if q[0] == 'scene' and q[1] == 'prof': return f'Scène : le professeur de {MAT.get(q[2], q[2])}'
    if q[:2] == ['carte', 'magie']: pass
    for k in sorted(DEB, key=len, reverse=True):
        if b.startswith(k + '-'): r = b[len(k) + 1:]; return DEB[k] + ' ' + TH.get(r, r.replace('-', ' '))
    return b.replace('-', ' ')
def met(src, nom, **k):
    d = A + nom
    if os.path.exists(d) and os.path.getmtime(d) >= os.path.getmtime(src): return
    if k.get('rogne'):
        i = Image.open(src); x = i.getbbox(); i.crop((max(0, x[0] - 8), max(0, x[1] - 8), min(i.width, x[2] + 8), min(i.height, x[3] + 8))).save(d, quality=88)
    elif k.get('jpg'): i = Image.open(src).convert('RGB'); i.thumbnail((k.get('max', 3000),) * 2); i.save(d, quality=k['jpg'], optimize=True, progressive=True)
    else: shutil.copyfile(src, d)
if quoi == 'prepare':
    L = [(f, 'carte-' + os.path.basename(f).replace('-r.jpg', '.jpg'), dict(jpg=76)) for f in glob.glob(S + '/livre/cartes/*-r.jpg')]
    L += [(f, 'glb-prof-' + os.path.basename(f), {}) for f in glob.glob(E + 'tool/enfants/modeles/profs/*.glb')] + [(f, 'glb-eleve-' + os.path.basename(f), {}) for f in glob.glob(E + 'tool/enfants/modeles/leger/*.glb')]
    L += [(f, 'perso-' + os.path.basename(f), dict(rogne=1)) for f in glob.glob(S + '/camp/poses/*.webp')]
    L += [(f, 'lecon-' + re.search(r'cours-(\d+)', f)[1] + '.webp', {}) for f in glob.glob(E + 'assets/images/*/cours-*.webp')]
    L += [(f, 'fond-' + os.path.basename(f), {}) for f in glob.glob(S + '/livre/brochure/tmp/fonds/*.jpg')] + [(f, 'scene-prof-' + os.path.basename(f), {}) for f in glob.glob(S + '/livre/profs/*.jpg')] + [(f, 'scene-' + os.path.basename(f), {}) for f in glob.glob(S + '/livre/eleves/*.jpg')]
    L += [(f, 'livre-couverture-' + os.path.basename(f), dict(jpg=84)) for f in glob.glob(S + '/livre/brochure/tmp/couv/*.jpg')] + [(f"{E}assets/musique/{m}.mp3", f'musique-{m}.mp3', {}) for m in 'action atelier aventure langues nature reflexion'.split()]
    L += [(f, 'modele-' + os.path.basename(f), {}) for f in glob.glob(S + '/camp/modeles/*.jpg')] + [(f, 'reseau-' + os.path.basename(f), {}) for f in glob.glob(S + '/camp/feed/*.jpg') if re.match(r'(bulle|rond|liste|avatar|banniere)', os.path.basename(f))]
    L += [(f, 'ecran-' + os.path.basename(f)[3:-4] + '.jpg', dict(jpg=82, max=2000)) for f in glob.glob(S + '/livre/captures4/*.png')] + [(f, os.path.basename(f), {}) for f in glob.glob(S + '/camp/feed/*.jpg') if re.match(r'(couv|mini|devoir-\d+-post)', os.path.basename(f))]
    L += [(f, os.path.basename(f), {}) for f in glob.glob(S + '/camp/img/livre-*.jpg')]
    with ThreadPoolExecutor(3) as e: list(e.map(lambda x: met(x[0], x[1], **x[2]), L))
    # petites vignettes de la page des feeds
    def mini(f):
        d = A + 'feed-' + os.path.basename(f)[5:-4] + '.webp'
        if os.path.exists(d) and os.path.getmtime(d) > os.path.getmtime(f): return
        i = Image.open(f); i.draft('RGB', (540, 960)); i = i.resize((360, 640), Image.LANCZOS); i.crop((0, 80, 360, 560)).save(d, quality=74)
    list(map(mini, glob.glob(S + '/camp/feed/couv-*.jpg')))
    def mini2(f):
        d = A + 'feed-large-' + os.path.basename(f)[5:-4] + '.webp'
        if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(f): Image.open(f).resize((480, 270), Image.LANCZOS).save(d, quality=74)
    list(map(mini2, glob.glob(S + '/camp/feed/mini-*.jpg')))
    for f in glob.glob(S + '/camp/img/livre-*-post.jpg') + glob.glob(S + '/camp/feed/devoir-*-post.jpg'):
        d = A + 'feed-post-' + os.path.basename(f)[:-9] + '.webp'
        if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(f): Image.open(f).resize((360, 450), Image.LANCZOS).save(d, quality=74)
    print(len(os.listdir(A)), 'fichiers', round(sum(os.path.getsize(A + f) for f in os.listdir(A)) / 1e6), 'Mo')
else:
    O = S + '/camp/paquets/'; ordre = ['feed', 'reseau', 'couv', 'mini', 'devoir', 'perso', 'fond', 'modele', 'musique', 'scene', 'livre', 'ecran', 'lecon', 'carte', 'glb', 'video']; tri = lambda n: (ordre.index(n.split('-')[0]), [int(x) if x.isdigit() else 0 for x in re.split(r'(\d+)', n)], n)
    # les paquets déjà en ligne (S/camp/figes.json) ne changent plus : les nouveaux fichiers vont dans de nouveaux paquets
    idx = lire(S + '/camp/figes.json') if os.path.exists(S + '/camp/figes.json') else []; deja = {e[0] for x in idx for e in x['e']}; F = [(n, A + n) for n in sorted(os.listdir(A), key=tri)] + [(os.path.basename(f), f) for f in sorted(glob.glob(S + '/camp/final/livre-*.mp4'))]; paq = None; t = 0
    for n, f in F:
        if n in deja: continue
        o = os.path.getsize(f)
        if paq is None or t + o > 20e6 or (n.endswith('.mp4') and not idx[-1]['e'][0][0].endswith('.mp4')): paq and paq.close(); idx.append(dict(f=f'atelier-{len(idx) + 1:02d}.bin', e=[])); paq = open(O + idx[-1]['f'], 'wb'); t = 0
        paq.write(open(f, 'rb').read()); t += o; idx[-1]['e'].append([n, o])
    paq and paq.close()

    for f in [] if not os.path.exists(S + '/dev/PRET') else sorted(glob.glob(S + '/dev/mp4/devoir-*.mp4')): idx.append(dict(f=os.path.basename(f), e=[[os.path.basename(f), os.path.getsize(f)]]))
    json.dump(idx, open(SITE + 'atelier.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    # Les titres des fichiers gelés (y compris les éditions Studio importées)
    # restent avec leurs paquets, même si leurs sources ne sont plus dans A.
    T = lire(SITE + 'atelier-titres.json') if os.path.exists(SITE + 'atelier-titres.json') else {}
    connus = {e[0] for x in idx for e in x['e']}
    T = {n: t for n, t in T.items() if n in connus}
    T.update({n: titre(n) for n, _ in F if n not in T and not re.match(r'(feed|couv|mini|devoir|livre-\d)', n)})
    json.dump(T, open(SITE + 'atelier-titres.json', 'w'), ensure_ascii=False, indent=0)
    print(len(idx), 'paquets', len(F), 'fichiers', len(T), 'titres')
