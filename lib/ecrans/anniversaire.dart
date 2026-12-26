import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/anniversaire.dart';
import '../data/avatar.dart';
import '../data/croissance_avatar.dart';
import '../data/eleves.dart';
import '../data/fetes.dart';
import '../data/profils.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../data/saisons.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_fete.dart';
import '../widgets/scene_chanson.dart';
import '../widgets/communs.dart';
import '../widgets/choeur.dart';
import '../widgets/decor_fete.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';

const _moisDeLAnnee = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
String dateAnniversaire(({int mois, int jour}) n) => '${n.jour == 1 ? '1er' : n.jour} ${_moisDeLAnnee[n.mois - 1]}';

/// « Quel jour est ton anniversaire ? » : le mois, puis le jour. Jamais l'année. Rend false si rien n'a été choisi.
Future<bool> demanderAnniversaire(BuildContext context, Progres p, {String? profil}) async {
  final id = profil ?? p.profilActif;
  if (Voix.disponible && p.lectureAuto) unawaited(Voix.instance.direClip('anniversaire-date'));
  final n = await showModalBottomSheet<({int mois, int jour})>(context: context, isScrollControlled: true, useSafeArea: true, backgroundColor: Fete.anniversaire.clair, builder: (_) => _ChoixDate(p.naissanceDe(id)));
  if (n != null) await p.changerNaissance(id, n);
  return n != null;
}

class _ChoixDate extends StatefulWidget {
  const _ChoixDate(this.avant);
  final ({int mois, int jour})? avant;
  @override
  State<_ChoixDate> createState() => _ChoixDateState();
}

class _ChoixDateState extends State<_ChoixDate> {
  late int? mois = widget.avant?.mois, jour = widget.avant?.jour;

  Widget _case(String cle, String texte, bool choisi, double largeur, VoidCallback onTap) => SizedBox(
        width: largeur,
        height: 48,
        child: FilledButton(
          key: Key(cle),
          onPressed: onTap,
          style: FilledButton.styleFrom(padding: EdgeInsets.zero, elevation: 0, backgroundColor: choisi ? Fete.anniversaire.couleur : Colors.white, foregroundColor: choisi ? Colors.white : Couleurs.encre, side: BorderSide(color: Fete.anniversaire.couleur, width: 2), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
          child: FittedBox(child: Text(texte, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18))),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, m = mois;
    return Center(
      heightFactor: 1,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 560),
        child: SingleChildScrollView(
          key: const Key('choix-anniversaire'),
          padding: const EdgeInsets.fromLTRB(18, 18, 18, 20),
          child: LayoutBuilder(builder: (context, c) {
            final l3 = (c.maxWidth - 16) / 3, l7 = (c.maxWidth - 36) / 7;
            return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(children: [
                Icon(Icons.cake_rounded, color: Fete.anniversaire.couleur, size: 40),
                const SizedBox(width: 10),
                Expanded(child: Text('Quel jour est ton anniversaire ?', style: t.headlineSmall!.copyWith(height: 1.1))),
              ]),
              const SizedBox(height: 12),
              Wrap(spacing: 8, runSpacing: 8, children: [for (var i = 1; i <= 12; i++) _case('mois-$i', _moisDeLAnnee[i - 1], m == i, l3, () => setState(() {
                    mois = i;
                    if ((jour ?? 0) > DateTime(2024, i + 1, 0).day) jour = null;
                  }))]),
              if (m != null) ...[
                const SizedBox(height: 14),
                Wrap(spacing: 6, runSpacing: 6, children: [for (var i = 1; i <= DateTime(2024, m + 1, 0).day; i++) _case('jour-$i', '$i', jour == i, l7, () => setState(() => jour = i))]),
              ],
              const SizedBox(height: 16),
              GrosBouton(key: const Key('date-choisie'), texte: m == null ? 'Choisis le mois' : jour == null ? 'Choisis le jour' : 'Le ${dateAnniversaire((mois: m, jour: jour!))} !', icone: Icons.check_rounded, couleur: m != null && jour != null ? Fete.anniversaire.couleur : const Color(0xFF9C948A), onTap: m != null && jour != null ? () => Navigator.of(context).pop((mois: m, jour: jour!)) : null),
              const SizedBox(height: 8),
              const Text('Le jour et le mois seulement. La date reste dans cet appareil.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w600)),
            ]);
          }),
        ),
      ),
    );
  }
}

/// La petite question de l'accueil, une seule fois.
class CarteDateAnniversaire extends StatelessWidget {
  const CarteDateAnniversaire({super.key, required this.progres});
  final Progres progres;
  @override
  Widget build(BuildContext context) => Carte(
        bord: Fete.anniversaire.couleur,
        padding: const EdgeInsets.fromLTRB(14, 12, 10, 10),
        child: Row(children: [
          Icon(Icons.cake_rounded, size: 50, color: Fete.anniversaire.couleur),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('C\'est quand, ton anniversaire ?', style: Theme.of(context).textTheme.titleLarge!.copyWith(height: 1.1)),
              const Text('Riko te prépare une surprise !', style: TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 6),
              Wrap(spacing: 8, children: [
                FilledButton(key: const Key('dire-anniversaire'), style: FilledButton.styleFrom(backgroundColor: Fete.anniversaire.couleur), onPressed: () => demanderAnniversaire(context, progres), child: const Text('Je le dis')),
                TextButton(key: const Key('anniversaire-plus-tard'), onPressed: progres.anniversairePlusTard, child: const Text('Plus tard')),
              ]),
            ]),
          ),
        ]),
      );
}

enum ActeAnniversaire { bonjour, chanson, carte, grandir }

/// La journée de l'enfant : son personnage fait la fête avec ses copains, toute l'école chante, le cadeau s'ouvre sur sa
/// carte et son super-pouvoir, puis son personnage grandit. La rentrée ([fete]) suit le même chemin : l'application grandit
/// avec l'enfant à chaque anniversaire et à chaque rentrée.
class EcranAnniversaire extends StatefulWidget {
  const EcranAnniversaire({super.key, required this.progres, required this.onFini, this.depart = ActeAnniversaire.bonjour, this.fete = Fete.anniversaire});
  final Fete fete;
  final Progres progres;
  final VoidCallback onFini;
  final ActeAnniversaire depart;
  @override
  State<EcranAnniversaire> createState() => EcranAnniversaireState();
}

@visibleForTesting
class EcranAnniversaireState extends State<EcranAnniversaire> with TickerProviderStateMixin {
  Progres get p => widget.progres;
  Fete get f => widget.fete;
  bool get _rentree => f == Fete.rentree;
  late ActeAnniversaire acte = widget.depart;
  late final _temps = AnimationController(vsync: this, duration: const Duration(seconds: 3));
  late final _chute = AnimationController(vsync: this, duration: const Duration(seconds: 60));
  bool _parti = false, _tranquille = false;

  late final Eleve moi = Avatar.de();
  late final bool _aOuvrir = p.carteFeteAOuvrir(f);
  late CarteFete? _carte = _aOuvrir ? null : p.carteDe(f);

  /// La taille d'avant la carte : le personnage part d'elle, et grandit d'une demi-étape (d'une classe, à la rentrée).
  late final double _avant = (p.niveauScolaire?.index ?? 0) - (_rentree ? 1.0 : 0.0);

  @override
  void initState() {
    super.initState();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    _tranquille = !Anim.permises(context);
    _tranquille ? _chute.value = .03 : _chute.repeat();
    unawaited(Musique.instance.changer(null));
    _entrer(acte);
  }

  void _entrer(ActeAnniversaire x) {
    unawaited(Voix.instance.arreter());
    setState(() => acte = x);
    _temps.value = 0;
    switch (x) {
      case ActeAnniversaire.bonjour:
        unawaited(Sons.jouer('son-rideau'));
        unawaited(Voix.instance.direClip(f.voix));
      case ActeAnniversaire.chanson:
        break; // SceneDeChanson s'en occupe
      case ActeAnniversaire.carte:
        unawaited(Voix.instance.direClip(_carte == null ? 'fete-carte' : _carte!.clip ?? 'fete-carte'));
      case ActeAnniversaire.grandir:
        unawaited(Sons.jouer('son-or'));
        unawaited(Voix.instance.direClip('anniversaire-grandi'));
        _tranquille ? _temps.value = 1 : _temps.forward();
    }
  }

  @override
  void dispose() {
    _temps.dispose();
    _chute.dispose();
    unawaited(Voix.instance.arreter());
    unawaited(Musique.instance.changer(Musique.accueil));
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final chante = acte == ActeAnniversaire.chanson;
    return Scaffold(
      backgroundColor: f.clair,
      body: AnnotatedRegion<SystemUiOverlayStyle>(
        value: chante ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
        child: Stack(key: Key(f.name), fit: StackFit.expand, children: [
          Image.asset(f.fond, fit: BoxFit.fill, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox()),
          IgnorePointer(child: RepaintBoundary(child: CustomPaint(painter: ChutePainter(f, _chute), size: Size.infinite))),
          if (acte.index <= ActeAnniversaire.chanson.index && Chanson.existe(f))
            SceneDeChanson(progres: p, fete: f, chante: chante, cadeau: _carte != null ? CarteFeteVue(_carte!) : DosFete(f, texte: 'Pour toi !'), onFini: () => _entrer(ActeAnniversaire.carte)),
          SafeArea(child: LayoutBuilder(builder: (context, c) => switch (acte) { ActeAnniversaire.bonjour => _bonjour(c), ActeAnniversaire.chanson => const SizedBox(), ActeAnniversaire.carte => _laCarte(c), ActeAnniversaire.grandir => _grandir(c) })),
        ]),
      ),
    );
  }

  Widget _titre(String s, {Color? couleur}) => FittedBox(child: Text(s, style: titreCarte.copyWith(fontSize: 52, color: couleur ?? f.couleur, shadows: const [Shadow(color: Colors.white, offset: Offset(-3, 0), blurRadius: 3), Shadow(color: Colors.white, offset: Offset(3, 0), blurRadius: 3), Shadow(color: Colors.white, offset: Offset(0, -3), blurRadius: 3), Shadow(color: Colors.white, offset: Offset(0, 3), blurRadius: 3), Shadow(color: Colors.white, blurRadius: 16)])));

  Widget _page(List<Widget> haut, Widget milieu, List<Widget> bas) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 18),
        child: Column(children: [
          ...haut,
          const SizedBox(height: 10),
          Expanded(child: Center(child: milieu)),
          const SizedBox(height: 12),
          ConstrainedBox(constraints: const BoxConstraints(maxWidth: 520), child: Column(children: bas)),
        ]),
      );

  Widget _bonjour(BoxConstraints c) => _page(
        [Entree(echelle: .2, child: _titre(_rentree || p.surnom.isEmpty ? f.titre : 'Joyeux anniversaire ${p.surnom} !'))],
        LayoutBuilder(builder: (context, m) {
          final h = min(m.maxHeight, 480.0);
          return Stack(alignment: Alignment.bottomCenter, children: [
            for (final (i, e) in copainsDeScene().where((e) => e.id != moi.id).take(2).indexed)
              Transform.translate(offset: Offset((i == 0 ? -1 : 1) * min(m.maxWidth * .32, h * .42), 0), child: Entree(ordre: 5 + i, dy: 200, child: Flotte(amplitude: 6, duree: Duration(milliseconds: 1700 + 300 * i), child: Image.asset(_rentree && i == 0 ? Equipe.de('riko').image : e.image, height: h * .74, excludeFromSemantics: true)))),
            Entree(ordre: 2, dy: 260, duree: const Duration(milliseconds: 900), child: Flotte(amplitude: 11, child: Image.asset(moi.image, height: h * .96, semanticLabel: 'Ton personnage'))),
          ]);
        }),
        [
          Entree(ordre: 7, child: BulleFete(_rentree ? f.texte : 'C\'est ta journée, pleine de cadeaux ! Toute l\'école a préparé une chanson pour toi.', couleur: f.couleur)),
          const SizedBox(height: 14),
          Entree(ordre: 9, child: Chanson.existe(f)
              ? GrosBouton(key: const Key('anniversaire-chanson'), texte: _rentree ? 'La chanson !' : 'Ma chanson !', icone: Icons.music_note_rounded, couleur: f.couleur, hauteur: 70, onTap: () => _entrer(ActeAnniversaire.chanson))
              : GrosBouton(key: const Key('anniversaire-suite'), texte: 'Mon cadeau !', icone: Icons.card_giftcard_rounded, couleur: f.couleur, hauteur: 70, onTap: () => _entrer(ActeAnniversaire.carte))),
        ],
      );

  Widget _laCarte(BoxConstraints c) {
    final h = min(c.maxHeight - 250, 480.0);
    return _page(
      [_titre(_carte == null ? (_rentree ? 'Ta carte de la rentrée !' : 'Ta carte d\'anniversaire !') : 'Ton super-pouvoir !')],
      SizedBox(
        height: h,
        width: h * tailleCarte.aspectRatio,
        child: !_aOuvrir && _carte != null
            ? CarteFeteVue(_carte!)
            : CarteAOuvrir(
                dos: DosFete(f, texte: 'Touche-moi !'),
                // un « Aperçu » des parents montre la carte sans la donner
                ouvrir: () async => _aOuvrir ? await p.ouvrirCarteDeClasse(f, moi.id) : CarteFete(f, Progres.maintenant().year, pouvoir: PouvoirDeClasse.de(f, p.niveauScolaire), eleve: moi.id),
                apres: (x) {
                  setState(() => _carte = x);
                  unawaited(Voix.instance.direClip(x.clip ?? 'fete-carte'));
                },
              ),
      ),
      [
        BulleFete(_carte == null ? 'Touche la carte : elle t\'offre un super-pouvoir !' : 'Tu peux la jouer une fois dans chaque duel de cartes !', couleur: f.couleur),
        const SizedBox(height: 14),
        if (_carte != null) GrosBouton(key: const Key('anniversaire-grandir'), texte: 'Et ce n\'est pas fini !', icone: Icons.height_rounded, couleur: f.couleur, hauteur: 68, onTap: () => _entrer(ActeAnniversaire.grandir)) else const SizedBox(height: 68),
      ],
    );
  }

  /// Le personnage grandit devant sa toise : la même croissance que dans la récré et l'aventure, un peu exagérée ici pour bien la voir.
  Widget _grandir(BoxConstraints c) => AnimatedBuilder(
        animation: _temps,
        builder: (context, _) {
          final v = Curves.elasticOut.transform(((_temps.value - .25) / .75).clamp(0.0, 1.0)), un = _avant < 0 ? .95 : tailleAvatar(_avant), deux = tailleAvatar(_avant + (_rentree ? 1 : .5));
          return _page(
            [_titre('Tu as grandi !')],
            LayoutBuilder(builder: (context, m) {
              final h = min(m.maxHeight * .97, 520.0), avant = h * (1 - (deux / un - 1) * 4), haut = avant + (h - avant) * v;
              return SizedBox(
                width: min(m.maxWidth, h * .9),
                height: h,
                child: Stack(alignment: Alignment.bottomCenter, children: [
                  Positioned(left: 0, bottom: 0, top: 0, child: CustomPaint(size: Size(46, h), painter: _Toise(haut * .87 / h, f.couleur))),
                  // l'ombre de sa taille d'avant
                  Opacity(opacity: .22, child: Image.asset(moi.image, height: avant, color: f.couleur, excludeFromSemantics: true)),
                  Image.asset(moi.image, height: haut, semanticLabel: 'Ton personnage, plus grand'),
                  if (_temps.value > .3 && !_tranquille) const Positioned.fill(child: IgnorePointer(child: Confettis(nombre: 90))),
                ]),
              );
            }),
            [
              BulleFete(_rentree ? 'Une nouvelle classe, et ton personnage a grandi avec toi ! Bonne rentrée !' : 'Ton personnage est plus grand partout : dans la récré, l\'aventure et les jeux. Il reste à la place de Riko pour ta fête !', couleur: f.couleur),
              const SizedBox(height: 14),
              GrosBouton(key: const Key('anniversaire-fini'), texte: _rentree ? 'C\'est parti !' : 'Merci tout le monde !', icone: Icons.favorite_rounded, couleur: f.couleur, hauteur: 68, onTap: widget.onFini),
            ],
          );
        },
      );
}

/// Une toise de bois, et la marque qui monte.
class _Toise extends CustomPainter {
  _Toise(this.part, this.couleur);
  final double part;
  final Color couleur;
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(6, 0, 26, s.height), const Radius.circular(8)), Paint()..color = const Color(0xFFE9B872));
    final p = Paint()..color = const Color(0xFF7A4A1E)..strokeWidth = 2.4;
    for (var i = 1; i < 20; i++) {
      final y = s.height * i / 20;
      canvas.drawLine(Offset(6, y), Offset(i % 5 == 0 ? 26 : 17, y), p);
    }
    final y = s.height * (1 - part).clamp(0.0, 1.0) + 3;
    canvas.drawLine(Offset(0, y), Offset(s.width + 30, y), Paint()..color = couleur..strokeWidth = 6..strokeCap = StrokeCap.round);
  }

  @override
  bool shouldRepaint(_Toise old) => old.part != part;
}
