"""Douze couvertures du catalogue de la bibliothèque de Riko, dessinées avec le modèle de tool/livres (style.css, perso/).
    python3 livres.py <dossier tool/livres> <images de la série, public/serie/images du site>   -> livres/<n>.webp
Les titres et les âges viennent de livres.json. Les couvertures finies sont gardées ici : fil.py n'a pas besoin de relancer ce script."""
import html, json, os, subprocess, sys, tempfile
T, S = [os.path.abspath(x) for x in sys.argv[1:3]]; I = os.path.dirname(os.path.abspath(__file__)); A = os.path.abspath(I + '/../../../assets')
sys.path.insert(0, T); import importlib.util
src = open(T + '/catalogue.py').read(); a = src.index("    ('super-heros'"); CATS = {c[0]: c for c in eval('[' + src[a:src.index('\n]', a)] + ']')}
TITRES = {l['titre']: l for l in json.load(open(T + '/livres.json'))}; H, P = A + '/images/histoires/', T + '/perso/'
# titre, image encadrée, ou décor + personnages
L = [('La princesse qui bâillait', None, 'decor-chateau-brumes', ['solene']), ('La nuit où il plut des lettres', S + '/scene-s05e27.webp', 0, 0), ('Le souffle du dragon enrhumé', None, 'decor-foret-nuit', ['dragon']), ('En route vers les étoiles', None, 'decor-espace', [A + '/eleves/noe.webp', A + '/eleves/zoe.webp']),
     ('Le cœur du volcan', A + '/cartes/ultra/eleve-emma.webp', 0, 0), ('La fabrique de flocons', None, 'decor-foret-hiver', ['flocon']), ('Le roi qui voulait être un soleil', S + '/scene-s02e17.webp', 0, 0), ('La betterave qui peignait la nuit', S + '/scene-m01e17.webp', 0, 0),
     ('La luciole de métal', S + '/scene-s03e10.webp', 0, 0), ('Le pont de cordes', S + '/scene-s06e16.webp', 0, 0), ('Le cheval sur le mur', S + '/scene-s04e19.webp', 0, 0), ('Le trône de cailloux', None, 'decor-village-champignons', ['caillasse']),
     ('Bonjour en dix langues', None, 'decor-scene-fete', [A + '/eleves/aya.webp', A + '/eleves/noe.webp']), ('Le tour du monde d’une goutte', S + '/scene-s05e14.webp', 0, 0)]
SAGA = {'cat': 'saga', 'age': '6', 'titre': 'Le trône de cailloux'}; e = html.escape; css = open(T + '/style.css').read().replace('FONTS', 'file://' + A + '/fonts'); o = ''
for t, im, d, g in L:
    l = TITRES.get(t, SAGA); assert l['titre'] == t; c = CATS[l['cat']]; hero = l['cat'] == 'super-heros'
    corps = f'<div class="cadre"><img src="file://{im}" style="object-position:50% {60 if "scene" in im else 30}%"></div>' if im else f'<img class="fond" src="file://{H}{d}.webp"><div class="voile"></div><div class="gens">' + ''.join(f'<img style="{"height:560px" if x in ("dragon", "flocon", "caillasse") else ""}" src="file://{x if x[0] == "/" else P + x + ".webp"}">' for x in g) + '</div>'
    o += f'<section class="p couv" style="--c:{c[3]};--clair:{c[4]}">{corps}<div class="haut"><span>{e(c[1])}</span><b>{l["age"]} ans</b></div><h1 style="font-size:{92 if len(t) < 26 else 78}px">{e(t)}</h1><div class="bas"><span>La bibliothèque de Riko</span><span>L’école de Riko</span></div></section>'
D = tempfile.mkdtemp(); open(D + '/c.html', 'w').write(f'<!doctype html><meta charset=utf-8><style>{css}</style>{o}')
open(D + '/c.cjs', 'w').write(f"const {{chromium}}=require('playwright');(async()=>{{const n=await chromium.launch(),p=await n.newPage({{viewport:{{width:900,height:1200}}}});await p.goto('file://{D}/c.html');await p.evaluate(()=>document.fonts.ready);let i=0;for(const s of await p.$$('section'))await s.screenshot({{path:`{D}/${{i++}}.png`}});await n.close()}})()")
subprocess.run(['node', D + '/c.cjs'], check=True); os.makedirs(I + '/livres', exist_ok=True)
for i in range(len(L)): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f'{D}/{i}.png', '-vf', 'scale=600:-1:flags=lanczos', '-quality', '84', f'{I}/livres/{i}.webp'], check=True)
# un vrai livre de cuisine de la bibliothèque (planche validée) : sa couverture, une page d'histoire, une page de recette
for n, z in (('menu', '312:413:5:5'), ('menu-histoire', '312:413:325:5'), ('menu-recette', '312:413:5:429')): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', T + '/maquettes/2.jpg', '-vf', f'crop={z},scale=600:-1:flags=lanczos', '-quality', '84', f'{I}/livres/{n}.webp'], check=True)
