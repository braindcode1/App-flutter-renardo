import java.util.Properties

plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

// Clé d'envoi Google Play : android/key.properties (jamais commité, écrit par la CI depuis les secrets).
val cleProps = Properties()
val cleFichier = rootProject.file("key.properties")
if (cleFichier.exists()) cleFichier.inputStream().use { cleProps.load(it) }

// Google Play : 500 Mo pour le cœur, 1,5 Go de plus par paquet de médias (docs/TAILLE-APPLICATION.md). Dans le .aab seulement :
// l'APK de test garde tout. Les fichiers gardent leur chemin, le code les lit comme avant (rootBundle, AssetSource).
val enPaquet = gradle.startParameter.taskNames.any { it.contains("bundle", ignoreCase = true) }
val dossiersEnPaquet = listOf("voix", "3d")
val sourcePaquet = rootProject.file("medias/src/main/assets/flutter_assets/assets")

android {
    if (enPaquet) assetPacks += ":medias"
    namespace = "com.braindcode.renardeau.payant"
    compileSdk = 37 // flutter_local_notifications et androidx.core 1.19 l’exigent ; targetSdk inchangé
    ndkVersion = flutter.ndkVersion

    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = "com.braindcode.renardeau.payant"
        // You can update the following values to match your application needs.
        // For more information, see: https://flutter.dev/to/review-gradle-config.
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        // Uses the version code from pubspec.yaml. When using split APKs, 1000 * ABI_VERSION
        // is added automatically by Flutter. (https://developer.android.com/studio/build/configure-apk-splits#configure-APK-versions)
        // You can force using the value of versionCode by specifying the `-P force-version-code-ignoring-abi=true`
        // flag during build.
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    // Deux versions du même code : README, « Avec ou sans Internet ».
    flavorDimensions += "connexion"
    productFlavors {
        create("internet") {
            dimension = "connexion"
            manifestPlaceholders["nom"] = "L'école de Riko"
        }
        create("horsligne") {
            dimension = "connexion"
            applicationIdSuffix = ".horsligne" // les deux versions s'installent côte à côte pour les comparer
            manifestPlaceholders["nom"] = "L'école de Riko sans Internet"
        }
    }

    signingConfigs {
        if (cleFichier.exists()) {
            create("release") {
                keyAlias = cleProps["keyAlias"] as String
                keyPassword = cleProps["keyPassword"] as String
                storeFile = file(cleProps["storeFile"] as String)
                storePassword = cleProps["storePassword"] as String
            }
        }
    }

    buildTypes {
        release {
            // Sans clé (poste de développement, PR) : signature de débogage, APK de test seulement.
            signingConfig = signingConfigs.getByName(if (cleFichier.exists()) "release" else "debug")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}

if (enPaquet) {
    // Flutter range tous les médias dans le cœur : on déplace les dossiers lourds dans le paquet.
    val copies = tasks.matching { it.name.startsWith("copyFlutterAssets") }
    copies.configureEach {
        doLast {
            sourcePaquet.deleteRecursively()
            for (racine in outputs.files.files.map { it.resolve("flutter_assets/assets") }.filter { it.isDirectory }) {
                for (nom in dossiersEnPaquet) {
                    val de = racine.resolve(nom)
                    check(de.isDirectory) { "dossier absent : $de" }
                    check(de.copyRecursively(sourcePaquet.resolve(nom), overwrite = true) && de.deleteRecursively()) { "déplacement incomplet : $de" }
                }
            }
        }
    }
    tasks.matching { it.name.contains("assetPack", ignoreCase = true) }.configureEach { dependsOn(copies) }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5")
}
