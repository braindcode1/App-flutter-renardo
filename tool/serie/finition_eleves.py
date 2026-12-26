"""Finition 3D de la classe : mêmes maillages, os et gestes, nouveaux matériaux.
Utilisé par l'export GLB ; reproduit dans habiller() pour l'application hors ligne.
Les couleurs des vêtements, des yeux, de peau et de cheveux restent celles des élèves.
"""
from typing import Any

# Les matières plastiques ou métalliques du vêtement d'origine deviennent des textiles.
# Le relief de peau est conservé mais moins prononcé, notamment sur les mains.
MATIERES = {
    'Material_0': (0.90, 0.62),
    'MainCinqDoigts': (0.71, 0.18),
    'Peau': (0.69, 0.16),
    'Cheveux': (0.49, None),
    'Oeil': (0.20, None),
    'Reflet': (0.30, None),
    'Paupiere': (0.69, None),
    'Bouche': (0.65, None),
    'Levres': (0.55, None),
    'Tissu': (0.92, None),
    'Accessoires': (0.43, None),
    'Lunettes': (0.33, None),
}

def finition(g: dict[str, Any], payload: bytearray) -> None:
    """Ne modifie que les paramètres PBR et COLOR_0, jamais les offsets ou l'animation."""
    for m in g['materials']:
        nom = m.get('name')
        if nom not in MATIERES:
            continue
        rugosite, relief = MATIERES[nom]
        pbr = m['pbrMetallicRoughness']
        pbr['metallicFactor'] = 0
        pbr['roughnessFactor'] = rugosite
        if relief is not None and 'normalTexture' in m:
            m['normalTexture']['scale'] = relief
        if nom == 'Reflet':
            m['emissiveFactor'] = [0.68, 0.68, 0.68]
    vus = set()
    for mesh in g['meshes']:
        for p in mesh['primitives']:
            nom = g['materials'][p['material']]['name']
            index = p['attributes'].get('COLOR_0')
            if nom not in ('Cheveux', 'Lunettes') or index is None or index in vus:
                continue
            vus.add(index)
            a = g['accessors'][index]
            if a['componentType'] != 5121 or a['type'] != 'VEC4' or not a.get('normalized'):
                continue
            v = g['bufferViews'][a['bufferView']]
            debut = v.get('byteOffset', 0) + a.get('byteOffset', 0)
            pas = v.get('byteStride', 4)
            if debut + (a['count'] - 1) * pas + 4 > len(payload):
                raise ValueError(f'Couleur {nom} hors du paquet individuel')
            for i in range(debut, debut + a['count']*pas, pas):
                for k in range(3):
                    c = payload[i+k]
                    # Éclaire légèrement les creux des mèches sans changer leur teinte.
                    # Lunettes : une monture mate à contraste lisible.
                    payload[i+k] = min(255, (86*c+2850)//100 if nom == 'Cheveux' else c+4)

    poids(g,payload)

def poids(g, b: bytearray, base=0) -> None:
    """Normalise les poids quantifiés ; remet à zéro les jointures inutilisées."""
    import struct
    vus=set()
    for mesh in g['meshes']:
        for p in mesh['primitives']:
            i=p['attributes'].get('WEIGHTS_0');j=p['attributes'].get('JOINTS_0')
            if i is None or j is None or i in vus:continue
            vus.add(i);a=g['accessors'][i];q=g['accessors'][j]
            if a['componentType'] not in (5121,5123) or q['componentType'] not in (5121,5123) or not a.get('normalized') or a['type']!='VEC4' or q['type']!='VEC4':continue
            wsize=1 if a['componentType']==5121 else 2;jsize=1 if q['componentType']==5121 else 2;maxw=255 if wsize==1 else 65535
            v=g['bufferViews'][a['bufferView']];z=g['bufferViews'][q['bufferView']]
            ow=v.get('byteOffset',0)+a.get('byteOffset',0)-base;oj=z.get('byteOffset',0)+q.get('byteOffset',0)-base;pw=v.get('byteStride',4*wsize);pj=z.get('byteStride',4*jsize);n=a['count']
            if min(ow,oj)<0 or n<1 or ow+(n-1)*pw+4*wsize>len(b) or oj+(n-1)*pj+4*jsize>len(b):continue
            fmt='<4B' if wsize==1 else '<4H';jfmt='<4B' if jsize==1 else '<4H'
            for k in range(n):
                o=ow+k*pw;jo=oj+k*pj;w=list(struct.unpack_from(fmt,b,o));m=maxw-sum(w)
                if m:
                    i=w.index(max(w));w[i]=min(maxw,max(0,w[i]+m));struct.pack_into(fmt,b,o,*w)
                joints=list(struct.unpack_from(jfmt,b,jo));struct.pack_into(jfmt,b,jo,*[x if w[k] else 0 for k,x in enumerate(joints)])
