"""Les mini-jeux de la cantine, repris de FoodEatUp Game (même propriétaire) : passés au tutoiement, sans aucun appel réseau.
    python3 jeux.py <dépôt stockvisionai>/public/feu-game"""
import os, re, shutil, sys
SRC = sys.argv[1]; R = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/cantine/jeux/'
JEUX = 'panier-malin pizza-creator crepe-party atelier-patisserie potager-du-chef recette-secrete devine-le-vegefruit poke-bowl-art'.split()
TU = {'vos clients': 'tes clients', 'Maintenez': 'Maintiens', 'maintenez': 'maintiens', 'Remettez': 'Remets', 'remettez': 'remets', 'mettez': 'mets', 'Mettez': 'Mets', 'Appuyez': 'Appuie', 'appuyez': 'appuie', 'Essayez': 'Essaie', 'essayez': 'essaie', 'Tenez': 'Tiens', 'Jetez': 'Jette', 'Pelez': 'Pèle', 'Levez': 'Lève', 'Choisissez': 'Choisis', 'choisissez': 'choisis', 'Remplissez': 'Remplis', 'remplissez': 'remplis', 'Finissez': 'Finis', 'Garnissez': 'Garnis', 'garnissez': 'garnis', 'Lisez': 'Lis', 'prenez': 'prends', 'Prenez': 'Prends', 'servez': 'sers', 'Servez': 'Sers', 'Sortez': 'Sors', 'Faites': 'Fais', 'faites': 'fais', 'Écrivez': 'Écris', 'écrivez': 'écris',
      'Repérez': 'Repère', 'voulez-vous': 'veux-tu', 'Vous avez': 'Tu as', 'vous avez': 'tu as', 'vous pensez': 'tu penses', 'vous laisse': 'te laisse', "s\\'il vous plaît": "s\\'il te plaît", 'Vous êtes': 'Tu es', 'votre recette': 'ta recette', 'votre propre recette': 'ta propre recette', 'votre liste': 'ta liste', 'votre pizza': 'ta pizza', 'votre crêpe': 'ta crêpe', 'votre bol': 'ton bol', 'la vôtre': 'la tienne', 'le vôtre': 'le tien', 'Votre record': 'Ton record', 'relâchez': 'relâche', 'Relâchez': 'Relâche'}
def tutoie(js):
    for a, b in sorted(TU.items(), key=lambda x: -len(x[0])): js = re.sub(r'(?<![A-Za-zÀ-ÿ])' + re.escape(a) + r'(?![A-Za-zÀ-ÿ])', lambda m: b, js)
    # les verbes en -er : « Touchez » devient « Touche »
    return re.sub(r"(?<![A-Za-zÀ-ÿ])(?!Assez|assez|chez|Chez|nez|rez|riz|gaz)([A-Za-zÀ-ÿ]{2,})ez(?![A-Za-zÀ-ÿ])", r'\1e', js)
shutil.rmtree(R, ignore_errors=True); os.makedirs(R + 'games')
for f in ('play.html', 'sdk.css'): shutil.copy(f'{SRC}/{f}', R)
shutil.copytree(SRC + '/fonts', R + 'fonts')
s = tutoie(open(SRC + '/sdk.js', encoding='utf-8').read())
i, j = s.index('    debut: function (slug) {'), s.index("  /* ---------- Outils de dessin")
s = s[:i] + "    debut: function () {}, fin: function () { return Promise.resolve(null); } // rien ne quitte le téléphone\n  };\n\n" + s[j:]
s = s.replace("try { if (window.parent && window.parent !== window) window.parent.postMessage(m, '*'); } catch (e) {}", "try { if (window.Renardeau) window.Renardeau.postMessage(JSON.stringify(m)); } catch (e) {}")
s = re.sub(r"\n\s*try \{ if \(window\.FeuGameHost.*", '', s)
s = s.replace("if (q.get('retour')) { try { window.top.location.href = q.get('retour'); } catch (e) { location.href = q.get('retour'); } } else moi.accueil();", '').replace('Voir les autres jeux', 'Retour à la cantine')
s = s.replace("p.accueil(); requestAnimationFrame(p._boucle);", "p.accueil(); window.dormir = function (dort) { if (dort) p.pause(); }; requestAnimationFrame(p._boucle);")
s = re.sub(r"    api: q\.get\('api'\) \|\| '',\n    jeton: q\.get\('r'\) \|\| '',\n    partie: null,\n", '', s)
s = re.sub(r'(function voix\([^)]*\) \{)', r'\1 return; /* la voix de Riko est donnée par l\'application */', s)
assert 'fetch(' not in s and 'http' not in s.replace('http-equiv', ''), 'appel réseau'
open(R + 'sdk.js', 'w', encoding='utf-8').write(s)
h = open(R + 'play.html', encoding='utf-8').read().replace('FoodEatUp Game', 'La cantine FoodEatUp'); open(R + 'play.html', 'w', encoding='utf-8').write(h)
for g in JEUX:
    os.makedirs(R + 'games/' + g); js = tutoie(open(f'{SRC}/games/{g}/game.js', encoding='utf-8').read()); assert 'fetch(' not in js and 'http' not in js, g
    open(f'{R}games/{g}/game.js', 'w', encoding='utf-8').write(js); shutil.copy(f'{SRC}/games/{g}/cover.webp', f'{R}games/{g}/')
    if os.path.isdir(f'{SRC}/games/{g}/img'): shutil.copytree(f'{SRC}/games/{g}/img', f'{R}games/{g}/img')
    if os.path.exists(f'{SRC}/games/{g}/musique.mp3'): shutil.copy(f'{SRC}/games/{g}/musique.mp3', f'{R}games/{g}/')
    r = sorted(set(re.findall(r"[^'\n]*\b(?:[Vv]ous|[Vv]otre|[Vv]os|[a-zàé]+ez)\b[^'\n]*", js))); print(g, [x[:90] for x in r])
