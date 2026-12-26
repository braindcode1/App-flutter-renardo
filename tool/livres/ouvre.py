"""Déplie un .livre : python3 ouvre.py <fichier.livre> <dossier>"""
import json, struct, sys
from pathlib import Path


def ouvre(f):
    d = Path(f).read_bytes()
    assert d[:8] == b'RIKOLIV1'
    n = struct.unpack('<I', d[8:12])[0]
    h, i, r = json.loads(d[12:12 + n]), 12 + n, []
    for p in h['pages']:
        r.append((d[i:i + p['i']], d[i + p['i']:i + p['i'] + p['a']], p))
        i += p['i'] + p['a']
    assert i == len(d)
    return h, r


if __name__ == '__main__':
    h, r = ouvre(sys.argv[1])
    o = Path(sys.argv[2])
    o.mkdir(parents=True, exist_ok=True)
    for k, (im, son, p) in enumerate(r, 1):
        (o / f'{k:02}.webp').write_bytes(im)
        if son:
            (o / f'{k:02}.mp3').write_bytes(son)
    print(h['titre'], len(r), 'pages')
