import 'dart:convert';
import 'dart:typed_data';
import 'dart:ui';

/// Un accessoire dessiné par tool/avatar/accessoires.py. [cours] : les leçons à réussir pour le gagner ; 0 : offert.
typedef Accessoire = ({String id, String nom, int cours});

/// Les endroits où l'on porte un accessoire (un seul par endroit), dans l'ordre des onglets du vestiaire.
const placards = <String, ({String nom, List<Accessoire> choix})>{
  'tete': (nom: 'Tête', choix: [
    (id: 'casquette', nom: 'Casquette', cours: 0),
    (id: 'bonnet', nom: 'Bonnet', cours: 0),
    (id: 'paille', nom: 'Chapeau de paille', cours: 4),
    (id: 'casque', nom: 'Casque audio', cours: 8),
    (id: 'couronne', nom: 'Couronne', cours: 20),
    (id: 'toque', nom: 'Toque de chef', cours: 0),
    (id: 'beret', nom: 'Béret d’artiste', cours: 3),
    (id: 'explorateur', nom: 'Chapeau d’explorateur', cours: 8),
  ]),
  'yeux': (nom: 'Lunettes', choix: [
    (id: 'rondes', nom: 'Rondes', cours: 0),
    (id: 'carrees', nom: 'De soleil', cours: 0),
    (id: 'coeurs', nom: 'Cœurs', cours: 6),
    (id: 'etoiles', nom: 'Étoiles', cours: 12),
    (id: 'hexagonales', nom: 'Hexagonales', cours: 0),
    (id: 'science', nom: 'Lunettes de laboratoire', cours: 6),
  ]),
  'mains': (nom: 'Gants', choix: [
    (id: 'gants', nom: 'Gants', cours: 0),
    (id: 'mitaines', nom: 'Mitaines', cours: 5),
  ]),
  'jambes': (nom: 'Jean', choix: [
    (id: 'jean', nom: 'Jean de couleur', cours: 0),
  ]),
  'pieds': (nom: 'Chaussures', choix: [
    (id: 'baskets', nom: 'Baskets', cours: 0),
    (id: 'bottes', nom: 'Bottes', cours: 2),
    (id: 'apres-ski', nom: 'Après-ski', cours: 7),
  ]),
  'dos': (nom: 'Cou et dos', choix: [
    (id: 'echarpe', nom: 'Écharpe', cours: 0),
    (id: 'sac', nom: 'Sac à dos', cours: 3),
    (id: 'cape', nom: 'Cape', cours: 18),
    (id: 'noeud', nom: 'Nœud papillon', cours: 0),
    (id: 'medaille', nom: 'Médaille de réussite', cours: 15),
    (id: 'randonnee', nom: 'Sac de randonnée', cours: 10),
  ]),
};

/// La petite image d'un accessoire dans le vestiaire (tool/avatar/vignettes.cjs).
String vignette(String endroit, String id) => 'assets/eleves/accessoires/${endroit}_$id.webp';

/// Les couleurs des accessoires.
const encres = <({String nom, Color couleur})>[
  (nom: 'rouge', couleur: Color(0xFFC0392B)),
  (nom: 'orange', couleur: Color(0xFFF08A3C)),
  (nom: 'jaune', couleur: Color(0xFFE9B01E)),
  (nom: 'vert', couleur: Color(0xFF2E8B57)),
  (nom: 'turquoise', couleur: Color(0xFF36A8A0)),
  (nom: 'bleu', couleur: Color(0xFF2F78C4)),
  (nom: 'violet', couleur: Color(0xFF8E4FB0)),
  (nom: 'rose', couleur: Color(0xFFE86A92)),
  (nom: 'noir', couleur: Color(0xFF2B2B33)),
  (nom: 'blanc', couleur: Color(0xFFF2EFE8)),
];

/// Ce qui est porté à un endroit : la forme et le rang de sa couleur dans [encres].
typedef Porte = ({String id, int encre});

/// Les chapeaux qui cachent les cheveux du dessus.
const chapeaux = {'casquette', 'bonnet', 'paille', 'toque', 'beret', 'explorateur'};

/// Relit `tete:casquette:0,mains:gants:5` ; ce qui n'existe pas est oublié.
Map<String, Porte> lireAccessoires(String code) {
  final r = <String, Porte>{};
  for (final m in code.split(',')) {
    final c = m.split(':');
    if (c.length != 3) continue;
    final encre = int.tryParse(c[2]) ?? -1;
    if (encre < 0 || encre >= encres.length || !(placards[c[0]]?.choix.any((a) => a.id == c[1]) ?? false)) continue;
    r[c[0]] = (id: c[1], encre: encre);
  }
  return r;
}

String codeAccessoires(Map<String, Porte> portes) => [for (final z in placards.keys) if (portes[z] case final p?) '$z:${p.id}:${p.encre}'].join(',');

/// Ajoute à l'en-tête [g] d'un élève les accessoires [portes] ([fichier] : assets/3d/eleves/accessoires.bin), ou tous ([tous] : la
/// scène montre et cache). Renvoie la suite à écrire après la fin du fichier 3D.
Uint8List poserAccessoires(Map<String, dynamic> g, Uint8List fichier, Map<String, Porte> portes, List<double> Function(Color) lineaire, {bool tous = false}) {
  final n = ByteData.sublistView(fichier).getUint32(0, Endian.little), a = jsonDecode(utf8.decode(Uint8List.sublistView(fichier, 4, 4 + n))) as Map<String, dynamic>;
  final donnees = Uint8List.sublistView(fichier, 4 + n), fin = BytesBuilder(copy: false), tampon = (g['buffers'] as List).first as Map<String, dynamic>, debut = tampon['byteLength'] as int;
  List<Map<String, dynamic>> de(Map<String, dynamic> j, String k) => ((j[k] ??= <dynamic>[]) as List).cast<Map<String, dynamic>>();
  int ajouter(String k, Map<String, dynamic> v) => ((g[k] as List)..add(v)).length - 1;
  final vus = <String, int>{};
  int une(String k, int i, Map<String, dynamic> Function(Map<String, dynamic>) copie) => vus['$k$i'] ??= ajouter(k, copie({...de(a, k)[i]}));
  int vue(int i) => une('bufferViews', i, (v) {
        final o = v['byteOffset'] as int? ?? 0, l = v['byteLength'] as int;
        fin.add(Uint8List(-fin.length % 4));
        v['byteOffset'] = debut + fin.length;
        fin.add(Uint8List.sublistView(donnees, o, o + l));
        return v;
      });
  int acces(int i) => une('accessors', i, (x) => x..['bufferView'] = vue(x['bufferView'] as int));
  int texture(int i) => une('textures', i, (t) {
        final s = ((t['extensions'] as Map)['EXT_texture_webp'] as Map)['source'] as int;
        final im = une('images', s, (x) => x..['bufferView'] = vue(x['bufferView'] as int));
        return t..['extensions'] = {'EXT_texture_webp': {'source': im}};
      });
  final couleurs = {for (final e in portes.entries) e.key: [...lineaire(encres[e.value.encre].couleur), 1.0]};
  int matiere(int i) => une('materials', i, (m) {
        final p = {...m['pbrMetallicRoughness'] as Map}, zone = (m['name'] as String).substring(4).replaceFirst('Peint_', '').split('_').first;
        if (couleurs[zone] case final c?) p['baseColorFactor'] = c;
        if (p['baseColorTexture'] case final Map t) p['baseColorTexture'] = {...t, 'index': texture(t['index'] as int)};
        if (m['normalTexture'] case final Map t) m['normalTexture'] = {...t, 'index': texture(t['index'] as int)};
        return m..['pbrMetallicRoughness'] = p;
      });
  for (final m in de(a, 'meshes')) {
    final c = (m['name'] as String).split('_'); // acc_<endroit>_<forme>
    if (!tous && portes[c[1]]?.id != c[2]) continue;
    final maille = ajouter('meshes', {
      'name': m['name'],
      'primitives': [
        for (final p in (m['primitives'] as List).cast<Map<String, dynamic>>())
          {
            ...p,
            'attributes': {for (final x in (p['attributes'] as Map).entries) x.key: acces(x.value as int)},
            'indices': acces(p['indices'] as int),
            'material': matiere(p['material'] as int),
          },
      ],
    });
    final noeud = ajouter('nodes', {'name': m['name'], 'mesh': maille, 'skin': 0});
    ((de(g, 'scenes').first['nodes']) as List).add(noeud);
  }
  fin.add(Uint8List(-fin.length % 4));
  tampon['byteLength'] = debut + fin.length;
  return fin.takeBytes();
}
