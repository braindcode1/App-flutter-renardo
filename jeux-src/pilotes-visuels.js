// Accessoires visuels opt-in : uniquement les trois jeux pilotes qui les importent.
// Tous les modèles proviennent du serveur local de l'application ; aucun asset extérieur.
import { charger, normaliser } from './commun.js';

export async function modeleOfficiel(THREE, fichier, taille, { emprise = false, rotation = 0 } = {}) {
  if (!/^(aventure|circuit)\/[a-z0-9-]+$/.test(fichier)) return null;
  try {
    const glb = await charger('/3d/' + fichier + '.glb');
    glb.scene.rotation.y += rotation;
    const groupe = normaliser(glb.scene, taille, emprise);
    groupe.name = 'officiel:' + fichier;
    groupe.traverse(o => {
      if (o.isMesh && !o.isSkinnedMesh) { o.frustumCulled = true; o.receiveShadow = true; }
    });
    const mixer = glb.animations?.length ? new THREE.AnimationMixer(glb.scene) : null;
    const clips = new Map((glb.animations || []).map(x => [x.name, x]));
    let action = null;
    return {
      groupe, mixer,
      jouer(nom) {
        const clip = clips.get(nom);
        if (!mixer || !clip || action?.getClip() === clip) return;
        const prochaine = mixer.clipAction(clip).reset().play();
        if (action) action.crossFadeTo(prochaine, 0.25, false);
        action = prochaine;
      },
      maj(dt) { mixer?.update(dt); },
    };
  } catch (e) {
    console.warn('Le modèle local ' + fichier + ' manque, le décor de repli est utilisé.', e);
    return null;
  }
}

export function toile(THREE, w, h, peindre) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  peindre(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function hasardLocal(graine = 2027) {
  let n = graine >>> 0;
  return () => { n = Math.imul(n, 1664525) + 1013904223 >>> 0; return n / 4294967296; };
}

/** Fond doux en deux dimensions : aucune géométrie supplémentaire ni shader coûteux. */
export function cielDegrade(THREE, haut, bas, voiles = []) {
  return toile(THREE, 384, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, haut); g.addColorStop(1, bas);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (const [x, y, taille, couleur] of voiles) {
      const r = ctx.createRadialGradient(x*w, y*h, 0, x*w, y*h, taille*w);
      r.addColorStop(0, couleur); r.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = r; ctx.fillRect(0, 0, w, h);
    }
  });
}

const THEMES = {
  volcan: { fond: '#fff8e9', encre: '#39281e', accent: '#a94b26', progress: '#db7130', ombre: '#643522', consigne: '#442a18' },
  kart: { fond: '#effaff', encre: '#17374f', accent: '#08738b', progress: '#2a9fb5', ombre: '#174a5e', consigne: '#144055' },
  espace: { fond: '#152847', encre: '#fff8ec', accent: '#ffd36e', progress: '#eeb65b', ombre: '#071a36', consigne: '#f4db99' },
};
/** Habillage strictement local à l'URL de ce jeu, sans modifier moteur.js/index.html. */
export function themeHud(id) {
  const t = THEMES[id]; if (!t) return;
  document.body.dataset.sceneTheme = id;
  const sel = 'body[data-scene-theme="' + id + '"]';
  const style = document.createElement('style'); style.id = 'theme-scene-pilote';
  style.textContent = [
    sel + ' .pastille,' + sel + ' #question,' + sel + ' #jauge{background:' + t.fond + ';color:' + t.encre + ';border:2px solid ' + t.accent + ';box-shadow:0 5px 0 ' + t.ombre + '66}',
    sel + ' #question{text-wrap:balance}',
    id === 'espace' ? sel + ' #bas .gros.texte{white-space:nowrap}' : '',
    sel + ' #consigne{color:' + t.consigne + ';text-shadow:' + (id === 'espace' ? '0 2px 6px #000' : '0 1px 0 #fff,0 -1px 0 #fff,1px 0 0 #fff,-1px 0 0 #fff') + '}',
    sel + ' #temps,' + sel + ' #jauge i{background:' + t.progress + '}',
    sel + ' #bas .gros:focus-visible{outline:4px solid ' + t.accent + ';outline-offset:3px}',
    // Sur téléphone étroit : réponses textuelles sur deux lignes, sans couper les mots.
    '@media(max-width:440px){'+sel+' #bas .gros.texte{font-size:clamp(19px,6.1vw,27px);overflow-wrap:normal;word-break:normal;line-height:1.04}'+sel+' #bas.serre .gros.texte{font-size:clamp(16px,4.7vw,21px)}'+sel+' #question{font-size:clamp(19px,5.4vw,22px);padding:10px 12px}}',
  ].join('\n');
  document.head.append(style);
}
