#!/usr/bin/env python3
"""Vidéo de présentation de l'application Renardeau (format vertical 1080×1920, 25 i/s).

Montage fait uniquement avec ce qui existe déjà dans le dépôt, sans aucun service payant :
  - captures des vrais écrans (tool/captures_test.dart → captures/*.png) ;
  - captures des scènes 3D et des jeux (jeux-src/tester.js → jeux-src/captures-test/*.png) ;
  - illustrations des leçons, poses de Renardeau, voix enregistrées et musique (assets/).
  - un extrait de la vidéo d'une leçon (videos/cours-07.mp4, faite par faire_videos.py), s'il existe.

Usage : python3 tool/videos/presentation.py  →  videos/presentation-renardeau.mp4
"""
import math
import random
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = Path(__file__).resolve().parents[2]
W, H, FPS = 1080, 1920, 25
SORTIE = R / "videos" / "presentation-renardeau.mp4"
POLICE = str(R / "assets/fonts/Baloo2-800.ttf")
POLICE2 = str(R / "assets/fonts/Nunito-800.ttf")
ORANGE, BLEU, CREME, NUIT = (232, 115, 26), (34, 84, 184), (255, 246, 232), (28, 34, 52)
VOIX = R / "assets/voix"


def police(t, gras=True):
    return ImageFont.truetype(POLICE if gras else POLICE2, t)


def img(p):
    return Image.open(p).convert("RGBA")


def duree(mp3):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]))


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def rebond(x):
    """0 → 1 avec un petit dépassement (pop)."""
    x = max(0.0, min(1.0, x))
    return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 if x < 1 else 1.0


def degrade(c1, c2):
    g = Image.new("RGB", (1, 256))
    for y in range(256):
        k = y / 255
        g.putpixel((0, y), tuple(int(c1[i] * (1 - k) + c2[i] * k) for i in range(3)))
    return g.resize((W, H))


FONDS = {
    "orange": degrade((255, 196, 120), (232, 115, 26)),
    "bleu": degrade((150, 200, 255), (34, 84, 184)),
    "vert": degrade((170, 230, 170), (40, 140, 90)),
    "violet": degrade((215, 190, 255), (110, 70, 190)),
    "creme": degrade((255, 250, 240), (255, 222, 180)),
}


def texte_centre(d, y, txt, taille, couleur=(255, 255, 255), ombre=True, gras=True, larg_max=W - 120):
    f = police(taille, gras)
    lignes, cur = [], ""
    for mot in txt.split():
        essai = (cur + " " + mot).strip()
        if d.textlength(essai, font=f) > larg_max and cur:
            lignes.append(cur)
            cur = mot
        else:
            cur = essai
    lignes.append(cur)
    for i, l in enumerate(lignes):
        x = (W - d.textlength(l, font=f)) / 2
        yy = y + i * int(taille * 1.15)
        if ombre:
            d.text((x + 3, yy + 4), l, font=f, fill=(0, 0, 0, 90))
        d.text((x, yy), l, font=f, fill=couleur)
    return y + len(lignes) * int(taille * 1.15)


def bandeau(im, txt, t, y=130, couleur=ORANGE):
    """Titre en pastille qui arrive en rebondissant."""
    k = rebond(t / 0.5)
    if k <= 0.01:
        return
    f = police(64)
    d0 = ImageDraw.Draw(im)
    lignes = []
    cur = ""
    for mot in txt.split():
        essai = (cur + " " + mot).strip()
        if d0.textlength(essai, font=f) > W - 200 and cur:
            lignes.append(cur)
            cur = mot
        else:
            cur = essai
    lignes.append(cur)
    lw = max(d0.textlength(l, font=f) for l in lignes) + 80
    lh = len(lignes) * 76 + 40
    calque = Image.new("RGBA", (int(lw), lh), (0, 0, 0, 0))
    d = ImageDraw.Draw(calque)
    d.rounded_rectangle((0, 0, lw - 1, lh - 1), radius=40, fill=(255, 255, 255, 245))
    for i, l in enumerate(lignes):
        d.text(((lw - d.textlength(l, font=f)) / 2, 14 + i * 76), l, font=f, fill=couleur)
    s = max(0.05, k)
    calque = calque.resize((max(1, int(lw * s)), max(1, int(lh * s))))
    im.alpha_composite(calque, (int((W - calque.width) / 2), int(y + (lh - calque.height) / 2)))


def telephone(ecran, t, duree_s, y0=330, largeur=760, hauteur=1420, pan=True):
    """Écran de téléphone : la capture défile doucement de haut en bas."""
    cadre = Image.new("RGBA", (largeur + 40, hauteur + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(cadre)
    d.rounded_rectangle((0, 0, largeur + 39, hauteur + 39), radius=70, fill=NUIT)
    sc = ecran.resize((largeur, int(ecran.height * largeur / ecran.width)))
    debord = max(0, sc.height - hauteur)
    k = ease((t - 0.8) / max(0.1, duree_s - 1.6)) if pan else 0
    vue = sc.crop((0, int(debord * k), largeur, int(debord * k) + hauteur))
    masque = Image.new("L", (largeur, hauteur), 0)
    ImageDraw.Draw(masque).rounded_rectangle((0, 0, largeur - 1, hauteur - 1), radius=52, fill=255)
    cadre.paste(vue, (20, 20), masque)
    ombre = Image.new("RGBA", (cadre.width + 80, cadre.height + 80), (0, 0, 0, 0))
    ImageDraw.Draw(ombre).rounded_rectangle((40, 50, cadre.width + 40, cadre.height + 50), radius=80, fill=(0, 0, 0, 110))
    ombre = ombre.filter(ImageFilter.GaussianBlur(24))
    entree = ease(t / 0.6)
    y = int(y0 + (1 - entree) * 400)
    return ombre, cadre, y


def poser_telephone(im, ecran, t, d, **kw):
    ombre, cadre, y = telephone(ecran, t, d, **kw)
    x = (W - cadre.width) // 2
    im.alpha_composite(ombre, (x - 40, y - 40))
    im.alpha_composite(cadre, (x, y))


def renardeau(im, pose, t, x, y, taille, saut=True):
    r = img(R / f"assets/renardeau/renardeau-{pose}.webp")
    r = r.resize((taille, int(r.height * taille / r.width)))
    k = rebond(t / 0.6)
    if k <= 0.02:
        return
    r = r.resize((max(1, int(r.width * k)), max(1, int(r.height * k))))
    dy = -abs(math.sin(t * 3.2)) * 22 if saut else 0
    im.alpha_composite(r, (int(x - r.width / 2), int(y - r.height + dy)))


def confettis(im, t, graine=3):
    rnd = random.Random(graine)
    d = ImageDraw.Draw(im)
    for _ in range(90):
        x0, v, c = rnd.uniform(0, W), rnd.uniform(250, 520), rnd.choice([ORANGE, BLEU, (60, 180, 90), (250, 200, 40), (220, 70, 120)])
        y = -40 + v * t
        x = x0 + 30 * math.sin(t * 3 + x0)
        if y < H:
            a = t * 4 + x0
            d.polygon([(x + 14 * math.cos(a), y + 14 * math.sin(a)), (x - 14 * math.cos(a), y - 14 * math.sin(a)), (x + 6 * math.sin(a), y - 6 * math.cos(a))], fill=c)


# ---------------------------------------------------------------- scènes
CAP = R / "captures"
CAPJ = R / "jeux-src/captures-test"


def capture(nom):
    p = CAP / nom
    return img(p) if p.exists() else None


def capj(nom):
    p = CAPJ / f"{nom}.png"
    return img(p) if p.exists() else None


def sc_titre(t, d):
    im = FONDS["orange"].copy().convert("RGBA")
    dr = ImageDraw.Draw(im)
    for i in range(14):  # rayons de soleil qui tournent
        a = t * 0.25 + i * math.pi / 7
        dr.polygon([(W / 2, 760), (W / 2 + 1600 * math.cos(a), 760 + 1600 * math.sin(a)), (W / 2 + 1600 * math.cos(a + 0.14), 760 + 1600 * math.sin(a + 0.14))], fill=(255, 220, 160, 60))
    renardeau(im, "applaudit", t, W / 2, 1300, 760)
    if t > 0.7:
        k = rebond((t - 0.7) / 0.5)
        f = police(int(170 * k) or 1)
        txt = "Renardeau"
        x = (W - dr.textlength(txt, font=f)) / 2
        dr.text((x + 5, 1360 + 7), txt, font=f, fill=(120, 50, 0, 120))
        dr.text((x, 1360), txt, font=f, fill=(255, 255, 255))
    if t > 1.4:
        texte_centre(dr, 1580, "Apprendre en s'amusant, du CP à la 3e", 54)
    return im


def sc_ecran(fond, titre, ecran, pose=None, pan=True):
    def f(t, d):
        im = FONDS[fond].copy().convert("RGBA")
        if ecran is not None:
            poser_telephone(im, ecran, t, d, pan=pan)
        bandeau(im, titre, t)
        if pose:
            renardeau(im, pose, t - 0.4, 175, H - 30, 300)
        return im
    return f


def sc_matieres(t, d):
    im = FONDS["vert"].copy().convert("RGBA")
    bandeau(im, "296 leçons · 11 matières", t, couleur=(40, 140, 90))
    matieres = [("ia", 7, "I.A."), ("maths", 101, "Maths"), ("francais", 60, "Français"), ("anglais", 80, "Anglais"), ("histoire", 120, "Histoire"),
                ("espagnol", 180, "Espagnol"), ("biologie", 200, "Vivant"), ("chimie", 225, "Matière"), ("emc", 245, "Civique"), ("art", 262, "Art"), ("techno", 283, "Techno"), ("histoire", 140, "Monde")]
    dr = ImageDraw.Draw(im)
    cw, ch = 316, 210
    for i, (dos, num, nom) in enumerate(matieres):
        p = R / f"assets/images/{dos}/cours-{num}.webp"
        if not p.exists():
            cands = sorted((R / f"assets/images/{dos}").glob("*.webp"))
            if not cands:
                continue
            p = cands[0]
        k = rebond((t - 0.3 - i * 0.18) / 0.5)
        if k <= 0.02:
            continue
        c = img(p).resize((cw, ch))
        m = Image.new("L", (cw, ch), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, cw - 1, ch - 1), radius=34, fill=255)
        carte = Image.new("RGBA", (cw, ch + 70), (0, 0, 0, 0))
        carte.paste(c, (0, 0), m)
        cd = ImageDraw.Draw(carte)
        f = police(40)
        lw = cd.textlength(nom, font=f) + 44
        cd.rounded_rectangle(((cw - lw) / 2, ch - 30, (cw + lw) / 2, ch + 30), radius=28, fill=(255, 255, 255))
        cd.text(((cw - cd.textlength(nom, font=f)) / 2, ch - 28), nom, font=f, fill=(40, 140, 90))
        carte = carte.resize((max(1, int(cw * k)), max(1, int((ch + 70) * k))))
        col, lig = i % 3, i // 3
        cx, cy = 190 + col * 350, 470 + lig * 330
        im.alpha_composite(carte, (int(cx - carte.width / 2), int(cy - carte.height / 2)))
    return im


def sc_video_lecon(frames):
    def f(t, d):
        im = FONDS["bleu"].copy().convert("RGBA")
        i = min(len(frames) - 1, int(t * FPS)) if frames else 0
        ecran = img(frames[i]) if frames else capture("06-activite.png")
        poser_telephone(im, ecran, t, d, pan=False, y0=330, largeur=760, hauteur=1350)
        bandeau(im, "Chaque leçon en dessin animé", t, couleur=BLEU)
        return im
    return f


def sc_jeux(images):
    def f(t, d):
        im = FONDS["violet"].copy().convert("RGBA")
        bandeau(im, "Des jeux en 3D à débloquer", t, couleur=(110, 70, 190))
        if images:
            par = d / len(images)
            i = min(len(images) - 1, int(t / par))
            tt = t - i * par
            ecran = images[i]
            ombre, cadre, y = telephone(ecran, 1.0, 2, pan=False, largeur=740, hauteur=1400)
            glisse = ease(tt / 0.35)
            x = int((W - cadre.width) / 2 + (1 - glisse) * W * 0.9)
            im.alpha_composite(ombre, (x - 40, 330 - 40))
            im.alpha_composite(cadre, (x, 330))
        renardeau(im, "eleve-marche", t - 0.3, 170, H - 30, 300)
        return im
    return f


def sc_fin(t, d):
    im = FONDS["orange"].copy().convert("RGBA")
    confettis(im, t)
    renardeau(im, "eleve-trophee", t, W / 2, 1250, 700)
    dr = ImageDraw.Draw(im)
    if t > 0.6:
        k = rebond((t - 0.6) / 0.5)
        f = police(int(150 * k) or 1)
        x = (W - dr.textlength("Renardeau", font=f)) / 2
        dr.text((x + 5, 1310), "Renardeau", font=f, fill=(120, 50, 0, 120))
        dr.text((x, 1303), "Renardeau", font=f, fill=(255, 255, 255))
    if t > 1.2:
        y = texte_centre(dr, 1510, "Cours, vidéos et jeux 3D", 64)
        texte_centre(dr, y + 10, "L'I.A. toujours avec un adulte", 50, gras=False)
    return im


# ---------------------------------------------------------------- montage
def main():
    tmp = Path(tempfile.mkdtemp(prefix="presentation-"))
    frames = []
    mp4 = R / "videos/cours-07.mp4"
    if mp4.exists():  # 7 s de la vidéo de la leçon 7, à partir de la 6e seconde
        subprocess.run(["ffmpeg", "-v", "error", "-ss", "6", "-t", "7", "-i", str(mp4), "-vf", f"fps={FPS}", str(tmp / "v%04d.png")], check=True)
        frames = sorted(tmp.glob("v*.png"))
    jeux = [x for x in (capj(n) for n in ["kart-partie", "fruits-partie", "globe-partie", "caravelle-partie", "chateau-partie", "montgolfiere-anglais-partie", "kart", "fruits", "globe"]) if x is not None][:6]

    # (fonction, durée, voix ou None) — la durée suit la voix quand il y en a une
    plan = [
        (sc_titre, None, "intro"),
        (sc_ecran("creme", "Coucou, moi c'est Renardeau !", capture("01-bienvenue.png"), pan=False), None, "page-01"),
        (sc_ecran("orange", "Renardeau au centre de l'accueil", capture("03-accueil.png")), None, "page-04"),
        (sc_ecran("bleu", "Il te fait la visite en 3D", capj("scene-partie") or capj("scene"), pan=False), 3.6, None),
        (sc_matieres, 5.0, None),
        (sc_ecran("vert", "Mon école en 3D", capj("carte-partie") or capj("carte") or capture("04-activites.png"), pan=False), 3.4, None),
        (sc_ecran("bleu", "Renardeau lit chaque leçon", capture("06-activite.png"), pose="lecture"), None, "cours-07"),
        (sc_video_lecon(frames), 7.0, None),
        (sc_ecran("violet", "Le circuit des jeux", capj("circuit-portrait") or capj("circuit-partie") or capture("05-jeux.png"), pan=False), None, "jeux-intro"),
        (sc_jeux(jeux), 2.0 * max(1, len(jeux)), None),
        (sc_ecran("vert", "Du CP à la 3e", capture("08-ma-classe.png"), pose="eleve-livre"), 3.6, None),
        (sc_ecran("creme", "L'I.A., toujours avec un adulte", capture("09-parents.png"), pose="famille"), None, "page-03"),
        (sc_fin, None, "diplome"),
    ]
    scenes, voix, t0 = [], [], 0.0
    for fn, dur, v in plan:
        if v:
            dur = duree(VOIX / f"{v}.mp3") + 1.2
            voix.append((t0 + 0.5, VOIX / f"{v}.mp3"))
        scenes.append((fn, dur))
        t0 += dur
    total = t0
    print(f"durée {total:.1f} s, {len(scenes)} scènes, {len(jeux)} jeux, extrait de leçon : {bool(frames)}")

    muet = tmp / "muet.mp4"
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", str(muet)], stdin=subprocess.PIPE)
    n = 0
    for fn, dur in scenes:
        for k in range(int(round(dur * FPS))):
            t = k / FPS
            im = fn(t, dur)
            # fondu au noir de 0,2 s entre les scènes
            a = min(1.0, t / 0.2, (dur - t) / 0.2)
            if a < 1:
                im = Image.blend(Image.new("RGBA", (W, H), (255, 255, 255, 255)), im, max(0.0, a))
            ff.stdin.write(im.convert("RGB").tobytes())
            n += 1
    ff.stdin.close()
    ff.wait()

    # bande-son : musique douce en fond (baissée sous la voix) + voix de Renardeau
    entrees = ["-i", str(muet), "-stream_loop", "-1", "-i", str(VOIX / "musique.mp3")]
    filtres = [f"[1:a]atrim=0:{total:.2f},volume=0.16,afade=t=in:d=1,afade=t=out:st={total - 2:.2f}:d=2[mus]"]
    etiquettes = ["[mus]"]
    for i, (debut, f) in enumerate(voix):
        entrees += ["-i", str(f)]
        filtres.append(f"[{i + 2}:a]adelay={int(debut * 1000)}:all=1,volume=1.6[v{i}]")
        etiquettes.append(f"[v{i}]")
    filtres.append("".join(etiquettes) + f"amix=inputs={len(etiquettes)}:duration=first:normalize=0,alimiter=limit=0.95[a]")
    SORTIE.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *entrees, "-filter_complex", ";".join(filtres), "-map", "0:v", "-map", "[a]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.2f}", "-movflags", "+faststart", str(SORTIE)], check=True)
    print(f"vidéo {SORTIE} ({n} images)")


if __name__ == "__main__":
    main()
