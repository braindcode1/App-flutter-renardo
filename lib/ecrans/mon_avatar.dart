import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../data/profils.dart';
import '../jeux/mon_avatar.dart';
import '../widgets/porte_parentale.dart';

/// « Mon avatar » à emporter : sa carte, son fichier 3D (.glb) et le prompt pour l'animer avec une IA, en famille. Le partage passe par
/// le code parental ; rien ne part tout seul.
class EcranMonAvatar extends StatefulWidget {
  const EcranMonAvatar({super.key, required this.progres, required this.eleve, this.photo});
  final Progres progres;
  final Eleve eleve;

  /// L'avatar avec sa tenue, pris en photo dans la cour ; null : son portrait de départ.
  final ui.Image? photo;

  static Future<void> ouvrir(BuildContext context, Progres progres, Eleve eleve, {ui.Image? photo}) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranMonAvatar(progres: progres, eleve: eleve, photo: photo)));

  @override
  State<EcranMonAvatar> createState() => _EcranMonAvatarState();
}

class _EcranMonAvatarState extends State<EcranMonAvatar> {
  final _carte = GlobalKey();
  bool _prepare = false;

  Tenue get tenue => Equipe.tenue(widget.eleve);
  String get prompt => promptAvatar(widget.eleve, tenue);

  Future<void> _partager() async {
    if (!await porteParentale(context, raison: 'Tu vas sortir ton avatar de l\'application.') || !mounted) return;
    setState(() => _prepare = true);
    final messager = ScaffoldMessenger.of(context);
    try {
      final image = await (_carte.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 3);
      final png = (await image.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List();
      final dossier = await getTemporaryDirectory(), nom = 'mon-avatar-${widget.eleve.id}';
      final glb = File('${dossier.path}/$nom.glb'), carte = File('${dossier.path}/$nom.png');
      await glb.writeAsBytes(await fichierAvatar(widget.eleve, tenue, croissance: widget.progres.niveauScolaire?.index ?? 0), flush: true);
      await carte.writeAsBytes(png, flush: true);
      await SharePlus.instance.share(ShareParams(files: [XFile(glb.path, mimeType: 'model/gltf-binary'), XFile(carte.path, mimeType: 'image/png')], text: prompt, subject: 'Mon avatar'));
    } catch (_) {
      messager.showSnackBar(const SnackBar(content: Text('Le fichier n\'a pas pu être préparé. Essaie encore.')));
    }
    if (mounted) setState(() => _prepare = false);
  }

  Future<void> _copier() async {
    final messager = ScaffoldMessenger.of(context);
    await Clipboard.setData(ClipboardData(text: prompt));
    messager.showSnackBar(const SnackBar(content: Text('Le prompt est copié.')));
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(title: const Text('Donne vie à ton avatar'), backgroundColor: Couleurs.creme),
      body: ListView(key: const Key('mon-avatar'), padding: const EdgeInsets.fromLTRB(20, 4, 20, 30), children: [
        Center(child: RepaintBoundary(key: _carte, child: CarteAvatar(eleve: widget.eleve, tenue: tenue, amis: Avatar.amis(widget.progres).length, photo: widget.photo))),
        const SizedBox(height: 16),
        if (widget.progres.niveauScolaire case final niveau?)
          Center(child: Chip(avatar: const Icon(Icons.school_rounded), label: Text('Mon avatar grandit : ${niveau.libelle}'))),
        const SizedBox(height: 20),
        for (final (i, e) in const [
          'Appelle un parent : on fait cela ensemble.',
          'Touche « Emporter mon avatar » : tu reçois sa carte et son fichier 3D.',
          'Le parent ouvre son outil d\'IA, y joint le fichier 3D et la carte, puis colle le prompt.',
          'Regardez la vidéo ensemble. Il y a une erreur ? Dites à l\'IA ce qu\'il faut changer.',
        ].indexed)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              CircleAvatar(radius: 15, backgroundColor: Couleurs.orange, child: Text('${i + 1}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white))),
              const SizedBox(width: 12),
              Expanded(child: Padding(padding: const EdgeInsets.only(top: 3), child: Text(e, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)))),
            ]),
          ),
        const SizedBox(height: 6),
        SizedBox(
          height: 58,
          child: FilledButton.icon(
            key: const Key('emporter'),
            onPressed: _prepare ? null : _partager,
            icon: _prepare ? const SizedBox.square(dimension: 22, child: CircularProgressIndicator(strokeWidth: 3)) : const Icon(Icons.ios_share_rounded),
            label: Text(_prepare ? 'Je prépare le fichier…' : 'Emporter mon avatar'),
          ),
        ),
        const SizedBox(height: 22),
        Text('Le prompt', style: t.titleLarge),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
          child: SelectableText(prompt, key: const Key('prompt'), style: const TextStyle(fontSize: 15, height: 1.4)),
        ),
        const SizedBox(height: 10),
        OutlinedButton.icon(key: const Key('copier-prompt'), onPressed: _copier, icon: const Icon(Icons.copy_rounded), label: const Text('Copier le prompt')),
        const SizedBox(height: 20),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: Couleurs.orangeClair, borderRadius: BorderRadius.circular(20)),
          child: const Text(
            'Pour les parents : beaucoup d\'outils d\'IA sont interdits avant 13 ou 18 ans, et certains sont payants. C\'est à vous de les utiliser, avec votre compte. Ne donnez ni le prénom, ni la photo, ni la voix de votre enfant : l\'avatar suffit. Le fichier .glb s\'ouvre aussi dans Blender, un logiciel gratuit ; ses gestes y sont déjà. Si votre outil dispose du MCP de Riko, utilisez ses décors et ses voix officielles, jamais les données de l\'enfant.',
            style: TextStyle(fontWeight: FontWeight.w700, height: 1.35),
          ),
        ),
      ]),
    );
  }
}

/// La carte « Mon avatar ». Elle ne porte que ce qui vient de l'application : jamais le prénom de l'enfant.
class CarteAvatar extends StatelessWidget {
  const CarteAvatar({super.key, required this.eleve, required this.tenue, required this.amis, this.photo});
  final Eleve eleve;
  final Tenue tenue;
  final int amis;
  final ui.Image? photo;

  static const _dore = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFFFE9A8), Color(0xFFF2B33D), Color(0xFFB9770E), Color(0xFFFFD873), Color(0xFFC98A17)], stops: [0, .28, .5, .74, 1]);

  @override
  Widget build(BuildContext context) {
    final objets = tenue.accessoires.length;
    Widget puce(IconData icone, String texte) => Container(
          padding: const EdgeInsets.fromLTRB(8, 4, 11, 4),
          decoration: BoxDecoration(color: Colors.white.withValues(alpha: .16), borderRadius: BorderRadius.circular(20)),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(icone, size: 17, color: Couleurs.or),
            const SizedBox(width: 5),
            Text(texte, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 13, height: 1.2)),
          ]),
        );
    return Container(
      width: 290,
      height: 440,
      padding: const EdgeInsets.all(8),
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), gradient: _dore, boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 16, offset: Offset(0, 6))]),
      child: Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(color: const Color(0xFF2B2160), borderRadius: BorderRadius.circular(23)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          SizedBox(
            height: 328,
            child: Stack(alignment: Alignment.topCenter, children: [
              const Positioned.fill(child: Image(image: AssetImage('assets/jeux/images/fond-carte.webp'), fit: BoxFit.cover)),
              // les pieds sur le podium
              Positioned(top: 34, height: 246, child: photo == null ? Image.asset(eleve.image, fit: BoxFit.contain) : RawImage(image: photo, fit: BoxFit.contain, filterQuality: FilterQuality.medium)),
              Positioned(
                top: 10,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 3),
                  decoration: BoxDecoration(gradient: _dore, borderRadius: BorderRadius.circular(20)),
                  child: const Text('MON AVATAR', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, height: 1.3, letterSpacing: 2, color: Couleurs.encre)),
                ),
              ),
            ]),
          ),
          Container(height: 4, decoration: const BoxDecoration(gradient: _dore)),
          Expanded(
            child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
              Text(eleve.nom, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 28, height: 1.1, color: Colors.white)),
              const SizedBox(height: 6),
              Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                puce(amis == 0 ? Icons.school_rounded : Icons.favorite_rounded, amis == 0 ? 'L\'école de Riko' : '$amis ${amis > 1 ? 'copains' : 'copain'}'),
                if (objets > 0) ...[const SizedBox(width: 8), puce(Icons.checkroom_rounded, '$objets ${objets > 1 ? 'accessoires' : 'accessoire'}')],
              ]),
            ]),
          ),
        ]),
      ),
    );
  }
}
