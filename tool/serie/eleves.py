"""Recolle les élèves de l'application (assets/3d/eleves : mains modelées, cinq doigts, ongles) en fichiers GLB pour les films.
python3 tool/serie/eleves.py <dossier> [ids]"""
import json, os, re, struct, sys
from finition_eleves import finition, poids
from visage_avatar import visage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); E = R + 'assets/3d/eleves/'; so = sys.argv[1]; os.makedirs(so, exist_ok=True); D = open(R + 'lib/data/eleves.dart').read()
lin = lambda h: [(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [1]
P = re.findall(r"couleur: Color\(0xFF(\w{6})\), cours", D)
for i, ch, pu, lu in re.findall(r"Eleve\('(\w+)'.*?cheveux: Color\(0xFF(\w{6})\), pull: (\d), lunettes: (\w+)\)", D):
    if sys.argv[2:] and i not in sys.argv[2:]: continue
    b = open(f'{E}{i}.bin', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); moi = bytearray(b[28 + n:]); finition(g, moi); bin_ = bytes(moi) + open(f'{E}pull-{pu}.bin', 'rb').read() + open(E + 'commun.bin', 'rb').read()
    for m in g['materials']:
        if m['name'] == 'Cheveux': m['pbrMetallicRoughness']['baseColorFactor'] = lin(ch)
        if m['name'] == 'Tissu': m['pbrMetallicRoughness']['baseColorFactor'] = lin(P[int(pu)])
    if lu != 'true':
        for m in g['meshes']: m['primitives'] = [p for p in m['primitives'] if g['materials'][p['material']]['name'] != 'Lunettes']
    formes = visage(g, moi, i, len(bin_)); bin_ = bytearray(bytes(moi) + bin_[len(moi):] + formes); poids(g, bin_)
    bin_ += b'\0' * (-len(bin_) % 4); g['buffers'][0]['byteLength'] = len(bin_); j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(f'{so}/{i}.glb', 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(bin_)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(bin_), 0x4E4942) + bin_)
