"""Valeurs des clés d'animation d'un GLB : pour vérifier boucles et comparer avant/après."""
import struct, sys, json
from glb_json import lire

def donnees(f):
    b = open(f, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    off = 20 + n
    ln = struct.unpack('<I', b[off:off + 4])[0]
    binc = b[off + 8: off + 8 + ln]
    return j, binc

def acc(j, binc, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    assert a['componentType'] == 5126, a
    st = bv.get('byteStride', 4 * nc); o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return [struct.unpack_from('<%df' % nc, binc, o + k * st) for k in range(a['count'])]

def pistes(f):
    j, binc = donnees(f)
    res = {}
    for a in j.get('animations', []):
        for c in a['channels']:
            s = a['samplers'][c['sampler']]
            t = [x[0] for x in acc(j, binc, s['input'])]
            v = acc(j, binc, s['output'])
            res[(a.get('name'), j['nodes'][c['target']['node']].get('name'), c['target']['path'])] = (t, v, s.get('interpolation', 'LINEAR'))
    return res

if __name__ == '__main__':
    for f in sys.argv[1:]:
        for k, (t, v, it) in pistes(f).items():
            print(f.split('/')[-1], k, it, len(t), 't=%.2f..%.2f' % (t[0], t[-1]), 'debut', [round(x, 3) for x in v[0]], 'fin', [round(x, 3) for x in v[-1]])
