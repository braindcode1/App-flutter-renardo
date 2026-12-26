"""Les images trop lourdes pour l'application (Google Play : 500 Mo par téléphone) : l'application les prend dans le dépôt
public à la première ouverture, puis les garde.

  python3 tool/paquets.py ranger <pages> <cartes>   → en-ligne/*.livre (à envoyer d'abord sur GitHub), et dans l'application
                                                      les couvertures et de petites cartes, pour attendre
  python3 tool/paquets.py code <pages>              → les deux livres du code de la route (tool/livre-code/), sans toucher au reste ;
                                                      <pages>/enfant et <pages>/parents : 01.png, 02.png…
  python3 tool/paquets.py adresse <commit>          → assets/data/paquets.json, qui pointe sur ce commit : ne jamais le retirer

<pages> : les pages de tool/vacances/decouper.py ; <cartes> : les 168 cartes « Perfect » (`classe`-`élève`.webp).
Les châteaux des princesses (chateau-`classe`.webp) sont, eux, en entier dans assets/cartes/perfect.
Un .livre, ce sont les images l'une après l'autre ; leurs longueurs et l'empreinte sont dans paquets.json."""
import hashlib
import json
import sys
from pathlib import Path

RACINE = Path(__file__).parents[1]
EN_LIGNE, CATALOGUE = RACINE / 'en-ligne', RACINE / 'assets/data/paquets.json'
CLASSES = ['cp', 'ce1', 'ce2', 'cm1', 'cm2', 'sixieme']


def paquet(nom, fichiers):
    octets = [f.read_bytes() for f in fichiers]
    tout = b''.join(octets)
    (EN_LIGNE / f'{nom}.livre').write_bytes(tout)
    return {'taille': len(tout), 'sha256': hashlib.sha256(tout).hexdigest(), 'images': [len(o) for o in octets]}


def ranger(pages, cartes):
    from PIL import Image
    EN_LIGNE.mkdir(exist_ok=True)
    pages, cartes, out = Path(pages), Path(cartes), {}
    for c in CLASSES:
        for debut in ('', 'parents-'):
            l = sorted(pages.glob(f'{debut}{c}-*.webp'))
            assert len(l) > 9 and l[0].name.endswith('-01.webp'), (debut, c)
            out[f'cahier-{debut}{c}'] = paquet(f'cahier-{debut}{c}', l)
            Image.open(l[0]).convert('RGB').resize((640, 906), Image.LANCZOS).save(RACINE / f'assets/livres-vacances/{l[0].name}', quality=66, method=6)
    for e in sorted({f.stem.split('-', 1)[1] for f in cartes.glob('cp-*.webp')}):
        l = [cartes / f'{c}-{e}.webp' for c in CLASSES]
        out[f'perfect-{e}'] = paquet(f'perfect-{e}', l)
        for f in l:
            Image.open(f).convert('RGB').resize((198, 264), Image.LANCZOS).save(RACINE / f'assets/cartes/perfect/{f.name}', quality=36, method=6)
    CATALOGUE.write_text(json.dumps({'site': '', 'paquets': out}, separators=(',', ':')) + '\n')
    print(len(out), 'paquets,', round(sum(p['taille'] for p in out.values()) / 1e6, 1), 'Mo')


def code(pages):
    import io
    from PIL import Image
    j = json.loads(CATALOGUE.read_text())
    for dossier, nom, couverture, n in (('enfant', 'livre-code', 'code-01', 69), ('parents', 'livre-code-parents', 'code-parents-01', 13)):
        l = sorted((Path(pages) / dossier).glob('[0-9][0-9].png'))
        assert len(l) == n, (dossier, len(l))
        octets = []
        for f in l:
            b = io.BytesIO()
            Image.open(f).convert('RGB').save(b, 'WEBP', quality=78, method=6)
            octets.append(b.getvalue())
        tout = b''.join(octets)
        (EN_LIGNE / f'{nom}.livre').write_bytes(tout)
        j['paquets'][nom] = {'taille': len(tout), 'sha256': hashlib.sha256(tout).hexdigest(), 'images': [len(o) for o in octets]}
        Image.open(l[0]).convert('RGB').resize((640, 906), Image.LANCZOS).save(RACINE / f'assets/livres-vacances/{couverture}.webp', quality=66, method=6)
        print(nom, round(len(tout) / 1e6, 1), 'Mo')
    CATALOGUE.write_text(json.dumps(j, separators=(',', ':')) + '\n')


def adresse(commit):
    assert len(commit) == 40, commit
    j = json.loads(CATALOGUE.read_text())
    j['site'] = f'https://raw.githubusercontent.com/braindcode1/App-flutter-renardo/{commit}/en-ligne/'
    CATALOGUE.write_text(json.dumps(j, separators=(',', ':')) + '\n')


{'ranger': ranger, 'code': code, 'adresse': adresse}[sys.argv[1]](*sys.argv[2:])
