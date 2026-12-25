import 'aventure.dart';
import 'cartes.dart';
import 'contenu.dart';
import 'devoirs.dart';
import 'familles.dart';
import 'progres.dart';

/// Une affinité vient exclusivement des cartes réellement gagnées. Elle ne modifie
/// ni les cartes, ni leurs forces/effets, ni la réserve de crédits des devoirs.
int rangAffiniteCartes({required int elements, required int familles, required int magies}) =>
    magies > 0 || familles >= 10 ? 3 : familles >= 3 ? 2 : elements > 0 ? 1 : 0;

/// Pont vers l'aventure 3D. Les identifiants historiques des mondes sont conservés :
/// vent est l'Air, air est l'Éther et harmonie est le Jardin de l'Amour.
/// L'Amour reste un lien entre les familles (pas un sixième élément du duel).
/// Les cartes et leurs états sont ceux de [FamilleCartes] et [CarteMagique].
/// Aucune seconde sauvegarde : changer de profil ou effacer sa progression suffit.
Map<String, Object?> donneesCartesAventure(Contenu contenu, Progres progres) {
  final album = Album(contenu, progres);
  final familles = FamilleCartes.toutes(album);
  final jouees = {...progres.faites, ...progres.devoirs};
  final mondes = {for (final m in lieuxElements) for (final id in m.matieres) id: m.id};
  final magies = CarteMagique.toutes(album, familles);
  final groupes = {for (final m in lieuxElements) m.id: <FamilleCartes>[]};
  for (final f in familles) {
    final monde = mondes[f.matiere.id];
    if (monde != null) groupes[monde]!.add(f);
  }
  final affinites = <String, Map<String, int>>{};
  final galerie = <Map<String, String>>[];
  final magiesGagnees = [for (final m in magies) if (m.familles.every((f) => jouees.contains(f.num)) && m.gagnee) m];
  for (final e in groupes.entries) {
    // Une carte naturelle peut être gagnée via un devoir, même sans étoile.
    final gagnees = [for (final f in e.value) if (jouees.contains(f.num) && f.gagnees.isNotEmpty) f];
    final reunies = gagnees.where((f) => f.complete).length;
    final elements = gagnees.where((f) => f.gagnees.contains(Membre.element)).length;
    final ms = magiesGagnees.where((m) => mondes[m.id] == e.key).toList();
    affinites[e.key] = {
      'rang': rangAffiniteCartes(elements: elements, familles: reunies, magies: ms.length),
      'cartes': gagnees.fold<int>(0, (n, f) => n + f.gagnees.length),
      'elements': elements,
      'familles': reunies,
      'magies': ms.length,
      'total': e.value.length,
    };
    // Une courte vitrine par monde, les cartes les plus avancées en premier.
    // L'album Flutter conserve toutes les familles et les vues recto/verso.
    for (final m in ms.take(2)) {
      galerie.add({'id': 'magie-${m.id}', 'nom': m.nom, 'monde': e.key, 'forme': 'Magique', 'image': m.image});
    }
    gagnees.sort((a, b) {
      final d = b.gagnees.length.compareTo(a.gagnees.length);
      return d == 0 ? a.num.compareTo(b.num) : d;
    });
    for (final f in gagnees.take(6)) {
      final c = album.collection == Collection.vege && f.gagnees.contains(Membre.vege) ? f.vege : f.animal;
      if (f.complete) {
        galerie.add({'id': 'ultra-${f.num}', 'nom': f.eleve.nom, 'monde': e.key, 'forme': 'Famille réunie', 'image': f.eleve.image});
      } else if (f.gagnees.contains(Membre.animal) && c != null) {
        galerie.add({'id': c.cle, 'nom': c.nom, 'monde': e.key, 'forme': '${f.gagnees.length}/5 cartes', 'image': c.image});
      } else if (f.gagnees.contains(Membre.nature) && f.nature != null) {
        galerie.add({'id': 'devoir-${f.num}', 'nom': f.nature!.nom, 'monde': e.key, 'forme': 'Carte devoir', 'image': f.nature!.image});
      }
    }
  }
  return {
    'affinites': affinites,
    'totaux': {
      'cartes': affinites.values.fold<int>(0, (n, a) => n + a['cartes']!),
      'familles': affinites.values.fold<int>(0, (n, a) => n + a['familles']!),
      'magies': magiesGagnees.length,
      'devoirs': progres.cartesDevoirs.length,
      'supreme': magies.isNotEmpty && magiesGagnees.length == magies.length,
    },
    'galerie': galerie,
  };
}
