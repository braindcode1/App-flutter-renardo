"""Fait les images d'un épisode et les range sur le site : l'affiche, la grande image et l'affiche de l'annonce. Rien à passer par Lovable.
python3 tool/serie/images.py <dépôt du site> s03e01 <seconde choisie dans le film, sans le générique>
Choisir un beau moment : le héros de face, en grand, plutôt au milieu ou en bas ; les textes du film sont enlevés ; regarder l'affiche avant d'envoyer."""
import json, os, subprocess as sp, sys, tempfile, time
I = os.path.dirname(os.path.abspath(__file__)); W, ep, t = sys.argv[1:4]; P = W + '/public/serie/images'; os.makedirs(P, exist_ok=True)
with tempfile.TemporaryDirectory() as D:
    sp.run(['node', I + '/dessin.mjs', f'{I}/episodes/{ep}.mjs', D + '/j.jpg', t], check=True, env={**os.environ, 'NU': '1', 'E': '1', 'L': '1080', 'K': '1x'})
    sp.run(['convert', D + '/j.jpg', '-shave', '4x4', '+repage', '-quality', '92', D + '/i.jpg'], check=True)
    sp.run(['node', I + '/affiches.mjs', '--un', D + '/i.jpg', ep, D], check=True)
    for g in ('affiche', 'scene', 'annonce'):
        n = f'{g}-{ep}.webp'; b = open(f'{D}/{n}', 'rb').read(); open(f'{P}/{n}', 'wb').write(b)
        json.dump({'url': f'/serie/images/{n}?v={int(time.time())}', 'size': len(b), 'created_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}, open(f'{W}/src/assets/serie/{n}.asset.json', 'w'), indent=2)
print(ep, 'affiche, grande image et annonce rangées dans', P)
