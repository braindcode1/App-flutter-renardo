"""Contrôle du .blend autonome (rouvrir le fichier, comparer toutes les courbes et
faire jouer les 18 actions; éprouver les cheveux riggés à deux images par action).
Usage: blender -b Riko_Cinema.blend -t 3 --python verifier_cinema.py
"""
import bpy,hashlib,numpy as np, math
scene=bpy.context.scene
def digest(actions):
    h=hashlib.sha256()
    for a in sorted(actions,key=lambda a:a.name):
        h.update(a.name.encode())
        for fc in sorted(a.fcurves,key=lambda f:(f.data_path,f.array_index)):
            h.update((fc.data_path+':'+str(fc.array_index)).encode())
            for key in ('co','handle_left','handle_right'):
                v=np.empty(len(fc.keyframe_points)*2,np.float32)
                fc.keyframe_points.foreach_get(key,v);h.update(v.tobytes())
            h.update('|'.join(k.interpolation for k in fc.keyframe_points).encode())
    return h.hexdigest()
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
actions=list(bpy.data.actions)
assert len(actions)==18
assert digest(actions)==scene['Riko_Actions_SHA256']
groom=bpy.data.collections['02 • GROOM CINÉMA / fibres skinnées']
assert len(groom.objects)>=8
assert all(o.type=='MESH' and o.modifiers[0].type=='ARMATURE' and o.modifiers[0].object==arm for o in groom.objects)
assert all(im.packed_file for im in bpy.data.images if im.source=='FILE'), [(im.name,im.source,im.packed_file) for im in bpy.data.images]
assert sum(o.get('Riko_fibres',0) for o in groom.objects)==scene['Riko_Cinema_Fibres']
assert scene['Riko_Cinema_Fibres']>=180000
assert len(scene.view_layers)==2
ad=arm.animation_data
for t in ad.nla_tracks:t.mute=True
bpy.context.window.view_layer=scene.view_layers['Cinéma • rendu complet']
tested=0;motions=[]
for a in sorted(actions,key=lambda a:a.name):
    ad.action=a
    if hasattr(ad,'action_slot') and hasattr(a,'slots') and len(a.slots):ad.action_slot=a.slots[0]
    samples=[]
    for f in (.2,.7):
        scene.frame_set(round(a.frame_range[0]+f*(a.frame_range[1]-a.frame_range[0])))
        deps=bpy.context.evaluated_depsgraph_get();Values=[]
        for o in groom.objects:
            e=o.evaluated_get(deps)
            assert len(e.data.vertices)==len(o.data.vertices)
            for i in np.linspace(0,len(e.data.vertices)-1,7,dtype=int):
                co=e.matrix_world@e.data.vertices[int(i)].co
                assert all(math.isfinite(x) and abs(x)<5 for x in co)
                Values.extend(co[:]);tested+=1
        samples.append(np.array(Values))
    move=np.linalg.norm(samples[0]-samples[1]);motions.append((a.name,float(move)))
    print('POSE OK',a.name,'mouvement agrégé',round(move,4),flush=True)
assert any(m>0.1 for _,m in motions)
print('VALIDATION_CINEMA',len(actions),'actions identiques SHA256',digest(actions),
      scene['Riko_Cinema_Fibres'],'fibres',tested,'positions finies',len(bpy.data.images),'images embarquées',
      flush=True)
