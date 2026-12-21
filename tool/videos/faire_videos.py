# -*- coding: utf-8 -*-
"""Vidéos animées des leçons de Renardeau (MP4 vertical 720 × 1280, 25 i/s).

Chaque vidéo raconte une leçon de assets/data/ia-enfants.json :
1. titre : Renardeau (image officielle) arrive en sautillant, le titre rebondit ;
2. récit : l'illustration de la leçon bouge doucement (zoom et glissement),
   Renardeau sautille quand il parle, la voix enregistrée du cours
   (assets/voix/cours-NNN.mp3) est sous-titrée phrase par phrase et les mots
   importants de l'explication rebondissent à l'écran ;
3. « Le savais-tu ? » ;
4. « À toi de jouer ! ».
Feuilles qui tombent et lucioles sont dessinées ; la petite musique de
l'application joue en fond, très bas. Rien n'est téléchargé.

Usage :
  python3 tool/videos/faire_videos.py 127 128 …      # des leçons précises
  python3 tool/videos/faire_videos.py --suivantes 20 # les 20 prochaines sans vidéo
  python3 tool/videos/faire_videos.py --suivantes 20 --sans-image # avec la carte « J'apprends » si l'image manque
Sortie : videos/cours-NNN.mp4 (dossier ignoré par git) et videos/fait.json.
"""
import json
import math
import random
import re
import subprocess
import sys
import pathlib

from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = pathlib.Path(__file__).resolve().parents[2]
SORTIE = R / "videos"
L, H, FPS = 720, 1280, 25
INTRO, SAVAIS, FIN = 2.6, 5.5, 3.5
FONT_T = str(R / "assets/fonts/Baloo2-800.ttf")
FONT_X = str(R / "assets/fonts/Nunito-800.ttf")
ENCRE = (35, 50, 74)
OR = (242, 179, 61)
PAPIER = (255, 240, 194)


def hexa(c):
    c = c.lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def police(f, t, cache={}):
    if (f, t) not in cache:
        cache[(f, t)] = ImageFont.truetype(f, t)
    return cache[(f, t)]


def propre(s):
    return re.sub(r"<[^>]+>", "", s).replace("\u00a0", " ").strip()


def phrases(texte):
    m = [x.strip() for x in re.findall(r"[^.!?…]+[.!?…]*\s*", propre(texte)) if x.strip()]
    return m or [propre(texte)]


def mots_cles(expl, n=6):
    vus = []
    for m in re.findall(r"<b>(.*?)</b>", expl):
        m = m.strip()
        if len(m) <= 26 and m not in vus:
            vus.append(m)
        if len(vus) == n:
            break
    return vus


def duree(mp3):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)], capture_output=True, text=True).stdout.strip()
    return float(out) if out else None


def couper(texte, fnt, largeur, draw):
    lignes, cur = [], ""
    for mot in texte.split():
        essai = (cur + " " + mot).strip()
        if draw.textlength(essai, font=fnt) <= largeur:
            cur = essai
        else:
            if cur:
                lignes.append(cur)
            cur = mot
    if cur:
        lignes.append(cur)
    return lignes


def ease_back(x, s=1.70158):
    x = min(max(x, 0), 1) - 1
    return x * x * ((s + 1) * x + s) + 1


def ease_elastic(x):
    x = min(max(x, 0), 1)
    if x in (0, 1):
        return x
    return 2 ** (-10 * x) * math.sin((x * 10 - .75) * (2 * math.pi) / 3) + 1


def bulle(draw, box, fond, bord, rayon=28, epaisseur=5):
    draw.rounded_rectangle(box, rayon, fill=fond, outline=bord, width=epaisseur)


class Video:
    def __init__(self, a, chap):
        self.a, self.chap = a, chap
        self.coul = hexa(chap["couleur"])
        self.clair = hexa(chap["clair"])
        self.mp3 = R / f"assets/voix/cours-{a['num']:02d}.mp3"
        self.parole = (a["bulle"] + " " + a.get("voix", "")).strip()
        self.recit = (duree(self.mp3) + .6) if self.mp3.exists() else max(4, len(self.parole) / 14)
        self.total = INTRO + self.recit + SAVAIS + FIN
        self.phr = phrases(self.parole)
        self.mots = mots_cles(a["explication"])
        self.renards = {}
        img = R / a["image"] if a.get("image") else None
        self.fond = Image.open(img).convert("RGB") if img and img.exists() else None
        hasard = random.Random(a["num"])
        self.feuilles = [(hasard.random(), hasard.random(), .5 + hasard.random(), hasard.randrange(3)) for _ in range(16)]
        self.lucioles = [(hasard.random(), hasard.random(), hasard.random()) for _ in range(9)]

    def renard(self, pose, h):
        cle = (pose, int(h))
        if cle not in self.renards:
            im = Image.open(R / f"assets/renardeau/renardeau-{pose}.webp").convert("RGBA")
            self.renards[cle] = im.resize((int(im.width * h / im.height), int(h)), Image.LANCZOS)
        return self.renards[cle]

    def coller_renard(self, cadre, pose, h, cx, bas, t, parle):
        im = self.renard(pose, h)
        saut = abs(math.sin(t * 9)) * 16 if parle else math.sin(t * 2) * 5
        ecrase = 1 + (math.sin(t * 18) * .03 if parle else 0)
        angle = math.sin(t * 2.6) * (3 if parle else 1.6)
        im = im.resize((int(im.width * (2 - ecrase)), int(im.height * ecrase)))
        im = im.rotate(angle, resample=Image.BICUBIC, expand=True)
        ombre = Image.new("RGBA", cadre.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ombre)
        lw = im.width * .55 * (1 - saut / 120)
        d.ellipse((cx - lw / 2, bas - 14, cx + lw / 2, bas + 10), fill=(0, 0, 0, 70))
        cadre.alpha_composite(ombre.filter(ImageFilter.GaussianBlur(6)))
        cadre.alpha_composite(im, (int(cx - im.width / 2), int(bas - im.height - saut)))

    def decor(self, cadre, t):
        d = ImageDraw.Draw(cadre, "RGBA")
        teintes = [(232, 115, 26), (242, 179, 61), (192, 57, 43)]
        for (x, y0, v, c) in self.feuilles:
            y = ((y0 + t * v * .07) % 1.0) * (H + 60) - 30
            px = x * L + math.sin(t * 1.3 + x * 10) * 26
            a = math.sin(t * 2 + x * 6) * 1.2
            dx, dy = math.cos(a) * 13, math.sin(a) * 13
            d.ellipse((px - 13, y - 6, px + 13, y + 6), fill=teintes[c] + (215,))
            d.line((px - dx, y - dy, px + dx, y + dy), fill=(120, 60, 20, 160), width=2)
        for (x, y, p) in self.lucioles:
            lum = (math.sin(t * 3 + p * 6) + 1) / 2
            px, py = x * L + math.sin(t + p * 9) * 18, y * H * .6 + math.cos(t * .9 + p * 5) * 14
            d.ellipse((px - 12, py - 12, px + 12, py + 12), fill=(255, 243, 160, int(28 * lum)))
            d.ellipse((px - 4, py - 4, px + 4, py + 4), fill=(255, 247, 194, int(60 + 110 * lum)))

    def degrade(self):
        haut, bas = self.coul, tuple(int(c * .55) for c in self.coul)
        g = Image.new("RGBA", (1, H))
        for y in range(H):
            k = y / H
            g.putpixel((0, y), tuple(int(haut[i] * (1 - k) + bas[i] * k) for i in range(3)) + (255,))
        return g.resize((L, H))

    def fond_anime(self, t):
        k = min(max((t - INTRO) / (self.recit + SAVAIS), 0), 1)
        k = k * k * (3 - 2 * k)
        cadre = self._degrade.copy()
        if self.fond is not None:
            # illustration en haut (60 % de l'écran), caméra lente
            zone_h = int(H * .62)
            echelle = max(L / self.fond.width, zone_h / self.fond.height) * (1.1 + .16 * k)
            w, h = int(self.fond.width * echelle), int(self.fond.height * echelle)
            im = self.fond.resize((w, h), Image.BILINEAR)
            ox = int((w - L) * (.2 + .6 * k))
            oy = int((h - zone_h) * (.3 + .4 * k))
            cadre.paste(im.crop((ox, oy, ox + L, oy + zone_h)), (0, 0))
            fondu = Image.new("RGBA", (L, 160))
            for y in range(160):
                fondu.paste(self.coul + (int(255 * y / 160),), (0, y, L, y + 1))
            cadre.alpha_composite(fondu, (0, zone_h - 160))
        else:
            # leçon sans illustration : une grande carte « J'apprends » qui respire doucement
            d = ImageDraw.Draw(cadre, "RGBA")
            gonfle = 1 + .015 * math.sin(t * 1.6)
            lw, lh = (L - 90) * gonfle, 520 * gonfle
            x0, y0 = (L - lw) / 2, 140 + (520 - lh) / 2
            bulle(d, (x0, y0, x0 + lw, y0 + lh), (255, 255, 255, 238), self.clair + (255,), 44, 8)
            f = police(FONT_T, 34)
            w = d.textlength("J'apprends", font=f)
            bulle(d, ((L - w) / 2 - 24, y0 - 26, (L + w) / 2 + 24, y0 + 30), self.coul + (255,), (0, 0, 0, 0), 26, 0)
            d.text(((L - w) / 2, y0 - 24), "J'apprends", font=f, fill=(255, 255, 255))
            y = self.texte_centre(d, self.a["titre"], y0 + 62, police(FONT_T, 58), self.coul, largeur=lw - 90, ombre=False)
            self.texte_centre(d, self.a.get("apprendre", ""), y + 26, police(FONT_X, 40), ENCRE, largeur=lw - 110, ombre=False)
        return cadre

    def texte_centre(self, d, texte, y, fnt, coul, largeur=L - 80, ombre=True, interligne=1.12):
        lignes = couper(texte, fnt, largeur, d)
        for i, l in enumerate(lignes):
            w = d.textlength(l, font=fnt)
            yy = y + i * fnt.size * interligne
            if ombre:
                d.text(((L - w) / 2 + 3, yy + 4), l, font=fnt, fill=(0, 0, 0, 90))
            d.text(((L - w) / 2, yy), l, font=fnt, fill=coul)
        return y + len(lignes) * fnt.size * interligne

    def image(self, t):
        a = self.a
        if t < INTRO:
            cadre = self._degrade.copy()
            self.decor(cadre, t)
            d = ImageDraw.Draw(cadre, "RGBA")
            k = ease_elastic(t / 1.2)
            pastille = f"Chapitre {self.chap['n']} · {self.chap.get('classe', '')}".strip(" ·")
            f = police(FONT_T, 34)
            w = d.textlength(pastille, font=f)
            bulle(d, ((L - w) / 2 - 22, 170, (L + w) / 2 + 22, 228), (255, 255, 255, 235), self.coul, 26, 3)
            d.text(((L - w) / 2, 172), pastille, font=f, fill=self.coul)
            titre = Image.new("RGBA", (L, 420), (0, 0, 0, 0))
            self.texte_centre(ImageDraw.Draw(titre), a["titre"], 10, police(FONT_T, 74), (255, 255, 255))
            s = .4 + .6 * k
            titre = titre.resize((max(1, int(L * s)), max(1, int(420 * s))))
            cadre.alpha_composite(titre, (int((L - titre.width) / 2), int(260 + (420 - titre.height) / 2)))
            monte = ease_back((t - .3) / 1.2)
            self.coller_renard(cadre, "applaudit", 560, L / 2, H - 40 + (1 - monte) * 600, t, t > 1.2)
            return cadre
        if t < INTRO + self.recit:
            cadre = self.fond_anime(t)
            self.decor(cadre, t)
            d = ImageDraw.Draw(cadre, "RGBA")
            k = (t - INTRO) / self.recit
            # mots importants
            for i, m in enumerate(self.mots):
                debut = INTRO + self.recit * (.3 + .6 * i / max(1, len(self.mots)))
                if t < debut:
                    continue
                e = ease_elastic((t - debut) / .7)
                f = police(FONT_T, int(40 * max(.05, e)))
                w = d.textlength(m, font=f)
                x = L - w - (48 if i % 2 == 0 else 96)
                y = 690 + i * 68 + math.sin(t * 2 + i) * 5
                fond = OR if i % 3 == 0 else ((255, 255, 255) if i % 3 == 1 else self.clair)
                bulle(d, (x - 18, y - 4, x + w + 18, y + f.size * 1.25), fond + (245,), (0, 0, 0, 0), 22, 0)
                d.text((x, y - f.size * .08), m, font=f, fill=ENCRE if i % 3 == 0 else self.coul)
            # Renardeau qui parle
            entre = ease_back((t - INTRO) / .8)
            self.coller_renard(cadre, a["pose"], 380, 150 - (1 - entre) * 300, 1060, t, k < .98)
            # sous-titre
            longueurs = [len(p) for p in self.phr]
            tot, cumul, idx = sum(longueurs), 0, 0
            for idx, l in enumerate(longueurs):
                cumul += l
                if k * tot <= cumul:
                    break
            f = police(FONT_X, 38)
            lignes = couper(self.phr[idx], f, L - 120, d)
            hb = len(lignes) * 48 + 36
            bulle(d, (30, H - 40 - hb, L - 30, H - 40), (255, 255, 255, 250), self.coul, 30, 6)
            for i, l in enumerate(lignes):
                w = d.textlength(l, font=f)
                d.text(((L - w) / 2, H - 40 - hb + 16 + i * 48), l, font=f, fill=ENCRE)
            return cadre
        if t < INTRO + self.recit + SAVAIS:
            cadre = self.fond_anime(t)
            voile = Image.new("RGBA", (L, H), (0, 0, 0, 110))
            cadre.alpha_composite(voile)
            self.decor(cadre, t)
            d = ImageDraw.Draw(cadre, "RGBA")
            e = ease_back((t - INTRO - self.recit) / .9)
            f = police(FONT_X, 40)
            lignes = couper(propre(a["savais"]), f, L - 150, d)
            hb = 120 + len(lignes) * 52
            y0 = 200 + (1 - e) * 300
            bulle(d, (40, y0, L - 40, y0 + hb), PAPIER + (255,), OR, 36, 8)
            ft = police(FONT_T, 52)
            w = d.textlength("Le savais-tu ?", font=ft)
            d.text(((L - w) / 2, y0 + 22), "Le savais-tu ?", font=ft, fill=(178, 120, 0))
            for i, l in enumerate(lignes):
                w = d.textlength(l, font=f)
                d.text(((L - w) / 2, y0 + 100 + i * 52), l, font=f, fill=ENCRE)
            self.coller_renard(cadre, "reflechit", 420, L - 200, H - 60, t, False)
            return cadre
        cadre = self._degrade.copy()
        self.decor(cadre, t)
        d = ImageDraw.Draw(cadre, "RGBA")
        e = ease_elastic((t - INTRO - self.recit - SAVAIS) / 1.4)
        f = police(FONT_T, max(4, int(92 * (.3 + .7 * e))))
        self.texte_centre(d, "À toi de jouer !", 170, f, (255, 255, 255))
        rng = random.Random(int(t * 7))
        for _ in range(40):
            x, y = rng.random() * L, rng.random() * H * .8
            c = rng.choice([OR, (232, 115, 26), (46, 139, 87), (40, 100, 183), (119, 84, 188)])
            d.rectangle((x, y, x + 12, y + 7), fill=c + (230,))
        self.coller_renard(cadre, "eleve-trophee", 560, L / 2, H - 150, t, False)
        fb = police(FONT_X, 34)
        self.texte_centre(d, "Les Ateliers de Renardeau", H - 110, fb, (255, 255, 255), ombre=False)
        return cadre

    def faire(self, sortie):
        self._degrade = self.degrade()
        n = int(self.total * FPS)
        musique = R / "assets/voix/musique.mp3"
        cmd = ["ffmpeg", "-loglevel", "error", "-y",
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{L}x{H}", "-r", str(FPS), "-i", "-"]
        filtres, entrees = [], 1
        if self.mp3.exists():
            cmd += ["-i", str(self.mp3)]
            filtres.append(f"[{entrees}:a]adelay={int(INTRO * 1000)}|{int(INTRO * 1000)},apad[v]")
            entrees += 1
        if musique.exists():
            cmd += ["-stream_loop", "-1", "-i", str(musique)]
            filtres.append(f"[{entrees}:a]volume=0.12,afade=t=out:st={self.total - 1.5:.2f}:d=1.5[m]")
            entrees += 1
        if len(filtres) == 2:
            filtres.append("[v][m]amix=inputs=2:duration=longest:normalize=0[a]")
            carte = "[a]"
        elif filtres:
            carte = "[v]" if self.mp3.exists() else "[m]"
        else:
            carte = None
        if filtres:
            cmd += ["-filter_complex", ";".join(filtres), "-map", "0:v", "-map", carte]
        cmd += ["-t", f"{self.total:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(sortie)]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for i in range(n):
            p.stdin.write(self.image(i / FPS).convert("RGB").tobytes())
        p.stdin.close()
        if p.wait() != 0:
            raise RuntimeError(f"ffmpeg a échoué pour {sortie.name}")


def main(args):
    d = json.loads((R / "assets/data/ia-enfants.json").read_text(encoding="utf-8"))
    chaps = {c["n"]: c for c in d["chapitres"]}
    acts = {a["num"]: a for a in d["activites"]}
    SORTIE.mkdir(exist_ok=True)
    fait_f = SORTIE / "fait.json"
    fait = json.loads(fait_f.read_text()) if fait_f.exists() else {}
    if args[:1] == ["--suivantes"]:
        n = int(args[1]) if len(args) > 1 else 20
        # d'abord les leçons de maths (127 et plus), puis les autres
        ordre = sorted(acts, key=lambda x: (x < 127, x))
        # une leçon attend son illustration (sauf --sans-image, pour les leçons hors maths)
        sans_image = "--sans-image" in args  # carte « J'apprends » à la place de l'illustration manquante
        def prete(x):
            image = acts[x].get("image") and (R / acts[x]["image"]).exists()
            return (image or (sans_image and x < 127)) and (R / f"assets/voix/cours-{x:02d}.mp3").exists()
        nums = [x for x in ordre if str(x) not in fait and prete(x)][:n]
    else:
        nums = [int(x) for x in args]
    for num in nums:
        a = acts[num]
        sortie = SORTIE / f"cours-{num:02d}.mp4"
        v = Video(a, chaps[a["chap"]])
        v.faire(sortie)
        # relu à chaque fois : plusieurs rendus peuvent tourner en même temps
        fait = json.loads(fait_f.read_text()) if fait_f.exists() else {}
        fait[str(num)] = {"fichier": sortie.name, "duree": round(v.total, 1), "titre": a["titre"]}
        fait_f.write_text(json.dumps(fait, ensure_ascii=False, indent=1))
        print("vidéo", sortie.name, f"{v.total:.1f} s", flush=True)
    return nums


if __name__ == "__main__":
    main(sys.argv[1:])
