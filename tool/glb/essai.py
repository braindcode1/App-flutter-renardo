"""python essai.py <dossier> <part> <parts> : un animal et un Végéfruité par matière, avec trois gestes, pour contrôler les accessoires."""
import sys, os; import especes as e, gestes; from personnage import fabriquer, ecrire; from squelette import lire
d, a, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(d, exist_ok=True); sq = lire(os.path.join(e.RAC, 'assets/3d/profs/fraise.bin')); gestes.C = {z: gestes.C[z] for z in ('Repos', 'Coucou', 'Ultra_Pose') if z in gestes.C}; gestes.CAPTURE = {}
e.cartes(); M = {}
import random; random.seed(int(sys.argv[4]) if len(sys.argv) > 4 else 4); L = e.toutes(); random.shuffle(L)
for x in L: M.setdefault((e._mat.get(x[0]), x[1]), x)
for k, (num, g, i) in sorted(M.items(), key=str)[a::n]:
    if os.path.exists(f'{d}/{k[0]}-{g}.glb'): continue
    f = e.fiche(num, g); f.update(tris=7000, texture=256, n_poils=4000, id=i); f['poil'] = (.025, .0085)
    try: X = fabriquer(f, sq['noms']); ecrire(f'{d}/{k[0]}-{g}.glb', f, X, sq, gestes.tout(f, X, sq)); print(k, i, flush=True)
    except Exception as z: import traceback; print('RATÉ', k, i); traceback.print_exc()
