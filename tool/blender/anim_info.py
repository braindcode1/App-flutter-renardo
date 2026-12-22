import json,struct,sys,math
f=sys.argv[1]; b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
off=20+n; bl=struct.unpack('<I',b[off:off+4])[0]; bin_=b[off+8:off+8+bl]
CT={5126:('f',4),5123:('H',2),5121:('B',1),5122:('h',2),5120:('b',1)}; NC={'SCALAR':1,'VEC3':3,'VEC4':4}
def acc(i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; fmt,sz=CT[a['componentType']]; nc=NC[a['type']]
    st=bv.get('byteStride',sz*nc); base=bv.get('byteOffset',0)+a.get('byteOffset',0); out=[]
    for k in range(a['count']):
        v=struct.unpack_from('<'+fmt*nc,bin_,base+k*st)
        if a.get('normalized'): v=[x/{'h':32767,'H':65535,'b':127,'B':255}[fmt] for x in v]
        out.append(v)
    return out
names=[nd.get('name') for nd in j['nodes']]
print("bones", len(j['skins'][0]['joints']), "sample:", [names[x] for x in j['skins'][0]['joints'][:8]])
print("morph targets:", [len(p.get('targets',[])) for m in j['meshes'] for p in m['primitives']])
for a in j['animations']:
    ins=[acc(sm['input']) for sm in a['samplers']]; t=max(ins,key=len); dur=t[-1][0]; nk=len(t)
    worst=0; hip=None
    for c in a['channels']:
        s=a['samplers'][c['sampler']]; v=acc(s['output']); p=c['target']['path']
        if p=='rotation' and len(v)>2:
            q0,q1=v[0],v[-1]; d=abs(sum(x*y for x,y in zip(q0,q1))); ang=math.degrees(2*math.acos(min(1,d))); worst=max(worst,ang)
        if p=='translation' and names[c['target']['node']].endswith('Hips'):
            hip=([round(v[-1][i]-v[0][i],1) for i in range(3)], 'amp', [round(max(x[i] for x in v)-min(x[i] for x in v),1) for i in range(3)])
    interp={s.get('interpolation','LINEAR') for s in a['samplers']}
    paths={c['target']['path'] for c in a['channels']}
    print(f"{a['name']:28s} {sorted(paths)} {dur:5.2f}s keys={nk:4d} chans={len(a['channels'])} seam_max={worst:5.1f}deg root_drift={hip} {interp}")
