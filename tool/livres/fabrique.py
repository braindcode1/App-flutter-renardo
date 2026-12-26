"""Fabrique tous les livres : python3 fabrique.py <sortie> [n° du lot] [nombre de lots] [id…]

Pour chaque livre : <id>.livre (lu par l'application et le site), <id>.pdf (à imprimer), <id>.webp (couverture), <id>.json (fiche).
Format .livre : « RIKOLIV1 », longueur de l'en-tête (4 octets, petit-boutiste), en-tête JSON, puis les fichiers bout à bout.
En-tête : {"id", "titre", "pages": [{"i": octets de l'image, "a": octets de la voix, "t": texte, "k": [[début ms, durée ms, x, y, l, h]…]}]}.
« k » (chansons) : la place de chaque syllabe, en millièmes de la page, à allumer pendant la musique."""
import hashlib, io, struct, subprocess, sys, tempfile, shutil
from pages import *


def web(p, l, q):
    i = Image.open(p).convert('RGB')
    if i.width != l:
        i = i.resize((l, l * 4 // 3), Image.LANCZOS)
    o = io.BytesIO()
    i.save(o, 'WEBP', quality=q, method=4)
    return o.getvalue()


def audio(voix, tmp):
    """Les voix de la page, à la suite, avec un souffle entre deux."""
    if not voix:
        return b''
    e = [x for v in voix for x in ('-i', str(v))]
    n = len(voix)
    f = ';'.join(f'[{i}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur=0.35[a{i}]' for i in range(n)) + ';' + ''.join(f'[a{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[o]'
    s = Path(tmp) / 'a.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *e, '-filter_complex', f, '-map', '[o]', '-b:a', '56k', '-map_metadata', '-1', str(s)], check=True)
    return s.read_bytes()


def emballe(l, pg, dos, sortie):
    im = sorted(Path(dos).glob('*.jpg'))
    assert len(im) == len(pg), (l['id'], len(im), len(pg))
    blocs, tete = [], []
    k = Path(dos) / 'k.json'
    k = json.loads(k.read_text()) if k.exists() else {}
    with tempfile.TemporaryDirectory() as t:
        for p, i in zip(pg, im):
            a, b = web(i, 900, 72), audio(p['voix'], t)
            blocs += [a, b]
            tete.append({'i': len(a), 'a': len(b), 't': p['texte'], **({'k': k[str(len(tete))]} if str(len(tete)) in k else {})})
    h = json.dumps({'id': l['id'], 'titre': l['titre'], 'pages': tete, **({'aide': pg[0]['aide']} if pg[0].get('aide') else {})}, ensure_ascii=False).encode()
    d = b'RIKOLIV1' + struct.pack('<I', len(h)) + h + b''.join(blocs)
    (sortie / f'{l["id"]}.livre').write_bytes(d)
    ims = [Image.open(i).convert('RGB').resize((900, 1200), Image.LANCZOS) for i in im]
    ims[0].save(sortie / f'{l["id"]}.pdf', save_all=True, append_images=ims[1:], resolution=108, quality=74, title=l['titre'], author='L’école de Riko', creationDate=None, modDate=None)
    (sortie / f'{l["id"]}.webp').write_bytes(web(im[0], 330, 70))
    pdf = (sortie / f'{l["id"]}.pdf').read_bytes()
    f = {'id': l['id'], 'octets': len(d), 'sha256': hashlib.sha256(d).hexdigest(), 'pdf': len(pdf), 'pages': len(pg), 'voix': sum(bool(p['voix']) for p in pg)}
    (sortie / f'{l["id"]}.json').write_text(json.dumps(f))


def lot(livres, sortie):
    t = Path(tempfile.mkdtemp())
    pgs, taches = {}, []
    for l in livres:
        pgs[l['id']] = fabrique(l)
        (t / f'{l["id"]}.html').write_text(document(l, pgs[l['id']]))
        taches.append({'html': str(t / f'{l["id"]}.html'), 'dossier': str(t / l['id'])})
    (t / 'l.json').write_text(json.dumps(taches))
    subprocess.run(['node', str(ICI / 'rendre.cjs'), str(t / 'l.json'), '1'], check=True, stdout=subprocess.DEVNULL)
    so = json.loads((t / 'l.json.soucis.json').read_text())
    for l in livres:
        emballe(l, pgs[l['id']], t / l['id'], sortie)
    shutil.rmtree(t)
    return so


if __name__ == '__main__':
    sortie = Path(sys.argv[1])
    sortie.mkdir(parents=True, exist_ok=True)
    k, n = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 1)
    T = [l for l in lire(ICI / 'livres.json') if not sys.argv[4:] or l['id'] in sys.argv[4:]][k::n]
    T = [l for l in T if not (sortie / f'{l["id"]}.json').exists()]
    for i in range(0, len(T), 8):
        try:
            for s in lot(T[i:i + 8], sortie):
                print('SOUCI', s, flush=True)
        except Exception as e:
            print('ERREUR', [l['id'] for l in T[i:i + 8]], repr(e)[:400], flush=True)
        print(min(i + 8, len(T)), '/', len(T), flush=True)
