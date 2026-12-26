import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../app/tablette.dart';
import '../app/version.dart';
import '../data/contenu.dart';
import '../data/histoires.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../data/videos_site.dart';
import '../widgets/communs.dart';

const _mio = 1024 * 1024;
String _taille(int n) => n >= 1024 * _mio
    ? '${(n / (1024 * _mio)).toStringAsFixed(2).replaceAll('.', ',')} Gio'
    : n >= _mio
    ? '${(n / _mio).toStringAsFixed(1).replaceAll('.', ',')} Mio'
    : n > 0
    ? '${(n / 1024).ceil()} Kio'
    : '0 Mio';

bool _verifiable(VideoSite v) =>
    v.taille > 0 && RegExp(r'^[a-f0-9]{64}$').hasMatch(v.sha256);

/// Accessible depuis l'espace parents, après la porte ou le code parent. Aucune requête au
/// simple affichage : l'adulte choisit le pack puis confirme le téléchargement.
class EcranTelechargements extends StatefulWidget {
  const EcranTelechargements({
    super.key,
    required this.contenu,
    required this.progres,
    this.videotheque,
    this.histoires,
  });
  final Contenu contenu;
  final Progres progres;
  final VideothequeSite? videotheque;
  final Histoires? histoires;

  @override
  State<EcranTelechargements> createState() => _EcranTelechargementsState();
}

class _EcranTelechargementsState extends State<EcranTelechargements>
    with WidgetsBindingObserver {
  static const _budgets = [250, 500, 1024, 2048];
  static const _cleBudget = 'budget_videos_v1';
  late final _videos = widget.videotheque ?? VideothequeSite.instance;
  late int _budget = _budgets.contains(widget.progres.prefs.getInt(_cleBudget))
      ? widget.progres.prefs.getInt(_cleBudget)!
      : 1024;
  late String _niveau = widget.progres.niveauScolaire?.classe.court ?? classes.where((c) => c.age != null).first.court;
  InventaireVideos? _cache;
  Histoires? _histoires;
  bool _cours = true,
      _devoirs = false,
      _occupe = false,
      _annule = false,
      _enTelechargement = false;
  int _fini = 0, _total = 0, _saisonFilms = 0;
  double _progression = 0;
  String _nom = '', _message = '';

  int get _budgetOctets => _budget * _mio;
  List<Classe> get _classes => classes.where((c) => c.age != null).toList();
  Classe get _classe => _classes.firstWhere(
    (c) => c.court == _niveau,
    orElse: () => _classes.first,
  );
  List<VideoSite> get _listeCours => [
    for (final a in _classe.lecons(widget.contenu))
      if (a.video case final v? when _verifiable(v)) v,
  ];
  List<VideoSite> get _listeDevoirs => [
    for (final a in _classe.lecons(widget.contenu))
      if (a.videoDevoir case final v? when _verifiable(v)) v,
  ];
  List<VideoSite> get _tutos =>
      widget.contenu.tutos.values.where(_verifiable).toList();
  List<VideoSite> get _films => [
    for (final e in _histoires?.episodes ?? const <Episode>[])
      if (_saisonFilms == 0 || e.numeroSaison == _saisonFilms)
        if (e.film case final f? when _verifiable(f.video)) f.video,
  ];
  int get _filmsNonVerifies => [
    for (final e in _histoires?.episodes ?? const <Episode>[])
      if (_saisonFilms == 0 || e.numeroSaison == _saisonFilms)
        if (e.film case final f? when !_verifiable(f.video)) f.video,
  ].length;
  List<VideoSite> get _selection {
    final liste = switch (_niveau) {
      'tutos' => _tutos,
      'series' => _films,
      _ => [if (_cours) ..._listeCours, if (_devoirs) ..._listeDevoirs],
    };
    return {
      for (final v in liste) VideothequeSite.nomFichier(v): v,
    }.values.toList();
  }

  int _nombreCache(List<VideoSite> v) =>
      v.where((v) => _cache?.presente(v) ?? false).length;
  int _octetsCache(List<VideoSite> v) =>
      v.fold(0, (a, v) => a + (_cache?.octets(v) ?? 0));
  int _octetsRestants(List<VideoSite> v) => v
      .where((v) => !(_cache?.presente(v) ?? false))
      .fold(0, (a, v) => a + v.taille);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    unawaited(_initialiser());
  }

  Future<void> _initialiser() async {
    // Réutilise les épisodes déjà reçus, même si le réseau n'est pas disponible.
    try {
      final h = widget.histoires ?? await Histoires.charger(actualiser: false);
      if (mounted) setState(() => _histoires = h);
    } catch (_) {
      // La liste des cours reste accessible si un catalogue de films est absent.
    }
    await _actualiser();
  }

  Future<void> _actualiser() async {
    try {
      final c = await _videos.inventaire();
      if (mounted) setState(() => _cache = c);
    } catch (_) {
      if (mounted)
        setState(
          () => _message = 'Impossible de lire le cache sur cet appareil.',
        );
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused ||
        state == AppLifecycleState.detached)
      _annule = true;
  }

  @override
  void dispose() {
    _annule = true;
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  Future<bool> _confirmer(
    String titre,
    String texte,
    String action, {
    bool destructif = false,
  }) async =>
      await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: Text(titre),
          content: Text(texte),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Annuler'),
            ),
            FilledButton(
              style: destructif
                  ? FilledButton.styleFrom(backgroundColor: Couleurs.rouge)
                  : null,
              onPressed: () => Navigator.pop(context, true),
              child: Text(action),
            ),
          ],
        ),
      ) ??
      false;

  Future<void> _telecharger() async {
    final liste = _selection;
    if (liste.isEmpty || _occupe || _cache == null || Version.horsLigne) return;
    final restant = _octetsRestants(liste);
    final ok = await _confirmer(
      'Préparer ce pack hors connexion ?',
      '${liste.length} vidéos sélectionnées. Environ ${_taille(restant)} à télécharger. Les fichiers déjà présents seront vérifiés. Utilisez de préférence le Wi-Fi ; le téléchargement s’arrête au budget choisi, sans supprimer d’autres vidéos.',
      'Télécharger',
    );
    if (!ok || !mounted || _occupe) return;
    setState(() {
      _occupe = true;
      _enTelechargement = true;
      _annule = false;
      _fini = 0;
      _total = liste.length;
      _progression = 0;
      _message = '';
    });
    var message = 'Téléchargement interrompu.';
    try {
      for (final v in liste) {
        if (_annule) break;
        if (mounted)
          setState(() {
            _nom = v.nom;
            _progression = 0;
          });
        await _videos.obtenir(
          v,
          budget: _budgetOctets,
          annule: () => _annule || !mounted,
          avance: (x) {
            if (mounted && (x - _progression >= .02 || x == 1))
              setState(() => _progression = x);
          },
        );
        if (mounted) setState(() => _fini++);
      }
      message = _annule
          ? 'Arrêt demandé. Les vidéos terminées restent disponibles.'
          : 'Le pack a été vérifié et est prêt hors connexion.';
    } on BudgetVideosDepasse {
      message =
          'Budget atteint. Le pack est en pause : libérez de la place ou augmentez le budget.';
    } catch (_) {
      message = _annule
          ? 'Téléchargement arrêté. Les vidéos terminées restent disponibles.'
          : 'Téléchargement interrompu : connexion ou fichier non conforme. Les vidéos terminées restent disponibles.';
    } finally {
      if (mounted) {
        await _actualiser();
        if (mounted)
          setState(() {
            _message = message;
            _occupe = false;
            _enTelechargement = false;
            _nom = '';
          });
      }
    }
  }

  Future<void> _effacer({required bool tout}) async {
    if (_occupe || _cache == null) return;
    final liste = _selection;
    final octets = tout ? _cache!.total : _octetsCache(liste);
    if (octets == 0) return;
    final ok = await _confirmer(
      tout ? 'Vider le cache vidéo ?' : 'Retirer les vidéos de ce pack ?',
      'Environ ${_taille(octets)} seront libérés. Les vidéos devront être téléchargées à nouveau pour être lues hors connexion. Aucun cours, souvenir, étoile, film intégré ni progression n’est supprimé.',
      'Retirer',
      destructif: true,
    );
    if (!ok || !mounted) return;
    setState(() {
      _occupe = true;
      _message = '';
    });
    try {
      if (tout) {
        await _videos.effacerTout();
      } else {
        await _videos.effacer(liste);
      }
      if (mounted)
        setState(
          () =>
              _message = 'Cache vidéo retiré. La progression a été conservée.',
        );
    } catch (_) {
      if (mounted)
        setState(
          () => _message = 'Impossible de retirer certaines vidéos. Réessayez.',
        );
    } finally {
      if (mounted) {
        await _actualiser();
        if (mounted) setState(() => _occupe = false);
      }
    }
  }

  Widget _choixPack(
    String titre,
    List<VideoSite> liste,
    bool choisi,
    ValueChanged<bool?>? changer,
    IconData icone,
  ) => CheckboxListTile(
    dense: false,
    value: choisi,
    onChanged: changer,
    secondary: Icon(icone, color: Couleurs.bleu, size: 28),
    controlAffinity: ListTileControlAffinity.trailing,
    title: Text(titre, style: const TextStyle(fontWeight: FontWeight.w800)),
    subtitle: Text(
      '${_nombreCache(liste)} / ${liste.length} sur l’appareil · ${_taille(_octetsCache(liste))}',
    ),
  );

  Widget _choisirPack() {
    final estClasse = _niveau != 'tutos' && _niveau != 'series';
    return Carte(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            '1. Choisissez un pack',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 4,
            children: [
              for (final c in _classes)
                ChoiceChip(
                  key: Key('pack-${c.court}'),
                  label: Text(c.court),
                  selected: _niveau == c.court,
                  onSelected: _occupe
                      ? null
                      : (_) => setState(() => _niveau = c.court),
                ),
              ChoiceChip(
                key: const Key('pack-tutos'),
                avatar: const Icon(Icons.sports_esports_outlined, size: 18),
                label: const Text('Tutoriels'),
                selected: _niveau == 'tutos',
                onSelected: _occupe
                    ? null
                    : (_) => setState(() => _niveau = 'tutos'),
              ),
              ChoiceChip(
                key: const Key('pack-series'),
                avatar: const Icon(Icons.movie_outlined, size: 18),
                label: const Text('Histoires'),
                selected: _niveau == 'series',
                onSelected: _occupe
                    ? null
                    : (_) => setState(() => _niveau = 'series'),
              ),
            ],
          ),
          const SizedBox(height: 8),
          if (estClasse) ...[
            _choixPack(
              'Cours de ${_classe.court}',
              _listeCours,
              _cours,
              _occupe ? null : (v) => setState(() => _cours = v ?? false),
              Icons.menu_book_rounded,
            ),
            _choixPack(
              'Devoirs de ${_classe.court}',
              _listeDevoirs,
              _devoirs,
              _occupe ? null : (v) => setState(() => _devoirs = v ?? false),
              Icons.edit_note_rounded,
            ),
          ] else if (_niveau == 'series') ...[
            if ((_histoires?.saisons.length ?? 0) > 0)
              DropdownButtonFormField<int>(
                key: const Key('saison-telechargements'),
                initialValue: _saisonFilms,
                decoration: const InputDecoration(labelText: 'Saison'),
                items: [
                  const DropdownMenuItem(
                    value: 0,
                    child: Text('Toutes les saisons reçues'),
                  ),
                  for (final s in _histoires!.saisons)
                    DropdownMenuItem(
                      value: s.n,
                      child: Text('Saison ${s.n} · ${s.element}'),
                    ),
                ],
                onChanged: _occupe
                    ? null
                    : (v) => setState(() => _saisonFilms = v ?? 0),
              ),
            _choixPack(
              'Films vérifiables',
              _films,
              true,
              null,
              Icons.movie_rounded,
            ),
            if (_filmsNonVerifies > 0)
              Text(
                '$_filmsNonVerifies films sans empreinte publiée ne sont pas inclus dans le pack.',
                style: const TextStyle(fontSize: 13),
              ),
          ] else
            _choixPack(
              'Tutoriels de jeux',
              _tutos,
              true,
              null,
              Icons.sports_esports_rounded,
            ),
          const Divider(),
          Text(
            '${_selection.length} vidéos sélectionnées',
            style: const TextStyle(fontWeight: FontWeight.w800),
          ),
          Text(
            '${_nombreCache(_selection)} déjà présentes · ${_taille(_octetsRestants(_selection))} à télécharger',
          ),
        ],
      ),
    );
  }

  Widget _actionPack() => Material(color: Colors.white, elevation: 8, child: SafeArea(top: false, child: Padding(padding: const EdgeInsets.fromLTRB(16, 10, 16, 10), child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
    if (_enTelechargement) ...[
      Text('$_fini / $_total vidéos · $_nom', maxLines: 1, overflow: TextOverflow.ellipsis, key: const Key('progression-pack'), style: const TextStyle(fontWeight: FontWeight.w800,fontSize:13)),
      const SizedBox(height: 4), LinearProgressIndicator(value: _total == 0 ? 0 : ((_fini + _progression) / _total).clamp(0, 1).toDouble(), borderRadius: BorderRadius.circular(8)),
      const SizedBox(height: 8), OutlinedButton.icon(key: const Key('annuler-pack'), onPressed: _annule ? null : () => setState(() => _annule = true), icon: const Icon(Icons.stop_circle_outlined),label: Text(_annule ? 'Arrêt en cours…' : 'Arrêter le téléchargement')),
    ] else ...[
      Row(children: [const Icon(Icons.folder_copy_outlined,size:16,color: Couleurs.sapin),const SizedBox(width: 6), Expanded(child: Text('${_selection.length} vidéos · ${_taille(_octetsRestants(_selection))} à télécharger', style: const TextStyle(fontWeight: FontWeight.w800,fontSize:13)))]),const SizedBox(height: 6),
      FilledButton.icon(key: const Key('telecharger-pack'),onPressed: _occupe || _cache == null || _selection.isEmpty ? null : _telecharger,icon: const Icon(Icons.download_rounded),label: Text(_selection.isNotEmpty && _nombreCache(_selection) == _selection.length ? 'Vérifier le pack' : 'Télécharger le pack')),
    ],
  ]))));

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Couleurs.creme,
    appBar: AppBar(title: const Text('Vidéos hors connexion')),
    bottomNavigationBar: Version.horsLigne ? null : _actionPack(),
    body: Colonne(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 26),
        children: [
          Container(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(26),
              gradient: const LinearGradient(
                colors: [Couleurs.sapin, Color(0xFF2E7D5B)],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(
                      Icons.offline_pin_rounded,
                      color: Colors.white,
                      size: 29,
                    ),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Prêt pour les voyages !',
                        style: TextStyle(
                          fontFamily: 'Baloo2',
                          fontSize: 23,
                          fontWeight: FontWeight.w800,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 5),
                const Text(
                  'Les leçons et histoires, prêtes même sans Wi-Fi.',
                  style: TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  _cache == null
                      ? 'Lecture du cache…'
                      : '${_taille(_cache!.total)} sur l’appareil',
                  key: const Key('octets-cache'),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 8),
                LinearProgressIndicator(
                  value: ((_cache?.total ?? 0) / _budgetOctets)
                      .clamp(0, 1)
                      .toDouble(),
                  color: const Color(0xFFFFD65D),
                  backgroundColor: Colors.white24,
                  minHeight: 8,
                  borderRadius: BorderRadius.circular(20),
                ),
                const SizedBox(height: 5),
                Text(
                  '${_cache?.fichiers.length ?? 0} fichiers · budget de pack ${_taille(_budgetOctets)}',
                  style: const TextStyle(color: Colors.white70),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          if (Version.horsLigne)
            const Carte(
              child: Text(
                'Cette version ne se connecte jamais. Les vidéos intégrées ne peuvent pas être supprimées. Les packs à télécharger sont disponibles dans la version avec Internet.',
              ),
            )
          else ...[
            _choisirPack(),
            const SizedBox(height: 14),
            Carte(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    '2. Budget et téléchargement',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 8),
                  DropdownButtonFormField<int>(
                    key: const Key('budget-videos'),
                    initialValue: _budget,
                    decoration: const InputDecoration(
                      labelText: 'Budget des packs sur cet appareil',
                    ),
                    items: [
                      for (final n in _budgets)
                        DropdownMenuItem(
                          value: n,
                          child: Text(_taille(n * _mio)),
                        ),
                    ],
                    onChanged: _occupe
                        ? null
                        : (n) {
                            if (n == null) return;
                            setState(() => _budget = n);
                            unawaited(
                              widget.progres.prefs.setInt(_cleBudget, n),
                            );
                          },
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Le téléchargement s’arrête au budget. Les vidéos vues séparément peuvent aussi occuper le cache.',
                    style: TextStyle(fontSize: 13),
                  ),
                ],
              ),
            ),
          ],
          if (_message.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 10),
              child: Text(
                _message,
                key: const Key('message-cache'),
                style: const TextStyle(fontWeight: FontWeight.w800),
              ),
            ),
          const SizedBox(height: 12),
          Carte(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Libérer de la place',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const Text(
                  'Seul le cache vidéo est retiré. Les étoiles, leçons et données de chaque enfant sont conservées.',
                  style: TextStyle(fontSize: 13),
                ),
                const SizedBox(height: 8),
                if (!Version.horsLigne)
                  OutlinedButton.icon(
                    key: const Key('supprimer-pack'),
                    onPressed: _occupe || _octetsCache(_selection) == 0
                        ? null
                        : () => _effacer(tout: false),
                    icon: const Icon(Icons.delete_outline_rounded),
                    label: const Text('Retirer les vidéos sélectionnées'),
                  ),
                OutlinedButton.icon(
                  key: const Key('vider-videos'),
                  onPressed: _occupe || (_cache?.total ?? 0) == 0
                      ? null
                      : () => _effacer(tout: true),
                  icon: const Icon(Icons.delete_sweep_outlined),
                  label: const Text('Vider le cache vidéo'),
                ),
              ],
            ),
          ),
        ],
      ),
    ),
  );
}
