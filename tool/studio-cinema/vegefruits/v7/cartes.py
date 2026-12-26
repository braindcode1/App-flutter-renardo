"""python cartes.py <dossier> <part> <parts> [--especes | --max N] : un GLB animé par carte (les fichiers déjà faits sont gardés).
--especes : une seule carte par espèce, avec trois gestes, pour contrôler les formes.
--cinema-hd : profil cinéma Végéfruités, matériaux PBR et géométrie enrichie.
--cinema-v7 : édition vidéo macro 2048 des Végéfruités (les espèces munies d'un swatch local l'utilisent).
--macro-only : limiter V7 aux espèces avec swatch original vérifié ; jamais donner un swatch générique à un autre fruit.
Écrire dans un dossier de version distinct : aucun fichier historique n'est réécrit."""
import sys, os, time, traceback; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import especes as e; from personnage import fabriquer, ecrire; from gestes import tout; from squelette import lire
from repo_config import studio_output
d, a, n = str(studio_output(sys.argv[1])), int(sys.argv[2]), int(sys.argv[3]); os.makedirs(d, exist_ok=True); sq = lire(os.path.join(e.RAC, 'assets/3d/profs/fraise.bin')); esp = '--especes' in sys.argv; seul = sys.argv[sys.argv.index('--seul')+1].split(',') if '--seul' in sys.argv else None
L = e.toutes(); v7='--cinema-v7' in sys.argv;hd='--cinema-hd' in sys.argv or v7
if hd:L=[x for x in L if x[1]=='vege']
if v7 and '--macro-only' in sys.argv:
    from botanique import SURFACES
    from macrotexture import MATERIALS,surface_id
    def available(x):
        sp=e.cartes()[x[0]]['vege']['animal'];typ=SURFACES.get(sp,(.6,.03,.44,'generique'))[3];return surface_id({'espece':sp,'botanique_surface':typ}) in MATERIALS
    L=[x for x in L if available(x)]
if esp:
    import gestes; gestes.C = {z: gestes.C[z] for z in ('Repos', 'Coucou', 'Ultra_Pose') if z in gestes.C}; gestes.CAPTURE = {}
if esp:
    vus, M = set(), []
    for x in L:
        k = e.cartes()[x[0]]; k = k if x[1] == 'animal' else k['vege']
        if k['animal'] not in vus: vus.add(k['animal']); M.append((x[0], x[1], x[1][0]+'-'+e.slug(k['animal'])))
    L = M
if seul: L = [x for x in L if x[2] in seul]
if '--max' in sys.argv:L=L[:int(sys.argv[sys.argv.index('--max')+1])]
ESP = lambda x: (lambda k: x[1]+(k if x[1] == 'animal' else k['vege'])['animal'])(e.cartes()[x[0]])
G = {}
for x in L: G.setdefault(ESP(x), []).append(x)   # les cartes d'une même espèce partagent le calcul des gestes
memo = (None, None); tas = [0]*n; part = [[] for _ in range(n)]
for q in sorted(G, key=lambda q: -len(G[q])): m = tas.index(min(tas)); part[m] += [(q, x) for x in G[q]]; tas[m] += len(G[q])+2
for q, (num, g, i) in part[a]:
    c = f'{d}/{i}.glb'
    if os.path.exists(c) and (not seul or v7) and '--force' not in sys.argv:continue
    try:
        t = time.time(); f = e.fiche(num, g); f.setdefault('tris', 10000); f.setdefault('texture', 512); f['n_poils'] = int(f.get('n_poils', 9000)*.62)
        if 'poil' in f: f['poil'] = (f['poil'][0], f['poil'][1]*1.25)
        else: f['poil'] = (.023, .0052)
        if hd:
            # Profil autonome, pas de réutilisation de clips entre variantes.
            # Les volumes du visage et des mains sont recalculés pour l'identité de cette carte.
            f.update(cinema_hd=True,texture=1024,tris=22500,main=max(.031,f.get('main',.027)),paupiere=.99,oeil_creux=.66,bouche_ouverte=.42)
            if v7:
                from botanique import configure
                from macrotexture import configure as macro_config
                from complexes import configure_complexe
                configure(f);macro_config(f);configure_complexe(f)
                if esp:f.update(texture=768,tris=18000,maillage_pas=.006)
        f['id'] = i; X = fabriquer(f, sq['noms']); t1 = time.time(); cl = memo[1] if not hd and memo[0] == q else tout(f, X, sq); memo = (q, cl)
        k = ecrire(c+'.tmp', f, X, sq, cl); os.replace(c+'.tmp', c); print(i, f'{k/1e6:.2f} Mo', len(cl), f'{t1-t:.0f}+{time.time()-t1:.0f} s', flush=True)
    except Exception as x: print('RATÉ', num, g, i, repr(x)[:200], flush=True); traceback.print_exc()
