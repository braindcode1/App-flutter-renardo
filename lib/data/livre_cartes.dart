import 'aventure.dart';
import 'cartes.dart';
import 'familles.dart';

/// Les images du livre et des carnets (assets/carnets/) : un seul endroit pour les changer.
abstract final class ImagesLivre {
  static const _d = 'assets/carnets';
  static const cartes = '$_d/livre-couverture.webp', regles = '$_d/livre-regles.webp', decouper = '$_d/livre-decouper.webp', supreme = '$_d/livre-supreme.webp', dos = '$_d/livre-dos.webp';

  /// [version] : eleve, parent, jeux ou diplome.
  static String couverture(String version, String classe) => '$_d/$version-${classe.toLowerCase()}.webp';
  static String element(ElementCarte e) => '$_d/element-${e.name}.webp';
  static String matiere(String id) => '$_d/matiere-$id.webp';

  /// Dans un carnet : l'ouverture d'une matière, et le cadre de ses leçons.
  static String ouverture(String id) => '$_d/ouverture-$id.webp';
  static String lecon(String id) => '$_d/lecon-$id.webp';

  /// Les premières pages du livre imprimé d'une matière : un nombre pair, pour que les cartes commencent sur un recto.
  static List<String> avant(CarteMagique m) => [cartes, '$_d/livre-a-toi.webp', regles, decouper, '$_d/livre-professeurs.webp', '$_d/livre-eleves.webp', m.id == jardinAmour.matieres.first ? '$_d/element-amour.webp' : element(m.element), matiere(m.id)];
  static const apres = [supreme, dos];
}

/// Les cartes d'une famille montrées dans le livre, une colonne chacune.
enum PlaceLivre {
  animal('Animal'),
  vege('Végéfruité'),
  nature('Nature'),
  pays('Pays'),
  ultra('Ultra');

  const PlaceLivre(this.nom);
  final String nom;
}

enum SortePage { couverture, regles, sommaire, element, matiere, familles, fin }

/// Une page du livre. [familles] : celles de la page ; [debut] : la première règle de la page.
class PageLivre {
  const PageLivre(this.sorte, {this.element, this.magie, this.familles = const [], this.debut = 0});
  final SortePage sorte;
  final ElementCarte? element;
  final CarteMagique? magie;
  final List<FamilleCartes> familles;
  final int debut;

  /// Vrai si cette page montre l'endroit [p] : pour rouvrir le livre au même endroit quand l'écran tourne.
  bool contient(PageLivre p) => sorte == p.sorte && element == p.element && magie?.id == p.magie?.id && debut == p.debut && (p.familles.isEmpty || familles.any((f) => f.num == p.familles.first.num));
}

/// Le livre des cartes : tout se calcule avec les progrès de l'enfant. Il se colorie au fur et à mesure, et il est
/// complet et offert quand la fin du jeu a été vue.
class LivreCartes {
  LivreCartes(this.album) : familles = FamilleCartes.toutes(album);
  final Album album;
  final List<FamilleCartes> familles;
  static const reglesParPage = 5, nombreRegles = 14;
  late final List<CarteMagique> magies = CarteMagique.toutes(album, familles);
  late final bool complet = album.progres.finVue;

  late final _paysGagnes = {for (final f in familles) if (f.gagnees.contains(Membre.pays)) f.pays?.code};
  bool existe(FamilleCartes f, PlaceLivre p) => switch (p) { PlaceLivre.nature => f.nature != null, PlaceLivre.pays => f.pays != null, _ => true };
  bool gagnee(FamilleCartes f, PlaceLivre p) =>
      complet ||
      switch (p) {
        PlaceLivre.animal => f.gagnees.contains(Membre.animal),
        PlaceLivre.vege => f.gagnees.contains(Membre.vege),
        PlaceLivre.nature => f.gagnees.contains(Membre.nature),
        // un même pays sert à plusieurs leçons : c'est une seule carte, gagnée une fois pour toutes
        PlaceLivre.pays => _paysGagnes.contains(f.pays?.code),
        PlaceLivre.ultra => f.complete,
      };
  bool magieGagnee(CarteMagique m) => complet || m.gagnee;

  /// Les cartes gagnées et le total, pour ces familles. Un pays partagé par plusieurs leçons ne compte qu'une fois : ce
  /// sont les cartes que l'on tient dans la main.
  (int, int) compte(Iterable<FamilleCartes> liste) {
    var n = 0, t = 0;
    final pays = <String>{};
    for (final f in liste) {
      for (final p in PlaceLivre.values) {
        if (!existe(f, p) || p == PlaceLivre.pays && !pays.add(f.pays!.code)) continue;
        t++;
        if (gagnee(f, p)) n++;
      }
    }
    return (n, t);
  }

  /// La carte d'un élément : gagnée avec le premier jeu de cours de cet élément.
  bool elementGagne(ElementCarte e) => complet || familles.any((f) => f.element == e && f.gagnees.contains(Membre.element));

  /// Tout le livre : les familles, les cartes magiques et la carte suprême.
  late final (int, int) total = () {
    final (n, t) = compte(familles);
    final elements = ElementCarte.values.where(elementGagne).length;
    return (n + magies.where(magieGagnee).length + (complet ? 1 : 0) + elements, t + magies.length + 1 + ElementCarte.values.length);
  }();

  /// De 0 (tout gris) à 1 (tout en couleur).
  double get couleurs => complet ? 1 : total.$1 / total.$2;

  List<CarteMagique> matieres(ElementCarte e) => [for (final m in magies) if (m.element == e) m];
  static List<PageLivre> get regles => [for (var i = 0; i < nombreRegles; i += reglesParPage) PageLivre(SortePage.regles, debut: i)];
  static List<PageLivre> _matiere(CarteMagique m, int parPage) => [
        PageLivre(SortePage.matiere, element: m.element, magie: m),
        for (var i = 0; i < m.familles.length; i += parPage) PageLivre(SortePage.familles, element: m.element, magie: m, familles: m.familles.skip(i).take(parPage).toList()),
      ];

  /// Les pages, dans l'ordre : chaque élément, puis ses matières et leurs familles ([parPage] par page).
  List<PageLivre> pages({required int parPage}) => [
        const PageLivre(SortePage.couverture),
        ...regles,
        const PageLivre(SortePage.sommaire),
        for (final e in ElementCarte.values) ...[
          PageLivre(SortePage.element, element: e),
          for (final m in matieres(e)) ..._matiere(m, parPage),
        ],
        const PageLivre(SortePage.fin),
      ];
}
