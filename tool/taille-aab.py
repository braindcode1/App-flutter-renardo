#!/usr/bin/env python3
"""Vérifie qu'un .aab respecte la vraie limite de Google Play : ce que télécharge UN téléphone.

Google limite à 500 Mo le téléchargement compressé du module de base, pas le fichier .aab, qui contient
le code natif de tous les types de processeurs alors qu'un téléphone n'en reçoit qu'un.
https://support.google.com/googleplay/android-developer/answer/9859372
Usage : python3 tool/taille-aab.py <bundle.aab>
"""
import collections
import sys
import zipfile

LIMITE = 500_000_000
ALERTE = 480_000_000


def telechargement(chemin):
    """Octets compressés pour le téléphone le plus chargé, et le poids du code de chaque processeur."""
    commun, abis = 0, collections.Counter()
    with zipfile.ZipFile(chemin) as z:
        for i in z.infolist():
            p = i.filename.split('/')
            if p[0] in ('BUNDLE-METADATA', 'META-INF'):
                continue  # jamais envoyé au téléphone
            if len(p) > 3 and p[1] == 'lib':
                abis[p[2]] += i.compress_size
            else:
                commun += i.compress_size
    return commun + max(abis.values(), default=0), dict(abis)


def main():
    octets, abis = telechargement(sys.argv[1])
    print(f'Téléchargement estimé par téléphone : {octets / 1e6:.1f} Mo (limite de Google : 500 Mo)')
    for a, t in sorted(abis.items()):
        print(f'  code {a} : {t / 1e6:.1f} Mo')
    if octets >= LIMITE:
        print("::error::Un téléphone téléchargerait plus de 500 Mo : Google Play refusera ce bundle")
        return 1
    if octets >= ALERTE:
        print(f'::warning::Il reste {(LIMITE - octets) / 1e6:.1f} Mo avant la limite de Google Play')
    return 0


if __name__ == '__main__':
    sys.exit(main())
