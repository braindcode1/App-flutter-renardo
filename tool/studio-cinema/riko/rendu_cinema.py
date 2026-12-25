"""Rend un cadre dans un processus Blender propre pour limiter la RAM.
blender -b Riko_Cinema.blend -t 3 --python rendu_cinema.py -- face
"""
from pathlib import Path
import bpy,math,sys
from mathutils import Vector
mode=sys.argv[sys.argv.index('--')+1]
s=bpy.context.scene
for lay in list(s.view_layers):
    if lay.name!='Cinéma • rendu complet' and len(s.view_layers)>1:s.view_layers.remove(lay)
cam=s.camera; arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
ad=arm.animation_data
for t in ad.nla_tracks:t.mute=True
action=next(a for a in bpy.data.actions if a.name.startswith('Wave_One_Hand' if mode=='coucou' else 'Idle_11'))
ad.action=action
if hasattr(ad,'action_slot') and hasattr(action,'slots') and len(action.slots):ad.action_slot=action.slots[0]
s.frame_set(round(action.frame_range[1]*.38) if mode=='coucou' else 11)
angle,full,name={'face':(0,False,'02_apres_face.png'),'trois_quarts':(25,False,'03_apres_trois_quarts.png'),'plein_pied':(17,True,'04_apres_plein_pied.png'),'coucou':(10,True,'05_geste_coucou.png')}[mode]
a=math.radians(angle);target=Vector((-.006,0,.91 if not full else .67));d=2.50 if not full else 3.55
cam.location=target+Vector((math.sin(a)*d,-math.cos(a)*d,.05));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES';s.cycles.samples=88 if not full else 48
s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.023;s.cycles.adaptive_min_samples=12
s.cycles.use_denoising=False;s.render.use_persistent_data=False
if hasattr(s.cycles,'use_auto_tile'):s.cycles.use_auto_tile=True;s.cycles.tile_size=256
s.render.resolution_x=900;s.render.resolution_y=1125;s.render.resolution_percentage=100
if '--quick' in sys.argv:
    s.cycles.samples=28;s.render.resolution_x=720;s.render.resolution_y=900;name='courbes-pilot.png'
if '--detail' in sys.argv:
    s.cycles.samples=48;s.render.use_border=True;s.render.use_crop_to_border=True
    s.render.border_min_x=.19;s.render.border_max_x=.81;s.render.border_min_y=.23;s.render.border_max_y=.57
    name='06_detail_iris.png'
s.render.filepath=str(Path(bpy.data.filepath).parent/name)
print('RENDER_REOPEN',mode,'fibres',s['Riko_Cinema_Fibres'],flush=True)
bpy.ops.render.render(write_still=True)
print('RENDER_OK',name,flush=True)
