import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/atelier.dart';
import '../data/progres.dart';
import '../jeux/serveur.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/voix.dart';

/// Renardeau parle : son image officielle et une bulle (lue à voix haute si
/// la lecture automatique est activée).
class _Renardeau extends StatelessWidget {
  const _Renardeau(this.texte, {required this.pose, this.couleur = Couleurs.violet});
  final String texte, pose;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
        Flotte(amplitude: 4, child: Renardeau(pose, hauteur: 96)),
        const SizedBox(width: 6),
        // pas de « ! » ou de « ? » seul en début de ligne
        Expanded(child: Bulle(texte.replaceAll(' !', '\u00a0!').replaceAll(' ?', '\u00a0?'), couleur: couleur, taille: 17)),
      ]);
}

void _lire(Progres progres, String texte) {
  if (progres.lectureAuto) Voix.instance.dire(texte);
}

// =====================================================================================
// L'atelier : créer un jeu, et la liste « Mes jeux »
// =====================================================================================

/// « Mon atelier de jeux » : l'enfant fabrique un petit jeu pour un parent ou
/// un copain, sur le même téléphone. Tout reste sur l'appareil.
class Atelier extends StatefulWidget {
  const Atelier({super.key, required this.progres});
  final Progres progres;
  @override
  State<Atelier> createState() => _AtelierState();
}

class _AtelierState extends State<Atelier> {
  MesJeux? mesJeux;
  static const _intro = 'Ici, c\'est toi qui fabriques le jeu ! Ensuite, tu le donnes à quelqu\'un.';

  @override
  void initState() {
    super.initState();
    MesJeux.charger().then((m) {
      if (mounted) setState(() => mesJeux = m);
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire(widget.progres, _intro));
  }

  @override
  void dispose() {
    Voix.instance.arreter();
    super.dispose();
  }

  Future<void> _creer({JeuCree? jeu}) async {
    final m = mesJeux!;
    if (jeu == null && m.plein) {
      const texte = 'Tu as déjà ${Limites.jeux} jeux. Supprime un jeu pour en fabriquer un nouveau.';
      _lire(widget.progres, texte);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text(texte)));
      return;
    }
    await Voix.instance.arreter();
    if (!mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => CreerJeu(progres: widget.progres, mesJeux: m, jeu: jeu)));
  }

  Future<void> _supprimer(JeuCree jeu) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Couleurs.creme,
        title: const Text('Supprimer ce jeu ?'),
        content: Text('Le jeu « ${jeu.titre} » sera effacé pour toujours.'),
        actions: [
          TextButton(key: const Key('garder'), onPressed: () => Navigator.of(context).pop(false), child: const Text('Non, je le garde', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
          FilledButton(
            key: const Key('confirmer-suppression'),
            style: FilledButton.styleFrom(backgroundColor: Couleurs.rouge),
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Oui, supprimer'),
          ),
        ],
      ),
    );
    if (ok ?? false) await mesJeux!.supprimer(jeu.id);
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final m = mesJeux;
    return Scaffold(
      appBar: AppBar(title: const Text('Mon atelier de jeux')),
      body: m == null
          ? const Center(child: CircularProgressIndicator())
          : ListenableBuilder(
              listenable: m,
              builder: (context, _) {
                final jeux = m.jeux;
                return Colonne(child: ListView(
                  padding: const EdgeInsets.fromLTRB(18, 6, 18, 28),
                  children: [
                    const _Renardeau(_intro, pose: 'eleve-tablette'),
                    const SizedBox(height: 14),
                    GrosBouton(key: const Key('creer-jeu'), texte: 'Créer un nouveau jeu', icone: Icons.add_circle_rounded, couleur: Couleurs.violet, onTap: _creer),
                    const SizedBox(height: 18),
                    Row(children: [
                      Expanded(child: Text('Mes jeux', style: t.headlineSmall)),
                      Pastille('${jeux.length} / ${Limites.jeux}', couleur: Couleurs.violet),
                    ]),
                    const SizedBox(height: 10),
                    if (jeux.isEmpty)
                      const Invitation(pose: 'applaudit', titre: 'Ton premier jeu t\'attend', texte: 'Tu n\'as pas encore de jeu. Appuie sur le gros bouton violet pour commencer !', couleur: Couleurs.violet)
                    else
                      for (final j in jeux.reversed) ...[
                        _CarteMonJeu(
                          key: Key('mon-jeu-${j.id}'),
                          jeu: j,
                          onJouer: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranJeuAtelier(jeu: j, progres: widget.progres))),
                          onDonner: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => InviterJoueur(jeu: j, progres: widget.progres))),
                          onModifier: () => _creer(jeu: j),
                          onSupprimer: () => _supprimer(j),
                        ),
                        const SizedBox(height: 12),
                      ],
                    const SizedBox(height: 8),
                    const Text(
                      'Tes jeux restent sur ce téléphone. Ils ne donnent pas d\'étoiles : c\'est pour le plaisir de créer !',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
                    ),
                  ],
                ));
              },
            ),
    );
  }
}

class _CarteMonJeu extends StatelessWidget {
  const _CarteMonJeu({super.key, required this.jeu, required this.onJouer, required this.onDonner, required this.onModifier, required this.onSupprimer});
  final JeuCree jeu;
  final VoidCallback onJouer, onDonner, onModifier, onSupprimer;
  @override
  Widget build(BuildContext context) {
    final n = jeu.questions.length;
    return Carte(
      bord: Couleurs.violet,
      padding: const EdgeInsets.all(12),
      child: Column(children: [
        Row(children: [
          ClipRRect(borderRadius: BorderRadius.circular(16), child: Image.asset(couvertureDe(jeu.image).chemin, width: 76, height: 76, fit: BoxFit.cover)),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(jeu.titre, style: Theme.of(context).textTheme.titleLarge),
              Text('${jeu.modele.nom} · $n ${jeu.modele == ModeleJeu.ordre ? 'étapes' : 'questions'}', style: const TextStyle(fontWeight: FontWeight.w700, color: Couleurs.violet)),
            ]),
          ),
          IconButton(key: Key('modifier-${jeu.id}'), tooltip: 'Modifier', iconSize: 30, icon: const Icon(Icons.edit_rounded, color: Couleurs.bleu), onPressed: onModifier),
          IconButton(key: Key('supprimer-${jeu.id}'), tooltip: 'Supprimer', iconSize: 30, icon: const Icon(Icons.delete_rounded, color: Couleurs.rouge), onPressed: onSupprimer),
        ]),
        const SizedBox(height: 8),
        Row(children: [
          Expanded(child: GrosBouton(key: Key('jouer-${jeu.id}'), texte: 'Tester', icone: Icons.play_arrow_rounded, couleur: Couleurs.vert, hauteur: 56, onTap: onJouer)),
          const SizedBox(width: 10),
          Expanded(child: GrosBouton(key: Key('donner-${jeu.id}'), texte: 'Donner', icone: Icons.card_giftcard_rounded, couleur: Couleurs.orange, hauteur: 56, onTap: onDonner)),
        ]),
      ]),
    );
  }
}

// =====================================================================================
// Créer (ou modifier) un jeu : une étape par écran
// =====================================================================================

/// Exemples gris dans les champs vides, pour donner des idées.
const _exemplesTitre = {ModeleJeu.vraiFaux: 'Vrai ou faux de la forêt', ModeleJeu.quiz: 'Le quiz des animaux', ModeleJeu.ordre: 'Ma journée'};
const _exemplesVraiFaux = ['En hiver, il peut neiger.', 'Les poissons vivent dans l\'eau.', 'Un chat a six pattes.', 'Le soleil se lève le matin.', 'Les vaches pondent des œufs.', 'Il y a quatre saisons.'];
const _exemplesQuiz = [
  ('Combien de pattes a une araignée ?', '8', '6', '4'),
  ('Quelle saison vient après l\'été ?', 'L\'automne', 'Le printemps', 'L\'hiver'),
  ('De quelle couleur est une banane mûre ?', 'Jaune', 'Bleue', 'Rouge'),
  ('Quel animal fait « meuh » ?', 'La vache', 'Le chat', 'Le canard'),
  ('Combien font 2 + 3 ?', '5', '4', '6'),
  ('Où vit un poisson ?', 'Dans l\'eau', 'Dans un arbre', 'Dans le sable'),
];
const _exemplesOrdre = ['Je me réveille', 'Je m\'habille', 'Je vais à l\'école', 'Je goûte', 'Je me couche'];

class CreerJeu extends StatefulWidget {
  const CreerJeu({super.key, required this.progres, required this.mesJeux, this.jeu});
  final Progres progres;
  final MesJeux mesJeux;

  /// Jeu à modifier ; null pour un nouveau jeu.
  final JeuCree? jeu;
  @override
  State<CreerJeu> createState() => _CreerJeuState();
}

class _CreerJeuState extends State<CreerJeu> {
  late final JeuCree jeu = widget.jeu?.copie() ?? JeuCree(id: MesJeux.nouvelId(), modele: ModeleJeu.vraiFaux);
  late bool modeleChoisi = widget.jeu != null;
  int etape = 0;
  bool erreurs = false;
  String? alerte;
  late final titre = TextEditingController(text: jeu.titre);
  final _champs = <QuestionJeu, Map<String, TextEditingController>>{};

  static const total = 5;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire(widget.progres, _consigne));
  }

  @override
  void dispose() {
    titre.dispose();
    for (final m in _champs.values) {
      for (final c in m.values) {
        c.dispose();
      }
    }
    Voix.instance.arreter();
    super.dispose();
  }

  TextEditingController _champ(QuestionJeu q, String nom, String valeur) => _champs.putIfAbsent(q, () => {}).putIfAbsent(nom, () => TextEditingController(text: valeur));

  String get _consigne => switch (etape) {
        0 => 'Quel jeu veux-tu fabriquer ? Choisis un modèle.',
        1 => 'Choisis une image pour la couverture de ton jeu.',
        2 => 'Trouve un titre court pour ton jeu.',
        3 => switch (jeu.modele) {
            ModeleJeu.vraiFaux => 'Écris tes phrases. Pour chacune, dis si elle est vraie ou fausse. Vérifie avec un adulte !',
            ModeleJeu.quiz => 'Écris tes questions, la bonne réponse et deux mauvaises. Vérifie avec un adulte !',
            ModeleJeu.ordre => 'Écris les étapes dans le bon ordre : la première en haut. Vérifie avec un adulte !',
          },
        _ => 'Bravo, ton jeu est prêt ! Teste-le, puis donne-le à quelqu\'un.',
      };

  String get _pose => const ['reflechit', 'eleve-tablette', 'dictee', 'tableau', 'eleve-trophee'][etape];

  void _aller(int e) {
    setState(() {
      etape = e;
      erreurs = false;
      alerte = null;
    });
    _lire(widget.progres, _consigne);
  }

  void _choisirModele(ModeleJeu m) {
    setState(() {
      if (m != jeu.modele) {
        jeu.modele = m;
        while (jeu.questions.length < m.minimum) {
          jeu.questions.add(QuestionJeu());
        }
        while (jeu.questions.length > m.maximum) {
          jeu.questions.removeLast();
        }
      }
      modeleChoisi = true;
    });
    _aller(1);
  }

  /// Vérifie l'étape avant de passer à la suivante.
  Future<void> _suivant() async {
    switch (etape) {
      case 0:
        if (!modeleChoisi) {
          setState(() => alerte = 'Touche un des trois modèles.');
          return;
        }
        _aller(1);
      case 1:
        _aller(2);
      case 2:
        jeu.titre = titre.text;
        if (erreurTitre(jeu.titre) != null) {
          setState(() => erreurs = true);
          return;
        }
        _aller(3);
      case 3:
        final probleme = erreurQuestions(jeu);
        final vides = jeu.questions.any((q) => erreursQuestion(jeu.modele, q).isNotEmpty);
        if (probleme != null || vides) {
          final texte = probleme ?? 'Il manque quelque chose. Regarde les cases en rouge.';
          setState(() {
            erreurs = true;
            alerte = texte;
          });
          _lire(widget.progres, texte);
          return;
        }
        jeu.titre = JeuCree.propre(jeu.titre, Limites.titre);
        if (!await widget.mesJeux.enregistrer(jeu)) {
          setState(() => alerte = 'Tu as déjà ${Limites.jeux} jeux. Supprime un jeu pour en garder un nouveau.');
          return;
        }
        _aller(4);
    }
  }

  void _retour() {
    if (etape > 0 && etape < 4) {
      if (etape == 2) jeu.titre = titre.text;
      _aller(etape - 1);
    } else {
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final couleur = const [Couleurs.violet, Couleurs.bleu, Couleurs.orange, Couleurs.sapin, Couleurs.vert][etape];
    return PopScope(
      canPop: etape == 0 || etape == 4,
      onPopInvokedWithResult: (fait, _) {
        if (!fait) _retour();
      },
      child: Scaffold(
        appBar: AppBar(
          leading: IconButton(key: const Key('retour'), tooltip: 'Retour', icon: const Icon(Icons.arrow_back_rounded), onPressed: _retour),
          title: Text(widget.jeu == null ? 'Je crée mon jeu' : 'Je modifie mon jeu'),
        ),
        body: SafeArea(
          child: Column(children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 0, 18, 8),
              child: Row(children: [
                for (var k = 0; k < total; k++)
                  Expanded(
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 300),
                      height: k == etape ? 12 : 8,
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      decoration: BoxDecoration(color: k <= etape ? couleur : Colors.black12, borderRadius: BorderRadius.circular(8)),
                    ),
                  ),
              ]),
            ),
            Expanded(
              child: ListView(
                key: ValueKey('etape-$etape'),
                padding: const EdgeInsets.fromLTRB(18, 4, 18, 18),
                children: [
                  _Renardeau(_consigne, pose: _pose, couleur: couleur),
                  const SizedBox(height: 14),
                  ...switch (etape) {
                    0 => _modeles(),
                    1 => _couvertures(),
                    2 => _titre(),
                    3 => _questions(),
                    _ => _fin(),
                  },
                ],
              ),
            ),
            if (alerte != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 6, 18, 0),
                child: Text(alerte!, key: const Key('alerte'), textAlign: TextAlign.center, style: const TextStyle(color: Couleurs.rouge, fontWeight: FontWeight.w800, fontSize: 16)),
              ),
            if (etape < 4)
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 4, 18, 12),
                child: SizedBox(
                  width: double.infinity,
                  child: GrosBouton(
                    key: const Key('suivant'),
                    texte: etape == 3 ? 'Mon jeu est fini !' : 'Suivant',
                    icone: etape == 3 ? Icons.check_circle_rounded : Icons.arrow_forward_rounded,
                    couleur: couleur,
                    onTap: _suivant,
                  ),
                ),
              ),
          ]),
        ),
      ),
    );
  }

  // ---- a. le modèle
  List<Widget> _modeles() => [
        for (final (m, icone, couleur) in const [
          (ModeleJeu.vraiFaux, Icons.thumbs_up_down_rounded, Couleurs.vert),
          (ModeleJeu.quiz, Icons.quiz_rounded, Couleurs.bleu),
          (ModeleJeu.ordre, Icons.format_list_numbered_rounded, Couleurs.orange),
        ]) ...[
          Semantics(
            selected: modeleChoisi && jeu.modele == m,
            child: Carte(
              key: Key('modele-${m.id}'),
              bord: modeleChoisi && jeu.modele == m ? Couleurs.encre : couleur,
              couleur: modeleChoisi && jeu.modele == m ? couleur.withValues(alpha: .14) : Colors.white,
              onTap: () => _choisirModele(m),
              child: Row(children: [
                Container(padding: const EdgeInsets.all(12), decoration: BoxDecoration(color: couleur, shape: BoxShape.circle), child: Icon(icone, color: Colors.white, size: 38)),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(m.nom, style: Theme.of(context).textTheme.titleLarge!.copyWith(color: couleur)),
                    Text(m.explication, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                  ]),
                ),
                if (modeleChoisi && jeu.modele == m) const Icon(Icons.check_circle_rounded, color: Couleurs.encre, size: 32),
              ]),
            ),
          ),
          const SizedBox(height: 12),
        ],
      ];

  // ---- b. la couverture
  List<Widget> _couvertures() {
    final familles = <String>{for (final c in couvertures) c.famille};
    return [
      for (final f in familles) ...[
        Padding(padding: const EdgeInsets.only(top: 6, bottom: 8), child: Text(f, style: Theme.of(context).textTheme.titleLarge)),
        GridView.count(
          crossAxisCount: 3,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: .8,
          children: [
            for (final c in couvertures.where((c) => c.famille == f))
              Semantics(
                button: true,
                selected: jeu.image == c.image,
                label: c.nom,
                child: GestureDetector(
                  key: Key('couverture-${c.image}'),
                  onTap: () => setState(() => jeu.image = c.image),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: jeu.image == c.image ? Couleurs.bleu : Colors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: jeu.image == c.image ? Couleurs.bleu : Colors.black12, width: 2),
                    ),
                    child: Column(children: [
                      Expanded(
                        child: Stack(fit: StackFit.expand, children: [
                          ClipRRect(borderRadius: BorderRadius.circular(14), child: Image.asset(c.chemin, fit: BoxFit.cover)),
                          if (jeu.image == c.image) const Align(alignment: Alignment.topRight, child: Padding(padding: EdgeInsets.all(4), child: Icon(Icons.check_circle_rounded, color: Colors.white, size: 30))),
                        ]),
                      ),
                      Padding(
                        padding: const EdgeInsets.only(top: 2),
                        child: Text(c.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: jeu.image == c.image ? Colors.white : Couleurs.encre)),
                      ),
                    ]),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
      ],
    ];
  }

  // ---- c. le titre
  List<Widget> _titre() => [
        Center(child: ClipRRect(borderRadius: BorderRadius.circular(20), child: Image.asset(couvertureDe(jeu.image).chemin, width: 150, height: 150, fit: BoxFit.cover))),
        const SizedBox(height: 14),
        _ChampTexte(
          cle: const Key('titre'),
          controleur: titre,
          max: Limites.titre,
          exemple: _exemplesTitre[jeu.modele]!,
          etiquette: 'Le titre de mon jeu',
          erreur: erreurs ? erreurTitre(titre.text) : null,
          grand: true,
          onChanged: (v) {
            jeu.titre = v;
            if (erreurs) setState(() {});
          },
        ),
      ];

  // ---- c. les questions
  List<Widget> _questions() {
    final m = jeu.modele;
    final mot = m == ModeleJeu.ordre ? 'Étape' : (m == ModeleJeu.vraiFaux ? 'Phrase' : 'Question');
    return [
      for (final (i, q) in jeu.questions.indexed) ...[
        _blocQuestion(i, q, mot),
        const SizedBox(height: 12),
      ],
      if (jeu.questions.length < m.maximum)
        OutlinedButton.icon(
          key: const Key('ajouter-question'),
          style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(56), side: const BorderSide(color: Couleurs.sapin, width: 2.5), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))),
          onPressed: () => setState(() => jeu.questions.add(QuestionJeu())),
          icon: const Icon(Icons.add_rounded, color: Couleurs.sapin, size: 30),
          label: Text('Ajouter une ${m == ModeleJeu.ordre ? 'étape' : (m == ModeleJeu.vraiFaux ? 'phrase' : 'question')}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.sapin)),
        ),
      Padding(
        padding: const EdgeInsets.only(top: 8),
        child: Text('De ${m.minimum} à ${m.maximum} ${m == ModeleJeu.ordre ? 'étapes' : (m == ModeleJeu.vraiFaux ? 'phrases' : 'questions')}.', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700)),
      ),
    ];
  }

  Widget _blocQuestion(int i, QuestionJeu q, String mot) {
    final m = jeu.modele;
    final e = erreurs ? erreursQuestion(m, q) : const <String, String>{};
    return Carte(
      key: Key('question-$i'),
      bord: e.isEmpty ? Couleurs.sapin.withValues(alpha: .5) : Couleurs.rouge,
      padding: const EdgeInsets.fromLTRB(14, 8, 8, 12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          Expanded(child: Text('$mot ${i + 1}', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Couleurs.sapin))),
          if (jeu.questions.length > m.minimum)
            IconButton(
              key: Key('enlever-$i'),
              tooltip: 'Enlever',
              icon: const Icon(Icons.remove_circle_rounded, color: Couleurs.rouge, size: 30),
              onPressed: () => setState(() {
                jeu.questions.removeAt(i);
                _champs.remove(q);
              }),
            ),
        ]),
        const SizedBox(height: 4),
        _ChampTexte(
          cle: Key('q$i-texte'),
          controleur: _champ(q, 'texte', q.texte),
          max: m == ModeleJeu.ordre ? Limites.reponse : Limites.question,
          exemple: switch (m) {
            ModeleJeu.vraiFaux => _exemplesVraiFaux[i % _exemplesVraiFaux.length],
            ModeleJeu.quiz => _exemplesQuiz[i % _exemplesQuiz.length].$1,
            ModeleJeu.ordre => _exemplesOrdre[i % _exemplesOrdre.length],
          },
          erreur: e['texte'],
          onChanged: (v) {
            q.texte = v;
            if (erreurs) setState(() {});
          },
        ),
        if (m == ModeleJeu.vraiFaux) ...[
          const SizedBox(height: 6),
          Row(children: [
            for (final (vrai, nom, couleur) in const [(true, 'Vrai', Couleurs.vert), (false, 'Faux', Couleurs.rouge)]) ...[
              Expanded(
                child: Semantics(
                  selected: q.vrai == vrai,
                  child: _Choix(
                    cle: Key('q$i-${vrai ? 'vrai' : 'faux'}'),
                    texte: nom,
                    couleur: couleur,
                    choisi: q.vrai == vrai,
                    onTap: () => setState(() => q.vrai = vrai),
                  ),
                ),
              ),
              if (vrai) const SizedBox(width: 10),
            ],
          ]),
          if (e['vrai'] != null) Padding(padding: const EdgeInsets.only(top: 4, left: 6), child: Text(e['vrai']!, style: const TextStyle(color: Couleurs.rouge, fontWeight: FontWeight.w800))),
        ],
        if (m == ModeleJeu.quiz) ...[
          const SizedBox(height: 6),
          _ChampTexte(
            cle: Key('q$i-bonne'),
            controleur: _champ(q, 'bonne', q.bonne),
            max: Limites.reponse,
            exemple: _exemplesQuiz[i % _exemplesQuiz.length].$2,
            etiquette: 'La bonne réponse',
            couleur: Couleurs.vert,
            erreur: e['bonne'],
            onChanged: (v) {
              q.bonne = v;
              if (erreurs) setState(() {});
            },
          ),
          for (var k = 0; k < 2; k++) ...[
            const SizedBox(height: 6),
            _ChampTexte(
              cle: Key('q$i-mauvaise$k'),
              controleur: _champ(q, 'mauvaise$k', q.mauvaises[k]),
              max: Limites.reponse,
              exemple: k == 0 ? _exemplesQuiz[i % _exemplesQuiz.length].$3 : _exemplesQuiz[i % _exemplesQuiz.length].$4,
              etiquette: 'Une mauvaise réponse',
              couleur: Couleurs.rouge,
              erreur: e['mauvaise$k'],
              onChanged: (v) {
                q.mauvaises[k] = v;
                if (erreurs) setState(() {});
              },
            ),
          ],
        ],
      ]),
    );
  }

  // ---- d. tester et donner
  List<Widget> _fin() => [
        Center(
          child: Column(children: [
            ClipRRect(borderRadius: BorderRadius.circular(20), child: Image.asset(couvertureDe(jeu.image).chemin, width: 140, height: 140, fit: BoxFit.cover)),
            const SizedBox(height: 8),
            Text(jeu.titre, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall),
            Text(jeu.modele.nom, style: const TextStyle(fontWeight: FontWeight.w800, color: Couleurs.violet)),
          ]),
        ),
        const SizedBox(height: 16),
        GrosBouton(
          key: const Key('tester'),
          texte: 'Tester mon jeu',
          icone: Icons.play_arrow_rounded,
          couleur: Couleurs.vert,
          onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranJeuAtelier(jeu: jeu, progres: widget.progres))),
        ),
        const SizedBox(height: 8),
        GrosBouton(
          key: const Key('donner'),
          texte: 'Donner mon jeu à quelqu\'un',
          icone: Icons.card_giftcard_rounded,
          couleur: Couleurs.orange,
          onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => InviterJoueur(jeu: jeu, progres: widget.progres))),
        ),
        const SizedBox(height: 8),
        GrosBouton(key: const Key('fini'), texte: 'Retour à l\'atelier', icone: Icons.home_rounded, couleur: Couleurs.encre, hauteur: 56, onTap: () => Navigator.of(context).pop()),
      ];
}

/// Un champ de texte pour petites mains : grand, avec un exemple gris et une limite.
class _ChampTexte extends StatelessWidget {
  const _ChampTexte({
    required this.cle,
    required this.controleur,
    required this.max,
    required this.exemple,
    required this.onChanged,
    this.etiquette,
    this.erreur,
    this.couleur = Couleurs.sapin,
    this.grand = false,
  });
  final Key cle;
  final TextEditingController controleur;
  final int max;
  final String exemple;
  final String? etiquette, erreur;
  final Color couleur;
  final bool grand;
  final ValueChanged<String> onChanged;
  @override
  Widget build(BuildContext context) {
    OutlineInputBorder bord(Color c) => OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: c, width: 2.5));
    return TextField(
      key: cle,
      controller: controleur,
      maxLength: max,
      maxLines: null,
      textCapitalization: TextCapitalization.sentences,
      inputFormatters: [LengthLimitingTextInputFormatter(max), FilteringTextInputFormatter.deny(RegExp(r'[\n\r]'))],
      style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: grand ? 24 : 19),
      decoration: InputDecoration(
        labelText: etiquette,
        // l'étiquette reste en haut : l'exemple gris se voit tout de suite
        floatingLabelBehavior: FloatingLabelBehavior.always,
        labelStyle: TextStyle(color: couleur, fontWeight: FontWeight.w800),
        hintText: exemple,
        hintStyle: const TextStyle(color: Colors.black38),
        errorText: erreur,
        errorStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
        filled: true,
        fillColor: Colors.white,
        border: bord(couleur),
        enabledBorder: bord(couleur.withValues(alpha: .6)),
        focusedBorder: bord(couleur),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      ),
      onChanged: onChanged,
    );
  }
}

class _Choix extends StatelessWidget {
  const _Choix({required this.cle, required this.texte, required this.couleur, required this.choisi, required this.onTap});
  final Key cle;
  final String texte;
  final Color couleur;
  final bool choisi;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        key: cle,
        color: choisi ? couleur : Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18), side: BorderSide(color: couleur, width: 2.5)),
        child: InkWell(
          customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          onTap: onTap,
          child: SizedBox(
            height: 54,
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              if (choisi) const Padding(padding: EdgeInsets.only(right: 6), child: Icon(Icons.check_rounded, color: Colors.white, size: 26)),
              Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, color: choisi ? Colors.white : couleur)),
            ]),
          ),
        ),
      );
}

// =====================================================================================
// Donner son jeu : « Passe le téléphone à … », puis la partie
// =====================================================================================

class InviterJoueur extends StatefulWidget {
  const InviterJoueur({super.key, required this.jeu, required this.progres});
  final JeuCree jeu;
  final Progres progres;
  @override
  State<InviterJoueur> createState() => _InviterJoueurState();
}

class _InviterJoueurState extends State<InviterJoueur> {
  /// À qui le téléphone est passé (aucun prénom n'est demandé ni gardé).
  String? pour;
  static const _qui = 'À qui veux-tu donner ton jeu ?';
  static const _choix = [
    ('parent', 'Un parent', 'à ton parent', 'famille'),
    ('copain', 'Un copain, une copine', 'à ton copain ou ta copine', 'applaudit'),
    ('famille', 'Quelqu\'un de ma famille', 'à quelqu\'un de ta famille', 'eleve-marche'),
  ];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire(widget.progres, _qui));
  }

  @override
  void dispose() {
    Voix.instance.arreter();
    super.dispose();
  }

  String get _passe => 'Passe le téléphone ${_choix.firstWhere((c) => c.$1 == pour).$3} !';
  String get _bonjour => 'Bonjour ! Voici le jeu « ${widget.jeu.titre} ». Il a été fabriqué pour toi. Amuse-toi bien !';

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Donner mon jeu')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(18, 6, 18, 24),
          children: pour == null
              ? [
                  const _Renardeau(_qui, pose: 'famille', couleur: Couleurs.orange),
                  const SizedBox(height: 16),
                  for (final (id, nom, _, pose) in _choix) ...[
                    Carte(
                      key: Key('pour-$id'),
                      bord: Couleurs.orange,
                      onTap: () {
                        setState(() => pour = id);
                        if (widget.progres.lectureAuto) Voix.instance.direClip('atelier-$id');
                      },
                      child: Row(children: [
                        Renardeau(pose, hauteur: 70),
                        const SizedBox(width: 12),
                        Expanded(child: Text(nom, style: t.titleLarge)),
                        const Icon(Icons.chevron_right_rounded, color: Couleurs.orange, size: 40),
                      ]),
                    ),
                    const SizedBox(height: 12),
                  ],
                ]
              : [
                  Entree(child: Text(_passe, key: const Key('passe-telephone'), textAlign: TextAlign.center, style: t.headlineMedium!.copyWith(color: Couleurs.orange))),
                  const SizedBox(height: 12),
                  const Icon(Icons.phone_android_rounded, size: 64, color: Couleurs.encre),
                  const SizedBox(height: 12),
                  Center(child: ClipRRect(borderRadius: BorderRadius.circular(20), child: Image.asset(couvertureDe(widget.jeu.image).chemin, width: 150, height: 150, fit: BoxFit.cover))),
                  const SizedBox(height: 14),
                  _Renardeau(_bonjour, pose: 'applaudit', couleur: Couleurs.vert),
                  const SizedBox(height: 18),
                  GrosBouton(
                    key: const Key('je-joue'),
                    texte: 'C\'est moi, je joue !',
                    icone: Icons.play_arrow_rounded,
                    couleur: Couleurs.vert,
                    onTap: () => Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranJeuAtelier(jeu: widget.jeu, progres: widget.progres))),
                  ),
                ],
        ),
      ),
    );
  }
}

/// La partie : le jeu 3D générique de l'atelier (jeux-src/jeux/atelier.js),
/// servi par le petit serveur local avec le jeu de l'enfant comme config.
/// Rien n'est noté : ni étoiles, ni record, ni leçon.
class EcranJeuAtelier extends StatefulWidget {
  const EcranJeuAtelier({super.key, required this.jeu, required this.progres});
  final JeuCree jeu;
  final Progres progres;

  /// Coupé dans les tests (pas de WebView).
  static bool actif = true;
  @override
  State<EcranJeuAtelier> createState() => _EcranJeuAtelierState();
}

class _EcranJeuAtelierState extends State<EcranJeuAtelier> {
  ServeurJeux? serveur;
  WebViewController? web;
  bool erreur = false;

  @override
  void initState() {
    super.initState();
    if (EcranJeuAtelier.actif) _lancer();
  }

  Future<void> _lancer() async {
    try {
      final s = await ServeurJeux.demarrer(widget.jeu.config());
      final c = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(const Color(0xFFBFE6FF))
        ..addJavaScriptChannel('Renardeau', onMessageReceived: (m) => recevoir(m.message))
        // le jeu ne quitte jamais l'application : toute autre adresse est refusée
        ..setNavigationDelegate(NavigationDelegate(onNavigationRequest: (r) => r.url.startsWith('http://127.0.0.1:') ? NavigationDecision.navigate : NavigationDecision.prevent));
      await c.loadRequest(s.adresse('atelier'));
      if (!mounted) {
        await s.arreter();
        return;
      }
      setState(() {
        serveur = s;
        web = c;
      });
    } catch (_) {
      if (mounted) setState(() => erreur = true);
    }
  }

  /// Message envoyé par le jeu : une phrase à lire, la fin de partie, une erreur.
  @visibleForTesting
  Future<void> recevoir(String message) async {
    final Map<String, dynamic> m;
    try {
      m = jsonDecode(message) as Map<String, dynamic>;
    } catch (_) {
      return;
    }
    switch (m['type']) {
      case 'dire':
        if (widget.progres.lectureAuto) Voix.instance.reagir('${m['texte']}');
      case 'erreur':
        if (mounted) setState(() => erreur = true);
      case 'fin':
        if (mounted) await _fin('${m['phrase'] ?? ''}');
    }
  }

  Future<void> _fin(String phrase) async {
    HapticFeedback.mediumImpact();
    final rejouer = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (context) => Center(
        child: Entree(
          echelle: .5,
          child: Material(
            color: Colors.white,
            borderRadius: BorderRadius.circular(30),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 18),
              child: SizedBox(
                width: 310,
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  const Renardeau('applaudit', hauteur: 140),
                  Text('Fin du jeu !', key: const Key('fin-atelier'), style: Theme.of(context).textTheme.headlineMedium),
                  const SizedBox(height: 6),
                  Text(phrase, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5)),
                  const SizedBox(height: 12),
                  SizedBox(width: double.infinity, child: GrosBouton(key: const Key('rejouer'), texte: 'Rejouer', icone: Icons.replay_rounded, couleur: Couleurs.vert, onTap: () => Navigator.of(context).pop(true))),
                  const SizedBox(height: 4),
                  SizedBox(width: double.infinity, child: GrosBouton(key: const Key('quitter-jeu'), texte: 'Retour', icone: Icons.home_rounded, couleur: Couleurs.encre, hauteur: 56, onTap: () => Navigator.of(context).pop(false))),
                ]),
              ),
            ),
          ),
        ),
      ),
    );
    await Voix.instance.arreter();
    if (!mounted) return;
    if (rejouer ?? false) {
      await web?.reload();
    } else {
      Navigator.of(context).pop();
    }
  }

  @override
  void dispose() {
    serveur?.arreter();
    Voix.instance.arreter();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFBFE6FF),
        body: Stack(children: [
          if (web != null) Positioned.fill(child: SafeArea(child: WebViewWidget(controller: web!))),
          if (web == null)
            Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Flotte(child: Renardeau(erreur ? 'erreur' : 'eleve-tablette', hauteur: 190)),
                  const SizedBox(height: 12),
                  Bulle(erreur ? 'Oups, ce jeu ne se lance pas sur cet appareil.' : 'Voici le jeu « ${widget.jeu.titre} » !', couleur: Couleurs.violet),
                ]),
              ),
            ),
          SafeArea(
            child: Align(
              alignment: Alignment.topRight,
              child: Padding(
                padding: const EdgeInsets.only(top: 52, right: 10),
                child: Material(
                  color: Colors.white,
                  shape: const CircleBorder(),
                  elevation: 3,
                  child: IconButton(key: const Key('fermer-jeu'), tooltip: 'Quitter le jeu', iconSize: 30, icon: const Icon(Icons.close_rounded, color: Couleurs.encre), onPressed: () => Navigator.of(context).pop()),
                ),
              ),
            ),
          ),
        ]),
      );
}
