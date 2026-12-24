"""Allège les PDF des livres sans toucher au texte : chaque photo est recompressée, seulement si elle devient plus petite.
   python3 tool/carnets/compresser.py entree.pdf sortie.pdf [qualité=58] [largeur max=1400]"""
import io, sys
from concurrent.futures import ProcessPoolExecutor
import pikepdf
from PIL import Image
import mozjpeg_lossless_optimization as moz

def leger(a):
    brut, q, maxi = a
    im = Image.open(io.BytesIO(brut)).convert('RGB')
    if im.width > maxi: im = im.resize((maxi, round(im.height * maxi / im.width)), Image.LANCZOS)
    s = io.BytesIO(); im.save(s, 'JPEG', quality=q, optimize=True, progressive=True, subsampling=2)
    r = moz.optimize(s.getvalue())
    return (r, im.width, im.height) if len(r) < len(brut) * .97 else None

if __name__ == '__main__':
    e, s = sys.argv[1:3]; q = int(sys.argv[3]) if len(sys.argv) > 3 else 58; maxi = int(sys.argv[4]) if len(sys.argv) > 4 else 1400
    pdf = pikepdf.open(e)
    photos = [o for o in pdf.objects if isinstance(o, pikepdf.Stream) and o.get('/Subtype') == '/Image' and o.get('/Filter') == '/DCTDecode'
              and (not isinstance(o.get('/ColorSpace'), pikepdf.Array) or o.ColorSpace[0] == '/ICCBased' and o.ColorSpace[1].N == 3)]
    with ProcessPoolExecutor(3) as p:
        for o, r in zip(photos, p.map(leger, ((o.read_raw_bytes(), q, maxi) for o in photos), chunksize=16)):
            if r: o.write(r[0], filter=pikepdf.Name.DCTDecode); o.Width, o.Height, o.ColorSpace = r[1], r[2], pikepdf.Name.DeviceRGB
    n = len(pdf.pages)
    pdf.remove_unreferenced_resources()
    pdf.save(s, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate, recompress_flate=True)
    import os; print(f'{os.path.basename(s)} {n} pages {os.path.getsize(e)/1e6:.0f} → {os.path.getsize(s)/1e6:.0f} Mo, {len(photos)} photos')
