// Les images transparentes de l'application (/images/<nom>.webp) posées dans la scène, toujours face à l'enfant.
// Tant qu'une image manque, un jeton rond de couleur, avec le nom écrit dessus, la remplace : le jeu reste jouable.
/** `liste` : [[nom du fichier, texte du jeton, couleur], …]. Renvoie `{ poser(nom, taille), vignette(nom) }`. */
export async function chargerJetons(api, liste) {
  const { THREE } = api;
  const jeton = (texte, couleur) => {
    const t = document.createElement('canvas'); t.width = t.height = 256;
    const x = t.getContext('2d');
    x.fillStyle = couleur; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.fill();
    x.lineWidth = 12; x.strokeStyle = '#FFF8EC'; x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let c = 66;
    do x.font = `800 ${c -= 2}px Baloo2, system-ui, sans-serif`; while (c > 20 && x.measureText(texte).width > 200);
    x.fillText(texte, 128, 134);
    return new THREE.CanvasTexture(t);
  };
  const chargeur = new THREE.TextureLoader(), matieres = {}, images = new Set();
  await Promise.all(liste.map(async ([nom, texte, couleur]) => {
    const image = await new Promise((ok) => {
      const trop = setTimeout(() => ok(null), 5000);
      const dire = (t) => { clearTimeout(trop); ok(t); };
      chargeur.load(`/images/${nom}.webp`, dire, undefined, () => dire(null));
    });
    if (image) images.add(nom);
    const map = image || jeton(texte, couleur);
    map.colorSpace = THREE.SRGBColorSpace;
    matieres[nom] = new THREE.SpriteMaterial({ map, transparent: true, alphaTest: 0.05 });
  }));
  return {
    /** Un panneau transparent, posé sur ses pieds (l'origine est en bas, au milieu). */
    poser(nom, taille) {
      const s = new THREE.Sprite(matieres[nom]);
      s.center.set(0.5, 0);
      s.scale.set(taille, taille, 1);
      return s;
    },
    /** La même image pour un bouton (rien si elle manque : le nom écrit suffit). */
    vignette: (nom) => (images.has(nom) ? `<img src="/images/${nom}.webp" alt="" draggable="false">` : ''),
  };
}

/**
 * Cadre la scène à toutes les tailles d'écran. Tenu couché, le panneau prend la droite : l'image glisse vers la gauche,
 * sans être déformée (décalage de l'objectif). `vue` : { debout, couche }, chacun [cible, direction, largeur utile en mètres].
 */
export function cadrerScene(api, vue) {
  const { THREE, camera } = api;
  const faire = () => {
    const l = innerWidth, h = innerHeight, couche = l > h, [cible, direction, largeur] = couche ? vue.couche : vue.debout;
    // debout, toute la largeur est à la scène ; couché, 44 %, et jamais plus haut que l'écran
    const d = couche ? Math.max(largeur * 1.12 * (h / (0.44 * l)), largeur * 1.12) : Math.max(largeur * 0.9 * (h / l), largeur * 1.7);
    const place = new THREE.Vector3(...direction).setLength(d).add(new THREE.Vector3(...cible));
    if (couche) camera.setViewOffset(l, h, 0.27 * l, 0, l, h); else camera.clearViewOffset();
    api.cadrer({ debout: [place.toArray(), cible], couche: [place.toArray(), cible] });
  };
  addEventListener('resize', faire);
  faire();
}
