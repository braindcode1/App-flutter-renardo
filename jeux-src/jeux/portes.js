// Jeu 3 — Les portes du vrai et du faux : les phrases du livre (api.config.questions).
export default {
  id: 'portes',
  async creer(api) {
    const { THREE, scene, renard, hud, COULOIRS } = api;
    const questions = api.config.questions || [];
    api.foret(true);
    renard.groupe.rotation.y = Math.PI;
    api.cadrer({ debout: [[0, 5.6, 8.4], [0, 0.2, -4]], couche: [[0, 3.4, 6.2], [0, 1.1, -5]] });
    api.jouer('Running');
    let couloir = 1;
    api.boutons([
      { html: '<b>Vrai</b>', classe: 'texte vert', action: () => { couloir = 0; }, touche: 'ArrowLeft' },
      { html: '<b>Faux</b>', classe: 'texte rouge', action: () => { couloir = 2; }, touche: 'ArrowRight' },
    ]);
    const porte = (x, couleur, mot) => {
      const g = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: couleur });
      for (const dx of [-0.6, 0.6]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 0.18), mat);
        p.position.set(dx, 1.45, 0);
        p.castShadow = true;
        g.add(p);
      }
      const toile = document.createElement('canvas');
      toile.width = 256; toile.height = 112;
      const c = toile.getContext('2d');
      c.fillStyle = couleur; c.fillRect(0, 0, 256, 112);
      c.fillStyle = '#fff'; c.font = '800 72px Baloo2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(mot, 128, 60);
      const haut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.2), [mat, mat, mat, mat, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(toile) }), mat]);
      haut.position.y = 3.1;
      g.add(haut);
      g.position.x = x;
      scene.add(g);
      return g;
    };
    const vrai = porte(COULOIRS[0], '#2E8B57', 'VRAI');
    const faux = porte(COULOIRS[2], '#C0392B', 'FAUX');
    let n = -1, z = 0, attente = 0, juste = 0, passe = false;
    const poser = () => {
      n++;
      if (n >= questions.length) {
        api.jouer('Victory_Cheer');
        renard.groupe.rotation.y = 0;
        vrai.visible = faux.visible = false;
        hud.question(null);
        return api.terminer(juste === questions.length ? 3 : juste >= questions.length - 2 ? 2 : 1, `${juste} bonnes réponses sur ${questions.length} !`);
      }
      z = -46; passe = false; couloir = 1;
      hud.question(questions[n].phrase);
      hud.consigne(`Question ${n + 1} / ${questions.length}`);
      hud.temps(1 - n / questions.length);
      api.dire(questions[n].phrase);
    };
    poser();
    return (dt) => {
      if (attente > 0) { attente -= dt; if (attente <= 0) { api.jouer('Running'); poser(); } return; }
      const dz = 6.2 * dt;
      api.defiler(dz);
      z += dz;
      vrai.position.z = faux.position.z = z;
      renard.groupe.position.x += (COULOIRS[couloir] - renard.groupe.position.x) * Math.min(1, dt * 10);
      if (!passe && z >= -0.2) {
        passe = true;
        // sans choix (couloir du milieu), la question est comptée fausse
        const rep = couloir === 0 ? true : couloir === 2 ? false : null;
        const ok = rep === questions[n].vrai;
        if (ok) { hud.score(++juste); api.etinceler(renard.groupe.position.clone().setY(1.4)); hud.bandeau('Bravo !', '#2E8B57'); api.jouer('Hop_with_Arms_Raised'); }
        else { hud.bandeau(`La bonne réponse : ${questions[n].vrai ? 'vrai' : 'faux'}`, '#C0392B', 1700); api.jouer('Confused_Scratch'); }
        attente = ok ? 1.1 : 1.9;
        vrai.position.z = faux.position.z = 30;
      }
    };
  },
};
