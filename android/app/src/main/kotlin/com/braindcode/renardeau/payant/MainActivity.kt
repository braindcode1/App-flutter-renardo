package com.braindcode.renardeau.payant

import android.view.WindowManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        // l'écran reste allumé pendant une vidéo de cours (lib/widgets/video_cours.dart)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "renardeau/ecran").setMethodCallHandler { appel, retour ->
            if (appel.method == "garder") {
                if (appel.arguments == true) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                retour.success(null)
            } else {
                retour.notImplemented()
            }
        }
    }
}
