"""Fadasse, nuage original Miamonde : modèle cinéma statique et prop animé.
Le design conserve les lobes violet-gris, les bottes bleues et l'éclair jaune
du GLB historique assets/3d/aventure/vilain-nuage.glb. Aucun asset externe.
blender -b --python tool/glb/fadasse_hd.py -- SORTIE
"""
import bpy,math,sys,random,numpy as np
from pathlib import Path
from mathutils import Vector
from mathutils.noise import noise_vector,noise

sys.path.insert(0,str(Path(__file__).resolve().parent))
from repo_config import studio_output
out=studio_output(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True);v5='--v5' in sys.argv[sys.argv.index('--')+2:]
bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name,color,roughness=.55,metallic=0,subsurface=0,coat=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1)
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=roughness;bs.inputs['Metallic'].default_value=metallic
    if 'Subsurface Weight' in bs.inputs:bs.inputs['Subsurface Weight'].default_value=subsurface;bs.inputs['Subsurface Scale'].default_value=.06;bs.inputs['Subsurface Radius'].default_value=(.85,.54,.73)
    if 'Coat Weight' in bs.inputs:bs.inputs['Coat Weight'].default_value=coat;bs.inputs['Coat Roughness'].default_value=.38
    return m
cloudmat=material('Nuage | violet grisé et velours',(.135,.108,.225),.78,subsurface=.10)
# Procedural micro-normal is for the Blender scene. GLB keeps portable vertex colour.
nt=cloudmat.node_tree;bs=nt.nodes.get('Principled BSDF');noise_node=nt.nodes.new('ShaderNodeTexNoise');noise_node.inputs['Scale'].default_value=29;noise_node.inputs['Detail'].default_value=3
b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.12;b.inputs['Distance'].default_value=.009;nt.links.new(noise_node.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs['Normal'],bs.inputs['Normal'])
cloudvertex=nt.nodes.new('ShaderNodeVertexColor');cloudvertex.layer_name='CloudTint';nt.links.new(cloudvertex.outputs['Color'],bs.inputs['Base Color'])
cream=material('Sclère ivoire',(.765,.735,.69) if v5 else (.84,.80,.76),.27,coat=.18);iris=material('Iris améthyste',(.12,.065,.19),.27,coat=.27);pupil=material('Pupille profonde',(.025,.018,.034),.22,coat=.25);light=material('Reflet principal',(.96,.96,1),.29)
row=material('Sourcil doux',(.052,.037,.083),.64);lip=material('Moue moelleuse',(.08,.045,.105),.62);cloudlip=material('Pli de nuage',(.145,.118,.24),.70)
blue=material('Botte indigo',(.033,.073,.185),.50,coat=.10);sole=material('Semelle bleue nuit',(.026,.039,.084),.76);trim=material('Couture bleu ciel',(.085,.15,.29),.70);gold=material('Éclair jaune miel',(.95,.62,.045),.42,coat=.15)

def empty(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None);bpy.context.scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
root=empty('Fadasse');cloud=empty('Nuage',parent=root)

def mesh_sphere(name,loc,scale,mat,parent=None,segments=40,rings=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.clear();o.data.materials.append(mat)
    for p in o.data.polygons:p.use_smooth=True
    if parent:o.parent=parent
    return o

def curve_obj(name,pts,radius,mat,parent=None):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=16;c.bevel_depth=radius;c.bevel_resolution=5
    spline=c.splines.new('BEZIER');spline.bezier_points.add(len(pts)-1)
    for i,(pt,q) in enumerate(zip(spline.bezier_points,pts)):
        pt.co=q;pt.handle_left_type='AUTO';pt.handle_right_type='AUTO';pt.radius=.55+.45*math.sin(math.pi*i/max(1,len(pts)-1))
    o=bpy.data.objects.new(name,c);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mat);o.parent=parent
    return o
# A coherent fused silhouette instead of disconnected spheres.
lobes=[((0,0,.85),(.67,.46,.53)),((-.49,-.025,.75),(.39,.36,.34)),((.48,.01,.77),(.39,.37,.37)),((-.33,.06,1.12),(.39,.35,.36)),((.22,.04,1.17),(.40,.32,.34)),((-.58,.02,.99),(.26,.26,.29)),((.56,.03,1.02),(.26,.29,.26)),((-.19,.20,.63),(.43,.36,.31)),((.24,.15,.61),(.43,.33,.31)),((-.27,-.27,.65),(.30,.22,.23)),((.28,-.27,.64),(.30,.22,.23)),((0,-.39,.78),(.088,.125,.095)),((-.11,.09,1.30),(.26,.26,.23)),((-.68,.025,.89),(.23,.27,.25)),((.67,.02,.78),(.22,.25,.24)),((-.39,.09,.48),(.27,.26,.20)),((.38,.08,.49),(.29,.25,.21)),((.38,.18,1.25),(.25,.25,.25))]
parts=[]
for i,(c,s) in enumerate(lobes):
    o=mesh_sphere('Puff_'+str(i),c,s,cloudmat,segments=28,rings=18);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);parts.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name='Cloud_Surface';bpy.ops.object.transform_apply(location=True,rotation=False,scale=False)
mod=o.modifiers.new('Union douce','REMESH');mod.mode='VOXEL';mod.voxel_size=.018;mod.use_smooth_shade=True;bpy.ops.object.modifier_apply(modifier=mod.name)
sm=o.modifiers.new('Modelage velours','SMOOTH');sm.factor=.65;sm.iterations=8;bpy.ops.object.modifier_apply(modifier=sm.name)
# Vertices carry actual soft marbling in the GLB; no procedural maps required.
col=o.data.color_attributes.new(name='CloudTint',type='FLOAT_COLOR',domain='POINT')
for i,v in enumerate(o.data.vertices):
    p=v.co;g=noise(Vector((p.x*4,p.y*4,p.z*4)));micro=noise(Vector((p.x*27,p.y*27,p.z*27)));up=max(0,min(1,(p.z-.35)/1.05));fac=.85+.17*up+.075*g+.037*micro
    blush=max(0,min(1,(-p.y-.26)/.22))*math.exp(-((abs(p.x)-.27)/.17)**2-((p.z-.67)/.13)**2)*.22
    tint=(.135*fac+blush*.07,.108*fac-blush*.005,.225*fac+blush*.045);col.data[i].color=(*tint,1)
    if v.normal.length>0:v.co+=v.normal*(micro*.0017+g*.0006)
for face in o.data.polygons:face.use_smooth=True
o.parent=cloud
# Portable baked diffuse/normal atlases: rasterize the actual curved UV surface
# and its locally varying pigment. Blender SSS stays in the source material.
def bake_cloud_surface(ob,mat,col,T=768):
    from scipy.ndimage import distance_transform_edt
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.009);bpy.ops.object.mode_set(mode='OBJECT')
    me=ob.data;me.calc_loop_triangles();co=np.zeros(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    # Edit mode can recreate the color-attribute storage. Evaluate the original
    # procedural pigment on the actual coordinates and reattach it explicitly.
    def pigment(pts):
        x,y,z=pts.T;up=np.clip((z-.35)/1.05,0,1);macro=np.sin(8*x+7*np.sin(y*5))*np.sin(9*z+4*np.sin(x*5));micro=np.sin(29*x+17*y)*np.sin(31*z-21*y)
        fac=.85+.17*up+.060*macro+.022*micro;blush=np.clip((-y-.26)/.22,0,1)*np.exp(-((np.abs(x)-.27)/.17)**2-((z-.67)/.13)**2)*.22
        return np.column_stack([.135*fac+blush*.07,.108*fac-blush*.005,.225*fac+blush*.045]).clip(0,1)
    cv=pigment(co);col=me.color_attributes.get('CloudTint') or me.color_attributes.new(name='CloudTint',type='FLOAT_COLOR',domain='POINT')
    col.data.foreach_set('color',np.concatenate([cv,np.ones((len(cv),1))],axis=1).astype(np.float32).ravel())
    uv=np.zeros(len(me.loops)*2,np.float32);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    PM=np.zeros((T,T,3),np.float32);CM=np.zeros((T,T,3),np.float32);mask=np.zeros((T,T),bool)
    for tri in me.loop_triangles:
        v=np.array(tri.vertices);l=np.array(tri.loops);a,b,c=(uv[l]*T-.5);det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(det)<1e-8:continue
        x0,y0=np.floor(np.min([a,b,c],axis=0)-.5).astype(int).clip(0,T-1);x1,y1=np.ceil(np.max([a,b,c],axis=0)+.5).astype(int).clip(0,T-1)
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/det;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/det
        k=(u>=-.05)&(w>=-.05)&(u+w<=1.05);q=np.stack([1-u-w,u,w],-1)
        PM[y0:y1+1,x0:x1+1][k]=(q@co[v])[k];CM[y0:y1+1,x0:x1+1][k]=(q@cv[v])[k];mask[y0:y1+1,x0:x1+1]|=k
    pts=PM[mask];x,y,z=pts.T;macro=np.sin(18*x+7*np.sin(y*9))*np.sin(15*z+6*np.sin(x*5));micro=np.sin(103*x+74*y)*np.sin(119*z-58*y)*np.sin(93*y+41*z)
    CM[mask]=pigment(pts)*(1+.024*macro+.013*micro)[:,None];H=np.zeros((T,T),np.float32);H[mask]=.065*macro+.045*micro
    inds=distance_transform_edt(~mask,return_distances=False,return_indices=True);CM=CM[tuple(inds)];H=H[tuple(inds)];dy,dx=np.gradient(H);N=np.stack([-dx,-dy,np.ones_like(H)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    def image(name,a,data=False):
        im=bpy.data.images.new(name,width=T,height=T,alpha=False,float_buffer=False);im.colorspace_settings.name='Non-Color' if data else 'sRGB';rgba=np.concatenate([a,np.ones((T,T,1),np.float32)],axis=2).clip(0,1).astype(np.float32);im.pixels.foreach_set(rgba.ravel());im.update();im.pack();return im
    # Color pixels from Blender vertex attributes are already linear; Blender
    # stores the sRGB image and the exporter supplies correct color-space tagging.
    assert np.max(CM)>.1,'Cloud pigment atlas empty';srgb=np.where(CM<=.0031308,12.92*CM,1.055*np.power(np.clip(CM,0,1),1/2.4)-.055);tex=image('Cloud_Albedo_Baked',srgb);norm=image('Cloud_Micro_Normal_Baked',N*.5+.5,True)
    nt=mat.node_tree;bs=nt.nodes.get('Principled BSDF');base=nt.nodes.new('ShaderNodeTexImage');base.image=tex;nm=nt.nodes.new('ShaderNodeTexImage');nm.image=norm;nn=nt.nodes.new('ShaderNodeNormalMap');nn.inputs['Strength'].default_value=.9
    nt.links.new(base.outputs['Color'],bs.inputs['Base Color']);nt.links.new(nm.outputs['Color'],nn.inputs['Color']);nt.links.new(nn.outputs['Normal'],bs.inputs['Normal'])
    print('Nuage: atlas diffus et normal intégrés',T,'x',T,flush=True);return col
# Bake only the connected cloud body; rigid face/boot materials stay independent.
col=bake_cloud_surface(o,cloudmat,col,T=1024)
# Fine actual fibers on the silhouettes of the cloud (no unsupported particle system).
# The face zone is deliberately excluded. Vertex colors carry the soft mottling.
duv=material('Duvet_Nuage',(.15,.125,.23),.96,subsurface=.045)
nt=duv.node_tree;vcol=nt.nodes.new('ShaderNodeVertexColor');vcol.layer_name='CloudTint';nt.links.new(vcol.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
if 'Sheen Weight' in nt.nodes.get('Principled BSDF').inputs:nt.nodes.get('Principled BSDF').inputs['Sheen Weight'].default_value=.18
if 'Specular IOR Level' in nt.nodes.get('Principled BSDF').inputs:nt.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.16
rng=random.Random(384);o.data.calc_loop_triangles();tris=[];weights=[]
for tr in o.data.loop_triangles:
    q=sum((o.data.vertices[i].co for i in tr.vertices),Vector())/3
    if q.y<-.31 and abs(q.x)<.54 and .52<q.z<1.24:continue
    w=tr.area
    if w>0:tris.append(tuple(tr.vertices));weights.append(w)
verts=[];faces=[];coul=[]
for inds in rng.choices(tris,weights=weights,k=7000):
    a,b,c=(o.data.vertices[i] for i in inds);u,v=rng.random(),rng.random()
    if u+v>1:u,v=1-u,1-v
    q=a.co*(1-u-v)+b.co*u+c.co*v;n=(a.normal*(1-u-v)+b.normal*u+c.normal*v).normalized();d=n.cross(Vector((0,0,1)))
    if d.length<.05:d=n.cross(Vector((0,1,0)))
    d.normalize();e=n.cross(d);ang=rng.random()*2*math.pi;d=d*math.cos(ang)+e*math.sin(ang);length=rng.uniform(.0035,.009);w=rng.uniform(.0006,.0011)
    arr=[q-d*w*.5,q+d*w*.5,q+n*length*.58+d*w*.30,q+n*length+d*length*.3,q+n*length*.58-d*w*.30];i=len(verts);verts.extend(arr);faces.extend([(i,i+1,i+2),(i,i+2,i+4),(i+4,i+2,i+3)])
    ca=col.data[inds[0]].color;fac=rng.uniform(.92,1.07);coul.extend([tuple(min(1,v*fac) for v in ca[:3])+(1,)]*5)
me=bpy.data.meshes.new('Duvet_Geometrie');me.from_pydata(verts,[],faces);du=bpy.data.objects.new('Duvet_Geometrie',me);bpy.context.scene.collection.objects.link(du);du.parent=cloud;me.materials.append(duv)
cc=me.color_attributes.new(name='CloudTint',type='FLOAT_COLOR',domain='POINT')
for q,v in zip(cc.data,coul):q.color=v
for q in me.polygons:q.use_smooth=True
# Iris radial sculpted in a curved corneal dish; colors are embedded vertex data.
nt=iris.node_tree;vcol=nt.nodes.new('ShaderNodeVertexColor');vcol.layer_name='IrisTint';nt.links.new(vcol.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
def iris_disk(parent,label):
    nrad,nang=15,112;verts=[(0,-.063 if v5 else -.031,0)];uvc=[(.023,.014,.032,1)];faces=[]
    for i in range(1,nrad+1):
        r=i/nrad;y=-.031*math.sqrt(max(0,1-r*r))
        for j in range(nang):
            a=j/nang*2*math.pi;ix=(.143 if v5 else .133)*r*math.cos(a);iz=(.145 if v5 else .142)*r*math.sin(a);iy=.048-.111*math.sqrt(max(.025,1-(ix/.186)**2-(iz/.160)**2)) if v5 else y;verts.append((ix,iy,iz))
            rr=.16+.10*math.sin(a*37+r*18)+.05*math.sin(a*71-r*14);ring=.52+.48*max(0,min(1,(1-r)/.16));gold=math.exp(-((r-.60)/.12)**2)*.10
            uvc.append((max(.035,(.16+rr*.20+gold*.9)*ring),max(.02,(.075+rr*.10+gold*.30)*ring),max(.04,(.25+rr*.38+gold*.22)*ring),1))
    for j in range(nang):faces.append((0,1+(j+1)%nang,1+j))
    for i in range(nrad-1):
        a=1+i*nang;b=a+nang
        for j in range(nang):k=(j+1)%nang;faces.append((a+j,a+k,b+k,b+j))
    me=bpy.data.meshes.new('Iris_radiale_'+label);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(me.name,me);scene=bpy.context.scene;scene.collection.objects.link(ob);ob.parent=parent;me.materials.append(iris)
    if sum(f.normal.y for f in me.polygons)>0:
        import bmesh
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.reverse_faces(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
    co=me.color_attributes.new(name='IrisTint',type='FLOAT_COLOR',domain='POINT')
    for a,c in zip(co.data,uvc):a.color=c
    for a in me.polygons:a.use_smooth=True
    return ob
# Soft almond eyes, eyes assembled from smooth physical volumes.
eyes=[];irises=[];brows=[]
# Project every facial feature onto the actual remeshed silhouette. The V5
# iris is conformal, rather than a dish floating in front of the sclera.
from mathutils.bvhtree import BVHTree
bpy.context.view_layer.update();cloud_bvh=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get())
def front_y(x,z):
    hit,_,_,_=cloud_bvh.ray_cast(Vector((x,-2,z)),Vector((0,1,0)))
    return hit.y if hit is not None else -.35
def lid_points(points,x,ey):
    if not v5:return points
    out=[]
    for px,py,pz in points:
        px*=.89;pz*=.88;sy=-.111*math.sqrt(max(.025,1-(px/.186)**2-(pz/.160)**2));hy=front_y(x+px,.922+pz)-ey
        out.append((px,min(sy,hy)-.005,pz))
    return out
for side in (-1,1):
    x=side*(.222 if v5 else .235);label='G' if side<0 else 'D';ey=front_y(x,.922)+.037 if v5 else -.460;e=empty('Oeil_'+label,(x,ey,.922),cloud);eyes.append(e)
    mesh_sphere('Sclere_'+label,(0,0,0),((.186,.111,.160) if v5 else (.205,.118,.175)),cream,e)
    iris_group=empty('Regard_'+label,(0,-.052 if v5 else -.110,.005),e);irises.append(iris_group)
    iris_disk(iris_group,label)
    mesh_sphere('Pupille_'+label,(0,-.065 if v5 else -.027,0),((.083,.017,.092) if v5 else (.075,.017,.087)),pupil,iris_group)
    mesh_sphere('Reflet_'+label,(-.043,-.074 if v5 else -.043,.056),(.019,.005,.015),light,iris_group,segments=22,rings=14)
    mesh_sphere('Reflet_secondaire_'+label,(.048,-.072 if v5 else -.040,-.036),(.006,.003,.006),light,iris_group,segments=16,rings=10)
    # Lower lid and gentle upper rim; the angry straight bars are replaced by curved brow arches.
    curve_obj('Paupiere_basse_'+label,lid_points([(-.178,-.042,-.075),(-.114,-.094,-.149),(0,-.105,-.169),(.113,-.094,-.149),(.178,-.042,-.075)],x,ey),.009 if v5 else .010,cloudlip,e)
    curve_obj('Paupiere_haute_'+label,lid_points([(-.180,-.046,.075),(-.11,-.096,.143),(0,-.103,.161),(.115,-.091,.139),(.178,-.043,.068)],x,ey),.013 if v5 else .014,cloudlip,e)
    by=front_y(x,1.16)-.012 if v5 else -.488;brow=empty('Sourcil_'+label,(x,by,1.16),cloud);brows.append(brow)
    bp=[(-.153,0,-.015+side*.025),(-.075,-.020,.045+side*.020),(0,-.026,.061),(.075,-.020,.044-side*.02),(.153,0,-.020-side*.025)]
    if v5:bp=[(px,front_y(x+px,1.16+pz)-by-.012,pz) for px,py,pz in bp]
    curve_obj('Arc_'+label,bp,.022 if v5 else .028,row,brow)
# A tiny shy smile, with a second skin fold rather than a dark painted line.
mouth=empty('Bouche',(0,-.507,.654),cloud)
curve_obj('Sourire',[(-.091,0,.020),(-.052,-.014,-.012),(0,-.020,-.025),(.049,-.014,-.012),(.093,0,.023)],.010,lip,mouth)
curve_obj('Relief_levre',[(-.065,-.003,-.026),(0,-.013,-.043),(.065,-.003,-.026)],.008,cloudlip,mouth)
# Soft blue boots and true soles, with front stitching.
boots=[]
for side in (-1,1):
    x=side*.24;f=empty('Botte_'+('G' if side<0 else 'D'),(x,0,.25),root);boots.append(f)
    boot_a=mesh_sphere('Tige',(0,0,.045),(.153,.15,.16),blue,f)
    boot_b=mesh_sphere('Pointe',(0,-.095,-.040),(.204,.238,.116),blue,f)
    bpy.ops.object.select_all(action='DESELECT')
    for ob0 in (boot_a,boot_b):ob0.select_set(True);bpy.context.view_layer.objects.active=ob0;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bpy.context.view_layer.objects.active=boot_a;bpy.ops.object.join();shoe=bpy.context.object;shoe.name='Botte_sculptee';mod=shoe.modifiers.new('Cuir arrondi','REMESH');mod.mode='VOXEL';mod.voxel_size=.007;mod.use_smooth_shade=True;bpy.ops.object.modifier_apply(modifier=mod.name);sm=shoe.modifiers.new('Lissage cuir','SMOOTH');sm.factor=.65;sm.iterations=4;bpy.ops.object.modifier_apply(modifier=sm.name)
    mesh_sphere('Semelle',(0,-.087,-.121),(.211,.241,.046),sole,f)
    curve_obj('Couture',[(-.145,-.190,-.047),(-.080,-.281,-.042),(0,-.318,-.042),(.085,-.282,-.043),(.145,-.190,-.047)],.008,trim,f)
# Distinct yellow lightning shape, extruded and bevelled (not a glowing sprite).
bolt=empty('Eclair',(0.05,0,1.36),cloud)
poly=[(-.17,.16),(-.09,.34),(.12,.52),(.18,.49),(.055,.275),(.23,.275),(-.11,-.095),(-.02,.16)]
verts=[(x,-.042,z) for x,z in poly]+[(x,.042,z) for x,z in poly];n=len(poly);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
me=bpy.data.meshes.new('Eclair');me.from_pydata(verts,[],faces);ob=bpy.data.objects.new('Éclair doré',me);bpy.context.scene.collection.objects.link(ob);ob.parent=bolt;me.materials.append(gold);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
bev=ob.modifiers.new('Arêtes douces','BEVEL');bev.width=.025;bev.segments=4;bpy.ops.object.modifier_apply(modifier=bev.name)
for f0 in me.polygons:f0.use_smooth=True
# The static version has the direct semantics used by chose('vilain-nuage').
scene=bpy.context.scene;scene.frame_set(1)
for a in bpy.context.selected_objects:a.select_set(False)
bpy.ops.export_scene.gltf(filepath=str(out/'fadasse-static.glb'),export_format='GLB',export_animations=False,export_apply=True)
# Simple articulated prop clips. Each named NLA track remains an independent glTF clip.
anim=[root,cloud,*eyes,*irises,*brows,mouth,bolt,*boots]
base={q:(q.location.copy(),q.rotation_euler.copy(),q.scale.copy()) for q in anim}

def clip(name,frames):
    for ob in anim:
        vals=[(fr,keys.get(ob.name,{})) for fr,keys in frames]
        if not any(d for _,d in vals):continue
        ob.animation_data_create();action=bpy.data.actions.new(name+'/'+ob.name);ob.animation_data.action=action
        for f0,k in vals:
            l,r,s=base[ob];ob.location=l;ob.rotation_euler=r;ob.scale=s
            if 'loc' in k:ob.location=l+Vector(k['loc'])
            if 'rot' in k:ob.rotation_euler=(r.x+k['rot'][0],r.y+k['rot'][1],r.z+k['rot'][2])
            if 'scale' in k:ob.scale=(s.x*k['scale'][0],s.y*k['scale'][1],s.z*k['scale'][2])
            for path in ('location','rotation_euler','scale'):ob.keyframe_insert(path,frame=f0)
        ob.animation_data.action=None;tr=ob.animation_data.nla_tracks.new();tr.name=name;strip=tr.strips.new(name,1,action);strip.blend_type='REPLACE';strip.extrapolation='NOTHING'

both={e.name:{'scale':(1,1,.10)} for e in eyes};lookR={e.name:{'loc':(.028,0,.007)} for e in irises};lookL={e.name:{'loc':(-.028,0,-.008)} for e in irises}
clip('Repos_Flotte',[(1,{}),(24,{'Fadasse':{'loc':(0,0,.045)},'Nuage':{'scale':(1.015,1.015,.985)},'Eclair':{'rot':(0,.07,0)}}),(48,{})])
clip('Cligne',[(1,{}),(9,both),(13,{})])
clip('Regard_Timide',[(1,{}),(20,lookL|{'Nuage':{'rot':(0,-.08,0)}}),(40,{})])
clip('Curieux',[(1,{}),(15,lookR|{'Sourcil_D':{'rot':(0,-.15,0),'loc':(0,0,.045)},'Nuage':{'rot':(0,.11,0)}}),(32,{})])
clip('Joie',[(1,{}),(12,{'Fadasse':{'loc':(0,0,.12)},'Nuage':{'scale':(1.01,1.01,1.02)},'Bouche':{'scale':(1.22,1,1.10)},'Eclair':{'rot':(0,-.12,0)},'Botte_G':{'rot':(.25,0,-.12)},'Botte_D':{'rot':(-.25,0,.12)}}),(24,{})])
clip('Surprise',[(1,{}),(10,{'Bouche':{'scale':(.62,1,1.70)},'Sourcil_G':{'loc':(0,0,.075)},'Sourcil_D':{'loc':(0,0,.075)},'Nuage':{'scale':(.97,.98,1.06)}}),(25,{})])
for ob,(l,r,s) in base.items():ob.location=l;ob.rotation_euler=r;ob.scale=s
scene.frame_set(1);scene.render.fps=24
bpy.ops.wm.save_as_mainfile(filepath=str(out/'fadasse-cinema.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'fadasse-studio.glb'),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_apply=True)
# Blender's NLA exporter may omit constant node transforms from every clip and
# from node defaults. Restore the exact static local TRS to avoid detached eyes/boots.
import json,struct

def load_glb(p):
    b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),b[20+n:]
static,staticbin=load_glb(out/'fadasse-static.glb');animjson,binchunk=load_glb(out/'fadasse-studio.glb');defaults={n.get('name'):n for n in static['nodes']}
for doc in (static,animjson):doc['asset'].setdefault('extras',{})['revision']='v5' if v5 else 'v4'
for node in animjson['nodes']:
    src=defaults.get(node.get('name'),{})
    for key in ('translation','rotation','scale','matrix'):
        if key in src and key not in node:node[key]=src[key]
body=json.dumps(animjson,separators=(',',':'),ensure_ascii=False).encode();body+=b' '*(-len(body)%4)
(out/'fadasse-studio.glb').write_bytes(struct.pack('<4sII',b'glTF',2,20+len(body)+len(binchunk))+struct.pack('<I4s',len(body),b'JSON')+body+binchunk)
body=json.dumps(static,separators=(',',':'),ensure_ascii=False).encode();body+=b' '*(-len(body)%4);(out/'fadasse-static.glb').write_bytes(struct.pack('<4sII',b'glTF',2,20+len(body)+len(staticbin))+struct.pack('<I4s',len(body),b'JSON')+body+staticbin)
print('Fadasse : static GLB, animated prop and Blender source saved',flush=True)
