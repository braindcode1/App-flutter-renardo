# Vidéo de présentation pour Google Play (YouTube) : phrases de Riko → tool/promo/storyboard.json et voix/mots.json.
# Les mots sont datés au prorata de leur longueur dans la partie parlée de chaque enregistrement (silences mesurés).
# Ensuite : node jeux-src/outils/lecon-video-preparer.mjs ../promo ; node tool/promo/monter.cjs
import json, subprocess, re, os
ici = os.path.dirname(os.path.abspath(__file__))
P = [("Coucou, moi, c'est Riko ! Bienvenue dans mon école.", [], 'coucou'),
     ("Ici, chaque matière a son prof. Il t'explique la leçon en vidéo, tout doucement.", [(2.2, 'Idee')], None),
     ("Quand tu as compris, tu gagnes un jeu. Et il y en a cent quatre-vingt-seize !", [(1.9, 'Hourra')], None),
     ("Avec moi, pars explorer six mondes, et découvre les fêtes et les langues de toute la Terre.", [], None),
     ("À chaque leçon réussie, tu gagnes une carte pour ta collection.", [(1.2, 'PouceLeve')], None),
     ("Et pour vous, les parents : pas de publicité, pas d'abonnement, pas de compte. Et c'est vous qui choisissez le temps d'écran.", [(4.2, 'PouceLeve')], None),
     ("Alors, on y va ? Je t'attends à l'école de Riko !", [], None)]
scenes, mots = [], {}
for i, (texte, gestes, entree) in enumerate(P, 1):
    f = f'{ici}/voix/promo-{i}.mp3'
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    e = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=n=-38dB:d=0.16', '-f', 'null', '-'], capture_output=True, text=True).stderr
    deb = [float(x) for x in re.findall(r'silence_start: ([-\d.]+)', e)]; fin = [float(x) for x in re.findall(r'silence_end: ([-\d.]+)', e)]
    trous = list(zip(deb, fin + [d] * (len(deb) - len(fin))))
    parle, t = [], 0.0
    for a, b in trous:
        if a > t + 0.02: parle.append((t, a))
        t = b
    if t < d - 0.02: parle.append((t, d))
    total = sum(b - a for a, b in parle); n = sum(len(m) + 1 for m in texte.split())
    def quand(x):
        for a, b in parle:
            if x <= b - a: return a + x
            x -= b - a
        return parle[-1][1]
    c, l = 0, []
    for m in texte.split():
        a = quand(total * c / n); c += len(m) + 1; l.append([m, round(a, 3), round(max(a + 0.05, quand(total * c / n - 0.03)), 3)])
    mots[str(i)] = l
    s = {'clip': f'promo-{i}', 'texte': texte, 'presenter': 'PresenterADroite', 'gestes': [{'au': a, 'geste': g} for a, g in gestes]}
    if entree: s['entree'] = entree
    scenes.append(s)
json.dump(mots, open(f'{ici}/voix/mots.json', 'w'), ensure_ascii=False)
json.dump({'num': 'promo', 'titre': "L'école de Riko", 'musique': 'assets/musique/aventure.mp3', 'scenes': scenes}, open(f'{ici}/storyboard.json', 'w'), ensure_ascii=False, indent=1)
