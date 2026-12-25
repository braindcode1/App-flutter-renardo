"""La page « Les histoires de Riko » : les saisons et les épisodes de la première saison (assets/data/histoires.json).
Le même fichier est mis sur le site (public/serie/catalogue.json) : l'application y lit les nouveaux épisodes, sans mise à jour.
Un épisode sans film reste « bientôt ». Les films déjà inscrits (tool/serie/films.py) sont gardés.
python3 tool/serie/histoires.py <dossier data de la page de la série>"""
import json, os, sys, time
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); S = sys.argv[1]
D = json.load(open(S + '/index.json')); E = json.load(open(S + '/s01.json')); IM = ['decor-foret-printemps', 'decor-portail-temps', 'decor-forge', 'decor-laboratoire', 'decor-riviere', 'decor-mer', 'decor-ciel', 'decor-scene-fete', 'decor-espace', 'decor-ecole-foret', 'decor-jardin-fleurs', 'decor-chateau-brumes']
A = R + 'assets/data/histoires.json'; vieux = {e['id']: e for e in json.load(open(A))['episodes']} if os.path.exists(A) else {}
j = {'version': int(time.strftime('%Y%m%d%H%M')), 'site': 'https://renardeau-aventure-apprend.lovable.app', 'premierDimanche': '2027-01-03',
     'saisons': [{'n': s['n'], 'titre': s['titre'], 'element': s['element'], 'resume': s['resume'], 'image': IM[s['n'] - 1]} for s in D['saisons']],
     'episodes': [{'id': e['id'], 'titre': e['titre'], 'resume': e['resume'], 'lecon': e['lecon']['num'], 'apprend': e['lecon']['titre'], **{k: vieux[e['id']][k] for k in ('film', 'teaser', 'images') if k in vieux.get(e['id'], {})}} for e in E]}
for e in j['episodes']:
    if not os.path.exists(f"{R}assets/images/histoires/affiche-{e['id']}.webp"): print('affiche ?', e['id'])   # tool/serie/affiches.mjs
json.dump(j, open(R + 'assets/data/histoires.json', 'w'), ensure_ascii=False, indent=1); print(len(j['episodes']), 'épisodes', len(j['saisons']), 'saisons')
