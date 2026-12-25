import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/progres.dart';
import '../jeux/cooperation.dart';

const _cleDuo = 'coop_v1';
const _icones = {
  'terre': Icons.eco_rounded,
  'feu': Icons.local_fire_department_rounded,
  'eau': Icons.water_drop_rounded,
  'vent': Icons.air_rounded,
  'air': Icons.auto_awesome_rounded,
  'harmonie': Icons.favorite_rounded,
};
const _couleurs = {
  'terre': Couleurs.sapin,
  'feu': Color(0xFFA53C1F),
  'eau': Couleurs.bleu,
  'vent': Color(0xFF22676C),
  'air': Couleurs.violet,
  'harmonie': Color(0xFFA33867),
};

extension ProgresDuo on Progres {
  /// Un badge de coopération n'est ni une étoile de cours ni un crédit.
  /// Ne conserve que les identifiants connus, séparés pour chaque profil.
  Set<String> badgesDuo({String? profil}) {
    final cle = Progres.cleDe(profil ?? profilActif, _cleDuo);
    final valides = {for (final m in missionsDuo) for (final n in NiveauDuo.values) m.badge(n)};
    return {for (final id in prefs.getStringList(cle) ?? const <String>[]) if (valides.contains(id)) id};
  }

  Future<bool> garderBadgeDuo(MissionDuo mission, NiveauDuo niveau, {required String profil}) async {
    if (!missionsDuo.contains(mission)) return false;
    final badges = badgesDuo(profil: profil);
    if (!badges.add(mission.badge(niveau))) return true;
    final ok = await prefs.setStringList(Progres.cleDe(profil, _cleDuo), badges.toList()..sort());
    if (ok) rafraichir();
    return ok;
  }
}

/// Point d'entrée réutilisable dans l'école, la salle de jeux et l'aventure.
class CarteCooperation extends StatelessWidget {
  const CarteCooperation({super.key, required this.progres});
  final Progres progres;

  @override
  Widget build(BuildContext context) => Material(
        color: Couleurs.sapin,
        borderRadius: BorderRadius.circular(26),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: const Key('jouer-en-famille'),
          onTap: () => EcranCooperation.ouvrir(context, progres),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(children: [
              const CircleAvatar(backgroundColor: Colors.white, foregroundColor: Couleurs.sapin, radius: 25, child: Icon(Icons.people_alt_rounded, size: 30)),
              const SizedBox(width: 14),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Les six éléments à deux', style: Theme.of(context).textTheme.titleLarge?.copyWith(color: Colors.white)),
                const Text('Toi et un adulte : résolvez des énigmes ensemble, sur ce téléphone.', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
              ])),
              const Icon(Icons.arrow_forward_rounded, color: Colors.white),
            ]),
          ),
        ),
      );
}

class EcranCooperation extends StatefulWidget {
  const EcranCooperation({super.key, required this.progres});
  final Progres progres;
  static Future<void> ouvrir(BuildContext context, Progres progres) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCooperation(progres: progres)));

  @override
  State<EcranCooperation> createState() => _EcranCooperationState();
}

class _EcranCooperationState extends State<EcranCooperation> {
  NiveauDuo niveau = NiveauDuo.decouverte;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Les six éléments à deux')),
      body: SafeArea(child: ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final badges = widget.progres.badgesDuo();
          final n = missionsDuo.where((m) => badges.contains(m.badge(niveau))).length;
          return ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 24), children: [
            Text('Jouons en famille !', style: t.headlineMedium),
            const SizedBox(height: 8),
            const Text('Vous partagez un seul écran. Le guide découvre l’indice et l’explique ; le constructeur assemble la solution. Puis vous échangez les rôles. Rien à perdre si vous vous trompez !'),
            const SizedBox(height: 12),
            Wrap(spacing: 8, runSpacing: 8, children: [
              for (final v in NiveauDuo.values)
                ChoiceChip(key: Key('duo-niveau-${v.name}'), label: Text(v.nom), selected: niveau == v, onSelected: (_) => setState(() => niveau = v)),
            ]),
            const SizedBox(height: 14),
            Text('$n sur ${missionsDuo.length} badges d’entraide dans ce parcours', style: t.titleMedium),
            const SizedBox(height: 6),
            LinearProgressIndicator(value: n / missionsDuo.length, minHeight: 8, color: Couleurs.sapin, semanticsLabel: 'Badges d’entraide : $n sur ${missionsDuo.length}'),
            const SizedBox(height: 12),
            for (final m in missionsDuo)
              Padding(padding: const EdgeInsets.only(bottom: 10), child: Card(
                margin: EdgeInsets.zero,
                color: Colors.white,
                child: ListTile(
                  key: Key('duo-${m.id}'),
                  minVerticalPadding: 14,
                  leading: CircleAvatar(radius: 24, backgroundColor: _couleurs[m.id], foregroundColor: Colors.white, child: Icon(_icones[m.id], size: 26)),
                  title: Text('${m.element} · ${m.titre}', style: t.titleMedium),
                  subtitle: Text(badges.contains(m.badge(niveau)) ? 'Badge gagné · rejouer' : 'Deux énigmes, un échange de rôles'),
                  trailing: Icon(badges.contains(m.badge(niveau)) ? Icons.check_circle_rounded : Icons.play_arrow_rounded, color: Couleurs.sapin),
                  onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPartieDuo(progres: widget.progres, mission: m, niveau: niveau))),
                ),
              )),
            const Text('Ces badges sont enregistrés pour ce profil, uniquement sur l’appareil. Aucun compte, message ni connexion.'),
          ]);
        },
      )),
    );
  }
}

class EcranPartieDuo extends StatefulWidget {
  const EcranPartieDuo({super.key, required this.progres, required this.mission, required this.niveau});
  final Progres progres;
  final MissionDuo mission;
  final NiveauDuo niveau;

  @override
  State<EcranPartieDuo> createState() => _EcranPartieDuoState();
}

class _EcranPartieDuoState extends State<EcranPartieDuo> {
  late final partie = PartieDuo(widget.mission, widget.niveau);
  late final String _profil;
  bool _enregistre = false, _ecrit = false, _revele = false;

  @override
  void initState() {
    super.initState();
    _profil = widget.progres.profilActif;
  }

  Color get _couleur => _couleurs[widget.mission.id] ?? Couleurs.sapin;

  Future<void> _garder() async {
    if (_ecrit || _enregistre) return;
    setState(() => _ecrit = true);
    var ok = false;
    try {
      ok = await widget.progres.garderBadgeDuo(widget.mission, widget.niveau, profil: _profil);
    } catch (_) {
      // Une panne de stockage ne retire pas la réussite : une nouvelle tentative reste possible.
    }
    if (mounted) setState(() { _ecrit = false; _enregistre = ok; });
  }

  void _suivante() {
    setState(() { partie.suivante(); _revele = false; });
    if (partie.complete) _garder();
  }

  @override
  Widget build(BuildContext context) {
    final e = partie.epreuve, t = Theme.of(context).textTheme;
    final guide = partie.guideAdulte ? 'Adulte' : 'Enfant';
    final constructeur = partie.guideAdulte ? 'Enfant' : 'Adulte';
    return Scaffold(
      appBar: AppBar(title: Text(widget.mission.titre)),
      body: SafeArea(child: ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 24), children: [
        Row(children: [
          CircleAvatar(backgroundColor: _couleur, foregroundColor: Colors.white, radius: 24, child: Icon(_icones[widget.mission.id], size: 26)),
          const SizedBox(width: 10),
          Expanded(child: Text('${widget.mission.element} · ${widget.niveau.nom}', style: t.titleMedium)),
        ]),
        const SizedBox(height: 8),
        LinearProgressIndicator(value: (partie.complete ? partie.epreuves.length : partie.numero + (partie.phase == PhaseDuo.reussie ? 1 : 0)) / partie.epreuves.length, minHeight: 7, color: _couleur, semanticsLabel: 'Progression des énigmes'),
        const SizedBox(height: 16),
        if (!partie.complete) ...[
          Text('Énigme ${partie.numero + 1} sur ${partie.epreuves.length}', style: t.titleMedium),
          Text(e.titre, style: t.headlineMedium),
          const SizedBox(height: 12),
        ],
        switch (partie.phase) {
          PhaseDuo.guide => _guide(e, guide, t),
          PhaseDuo.constructeur => _constructeur(e, constructeur, t),
          PhaseDuo.reussie => _reussie(e, t),
          PhaseDuo.terminee => _fin(t),
        },
      ])),
    );
  }

  Widget _boite(Widget enfant) => Container(padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: _couleur)), child: enfant);

  Widget _guide(EpreuveDuo e, String guide, TextTheme t) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('$guide : tu es le guide.', style: t.titleLarge),
        const SizedBox(height: 8),
        const Text('Passez le téléphone au guide. Le constructeur ne regarde pas encore. Le guide pourra lire ou expliquer l’indice à voix haute.'),
        const SizedBox(height: 12),
        if (!_revele)
          FilledButton.icon(key: const Key('duo-reveler'), onPressed: () => setState(() => _revele = true), icon: const Icon(Icons.visibility_rounded), label: const Text('Voir l’indice du guide'))
        else ...[
          _boite(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('Indice secret', style: t.titleMedium), const SizedBox(height: 8), Text(e.indice, style: t.bodyLarge)])),
          const SizedBox(height: 16),
          FilledButton.icon(key: const Key('duo-passer'), onPressed: () => setState(() { partie.passerAuConstructeur(); _revele = false; }), icon: const Icon(Icons.swap_horiz_rounded), label: Text(partie.guideAdulte ? 'Je passe à l’enfant' : 'Je passe à l’adulte')),
        ],
      ]);

  Widget _constructeur(EpreuveDuo e, String constructeur, TextTheme t) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('$constructeur : tu construis !', style: t.titleLarge),
        const SizedBox(height: 6),
        Text(e.consigne),
        const SizedBox(height: 8),
        Text(e.ordre ? 'L’ordre des pièces compte.' : 'L’ordre des pièces ne compte pas.'),
        const SizedBox(height: 12),
        _boite(Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text('Votre solution · ${partie.places.length}/${e.solution.length}', style: t.titleMedium),
          if (partie.places.isEmpty) const Text('Appuyez sur les pièces ci-dessous.'),
          for (final (rang, i) in partie.places.indexed)
            ListTile(
              dense: false,
              contentPadding: EdgeInsets.zero,
              leading: e.ordre ? CircleAvatar(backgroundColor: _couleur, foregroundColor: Colors.white, child: Text('${rang + 1}')) : const Icon(Icons.check_circle_outline_rounded),
              title: Text(e.choix[i]),
              trailing: IconButton(key: Key('duo-retirer-$i'), tooltip: 'Retirer ${e.choix[i]}', onPressed: () => setState(() => partie.retirer(i)), icon: const Icon(Icons.close_rounded)),
            ),
        ])),
        const SizedBox(height: 12),
        for (final (i, choix) in e.choix.indexed)
          Padding(padding: const EdgeInsets.only(bottom: 8), child: OutlinedButton(
            key: Key('duo-choix-$i'),
            style: OutlinedButton.styleFrom(minimumSize: const Size(48, 52), alignment: Alignment.centerLeft, foregroundColor: Couleurs.encre),
            onPressed: partie.places.contains(i) || partie.places.length >= e.solution.length ? null : () => setState(() => partie.ajouter(i)),
            child: Text(choix, style: t.bodyLarge),
          )),
        if (partie.essai)
          Semantics(liveRegion: true, child: const Text('Pas encore, mais vous pouvez réessayer autant que vous voulez. Discutez ensemble !', style: TextStyle(fontWeight: FontWeight.w800, color: Couleurs.encre))),
        if (partie.aide) Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: _boite(Text('Coup de pouce : ${e.aide}'))),
        Wrap(spacing: 8, runSpacing: 4, children: [
          TextButton.icon(key: const Key('duo-indice'), onPressed: () => setState(() { partie.revoirIndice(); _revele = false; }), icon: const Icon(Icons.swap_horiz_rounded), label: const Text('Repasser au guide')),
          TextButton.icon(key: const Key('duo-aide'), onPressed: () => setState(partie.demanderAide), icon: const Icon(Icons.lightbulb_outline_rounded), label: const Text('Un coup de pouce')),
          TextButton.icon(key: const Key('duo-effacer'), onPressed: partie.places.isEmpty ? null : () => setState(partie.effacer), icon: const Icon(Icons.refresh_rounded), label: const Text('Recommencer')),
        ]),
        FilledButton.icon(key: const Key('duo-valider'), onPressed: partie.places.length == e.solution.length ? () => setState(() { partie.valider(); }) : null, icon: const Icon(Icons.check_rounded), label: const Text('Vérifier ensemble')),
      ]);

  Widget _reussie(EpreuveDuo e, TextTheme t) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const Icon(Icons.stars_rounded, size: 70, color: Couleurs.sapin),
        Text('Bravo à vous deux !', style: t.headlineMedium, textAlign: TextAlign.center),
        const SizedBox(height: 12),
        _boite(Text(e.explication, style: t.bodyLarge)),
        const SizedBox(height: 16),
        FilledButton.icon(key: const Key('duo-suivante'), onPressed: _suivante, icon: Icon(partie.numero + 1 == partie.epreuves.length ? Icons.workspace_premium_rounded : Icons.swap_horiz_rounded), label: Text(partie.numero + 1 == partie.epreuves.length ? 'Recevoir votre badge' : 'Échanger les rôles')),
      ]);

  Widget _fin(TextTheme t) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const Icon(Icons.workspace_premium_rounded, size: 86, color: Couleurs.sapin),
        Text('Badge d’entraide : ${widget.mission.element}', style: t.headlineMedium, textAlign: TextAlign.center),
        const SizedBox(height: 12),
        const Text('Vous avez réussi les deux énigmes ensemble. Ce badge ne change ni les étoiles des leçons ni le classement des cartes.', textAlign: TextAlign.center),
        const SizedBox(height: 16),
        if (_ecrit) const Center(child: CircularProgressIndicator()) else if (!_enregistre) ...[
          const Text('Le badge n’a pas encore pu être enregistré sur cet appareil.'),
          TextButton(key: const Key('duo-reessayer'), onPressed: _garder, child: const Text('Réessayer l’enregistrement')),
        ] else const Text('Badge enregistré !', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800, color: Couleurs.sapin)),
        const SizedBox(height: 12),
        FilledButton(key: const Key('duo-retour'), onPressed: _ecrit ? null : () => Navigator.of(context).pop(), child: const Text('Choisir une autre mission')),
      ]);
}
