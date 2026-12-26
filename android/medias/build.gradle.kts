// Le paquet de médias de Google Play : installé en même temps que l'application, il ne compte pas dans ses 500 Mo.
// Règle et mode d'emploi : docs/TAILLE-APPLICATION.md. Les fichiers arrivent ici pendant la construction (android/app/build.gradle.kts).
plugins {
    id("com.android.asset-pack")
}

assetPack {
    packName.set("medias")
    dynamicDelivery {
        deliveryType.set("install-time")
    }
}
