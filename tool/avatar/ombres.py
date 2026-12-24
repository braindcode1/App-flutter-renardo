"""L'ombre des creux, calculée par Blender (Cycles) aux sommets d'un modèle : ce qui donne du volume sans rien coûter au téléphone."""
import numpy as np
import bpy
def scene(portee):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=48; s.world=bpy.data.worlds.new('m'); s.world.light_settings.distance=portee; s.render.bake.target='VERTEX_COLORS'; return s
def objet(P,T,N=None,nom='o'):
    m=bpy.data.meshes.new(nom); m.from_pydata(P.tolist(),[],T.tolist()); m.update(); m.shade_smooth()
    if N is not None: m.normals_split_custom_set_from_vertices(N.tolist())
    o=bpy.data.objects.new(nom,m); bpy.context.scene.collection.objects.link(o); m.materials.append(bpy.data.materials.new('x')); return o
def ombre(P,T,N,autour=(),portee=.16,force=.75):
    """De 0 (creux) à 1 (dégagé), par sommet ; `autour` : les (sommets, triangles) qui font de l'ombre."""
    scene(portee); o=objet(P+N*.0008,T,N)
    for i,(p,t) in enumerate(autour): objet(p,t,nom=f'a{i}')
    c=o.data.color_attributes.new('ao','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=c; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.bake(type='AO')
    v=np.zeros(len(P)*4,'f4'); c.data.foreach_get('color',v); a=v.reshape(-1,4)[:,0]; a=np.where(np.isfinite(a),a,1)
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); s=a.copy(); n=np.ones(len(a))   # un voisinage : pas de grain
    for x,y in((0,1),(1,0)): np.add.at(s,e[:,x],a[e[:,y]]); np.add.at(n,e[:,x],1)
    return np.clip(1-force*(1-np.clip(s/n*1.12,0,1)),0,1)
def tete(g,B,b,d,acc,vue):
    """Assombrit les creux des cheveux et du visage d'un élève, dans ses couleurs de sommets (fichier `b`, données à partir de `d`)."""
    L=[]
    for m in g['meshes']:
        for p in m['primitives']:
            n=g['materials'][p['material']]['name']
            if m['name']=='Tete' and n in('Peau','Cheveux'): P=acc(g,B,p['attributes']['POSITION']); L.append((n,p,P,acc(g,B,p['indices']).reshape(-1,3).astype(int),acc(g,B,p['attributes']['NORMAL'])[:,:3]))
    for i,(n,p,P,T,N) in enumerate(L):
        a=ombre(P,T,N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9),[(q,t) for j,(_,_,q,t,_) in enumerate(L) if j!=i],portee=.09 if n=='Cheveux' else .14,force=.72 if n=='Cheveux' else .42)
        C,o=vue(g,B,p['attributes']['COLOR_0']); C=C.copy(); v=g['bufferViews'][g['accessors'][p['attributes']['COLOR_0']]['bufferView']]; assert v.get('byteStride',4)==4 and C.dtype==np.uint8
        t=np.c_[a**1.0,a**1.12,a**1.2] if n=='Peau' else np.repeat(a[:,None],3,1); C[:,:3]=np.rint(C[:,:3]*t); b[d+o:d+o+C.nbytes]=C.tobytes()
