"""Pont ARKit / NVIDIA Audio2Face vers les morphs Riko existants.

Ce fichier fonctionne sans GPU pour la conversion de coefficients déjà calculés :
NVIDIA Audio2Face n'est pas exécuté ici. Les 52 formes ARKit ne sont pas toutes
présentes dans le rig de Riko ; les combinaisons restantes sont approximées.
La convention d'entrée est un JSON indépendant du transport, par exemple :
{"fps": 30, "frames": [{"jawOpen": .4, "eyeBlinkLeft": .8}, ...]}
Pour l'utiliser dans Blender :
blender -b mon_studio.blend --python tool/serie/a2f_visage.py --   coefficients.json studio_parlant.blend
"""
import argparse
import json
import math
import sys
from pathlib import Path

def coefficients(frame):
    def v(name):
        x=float(frame.get(name,0))
        return max(0.,min(1.,x)) if math.isfinite(x) else 0.
    def mean(*names):return sum(v(n) for n in names)/len(names)
    jaw=v('jawOpen');round_=max(v('mouthFunnel'),v('mouthPucker'))
    spread=mean('mouthStretchLeft','mouthStretchRight')
    smile=mean('mouthSmileLeft','mouthSmileRight')
    sad=mean('mouthFrownLeft','mouthFrownRight')
    # Les voyelles ne doivent pas s'ajouter jusqu'à une déformation excessive.
    opened=jaw*(1-.65*round_)
    rounded=round_*(.35+.65*jaw)
    wide=max(.6*spread,.45*smile)*(.5+.5*jaw)
    total=opened+rounded+wide
    if total>1:opened/=total;rounded/=total;wide/=total
    left=mean('eyeLookOutLeft','eyeLookInRight')
    right=mean('eyeLookInLeft','eyeLookOutRight')
    up=mean('eyeLookUpLeft','eyeLookUpRight')
    down=mean('eyeLookDownLeft','eyeLookDownRight')
    return {
        'Bouche':{'ouverte':opened,'ronde':rounded,'large':wide,'rire':0.,
                  'sourire':smile*(1-sad),'triste':sad*(1-smile)},
        'Paupieres':{'clignement':0.,'clin_g':v('eyeBlinkLeft'),'clin_d':v('eyeBlinkRight')},
        'Tete':{'sourcils_haut':max(v('browInnerUp'),mean('browOuterUpLeft','browOuterUpRight')),
                'sourcils_fronses':mean('browDownLeft','browDownRight'),
                'regard_g':max(0.,left-right),'regard_d':max(0.,right-left),
                'regard_haut':max(0.,up-down),'regard_bas':max(0.,down-up)},
    }

def anime(data, output):
    import bpy
    fps=float(data.get('fps',30));frames=data['frames']
    if not frames or not math.isfinite(fps) or not 1<=fps<=120:
        raise ValueError('frames non vides et fps compris entre 1 et 120 nécessaires')
    scene=bpy.context.scene
    targets={}
    for name in ('Bouche','Paupieres','Tete'):
        obj=next((x for x in scene.objects if x.type=='MESH' and x.name.startswith(name)
                  and x.data.shape_keys is not None), None)
        if obj is None:raise ValueError(f'Cibles faciales absentes : {name}')
        key=obj.data.shape_keys;ad=key.animation_data_create()
        # L'ancien clip est conservé dans les données, seul le canal facial actif change.
        if ad.action:ad.action.use_fake_user=True
        for track in ad.nla_tracks:track.mute=True
        ad.action=bpy.data.actions.new('Voix Riko - '+name)
        targets[name]=key
    scene.render.fps=round(fps);scene.render.fps_base=round(fps)/fps
    scene.frame_start=1;scene.frame_end=len(frames)
    for i,frame in enumerate(frames,1):
        for name,values in coefficients(frame).items():
            for morph,value in values.items():
                target=targets[name].key_blocks.get(morph)
                if target is None:raise ValueError(f'Morph absent : {name}/{morph}')
                target.value=value;target.keyframe_insert(data_path='value',frame=i)
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(output).resolve()),compress=True)
    print(f'RIKO_VOIX {len(frames)} images, {fps} fps, trois pistes faciales')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('coefficients');p.add_argument('sortie')
    a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);anime(json.loads(Path(a.coefficients).read_text()),a.sortie)
