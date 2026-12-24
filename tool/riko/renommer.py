"""Remplace le nom « Renardeau » par « Riko » dans les textes visibles et dits. Les noms techniques (classes, fichiers,
identifiants de jeux, canal « Renardeau ») ne changent pas. Relançable sans effet. Les vrais renards des fables restent."""
import glob
import json
import re
from pathlib import Path

R = Path(__file__).resolve().parents[2]
PRECIS = [
    ("Je suis un petit renard très curieux", "Je suis un petit lapin très curieux"),
    ("trois gestes que même un petit renard peut apprendre", "trois gestes que même un petit lapin peut apprendre"),
    ("Une publicité, c'est un renardeau qui te chuchote", "Une publicité, c'est un petit malin qui te chuchote"),
    ("Ce renard-là n'est pas moi, promis !", "Ce renard-là n'est pas de mon école, promis !"),
    ("Chez les Renardeau, ", "Chez les Riko, "),
    ("Le village des Renardeau", "Le village de Riko"),
    ("les Ateliers de Renardeau", "L'école de Riko"),
    ("Les Ateliers de Renardeau", "L'école de Riko"),
    ("Super Renard", "Super Lapin"),
    ("Maître renard", "Conseiller de l'école"),
    ("🦊", "🐰"),
]
TECHNIQUE = {"Renardeau", "Renardeau 3D :"}  # chaînes entières : canal JavaScript et journal


def texte(s):
    for a, b in PRECIS:
        s = s.replace(a, b).replace(a.replace("'", "\\'"), b.replace("'", "\\'"))
    return re.sub(r"\bRenardeau\b(?!3D|\()", "Riko", s)


CHAINE = re.compile(r"//[^\n]*|/\*.*?\*/|'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`", re.S)


def code(p, garder=lambda ligne, chaine: False):
    s = p.read_text()

    def un(m):
        c = m[0]
        if c[:2] in ("//", "/*"):
            return c
        ligne = s[s.rfind("\n", 0, m.start()) + 1:(s.find("\n", m.end()) + 1 or len(s))]
        if garder(ligne, c[1:-1]):
            return c
        return texte(c)
    n = CHAINE.sub(un, s)
    if n != s:
        p.write_text(n)
        print(p.relative_to(R))


def donnees(p):
    s = p.read_text()
    n = texte(s)
    if n != s:
        json.loads(n)
        p.write_text(n)
        print(p.relative_to(R))


if __name__ == "__main__":
    canal = lambda l, c: c in TECHNIQUE and re.search(r"JavaScriptChannel|console|postMessage|window|userAgent", l)
    for p in sorted(R.glob("lib/**/*.dart")):
        code(p, canal)
    for p in sorted(R.glob("jeux-src/**/*.js")):
        if "node_modules" not in p.parts and not p.name.endswith((".test.js", ".bundle.js", "tester.js")):
            code(p, canal)
    for n in ("assets/data/ia-enfants.json", "assets/data/kits.json", "tool/voix/phrases.json"):
        donnees(R / n)
