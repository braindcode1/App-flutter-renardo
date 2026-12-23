#!/usr/bin/env python3
"""Cartes à collectionner : une carte par leçon (cartes.txt).
  python3 tool/cartes/cartes.py donnees           -> assets/data/cartes.json (lu par l'application)
  python3 tool/cartes/cartes.py prompts [n…]      -> JSON {nom: prompt} pour Lovable (illustrations sans texte)
  python3 tool/cartes/cartes.py decouper <planche> n1 n2 …   -> assets/cartes/carte-<n>.webp (planche 5 colonnes)
Renardeau n'est jamais généré : les cartes des matières utilisent ses images officielles."""
import json, os, sys
ici = os.path.dirname(os.path.abspath(__file__)); racine = os.path.join(ici, '..', '..')
A = {l.split('=')[0]: l.split('=')[1].split('/') for l in """chouette=Chouette/tawny owl
castor=Castor/beaver
ecureuil=Écureuil gris/grey squirrel with grey fur
souris=Souris/little grey mouse
chat=Chat gris/grey tabby cat
raton=Raton laveur/raccoon
hibou=Hibou/long-eared owl
lapin=Lapin/grey rabbit
herisson=Hérisson/hedgehog
taupe=Taupe/mole
biche=Biche/gentle doe
corbeau=Corbeau/black raven
coccinelle=Coccinelle/ladybug
martre=Martre/dark brown pine marten
geai=Geai/blue-winged jay bird
blaireau=Blaireau/badger
moineau=Moineau/sparrow
fourmi=Fourmi/cute ant with big eyes
rossignol=Rossignol/nightingale
pie=Pie/magpie
rougegorge=Rouge-gorge/robin bird
salamandre=Salamandre/black and yellow salamander
marcassin=Marcassin/striped baby wild boar
hermine=Hermine/white ermine
faucon=Faucon/falcon
papillon=Papillon/butterfly with a cute face
escargot=Escargot/snail with a cute face
ours=Ours/brown bear
chauve-souris=Chauve-souris/cute little bat
cerf=Cerf/stag with antlers
loir=Loir/grey dormouse with a fluffy tail
abeille=Abeille/honey bee with a cute face
cigogne=Cigogne/white stork
chamois=Chamois/chamois mountain goat
mesange=Mésange/blue tit bird
hirondelle=Hirondelle/swallow bird
tortue=Tortue/tortoise
luciole=Luciole/glowing firefly with a cute face
loup=Loup/grey wolf cub
mulot=Mulot/field mouse
aigle=Aigle/golden eagle
sanglier=Sanglier/dark brown wild boar
cygne=Cygne/white swan
chevreuil=Chevreuil/young roe deer
lievre=Lièvre/brown hare
martin=Martin-pêcheur/kingfisher bird
mouette=Mouette/seagull
colombe=Colombe/white dove
coucou=Coucou/grey cuckoo bird
chevre=Chèvre/white goat
heron=Héron/grey heron
scarabee=Scarabée/shiny green beetle with a cute face
grenouille=Grenouille/green frog
elan=Élan/young moose
canard=Canard/mallard duck
chenille=Chenille/green caterpillar with a cute face
merle=Merle/blackbird with a yellow beak
wallaby=Wallaby/grey wallaby
loutre=Loutre/otter
girafon=Girafon/baby giraffe
perroquet=Perroquet/green parrot
grillon=Grillon/cricket insect with a cute face
belette=Belette/small brown and white weasel
cameleon=Caméléon/chameleon
perdrix=Perdrix/partridge bird
pinson=Pinson/chaffinch bird
lynx=Lynx/grey spotted lynx cub
araignee=Araignée/cute round fluffy spider with big eyes
pic=Pic-vert/green woodpecker
elephanteau=Éléphanteau/baby elephant
etourneau=Étourneau/starling bird
bernard=Bernard-l'ermite/hermit crab with a cute face
lezard=Lézard/green lizard
baleineau=Baleineau/baby whale
libellule=Libellule/blue dragonfly with a cute face
toucan=Toucan/toucan
coq=Coq/proud colorful rooster
lama=Lama/white llama
cloporte=Cloporte/grey woodlouse with a cute face
buse=Buse/buzzard bird of prey
mouche=Mouche/little fly with a cute face
pingouin=Pingouin/razorbill auk bird
manchot=Manchot/baby penguin
saumon=Saumon/silver salmon
truite=Truite/trout fish
vipere=Vipère/friendly grey snake
alouette=Alouette/skylark bird
lapereau=Lapereau/baby rabbit
saint=Saint-bernard/Saint Bernard dog
bison=Bison/bison
choucas=Choucas/black jackdaw bird
anguille=Anguille/friendly eel
crabe=Crabe/little crab
oie=Oie/wild goose
chameau=Chamelon/baby camel
marmotte=Marmotte/marmot
pigeon=Pigeon/grey pigeon
hamster=Hamster/hamster
grue=Grue/grey crane bird
zebre=Zèbre/baby zebra
poulain=Poulain/brown foal
faon=Faon/spotted fawn
oison=Oison/yellow gosling
crapaud=Crapaud/toad
paon=Paon/peacock
pelican=Pélican/white pelican
cigale=Cigale/cicada with a cute face
taureau=Taurillon/young black bull""".splitlines()}
C = {}
for l in open(os.path.join(ici, 'cartes.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    n, a, nom, pouvoir, effet, scene = l.rstrip('\n').split('|')
    assert a in A and effet in 'SCVDRBPX' and int(n) not in C, l
    C[int(n)] = (a, nom, pouvoir, effet, scene)
STYLE = ("Square illustration for a children's collectible card. Soft 3D animated-film style, warm golden light, rich colors, the same style as the lesson images of this project. "
         "ONE main character, large, centered, whole body visible, heroic and friendly: {a}, {s}. Simple blurred background with depth, a subtle magical glow around the character, margins kept free of important details. "
         "Strictly no text, no letters, no digits, no logo, no card frame, no border. No human. No fox and no orange-furred animal.")
def main():
    cmd = sys.argv[1]
    if cmd == 'donnees':
        d = {str(n): {'animal': A[a][0], 'nom': nom, 'pouvoir': p, 'effet': e} for n, (a, nom, p, e, _) in sorted(C.items())}
        json.dump(d, open(os.path.join(racine, 'assets/data/cartes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(len(d), 'cartes')
    elif cmd == 'prompts':
        nums = [int(x) for x in sys.argv[2:]] or sorted(C)
        print(json.dumps({f'carte-{n}': STYLE.format(a=('an ' if A[C[n][0]][1][0] in 'aeiou' else 'a ') + A[C[n][0]][1], s=C[n][4]) for n in nums}, ensure_ascii=False, indent=1))
    elif cmd == 'decouper':
        from PIL import Image
        im = Image.open(sys.argv[2]).convert('RGB'); c = im.width // 5
        os.makedirs(os.path.join(racine, 'assets/cartes'), exist_ok=True)
        for i, n in enumerate(sys.argv[3:]):
            x, y = i % 5 * c, i // 5 * c
            im.crop((x, y, x + c, y + c)).resize((448, 448), Image.LANCZOS).save(os.path.join(racine, f'assets/cartes/carte-{n}.webp'), quality=74, method=6)
if __name__ == '__main__': main()
