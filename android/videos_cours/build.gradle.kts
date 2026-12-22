// Les vidéos de cours, à part de l'application : Google Play limite la taille du module principal d'un bundle.
// « install-time » : les vidéos arrivent avec l'application, elles se lisent sans connexion comme les autres fichiers.
plugins {
    id("com.android.asset-pack")
}

assetPack {
    packName.set("videos_cours")
    dynamicDelivery {
        deliveryType.set("install-time")
    }
}
