#!/usr/bin/env python3
"""Les textes et les missions de la route dans le Grand Monde → assets/data/route.json (lu par la 3D, l'application et les voix).
Une étape : (sorte, texte, plus). Sortes : panneaux (familles ou codes, n), arret (code), rond, garer, aller (lieu : rond, parking), examen."""
import json
from pathlib import Path

VEHICULES = {
    'trottinette': 'La trottinette : on se tient debout, et on pousse avec le pied. Elle a deux petites roues. Casque sur la tête !',
    'velo': 'Le vélo : deux grandes roues, et c’est toi le moteur ! Tu pédales, la chaîne fait tourner la roue arrière. Casque obligatoire avant douze ans.',
    'moto': 'La moto : deux grosses roues et un moteur. Pas de carrosserie pour protéger : casque et gants. On la conduit à partir de seize ans, avec un permis.',
    'voiture': 'La voiture : quatre roues, un moteur, une carrosserie. Tout le monde attache sa ceinture. On la conduit avec le permis.',
    'camion': 'Le camion : long et très lourd. Il freine et tourne plus lentement, et son conducteur ne voit pas tout. Ne reste jamais juste à côté !',
}
TUTO = [
    ('bienvenue', 'Bienvenue sur les routes du Grand Monde ! Ici, tu prépares ton permis de Riko.'),
    ('choisir', 'Choisis comment tu te déplaces : en trottinette, à vélo, à moto, en voiture ou en camion.'),
    ('conduire', 'Pousse le rond vers le haut pour avancer, vers la gauche ou la droite pour tourner. Relâche pour t’arrêter.'),
    ('panneaux', 'Quand tu passes devant un panneau, je te dis son nom. Il entre dans ton carnet des panneaux.'),
    ('missions', 'La flèche jaune montre ta mission. Suis-la !'),
    ('rond', 'Au rond-point, on laisse passer ceux qui tournent déjà, puis on tourne par la droite.'),
    ('parking', 'Pour te garer, entre dans la place qui brille, et arrête-toi complètement.'),
    ('stop', 'Au stop, on s’arrête vraiment, on regarde, puis on repart.'),
    ('permis', 'Réussis les missions de ta classe, année après année, puis passe l’examen : le permis de Riko sera à toi !'),
]
def p(n, texte, **plus): return ('panneaux', texte, dict(n=n, **plus))
rond = lambda t: ('rond', t, {})
garer = lambda t: ('garer', t, {})
stop = lambda t, code='ab4': ('arret', t, dict(code=code))
# Le mot écrit sous l'image, dans la page de la route (le titre entier est dit : clip mot-<mission>).
MOTS = {'cp1': 'Triangles', 'cp2': 'Ronds', 'cp3': 'Je traverse', 'ce1-1': 'Carrés', 'ce1-2': 'Rond-point', 'ce1-3': 'Vélo garé', 'ce2-1': 'Qui passe ?', 'ce2-2': 'Parkings', 'ce2-3': 'Deux tours',
        'cm1-1': 'Moto', 'cm1-2': 'Vitesse', 'cm1-3': 'Voiture', 'cm2-1': 'Voyage', 'cm2-2': 'Services', 'cm2-3': 'Livraison', '6e-1': 'Copilote', '6e-2': 'Carnet', '6e-3': 'Examen'}
CLASSES = [
    ('CP', [
        ('cp1', 'Les triangles', 'trottinette', [p(3, 'Trouve trois panneaux en triangle : ils disent attention !', familles=['danger'])]),
        ('cp2', 'Les ronds rouges et bleus', 'trottinette', [p(2, 'Trouve deux panneaux ronds au bord rouge : c’est interdit.', familles=['interdiction']), p(2, 'Maintenant, deux ronds bleus : c’est obligatoire.', familles=['obligation'])]),
        ('cp3', 'Je traverse', 'velo', [p(1, 'Trouve un panneau du passage piéton.', codes=['c20a', 'a13b']), stop('Trouve un stop et arrête-toi vraiment devant lui.')]),
    ]),
    ('CE1', [
        ('ce1-1', 'Les carrés bleus', 'velo', [p(4, 'Les carrés bleus renseignent. Trouves-en quatre.', familles=['indication', 'service'])]),
        ('ce1-2', 'Mon premier rond-point', 'velo', [rond('Va jusqu’au rond-point et fais-en le tour, par la droite.')]),
        ('ce1-3', 'Le vélo bien garé', 'velo', [p(1, 'Trouve un panneau qui parle des vélos.', codes=['a21', 'b22a', 'c113', 'b9b']), garer('Va au parking et gare ton vélo dans la place qui brille.')]),
    ]),
    ('CE2', [
        ('ce2-1', 'Qui passe en premier ?', 'velo', [p(3, 'Trouve trois panneaux de priorité.', familles=['priorite']), stop('Arrête-toi à un stop.')]),
        ('ce2-2', 'La tournée des parkings', 'trottinette', [p(5, 'Trouve cinq panneaux que tu n’as pas encore dans ton carnet.', neufs=True), garer('Gare-toi pour la pause.')]),
        ('ce2-3', 'Deux ronds-points', 'velo', [rond('Fais le tour d’un rond-point.'), rond('Encore un ! Cherche le rond-point suivant.')]),
    ]),
    ('CM1', [
        ('cm1-1', 'Sur la moto', 'moto', [p(5, 'À moto, trouve cinq panneaux de danger.', familles=['danger']), stop('Freine et arrête-toi à un stop.')]),
        ('cm1-2', 'Les vitesses', 'moto', [p(2, 'Trouve les panneaux de vitesse : la zone trente et la limite.', codes=['b30', 'b14', 'b51', 'b33']), rond('Prends un rond-point sans te presser.')]),
        ('cm1-3', 'La première voiture', 'voiture', [garer('Conduis la voiture jusqu’au parking et gare-la.')]),
    ]),
    ('CM2', [
        ('cm2-1', 'Le grand trajet', 'voiture', [rond('Passe par un rond-point.'), p(6, 'Trouve six panneaux nouveaux.', neufs=True), garer('Termine au parking.')]),
        ('cm2-2', 'Les services', 'voiture', [p(3, 'Trouve où faire le plein, manger et dormir.', codes=['ce15g', 'ce15i', 'ce16', 'ce17', 'ce12', 'ce7']), garer('Gare-toi pour la pause.')]),
        ('cm2-3', 'La livraison en camion', 'camion', [rond('En camion, prends le rond-point tout doucement.'), garer('Gare le camion pour livrer les colis.')]),
    ]),
    ('6e', [
        ('6e-1', 'Le copilote', 'voiture', [p(8, 'Trouve huit panneaux nouveaux.', neufs=True), stop('Arrête-toi à un stop.'), rond('Puis un rond-point.')]),
        ('6e-2', 'Le carnet presque plein', 'moto', [p(10, 'Trouve dix panneaux nouveaux.', neufs=True)]),
        ('6e-3', 'Le grand examen', 'voiture', [stop('Un dernier stop.'), rond('Un dernier rond-point.'), garer('Gare-toi parfaitement.'), ('examen', 'Passe l’examen du code, vingt questions !', {})]),
    ]),
]
DIT = {
    'bravo': 'Bravo, mission réussie !', 'etape': 'Très bien ! Étape suivante.', 'garer': 'Bien garé !', 'arret': 'Bel arrêt ! Tu peux repartir.', 'rond': 'Rond-point réussi !',
    'sens-rond': 'Oups ! Au rond-point, on tourne par la droite.', 'vite': 'Doucement ! Arrête-toi complètement.', 'classe-finie': 'Tu as fini toutes les missions de ton année. Bravo !',
    'permis': 'Félicitations ! Tu as réussi : voici ton permis de Riko et ta carte magique !', 'casque': 'Mets toujours ton casque !',
}
missions = [dict(id=i, classe=c, titre=t, mot=MOTS[i], vehicule=v, etapes=[dict(sorte=s, texte=x, **plus) for s, x, plus in e]) for c, l in CLASSES for i, t, v, e in l]
voix = {f'route-tuto-{k}': t for k, t in TUTO}
voix.update({f'route-vehicule-{k}': t for k, t in VEHICULES.items()})
voix.update({f'route-{k}': t for k, t in DIT.items()})
for m in missions:
    voix[f"route-{m['id']}"] = f"{m['titre']}. {m['etapes'][0]['texte']}"
    for n, e in enumerate(m['etapes'][1:], 2): voix[f"route-{m['id']}-{n}"] = e['texte']
# les mots seuls, coupés au début des enregistrements ci-dessus
voix.update({f'mot-{k}': t.split(' :')[0] for k, t in VEHICULES.items()})
voix.update({f"mot-{m['id']}": m['titre'] for m in missions})
R = Path(__file__).resolve().parents[2]
(R / 'assets/data/route.json').write_text(json.dumps(dict(tuto=[dict(id=k, t=t) for k, t in TUTO], missions=missions, voix=voix), ensure_ascii=False, indent=1) + '\n')
print(len(missions), 'missions ·', len(voix), 'phrases ·', sum(map(len, voix.values())), 'caractères')
