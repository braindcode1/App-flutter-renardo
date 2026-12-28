# Le maillage de départ (tool/riko/origine.glb) a été retiré du dépôt : les personnages finis sont dans assets/3d/profs.
import bpy,sys,math,bmesh; sys.path.insert(0,'.')
from mathutils import Vector,Matrix,Euler
from equipe import EQUIPE,FAMILLE; from textures import peindre,relief,rugosite,hx
SRC='tool/riko/origine.glb'
C=next(c for c in EQUIPE+[FAMILLE] if c['id']==sys.argv[1]); I=C['id']
peindre('tex1.webp',f'sortie/{I}-corps.png',C['poil'],C['pull'],C['texte']); peindre('tex3.webp',f'sortie/{I}-mains.png',C['poil'],C['pull'])
relief('tex0.webp',f'sortie/{I}-relief.png'); rugosite('tex2.webp',f'sortie/{I}-rug.png')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.render.fps=30
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); corps=next(o for o in bpy.data.objects if o.type=='MESH')
import os
for im_ in bpy.data.images:
    f_={'Image_0':'corps','Image_1':'relief','Image_2':'rug','main_base':'mains'}.get(im_.name.split('.')[0]); print('IMAGE',im_.name,f_)
    if not f_: continue
    neuf=bpy.data.images.load(os.path.abspath(f'sortie/{I}-{f_}.png')); neuf.colorspace_settings.name=im_.colorspace_settings.name; neuf.pack()
    for m in corps.data.materials:
        for n_ in m.node_tree.nodes:
            if n_.type=='TEX_IMAGE' and n_.image==im_: n_.image=neuf
W=corps.matrix_world; WI=W.inverted(); vg={g.name:g.index for g in corps.vertex_groups}
def poids(v,noms):
    ids=[vg[n] for n in noms]; return sum(g.weight for g in v.groups if g.group in ids)
uv=corps.data.uv_layers[0].data
def aplatir(noms,centre,rayon_de,uvc,k=None):
    """Rentre une partie dans le corps (la topologie et les os restent) et la peint d'une seule couleur."""
    P={v.index:poids(v,noms) for v in corps.data.vertices}
    if k is None:
        anneau=[(W@v.co-centre).length for v in corps.data.vertices if .03<P[v.index]<.3]; R=sum(anneau)/len(anneau)
    touches=set()
    for v in corps.data.vertices:
        w=P[v.index]
        if w<=.05: continue
        p=W@v.co; d=p-centre; t=min(1,w*2.2)
        cible=centre+d*(min(1,R/d.length) if k is None else k); v.co=WI@(p.lerp(cible,t)); 
        if w>.12: touches.add(v.index)
    for f in corps.data.polygons:
        if sum(i in touches for i in f.vertices)>=1:
            for l in f.loop_indices: uv[l].uv=uvc
# couleurs unies prises dans la texture (u, 1-v) : poil au milieu d'une grande plage, jean
POIL=(110/1100,1-1000/1100); JEAN=(700/1100,1-215/1100)
tete=Vector((0,-.05,.86))
import numpy as np
from PIL import Image
src=np.array(Image.open('tex1.webp').convert('RGB')).astype(int); H_=src.shape[0]
uvde={}
for l in corps.data.loops: uvde.setdefault(l.vertex_index,uv[l.index].uv.copy())
def teinte(i):
    u=uvde.get(i); 
    if u is None: return (0,0,0)
    return src[min(H_-1,max(0,int((1-u.y)*H_))),min(H_-1,max(0,int(u.x*H_)))]
def repeindre(ids,uvc,mini):
    for f in corps.data.polygons:
        if sum(i in ids for i in f.vertices)>=mini:
            for l in f.loop_indices: uv[l].uv=uvc
if C['oreille']: # le crâne redevient rond : tout ce qui dépasse en haut des côtés rentre dans une ellipse
    AX=Vector((.262,.235,.232)); T=set()
    for v in corps.data.vertices:
        p=W@v.co
        if p.z<.9: continue
        we=poids(v,['LeftEar1','LeftEar2','RightEar1','RightEar2'])
        if abs(p.x)<.115 and we<.3: continue
        if we<.02 and max(teinte(v.index))<70: continue # les lunettes
        d=p-tete; k=Vector((d.x/AX.x,d.y/AX.y,d.z/AX.z)).length
        if k>1:
            v.co=WI@(tete+d/k)
            if k>1.06: T.add(v.index)
        if we>.05:
            T.add(v.index)
            h_=v.index
            for g in list(v.groups):
                if g.group in [vg[n] for n in ('LeftEar1','LeftEar2','RightEar1','RightEar2')]: corps.vertex_groups[g.group].remove([h_])
            corps.vertex_groups['mixamorig:Head'].add([h_],1,'REPLACE')
    repeindre(T,POIL,1)
if C['queue']:
    T=set(); base=Vector((-.08,.03,.27))
    for v in corps.data.vertices:
        p=W@v.co; w=poids(v,['Tail1','Tail2','Tail3']); r,g,b=teinte(v.index); poilu=r>b+25
        main=any(corps.vertex_groups[g_.group].name.find('Hand')>=0 or corps.vertex_groups[g_.group].name.find('Arm')>=0 for g_ in v.groups if g_.weight>.3)
        if w>.3 or (poilu and p.y>.03 and .07<p.z<.5 and p.x<.05 and not main): T.add(v.index)
    dos=[p.y for p in (W@v.co for v in corps.data.vertices if v.index not in T) if abs(p.x)<.07 and .2<p.z<.33]; DOS=max(dos); print('DOS',DOS)
    bm=bmesh.new(); bm.from_mesh(corps.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.verts[i] for i in T],context='VERTS'); bm.to_mesh(corps.data); bm.free()
corps.data.update()
def mat(nom,c,r=.8):
    m=bpy.data.materials.new(nom); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); q=hx(c); b.inputs['Base Color'].default_value=(*[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in q],1); b.inputs['Roughness'].default_value=r; return m
def fonce(c,k): q=hx(c)*k; return '#%02x%02x%02x'%tuple(int(min(1,x)*255) for x in q)
mp,mf,mr,mb,mo=mat('Poil',fonce(C['poil'],.97)),mat('PoilFonce',fonce(C['poil'],.55)),mat('Rose','#eeb0a6'),mat('Creme','#fbeee2'),mat('Os','#e6cfa6')
n=0
def piece(me_fn,m,os,deform=None):
    """os : {nom: fonction(point monde)->poids}"""
    global n; n+=1; bm=bmesh.new(); me_fn(bm); 
    if deform:
        for v in bm.verts: v.co=deform(v.co.copy())
    me=bpy.data.meshes.new(f'piece{n}'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for f in me.polygons: f.use_smooth=True
    o=bpy.data.objects.new(f'piece{n}',me); bpy.context.collection.objects.link(o)
    for nom,fn in os.items():
        g=o.vertex_groups.new(name=nom)
        for v in me.vertices:
            w=fn(v.co); 
            if w>0: g.add([v.index],w,'REPLACE')
    return o
def bille(c,r,rot=(0,0,0),seg=28):
    M=Matrix.Translation(Vector(c))@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*r,1))
    return lambda bm: bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2+4,radius=1,matrix=M)
def cone(c,r,h,rot,seg=14):
    M=Matrix.Translation(Vector(c))@Euler(rot).to_matrix().to_4x4()@Matrix.Translation((0,0,h/2))
    return lambda bm: bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r*.08,depth=h,matrix=M)
ss=lambda x:max(0,min(1,x))
for c,s in(('Left',1),('Right',-1)):
    def ore(z0,z1): return {f'{c}Ear1':lambda p:1-ss((p.z-z0)/(z1-z0)),f'{c}Ear2':lambda p:ss((p.z-z0)/(z1-z0))}
    o=C['oreille']
    if o=='longue':
        r=(0,s*.2,0); piece(bille((s*.175,-.02,1.17),(.058,.034,.21),r),mp,ore(1.05,1.25)); piece(bille((s*.178,-.041,1.18),(.036,.02,.165),r),mr,ore(1.05,1.25))
    if o in('ronde','petite','geante'):
        R={'ronde':.088,'petite':.06,'geante':.165}[o]; x={'ronde':.2,'petite':.205,'geante':.265}[o]; z={'ronde':1.055,'petite':1.045,'geante':1.09}[o]; r=(0,s*.45,s*-.12)
        piece(bille((s*x,-.02,z),(R,R*.36,R),r),mp,ore(z-.1,z+.1)); piece(bille((s*x,-.02-R*.2,z),(R*.7,R*.24,R*.7),r),mr if o!='petite' else mf,ore(z-.1,z+.1))
    if o=='pointe':
        r=(0,s*.28,0); piece(bille((s*.19,-.02,1.09),(.062,.035,.1),r),mp,ore(1.02,1.15)); piece(bille((s*.19,-.04,1.09),(.038,.021,.07),r),mb,ore(1.02,1.15)); piece(cone((s*.21,-.02,1.155),.034,.1,r),mf,ore(1.02,1.15))
    if o=='chat':
        r=(0,s*.3,0); M_=lambda k_: (s*(.165+k_*.01),-.02-.022*k_,1.0)
        for k_,m_ in((0,mp),(1,mr)): piece(cone(M_(k_),.085-.03*k_,.21-.05*k_,r,24),m_,ore(1.02,1.18))
    if o=='cote':
        r=(0,s*1.05,s*-.15); piece(bille((s*.3,-.02,1.03),(.055,.032,.125),r),mp,ore(.98,1.1)); piece(bille((s*.303,-.042,1.03),(.034,.018,.09),r),mr,ore(.98,1.1))
q=C['queue']; T=lambda a,b:{'Tail1':lambda p:1-ss(((p-Vector(a)).length)/b),'Tail2':lambda p:ss((p-Vector(a)).length/b)}
B=(-.0,.17,.26)
if q=='pompon': piece(bille((-.015,DOS+.03,.315),(.085,.07,.08)),mb if C['id'] in('lapin','faon') else mp,{'mixamorig:Hips':lambda p:1})
if q in('fine','panache','plate','chat','anneaux'):
    from math import sin,cos
    def tube(pts,ray,aplat=1):
        def f(bm):
            prev=None; S=16
            for i,(p,r) in enumerate(zip(pts,ray)):
                t=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(i-1,0)])).normalized(); a=Vector((1,0,0)); a=(a-t*a.dot(t)).normalized(); b=t.cross(a)
                L=[bm.verts.new(Vector(p)+a*cos(2*math.pi*k/S)*r+b*sin(2*math.pi*k/S)*r*aplat) for k in range(S)]
                if prev:
                    for k in range(S): bm.faces.new((prev[k],prev[(k+1)%S],L[(k+1)%S],L[k]))
                else: bm.faces.new(L[::-1])
                prev=L
            bm.faces.new(prev); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        return f
    N=22; u=[i/(N-1) for i in range(N)]
    if q=='fine': pts=[(.10*sin(t*4),.0+DOS-.03+.42*t,.25-.12*sin(t*3.1)+.18*t*t) for t in u]; ray=[.02*(1-.7*t)+.002 for t in u]; m,ap=mr,1
    if q=='chat': pts=[(.05*sin(t*3),DOS-.02+.27*sin(t*1.9),.24+.5*t*t) for t in u]; ray=[.034+.004*sin(t*3)-.012*(t>.96) for t in u]; m,ap=mp,1
    if q=='anneaux': pts=[(0,DOS-.02+.4*t,.25-.05*sin(t*3)+.1*t*t) for t in u]; ray=[.03+.06*math.sin(min(1,.06+t*.94)*math.pi)**.55 for t in u]; m,ap=mp,1
    if q=='plate': pts=[(0,DOS-.03+.36*t,.24-.13*t) for t in u]; ray=[.03+.1*math.sin(min(1,t*1.05)*math.pi)**.7*(t>.05) if t<.97 else .03 for t in u]; m,ap=mf,.22
    if q=='panache': pts=[(0,DOS-.02+.27*sin(t*2.1),.2+.62*t+.0*t) if t<.7 else (0,DOS-.02+.27*sin(t*2.1)+.25*(t-.7),.2+.62*t-.35*(t-.7)) for t in u]; ray=[.03+.115*math.sin(min(1,.08+t*.92)*math.pi)**.6 for t in u]; m,ap=mp,.8
    def seg(k):
        def f(p): 
            t=ss((p.y-DOS+.03)/.36) if q!='panache' else ss((p.z-.2)/.6); d=1-abs(t*2-k); return max(0,d)
        return f
    piece(tube(pts,ray,ap),m,{'Tail1':seg(0),'Tail2':seg(1),'Tail3':seg(2)})
    if q=='panache': piece(tube([(p[0],p[1]+.012,p[2]) for p in pts[4:-1]],[r*.62 for r in ray[4:-1]],1.45),mat('Clair',fonce(C['poil'],1.45)),{'Tail1':seg(0),'Tail2':seg(1),'Tail3':seg(2)})
    if q=='anneaux':
        for j in(6,10,14,18): piece(tube(pts[j:j+3],[r*1.05+.002 for r in ray[j:j+3]],1),mat('Anneau','#3a383b'),{'Tail1':seg(0),'Tail2':seg(1),'Tail3':seg(2)})
H={'mixamorig:Head':lambda p:1}
e=C.get('extra')
if e=='dents':
    for s in(-1,1): piece(bille((s*.0145,-.274,.762),(.0145,.009,.022),(.2,0,0)),mb,H)
if e=='bois':
    for s in(-1,1):
        piece(cone((s*.1,-.03,1.06),.02,.17,(0,s*.3,0)),mo,H); piece(cone((s*.118,-.03,1.13),.013,.075,(0,s*1.1,0)),mo,H)
if e=='laine':
    ml=mat('Laine','#fffaf0',1)
    for i in range(120):
        u_,v_=(i+.5)/120,i*2.39996; z=1-2*u_; r=math.sqrt(1-z*z); d=Vector((r*math.cos(v_),r*math.sin(v_),z))
        if z<-.5 or (d.y<-.1 and z<.72): continue
        piece(bille(tete+Vector((d.x*.265,d.y*.24+.01,d.z*.235)),(.062,.058,.056),(0,0,0),14),ml,H)
if e=='piquants':
    import random; random.seed(4)
    for i in range(170): # l'arrière du crâne
        u,v=(i+.5)/170,i*2.39996; y=-.25+1.25*u; r=math.sqrt(max(0,1-min(1,y)**2)); d=Vector((r*math.cos(v),min(1,y),r*math.sin(v)))
        if d.z<-.45 or (d.y<.12 and d.z<.72) : continue
        p=tete+Vector((d.x*.27,d.y*.235+.02,d.z*.215+.01)); rot=(d+Vector((0,.35,.1))).to_track_quat('Z','Y').to_euler()
        piece(cone(p,.027,.115+.03*random.random(),rot,7),mf if i%3 else mo,H)
ve,vf,tg,gr=mat('Feuille','#4fa33a'),mat('FeuilleFoncee','#2f7a32'),mat('Tige','#7a5a2e'),mat('Graine','#ffd75a')
FORME={'fraise':(.32,.24,.275),'carotte':(.29,.235,.275),'citron':(.335,.24,.265),'myrtille':(.325,.245,.27),'citrouille':(.345,.25,.262),'tomate':(.34,.25,.262),'pomme':(.33,.245,.27),'aubergine':(.3,.24,.3),'orange':(.33,.248,.272),'poire':(.32,.245,.3),'brocoli':(.29,.235,.265),'petitpois':(.325,.245,.272),'champignon':(.275,.232,.265)}.get(I,(.3,.24,.27))
TC=Vector((0,.005,.875 if I!='aubergine' else .9)); HAUT=TC+Vector((0,0,FORME[2]-.012))
def feuille(a,incl,L,l,m,h=None,ep=.35):
    h=h or HAUT.copy()
    # feuille pointue : part du sommet, direction a (tour), inclinaison incl (0 = verticale)
    def f(bm):
        bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=10,radius=1)
        R=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(incl,3,'Y')
        for v in bm.verts:
            z=(v.co.z+1)/2; w=math.sin(math.pi*min(1,z**.75))**.8 if 0<z<1 else 0; q=Vector((v.co.x*l*ep*.5,v.co.y*l*(.25+.75*w)*(1-z*.35),z*L)); q.x-=.35*L*z*z*(1 if incl>.9 else -.3); v.co=h+R@q
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    piece(f,m,H)
if C.get('vege'):
    k=2*math.pi
    def coque(bm):
        bmesh.ops.create_uvsphere(bm,u_segments=112,v_segments=64,radius=1)
        for v in bm.verts:
            x,y,z=v.co; a=math.atan2(y,x); r=math.hypot(x,y); s=1.
            if e=='citrouille': s=1-.055*(1-abs(math.sin(a*5)))**2*r
            if e in('pomme','tomate','citrouille') and z>0: z-=.13*math.exp(-(r/.22)**2)
            if e=='fraise': s*=1+.06*z
            if e=='carotte': s*=1+.05*z
            if e=='aubergine': s*=1-.13*max(0,z)
            if e=='poire' and z>0: s*=1-.38*z*z
            if e=='orange': s*=1+.004*math.sin(v.index*12.9898)
            if e=='carotte': s*=1-.012*(math.sin(z*26)>.8)
            q=TC+Vector((x*FORME[0]*s,y*FORME[1]*s,z*FORME[2]))
            if y<0: # une fenêtre pour le visage (yeux, sourcils, museau), un front plus bombé au-dessus
                h=min(1,max(0,(q.z-1.0)/.05)); q.y*=1+.24*h*h*(3-2*h)
                d=math.sqrt((q.x/.205)**2+((q.z-.875)/(.155 if q.z>.875 else .2))**2); h=min(1,max(0,(1.12-d)/.3)); q.y*=1-.6*h*h*(3-2*h)
            v.co=q
    piece(coque,mat('Peau',C['poil'],.55),H)
    if e in('pomme','tomate','citrouille'): HAUT.z-=.03
    if e=='poire': HAUT=TC+Vector((0,0,FORME[2]*.985))
    if e=='fraise':
        for i in range(8): feuille(k*i/8+.2,1.25,.2,.075,ve if i%2 else vf)
        piece(cone(HAUT-Vector((0,0,.01)),.018,.09,(.2,.15,0)),vf,H)
        for i in range(150):
            u_,v_=(i+.5)/150,i*2.39996; z=1-2*u_; r=math.sqrt(1-z*z); d=Vector((r*math.cos(v_),r*math.sin(v_),z))
            if d.y<-.5 or z<-.7 or z>.86: continue
            p=TC+Vector((d.x*FORME[0]*(1+.06*z),d.y*FORME[1]*(1+.06*z),d.z*FORME[2])); piece(bille(p,(.0075,.0075,.013),d.to_track_quat('Y','Z').to_euler(),8),gr,H)
    if e=='carotte':
        for i in range(7): feuille(k*i/7,.35+.12*(i%2),.3+.04*(i%3),.085,ve if i%2 else vf,HAUT-Vector((0,0,.02)))
        feuille(0,0,.36,.09,ve,HAUT-Vector((0,0,.02)))
    if e=='citron':
        piece(bille(HAUT+Vector((0,0,.005)),(.075,.075,.06)),mp,H); feuille(.3,1.0,.2,.1,ve,HAUT+Vector((0,0,.05))); piece(cone(HAUT+Vector((0,0,.05)),.014,.06,(0,-.2,0)),tg,H)
    if e=='myrtille':
        for i in range(7): feuille(k*i/7,.75,.11,.07,mf,HAUT+Vector((math.cos(k*i/7)*.05,math.sin(k*i/7)*.05,-.01)),.5)
        piece(bille(HAUT-Vector((0,0,.003)),(.065,.065,.012)),mf,H); feuille(2.4,1.15,.2,.1,ve)
    if e=='citrouille':
        piece(cone(HAUT-Vector((0,0,.02)),.042,.15,(.1,.3,0),10),vf,H); feuille(2.6,1.15,.2,.13,ve)
    if e=='tomate':
        for i in range(6): feuille(k*i/6+.3,1.35,.19,.05,vf if i%2 else ve)
        piece(cone(HAUT-Vector((0,0,.01)),.016,.09,(0,.25,0)),vf,H)
    if e=='pomme':
        piece(cone(HAUT-Vector((0,0,.02)),.017,.15,(0,.2,0)),tg,H); feuille(.2,.95,.21,.11,ve,HAUT+Vector((.01,0,.04)))
    if e=='orange': feuille(.2,1.1,.21,.11,ve); feuille(2.9,1.2,.15,.08,vf); piece(bille(HAUT,(.03,.03,.02)),vf,H)
    if e=='poire': piece(cone(HAUT-Vector((0,0,.02)),.018,.15,(0,.25,0)),tg,H); feuille(.1,.95,.2,.1,ve,HAUT+Vector((.01,0,.05)))
    if e=='brocoli':
        mb1,mb2=mat('Bouquet','#3f8f35',1),mat('Bouquet2','#2f7a2c',1)
        for i in range(70):
            u_,v_=(i+.5)/70,i*2.39996; z=1-1.15*u_; r=math.sqrt(max(0,1-z*z)); d=Vector((r*math.cos(v_),r*math.sin(v_),z))
            if d.y<-.35 and z<.45: continue
            piece(bille(TC+Vector((d.x*.31,d.y*.255+.015,d.z*.235+.09)),(.075,.07,.07),(0,0,0),14),mb1 if i%3 else mb2,H)
    if e=='petitpois':
        for q_ in(-1,1): feuille(1.57+q_*1.35,.95,.2,.12,ve)
        for q_ in(-1,1): piece(bille(HAUT+Vector((q_*.03,-.01,.03)),(.03,.03,.03)),mp,H)
        piece(cone(HAUT,.012,.12,(.2,.5,0)),vf,H)
    if e=='champignon':
        mc,mpt=mat('Chapeau','#d23c2e',.5),mat('Points','#fff6e6')
        def chapeau(bm):
            bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=28,radius=1)
            for v in bm.verts:
                x,y,z=v.co; z=z if z>0 else z*.14; v.co=Vector((x*.42,y*.36+.015,1.035+z*.25))
        piece(chapeau,mc,H)
        for i in range(30):
            u_,v_=(i+.5)/30,i*2.39996; z=.12+.88*(1-u_); r=math.sqrt(1-z*z); d=Vector((r*math.cos(v_),r*math.sin(v_),z)); R_=.028+.016*(i%3)
            piece(bille((d.x*.42,d.y*.36+.015,1.035+d.z*.25),(R_,R_,.011),Vector((d.x/.42,d.y/.36,d.z/.25)).to_track_quat('Z','Y').to_euler(),16),mpt,H)
    if e=='aubergine':
        piece(bille(HAUT-Vector((0,0,.012)),(.15,.14,.045)),vf,H)
        for i in range(6): feuille(k*i/6+.3,1.5,.23,.1,vf)
        piece(cone(HAUT,.036,.15,(.1,-.35,0),12),ve,H)
if len(sys.argv)>2:
    import pickle; R=[]
    for o in [o for o in bpy.data.objects if o.name.startswith('piece')]:
        me=o.data; me.calc_loop_triangles(); noms=[g.name for g in o.vertex_groups]; c=me.materials[0]; bs=next(n for n in c.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        R.append(dict(p=[tuple(v.co) for v in me.vertices],n=[tuple(v.normal) for v in me.vertices],t=[tuple(x.vertices) for x in me.loop_triangles],w=[[(noms[g.group],g.weight) for g in v.groups] for v in me.vertices],c=tuple(bs.inputs['Base Color'].default_value)[:3]))
    pickle.dump(R,open(f'sortie/{I}.pkl','wb')); print('PIECES',I,len(R)); sys.exit()
# tout réunir dans le même squelette
P=[o for o in bpy.data.objects if o.name.startswith('piece')]
if P:
    bpy.ops.object.select_all(action='DESELECT')
    for o in P: o.select_set(True)
    bpy.context.view_layer.objects.active=P[0]; bpy.ops.object.join(); o=bpy.context.active_object; o.name='Accessoires'; bpy.ops.object.shade_smooth()
    mw=o.matrix_world.copy(); o.parent=arm; o.matrix_parent_inverse=arm.matrix_world.inverted(); o.matrix_world=mw; mo_=o.modifiers.new('Armature','ARMATURE'); mo_.object=arm
bpy.ops.export_scene.gltf(filepath=f'sortie/{I}.glb',export_format='GLB',export_image_format='WEBP',export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_step=1)
print('OK',I)
