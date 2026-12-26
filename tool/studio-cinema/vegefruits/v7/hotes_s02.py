"""Les 30 hôtes de la saison 2 de Miamonde (« Le marché des quatre saisons »), même atelier que la saison 1.
blender -b --python hotes_s02.py -- SORTIE [ids...] --v6 --v7 [--preview]   puis miamonde_compat.py SORTIE"""
import copy, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import miamonde_hd as M, macrotexture
from especes import V, TOUF, TI, F1, F2, tenue_vege, clair, feuillage, mr, mp, mh, ma, me, IRIS
from fiches import FICHES, peau, couronne, tige, feuilles, m_lisse

# Les légumes qui manquaient au grand catalogue
V('Potimarron', 'e2571a', 'a8380c', 'pointu', mr('f08a3c', 9, .35, .6), [tige([(0, -.03, 0), (.01, .05, 0), (.05, .09, 0)], .024, .017, '8a8a4a'), F1(.17, .15)], .5)
V('Oignon', 'd9953f', '9a5f22', 'bulbe', mr('b87430', 16, .5, .6), [TOUF(5, .15, .030, 'b8a060', 'e4d49a', .3)], .34)
V('Chou de Bruxelles', '8fc05a', '5f9434', 'rond', None, [feuillage(10, .20, .20, '5f9a3a', 'b4dc84')], .5)
V('Mâche', '9ad06a', '5f9a3c', 'rond', None, [TOUF(10, .22, .13, '3f8a34', '8fcf5e', .95, .05)], .46)
V('Céleri-rave', 'dccfa4', 'a8946a', 'rond', mp('9a8052', 24, .62, .6, 7), [TOUF(6, .20, .09, '4f9a3a', 'a4d070', .5, .15), feuilles([(.10*np.sin(a), -.32, .10*np.cos(a), (np.sin(a), -.7, np.cos(a)), .085, .018, .4) for a in np.linspace(.8, 5.5, 9)], 'b8a474', 'e0d2a8')], .78)
V('Ail', 'f7f2ea', 'd8cbd2', 'bulbe', mr('c9a4c4', 8, .55, .6), [tige([(0, -.02, 0), (.005, .06, 0), (.02, .12, 0)], .020, .012, 'e4dcc4')], .42, joue='ffb0b8')
V('Radis rouge', 'dc2347', '9c1230', 'rond', None, [TOUF(6, .22, .11, o=.18)], .32)
V('Raisin blanc', 'c3d468', '8fa63a', 'grappe', None, [tige([(0, -.02, 0), (.01, .04, 0), (.05, .08, 0)], .011, .013, '7a5a34'), F1(.18, .17)], .26)
V('Courge doubeurre', 'e8b878', 'c08a48', 'poire', mr('f2d0a0', 8, .3, .6), [TI('8a7a4a', .06, .018)], .48)

HOTES = [  # id, nom, légume, tenue (0 à 5), couleur du vêtement, yeux
 ('remi-raisin', 'Rémi Raisin', 'Raisin', 3, '5a7a4a', 'violet'), ('figue', 'Figue', 'Figue', 1, 'e08aa8', 'brun'), ('nina-noix', 'Nina Noix', 'Noix', 2, '7f9a48', 'noisette'),
 ('pia-potimarron', 'Pia Potimarron', 'Potimarron', 0, '5f8f7a', 'vert'), ('cesar-chataigne', 'César Châtaigne', '=chataigna', 4, '7f9a48', 'noisette'), ('claudette', 'Claudette Chou-fleur', 'Chou-fleur', 2, 'e08aa8', 'bleu'),
 ('oignon', 'Oignon', 'Oignon', 3, '5a68c8', 'brun'), ('nina-navet', 'Nina Navet', 'Navet', 1, '8a5ad0', 'violet'), ('panais', 'Panais', 'Panais', 4, 'a03c3c', 'noisette'), ('chou-rouge', 'Chou rouge', 'Chou rouge', 0, '58a8e0', 'violet'),
 ('clementine', 'Clémentine', 'Clémentine', 1, '3f8a7a', 'vert'), ('mache', 'Mâche', 'Mâche', 0, 'e8a03c', 'brun'), ('endive', 'Endive', 'Endive', 2, '6a78b8', 'bleu'), ('capucine', 'Capucine Céleri-rave', 'Céleri-rave', 0, 'c84a6a', 'vert'),
 ('topinambour', 'Topinambour', 'Topinambour', 4, '5f7f4a', 'noisette'), ('chou-de-bruxelles', 'Chou de Bruxelles', 'Chou de Bruxelles', 3, 'c87a3c', 'brun'), ('alice-ail', 'Alice Ail', 'Ail', 1, 'a83c5a', 'violet'), ('rita-radis', 'Rita Radis', 'Radis rouge', 0, 'f2c23c', 'bleu'),
 ('rita-rhubarbe', 'Rita Rhubarbe', 'Rhubarbe', 2, '6ab0a0', 'vert'), ('adam-asperge', 'Adam Asperge', 'Asperge', 5, '6a4a8a', 'brun'), ('fenouil', 'Fenouil', 'Fenouil', 3, 'e89a5a', 'vert'), ('arthur', 'Arthur Artichaut', 'Artichaut', 4, 'b0b8c4', 'bleu'),
 ('framboise', 'Framboise', 'Framboise', 0, '7ac0e0', 'noisette'), ('chloe-cerise', 'Chloé Cerise', '=cerisette', None, None, 'prune'), ('anais', 'Anaïs Abricot', 'Abricot', 1, '9a8ae0', 'vert'), ('haricot-vert', 'Haricot vert', 'Haricot vert', 5, 'e0703c', 'brun'),
 ('wanda', 'Wanda Pastèque', 'Pastèque', 0, 'f07a8a', 'vert'), ('paulo', 'Paulo Poivron', 'Poivron', 3, '3c7ad8', 'brun'), ('cesar-courge', 'César Courge', 'Courge doubeurre', 4, '4a6a9a', 'noisette'), ('rico-raisin', 'Rico Raisin', 'Raisin blanc', 3, '8a5a3c', 'vert')]
# La matière photo la plus proche, déjà dans l'atelier
MATIERE = {'Potimarron': 'courge', 'Courge doubeurre': 'courge', 'Navet': 'racine', 'Panais': 'racine', 'Céleri-rave': 'racine', 'Topinambour': 'racine', 'Clémentine': 'orange', 'Chou de Bruxelles': 'epinard', 'Raisin': 'pruine', 'Figue': 'pruine'}
_s = macrotexture.surface_id
macrotexture.surface_id = lambda f: MATIERE.get(f['espece']) or _s(f)
CAST = []
for i, (id_, nom, e, k, c, yeux) in enumerate(HOTES):
    if e[0] == '=':
        f = copy.deepcopy(FICHES[e[1:]]); e = f['espece']
        if k is not None: T, sup = tenue_vege(k, c); f.update(sup); f['details'] = [g for g in f['details'] if not getattr(g, 'tenue', 0)] + T
    else:
        f = copy.deepcopy(M.L[e]); T, sup = tenue_vege(k, c); a, b, m, joue = f['couleur']; f.update(sup); f['details'] = list(f['details']) + T
        f['couleur'] = peau(a, b, m, joue=joue, habit=clair(c, .30), habit2=clair(c, .7), botte=('7a4a30', '6a5a78', '4f6f7a')[i % 3], revers=clair(c, .8))
    f.update(id=id_, nom=nom, cartes=[], iris=IRIS.get(yeux, IRIS['noisette']))
    FICHES['s02-' + id_] = f; CAST.append((id_, nom, e, 's02-' + id_))
M.CAST = CAST
if __name__ == '__main__': M.main()
