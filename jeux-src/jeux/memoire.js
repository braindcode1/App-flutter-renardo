// Jeu — Les lampions magiques : répète la suite. Une machine garde en mémoire ce qu'on lui montre, dans l'ordre.
import { jardinDesLampions, enseigne } from '../decor-studio.js';
export default {
  id: 'memoire',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    await api.chargerObjets(['lampion'], 0.95);
    jardinDesLampions(api);
    api.cadrer({ debout: [[0, 4.6, 10.3], [0, 1.75, 0]], couche: [[0, 3.2, 8.4], [0, 1.2, 0]] });
    renard.groupe.position.set(0, 0, -1.9);
    api.jouer('Idle_11');

    // halo lumineux dessiné en code (dégradé rond)
    const toile = document.createElement('canvas');
    toile.width = toile.height = 128;
    const c = toile.getContext('2d');
    const d = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    d.addColorStop(0, 'rgba(255,255,255,1)');
    d.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    d.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = d;
    c.fillRect(0, 0, 128, 128);
    const lueur = new THREE.CanvasTexture(toile);

    // quatre lampions en arc, chacun sur un socle de couleur (pour les distinguer)
    const COULEURS = [['#E8731A', 'orange'], ['#2E8B57', 'vert'], ['#2864B7', 'bleu'], ['#7754BC', 'violet']];
    const PLACES = [[-1.95, 1.0], [-0.65, 1.9], [0.65, 1.9], [1.95, 1.0]];
    const H_SOCLE = 0.22;
    const lampes = COULEURS.map(([couleur, nom], i) => {
      const g = new THREE.Group();
      const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, H_SOCLE, 28), new THREE.MeshLambertMaterial({ color: couleur }));
      socle.position.y = H_SOCLE / 2;
      socle.castShadow = socle.receiveShadow = true;
      g.add(socle);
      const lampion = api.copie('lampion');
      lampion.position.y = H_SOCLE;
      g.add(lampion);
      g.position.set(PLACES[i][0], 0, PLACES[i][1]);
      scene.add(g);
      enseigne(THREE,scene,String(i+1),PLACES[i][0],.17,PLACES[i][1]+.53,.39,.2,couleur);
      // halo et anneau de lumière : hors du groupe, pour ne pas agrandir la zone de toucher
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueur, color: '#FFD24A', transparent: true, opacity: 0, depthWrite: false }));
      halo.position.set(PLACES[i][0], H_SOCLE + 0.5, PLACES[i][1]);
      scene.add(halo);
      const anneau = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.7, 32), new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0, depthWrite: false }));
      anneau.rotation.x = -Math.PI / 2;
      anneau.position.set(PLACES[i][0], 0.03, PLACES[i][1]);
      scene.add(anneau);
      const l = { g, lampion, halo, anneau, couleur, nom, feu: 1, duree: 0.5 };
      api.touchable(g, () => toucher(i));
      return l;
    });

    const MANCHES = 5; // suites de 2 à 6 lampions
    let suite = [], pos = 0, manches = 0, vies = 3, phase = 'pause';
    hud.vies(vies);
    hud.temps(0);
    hud.consigne('Regarde bien…');
    api.boutons([]);
    api.dire('Une machine garde en mémoire ce qu\'on lui montre, dans l\'ordre. Toi aussi ! Regarde bien les lampions, puis touche-les dans le même ordre.');

    const allumer = (i, duree = 0.5) => {
      const l = lampes[i];
      l.feu = 0;
      l.duree = duree;
      api.etinceler(new THREE.Vector3(PLACES[i][0], H_SOCLE + 0.9, PLACES[i][1]), l.couleur);
    };
    const ajouter = () => {
      let n;
      do { n = api.hasard(4); } while (n === suite[suite.length - 1]);
      suite.push(n);
    };
    const montrer = async () => {
      phase = 'montre';
      pos = 0;
      hud.consigne('Regarde bien…');
      api.jouer('Talk_with_Right_Hand_Open');
      await api.attendre(0.7);
      for (const i of suite) {
        allumer(i, 0.6);
        await api.attendre(0.85);
      }
      if (api.etat.fini) return;
      api.jouer('Listening_Gesture');
      hud.consigne(`À toi ! Touche les ${suite.length} lampions dans l'ordre.`);
      hud.bandeau('À toi !', '#2864B7', 700);
      phase = 'joue';
    };
    const finir = () => {
      phase = 'fini';
      hud.consigne('');
      const etoiles = manches >= MANCHES ? 3 : manches >= 3 ? 2 : 1;
      api.jouer(manches >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const debut = manches === 0 ? 'Bien essayé !' : manches === 1 ? 'Tu as retenu 1 suite de lampions !' : `Tu as retenu ${manches} suites de lampions !`;
      api.terminer(etoiles, `${debut} Une machine aussi garde en mémoire ce qu'on lui montre, dans l'ordre.`);
    };
    async function toucher(i) {
      if (phase !== 'joue') return; // pendant la démonstration, les touchers sont ignorés
      const attendu = suite[pos];
      if (i === attendu) {
        allumer(i, 0.4);
        pos++;
        if (pos < suite.length) { hud.consigne(`À toi ! ${pos} / ${suite.length} lampions retrouvés.`);return; }
        phase = 'pause';
        manches++;
        hud.score(manches);
        hud.temps(manches / MANCHES);
        hud.bandeau(manches >= MANCHES ? 'Super mémoire !' : 'Bravo !', '#2E8B57', 1000);
        api.jouer('Hop_with_Arms_Raised');
        await api.attendre(1.3);
        if (manches >= MANCHES) return finir();
        ajouter();
        montrer();
      } else {
        phase = 'pause';
        vies--;
        hud.vies(vies);
        api.jouer('Confused_Scratch');
        if (vies <= 0) {
          hud.bandeau(`C'était le lampion ${lampes[attendu].nom}`, '#C0392B', 1500);
          await api.attendre(1.5);
          return finir();
        }
        hud.bandeau(`C'était le ${lampes[attendu].nom}. Regarde encore !`, '#C0392B', 1700);
        hud.consigne('Regarde encore…');
        api.dire(`C'était le lampion ${lampes[attendu].nom}. Regarde encore.`);
        await api.attendre(1.9);
        montrer(); // la même suite est remontrée
      }
    }

    // pour le test automatique : état du jeu et position des lampions à l'écran
    window.__memoire = () => ({
      phase, pos, suite: [...suite],
      points: lampes.map((l) => {
        const p = new THREE.Vector3(l.g.position.x, H_SOCLE + 0.4, l.g.position.z).project(camera);
        return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight];
      }),
    });

    ajouter();
    ajouter();
    api.apres(2.2, montrer);

    let t = 0;
    return (dt) => {
      t += dt;
      lampes.forEach((l, i) => {
        if (l.feu < 1) l.feu = Math.min(1, l.feu + dt / l.duree);
        const k = Math.sin(l.feu * Math.PI); // 0 → 1 → 0
        l.lampion.position.y = H_SOCLE + 0.42 * k;
        l.lampion.scale.setScalar(1 + 0.3 * k);
        l.lampion.rotation.y = Math.sin(t * 1.3 + i) * 0.25 + k * 0.6;
        l.halo.position.y = H_SOCLE + 0.5 + 0.5 * k;
        l.halo.scale.setScalar(1.3 + 1.3 * k);
        l.halo.material.opacity = Math.min(1, 1.3 * k);
        l.anneau.material.opacity = 0.85 * k;
        l.anneau.scale.setScalar(1 + 0.2 * k);
      });
    };
  },
};
