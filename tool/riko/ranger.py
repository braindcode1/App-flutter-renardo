"""Range les personnages dans l'application : python3 tool/riko/ranger.py <dossier des GLB>

Les 26 GLB ont les mêmes animations (1,4 Mo) : elles sont mises une seule fois dans assets/3d/profs/gestes.bin, à la fin du
fichier de chacun. Le serveur local de l'application recolle les deux morceaux (lib/jeux/serveur.dart).
"""
import io, json, struct, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[2]
S = R / 'assets/3d/profs'
S.mkdir(parents=True, exist_ok=True)
commun = None
for f in sorted(Path(sys.argv[1]).glob('*.glb')):
    if f.stem == 'lapin': continue
    b = f.read_bytes(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); B = b[28 + n:]; bv, ac = g['bufferViews'], g['accessors']
    anim = {ac[i]['bufferView'] for a in g['animations'] for s in a['samplers'] for i in (s['input'], s['output'])}
    tex = {im['bufferView']: im['name'] for im in g['images']}
    neuf, ordre = bytearray(), [i for i in range(len(bv)) if i not in anim] + sorted(anim)
    for i in ordre:
        while len(neuf) % 4: neuf.append(0)
        if i == min(anim): coupe = len(neuf)
        o = bv[i].get('byteOffset', 0); d = B[o:o + bv[i]['byteLength']]
        if i in tex and tex[i] != 'main_base': # couleur 1536, relief 1024, matière 512
            im = Image.open(io.BytesIO(d)); t = {'Image_0': 1536, 'Image_1': 1024, 'Image_2': 512}[tex[i]]
            s = io.BytesIO(); im.resize((t, t), Image.LANCZOS).save(s, 'WEBP', quality=84, method=6); d = s.getvalue()
        bv[i]['byteOffset'], bv[i]['byteLength'] = len(neuf), len(d); neuf += d
    while len(neuf) % 4: neuf.append(0)
    g['buffers'] = [{'byteLength': len(neuf)}]; js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    tete = struct.pack('<III', 0x46546c67, 2, 28 + len(js) + len(neuf)) + struct.pack('<II', len(js), 0x4e4f534a) + js + struct.pack('<II', len(neuf), 0x4e4942)
    queue = bytes(neuf[coupe:]); assert commun in (None, queue), f; commun = queue
    (S / f'{f.stem}.bin').write_bytes(tete + bytes(neuf[:coupe]))
(S / 'gestes.bin').write_bytes(commun)
print(len(list(S.glob('*.bin'))), 'fichiers', sum(x.stat().st_size for x in S.glob('*.bin')) // 1000, 'ko')
