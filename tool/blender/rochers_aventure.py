# Rochers moussus du mode aventure, modelises par code (aucun service payant).
# Usage : python3 -m venv bl && bl/bin/pip install bpy   (Python 3.13)
#         bl/bin/python tool/blender/rochers_aventure.py <graine> <nom> <dossier de sortie>
# Graines : rocher-1 = 7, rocher-2 = 14, rocher-3 = 21, rocher-4 = 28, rocher-5 = 35 (puis alleger_decors.mjs).
# Sortie : <nom>.glb (environ 400 triangles, couleur + normale WebP 512) et trois vues PNG a regarder.
# Choisir un dossier de sortie hors du depot : seuls les .glb vont dans assets/3d/aventure/.
import bpy,sys,math,random,os
from mathutils import Vector,noise
seed=int(sys.argv[1]); name=sys.argv[2]; out=sys.argv[3]; TRI=400
random.seed(seed)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'
off=Vector((seed*13.7,seed*5.1,seed*9.3))
# --- haute definition : boule taillee par des plans, puis bruit
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1)
hi=bpy.context.object; hi.name='hi'
planes=[]
for i in range(13):
    n=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0.15,.7))).normalized()
    planes.append((n,random.uniform(.62,.88)))
sx,sy,sz=1.18,.98,.95
for v in hi.data.vertices:
    d=v.co.normalized(); r=1.0
    for n,k in planes:
        c=d.dot(n)
        if c>.05:
            t=k/c
            h=max(0,min(1,.5+.5*(r-t)/.035)); r=r*(1-h)+t*h-.035*h*(1-h)   # min adouci
    p=d*r
    r+=.07*noise.fractal(p*1.6+off,1,2,4)
    st=(p.z+.35*p.x+.25*noise.noise(p*1.3+off))*3.2; r-=.030*(1-min(1,abs(st-round(st))/.12))*max(0,min(1,.5+2*noise.noise(p*1.7+off*3)))   # strates discontinues
    r+=.022*noise.fractal(p*7+off,1,2,5)
    q=d*r; v.co=(q.x*sx,q.y*sy,q.z*sz+.42)
bpy.ops.object.shade_smooth()
# --- basse definition
lo=hi.copy(); lo.data=hi.data.copy(); lo.name=name; S.collection.objects.link(lo)
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active=lo
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.bisect(plane_co=(0,0,0),plane_no=(0,0,1),clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
m=lo.modifiers.new('d','DECIMATE'); lo.data.calc_loop_triangles()
m.ratio=TRI/len(lo.data.loop_triangles); m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier='d')
# centre + echelle : 2 m de large
def ext(a): c=[v.co[a] for v in lo.data.vertices]; return min(c),max(c)
x,y=ext(0),ext(1); c=Vector(((x[0]+x[1])/2,(y[0]+y[1])/2,0)); s=2.0/max(x[1]-x[0],y[1]-y[0])
for o in (hi,lo):
    for v in o.data.vertices: v.co=(v.co-c)*s
for p in lo.data.polygons: p.use_smooth=True
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.012); bpy.ops.object.mode_set(mode='OBJECT')
# --- matiere haute definition, en emission (couleur + lumiere douce cuite)
mat=bpy.data.materials.new('hi'); mat.use_nodes=True; T=mat.node_tree; T.nodes.clear(); N=T.nodes.new; L=T.links.new
def rgb(h):
    f=lambda u:(u/12.92 if u<=.04045 else ((u+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
geo=N('ShaderNodeNewGeometry'); sep=N('ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'],sep.inputs[0])
def tex(sc,det=6,rough=.6):
    t=N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=det; t.inputs['Roughness'].default_value=rough
    a=N('ShaderNodeVectorMath'); a.inputs[1].default_value=off; L(geo.outputs['Position'],a.inputs[0]); L(a.outputs[0],t.inputs['Vector']); return t.outputs[0]
def ramp(i,st):
    r=N('ShaderNodeValToRGB'); e=r.color_ramp.elements
    e[0].position,e[0].color=st[0]; e[1].position,e[1].color=st[-1]
    for p,c_ in st[1:-1]: e.new(p).color=c_
    L(i,r.inputs[0]); return r.outputs[0]
def math_(op,a,b):
    n=N('ShaderNodeMath'); n.operation=op
    for i,z in enumerate((a,b)):
        if isinstance(z,(int,float)): n.inputs[i].default_value=z
        else: L(z,n.inputs[i])
    return n.outputs[0]
def mix(f,a,b,mode='MIX'):
    n=N('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode
    if isinstance(f,(int,float)): n.inputs[0].default_value=f
    else: L(f,n.inputs[0])
    L(a,n.inputs[6]); L(b,n.inputs[7]); return n.outputs[2]
stone=ramp(tex(2.6),[(.3,rgb('8b7d63')),(.5,rgb('b7a988')),(.7,rgb('d0c4a4'))])
grain=ramp(tex(28,4),[(.3,(.72,.72,.72,1)),(.7,(1.12,1.1,1.06,1))])
stone=mix(1,stone,grain,'MULTIPLY')
moss=mix(ramp(tex(1.9,3),[(.42,(0,0,0,1)),(.60,(1,1,1,1))]),ramp(tex(16,6,.7),[(.32,rgb('3e7039')),(.5,rgb('5f9150')),(.68,rgb('88b56c'))]),ramp(tex(16,6,.7),[(.32,rgb('56602f')),(.5,rgb('7d8747')),(.68,rgb('a3a866'))]))   # deux verts
f=math_('ADD',sep.outputs[2],math_('MULTIPLY',math_('SUBTRACT',tex(1.7),.5),1.3))
f=math_('ADD',f,math_('MULTIPLY',math_('SUBTRACT',tex(14),.5),.3))
mask=ramp(f,[(.42,(0,0,0,1)),(.56,(1,1,1,1))])
col=mix(mask,stone,moss)
ao=N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.45; ao.samples=16
aoc=ramp(ao.outputs['AO'],[(.25,(.30,.27,.27,1)),(.95,(1,1,1,1))])
col=mix(1,col,aoc,'MULTIPLY')
sky=ramp(math_('ADD',math_('MULTIPLY',sep.outputs[2],.5),.5),[(.1,(.62,.62,.70,1)),(.9,(1.05,1.03,.97,1))])
col=mix(1,col,sky,'MULTIPLY')
em=N('ShaderNodeEmission'); L(col,em.inputs[0]); o=N('ShaderNodeOutputMaterial'); L(em.outputs[0],o.inputs[0])
hi.data.materials.clear(); hi.data.materials.append(mat)
# --- matiere finale
mt=bpy.data.materials.new(name); mt.use_nodes=True; mt.use_backface_culling=True; T=mt.node_tree
b=next(n for n in T.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=.92; b.inputs['Metallic'].default_value=0
ic=bpy.data.images.new(name+'-couleur',512,512); inn=bpy.data.images.new(name+'-normale',512,512); inn.colorspace_settings.name='Non-Color'
tc=T.nodes.new('ShaderNodeTexImage'); tc.image=ic; tn=T.nodes.new('ShaderNodeTexImage'); tn.image=inn
nm=T.nodes.new('ShaderNodeNormalMap')
lo.data.materials.clear(); lo.data.materials.append(mt)
bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo
kw=dict(use_selected_to_active=True,cage_extrusion=.06,max_ray_distance=.2,margin=8)
S.cycles.samples=24; T.nodes.active=tc; bpy.ops.object.bake(type='EMIT',**kw)
S.cycles.samples=8; T.nodes.active=tn; bpy.ops.object.bake(type='NORMAL',**kw)
T.links.new(tc.outputs[0],b.inputs['Base Color']); T.links.new(tn.outputs[0],nm.inputs['Color']); T.links.new(nm.outputs[0],b.inputs['Normal'])
for i,k in((ic,'couleur'),(inn,'normale')):
    i.filepath_raw=f'{out}/{name}-{k}.png'; i.file_format='PNG'; i.save()
bpy.data.objects.remove(hi)
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True)
glb=f'{out}/{name}.glb'
bpy.ops.export_scene.gltf(filepath=glb,use_selection=True,export_yup=True,export_image_format='WEBP',export_image_quality=62,export_cameras=False,export_lights=False,export_animations=False)
lo.data.calc_loop_triangles()
rad=max(math.hypot(v.co.x,v.co.y) for v in lo.data.vertices)
rb=max(math.hypot(v.co.x,v.co.y) for v in lo.data.vertices if v.co.z<.15)
print('INFO',name,'tri',len(lo.data.loop_triangles),'rayon max %.2f sol %.2f'%(rad,rb),'haut %.2f'%ext(2)[1],'ko %.1f'%(os.path.getsize(glb)/1024))
# --- apercus depuis le GLB reimporte
bpy.data.objects.remove(lo); bpy.ops.import_scene.gltf(filepath=glb)
bpy.ops.mesh.primitive_plane_add(size=30); g=bpy.context.object; gm=bpy.data.materials.new('sol'); gm.use_nodes=True
next(n for n in gm.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=rgb('6f9a4c'); g.data.materials.append(gm)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.68,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
su=bpy.data.lights.new('s','SUN'); su.energy=3.2; su.color=(1,.86,.68); su.angle=.05; so=bpy.data.objects.new('s',su); so.rotation_euler=(math.radians(50),0,math.radians(35)); S.collection.objects.link(so)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; cam.data.lens=75
S.view_settings.view_transform='AgX'; S.cycles.samples=24; S.cycles.use_denoising=False
S.render.resolution_x=S.render.resolution_y=480
for i,a in enumerate((20,140,260)):
    a=math.radians(a); cam.location=(5*math.sin(a),-5*math.cos(a),2.3)
    cam.rotation_euler=(Vector((0,0,.55))-cam.location).to_track_quat('-Z','Y').to_euler()
    S.render.filepath=f'{out}/{name}-vue{i+1}.png'; bpy.ops.render.render(write_still=True)
