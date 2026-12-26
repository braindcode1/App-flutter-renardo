"""Contrôle déterministe des géométries et matières des 750 cartes Végéfruités.
Lancer depuis un environnement Python/Blender muni de numpy, scipy et scikit-image :
  python tool/glb/verifier_veges.py
Ce contrôle ne remplace ni l'export GLB ni sa validation par Khronos.
"""
from collections import Counter
import numpy as np
import especes
from corps import corps, gradient, zone


def verifier():
    n = 0
    kinds = Counter()
    erreurs = []
    for num, famille, ident in especes.toutes():
        if famille != 'vege':
            continue
        n += 1
        try:
            f = especes.fiche(num, famille)
            volumes, os = corps(f)
            assert all(np.isfinite(v.a).all() and np.isfinite(v.b).all() for v in volumes)
            assert all(np.isfinite(p).all() for p in os.values())
            x, y, z, rx, ry, rz = f['tete']
            pts = np.array([[x, y, z+rz], [x+rx*.24, y-.02, z+rz*.9],
                            [x-rx*.24, y-.02, z+rz*.9], [x, y+ry, z],
                            [0, .33, .06], [.06, .04, .04]])
            normals = gradient(volumes, pts)
            zones = zone(volumes, pts)
            couleur, relief = f['couleur'](f, os)(pts, normals, zones)
            assert np.isfinite(couleur).all() and np.isfinite(relief).all()
            assert couleur.shape == (len(pts), 3) and np.min(couleur) >= 0 and np.max(couleur) <= 1
            kinds[f['espece']] += 1
        except Exception as exc:
            erreurs.append((num, ident, repr(exc)))
    print(f'{n} variantes, {len(kinds)} espèces, {len(erreurs)} erreurs')
    if n < 750 or len(kinds) < 127 or erreurs:
        raise SystemExit(f'Contrôle échoué : {erreurs[:20]}')


if __name__ == '__main__':
    verifier()
