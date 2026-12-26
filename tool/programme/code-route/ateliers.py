"""Les quinze ateliers pratiques du code de la route, ajoutés une fois à lib/data/ateliers_complements.dart.
Une ligne : leçon | geste | phrase avec [le mot caché] / phrase / phrase | prolongement à faire en vrai."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parents[3]
L = """751|relier|Un triangle au bord rouge dit : attention, [danger] !/Un rond rouge dit : c'est [interdit]./Un rond bleu dit : c'est [obligatoire].|Dessine un triangle, un rond rouge, un rond bleu et un carré bleu, puis accroche-les chez toi au bon endroit.
752|assembler|Les panneaux de danger sont des [triangles] avec un bord rouge./Ils sont posés [avant] le danger./Le conducteur a le temps de [ralentir] et de bien regarder.|Pose un triangle en papier avant une marche ou un tapis : tes proches ralentissent-ils ?
753|relier|Tout rouge avec une barre blanche : c'est le [sens interdit]./Un nombre, comme 30 ou 50, donne la [vitesse maximale]./Avec deux barres en croix, on ne [s'arrête] même pas une minute.|Sur le chemin de l'école, compte les ronds rouges avec un adulte.
754|assembler|Un panneau rond et bleu dit ce qu'il faut faire : c'est une [obligation]./Une flèche blanche montre la [direction] à prendre./Un rond au bord rouge avec un vélo dit : les vélos [ne passent pas].|Fabrique trois flèches bleues et guide quelqu'un de la cuisine à ta chambre.
755|relier|Un P blanc sur du bleu montre un [parking]./Un T avec un trait rouge prévient d'une [impasse]./Le nom d'une ville barré veut dire qu'on en [sort].|Trouve le panneau d'entrée de ta ville avec un adulte.
756|assembler|Le stop est rouge avec [huit côtés]./Au stop, on s'arrête [toujours], même s'il n'y a personne./Au cédez le passage, on ralentit et on [laisse passer] les autres.|Joue au feu dans une grande pièce : quelqu'un dit rouge, orange ou vert, et tu marches ou tu t'arrêtes.
757|relier|On laisse passer celui qui arrive de la [droite]./Un [losange jaune] dit : cette route est prioritaire./Les [secours] passent avant tout le monde avec leur sirène.|Avec deux petites voitures et un croisement dessiné, montre qui passe en premier.
758|assembler|Il laisse passer ceux qui sont déjà dans [l'anneau]./Pour sortir, il met son [clignotant] à droite./S'il a raté sa sortie, il refait un [tour].|Pose un coussin au milieu d'une pièce : c'est ton rond-point. Tourne, tends le bras, puis sors.
759|relier|Il faut environ une seconde pour [réagir]./Sur une route [mouillée], s'arrêter est encore plus long./On roule à [30] près des écoles.|Dans un parc, mesure treize grands pas : c'est à peu près la place qu'il faut pour s'arrêter à 30.
760|assembler|La ceinture passe sur [l'épaule] et sur le haut des cuisses./Tu parles [doucement], car le conducteur doit bien regarder la route./Tu descends du côté du [trottoir].|Avant de partir, joue au pilote : siège, ceinture, clic ! Annonce « Prêt au départ ».
761|relier|On reste sur la voie de [droite], et on va à gauche seulement pour doubler./En cas de panne, on attend derrière la [barrière]./Toutes les deux heures, une [pause] !|Prépare la liste de la pause : boire, marcher, s'étirer, passer aux toilettes.
762|assembler|Les mains tiennent le [volant]./Avant de changer de direction, il met son [clignotant]./Un endroit reste caché : [l'angle mort].|Assis sur une chaise, tiens un volant en carton et raconte ce que tu regardes : devant, au milieu, à gauche, à droite.
763|relier|Un losange ? C'est une [Renault]./Deux chevrons, comme deux toits ? Une [Citroën]./Un lion ? Une [Peugeot].|Dessine le logo de ta propre marque de voitures, puis donne un nom à ton premier modèle.
764|assembler|Le [passager] joue, le conducteur conduit./On parle doucement et on ne demande jamais au conducteur de [regarder]./Si tu as mal au cœur, regarde [loin devant].|Au prochain trajet, ouvre « En voiture ! » dans l'auto-école et trouve trois panneaux.
765|relier|À l'école primaire, l'APER montre que tu es un [piéton] prudent./Au collège, tu passes [l'ASSR]./Au code, il faut au moins [35] bonnes réponses sur 40.|Demande à un adulte de te raconter son examen du permis."""
f = R / 'lib/data/ateliers_complements.dart'; t = f.read_text()
titres = {a['num']: a['titre'] for a in json.loads((R / 'assets/data/ia-enfants.json').read_text())['activites']}
q = lambda s: json.dumps(s, ensure_ascii=False)
out = []
for l in L.split('\n'):
    n, geste, ph, suite = l.split('|'); n = int(n)
    if f'DefiPratique({n},' in t: continue
    ph = ph.split('/'); mots = [re.search(r'\[(.+?)\]', p).group(1) for p in ph]
    ordre = [[2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2], [0, 2, 1]][n % 5]
    choix = [mots[i] for i in ordre]; sol = [choix.index(m) for m in mots]
    tete, cons = ('Les indices', 'Relie chaque indice du cours au terme qui complète précisément la phrase.') if geste == 'relier' else ('Les mots manquants', 'Place les mots dans les phrases du professeur.')
    out.append(f'  DefiPratique({n}, GestePratique.{geste}, {q(tete + " : " + titres[n])}, {q(cons)}, {q(choix)}, {sol}, "Lis les mots autour du blanc, puis élimine les choix qui ne conviennent pas.", {q(chr(10).join(re.sub(r"[][]", "", p) for p in ph))}, cibles: {q([re.sub(r"\[.+?\]", "___", p) for p in ph])}, prolongement: {q(suite)}, origine: OrigineAtelier.notions),\n')
i = t.rindex('];'); f.write_text(t[:i] + ''.join(out) + t[i:]); print(len(out), 'ateliers')
