"""Contrôle du fichier livré : 18 actions inchangées, Hair Curves natifs et
support skinné évalués à deux images par action; positions strictement superposées.
Usage: blender -b Riko_Cinema_Natif.blend -t 3 --python verifier_courbes_natives.py
"""
import bpy,hashlib,numpy as np,math
s=bpy.context.scene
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
actions=list(bpy.data.actions);assert len(actions)==18
assert digest(actions)==s['Riko_Actions_SHA256']
groom=bpy.data.collections['02 • GROOM CINÉMA / fibres skinnées'];hair=[o for o in groom.objects if o.type=='CURVES']
assert len(hair)==7
assert all(im.packed_file for im in bpy.data.images if im.source=='FILE')
assert sum(len(o.data.curves) for o in hair)==s['Riko_Cinema_Fibres']==189500
assert sum(len(o.data.points) for o in hair)==s['Riko_Cinema_Points']==568500
for o in hair:
    sup=bpy.data.objects[o['Riko_support']]
    assert sup.hide_render and sup.type=='MESH' and sup.modifiers[0].object==arm
    assert o.modifiers[0].type=='NODES'
    assert len(o.data.points)==len(sup.data.vertices)
    assert 'radius' in o.data.attributes and 'FurColor' in o.data.attributes
ad=arm.animation_data
for t in ad.nla_tracks:t.mute=True
bpy.context.window.view_layer=s.view_layers['Cinéma • rendu complet']
tested=0;worst=0;motions=[]
for a in sorted(actions,key=lambda a:a.name):
    ad.action=a
    if hasattr(ad,'action_slot') and hasattr(a,'slots') and len(a.slots):ad.action_slot=a.slots[0]
    samples=[]
    for f in (.2,.7):
        s.frame_set(round(a.frame_range[0]+f*(a.frame_range[1]-a.frame_range[0])))
        deps=bpy.context.evaluated_depsgraph_get();Values=[]
        for o in hair:
            e=o.evaluated_get(deps);sup=bpy.data.objects[o['Riko_support']].evaluated_get(deps)
            assert len(e.data.curves)==o['Riko_fibres']
            assert len(e.data.points)==len(sup.data.vertices)
            for i in np.linspace(0,len(e.data.points)-1,9,dtype=int):
                p=e.data.points[int(i)];q=sup.data.vertices[int(i)]
                co=e.matrix_world@p.position;cs=sup.matrix_world@q.co
                err=(co-cs).length;worst=max(worst,err)
                assert err<1e-5,(a.name,o.name,int(i),err)
                assert p.radius>0 and math.isfinite(p.radius)
                assert all(math.isfinite(x) and abs(x)<5 for x in co)
                Values.extend(co[:]);tested+=1
        samples.append(np.array(Values))
    move=np.linalg.norm(samples[0]-samples[1]);motions.append((a.name,float(move)))
    print('POSE_NATIVE_OK',a.name,'mouvement agrégé',round(move,4),flush=True)
assert any(m>0.1 for _,m in motions)
print('VALIDATION_COURBES_NATIVES',len(actions),'actions identiques SHA256',digest(actions),
      s['Riko_Cinema_Fibres'],'cheveux',s['Riko_Cinema_Points'],'points',tested,'positions controlées',
      'écart max',worst,'mètres',len(bpy.data.images),'images embarquées',flush=True)
