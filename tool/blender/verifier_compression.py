# Vérifie que deux GLB donnent la même chose : pour chaque animation, à 4 instants, la boîte englobante
# (monde) de chaque maillage doit être la même. Usage :
#   blender -b --factory-startup -P verifier_compression.py -- DOSSIER_A DOSSIER_B RAPPORT.json
import bpy, sys, os, json, mathutils

a_dir, b_dir, rapport = sys.argv[sys.argv.index('--') + 1:][:3]


def charger(f):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    bpy.ops.import_scene.gltf(filepath=f)
    return bpy.context.scene


def mesure(sc):
    out = {}
    objs = [o for o in sc.objects]
    acts = {}
    for o in objs:
        ad = o.animation_data
        if not ad:
            continue
        for t in ad.nla_tracks:
            for s in t.strips:
                acts.setdefault(s.action.name, []).append((o, s.action, s.action_slot))
    for nom, liens in sorted(acts.items()):
        f0, f1 = liens[0][1].frame_range
        for o in objs:
            if o.animation_data:
                for t in o.animation_data.nla_tracks:
                    t.mute = True
                o.animation_data.action = None
        for o, act, slot in liens:
            o.animation_data.action = act
            if slot:
                o.animation_data.action_slot = slot
        for k in range(4):
            fr = f0 + (f1 - f0) * k / 3
            sc.frame_set(int(fr), subframe=fr - int(fr))
            dg = bpy.context.evaluated_depsgraph_get()
            boites = {}
            for o in objs:
                if o.type != 'MESH':
                    continue
                oe = o.evaluated_get(dg)
                pts = [oe.matrix_world @ mathutils.Vector(c) for c in oe.bound_box]
                boites[o.name] = [min(p[i] for p in pts) for i in range(3)] + [max(p[i] for p in pts) for i in range(3)]
            out[f"{nom}@{k}"] = boites
    return out


res = {}
for f in sorted(os.listdir(a_dir)):
    if not f.endswith('.glb') or not os.path.exists(os.path.join(b_dir, f)):
        continue
    ma = mesure(charger(os.path.join(a_dir, f)))
    mb = mesure(charger(os.path.join(b_dir, f)))
    ecart = 0.0; pire = None
    if set(ma) != set(mb):
        res[f] = {"erreur": "animations différentes", "a": sorted(ma)[:5], "b": sorted(mb)[:5]}
        continue
    for k in ma:
        if set(ma[k]) != set(mb[k]):
            ecart = 99; pire = ('noms', sorted(set(ma[k]) ^ set(mb[k]))[:4]); break
        for n in ma[k]:
            e = max(abs(x - y) for x, y in zip(ma[k][n], mb[k][n]))
            if e > ecart:
                ecart, pire = e, (k, n)
    res[f] = {"instants": len(ma), "ecart_max": round(ecart, 4), "pire": pire}
json.dump(res, open(rapport, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
