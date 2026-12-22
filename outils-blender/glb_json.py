"""Lecture du JSON d'un GLB (sans dépendance) : triangles, nœuds, animations, matériaux, extras."""
import json, struct, os, sys

def lire(f):
    b = open(f, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n]), len(b)

def resume(f):
    j, taille = lire(f)
    tris = 0
    for m in j.get('meshes', []):
        for p in m['primitives']:
            acc = j['accessors'][p['indices']] if 'indices' in p else j['accessors'][p['attributes']['POSITION']]
            tris += acc['count'] // 3
    nodes = j.get('nodes', [])
    uniques = tris
    tris = 0  # triangles dessinés : chaque nœud qui porte un maillage compte (instances comprises)
    for x in nodes:
        if 'mesh' in x:
            for p in j['meshes'][x['mesh']]['primitives']:
                acc = j['accessors'][p['indices']] if 'indices' in p else j['accessors'][p['attributes']['POSITION']]
                tris += acc['count'] // 3
    anims = {}
    cibles = set()
    for a in j.get('animations', []):
        dur = 0
        for s in a['samplers']:
            acc = j['accessors'][s['input']]
            dur = max(dur, acc.get('max', [0])[0])
        anims[a.get('name')] = {'pistes': len(a['channels']), 'duree': round(dur, 3)}
        for c in a['channels']:
            cibles.add(nodes[c['target']['node']].get('name'))
    return {
        'octets': taille, 'tris': tris, 'tris_uniques': uniques,
        'noeuds_mesh': sum('mesh' in x for x in nodes),
        'noms_noeuds': sorted(x.get('name', '') for x in nodes),
        'anims': anims, 'cibles': sorted(c for c in cibles if c),
        'materiaux': sorted({m.get('name', '') for m in j.get('materials', [])}),
        'extras': sorted(x.get('name', '') for x in nodes if 'extras' in x) + (['scene'] if any('extras' in s for s in j.get('scenes', [])) else []),
        'couleur': sum('COLOR_0' in p['attributes'] for m in j.get('meshes', []) for p in m['primitives']),
    }

if __name__ == '__main__':
    racine, sortie = sys.argv[1], sys.argv[2]
    res = {}
    for d in ['circuit', 'objets', 'objets-anim', 'animaux']:
        for f in sorted(os.listdir(os.path.join(racine, d))):
            if f.endswith('.glb'):
                res[f'{d}/{f}'] = resume(os.path.join(racine, d, f))
    json.dump(res, open(sortie, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(res), 'fichiers')
