"""python creer.py <dossier> [ids…] : crée les GLB des personnages (Blender en module « bpy »)."""
import sys, os, time; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import json
from fiches import FICHES; from personnage import fabriquer, ecrire; from gestes import tout, C, CAPTURE; from squelette import lire
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sq = lire(os.path.join(R, 'assets/3d/profs/fraise.bin')); d = sys.argv[1]; os.makedirs(d, exist_ok=True)
for i in sys.argv[2:] or FICHES:
    t = time.time(); f = FICHES[i]; X = fabriquer(f, sq['noms']); t1 = time.time(); cl = tout(f, X, sq); n = ecrire(f'{d}/{i}.glb', f, X, sq, cl); print(i, f'{n/1e6:.2f} Mo', len(cl), 'animations', {k: len(X[k][2]) for k in 'CDBE'}, f'{t1-t:.0f}+{time.time()-t1:.0f} s', flush=True)
