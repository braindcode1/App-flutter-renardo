# Rend la cinématique : soit des images clés (essai), soit toute la séquence en PNG.
#   blender -b ecole.blend -P rendre_cinematique.py -- <dossier sortie> [images séparées par des virgules] [échelle %]
import bpy, sys, os
args = sys.argv[sys.argv.index('--') + 1:]
out = args[0]; images = None
sc0 = bpy.context.scene
if len(args) > 1 and '-' in args[1]:
    a, b = map(int, args[1].split('-')); sc0.frame_start, sc0.frame_end = a, b
elif len(args) > 1 and args[1]:
    images = [int(x) for x in args[1].split(',')]
sc = bpy.context.scene
sc.render.resolution_percentage = int(args[2]) if len(args) > 2 else 100
sc.render.image_settings.file_format = 'PNG'
os.makedirs(out, exist_ok=True)
if images:
    for f in images:
        sc.frame_set(f); sc.render.filepath = os.path.join(out, f'f{f:04d}.png')
        bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(out, 'f'); sc.render.use_overwrite = False; bpy.ops.render.render(animation=True)
