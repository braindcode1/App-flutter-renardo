"""python3 site.py <S> : les données de la campagne pour le site (campagne.json, voix-durees.json)."""
import json, re, sys
S = sys.argv[1]; SITE = '/home/user/l-cole-de-riko/src/data/'; C = json.load(open(S + '/camp/fiches.json')); O = []
TAG = dict(astuce='#astuce #parents', cours='#lecon #primaire', quiz='#quiz #vraioufaux', jeu='#jeueducatif #jeu', parents='#parents #ecole'); TAG['fait-main'] = '#faitmain #activiteenfant'; TAG['conseil'] = '#conseil #parents'
for c in C:
    k = re.sub(r'\s*!\.', ' !', c['conseil']); k = re.sub(r'\.\.', '.', k); pts = '\n'.join('• ' + p for p in c['points']); base = f"{c['titre']}\n\n{c['accroche']}\n\n{pts}"; t = '#LecoleDeRiko ' + TAG[c['theme']]
    yt = c['titre'] if len(c['titre']) <= 85 else c['accroche'][:85]
    O.append(dict(id=c['id'], date=c['date'], theme=c['theme'], titre=c['titre'], accroche=c['accroche'], sujet=c['sujet'], points=c['points'], conseil=k, legendes=dict(
        instagram=f"{base}\n\nLe conseil : {k}\n\nLe lien de l'application est dans la bio.\n{t}", facebook=f"{c['titre']}\n\n{c['texte']}\n\nLe conseil : {k}\n\nL'application L'école de Riko est sur Google Play.\n#LecoleDeRiko",
        tiktok=f"{c['titre']}\n{c['accroche']}\n{t}", youtube=dict(titre=yt + ' #Shorts', description=f"{c['texte']}\n\n{pts}\n\nLe conseil : {k}\n\n{t}"))))
json.dump(O, open(SITE + 'campagne.json', 'w'), ensure_ascii=False, indent=1); D = {}
for l in open(S + '/camp/dur.txt'):
    a = l.split()
    if len(a) == 2: D[a[0]] = round(float(a[1]), 1)
json.dump(D, open(SITE + 'voix-durees.json', 'w'), separators=(',', ':')); print(len(O), len(D), max(len(x['legendes']['youtube']['titre']) for x in O), max(len(x['legendes']['instagram']) for x in O)); print(O[5]['legendes']['instagram'])
