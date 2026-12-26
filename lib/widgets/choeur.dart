import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;

import '../data/cartes.dart';
import '../data/eleves.dart';
import '../data/fetes.dart';
import '../data/personnages.dart';
import '../data/profils.dart';
import 'scene_web.dart';
import 'voix.dart';

/// Qui chante une phrase : Riko, les copains, un prof, ou tout le monde.
enum Chanteur {
  riko('Riko', Color(0xFF2E8B57)),
  copains('Les copains', Color(0xFF2F78C4)),
  prof('Un prof', Color(0xFF8E4FB0)),
  tous('Tous ensemble !', Color(0xFFD9480F)),
  personne('', Color(0xFFD9480F));

  const Chanteur(this.nom, this.couleur);
  final String nom;
  final Color couleur;
  static Chanteur de(String c) => const {'r': riko, 'c': copains, 'p': prof, 'x': personne}[c] ?? tous;
}

typedef Phrase = ({double debut, Chanteur qui, String texte});

/// Une chanson des fêtes (assets/musique/`nom`.json, écrit par tool/chanson/bouche.py) : ses phrases minutées, ses
/// battements et les mouvements de la bouche.
class Chanson {
  Chanson(this.nom, this.titre, this.brut, {required this.coffre, required this.ouverture})
      : fin = (brut['fin'] as num).toDouble(),
        battements = [for (final b in brut['battements'] as List) (b as num).toDouble()],
        phrases = [for (final l in (brut['lignes'] as List).cast<List<dynamic>>()) (debut: (l[0] as num).toDouble(), qui: Chanteur.de(l[1] as String), texte: l[2] as String)];
  final Map<String, dynamic> brut;
  final double fin;
  final List<double> battements;

  /// Le coffre arrive, puis s'ouvre.
  final double coffre, ouverture;
  final String nom, titre;
  String get audio => 'musique/$nom.ogg';
  final List<Phrase> phrases;

  /// Les profs qui chantent, dans l'ordre de leurs phrases (jeux-src/scene-choeur.js).
  static const profs = ['ours', 'loup', 'petitpois', 'orange'];

  static final _toutes = <String, Chanson>{};
  static Future<Map<String, dynamic>> _lire(String nom) async => jsonDecode(await rootBundle.loadString('assets/musique/$nom.json')) as Map<String, dynamic>;

  /// « Un pas de plus », au passage de classe : « Qui a grandi ? », puis « ouvre ton cadeau ! ».
  static Future<Chanson> charger() async => _toutes['classe'] ??= Chanson('un-pas-de-plus', 'Un pas de plus', await _lire('un-pas-de-plus'), coffre: 89.6, ouverture: 98.6);

  /// La chanson de Noël : « C'est la carte de Riko ! », puis « Ouvre-la ! ».
  static Future<Chanson> noel() async => _toutes['noel'] ??= Chanson('noel-de-riko', 'Ho ho ho, c\'est les vacances !', await _lire('noel-de-riko'), coffre: 91.9, ouverture: 98.2);

  /// La chanson d'une fête ou d'une saison ; chacune finit par « Ouvre ta carte ! », où le coffre s'ouvre.
  /// « Le permis de Riko » : au refrain qui suit le compte à rebours, le feu passe au vert dans le film du permis.
  static Future<Chanson> permis() async => _toutes['permis'] ??= Chanson('permis-de-riko', 'Le permis de Riko', await _lire('permis-de-riko'), coffre: 0, ouverture: 89.5);

  static bool existe(Fete f) => _desFetes.containsKey(f);
  static Future<Chanson> de(Fete f) async {
    final (nom, titre, coffre, ouverture) = _desFetes[f]!;
    return _toutes[nom] ??= Chanson(nom, titre, await _lire(nom), coffre: coffre, ouverture: ouverture);
  }

  /// Le nom du fichier de la chanson d'une fête : c'est aussi celui de son clip.
  static String? nomDe(Fete? f) => switch (f) { Fete.noel => 'noel-de-riko', Fete.annee => 'un-pas-de-plus', _ => _desFetes[f]?.$1 };

  static const _desFetes = {
    Fete.anniversaire: ('joyeux-anniversaire', 'Joyeux anniversaire !', 71.1, 80.1),
    Fete.nouvelAn: ('bonne-annee', 'Bonne année !', 62.1, 67.3),
    Fete.hiver: ('vive-l-hiver', 'Vive l\'hiver !', 68.3, 74.6),
    Fete.printemps: ('vive-le-printemps', 'Vive le printemps !', 59.8, 63.3),
    Fete.ete: ('plouf-c-est-l-ete', 'Plouf, c\'est l\'été !', 71.9, 74.4),
    Fete.automne: ('marche-dans-les-feuilles', 'Marche dans les feuilles', 58.5, 61.4),
    Fete.rentree: ('c-est-la-rentree', 'C\'est la rentrée !', 74.0, 78.7),
  };

  /// L'heure [t] en battements, comme jeux-src/choeur-danses.js : la danse suit la chanson, même quand elle accélère.
  double battement(double t) {
    final l = battements;
    if (t <= l.first) return (t - l[0]) / (l[1] - l[0]);
    if (t >= l.last) return l.length - 1 + (t - l.last) / (l.last - l[l.length - 2]);
    final i = l.lastIndexWhere((b) => b <= t);
    return i + (t - l[i]) / (l[i + 1] - l[i]);
  }

  /// La phrase chantée à l'instant [t] ; -1 : pas encore.
  int rang(double t) => phrases.lastIndexWhere((p) => p.debut <= t);
  double finDe(int i) => i + 1 < phrases.length ? phrases[i + 1].debut : fin;

  /// Le prof d'une phrase de prof.
  Personnage profDe(int i) => Equipe.de(profs[phrases.take(i).where((p) => p.qui == Chanteur.prof).length % profs.length]);
}

/// Les trois copains sur la scène : l'avatar de l'enfant d'abord, s'il en a un dans la classe, puis ses amis.
List<Eleve> copainsDeScene() {
  final moi = Equipe.de(Equipe.guide.value);
  final l = <Eleve>[if (moi is Eleve) moi, for (final id in const ['lina', 'noe', 'awa']) if (id != moi.id) eleves.firstWhere((e) => e.id == id)];
  return l.take(3).toList();
}

class ControleurChoeur extends ControleurScene {
  ControleurChoeur() : super('choeur');

  /// La chanson en est à [depuis] secondes.
  void chanter(Chanson c, double depuis) => envoyer('chanter', [DateTime.now().millisecondsSinceEpoch - (depuis * 1000).round(), c.brut]);
  void taire() => envoyer('taire', []);
  void coffre(String etat) => envoyer('coffre', [etat]);
}

/// Lit la chanson, et sait où elle en est. Sans son (tests, appareil muet), le temps avance quand même : la scène suit
/// l'horloge.
class LecteurChanson {
  AudioPlayer? _lecteur;

  Future<double> jouer(Chanson c, {double depuis = 0}) async {
    if (!Voix.disponible) return 0;
    try {
      await Voix.melanger();
      final l = _lecteur ??= AudioPlayer(playerId: 'chanson');
      await l.setReleaseMode(ReleaseMode.stop);
      await l.play(AssetSource(c.audio), volume: .9, position: depuis > 0 ? Duration(milliseconds: (depuis * 1000).round()) : null);
      return await position() ?? 0;
    } catch (_) {
      return 0; // pas de son sur cet appareil : la fête continue
    }
  }

  Future<double?> position() async {
    try {
      final p = await _lecteur?.getCurrentPosition();
      return p == null ? null : p.inMilliseconds / 1000;
    } catch (_) {
      return null;
    }
  }

  Future<void> pause() async => _lecteur?.pause().catchError((Object _) {});
  Future<void> reprendre() async => _lecteur?.resume().catchError((Object _) {});
  Future<void> arreter() async => _lecteur?.stop().catchError((Object _) {});
  void fermer() {
    final l = _lecteur;
    _lecteur = null;
    if (l != null) unawaited(l.dispose().catchError((Object _) {}));
  }
}

/// La scène 3D de la chanson ; tant qu'elle charge, ou si le téléphone ne peut pas, la troupe dessinée danse à sa place.
class SceneChoeur extends StatelessWidget {
  const SceneChoeur({super.key, required this.controleur, required this.niveau, required this.metal, required this.couleur, required this.temps, required this.chanson, this.noel = false, this.fete});
  final ControleurChoeur controleur;
  final NiveauScolaire niveau;
  final Metal metal;
  final Color couleur;

  /// L'heure de la chanson, pour la troupe dessinée ; null : elle attend.
  final double? temps;
  final Chanson? chanson;

  /// Riko en Père Noël, les profs en lutins, sous la neige.
  final bool noel;

  /// Le décor et les chapeaux d'une autre fête.
  final Fete? fete;

  @override
  Widget build(BuildContext context) => SceneWeb(
        controleur: controleur,
        adresse: (s) => s.adresseChoeur(copains: [for (final e in copainsDeScene()) e.id], danse: niveau.index, metal: metal.index, couleur: (couleur.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0'), noel: noel, fete: fete?.name),
        repli: TroupeDessinee(noel: noel, fete: fete, niveau: niveau, temps: temps, chanson: chanson),
      );
}

/// Toute la troupe en dessins : elle fait la danse de la classe, et celui qui chante avance en grandissant.
class TroupeDessinee extends StatelessWidget {
  const TroupeDessinee({super.key, required this.niveau, required this.temps, required this.chanson, this.noel = false, this.fete});
  final bool noel;
  final Fete? fete;
  final NiveauScolaire niveau;
  final double? temps;
  final Chanson? chanson;

  /// Le pas du danseur [k] : (décalage de côté, saut, bascule, retourné), comme jeux-src/choeur-danses.js.
  static (double, double, double, double) pas(int danse, int k, double b) => switch (danse) {
        0 => (0, sin(b * pi).abs() * .12, 0, 1),
        1 => (0, max(0.0, sin((b - k * .5) * pi / 2)) * .16, 0, 1),
        2 => (sin(b * pi / 2) * .12, sin(b * pi).abs() * .03, sin(b * pi / 2) * .09, 1),
        3 => (0, sin(b * pi).abs() * .06, 0, b % 8 > 6 ? cos((b % 8 - 6) * pi) : 1),
        4 => (sin(b * pi / 4 + k * 2.1) * .16, sin((b - k * .5) * pi).abs() * .07, sin(b * pi) * .04, 1),
        _ => ((k.isOdd ? 1 : -1) * cos(b * pi / 2) * .16, sin(b * pi).abs() * .05, 0, 1),
      };

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final s = c.biggest, t = temps ?? 0, ch = chanson, b = ch == null ? 0.0 : ch.battement(t), i = ch == null || temps == null ? -1 : ch.rang(t);
        final qui = i < 0 ? null : ch!.phrases[i].qui, prof = qui == Chanteur.prof ? ch!.profDe(i).id : null;
        final derriere = [if (!noel) for (final id in const ['souris', 'ours', 'loup', 'petitpois', 'orange', 'faon']) Equipe.de(id)], devant = <Personnage>[copainsDeScene()[0], Equipe.de('riko'), ...copainsDeScene().skip(1)];
        final h = min(s.height * .3, s.width * .56), sol = s.height * .7;
        Widget un(Personnage p, int k, double x, double y, double haut) {
          final chante = qui == Chanteur.tous || (qui == Chanteur.riko && p.id == 'riko') || (qui == Chanteur.copains && p is Eleve) || p.id == prof;
          final (dx, dy, a, miroir) = temps == null ? (0.0, 0.0, 0.0, 1.0) : pas(niveau.index, k, b);
          final taille = haut * (chante ? 1.12 + .03 * sin(t * 14).abs() : 1);
          return Positioned(
            left: x + dx * haut - taille * .36,
            top: y - taille - dy * haut * (chante ? 1.3 : .6),
            width: taille * .72,
            height: taille,
            child: Transform(
              alignment: Alignment.bottomCenter,
              transform: Matrix4.rotationZ(a)..scaleByDouble(miroir, 1, 1, 1),
              child: Image.asset(p.id != 'riko' ? p.image : noel ? 'assets/fetes/riko-pere-noel.webp' : fete?.riko ?? p.image, fit: BoxFit.contain, alignment: Alignment.bottomCenter, excludeFromSemantics: true),
            ),
          );
        }

        return Stack(clipBehavior: Clip.none, children: [
          if (noel) Positioned(left: 0, right: 0, top: sol - h * 1.62 - sin(b * pi).abs() * h * .08, height: h * 1.1, child: Transform.scale(scale: qui == Chanteur.prof ? 1.1 : 1, child: Image.asset('assets/fetes/lutins.webp', fit: BoxFit.contain, excludeFromSemantics: true))),
          for (final (k, p) in derriere.indexed) un(p, k + 4, s.width * (k + .5) / derriere.length, sol - h * .5, h * .78),
          for (final (k, p) in devant.indexed) un(p, k, s.width * (k + .5) / devant.length, sol, h * (p.id == 'riko' ? 1.08 : .95)),
          if (qui != null)
            for (var n = 0; n < 7; n++)
              Positioned(
                left: s.width * (.08 + n * .14) + 14 * sin(t * 2 + n),
                top: sol - h * 1.3 - ((t * 46 + n * 53) % (h * .9)),
                child: Opacity(opacity: 1 - ((t * 46 + n * 53) % (h * .9)) / (h * .9), child: Icon(n.isEven ? Icons.music_note_rounded : Icons.audiotrack_rounded, size: 26 + n % 3 * 5, color: n.isEven ? Colors.white : const Color(0xFFFFE28A))),
              ),
        ]);
      });
}

/// Les paroles, qui se colorent au rythme du chant, et le nom de celui qui chante.
class ParolesChantees extends StatelessWidget {
  const ParolesChantees({super.key, required this.chanson, required this.temps});
  final Chanson chanson;
  final double temps;

  @override
  Widget build(BuildContext context) {
    final i = chanson.rang(temps), p = i < 0 ? null : chanson.phrases[i], suite = i + 1 < chanson.phrases.length ? chanson.phrases[i + 1] : null;
    final couleur = p?.qui.couleur ?? Chanteur.tous.couleur;
    final duree = p == null ? 1.0 : min(chanson.finDe(i) - p.debut, .5 + p.texte.length * .095), n = p == null ? 0 : ((temps - p.debut) / duree * p.texte.length).clamp(0, p.texte.length).round();
    const style = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 25, height: 1.12, color: Color(0xFF9AA3B2));
    return Container(
      constraints: const BoxConstraints(maxWidth: 620, minHeight: 132),
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
      decoration: BoxDecoration(color: Colors.white.withValues(alpha: .95), borderRadius: BorderRadius.circular(26), border: Border.all(color: couleur, width: 4)),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
          decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(20)),
          child: Text(p == null || p.qui == Chanteur.personne ? chanson.titre : p.qui == Chanteur.prof ? chanson.profDe(i).nom : p.qui.nom, style: style.copyWith(fontSize: 16, color: Colors.white)),
        ),
        const SizedBox(height: 6),
        if (p == null || p.texte.isEmpty)
          Row(mainAxisSize: MainAxisSize.min, children: [for (var n = 0; n < 3; n++) Transform.translate(offset: Offset(0, 4 * sin(temps * 6 + n)), child: Icon(Icons.music_note_rounded, size: 32, color: couleur))])
        else
          Text.rich(TextSpan(children: [TextSpan(text: p.texte.substring(0, n), style: TextStyle(color: couleur)), TextSpan(text: p.texte.substring(n))]), textAlign: TextAlign.center, style: style),
        if (suite != null && suite.texte.isNotEmpty) ...[const SizedBox(height: 4), Text(suite.texte, maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, color: Color(0xFF5B6779)))],
      ]),
    );
  }
}
