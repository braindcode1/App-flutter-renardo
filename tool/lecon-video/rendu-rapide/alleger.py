"""alleger.py <leçon> : rend la composition directement à la taille de la vidéo du site (960x540) et remplace les flous du fond par des images."""
import base64, io, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageColor
f = Path(__file__).resolve().parents[3] / "build/lecon-video" / str(int(sys.argv[1])) / "hf/index.html"; h = f.read_text(encoding="utf-8")
def tache(m):
    i, d, x, y, c = m[1], int(m[2]), int(m[3]), int(m[4]), m[5]
    im = Image.new("L", (d + 300, d + 300)); ImageDraw.Draw(im).ellipse((150, 150, 149 + d, 149 + d), fill=255)
    a = im.filter(ImageFilter.GaussianBlur(50)).resize(((d + 300) // 2,) * 2, Image.LANCZOS)
    rgb = Image.new("RGBA", a.size, ImageColor.getrgb(c)); rgb.putalpha(a); b = io.BytesIO(); rgb.save(b, "PNG")
    return (f'<i id="tache{i}" style="width:{d+300}px;height:{d+300}px;left:{x-150}px;top:{y-150}px;border-radius:0;filter:none;'
            f'background:url(data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}) 0 0/100% 100%">')
h, n = re.subn(r'<i id="tache(\d+)" style="width:(\d+)px;height:\d+px;left:(-?\d+)px;top:(-?\d+)px;background:(#\w+)">', tache, h)
def un(a, b):
    global h
    assert h.count(a) == 1, (a, h.count(a)); h = h.replace(a, b)
assert n == 9, n
un('data-width="1280" data-height="720">', 'data-width="960" data-height="540">\n<div id="echelle">')
un('html, body { width: 1280px; height: 720px;', '#echelle { position: absolute; left: 0; top: 0; width: 1280px; height: 720px; transform: scale(.75); transform-origin: 0 0; }\nhtml, body { width: 960px; height: 540px;')
un('#root { position: relative; width: 1280px; height: 720px;', '#root { position: relative; width: 960px; height: 540px;')
un('content="width=1280, height=720"', 'content="width=960, height=540"')
i = h.index('<audio'); h = h[:i] + '</div>\n' + h[i:]
f.write_text(h, encoding="utf-8")
