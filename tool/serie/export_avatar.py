"""Export d'un élève habillé, pour la bibliothèque de création et les tests.
python tool/serie/export_avatar.py <sortie> <élève> [--porte tete:toque:5,dos:medaille:1] [--desktop]
--desktop convertit les images et ajoute les 84 gestes de l'avatar, comme l'export Flutter.
"""
import argparse, io, json, re, struct
from pathlib import Path
from PIL import Image
from finition_eleves import finition, poids
from visage_avatar import visage

R=Path(__file__).resolve().parents[2]; D=R/'assets/3d/eleves'
DART=(R/'lib/data/eleves.dart').read_text(); ACC=(R/'lib/data/accessoires.dart').read_text()
ELEVES={i:(ch,int(pu),lu=='true') for i,ch,pu,lu in re.findall(r"Eleve\('(\w+)'.*?cheveux: Color\(0xFF(\w{6})\), pull: (\d), lunettes: (\w+)\)",DART)}
PULLS=re.findall(r"couleur: Color\(0xFF(\w{6})\), cours",DART)
ENCRES=re.findall(r"couleur: Color\(0xFF(\w{6})\)",ACC)
def lineaire(h):
    return [(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in (int(h[i:i+2],16)/255 for i in (0,2,4))]+[1]
def align(b):b.extend(b'\0'*(-len(b)%4))
def vue(g,b,octets):
    align(b); g['bufferViews'].append({'buffer':0,'byteOffset':len(b),'byteLength':len(octets)}); b.extend(octets)
    return len(g['bufferViews'])-1
def pack(g,b,name,portes):
    f=(D/name).read_bytes(); n=struct.unpack_from('<I',f)[0]; h=json.loads(f[4:4+n]); raw=f[4+n:]; caches={}
    def copie(k,i,transform=lambda x:x):
        key=k,i
        if key not in caches:
            a=transform(dict(h[k][i]));g.setdefault(k,[]).append(a);caches[key]=len(g[k])-1
        return caches[key]
    def bv(i):
        key='bufferViews',i
        if key not in caches:
            a=h['bufferViews'][i]; start=a.get('byteOffset',0); idx=vue(g,b,raw[start:start+a['byteLength']])
            if 'byteStride' in a:g['bufferViews'][idx]['byteStride']=a['byteStride']
            caches[key]=idx
        return caches[key]
    def ac(i):return copie('accessors',i,lambda a:{**a,'bufferView':bv(a['bufferView'])})
    def image(i):return copie('images',i,lambda a:{**a,'bufferView':bv(a['bufferView'])})
    def texture(i):return copie('textures',i,lambda t:{**t,'extensions':{'EXT_texture_webp':{'source':image(t['extensions']['EXT_texture_webp']['source'])}}})
    def material(i):
        def fn(m):
            p=dict(m['pbrMetallicRoughness']);zone=m['name'][4:].removeprefix('Peint_').split('_')[0]
            if zone in portes:p['baseColorFactor']=lineaire(ENCRES[portes[zone][1]])
            if 'baseColorTexture' in p:p['baseColorTexture']={**p['baseColorTexture'],'index':texture(p['baseColorTexture']['index'])}
            if 'normalTexture' in m:m['normalTexture']={**m['normalTexture'],'index':texture(m['normalTexture']['index'])}
            return {**m,'pbrMetallicRoughness':p}
        return copie('materials',i,fn)
    found=set()
    for m in h['meshes']:
        _,zone,ref=m['name'].split('_')
        if zone not in portes or ref!=portes[zone][0]:continue
        found.add(zone)
        g['meshes'].append({'name':m['name'],'primitives':[{**p,'attributes':{k:ac(v) for k,v in p['attributes'].items()},'indices':ac(p['indices']),'material':material(p['material'])} for p in m['primitives']]})
        g['nodes'].append({'name':m['name'],'mesh':len(g['meshes'])-1,'skin':0})
        g['scenes'][0]['nodes'].append(len(g['nodes'])-1)
    return found
def deswebp(g,b):
    for image in g['images']:
        v=g['bufferViews'][image['bufferView']];q=v.get('byteOffset',0)
        im=Image.open(io.BytesIO(b[q:q+v['byteLength']]));dest=io.BytesIO()
        alpha='A' in im.getbands() and im.getchannel('A').getextrema()[0]<255
        im.convert('RGBA' if alpha else 'RGB').save(dest,'PNG' if alpha else 'JPEG',quality=90)
        image['bufferView']=vue(g,b,dest.getvalue());image['mimeType']='image/png' if alpha else 'image/jpeg'
    for t in g['textures']:
        ext=t.get('extensions',{}).pop('EXT_texture_webp',None)
        if ext:t['source']=ext['source']
        if not t.get('extensions'):t.pop('extensions',None)
    for k in ('extensionsUsed','extensionsRequired'):
        if 'EXT_texture_webp' in g.get(k,[]):g[k].remove('EXT_texture_webp')
def gestes(g,b):
    def paquet(nom):
        f=(D/nom).read_bytes();n=struct.unpack_from('<I',f)[0];return json.loads(f[4:4+n]),f[4+n:]
    h0,raw0=paquet('gestes-avatar.bin');h1,raw1=paquet('gestes-studio.bin');hf,rf=paquet('visages-avatar.bin')
    visages={a['nom']:a for a in hf['gestes']};os={x.get('name','').replace(':',''):i for i,x in enumerate(g['nodes'])};times={}
    def ac(o,**kw):
        g['accessors'].append({'bufferView':vue(g,b,o),**kw});return len(g['accessors'])-1
    for clip in g['animations']:
        face=visages.get(clip['name'])
        if not face or not face.get('base'):continue
        count=face['images'];ips=hf['ips'];dur=face['duree'];t=struct.pack(f'<{count}f',*(i*dur/max(1,count-1) for i in range(count)))
        heure=ac(t,componentType=5126,count=count,type='SCALAR',min=[0],max=[struct.unpack_from('<f',t,len(t)-4)[0]])
        c=clip['channels'];s=clip['samplers']
        for name,k in [('Bouche',6),('Paupieres',3),('Tete',6)]:
            offset=face['visage'][name];n=count*k;out=ac(rf[offset:offset+4*n],componentType=5126,count=n,type='SCALAR')
            c.append({'sampler':len(s),'target':{'node':os[name],'path':'weights'}});s.append({'input':heure,'output':out,'interpolation':'STEP' if name=='Paupieres' else 'LINEAR'})
    for h,raw,studio in [(h0,raw0,False),(h1,raw1,True)]:
        for a in h['gestes']:
            count=a['images']; ips=h['ips'];key=(count,ips)
            if key not in times:
                t=struct.pack(f'<{count}f',*(i/ips for i in range(count)))
                times[key]=ac(t,componentType=5126,count=count,type='SCALAR',min=[0],max=[struct.unpack_from('<f',t,len(t)-4)[0]])
            c,s=[],[]
            for name,offset in a['pistes']:
                place=name.endswith('.p');node=os.get(name[:-2] if place else name)
                if node is None:continue
                length=count*(12 if place else 8)
                output=ac(raw[offset:offset+length],**({'componentType':5126,'count':count,'type':'VEC3'} if place else {'componentType':5122,'normalized':True,'count':count,'type':'VEC4'}))
                c.append({'sampler':len(s),'target':{'node':node,'path':'translation' if place else 'rotation'}});s.append({'input':times[key],'output':output,'interpolation':'LINEAR'})
            face=a if studio else visages.get(a['nom']);fr=raw if studio else rf
            if face and face['images']==count:
                for name,k in [('Bouche',6),('Paupieres',3),('Tete',6)]:
                    offset=face['visage'][name];n=count*k;out=ac(fr[offset:offset+4*n],componentType=5126,count=n,type='SCALAR')
                    c.append({'sampler':len(s),'target':{'node':os[name],'path':'weights'}});s.append({'input':times[key],'output':out,'interpolation':'STEP' if name=='Paupieres' else 'LINEAR'})
            g['animations'].append({'name':f"{a['nom']} ({a['mot']})",'channels':c,'samplers':s})
def croissance(g,etape):
    if not 1<=etape<=5:return
    taille=[1,1.05,1.10,1.16,1.22,1.28][etape]; tete=[1,.985,.965,.945,.925,.905][etape]
    for node in g['nodes']:
        nom=node.get('name'); facteur=tete if nom=='mixamorig:Head' else 1+.004*etape if nom in ('mixamorig:LeftHand','mixamorig:RightHand') else 1+.003*etape if nom in ('mixamorig:LeftFoot','mixamorig:RightFoot') else None
        if facteur is not None:node['scale']=[x*facteur for x in node.get('scale',[1,1,1])]
    for scene in g['scenes']:
        roots=scene['nodes'];scene['nodes']=[len(g['nodes'])];g['nodes'].append({'name':'CroissanceRiko','scale':[taille]*3,'children':roots,'extras':{'etape':etape,'tailleRelative':taille}})
def exporter(id, portes=None, desktop=False, etape=0, portrait_v12=False):
    portes=portes or {};ch,pu,lu=ELEVES[id]; f=(D/(id+'.bin')).read_bytes();n=struct.unpack_from('<I',f,12)[0];g=json.loads(f[20:20+n]);b=bytearray(f[28+n:]);finition(g,b)
    for m in g['materials']:
        if m['name']=='Cheveux':m['pbrMetallicRoughness']['baseColorFactor']=lineaire(ch)
        if m['name']=='Tissu':m['pbrMetallicRoughness']['baseColorFactor']=lineaire(PULLS[pu])
    chapeau=portes.get('tete',('',0))[0] in ('casquette','bonnet','paille','toque','beret','explorateur')
    if 'yeux' in portes:lu=False
    for mesh in g['meshes']:
        ps=[]
        for p in mesh['primitives']:
            nom=g['materials'][p['material']]['name']
            if nom=='Lunettes' and not lu or nom=='Accessoires' and chapeau:continue
            if chapeau and p.get('extras',{}).get('sousChapeau'):g['accessors'][p['indices']]['count']=p['extras']['sousChapeau']
            ps.append(p)
        mesh['primitives']=ps
    local=bytearray(b); b.extend((D/f'pull-{pu}.bin').read_bytes());b.extend((D/'commun.bin').read_bytes())
    found=pack(g,b,'accessoires.bin',portes)|pack(g,b,'accessoires-plus.bin',portes)
    if found!=set(portes):raise ValueError(f'Accessoires inconnus : {set(portes)-found}')
    b.extend(visage(g,local,id,len(b),portrait_v12));b[:len(local)]=local
    if desktop:deswebp(g,b);gestes(g,b);g['asset']={'version':'2.0','generator':"L'école de Riko"}
    poids(g,b)
    croissance(g,etape)
    align(b);g['buffers'][0]['byteLength']=len(b)
    j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
    return struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x4E4942)+b
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('sortie',type=Path);p.add_argument('eleves',nargs='*',choices=None);p.add_argument('--porte',default='');p.add_argument('--desktop',action='store_true');p.add_argument('--portrait-v12',action='store_true',help='Passe visage expérimentale sans changement de topologie');p.add_argument('--etape',type=int,choices=range(6),default=0); a=p.parse_args()
    portes={z:(ref,int(c)) for z,ref,c in (e.split(':') for e in a.porte.split(',') if e)}
    a.sortie.mkdir(parents=True,exist_ok=True)
    for id in a.eleves or ELEVES: (a.sortie/(id+'.glb')).write_bytes(exporter(id,portes,a.desktop,a.etape,a.portrait_v12))
