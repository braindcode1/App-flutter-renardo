"""Prépare les voix des dessins animés courts : les phrases « vrai ou faux » déjà enregistrées, avec l'heure de chaque mot (estimée à sa longueur).
python3 voix-courts.py <dossier de sortie> <bibliothèque du site>   → un dossier par leçon + lecons.json"""
import json, os, shutil, subprocess, sys, re, unicodedata
R = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/'; O, B = sys.argv[1:3]; J = json.load(open(R + 'data/ia-enfants.json'))['activites']; C = json.load(open(R + 'data/cartes.json'))
net = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip('-')
def mot(f, texte):
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])); m = texte.split(); p = [len(x) + 2 + 3 * (x[-1] in ',.;:!?') for x in m]; t, r = .05, []
    for x, q in zip(m, p): e = q / sum(p) * (d - .15); r.append([x, round(t, 2), round(t + e, 2)]); t += e
    return {'par': 'Voix', 'texte': texte, 'mots': r, 's': round(d, 2)}
COM = {'question': ('com-vrai-ou-faux', 'Vrai ou faux ?'), 'oui': ('com-oui-c-est-la-bonne-reponse', "Oui ! C'est la bonne réponse !"), 'fin0': ('com-tu-as-reussi', 'Tu as réussi !'), 'fin1': ('com-waouh-tu-es-trop-fort', 'Waouh, tu es trop fort !'), 'fin2': ('com-genial', 'Génial !')}
L = []
for a in J:
    n = f"{int(a['num']):03d}"; fs = [R + f'voix/quiz-{n}-{i + 1}.mp3' for i in range(len(a.get('items') or []))]
    if a.get('type') != 'vraifaux' or not all(map(os.path.exists, fs)): continue
    d = f'{O}/{n}'; os.makedirs(d, exist_ok=True); M = {}
    for i, f in enumerate(fs): shutil.copy(f, f'{d}/q{i + 1}.mp3'); M[f'q{i + 1}'] = mot(f, a['items'][i])
    for k, (f, t) in COM.items(): f = f'{B}/{f}.mp3'; shutil.copy(f, f'{d}/{k}.mp3'); M[k] = mot(f, t)
    json.dump(M, open(f'{d}/mots.json', 'w'), ensure_ascii=False); c = C[str(int(a['num']))]
    L.append({'num': n, 'chap': a['chap'], 'titre': a['titre'], 'items': a['items'], 'reponses': a['reponses'], 'durees': [M[f'q{i + 1}']['s'] for i in range(len(fs))], 'mascotte': net(c['nom']), 'animal': c['animal']})
json.dump(L, open(f'{O}/lecons.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'leçons')
