"""images.py <début> <fin> : télécharge les images dont un lien signé (get_project_document, projet Lovable des images)
figure dans l'historique de la session, les range en WebP, met les versions corrigées par-dessus, puis liste ce qui manque."""
import re, shutil, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; a, b = int(sys.argv[1]), int(sys.argv[2])
noms = [n for n in (Path(__file__).parent / "images-187-200.txt").read_text().split() if a <= int(n.split("-")[1]) <= b]
D = R / "build/telechargees"; D.mkdir(parents=True, exist_ok=True); urls = {}
for f in Path.home().joinpath(".claude/projects").rglob("*.jsonl"):
    for u in re.findall(r'https://lovable-assets[^"\\\s]+(?:\\u0026[^"\\\s]+)*', f.read_text(errors="ignore")):
        u = u.replace("\\u0026", "&"); n = re.search(r"/media/images/([^?]+)\.png", u); d = re.search(r"X-Amz-Date=(\w+)", u)
        if n and d and n[1] in noms and (n[1] not in urls or d[1] > urls[n[1]][0]): urls[n[1]] = (d[1], u)
for n, (_, u) in urls.items():
    p = D / f"{n}.png"
    if not p.exists() and subprocess.run(["curl", "-sfL", "-o", str(p), u]).returncode: print("échec", n); p.unlink(missing_ok=True)
pris = [str(D / f"{n}.png") for n in noms if (D / f"{n}.png").exists()]
if pris: subprocess.run([sys.executable, str(R / "tool/lecon-video/images.py"), "placer", *pris], check=True, stdout=subprocess.DEVNULL)
manque = []
for n in noms:
    cible = R / "build/lecon-video" / n.split("-")[1] / "images" / f"{n}.webp"; c = R / "tool/lecon-video/images-corrigees" / f"{n}.webp"
    if c.exists(): cible.parent.mkdir(parents=True, exist_ok=True); shutil.copy(c, cible)
    if not cible.exists(): manque.append(n)
print("manque :", " ".join(manque) or "rien")
