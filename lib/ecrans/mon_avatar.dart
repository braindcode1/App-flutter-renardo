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
      await glb.writeAsBytes(await fichierAvatar(widget.eleve, tenue), flush: true);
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
        const SizedBox(height: 20),
        for (final (i, e) in const [
          'Appelle un parent : on fait cela ensemble.',
          'Touche « Emporter mon avatar » : tu reçois sa carte et son fichier 3D.',
          'Le parent ouvre son outil d\'IA, y met la carte, puis colle le prompt.',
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
            'Pour les parents : beaucoup d\'outils d\'IA sont interdits avant 13 ou 18 ans, et certains sont payants. C\'est à vous de les utiliser, avec votre compte. Ne donnez ni le prénom, ni la photo, ni la voix de votre enfant : l\'avatar suffit. Le fichier .glb s\'ouvre aussi dans Blender, un logiciel gratuit ; ses gestes y sont déjà.',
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

  @override
  Widget build(BuildContext context) {
    final couleur = pulls[tenue.pull].couleur;
    return Container(
      width: 270,
      height: 400,
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(26), gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [couleur, Color.lerp(couleur, Couleurs.encre, .35)!])),
      child: Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.circular(18)),
        child: Column(children: [
          const SizedBox(height: 8),
          Text('MON AVATAR', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, letterSpacing: 2, color: Color.lerp(couleur, Couleurs.encre, .45))),
          Expanded(
            child: Container(
              width: double.infinity,
              margin: const EdgeInsets.fromLTRB(10, 4, 10, 6),
              padding: const EdgeInsets.only(top: 6),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [const Color(0xFFBFE6FF), Color.lerp(couleur, Colors.white, .65)!])),
              child: photo == null ? Image.asset(eleve.image, fit: BoxFit.contain) : RawImage(image: photo, fit: BoxFit.contain, filterQuality: FilterQuality.medium),
            ),
          ),
          Text(eleve.nom, style: Theme.of(context).textTheme.headlineSmall),
          Text(amis == 0 ? 'Élève de L\'école de Riko' : '$amis ${amis > 1 ? 'copains' : 'copain'} à l\'école', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
          const SizedBox(height: 10),
        ]),
      ),
    );
  }
}
