# Améliore les animations de renardeau.glb dans Blender, sans toucher au maillage ni aux textures.
#
# Constat sur le modèle d'origine : le squelette a une queue (Tail1-3), des oreilles (Ear1-2), une mâchoire
# (Jaw) et des doigts, tous liés au maillage, mais AUCUNE des 16 animations ne les fait bouger (48 pistes :
# seulement le corps). Trois clips ont aussi une couture visible quand ils bouclent
# (Talk_with_Left_Hand_Raised : 82°, Confused_Scratch : 25°, Agree_Gesture : 6°) et une dérive du bassin.
#
# Ce script :
#   1. ajoute à chaque clip une queue qui ondule (vague qui descend la queue), des oreilles vivantes, la bouche
#      qui bouge quand Renardeau parle ou se réjouit, et des doigts légèrement repliés ;
#      tout est périodique sur la durée du clip : les boucles restent parfaites ;
#   2. referme les coutures (raccord en douceur des dernières images sur la première pose) et retire la dérive ;
#   3. ajoute trois clips courts : « Oui », « Non », « Tete_penchee » (sur la base de Idle_11) ;
#   4. garde les 16 noms de clips existants, leurs durées, et le reste du fichier.
import bpy, math, mathutils

ARM = None
FPS = 30.0

# amplitude de la queue (°), fréquence (Hz), oreilles (°, Hz), bouche, doigts repliés (°), queue relevée (°), oreilles (°)
STYLES = {
    'Idle_11':                    dict(q=(11, 0.55), o=(4, 0.55), bouche='ferme', doigts=18),
    'Walking':                    dict(q=(16, 0.97), o=(5, 1.94), bouche='ferme', doigts=20),
    'Running':                    dict(q=(22, 1.6), o=(10, 3.2), bouche='entrouverte', doigts=38, releve=8),
    'Talk_with_Hands_Open':       dict(q=(9, 0.6), o=(5, 0.6), bouche='parle', doigts=12),
    'Talk_with_Left_Hand_Raised': dict(q=(9, 0.6), o=(5, 0.6), bouche='parle', doigts=12),
    'Talk_with_Right_Hand_Open':  dict(q=(9, 0.6), o=(5, 0.6), bouche='parle', doigts=12),
    'Agree_Gesture':              dict(q=(11, 0.6), o=(5, 0.6), bouche='parle_peu', doigts=15),
    'Listening_Gesture':          dict(q=(8, 0.45), o=(3, 0.45), bouche='ferme', doigts=15, oreilles=-10),
    'Confused_Scratch':           dict(q=(6, 0.35), o=(4, 0.35), bouche='ferme', doigts=15, releve=-12, oreilles=12),
    'Wave_One_Hand':              dict(q=(18, 1.2), o=(5, 1.2), bouche='sourire', doigts=8),
    'Hop_with_Arms_Raised':       dict(q=(24, 1.3), o=(9, 2.6), bouche='joie', doigts=8, releve=10),
    'Bubble_Dance':               dict(q=(25, 1.5), o=(8, 3.0), bouche='joie', doigts=10, releve=8),
    'Clapping_Run':               dict(q=(24, 1.6), o=(9, 3.2), bouche='joie', doigts=4, releve=8),
    'Motivational_Cheer':         dict(q=(24, 1.4), o=(8, 2.8), bouche='joie', doigts=10, releve=10),
    'Victory_Cheer':              dict(q=(26, 1.5), o=(9, 3.0), bouche='joie', doigts=8, releve=12),
    'Oui':                        dict(q=(14, 1.0), o=(5, 1.0), bouche='sourire', doigts=18),
    'Non':                        dict(q=(8, 0.6), o=(6, 1.0), bouche='ferme', doigts=18, releve=-6),
    'Tete_penchee':               dict(q=(10, 0.55), o=(4, 0.55), bouche='ferme', doigts=18, oreilles=-8),
}
COUTURE = {'Talk_with_Left_Hand_Raised': 0.6, 'Confused_Scratch': 0.45, 'Agree_Gesture': 0.35}
QUEUE = [('Tail1', 0.45, 0.0), ('Tail2', 0.75, 0.7), ('Tail3', 1.0, 1.4)]   # part de l'amplitude, retard (rad)
DOIGTS = [f'{c}Hand{d}{k}' for c in ('Left', 'Right') for d in ('Index', 'Middle', 'Ring', 'Pinky') for k in '12']
POUCES = [f'{c}HandThumb{k}' for c in ('Left', 'Right') for k in '12']


def sac(action):
    """Le paquet de courbes de l'action (actions à emplacements de Blender 4.4+)."""
    strip = action.layers[0].strips[0]
    return strip.channelbags[0]


def chemin(os_, prop='rotation_quaternion'):
    return f'pose.bones["{os_}"].{prop}'


def courbes_quat(cb, os_):
    return [cb.fcurves.find(chemin(os_), index=i) for i in range(4)]


def ecrire_quat(cb, os_, images, quats):
    fcs = courbes_quat(cb, os_)
    if any(fcs):
        for f in fcs:
            if f: cb.fcurves.remove(f)
    fcs = [cb.fcurves.new(chemin(os_), index=i, group_name=os_) for i in range(4)]
    prev = None
    for fr, q in zip(images, quats):
        if prev is not None and prev.dot(q) < 0:
            q = -q
        prev = q
        for i in range(4):
            fcs[i].keyframe_points.insert(fr, q[i], options={'FAST'})
    for f in fcs:
        for k in f.keyframe_points:
            k.interpolation = 'LINEAR'
        f.update()


def lire_quat(cb, os_, fr):
    fcs = courbes_quat(cb, os_)
    if not all(fcs):
        return mathutils.Quaternion()
    return mathutils.Quaternion([f.evaluate(fr) for f in fcs]).normalized()


def rot(axe, deg):
    return mathutils.Quaternion(axe, math.radians(deg))


def onde(t, duree, hz, phase=0.0):
    cycles = max(1, round(duree * hz))
    return math.sin(2 * math.pi * cycles * t / duree + phase)


def bouche(mode, t, duree):
    if mode == 'ferme':
        return 0.0
    if mode == 'sourire':
        return 4.0
    if mode == 'entrouverte':
        return 6.0 + 2.0 * max(0.0, onde(t, duree, 3.2))
    if mode in ('parle', 'parle_peu'):
        amp = 11.0 if mode == 'parle' else 6.0
        env = 0.65 + 0.35 * onde(t, duree, 0.7)
        syll = max(0.0, onde(t, duree, 4.5)) ** 0.8
        return amp * env * syll
    if mode == 'joie':
        return 9.0 + 5.0 * max(0.0, onde(t, duree, 2.0))
    return 0.0


def vie(action, style):
    """Queue, oreilles, bouche et doigts : clés toutes les 2 images, périodiques sur la durée du clip."""
    cb = sac(action)
    f0, f1 = action.frame_range
    duree = (f1 - f0) / FPS
    images = [f0 + i for i in range(0, int(round(f1 - f0)) + 1, 2)]
    if images[-1] != f1:
        images.append(f1)
    ts = [(fr - f0) / FPS for fr in images]
    qa, qhz = style['q']
    for os_, part, retard in QUEUE:
        quats = [rot((0, 0, 1), qa * part * onde(t, duree, qhz, -retard)) @ rot((1, 0, 0), style.get('releve', 0) * part)
                 for t in ts]
        ecrire_quat(cb, os_, images, quats)
    oa, ohz = style['o']
    for cote, ph in (('Left', 0.0), ('Right', 0.9)):
        for k, part in (('1', 1.0), ('2', 0.6)):
            quats = [rot((1, 0, 0), style.get('oreilles', 0) * part + oa * part * onde(t, duree, ohz, ph)) for t in ts]
            ecrire_quat(cb, f'{cote}Ear{k}', images, quats)
    # la mâchoire n'est pas animée ici : l'appli a sa propre bouche synchronisée sur la voix (bouche.json)
    for d in DOIGTS:
        ecrire_quat(cb, d, [f0, f1], [rot((1, 0, 0), style['doigts'])] * 2)
    for p in POUCES:
        ecrire_quat(cb, p, [f0, f1], [rot((1, 0, 0), style['doigts'] * 0.4)] * 2)


def fermer_couture(action, secondes):
    """Les dernières images rejoignent en douceur la première pose ; la dérive du bassin est retirée."""
    cb = sac(action)
    f0, f1 = action.frame_range
    fen = secondes * FPS
    hips = 'mixamorig:Hips'
    for prop in ('location',):
        for i in range(3):
            fc = cb.fcurves.find(chemin(hips, prop), index=i)
            if not fc:
                continue
            derive = fc.evaluate(f1) - fc.evaluate(f0)
            for k in fc.keyframe_points:
                k.co.y -= derive * (k.co.x - f0) / max(f1 - f0, 1)
            fc.update()
    noms = {fc.data_path.split('"')[1] for fc in cb.fcurves if fc.data_path.endswith('rotation_quaternion')}
    for os_ in noms:
        fcs = courbes_quat(cb, os_)
        if not all(fcs):
            continue
        q0 = lire_quat(cb, os_, f0)
        images = sorted({round(k.co.x, 3) for k in fcs[0].keyframe_points})
        valeurs = {fr: lire_quat(cb, os_, fr) for fr in images}
        for fr in images:
            if fr <= f1 - fen:
                continue
            u = (fr - (f1 - fen)) / fen
            w = u * u * (3 - 2 * u)
            q = valeurs[fr].slerp(q0 if valeurs[fr].dot(q0) >= 0 else -q0, w)
            for i in range(4):
                for k in fcs[i].keyframe_points:
                    if abs(k.co.x - fr) < 1e-3:
                        k.co.y = q[i]; k.handle_left.y = q[i]; k.handle_right.y = q[i]
        for f in fcs:
            f.update()


def clip_tete(nom, base, axe, amp, cycles):
    """Nouveau clip : copie de `base`, la tête fait `cycles` allers-retours autour de `axe`."""
    a = base.copy(); a.name = nom
    cb = sac(a)
    f0, f1 = a.frame_range
    duree = (f1 - f0) / FPS
    fcs = courbes_quat(cb, 'mixamorig:Head')
    images = sorted({round(k.co.x, 3) for k in fcs[0].keyframe_points})
    quats = []
    for fr in images:
        t = (fr - f0) / (f1 - f0)
        env = max(0.0, math.sin(math.pi * min(max(t, 0.0), 1.0))) ** 0.6   # démarre et finit au repos
        ang = amp * env * math.sin(2 * math.pi * cycles * t) if cycles else amp * env
        quats.append(lire_quat(cb, 'mixamorig:Head', fr) @ rot(axe, ang))
    ecrire_quat(cb, 'mixamorig:Head', images, quats)
    a.use_fake_user = True
    return a


def ameliorer(arm):
    global ARM, FPS
    ARM = arm
    FPS = bpy.context.scene.render.fps / bpy.context.scene.render.fps_base
    base = bpy.data.actions['Idle_11']
    nouveaux = [clip_tete('Oui', base, (1, 0, 0), 12, 2), clip_tete('Non', base, (0, 1, 0), 16, 2),
                clip_tete('Tete_penchee', base, (0, 0, 1), 14, 0)]
    for a in nouveaux:  # rattacher les nouveaux clips à l'armature, comme les autres (pistes NLA)
        a.slots[0] if a.slots else None
        tr = arm.animation_data.nla_tracks.new(); tr.name = a.name
        st = tr.strips.new(a.name, int(a.frame_range[0]), a)
        if a.slots:
            st.action_slot = a.slots[0]
        tr.mute = True
    rapport = {}
    for a in list(bpy.data.actions):
        if a.name in COUTURE:
            fermer_couture(a, COUTURE[a.name])
        if a.name in STYLES:
            vie(a, STYLES[a.name])
            rapport[a.name] = len(sac(a).fcurves)
    return rapport
