#!/usr/bin/env python3
"""Vérifie qu'un .aab respecte les limites de Google Play, par téléphone (téléchargement compressé, pas le poids du .aab) :
500 Mo pour le cœur, 1,5 Go par paquet de médias, 4 Go en tout à l'installation ; et 1 Go en tout, notre propre plafond.
Règle complète : docs/TAILLE-APPLICATION.md. https://support.google.com/googleplay/android-developer/answer/9859372
Usage : python3 tool/taille-aab.py <bundle.aab>
"""
import collections
import sys
import zipfile

COEUR, PAQUET, TOTAL = 500_000_000, 1_500_000_000, 4_000_000_000
PLAFOND = 1_000_000_000  # notre règle : au-delà, demander au propriétaire


def modules(chemin):
    """Octets compressés de chaque module (« base » est le cœur), pour le téléphone le plus chargé, et le code de chaque processeur."""
    poids, abis = collections.Counter(), collections.Counter()
    with zipfile.ZipFile(chemin) as z:
        for i in z.infolist():
            p = i.filename.split('/')
            if len(p) < 2 or p[0] in ('BUNDLE-METADATA', 'META-INF'):
                continue  # jamais envoyé au téléphone
            if len(p) > 3 and p[1] == 'lib':
                abis[p[2]] += i.compress_size
            else:
                poids[p[0]] += i.compress_size
    poids['base'] += max(abis.values(), default=0)
    return dict(poids), dict(abis)


def erreurs(poids):
    """Les limites dépassées, en français."""
    trop = [f"{'le cœur' if m == 'base' else f'le paquet {m}'} pèse {t / 1e6:.1f} Mo (limite : {lim / 1e6:.0f} Mo)"
            for m, t in poids.items() if t >= (lim := COEUR if m == 'base' else PAQUET)]
    total = sum(poids.values())
    if total >= TOTAL:
        trop.append(f'en tout {total / 1e6:.0f} Mo : Google refuse au-delà de 4 000 Mo')
    elif total >= PLAFOND:
        trop.append(f"en tout {total / 1e6:.0f} Mo : notre plafond est de 1 000 Mo, demander l'accord du propriétaire")
    return trop


def main():
    poids, abis = modules(sys.argv[1])
    for m, t in sorted(poids.items()):
        print(f"{'cœur' if m == 'base' else 'paquet ' + m} : {t / 1e6:.1f} Mo")
    total = sum(poids.values())
    print(f'Téléchargement estimé par téléphone : {total / 1e6:.1f} Mo (cœur : 500 Mo au plus ; en tout, notre plafond : 1 000 Mo)')
    for a, t in sorted(abis.items()):
        print(f'  code {a} : {t / 1e6:.1f} Mo')
    trop = erreurs(poids)
    for e in trop:
        print(f'::error::{e}')
    if not trop:
        print(f"Il reste {(COEUR - poids['base']) / 1e6:.1f} Mo dans le cœur et {(PLAFOND - total) / 1e6:.1f} Mo en tout")
    return bool(trop)


if __name__ == '__main__':
    sys.exit(main())
