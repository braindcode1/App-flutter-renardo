"""Riko — finition cinéma Blender 4.3+, à partir du GLB mobile validé.

Usage: blender -b -t 6 --python cinema_riko.py -- Riko_Lapin_Studio.glb sortie [--preview]
Groom réel polygonal (fibres effilées, sous-poil/poils de garde/oreilles) avec poids
de peau hérités des triangles de départ. Le modèle d'origine et ses 18 actions restent
présents; les matières sont différenciées, la scène et tous les atlas sont embarqués.
"""
from pathlib import Path
import bpy, math, sys, time, hashlib
from mathutils import Vector
import numpy as np

args=sys.argv[sys.argv.index('--')+1:]
SRC=Path(args[0]).resolve(); OUT=Path(args[1]).resolve(); OUT.mkdir(parents=True,exist_ok=True)
PREVIEW='--preview' in args
BUILD_ONLY='--build-only' in args
rng=np.random.default_rng(20261225)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SRC))
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
core=bpy.data.objects['char1'];ears=bpy.data.objects['Accessoires']
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere') and o.type=='MESH':bpy.data.objects.remove(o,do_unlink=True)
actions=list(bpy.data.actions)
def action_digest(actions):
    h=hashlib.sha256()
    for a in sorted(actions,key=lambda a:a.name):
        h.update(a.name.encode())
        for fc in sorted(a.fcurves,key=lambda f:(f.data_path,f.array_index)):
            h.update((fc.data_path+':'+str(fc.array_index)).encode())
            for key in ('co','handle_left','handle_right'):
                values=np.empty(len(fc.keyframe_points)*2,np.float32)
                fc.keyframe_points.foreach_get(key,values);h.update(values.tobytes())
            h.update('|'.join(k.interpolation for k in fc.keyframe_points).encode())
    return h.hexdigest()
original_action_digest=action_digest(actions)
for a in actions:a.use_fake_user=True
ad=arm.animation_data
for t in ad.nla_tracks:t.mute=True
idle=next(a for a in actions if a.name.startswith('Idle_11'))
ad.action=idle
if hasattr(ad,'action_slot') and hasattr(idle,'slots') and len(idle.slots):ad.action_slot=idle.slots[0]
scene=bpy.context.scene
scene.render.fps=24
scene.frame_set(11)
scene.frame_start=1;scene.frame_end=44

def log(*k):print('RIKO CINE:',*k,flush=True)
def box(o):
    b=[o.matrix_world@Vector(v) for v in o.bound_box]
    return np.array([list(v) for v in b])
def collection(n):
    c=bpy.data.collections.new(n);scene.collection.children.link(c);return c

stage=collection('03 • STUDIO / caméra et lumière')
groom=collection('02 • GROOM CINÉMA / fibres skinnées')
char_collection=collection('01 • RIKO / modèle et rig')
for o in [core,ears,arm]:
    for c in list(o.users_collection):c.objects.unlink(o)
    char_collection.objects.link(o)

def link_object(name,data,coll=stage):
    o=bpy.data.objects.new(name,data);coll.objects.link(o);return o

def aim(o,to):o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def area(n,pos,power,sz,color,target=(0,0,.92),shape='DISK',sy=None):
    d=bpy.data.lights.new(n,'AREA');d.energy=power;d.shape=shape;d.size=sz
    if sy is not None:d.size_y=sy
    d.color=color;o=link_object(n,d);o.location=pos;aim(o,target);return o
def material(n,base,rough=.7):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*base,1);p.inputs['Roughness'].default_value=rough
    return m,p
# Studio physique : key diffuse, fill large, contre-jour chaud, fond crème
area('KEY • boîte à lumière',(-2.2,-3.15,3.1),260,2.1,(1,.91,.79))
area('FILL • douceur',(2.4,-3.0,1.9),78,2.75,(.89,.95,1))
area('RIM • contour',(1.4,1.4,2.65),210,1.5,(1,.84,.64))
area('BOUNCE • visage',(-.4,-2.7,.45),28,2.0,(1,.94,.88))
world=bpy.data.worlds.new('Studio • lumière ambiante');world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.24,.19,.15,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.24
scene.world=world
# Cyclorama continu : aucun horizon dans les portraits, rebond chaud naturel.
m,_=material('Fond ivoire • studio',(.63,.49,.35),.93)
profile=[(-6.,-.025),(1.0,-.025)]
for t in np.linspace(0,np.pi/2,36)[1:]:profile.append((1+1.5*np.sin(t),-.025+1.5*(1-np.cos(t))))
profile.append((2.5,6.0))
cycverts=[(xx,yy,zz) for yy,zz in profile for xx in (-7.0,7.0)]
cycfaces=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(profile)-1)]
me=bpy.data.meshes.new('Cyclorama sans horizon');me.from_pydata(cycverts,[],cycfaces);me.update()
for poly in me.polygons:poly.use_smooth=True
plane=link_object('Cyclorama • ivoire continu',me);plane.data.materials.append(m)
camd=bpy.data.cameras.new('Portrait 85 mm');cam=link_object('CINEMA • caméra portrait',camd)
camd.type='PERSP';camd.lens=80;camd.sensor_width=36
camd.dof.use_dof=False
scene.camera=cam

def camera(angle=0,full=False):
    a=math.radians(angle);target=Vector((-.006,0,.91 if not full else .67))
    d=2.50 if not full else 3.55
    cam.location=target+Vector((math.sin(a)*d,-math.cos(a)*d,.05))
    aim(cam,target)
camera(0)
scene.render.engine='CYCLES';scene.cycles.samples=28 if PREVIEW else 160
scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.015;scene.cycles.adaptive_min_samples=16
scene.cycles.use_denoising=False
scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=3
scene.cycles.transmission_bounces=2;scene.cycles.transparent_max_bounces=4
scene.render.resolution_x=720 if PREVIEW else 1200
scene.render.resolution_y=900 if PREVIEW else 1500
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
try:scene.view_settings.look='AgX - Medium High Contrast'
except:pass
scene.view_settings.exposure=-.14
scene.view_settings.gamma=1
scene.render.film_transparent=False

def render(name,angle=0,full=False):
    camera(angle,full);scene.render.filepath=str(OUT/name)
    log('Rendu',name,angle,scene.cycles.samples)
    bpy.ops.render.render(write_still=True)

if not BUILD_ONLY:render('01_avant.png',0)
# ----- Données de surface en coordonnées locales centimètres -----
def get_verts(o):
    a=np.empty((len(o.data.vertices)*3,),np.float32);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def get_normals(o):
    # vertex.normal correspond à la surface lissée importée.
    a=np.empty((len(o.data.vertices)*3,),np.float32);o.data.vertices.foreach_get('normal',a);return a.reshape(-1,3)
def norm(a):
    return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-8)
def imgdata(name):
    im=bpy.data.images[name];w,h=im.size[:]
    a=np.empty(len(im.pixels),np.float32);im.pixels.foreach_get(a)
    return a.reshape(h,w,4)[...,:3]
atlas=imgdata('Image_0');hands=imgdata('main_base')
def sample_uv(im,uv):
    h,w,_=im.shape
    x=np.clip(np.round(uv[...,0]*(w-1)).astype(int),0,w-1)
    y=np.clip(np.round(uv[...,1]*(h-1)).astype(int),0,h-1)
    return im[y,x]
def lin(x):return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)

def meshdata(o):
    m=o.data;m.calc_loop_triangles()
    P=get_verts(o);N=get_normals(o)
    vi=np.array([t.vertices[:] for t in m.loop_triangles],np.int32)
    li=np.array([t.loops[:] for t in m.loop_triangles],np.int32)
    pi=np.array([t.polygon_index for t in m.loop_triangles],np.int32)
    UV=np.zeros((len(m.loops),2),np.float32)
    if m.uv_layers.active:
        m.uv_layers.active.data.foreach_get('uv',UV.ravel())
    mi=np.array([m.polygons[i].material_index for i in pi],np.int32)
    pos=P[vi];center=pos.mean(1);tuv=UV[li]
    area=.5*np.linalg.norm(np.cross(pos[:,1]-pos[:,0],pos[:,2]-pos[:,0]),axis=1)
    weights=np.zeros((len(P),len(o.vertex_groups)),np.float32)
    for v in m.vertices:
        for g in v.groups:weights[v.index,g.group]=g.weight
    return dict(o=o,P=P,N=N,vi=vi,pi=pi,tuv=tuv,mi=mi,center=center,area=area,weights=weights)

D=meshdata(core);E=meshdata(ears)
# Couleurs d'origine sRGB; les fibres reprendront les mêmes teintes.
C=sample_uv(atlas,D['tuv'].mean(1));mi=D['mi']
H=sample_uv(hands,D['tuv'].mean(1));C[mi==1]=H[mi==1]
P=D['center']*.01;x,y,z=P.T
uv=D['tuv'].mean(1);u,v=uv.T
# Les deux yeux sont deux îlots bien identifiés de l'atlas (axe V inversé par Blender).
eye_uv=((u-.623)**2/.051**2+(v-(1-.646))**2/.051**2<1)|((u-.705)**2/.052**2+(v-(1-.947))**2/.051**2<1)
# Retirer toute zone d'iris et sclère dans la sphère frontale; l'atlas seul ne suffit pas aux frontières.
eye_xyz=(((np.abs(x)-.137)/.091)**2+((z-.923)/.088)**2<1)&(y<-.175)
r,g,b=C.T
warm=(r>.48)&(r>g-.035)&(g>b-.065)
beige=(r>.48)&((r-b)>.07)
nose=((x+.003)/.050)**2+((z-.815)/.027)**2<1.10
nose&=(y<-.286)&((C.max(1)<.46)|((r-g<.027)&(g-b<.045)))&(mi==0)
black=(C.max(1)<.30)&(mi==0)
brow=black&(z>.97)&(z<1.075)&(y<-.17)&(np.abs(x)>.045)&(np.abs(x)<.235)&(~eye_uv)&(~eye_xyz)
eye_full=eye_uv&(mi==0)&(z>.78)&(z<1.08)&(y<-.11)
cloth=(g-r>.045)&(g-b>.035)&(z>.13)&(z<.72)&(mi==0)
head=(z>.695)&(z<1.17)&(mi==0)&warm&(~eye_uv)&(~black)&(~nose)
# La peau des paupières peut recevoir du duvet. Les seuls globes blancs/iris restent nus.
eyecore=(((np.abs(x)-.137)/.072)**2+((z-.923)/.075)**2<1)&(y<-.175)&(C.min(1)>.65)
head &= ~eyecore
# Cou et poignet doux; jamais le texte du pull.
bodyhands=(mi==1)&warm
# Empêcher les fibres de traverser le bord des paupières ou des lunettes : zone tampon.
guard_zone=~((((np.abs(x)-.14)/.100)**2+((z-.925)/.102)**2<1)&(y<-.195)&(np.abs(x)>.045)&(z>.83))
smile_z=.762+.019*np.minimum(1,np.abs((x+.005)/.066))**1.8
head &= ~((np.abs(x+.005)<.073)&(np.abs(z-smile_z)<.0045)&(y<-.21))
# Lissage limité du crâne et des pommettes, par groupe de positions soudées:
# les doubles UV suivent le même déplacement, les yeux, lunettes et lèvres ne bougent pas.
def soft_sculpt(D,mask):
    old=D['P'].copy()
    unique,inv=np.unique(np.round(old*1000).astype(np.int32),axis=0,return_inverse=True)
    U=unique.astype(np.float64)/1000.
    # Moyenne des coordonnées exactes, pas de quantification en sortie.
    counts=np.bincount(inv,minlength=len(U))
    U=np.column_stack([np.bincount(inv,weights=old[:,k],minlength=len(U))/counts for k in range(3)])
    eligible=np.bincount(inv[D['vi'][mask].ravel()],minlength=len(U))
    total=np.bincount(inv[D['vi'].ravel()],minlength=len(U))
    w=np.clip(eligible/np.maximum(total,1),0,1)
    ux,uy,uz=(U*.01).T
    # Visage latéral et sommet seulement; raccord douce sur la tête.
    cheek=np.clip((np.abs(ux)-.15)/.1,0,1)*np.clip((.91-uz)/.13,0,1)
    scalp=np.clip((uz-.97)/.14,0,1)
    w*=np.maximum(cheek*.85,scalp*.60)
    ee=np.array([e.vertices[:] for e in D['o'].data.edges],np.int32)
    edges=np.unique(np.sort(inv[ee],axis=1),axis=0);edges=edges[edges[:,0]!=edges[:,1]]
    ii=np.concatenate([edges[:,0],edges[:,1]]);jj=np.concatenate([edges[:,1],edges[:,0]])
    deg=np.bincount(ii,minlength=len(U))
    V=U.copy()
    for _ in range(3):
        av=np.column_stack([np.bincount(ii,weights=V[jj,k],minlength=len(U))/np.maximum(deg,1) for k in range(3)])
        V+=(av-V)*(.35*w*(deg>0))[:,None]
    move=V-U;move*=np.minimum(1,.38/np.maximum(np.linalg.norm(move,axis=1),1e-8))[:,None]
    result=(old+move[inv]).astype(np.float32)
    D['o'].data.vertices.foreach_set('co',result.ravel());D['o'].data.update()
    log('Lissage cinéma',int((np.linalg.norm(move,axis=1)>.0005).sum()),'positions soudées; max cm',float(np.linalg.norm(move,axis=1).max()))
    return meshdata(D['o'])
D=soft_sculpt(D,head)
# Détend l'ouverture des yeux de 5,5 % sans modifier la monture.
# Tous les doubles UV d'une même position subissent le même déplacement.
PV=D['P'].copy();_,iv=np.unique(np.round(PV*1000).astype(np.int32),axis=0,return_inverse=True)
Z=PV[:,2];shift=np.zeros(len(PV),np.float32)
for sign in (-1,1):
    m=eye_full&(D['center'][:,0]*sign>0)
    if not np.any(m):continue
    ix=np.unique(D['vi'][m].ravel())
    cz=(Z[ix].min()+Z[ix].max())*.5
    strength=np.bincount(D['vi'][m].ravel(),minlength=len(PV))/np.maximum(np.bincount(D['vi'].ravel(),minlength=len(PV)),1)
    shift+=-.055*(Z-cz)*strength
# Narines très peu creusées en vraie géométrie, à l'intérieur du nez.
px,py,pz=PV.T
nas=np.exp(-((np.abs(px+.3)-1.75)/.55)**2)*np.exp(-((pz-80.8)/.40)**2)*np.clip((-py-27.5)/2.0,0,1)
nd=.16*nas
qq=np.bincount(iv,weights=shift,minlength=iv.max()+1)/np.bincount(iv,minlength=iv.max()+1)
nn=np.bincount(iv,weights=nd,minlength=iv.max()+1)/np.bincount(iv,minlength=iv.max()+1)
PV[:,2]+=qq[iv];PV[:,1]+=nn[iv]
D['o'].data.vertices.foreach_set('co',PV.ravel());D['o'].data.update()
D=meshdata(D['o'])
# Corps et iris : différencier physiquement les surfaces sans supprimer aucune texture.
def duplicate_material(src,n,rough,spec=None,sheen=None,coat=None,metal=0):
    m=src.copy();m.name=n;p=m.node_tree.nodes.get('Principled BSDF')
    def unlinked(k,value):
        s=p.inputs.get(k)
        if s is None:return
        for l in list(s.links):m.node_tree.links.remove(l)
        s.default_value=value
    unlinked('Metallic',metal);unlinked('Roughness',rough)
    if spec is not None:unlinked('Specular IOR Level',spec)
    if sheen is not None:unlinked('Sheen Weight',sheen)
    if coat is not None:unlinked('Coat Weight',coat)
    return m,p
base=core.data.materials[0]
def addmat(m):core.data.materials.append(m);return len(core.data.materials)-1
furbase,p=duplicate_material(base,'Riko • peau sous fourrure / crème',.86,.19,.35,0)
fur_i=addmat(furbase)
knit,p=duplicate_material(base,'Riko • pull jersey tricoté',.84,.23,.55,0)
knit_i=addmat(knit)
# Bump textile fin à l'échelle de l'objet; respecte le relief / normal map original.
nt=knit.node_tree;old=p.inputs['Normal'].links[0].from_socket if p.inputs['Normal'].links else None
tex=nt.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=290;tex.inputs['Detail'].default_value=2.4;tex.inputs['Roughness'].default_value=.63
tex.location=(-500,-450)
wave=nt.nodes.new('ShaderNodeTexWave');wave.wave_type='BANDS';wave.bands_direction='Z';wave.inputs['Scale'].default_value=180;wave.inputs['Distortion'].default_value=1.5;wave.inputs['Detail'].default_value=2
wave.location=(-500,-650)
mix=nt.nodes.new('ShaderNodeMath');mix.operation='MULTIPLY';nt.links.new(tex.outputs['Fac'],mix.inputs[0]);nt.links.new(wave.outputs['Color'],mix.inputs[1]);mix.location=(-250,-500)
bn=nt.nodes.new('ShaderNodeBump');bn.inputs['Strength'].default_value=.37;bn.inputs['Distance'].default_value=.0022
nt.links.new(mix.outputs[0],bn.inputs['Height'])
if old:nt.links.new(old,bn.inputs['Normal'])
nt.links.new(bn.outputs['Normal'],p.inputs['Normal'])
eye,p=duplicate_material(base,'Riko • yeux / cornée douce',.43,.055,0,0)
eye_i=addmat(eye)
# Iris haute définition issus du vrai atlas et recentrés.
iris_path=SRC.parent/'Riko_Cinema_yeux.png'
if not iris_path.exists():raise FileNotFoundError('Exécuter iris_cinema_riko.py avant la finition cinéma')
iris_tex=bpy.data.images.load(str(iris_path),check_existing=True);iris_tex.pack()
for nd in eye.node_tree.nodes:
    if nd.type=='TEX_IMAGE' and nd.image and nd.image.name=='Image_0':nd.image=iris_tex
nt=eye.node_tree;old=p.inputs['Base Color'].links[0].from_socket;mul=nt.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;mul.inputs[2].default_value=(.95,.91,.83,1);nt.links.new(old,mul.inputs[1]);nt.links.new(mul.outputs[0],p.inputs['Base Color'])
nosemat,p=duplicate_material(base,'Riko • nez cacao / pores satinés',.49,.21,0,.02)
nose_i=addmat(nosemat)
nt=nosemat.node_tree;old=p.inputs['Base Color'].links[0].from_socket
mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MIX';mix.inputs[0].default_value=.83;mix.inputs[2].default_value=(.040,.018,.010,1);nt.links.new(old,mix.inputs[1]);nt.links.new(mix.outputs[0],p.inputs['Base Color'])
old=p.inputs['Normal'].links[0].from_socket if p.inputs['Normal'].links else None
ntx=nt.nodes.new('ShaderNodeTexVoronoi');ntx.inputs['Scale'].default_value=310;ntx.feature='DISTANCE_TO_EDGE'
bn=nt.nodes.new('ShaderNodeBump');bn.inputs['Distance'].default_value=.0005;bn.inputs['Strength'].default_value=.19
nt.links.new(ntx.outputs['Distance'],bn.inputs['Height'])
if old:nt.links.new(old,bn.inputs['Normal'])
nt.links.new(bn.outputs['Normal'],p.inputs['Normal'])
# monture noire, sauf nez : la texture d'origine est conservée.
glasses,p=duplicate_material(base,'Riko • monture noir satiné',.30,.38,0,.07)
glass_i=addmat(glasses)
browmat,p=duplicate_material(base,'Riko • sourcils / velours brun',.88,.18,.4,0)
brow_i=addmat(browmat)
# L'atlas retouché ne change que les deux yeux; utiliser sa même version sur
# toutes les matières du corps pour empêcher une couture entre deux triangles d'un iris.
for m in core.data.materials:
    for nd in m.node_tree.nodes:
        if nd.type=='TEX_IMAGE' and nd.image and nd.image.name=='Image_0':nd.image=iris_tex
# Chaque polygon reçoit un matériau selon le centroïde UV des triangles originaux.
for mask,idx in [(head,fur_i),(cloth,knit_i),(eye_full,eye_i),(black&eye_xyz&(~eye_uv),glass_i),(brow,brow_i),(nose,nose_i)]:
    for poly_id in np.unique(D['pi'][mask]):core.data.polygons[int(poly_id)].material_index=idx
log('triangles candidats tête',int(head.sum()),'tissu',int(cloth.sum()),'yeux',int(eye_full.sum()),'nez',int(nose.sum()),'sourcils',int(brow.sum()))

# Détails de surface riggés — sourire en fin liseré et deux narines ombrées.
# Les rayons sont projetés sur le vrai triangle, les poids viennent de ses barycentres.
from mathutils.bvhtree import BVHTree
bvh=BVHTree.FromPolygons(D['P'],[tuple(t) for t in D['vi']],all_triangles=True)
decal_P=[];decal_W=[];decal_C=[];decal_faces=[]
def surface(x,z,color,alpha):
    hit,n,j,dist=bvh.ray_cast(Vector((x*100,-50,z*100)),Vector((0,1,0)),100)
    if hit is None:raise ValueError(('Rayon visage',x,z))
    A,B,C=D['P'][D['vi'][j]]
    va=B-A;vb=C-A;vc=np.array(hit)-A
    aa=np.dot(va,va);ab=np.dot(va,vb);bb=np.dot(vb,vb)
    den=aa*bb-ab*ab
    if den<1e-10: w=np.array([1.,0,0])
    else:
        l=(bb*np.dot(vc,va)-ab*np.dot(vc,vb))/den;q=(aa*np.dot(vc,vb)-ab*np.dot(vc,va))/den
        w=np.array([1-l-q,l,q]);w=np.clip(w,0,1);w/=w.sum()
    decal_P.append(np.array(hit)+np.array(n)*.014)
    ww=w@D['weights'][D['vi'][j]];ww/=max(ww.sum(),1e-8);decal_W.append(ww)
    decal_C.append((*color,alpha));return len(decal_P)-1
# Smile sur le vrai creux de la lèvre: 3 points transversalement, alpha nul au bord.
for typ in ('smile','philtrum'):
    base_i=len(decal_P);N=45 if typ=='smile' else 16
    for i,t in enumerate(np.linspace(-1,1,N)):
        if typ=='smile':
            xx=-.005+.066*t;zz=.762+.019*abs(t)**1.8
            width=.00115*(.38+.62*np.sin(np.pi*i/(N-1))**.35)
        else:
            xx=-.005;zz=.774+.011*t;width=.0010
        fade=(.25+.75*np.sin(np.pi*i/(N-1))**.5)
        for k in (-1,0,1):
            X=xx+k*width if typ=='philtrum' else xx
            Z=zz+k*width if typ=='smile' else zz
            surface(X,Z,(.11,.040,.026),fade*(.78 if typ=='smile' else .64) if k==0 else 0.)
    for j in range(N-1):
        for k in range(2):
            a=base_i+j*3+k;decal_faces.extend([(a,a+1,a+4),(a,a+4,a+3)])
# Ombres des narines, épousent les deux fossettes sculptées; bord doux transparent.
for sx in (-1,1):
    cx=-.003+sx*.0175;cz=.808
    c=surface(cx,cz,(.008,.0028,.0015),.94)
    N=20
    for q,r in enumerate((.58,1.0)):
        for t in np.linspace(0,2*np.pi,N,endpoint=False):
            xx=cx+.0054*r*np.cos(t);zz=cz+.0032*r*np.sin(t)+sx*.0014*r*np.cos(t)
            surface(xx,zz,(.008,.0028,.0015),.82 if q==0 else 0.)
    for j in range(N):
        a=c+1+j;an=c+1+(j+1)%N;aa=a+N;bb=an+N
        decal_faces.extend([(c,a,an),(a,aa,bb),(a,bb,an)])
me=bpy.data.meshes.new('Riko • creux du museau');me.from_pydata(decal_P,[],decal_faces);me.update()
dec=link_object('Visage • sourire naturel, philtrum et narines',me,groom)
dec.parent=arm;dec.matrix_parent_inverse=core.matrix_parent_inverse.copy();dec.matrix_basis=core.matrix_basis.copy()
dm,dp=material('Riko • creux veloutés du museau',(.10,.03,.015),.85)
vn=dm.node_tree.nodes.new('ShaderNodeVertexColor');vn.layer_name='Crease';dm.node_tree.links.new(vn.outputs['Color'],dp.inputs['Base Color']);dm.node_tree.links.new(vn.outputs['Alpha'],dp.inputs['Alpha'])
dp.inputs['Specular IOR Level'].default_value=.08
try:dm.surface_render_method='DITHERED'
except:pass
me.materials.append(dm);attr=me.color_attributes.new(name='Crease',domain='POINT',type='FLOAT_COLOR')
attr.data.foreach_set('color',np.asarray(decal_C,np.float32).ravel())
ww=np.asarray(decal_W)
for i,srcg in enumerate(core.vertex_groups):
    ids=np.flatnonzero(ww[:,i]>1e-5)
    if len(ids):
        vg=dec.vertex_groups.new(name=srcg.name)
        for j in ids:vg.add([int(j)],float(ww[j,i]),'REPLACE')
md=dec.modifiers.new('Armature • peau du museau','ARMATURE');md.object=arm
log('Détails museau',len(decal_P),'sommets projetés et skinnés')

# ----- GROOM skin-weighted : vraies fibres polygonales effilées -----
groom_mat,p=material('Riko • fibres de fourrure (couleurs interpolées)',(.58,.42,.29),.83)
nt=groom_mat.node_tree;vcol=nt.nodes.new('ShaderNodeVertexColor');vcol.layer_name='FurColor';nt.links.new(vcol.outputs['Color'],p.inputs['Base Color'])
p.inputs['Specular IOR Level'].default_value=.26
p.inputs['Sheen Weight'].default_value=.38
p.inputs['Subsurface Weight'].default_value=.012
p.inputs['Subsurface Radius'].default_value=(.8,.34,.19)

def groom_mesh(D,mask,count,name,mode='under',rgb=None):
    choices=np.flatnonzero(mask);aa=D['area'][choices];aa=aa/aa.sum()
    if not len(choices):log('Zone vide',name);return None
    ids=rng.choice(choices,size=count,p=aa)
    uvv=rng.random((count,2));a=np.sqrt(uvv[:,0]);w=np.column_stack([1-a,a*(1-uvv[:,1]),a*uvv[:,1]]).astype(np.float32)
    tri=D['vi'][ids];p0=np.sum(D['P'][tri]*w[...,None],axis=1)
    nor=norm(np.sum(D['N'][tri]*w[...,None],axis=1))
    # Direction du pelage : peigné vers le bas et dehors, sur le front vers la mèche,
    # sur les oreilles dans l'axe vertical. Un léger bruit organique varie la courbure.
    pos=p0*.01;x,y,z=pos.T
    sign=np.sign(x+.006)
    desired=np.column_stack([.62*sign,np.zeros(count),-np.ones(count)*.68])
    if mode=='brow':
        desired=np.column_stack([.95*sign,np.zeros(count),.20*np.ones(count)])
    elif mode.startswith('ear'):
        desired=np.column_stack([.24*sign,np.zeros(count),np.ones(count)])
    elif mode=='cloth':
        desired=np.column_stack([np.ones(count)*.13,np.zeros(count),-np.ones(count)])
    elif mode=='hands':
        desired=np.column_stack([.68*sign,np.zeros(count),-np.ones(count)*.2])
    else:
        crown=np.clip((z-1.03)/.10,0,1)
        desired[:,2]+=1.7*crown
    desired+=rng.normal(0,.19,(count,3))
    tangent=desired-nor*np.sum(desired*nor,axis=1,keepdims=True)
    bad=np.linalg.norm(tangent,axis=1)<1e-4;tangent[bad]=np.cross(nor[bad],np.array([0,1.,0.]))
    tangent=norm(tangent)
    # cm (mesh importé) : sous-poil 3.6–6.2 mm, garde/oreilles plus longs.
    if mode=='under':
        L=rng.uniform(.36,.64,count)*(1+.40*np.clip((np.abs(x)-.16)/.14,0,1))
        lift=.41;comb=.77;rad=rng.uniform(.019,.028,count)
    elif mode=='guard':
        L=rng.uniform(.74,1.22,count)*(1+.65*np.clip((np.abs(x)-.16)/.14,0,1))
        lift=.36;comb=.93;rad=rng.uniform(.014,.023,count)
    elif mode=='brow':
        L=rng.uniform(.25,.48,count);lift=.31;comb=.89;rad=rng.uniform(.013,.023,count)
    elif mode=='ear_inner':
        L=rng.uniform(.22,.47,count);lift=.31;comb=.85;rad=rng.uniform(.012,.019,count)
    elif mode=='ear_outer':
        L=rng.uniform(.48,.82,count);lift=.46;comb=.84;rad=rng.uniform(.017,.026,count)
    elif mode=='cloth':
        L=rng.uniform(.075,.16,count);lift=.58;comb=.67;rad=rng.uniform(.009,.015,count)
    else:
        L=rng.uniform(.14,.28,count);lift=.46;comb=.82;rad=rng.uniform(.012,.019,count)
    # Rayon et profil effilés; trois anneaux et quatre côtés rendent des fibres
    # géométriques visibles sous éclairage rasant. La racine est légèrement incrustée.
    rings=3;sides=3
    ts=np.array([0,.52,1.],np.float32)
    center=p0[:,None,:]+L[:,None,None]*(nor[:,None,:]*(lift*np.sin(ts*np.pi/2))[None,:,None]+tangent[:,None,:]*(comb*(.42*ts+.58*ts*ts))[None,:,None])-nor[:,None,:]*.014
    dir=norm(nor[:,None,:]*(lift*np.pi/2*np.cos(ts*np.pi/2))[None,:,None]+tangent[:,None,:]*(comb*(.42+1.16*ts))[None,:,None])
    axis=norm(np.cross(dir,tangent[:,None,:]));bad=np.linalg.norm(axis,axis=2)<.01
    axis[bad]=norm(np.cross(dir[bad],np.array([1.,0,0.])))
    axis2=norm(np.cross(dir,axis))
    angles=np.arange(sides)*2*np.pi/sides
    taper=np.array([1,.68,.07])
    offset=(axis[:,:,None,:]*np.cos(angles)[None,None,:,None]+axis2[:,:,None,:]*np.sin(angles)[None,None,:,None])*rad[:,None,None,None]*taper[None,:,None,None]
    points=(center[:,:,None,:]+offset).reshape(-1,3).astype(np.float32)
    # triangles orientés à l'extérieur; fibre mince à trois côtés.
    per=rings*sides;faces=[]
    for k in range(rings-1):
        for j in range(sides):
            a=k*sides+j;b=k*sides+(j+1)%sides;c=b+sides;d=a+sides
            faces.extend([[a,b,c],[a,c,d]])
    face=np.array(faces,np.int32);faces=(np.arange(count,dtype=np.int32)[:,None,None]*per+face[None,:,:]).reshape(-1,3)
    me=bpy.data.meshes.new(name);me.vertices.add(len(points));me.vertices.foreach_set('co',points.ravel())
    me.loops.add(len(faces)*3);me.loops.foreach_set('vertex_index',faces.ravel())
    me.polygons.add(len(faces));me.polygons.foreach_set('loop_start',np.arange(len(faces),dtype=np.int32)*3);me.polygons.foreach_set('loop_total',np.full(len(faces),3,np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool));me.update(calc_edges=True)
    o=link_object(name,me,groom);o.parent=arm;o.matrix_parent_inverse=D['o'].matrix_parent_inverse.copy();o.matrix_basis=D['o'].matrix_basis.copy()
    o.data.materials.append(groom_mat)
    # Teintes prises au point de naissance, irradiance préservée; racines légèrement plus sombres.
    if rgb is None:
        uvp=np.sum(D['tuv'][ids]*w[...,None],axis=1)
        color=sample_uv(atlas,uvp)
        hmask=D['mi'][ids]==1
        color[hmask]=sample_uv(hands,uvp[hmask])
        color=lin(np.clip(color,0,1))
    else:color=np.broadcast_to(np.array(rgb,np.float32),(count,3)).copy()
    jitter=rng.uniform(.85,1.16,count)
    if mode=='guard':jitter*=1.08
    color=np.clip(color*jitter[:,None],0,1)
    lean=np.array([.63,.88,1.10],np.float32)
    if mode in ('under','guard','ear_outer'):color*=np.array([1.0,.95,.89],np.float32)
    colors=np.empty((count,rings,sides,4),np.float32);colors[...,:3]=np.clip(color[:,None,None,:]*lean[None,:,None,None],0,1);colors[...,3]=1
    attr=me.color_attributes.new(name='FurColor',type='BYTE_COLOR',domain='POINT');attr.data.foreach_set('color',colors.ravel())
    # Les poids des fibres sont calculés aux barycentres, conservés pour chaque anneau.
    weights=np.sum(D['weights'][tri]*w[...,None],axis=1)
    # Arrondi sur 1/32, on garde les quatre influences les plus fortes et renormalise:
    # le groupe dominant absorbe le petit résidu. Poids identiques sur racines et pointes.
    order=np.argsort(weights,axis=1)[:,-4:]
    keep=np.zeros_like(weights);rr=np.arange(count)[:,None]
    keep[rr,order]=weights[rr,order];keep/=np.maximum(keep.sum(1,keepdims=True),1e-8)
    q=np.round(keep*32).astype(np.int16)
    q[np.arange(count),np.argmax(keep,axis=1)]+=32-q.sum(1)
    assert np.all(q>=0) and np.all(q.sum(1)==32)
    for i,vg in enumerate(D['o'].vertex_groups):
        values=np.unique(q[:,i]);values=values[values>0]
        if len(values)==0:continue
        group=o.vertex_groups.new(name=vg.name)
        for value in values:
            hair_ids=np.flatnonzero(q[:,i]==value)
            vert_ids=(hair_ids[:,None]*per+np.arange(per)[None,:]).ravel()
            group.add(vert_ids.tolist(),float(value)/32,'REPLACE')
    mod=o.modifiers.new('Armature • mêmes poids interpolés','ARMATURE');mod.object=arm;mod.use_deform_preserve_volume=next((m.use_deform_preserve_volume for m in D['o'].modifiers if m.type=='ARMATURE'),False)
    o['Riko_fibres']=int(count);o['Riko_source']=D['o'].name;o['Riko_type']=mode
    log(name,count,'fibres',len(points),'sommets',len(faces),'triangles')
    return o

f=.24 if PREVIEW else 1.0
groom_mesh(D,head,int(92000*f),'Sous-poil • visage dense','under')
groom_mesh(D,head&guard_zone,int(24000*f),'Poils de garde • visage et pommettes','guard')
groom_mesh(D,brow,int(6500*f),'Sourcils • fibres brunes','brow')
groom_mesh(D,bodyhands,int(10000*f),'Duvet • mains','hands')
groom_mesh(D,cloth,int(15000*f),'Microfibres • pull','cloth')
em=E['mi'];ep=E['center']*.01
# Matériaux beiges et rosés, vérifiés dans la structure importée. Exclut les moustaches.
outer=(em==0)&(E['area']>0);inner=(em==1)&(E['area']>0)
# base factors sont déjà linéaires.
co=ears.data.materials[0].node_tree.nodes.get('Mix').inputs[7].default_value[:3]
ci=ears.data.materials[1].node_tree.nodes.get('Mix').inputs[7].default_value[:3]
for i in [0,1]:
    ep=ears.data.materials[i].node_tree.nodes.get('Principled BSDF')
    ep.inputs['Sheen Weight'].default_value=.42
    ep.inputs['Specular IOR Level'].default_value=.20
    ep.inputs['Subsurface Weight'].default_value=.045 if i==1 else .018
    ep.inputs['Subsurface Scale'].default_value=.012
    ep.inputs['Subsurface Radius'].default_value=(1,.37,.22)
    nt=ears.data.materials[i].node_tree
    old=ep.inputs['Base Color'].links[0].from_socket
    ntex=nt.nodes.new('ShaderNodeTexNoise');ntex.inputs['Scale'].default_value=34;ntex.inputs['Detail'].default_value=2.2
    ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.16;ramp.color_ramp.elements[0].color=(.76,.70,.65,1)
    ramp.color_ramp.elements[1].position=.86;ramp.color_ramp.elements[1].color=(1.03,1.02,1.0,1)
    nt.links.new(ntex.outputs['Fac'],ramp.inputs[0]);mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.40
    nt.links.new(old,mix.inputs[1]);nt.links.new(ramp.outputs['Color'],mix.inputs[2]);nt.links.new(mix.outputs[0],ep.inputs['Base Color'])
# Moustaches existantes légèrement allongées à l'extrémité, racines et poids inchangés.
wp=np.unique(E['vi'][em==2].ravel())
epos=E['P'].copy()
cx=-.75;delta=epos[wp,0]-cx
epos[wp,0]+=np.sign(delta)*.22*np.maximum(0,np.abs(delta)-10)
ears.data.vertices.foreach_set('co',epos.ravel());ears.data.update()
wm=ears.data.materials[2].node_tree.nodes.get('Principled BSDF')
wm.inputs['Base Color'].default_value=(.94,.86,.73,1);wm.inputs['Roughness'].default_value=.56
log('Facteurs oreilles',list(co),list(ci))
groom_mesh(E,outer,int(32000*f),'Fourrure • oreilles extérieures et queue','ear_outer',co)
groom_mesh(E,inner,int(10000*f),'Duvet rose • pavillon intérieur','ear_inner',ci)

# Contrôle de pose et enregistrement autonome. Tous les atlas déjà empaquetés
# par import; pack_all confirme aussi les dépendances éventuelles.
assert len(bpy.data.actions)==18
for o in groom.objects:
    if o.type=='MESH':assert o.modifiers[0].object==arm
scene['Riko_Cinema_Fibres']=sum(o.get('Riko_fibres',0) for o in groom.objects)
scene['Riko_Animation_Clips']=len(actions)
assert action_digest(bpy.data.actions)==original_action_digest
scene['Riko_Actions_SHA256']=original_action_digest
scene['Riko_Usage']='Sélectionner Armature, puis Action Editor : 18 actions d’origine. Collection Groom séparée pour prévisualisation légère.'
bpy.ops.file.pack_all()
# Calque léger utilisable pendant l'animation (groom visible uniquement au rendu cinéma).
scene.view_layers[0].name='Cinéma • rendu complet'
lite=scene.view_layers.new('Animation légère • sans groom')
lite.layer_collection.children[groom.name].exclude=True
lite.use=False
camera(0);scene.frame_set(11)
# Point de départ clair dans l'éditeur, même si le rendu est lancé en background.
for o in bpy.context.selected_objects:o.select_set(False)
arm.select_set(True);bpy.context.view_layer.objects.active=arm
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Riko_Cinema.blend'),compress=True)
log('BLEND',OUT/'Riko_Cinema.blend','fibres',scene['Riko_Cinema_Fibres'])
if not BUILD_ONLY:
    render('02_apres_face.png',0)
    render('03_apres_trois_quarts.png',25)
if not PREVIEW and not BUILD_ONLY:
    scene.cycles.samples=96
    render('04_apres_plein_pied.png',17,True)
    wave=next(a for a in actions if a.name.startswith('Wave_One_Hand'))
    ad.action=wave
    if hasattr(ad,'action_slot') and hasattr(wave,'slots') and len(wave.slots):ad.action_slot=wave.slots[0]
    scene.frame_set(round(wave.frame_range[1]*.38));render('05_geste_coucou.png',10,True)
