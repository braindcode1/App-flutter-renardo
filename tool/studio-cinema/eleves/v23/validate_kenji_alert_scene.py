import bpy
s=bpy.context.scene
objs=[o for o in s.objects if o.type=='MESH' and o.data.shape_keys and o.data.shape_keys.key_blocks.get('Portrait_Alert')];assert len(objs)==2
lid=next(o for o in objs if o.name.startswith('Paupieres'));keys=lid.data.shape_keys.key_blocks
for o in objs:
 k=o.data.shape_keys.key_blocks;delta=max((a.co-b.co).length for a,b in zip(k['Portrait_Alert'].data,k['Basis'].data));assert delta>.5;print('ALERT_DELTA',o.name,delta,flush=True)
def check(strength,blink,g,d,expect):
 s['Portrait_Alert_Strength']=strength;keys['clignement'].value=blink;keys['clin_g'].value=g;keys['clin_d'].value=d;s.update_tag();lid.data.shape_keys.update_tag();bpy.context.view_layer.update();values=[o.data.shape_keys.key_blocks['Portrait_Alert'].value for o in objs];print('CONTROL',strength,blink,g,d,values,flush=True);assert all(abs(v-expect)<1e-4 for v in values)
check(0,0,0,0,0);check(1,0,0,0,1);check(1,1,0,0,0);check(1,0,1,0,0);check(1,0,0,1,0);check(.85,0,0,0,.85)
print('NATIVE_CONTROL_VALIDATED')
