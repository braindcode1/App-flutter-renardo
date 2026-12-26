import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:video_player/video_player.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../app/version.dart';
import '../data/videos_site.dart';
import 'mini_jeu_attente.dart';
import 'voix.dart';

/// La vidéo de cours d'une leçon, présentée par Renardeau : incluse dans la version sans Internet ; dans l'autre, téléchargée
/// depuis le site au premier appui, puis gardée sur l'appareil. Sans connexion, ou si le téléphone ne sait pas la lire, [secours] est appelé et la
/// page montre la leçon animée à la place.
class VideoCours extends StatefulWidget {
  const VideoCours({super.key, required this.video, required this.titre, this.image, this.appel = 'Regarder la vidéo', this.genre = 'Vidéo de la leçon', required this.couleur, this.depart = false, this.format = 16 / 9, required this.secours});
  final VideoSite video;
  final String titre, appel, genre;

  /// L'image montrée avant la lecture.
  final String? image;
  final Color couleur;

  /// Lance la vidéo dès l'ouverture de la page.
  final bool depart;
  final VoidCallback secours;

  /// Largeur sur hauteur : 16/9 pour un cours, 9/16 pour une vidéo debout (« Mon devoir »).
  final double format;

  @override
  State<VideoCours> createState() => _VideoCoursState();
}

class _VideoCoursState extends State<VideoCours> with WidgetsBindingObserver {
  VideoPlayerController? video;
  bool ouverture = false;

  /// Le téléchargement dure : « Attrape les 7 éléments » remplace le rond de chargement.
  bool jeu = false, pret = false;
  Timer? _patience;
  double avance = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    Voix.instance.addListener(_voix);
    if (widget.depart) WidgetsBinding.instance.addPostFrameCallback((_) => unawaited(_jouer()));
  }

  /// Une autre lecture à voix haute commence : la vidéo se met en pause, on n'entend jamais deux voix.
  void _voix() {
    if (Voix.instance.enCours != null && (video?.value.isPlaying ?? false)) video!.pause();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state != AppLifecycleState.resumed) video?.pause();
  }

  Future<void> _jouer() async {
    if (ouverture) return;
    if (video != null) return basculerVideo(video!);
    setState(() {
      ouverture = true;
      jeu = pret = false;
      avance = 0;
    });
    if (!Version.horsLigne) {
      _patience = Timer(MiniJeuAttente.patience, () {
        if (mounted && ouverture) setState(() => jeu = true);
      });
    }
    VideoPlayerController? v;
    try {
      await Voix.instance.arreter();
      final options = VideoPlayerOptions(mixWithOthers: true);
      if (Version.horsLigne) {
        v = VideoPlayerController.asset(widget.video.embarquee, videoPlayerOptions: options);
      } else {
        final fichier = await VideothequeSite.instance.obtenir(widget.video, annule: () => !mounted, avance: (x) {
          // un pas de 2 % suffit à l'œil
          if (mounted && (x - avance > .02 || x == 1)) setState(() => avance = x);
        });
        if (!mounted) return;
        v = VideoPlayerController.file(fichier, videoPlayerOptions: options);
      }
      await v.initialize().timeout(const Duration(seconds: 12));
      if (!mounted) return unawaited(v.dispose());
      _patience?.cancel();
      if (jeu) {
        setState(() => pret = true);
        await Future<void>.delayed(MiniJeuAttente.annonce);
        if (!mounted) return unawaited(v.dispose());
      }
      v.addListener(_suivre);
      setState(() {
        video = v;
        ouverture = false;
      });
      await v.play();
    } catch (_) {
      _patience?.cancel();
      unawaited(v?.dispose().catchError((_) {}));
      if (mounted) widget.secours();
    }
  }

  void _suivre() {
    final v = video;
    if (v == null) return;
    if (v.value.hasError) {
      v.removeListener(_suivre);
      widget.secours();
      return;
    }
    EcranAllume.garder(v.value.isPlaying);
  }

  Future<void> _pleinEcran() async {
    await Navigator.of(context).push(MaterialPageRoute<void>(fullscreenDialog: true, builder: (_) => _PleinEcran(video: video!, titre: widget.titre, couleur: widget.couleur, format: widget.format)));
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    Voix.instance.removeListener(_voix);
    _patience?.cancel();
    video?.removeListener(_suivre);
    video?.dispose();
    EcranAllume.garder(false);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Semantics(
        label: '${widget.genre} : ${widget.titre}',
        child: ClipRRect(
          borderRadius: BorderRadius.circular(20),
          child: AspectRatio(
            aspectRatio: widget.format,
            child: video == null ? (jeu && ouverture ? MiniJeuAttente(avance: avance, pret: pret, nom: 'La vidéo') : _affiche()) : LecteurVideo(video: video!, couleur: widget.couleur, grand: _pleinEcran, format: widget.format),
          ),
        ),
      );

  Widget _affiche() => GestureDetector(
        key: const Key('video-cours'),
        onTap: _jouer,
        child: Stack(fit: StackFit.expand, children: [
          ColoredBox(color: widget.couleur),
          if (widget.image != null) Image.asset(widget.image!, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox.shrink()),
          const ColoredBox(color: Colors.black26),
          Center(child: ouverture ? SizedBox.square(dimension: 64, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 7, value: avance > 0 && avance < 1 ? avance : null)) : _BoutonRond(icone: Icons.play_arrow_rounded, couleur: widget.couleur)),
          Positioned(
            left: 0,
            right: 0,
            bottom: 10,
            child: Center(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
                child: Text(ouverture ? 'La vidéo arrive…' : widget.appel, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, color: widget.couleur)),
              ),
            ),
          ),
        ]),
      );
}

/// Lecture ou pause ; une vidéo finie repart du début.
Future<void> basculerVideo(VideoPlayerController v) async {
  if (v.value.isPlaying) return v.pause();
  await Voix.instance.arreter();
  if (v.value.position >= v.value.duration - const Duration(milliseconds: 300)) await v.seekTo(Duration.zero);
  await v.play();
}

/// L'image, un appui n'importe où pour la pause, la barre d'avancement et le bouton « en grand ».
class LecteurVideo extends StatelessWidget {
  const LecteurVideo({super.key, required this.video, required this.couleur, required this.grand, this.dejaGrand = false, this.format = 16 / 9});
  final VideoPlayerController video;
  final Color couleur;
  final VoidCallback grand;
  final bool dejaGrand;
  final double format;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
        valueListenable: video,
        builder: (context, v, _) {
          final fini = v.isInitialized && v.position >= v.duration - const Duration(milliseconds: 300);
          return Stack(fit: StackFit.expand, children: [
            GestureDetector(key: const Key('video-lecteur'), onTap: () => basculerVideo(video), child: ColoredBox(color: Colors.black, child: Center(child: AspectRatio(aspectRatio: format, child: VideoPlayer(video))))),
            if (!v.isPlaying) IgnorePointer(child: ColoredBox(color: Colors.black26, child: Center(child: _BoutonRond(icone: fini ? Icons.replay_rounded : Icons.play_arrow_rounded, couleur: couleur)))),
            Positioned(left: 0, right: 0, bottom: 0, child: VideoProgressIndicator(video, allowScrubbing: true, padding: const EdgeInsets.only(top: 14), colors: const VideoProgressColors(playedColor: Couleurs.or, bufferedColor: Colors.white24, backgroundColor: Colors.white38))),
            Positioned(
              right: 6,
              top: 6,
              child: IconButton.filled(
                key: const Key('video-grand'),
                tooltip: dejaGrand ? 'Revenir à la leçon' : 'Voir en grand',
                style: IconButton.styleFrom(backgroundColor: Colors.black38, minimumSize: const Size(48, 48)),
                onPressed: grand,
                icon: Icon(dejaGrand ? Icons.fullscreen_exit_rounded : Icons.fullscreen_rounded, color: Colors.white, size: 30),
              ),
            ),
          ]);
        },
      );
}

class _BoutonRond extends StatelessWidget {
  const _BoutonRond({required this.icone, required this.couleur});
  final IconData icone;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
        width: 84,
        height: 84,
        decoration: BoxDecoration(color: couleur, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 5), boxShadow: const [BoxShadow(blurRadius: 14, color: Colors.black38)]),
        child: Icon(icone, color: Colors.white, size: 56),
      );
}

/// La même vidéo en grand (téléphone couché, ou debout pour une vidéo debout), sans interrompre la lecture.
class _PleinEcran extends StatefulWidget {
  const _PleinEcran({required this.video, required this.titre, required this.couleur, required this.format});
  final VideoPlayerController video;
  final String titre;
  final Color couleur;
  final double format;
  @override
  State<_PleinEcran> createState() => _PleinEcranState();
}

class _PleinEcranState extends State<_PleinEcran> {
  @override
  void initState() {
    super.initState();
    // une vidéo debout se regarde téléphone debout
    SystemChrome.setPreferredOrientations(widget.format < 1 ? [DeviceOrientation.portraitUp] : [DeviceOrientation.landscapeLeft, DeviceOrientation.landscapeRight]);
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  }

  @override
  void dispose() {
    orientationNormale();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Colors.black,
        body: LecteurVideo(video: widget.video, couleur: widget.couleur, dejaGrand: true, format: widget.format, grand: () => Navigator.of(context).pop()),
      );
}

/// L'écran du téléphone reste allumé pendant la vidéo (MainActivity.kt).
class EcranAllume {
  static const _canal = MethodChannel('renardeau/ecran');
  static bool _allume = false;

  static void garder(bool oui) {
    if (oui == _allume) return;
    _allume = oui;
    _canal.invokeMethod<void>('garder', oui).catchError((_) {});
  }
}
