#!/usr/bin/env python3
"""Cartes à collectionner : une carte par leçon (cartes.txt).
  python3 tool/cartes/cartes.py donnees           -> assets/data/cartes.json (lu par l'application)
  python3 tool/cartes/cartes.py prompts [n…]      -> JSON {nom: prompt} pour Lovable (illustrations sans texte)
  python3 tool/cartes/cartes.py decouper <planche> n1 n2 …   -> assets/cartes/carte-<n>.webp (planche 5 colonnes)
  python3 tool/cartes/cartes.py decouper-noms <planche> carte-408 vege-412 …   -> planche mélangée, noms complets
Riko et ses profs ne sont jamais générés : les cartes maîtresses utilisent leurs portraits officiels (assets/profs)."""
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
buse=Buse/common buzzard hawk with a feathered brown round head and a short neck
vautour=Vautour fauve/griffon vulture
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
taureau=Taurillon/young black bull
suricate=Suricate/meerkat with sandy grey fur
ara=Ara/blue and yellow macaw
hippocampe=Hippocampe/seahorse with a cute face
ane=Âne/young grey donkey
renne=Renne/young grey reindeer
apteryx=Oiseau kiwi/round brown kiwi bird with a long thin beak
panda=Panda/giant panda cub
carpe=Carpe/red and golden carp fish
dromadaire=Dromadaire/young sand-colored dromedary with one single hump
gazelle=Gazelle/small sand-colored gazelle
flamant=Flamant rose/pink flamingo
dauphin=Dauphin/grey dolphin
capybara=Capybara/dark brown capybara
teckel=Teckel/very long black and tan dachshund dog
mangouste=Mangouste/grey mongoose
tigre=Tigre blanc/white tiger cub with black stripes
kangourou=Kangourou/grey kangaroo
elephant=Éléphant/old grey elephant
harfang=Harfang des neiges/snowy owl
arlequin=Arlequin plongeur/harlequin duck
tourterelle=Tourterelle/turtle dove
rat=Rat/small grey rat
effraie=Chouette effraie/barn owl
moissons=Rat des moissons/harvest mouse""".splitlines()}
C = {}
for l in open(os.path.join(ici, 'cartes.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    n, a, nom, pouvoir, effet, scene = l.rstrip('\n').split('|')
    assert a in A and effet in 'SCVDRBPX' and int(n) not in C, l
    C[int(n)] = (a, nom, pouvoir, effet, scene)
V = {l.split('=')[0]: l.split('=')[1].split('/') for l in """fraise=Fraise/strawberry
carotte=Carotte/carrot with leafy hair
petitpois=Petit pois/round green pea
citron=Citron/lemon
myrtille=Myrtille/blueberry
aubergine=Aubergine/eggplant
cerise=Cerise/cherry
pomme=Pomme/red apple
poire=Poire/green pear
chataigne=Châtaigne/chestnut
peche=Pêche/peach
oignon=Oignon rose/pink onion
framboise=Framboise/raspberry
asperge=Asperge/green asparagus
kiwi=Kiwi/kiwi fruit
artichaut=Artichaut/artichoke
mure=Mûre/blackberry
radis=Radis/pink radish with leafy hair
figue=Figue/purple fig
orange=Orange/orange fruit
canneberge=Canneberge/cranberry
dragon=Fruit du dragon/pink dragon fruit
noisette=Noisette/hazelnut
litchi=Litchi/pink lychee
citronvert=Citron vert/lime
abricot=Abricot/apricot
courge=Courge/butternut squash
pasteque=Pastèque/watermelon
panais=Panais/parsnip
ananas=Ananas/pineapple with a leafy crown
navet=Navet/purple and white turnip
celeri=Céleri/celery stalk
mandarine=Mandarine/tangerine
chou=Chou/green cabbage
endive=Endive/pale yellow endive
raisin=Raisin/purple grape
melon=Melon/cantaloupe melon
rhubarbe=Rhubarbe/pink rhubarb stalk
poivron=Poivron/yellow bell pepper
mirabelle=Mirabelle/golden mirabelle plum
pommedeterre=Pomme de terre/potato
tournesol=Tournesol/sunflower
quetsche=Quetsche/dark purple plum
haricot=Haricot/red bean
betterave=Betterave/beetroot with leafy hair
grenade=Grenade/pomegranate
topinambour=Topinambour/Jerusalem artichoke root
noix=Noix/walnut
mais=Maïs/corn cob
olive=Olive/green olive
chourave=Chou-rave/kohlrabi
prune=Prune/purple plum
poireau=Poireau/leek
rose=Rose/pink rose flower
coco=Noix de coco/coconut
datte=Datte/date fruit
coing=Coing/yellow quince
physalis=Physalis/physalis fruit with a paper lantern dress
charbon=Truffe/black truffle
coquelicot=Coquelicot/red poppy flower
lavande=Lavande/lavender flower
tomate=Tomate/tomato
noixdecajou=Noix de cajou/cashew nut
igname=Igname/yam
lentille=Lentille/green lentil
gland=Gland/acorn
bonbonpiment=Mini-poivron/small orange pepper
courgette=Courgette/zucchini
sandwichconcombre=Concombre/cucumber
concombre=Concombre/cucumber
champignon=Champignon/white button mushroom
banane=Banane/banana
macadamia=Noix de macadamia/macadamia nut
citrouille=Citrouille/round pumpkin
avocat=Avocat/avocado
mangue=Mangue/mango
piment=Piment/red chili pepper
brocoli=Brocoli/broccoli with curly green hair
chourouge=Chou rouge/purple cabbage
cosse=Petit pois en cosse/pea pod
ciboule=Ciboule/spring onion
haricotvert=Haricot vert/long green bean
groseille=Groseille/redcurrant berry
carambole=Carambole/yellow star fruit
pois=Pois chiche/chickpea
clementine=Clémentine/clementine
papaye=Papaye/papaya
chocolat=Fève de cacao/cocoa bean
cacao=Cabosse de cacao/cocoa pod
laitue=Laitue/green lettuce
cassis=Cassis/blackcurrant berry
pousse=Jeune pousse/little green sprout
grain=Grain de raisin blanc/green grape
cresson=Cresson/watercress
epinard=Épinard/spinach leaf
menthe=Menthe/mint leaf
camomille=Camomille/chamomile flower
trefle=Trèfle/four-leaf clover
aloe=Aloe vera/aloe vera plant
nenuphar=Nénuphar/pink water lily
truffe=Truffe/black truffle
patatedouce=Patate douce/sweet potato
houblon=Houblon/green hop cone
epi=Épi de blé/golden wheat ear
choufleur=Chou-fleur/white cauliflower
fougere=Fougère/green fern
tulipe=Tulipe/pink tulip flower
tilleul=Tilleul/linden flower
amanite=Amanite/red mushroom with white dots
kaki=Kaki/round persimmon with a green leafy cap
gingembre=Gingembre/ginger root
ramboutan=Ramboutan/red hairy rambutan
pakchoi=Pak-choï/bok choy with white stalks and green leaves
bambou=Pousse de bambou/bamboo shoot
pistache=Pistache/pistachio nut in its half-open shell
tamarin=Tamarin/brown tamarind pod
jasmin=Jasmin/white jasmine flower
goyave=Goyave/green guava with pink flesh
gombo=Gombo/green okra pod
basilic=Basilic/basil sprig with big green leaves
fenouil=Fenouil/white fennel bulb with feathery green leaves
edelweiss=Edelweiss/white edelweiss flower
cardamome=Cardamome/green cardamom pod
marguerite=Marguerite/daisy flower
amande=Amande/almond
muguet=Muguet/lily of the valley flower
souci=Œillet d'Inde/marigold flower
lotus=Lotus/pink lotus flower
belledelune=Fleur de lune/white moonflower""".splitlines()}
# les pouvoirs qui parlent d'ailes, de bec ou de queue sont dits autrement pour un fruit ou un légume
POUVOIRS = {26: 'Portrait gardé', 50: 'Laurier impérial', 61: 'Graine au vent', 62: 'Regard royal', 88: 'Doux foyer', 94: 'Message du vent', 118: 'Cosse mobile', 119: 'Bout de tige', 132: 'Peau cubique', 139: 'Récolte joyeuse', 154: 'Peau facettée', 165: 'Grand écart', 175: 'Double feuille', 194: 'Tige qui repousse', 227: 'Sève chaude', 242: 'Trois feuilles', 249: 'Voix du panier', 280: 'Coup de marteau', 308: 'Abri sûr', 323: 'Peau de verre', 340: 'Danse des pétales', 373: 'Poison interdit', 382: 'Belle étiquette', 634: 'Couleur à soi', 642: 'Coup de main en or', 673: 'Dix dattes', 697: 'Dix bols d\'épices'}
F = {}
for l in open(os.path.join(ici, 'vegefruites.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    n, a, nom, scene = l.rstrip('\n').split('|')
    assert a in V and int(n) not in F, l
    F[int(n)] = (a, nom, scene)
assert set(F) == set(C) and len({f[1] for f in F.values()} | {c[1] for c in C.values()}) == len(F) + len(C)
FICHES = {}
for l in open(os.path.join(ici, 'fiches.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    c = l.rstrip('\n').split('|'); assert len(c) == 6, l
    assert c[0] not in FICHES, l
    FICHES[c[0]] = c[1:]
assert set(FICHES) == {c[0] for c in C.values()} | {'*' + f[0] for f in F.values()}, set(FICHES) ^ ({c[0] for c in C.values()} | {'*' + f[0] for f in F.values()})
# Les pays offerts par une leçon en or (tool/monde/lecons.txt : num|code)
PAYS = {}
for l in open(os.path.join(racine, 'tool/monde/lecons.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    n, code = l.split('#')[0].strip().split('|')
    assert int(n) in C and int(n) not in PAYS and code not in PAYS.values(), l
    assert os.path.exists(os.path.join(racine, f'assets/drapeaux/{code}.webp')), l
    PAYS[int(n)] = code
STYLE = ("Square illustration for a children's collectible card. Soft 3D animated-film style, warm golden light, rich colors, the same style as the lesson images of this project. "
         "ONE main character, large, centered, whole body visible, heroic and friendly: {a}, {s}. Simple blurred background with depth, a subtle magical glow around the character, margins kept free of important details. "
         "Strictly no text, no letters, no digits, no logo, no card frame, no border. No human, no human hand. No fox and no orange-furred animal.")
STYLE_V = ("Square illustration for a children's collectible card. Soft 3D animated-film style, bright pastel colors, sparkling magical garden light with tiny flowers and soft pink, lilac and mint highlights. "
           "ONE main character, large, centered, whole body visible: an adorable heroine who IS a {a} (the {a} is her head and body, clearly recognizable), with a cute smiling face, big sparkling eyes, long lashes, little arms and legs, small boots and a lovely outfit suited to the scene, {s}. "
           "Simple blurred background with depth, margins kept free of important details. Strictly no text, no letters, no digits, no logo, no card frame, no border. No human, no human skin. No fox.")
def main():
    cmd = sys.argv[1]
    if cmd == 'donnees':
        d = {str(n): {'animal': A[a][0], 'nom': nom, 'pouvoir': p, 'effet': e, 'fiche': a, **({'pays': PAYS[n]} if n in PAYS else {}), 'vege': {'fiche': '*' + F[n][0], 'animal': V[F[n][0]][0], 'nom': F[n][1], **({'pouvoir': POUVOIRS[n]} if n in POUVOIRS else {})}} for n, (a, nom, p, e, _) in sorted(C.items())}
    
        json.dump({**d, 'fiches': FICHES}, open(os.path.join(racine, 'assets/data/cartes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(len(d), 'cartes')
    elif cmd == 'prompts':
        nums = [int(x) for x in sys.argv[2:]] or sorted(C)
        print(json.dumps({f'carte-{n}': STYLE.format(a=('an ' if A[C[n][0]][1][0] in 'aeiou' else 'a ') + A[C[n][0]][1], s=C[n][4]) for n in nums}, ensure_ascii=False, indent=1))
    elif cmd == 'prompts-vege':
        nums = [int(x) for x in sys.argv[2:]] or sorted(F)
        print(json.dumps({f'vege-{n}': STYLE_V.format(a=V[F[n][0]][1], s=F[n][2]) for n in nums}, ensure_ascii=False, indent=1))
    elif cmd in ('decouper', 'decouper-vege', 'decouper-noms'):
        genre = {'decouper': 'carte-', 'decouper-vege': 'vege-', 'decouper-noms': ''}[cmd]
        from PIL import Image
        im = Image.open(sys.argv[2]).convert('RGB'); c = im.width // 5
        os.makedirs(os.path.join(racine, 'assets/cartes'), exist_ok=True)
        for i, n in enumerate(sys.argv[3:]):
            x, y = i % 5 * c, i // 5 * c
            im.crop((x, y, x + c, y + c)).resize((416, 416), Image.LANCZOS).save(os.path.join(racine, f'assets/cartes/{genre}{n}.webp'), quality=72, method=6)
if __name__ == '__main__': main()
