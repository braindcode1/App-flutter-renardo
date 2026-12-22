import json,struct,sys
def info(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
    t=0;prims=0;col=0
    for m in j['meshes']:
        for p in m['primitives']:
            prims+=1; col+= 'COLOR_0' in p['attributes']
            t+=(j['accessors'][p['indices']]['count'] if 'indices' in p else j['accessors'][p['attributes']['POSITION']]['count'])//3
    anims={a.get('name'):len(a['channels']) for a in j.get('animations',[])}
    mats=[m.get('name') for m in j.get('materials',[])]
    return dict(Ko=len(b)//1024, tris=t, primitives=prims, avec_couleur=col, noeuds_mesh=sum('mesh' in x for x in j['nodes']), anims=anims, accent='Accent' in mats, nb_mat=len(mats))
for f in sys.argv[1:]: print(f.split('/')[-2][:6], f.split('/')[-1], info(f))
