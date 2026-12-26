#!/usr/bin/env python3
"""Les images du code de la route.
  python3 images.py prompts > prompts.json           {nom: prompt} pour Lovable (projet des images)
  python3 images.py decouper <dossier des planches>  planche-<lot>.jpg → l'application (cours, cartes, objets, scènes de l'examen, affiches, icônes)"""
import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; N = range(751, 766)
SANS = " Strictly no text, no letters, no digits, no logo, no brand, no real car model, every road sign, screen, sheet and licence plate left blank. No human, no human hand. No fox and no orange-furred animal."
FILM = "3D animated film still for children, soft warm light, vivid colors, bright welcoming setting, one single clear idea shown large, everything important inside the central horizontal band (top and bottom 19% will be cropped). "
SCENES = {
 'pieton-rouge': "a small grey rabbit with a school bag waiting calmly on a sidewalk in front of a pedestrian traffic light showing a glowing red standing figure, empty street",
 'pieton-vert': "a small grey rabbit looking both ways at a zebra crossing, the pedestrian traffic light shows a glowing green walking figure, cars stopped",
 'pompiers': "a red fire truck with blue flashing lights driving in the middle of a street while small colorful cars pull over to the side to let it pass",
 'trottoir': "a hedgehog walking with its parent on a wide sidewalk close to the houses, far from the road, sunny street",
 'ballon': "a red ball rolling onto a quiet street while a little badger stands still on the sidewalk and raises its paw to call an adult",
 'voitures-garees': "a very small mouse hidden between two big parked cars at the edge of a street, seen from the road side",
 'nuit-pieton': "a rabbit wearing a yellow reflective vest shining brightly in the headlights of a car at night, on a sidewalk",
 'casque-velo': "a badger wearing a well-fastened blue bicycle helmet, sitting on a small bicycle in a park",
 'tourner-velo': "a badger on a bicycle seen from behind on a quiet lane, stretching out its LEFT arm to signal a left turn, wearing a helmet",
 'enfant-velo-trottoir': "a very young hedgehog on a tiny bicycle with a helmet rolling slowly on a sidewalk next to its walking parent",
 'casque-audio': "a pair of big headphones lying on the handlebar of a parked bicycle, close view",
 'ceinture': "a family of grey rabbits in a car, front and back seats, everyone wearing a seat belt, seen through the windshield",
 'rehausseur': "a small otter sitting on a blue booster seat in the back of a car, seat belt across its shoulder",
 'portiere': "a rabbit getting out of a parked car on the sidewalk side, the door opened toward the sidewalk",
 'telephone': "a ringing smartphone with a blank glowing screen lying in the storage tray of a car, the owl driver keeps both wings on the steering wheel and looks at the road",
 'pause': "a family of hedgehogs stretching and drinking water next to their parked car at a sunny rest area with picnic tables",
 'bruit-voiture': "two grey squirrels in the back of a car, one putting a finger on its lips to say hush, the badger driver concentrated on the road",
 'retroviseur': "close view of a car side mirror reflecting a cyclist badger with a helmet behind the car",
 'clignotant': "close view of a small yellow car whose right orange turn signal is glowing brightly before a turn",
 'freiner': "two identical small toy cars braking side by side on two lanes, seen from above, one leaves a short trail and the other a much longer trail",
 'triangle': "a yellow reflective vest hanging on the open door of a stopped car on the side of a road, a red reflective warning triangle on the ground far behind",
 'appel-112': "an owl holding a phone to its ear with a calm serious face, standing safely on the grass, a small ambulance arriving in the background",
}
AFFICHE = "Children's book illustration, colored pencil and gouache, warm light, energy of a game level, slightly from above. Leave the lower left third empty and calm. No hero character. "
ICONE = "One single 3D object, rounded and glossy like a toy, vivid colors, centered, far from the borders, on a PURE WHITE background, no ground shadow, no frame. "
AUTRES = {
 'affiche-panneaux-route': AFFICHE + "A winding forest road lined with blank road signs: red-bordered triangles, red circles, blue circles and blue squares, all completely empty",
 'affiche-permis-riko': AFFICHE + "A cosy forest driving school classroom with a big blank screen, a tiny traffic light, small desks and a golden medal with a ribbon",
 'affiche-marques-voitures': AFFICHE + "A joyful village car show with many different small colorful cars parked in a circle, lampions and pennants, no signs on the cars",
 'affiche-conduite-riko': AFFICHE + "A small town road circuit seen from above with a zebra crossing, a traffic light, a roundabout with flowers and a little yellow car",
 'icone-panneaux-route': ICONE + "Three empty road signs on short poles grouped together: a white triangle with a red border, a blue circle and a red circle with a white horizontal bar",
 'icone-permis-riko': ICONE + "A blank pink card with a small golden star medal and a car key",
 'icone-marques-voitures': ICONE + "A cute small round turquoise city car, three-quarter front view, no logo",
 'icone-conduite-riko': ICONE + "A blue and black steering wheel with a small traffic light in front of it",
 'page-auto-ecole': "Vertical 9:16 image. 3D animated film still: the inside of a magical wooden driving school in a forest village, big arched windows, warm evening light, a large completely BLANK white screen in the middle of the upper half, a small traffic light, blank road signs (triangle, circle, square) on the walls, a tiny yellow car parked on a wooden floor with painted road lines; the lower third is a calm empty wooden floor",
 'voiture-jouet': "Vertical 9:16 image. 3D animated film still: view from the back seat of a family car through the windshield and side window, sunny country road with trees, a few blank road signs, no passengers visible, calm and joyful",
}

def prompts():
    outil = lambda k: json.loads(subprocess.run([sys.executable, str(R / 'tool/cartes/cartes.py'), k, *map(str, N)], capture_output=True, text=True, check=True).stdout)
    L = json.loads((R / 'docs/programme/plan.json').read_text())['lecons']
    d = {f"cours-{l['num']}": FILM + l['image'] + '.' + SANS for l in L if l['num'] in N}
    d |= outil('prompts') | outil('prompts-vege')
    for c in json.loads((R / 'assets/data/cartes-devoirs.json').read_text()):
        if c['num'] in N: d[c['id']] = f"Square illustration for a children's collectible card, 3D animated film style, warm golden light. ONE object, large, centered, whole: {c['nom']} ({c['sert']} ; {c['matiere']}). Soft blurred background: a sunny roadside or village street." + SANS
    d |= {f'code-{k}': FILM + v + '.' + SANS for k, v in SCENES.items()} | {k: v + '.' + SANS for k, v in AUTRES.items()}
    return d

def lots():
    d = list(prompts()); r = {}
    for nom, prefixe, n, cols, t in (('cours', 'cours-', 4, 2, 1024), ('carte', 'carte-', 25, 5, 640), ('vege', 'vege-', 25, 5, 640), ('objet', 'objet-', 25, 5, 640), ('code', 'code-', 9, 3, 900), ('affiche', 'affiche-', 4, 2, 1024), ('icone', 'icone-', 4, 2, 1024)):
        L = [x for x in d if x.startswith(prefixe)]
        for i in range(0, len(L), n): r[f'planche-permis-{nom}-{i // n + 1}'] = dict(noms=L[i:i + n], colonnes=cols, taille=t)
    return r

def decouper(D):
    from PIL import Image
    for p, l in lots().items():
        f = next((Path(D) / f'{p}.{e}' for e in ('jpg', 'png') if (Path(D) / f'{p}.{e}').exists()), None)
        if not f: print('absente :', p); continue
        im, t, c = Image.open(f).convert('RGB'), l['taille'], l['colonnes']; k = im.width / (t * c)
        for i, n in enumerate(l['noms']):
            x, y = i % c * t * k, i // c * t * k; v = im.crop((round(x), round(y), round(x + t * k), round(y + t * k))); w = v.width
            if n.startswith('cours-'): v = v.crop((0, round(w * .1875), w, round(w * .8125))).resize((1024, 640), Image.LANCZOS); s = R / f'assets/images/securite/{n}.webp'
            elif n.startswith('code-'): v = v.crop((0, round(w * .1875), w, round(w * .8125))).resize((720, 450), Image.LANCZOS); s = R / f'assets/jeux/images/{n}.webp'
            elif n.startswith('affiche-'): v = v.resize((768, 768), Image.LANCZOS); s = R / f'assets/jeux/affiches/{n}.webp'
            elif n.startswith('icone-'): v = detourer(v); s = R / f'assets/jeux/icones/{n}.webp'
            else: v = v.resize((416, 416), Image.LANCZOS); s = R / ('assets/cartes/devoirs' if n.startswith('objet-') else 'assets/cartes') / f'{n}.webp'
            v.save(s, quality=80, method=6); print(s.relative_to(R))

def detourer(v):
    """Le fond blanc devient transparent, à partir des bords seulement ; cadré, 320 px."""
    from PIL import Image, ImageDraw, ImageFilter
    v = v.resize((640, 640), Image.LANCZOS); m = v.copy()
    for q in ((0, 0), (639, 0), (0, 639), (639, 639), (320, 0), (320, 639), (0, 320), (639, 320)): ImageDraw.floodfill(m, q, (255, 0, 255), thresh=26)
    a = Image.new('L', v.size, 255); a.putdata([0 if p == (255, 0, 255) else 255 for p in m.getdata()]); a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); v = v.convert('RGBA'); v.putalpha(a)
    b = v.getbbox(); v = v.crop(b); c = max(v.size); r = Image.new('RGBA', (c, c)); r.paste(v, ((c - v.width) // 2, (c - v.height) // 2)); return r.resize((320, 320), Image.LANCZOS)

if __name__ == '__main__':
    if sys.argv[1] == 'prompts': print(json.dumps(prompts(), ensure_ascii=False, indent=1))
    elif sys.argv[1] == 'lots': print(json.dumps(lots(), ensure_ascii=False, indent=1))
    else: decouper(sys.argv[2])
