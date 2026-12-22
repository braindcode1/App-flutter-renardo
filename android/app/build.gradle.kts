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

android {
    namespace = "com.braindcode.renardeau"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = "com.braindcode.renardeau"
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

    // Vidéos de cours : un paquet à part dans le bundle Google Play, directement dedans pour un APK (qui n'a pas de paquets) :
    //   flutter build apk --android-project-arg=videosDansApk=true
    assetPacks += listOf(":videos_cours")
    if (project.hasProperty("videosDansApk")) {
        sourceSets.getByName("main").assets.srcDir("../videos_cours/src/main/assets")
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
