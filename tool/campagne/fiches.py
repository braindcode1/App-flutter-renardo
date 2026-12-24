"""La campagne « Les livres et les cartes » : 100 jours (1er janvier au 10 avril 2027), un thème par jour de la semaine.
python3 fiches.py <dossier S> → S/camp/fiches.json (textes, voix déjà enregistrées, images). Aucune voix nouvelle."""
import datetime as dt, glob, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
S = sys.argv[1]; E = S + '/enfants'; A = E + '/assets/'; SITE = '/home/user/l-cole-de-riko/'; V = E + '/tool/lecon-video/'
lire = lambda f: json.load(open(f))
ia = lire(A + 'data/ia-enfants.json'); ACT = {a['num']: a for a in ia['activites']}; MAT = {m['id']: m for m in ia['matieres']}
FAM = {f['num']: f for g in glob.glob(S + '/livre/familles-*.json') for f in lire(g)}; CARTES = lire(A + 'data/cartes.json')
IDX = lire(A + 'voix/index.json'); BIB = {x['id']: x for x in lire(SITE + 'src/data/voix.json')}
PRES = {x['id']: x for x in lire(S + '/livre/brochure/script.json')}; PAP = {x['id']: x for x in lire(SITE + 'src/data/jeux-papier.json')}
JEUX = {m[0]: dict(titre=(m[1] or m[2]), lecon=int(m[3])) for m in re.findall(r"""Jeu\(id: '([^']+)', titre: (?:"([^"]+)"|'([^']+)').*?activite: (\d+)\)""", open(E + '/lib/jeux/catalogue.dart').read())}
CL = {6: 'CP', 7: 'CE1', 8: 'CE2', 9: 'CM1', 10: 'CM2', 11: '6e'}; classe = lambda n: CL[int(re.search(r'\d+', ACT[n]['age'])[0])]
ELT = dict(eau="l'Eau", feu='le Feu', air="l'Air", ether="l'Éther", terre='la Terre'); BAT = dict(eau='le feu', feu="l'air", air="l'éther", ether='la terre', terre="l'eau")
def duree(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, check=True).stdout)
# ——— les voix : (fichier, texte, mots minutés s'ils existent)
def app(k): return dict(son=f'{A}voix/{k}.mp3', texte=IDX[k].replace('I.A.', 'IA') if k in IDX else TROUS[k])
TROUS = {}
def com(k):
    c = [x for x in BIB if x.startswith('com-' + k)]; assert c, k; x = min(c, key=len); return dict(son=f'{SITE}public/voix-riko/bibliotheque/{x}.mp3', texte=BIB[x]['texte'])
def pres(k): x = PRES[k]; return dict(son=f'{S}/livre/brochure/voix/{k}.wav', texte=x['texte'], mots=x['mots'])
def lecon(n, i):
    s = lire(f'{V}{n}/storyboard.json')['scenes'][i - 1]; return dict(son=f'{V}{n}/voix/scene-{i}.mp3', texte=re.sub(r'\[\w+\]\s*', '', s['texte']), mots=lire(f'{V}{n}/voix/mots.json')[str(i)])
def savais(n): return next((i for i, x in enumerate(lire(f'{V}{n}/storyboard.json')['scenes'], 1) if 'savais-tu' in x.get('texte', '')), 0)
def sc(voix, type, pause=0, **v): return dict(voix, v=dict(type=type, **v), pause=pause)
c = lambda t, n: f'{t}-{n}-r'
def noms(n):
    f, k = FAM[n], CARTES[str(n)]; return dict(animal=k['animal'], prenom=k['nom'], vege=k['vege']['animal'], pays=f['nompays'], nature=f['nature'], element=ELT[f['element']], eleve=f['eleve'])
def ids(n): f = FAM[n]; return [c('animal', n), c('vege', n), f"pays-{f['pays']}-r", c('nature', n), f"element-{f['element']}-r"]
FINS = ['a-demain', 'l-ecole-de-riko-apprendre', 'montre-le', 'partage-cette', 'a-bientot', 'l-ecole-de-riko-sans-pub']
F = []
def fiche(theme, titre, accroche, scenes, texte, points, visuel, conseil, sujet):
    i = len([x for x in F]); F.append(dict(theme=theme, titre=titre, accroche=accroche, scenes=scenes + [sc(com(FINS[i % 6]), 'fin', .5)], texte=texte, points=points, visuel=visuel, conseil=conseil, sujet=sujet))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'themes.py')).read())
# ——— un jour chacun, selon le thème du jour de la semaine
JOUR = ['astuce', 'cours', 'fait-main', 'conseil', 'quiz', 'jeu', 'parents']; pile = {j: [x for x in F if x['theme'] == j] for j in JOUR}; O = []; d = dt.date(2027, 1, 1)
print({k: len(v) for k, v in pile.items()})
for n in range(100):
    x = pile[JOUR[d.weekday()]].pop(0); x['date'] = d.isoformat(); x['id'] = f'livre-{n + 1:03d}'; O.append(x); d += dt.timedelta(1)
assert not any(pile.values()) and len({x['titre'] for x in O}) == 100
sons = sorted({s['son'] for x in O for s in x['scenes']}); assert not [s for s in sons if not os.path.exists(s)]
with ThreadPoolExecutor(8) as e: D = dict(zip(sons, e.map(duree, sons)))
for x in O:
    for i, s in enumerate(x['scenes']):
        s['id'] = f's{i}'; s['duree'] = round(D[s['son']] + s.pop('pause'), 3)
        if 'mots' not in s:  # pas de minutage connu : réparti selon la longueur des mots et la ponctuation
            m = s['texte'].split(); p = [len(w) + 1.5 + (5 if w[-1] in '.!?:…' else 2.5 if w[-1] == ',' else 0) for w in m]; T = D[s['son']] - .15; t = .05; L = []
            for w, q in zip(m, p): z = q / sum(p) * T; L.append([w, round(t, 2), round(t + z * .85, 2)]); t += z
            s['mots'] = L
    x['duree'] = round(sum(s['duree'] + .3 for s in x['scenes']) + .6, 1)
img = {y for x in O for s in x['scenes'] for y in json.dumps(s['v']).split('"') if re.match(r'/.*\.(webp|jpg|png)$', y)} | {y for x in O for y in json.dumps(x['visuel']).split('"') if re.match(r'/.*\.(webp|jpg|png)$', y)}
print('images absentes', [y for y in img if not os.path.exists(y)][:8]); ca = {m for x in O for m in re.findall(r'"((?:animal|vege|nature|pays|element|ultra|magie|supreme)-[\w-]+-r)"', json.dumps(x))}; print('cartes absentes', [y for y in ca if not os.path.exists(f'{S}/livre/cartes/{y}.jpg')], len(ca))
json.dump(O, open(S + '/camp/fiches.json', 'w'), ensure_ascii=False, indent=1); print(len(O), 'fiches', min(x['duree'] for x in O), max(x['duree'] for x in O), 'total', round(sum(x['duree'] for x in O) / 60), 'min')
