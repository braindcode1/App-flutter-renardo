"""Contrôle d'un .blend cinéma déjà sauvegardé (Blender 4.3+).
blender -b animal-cinema.blend -t 1 --python verifier_blend.py
"""
import bpy,json,math,hashlib
import numpy as np
from mathutils import Matrix

scene=bpy.context.scene
root=next(o for o in bpy.data.objects if 'clips' in o)
clips=json.loads(root['clips'])
expected={'Repos','Coucou','Saut','Danse','Bravo','Oups','Roulade','Gigote','ClinOeil','FouRire'}
assert set(clips)==expected
out=[]
for a in sorted(bpy.data.actions,key=lambda x:x.name):
 fcs=[]
 for f in a.fcurves:
  fcs.append((f.data_path,f.array_index,[(tuple(k.co),tuple(k.handle_left),tuple(k.handle_right),k.interpolation) for k in f.keyframe_points]))
 out.append((a.name,fcs))
fp={'actions':len(out),'fcurves':sum(len(z[1]) for z in out),'keyframes':sum(len(f[2]) for z in out for f in z[1]),'sha256':hashlib.sha256(json.dumps(out).encode()).hexdigest()}
assert fp==json.loads(scene['Riko • Test actions']),fp
hair=[o for o in bpy.data.objects if o.type=='CURVES' and 'racines' in o]
feathers=[o for o in bpy.data.objects if o.name.startswith('Plumes superposées')]
quills=[o for o in bpy.data.objects if o.name.startswith('Piquant fin')];assert len(quills)==root.get('piquants_fins',0)
feathers+=quills
assert all(o.parent is not None for o in hair+feathers)
assert sum(o['racines'] for o in hair)==root['groom_racines']
unions=[o for o in bpy.data.objects if 'Riko • Aire union' in o]
assert len(unions)==root.get('sculptures_sdf',0)
for o in unions:
 assert o['Riko • Aire union']>=.67*o['Riko • Aire source principale']
 for name in o['Riko • Sources'].split(','):
  source=bpy.data.objects[name];assert source.hide_render and source.parent==o.parent
toes=[o for o in bpy.data.objects if o.name.startswith('Doigt arrondi')]
assert len(toes)==root.get('doigts_sculptés',0)
assert all(o.parent is not None for o in toes)
animated=[o for o in bpy.data.objects if o.animation_data and o.animation_data.nla_tracks]
tracks={t.name for o in animated for t in o.animation_data.nla_tracks if not t.mute}
assert tracks==expected
def flat(m):return np.array(m,dtype=np.float64).reshape(-1)
movements={}
scene.frame_set(clips['Repos']['debut'])
relative={o.name:flat(o.parent.matrix_world.inverted()@o.matrix_world) for o in hair+feathers}
for clip,info in clips.items():
 start=info['debut'];end=start+info['duree_frames'];v=[]
 for frac in [0,.28,.53,.78,.96]:
  f=start+(end-start)*frac;scene.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
  matlist=np.concatenate([flat(o.matrix_world) for o in animated]);assert np.isfinite(matlist).all()
  v.append(matlist)
  for o in hair+feathers:
   assert np.allclose(flat(o.parent.matrix_world.inverted()@o.matrix_world),relative[o.name],atol=2e-5),o.name
 movements[clip]=round(max(float(np.max(np.abs(x-v[0]))) for x in v[1:]),6)
 assert movements[clip]>.001,(clip,movements)
assert all(i.packed_file for i in bpy.data.images if i.source=='FILE'),[i.name for i in bpy.data.images if i.source=='FILE' and not i.packed_file]
print('RIKO_BLEND_VERIFIE',json.dumps({'personnage':root.name,'clips':len(clips),'racines':root['groom_racines'],'plumes':root['plumes_lamellaires'],'actions':fp,'mouvements':movements},ensure_ascii=False))
