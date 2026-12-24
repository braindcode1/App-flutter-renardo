"""python3 devoirs.py <S> : la catégorie « Devoir », un élève présente son devoir chaque jour de 2027. Écrit S/camp/devoirs.json et src/data/devoirs.json (site)."""
import glob, json, os, re, sys
S = sys.argv[1]; E = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); SITE = '/home/user/l-cole-de-riko/src/data/'
EL = {e['id']: e['nom'] for e in json.load(open(E + '/tool/enfants/eleves.json'))}; A = {int(a['num']): a for a in json.load(open(E + '/assets/data/ia-enfants.json'))['activites']}; M = json.load(open(E + '/tool/enfants/matieres.json'))
V = sorted((json.load(open(f)) for f in glob.glob(E + '/tool/enfants/lots/*/com-*.json')), key=lambda x: x['id'])[:365]; O = []; F = []
IMG = {int(re.search(r'cours-(\d+)', f)[1]): os.path.abspath(f) for f in glob.glob(E + '/assets/images/*/cours-*.webp')}
def image(x):
    f = dict(jeu=f"{E}/assets/jeux/affiches/affiche-{(x.get('jeu') or {}).get('kit')}.webp", monde=f"{E}/assets/monde/capitale-{x['pays']}.webp").get(x['genre'])
    if f and not os.path.exists(f): print('image manquante', x['id'], f); f = None
    return os.path.abspath(f) if f else IMG[x['lecon']]
for x in V:
    e = EL[x['eleve']]; g = x['genre']; i = 'devoir-' + x['id'][4:]; mat = M[x['matiere']]['titre']; t = x['titre']; P = [p['texte'] for p in x['pages']]
    O.append(dict(id=i, date=x['date'], genre=g, titre=t, accroche=x['accroche'], eleve=e, matiere=mat, phrases=P[:3]))
    F.append(dict(id=i, theme='devoir', titre=x['accroche'], sujet=t, pil=dict(cours='Le devoir du jour', jeu='Le jeu du jour', monde='Le pays du jour')[g], eleve=x['eleve'], nom=e, objet='file://' + image(x)))
json.dump(O, open(SITE + 'devoirs.json', 'w'), ensure_ascii=False, indent=1); json.dump(F, open(S + '/camp/devoirs.json', 'w'), ensure_ascii=False); print(len(O), O[-1]['date'])
