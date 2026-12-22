import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/painting.dart' show Color;
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_timezone/flutter_timezone.dart';
import 'package:timezone/data/latest_all.dart' as tzdata;
import 'package:timezone/timezone.dart' as tz;

import '../data/contenu.dart';
import '../data/defi.dart';
import '../data/progres.dart';

/// Un texte de notification : titre et message.
typedef TexteRappel = ({String titre, String texte});

/// Ce que Renardeau dit à 17 h. Le jour même, il nomme la leçon et le jeu du défi ; les jours suivants, une des
/// phrases ci-dessous (le défi de demain n'est tiré que demain). Jamais de reproche : une invitation.
abstract final class TextesRappel {
  static TexteRappel duJour(Defi d, int serie) => (
    titre: 'Renardeau t\'attend pour le défi du jour 🦊',
    texte:
        'Aujourd\'hui : la leçon « ${d.lecon.titre} », puis le jeu « ${d.jeu.titre} ». '
        '${serie > 0 ? 'Déjà $serie jour${serie > 1 ? 's' : ''} de suite, bravo !' : '1 jour, 1 leçon, 1 jeu : on y va ?'}',
  );

  static const suivants = <TexteRappel>[
    (titre: 'C\'est l\'heure du défi avec Renardeau ! 🦊', texte: 'Une petite leçon, puis un jeu : 1 jour, 1 leçon, 1 jeu. Tu viens ?'),
    (titre: 'Renardeau a préparé ton défi ⭐', texte: 'Une leçon surprise et un jeu t\'attendent. À faire avec un adulte à côté de toi.'),
    (titre: 'Psst… c\'est Renardeau ! 🦊', texte: 'Ta série de défis continue ? Une leçon, un jeu, et une étoile de plus.'),
    (titre: 'Le défi du jour est prêt ! 🎲', texte: 'Apprends quelque chose de nouveau, puis amuse-toi : Renardeau t\'attend dans Ma classe.'),
    (titre: 'Renardeau a une idée pour toi 💡', texte: 'Dix minutes pour une leçon, cinq pour un jeu. C\'est parti ?'),
    (titre: 'Ding ! Défi du jour 🔔', texte: 'Renardeau a sorti ton cahier et ton jeu préféré. On fait le défi ensemble ?'),
  ];
}

/// Rappels du défi, programmés dans le téléphone (aucun serveur). Activés par un adulte dans l'espace Parents ou
/// depuis la carte du défi, après la porte parentale.
abstract final class Rappels {
  /// Faux dans les tests : aucun appel au téléphone.
  static bool actif = !kIsWeb;
  static const heure = 17;
  static const _premierId = 1700; // 1700 à 1706 : aujourd'hui et les six jours suivants
  static final _plugin = FlutterLocalNotificationsPlugin();
  static bool _pret = false;
  static Timer? _attente;

  static NotificationDetails _details(TexteRappel t) => NotificationDetails(
    android: AndroidNotificationDetails(
      'defi_du_jour',
      'Défi du jour',
      channelDescription: 'Le rappel de Renardeau à 17 h : 1 jour, 1 leçon, 1 jeu.',
      importance: Importance.defaultImportance,
      priority: Priority.defaultPriority,
      icon: 'ic_stat_defi',
      color: Color(0xFFE8731A),
      largeIcon: const DrawableResourceAndroidBitmap('renardeau_notif'),
      styleInformation: BigPictureStyleInformation(
        const DrawableResourceAndroidBitmap('defi_banniere'),
        largeIcon: const DrawableResourceAndroidBitmap('renardeau_notif'),
        hideExpandedLargeIcon: true,
        contentTitle: t.titre,
        summaryText: t.texte,
      ),
      category: AndroidNotificationCategory.reminder,
    ),
    iOS: const DarwinNotificationDetails(),
  );

  static Future<void> _preparer() async {
    if (_pret) return;
    tzdata.initializeTimeZones();
    try {
      tz.setLocalLocation(tz.getLocation((await FlutterTimezone.getLocalTimezone()).identifier));
    } catch (_) {
      tz.setLocalLocation(tz.getLocation('Europe/Paris'));
    }
    await _plugin.initialize(
      settings: const InitializationSettings(
        android: AndroidInitializationSettings('ic_stat_defi'),
        iOS: DarwinInitializationSettings(requestAlertPermission: false, requestBadgePermission: false, requestSoundPermission: false),
      ),
    );
    _pret = true;
  }

  /// Demande l'autorisation d'afficher des notifications. Vrai si elle est donnée.
  static Future<bool> autoriser() async {
    if (!actif) return true;
    await _preparer();
    final android = _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
    if (android != null) return await android.requestNotificationsPermission() ?? false;
    final ios = _plugin.resolvePlatformSpecificImplementation<IOSFlutterLocalNotificationsPlugin>();
    return await ios?.requestPermissions(alert: true, sound: true) ?? false;
  }

  /// Les sept prochains rappels de 17 h ; celui d'aujourd'hui est sauté si le défi est déjà réussi ou l'heure passée.
  static List<(int, DateTime, TexteRappel)> programme(Contenu c, Progres p, DateTime maintenant) {
    final defi = Defi.duJour(c, p);
    return [
      for (var i = 0; i < 7; i++)
        if (i > 0 || (!p.defiReussi && maintenant.hour < heure))
          (
            i,
            DateTime(maintenant.year, maintenant.month, maintenant.day + i, heure),
            i == 0 ? TextesRappel.duJour(defi, p.serieDefis) : TextesRappel.suivants[(maintenant.day + i) % TextesRappel.suivants.length],
          ),
    ];
  }

  /// Reprogramme les rappels (au démarrage et à chaque progrès), ou les retire si le rappel est coupé.
  static void suivre(Contenu c, Progres p) {
    if (!actif) return;
    void maj() {
      _attente?.cancel();
      _attente = Timer(const Duration(seconds: 1), () => unawaited(planifier(c, p)));
    }

    p.addListener(maj);
    maj();
  }

  static Future<void> planifier(Contenu c, Progres p) async {
    if (!actif) return;
    try {
      await _preparer();
      for (var i = 0; i < 7; i++) {
        await _plugin.cancel(id: _premierId + i);
      }
      if (!p.rappelDefi) return;
      final maintenant = DateTime.now();
      for (final (i, quand, t) in programme(c, p, maintenant)) {
        await _plugin.zonedSchedule(
          id: _premierId + i,
          scheduledDate: tz.TZDateTime(tz.local, quand.year, quand.month, quand.day, heure),
          notificationDetails: _details(t),
          androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
          title: t.titre,
          body: t.texte,
          payload: 'defi',
        );
      }
    } catch (e) {
      debugPrint('Rappels du défi : $e');
    }
  }
}
