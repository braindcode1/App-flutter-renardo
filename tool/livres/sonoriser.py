"""Ajoute les voix enregistrées après coup, sans refaire les images : python3 sonoriser.py <dossier des livres> [k n]

Une page encore muette dont le texte a été dit (voix/page-*.mp3) reçoit cette voix ; la taille et l'empreinte du livre sont refaites."""
import hashlib, json, struct, sys, tempfile
from pathlib import Path
from fabrique import audio
from pages import dits
from voix import dit

dos = Path(sys.argv[1])
k, n = map(int, sys.argv[2:4]) if len(sys.argv) > 3 else (0, 1)
sons, livres, pages = {}, 0, 0
with tempfile.TemporaryDirectory() as t:
    for f in sorted(dos.glob('*.livre'))[k::n]:
        d = f.read_bytes()
        z = struct.unpack('<I', d[8:12])[0]
        h, i, r, neuf = json.loads(d[12:12 + z]), 12 + z, [], 0
        for p in h['pages']:
            im, so = d[i:i + p['i']], d[i + p['i']:i + p['i'] + p['a']]
            i += p['i'] + p['a']
            v = not so and p['t'] and dits().get(dit(p['t']))
            if v:
                so = sons[v] = sons.get(v) or audio([v], t)
                p['a'], neuf = len(so), neuf + 1
            r += [im, so]
        assert i == len(d), f
        if not neuf:
            continue
        e = json.dumps(h, ensure_ascii=False).encode()
        d = b'RIKOLIV1' + struct.pack('<I', len(e)) + e + b''.join(r)
        f.write_bytes(d)
        j = f.with_suffix('.json')
        x = json.loads(j.read_text())
        x.update(octets=len(d), sha256=hashlib.sha256(d).hexdigest(), voix=sum(p['a'] > 0 for p in h['pages']))
        j.write_text(json.dumps(x))
        livres, pages = livres + 1, pages + neuf
print(livres, 'livres,', pages, 'pages')
