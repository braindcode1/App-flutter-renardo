/// Six étapes fictives (et une septième, pour l'anniversaire en 6e), liées à la classe choisie par le parent. Pas de date de
/// naissance, photo ou mesure réelle. Les proportions sont celles d'un dessin animé.
const taillesAvatar = [1.0, 1.05, 1.10, 1.16, 1.22, 1.28, 1.34];
const tetesAvatar = [1.0, .985, .965, .945, .925, .905, .885];

/// Le squelette garde ses noms, ses matrices de liaison et toutes ses animations.
/// Le crâne, les mains et les chaussures évoluent avec lui ; la tête garde son identité.
/// La taille hors du jeu est préservée par une racine commune à tous les meshes.
///
/// [etape] : la classe (0 à 5), plus une demi-étape après l'anniversaire.
void croissanceAvatar(Map<String, dynamic> g, num etape) {
  final num i = etape.clamp(0, 5.5);
  double entre(List<double> l) => _entre(l, i);
  if (i == 0) return;
  final noeuds = (g['nodes'] as List).cast<Map<String, dynamic>>();
  for (final n in noeuds) {
    final nom = n['name'];
    final double? s = switch (nom) {
      'mixamorig:Head' => entre(tetesAvatar),
      'mixamorig:LeftHand' || 'mixamorig:RightHand' => 1 + .004 * i,
      'mixamorig:LeftFoot' || 'mixamorig:RightFoot' => 1 + .003 * i,
      _ => null,
    };
    if (s != null) {
      final actuel = (n['scale'] as List?) ?? const [1.0, 1.0, 1.0];
      n['scale'] = [for (final v in actuel) (v as num) * s];
    }
  }
  final scenes = (g['scenes'] as List).cast<Map<String, dynamic>>();
  for (final scene in scenes) {
    final racines = (scene['nodes'] as List).toList();
    scene['nodes'] = [noeuds.length];
    noeuds.add({
      'name': 'CroissanceRiko',
      'scale': List<double>.filled(3, entre(taillesAvatar)),
      'children': racines,
      'extras': {'etape': i, 'tailleRelative': entre(taillesAvatar)},
    });
  }
}

double _entre(List<double> l, num i) => l[i.floor()] + (l[i.ceil()] - l[i.floor()]) * (i - i.floor());

/// La taille du personnage à une étape (une demi-étape de plus après l'anniversaire).
double tailleAvatar(num etape) => _entre(taillesAvatar, etape.clamp(0, 5.5));
