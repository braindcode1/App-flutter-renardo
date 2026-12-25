// Jeu 1 — La course aux étoiles : ramasse les étoiles, évite les champignons.
import { courseStudio } from '../decor-studio.js';
export default {
  id: 'course',
  async creer(api) {
    const { THREE, scene, renard, hud, COULOIRS } = api;
    await api.chargerObjets(['etoile', 'champignon'], 0.9);
    const decor = courseStudio(api);
    const bouclier = new THREE.Mesh(new THREE.SphereGeometry(.97,18,12),new THREE.MeshBasicMaterial({color:'#b8e3ff',transparent:true,opacity:.17,depthWrite:false}));
    bouclier.visible=false;scene.add(bouclier);
    renard.groupe.rotation.y = Math.PI;
    api.cadrer({ debout: [[0, 5.6, 8.4], [0, 0.2, -4]], couche: [[0, 3.4, 6.2], [0, 1.1, -5]] });
    api.jouer('Running');
    hud.vies(3);
    hud.consigne('Ramasse les étoiles ! Évite les champignons.');
    api.dire('Ramasse les étoiles et évite les champignons. Appuie sur les grosses flèches pour changer de chemin.');
    let couloir = 1;
    const gauche = () => { couloir = Math.max(0, couloir - 1); };
    const droite = () => { couloir = Math.min(2, couloir + 1); };
    api.boutons([{ html: '◀', action: gauche, touche: 'ArrowLeft' }, { html: '▶', action: droite, touche: 'ArrowRight' }]);
    api.glisser((sens) => (sens === 'gauche' ? gauche() : sens === 'droite' ? droite() : null));
    const choses = [];
    let dist = 0, prochain = 8, temps = 0, invincible = 0, score = 0, vies = 3;
    const DUREE = 60;
    const etoiles = () => (score >= 25 ? 3 : score >= 12 ? 2 : 1);
    return (dt) => {
      temps += dt;
      const dz = (7 + Math.min(temps, DUREE) * 0.09) * dt;
      dist += dz;
      decor.defiler(dz);
      invincible -= dt;
      if (dist > prochain) {
        prochain = dist + 5.5;
        const libre = api.hasard(3);
        for (let c = 0; c < 3; c++) {
          const etoile = c === libre || Math.random() < 0.35;
          if (!etoile && Math.random() < 0.35) continue;
          const o = api.copie(etoile ? 'etoile' : 'champignon');
          o.position.set(COULOIRS[c], etoile ? 0.9 : 0, -46);
          scene.add(o);
          choses.push({ o, etoile });
        }
      }
      const cible = COULOIRS[couloir];
      renard.groupe.position.x += (cible - renard.groupe.position.x) * Math.min(1, dt * 12);
      renard.groupe.rotation.z = (cible - renard.groupe.position.x) * -0.18;
      renard.groupe.visible = true; // pas de scintillement rapide lors d'une collision
      bouclier.visible=invincible>0;bouclier.position.copy(renard.groupe.position);bouclier.position.y+=.84;
      if(location.search.includes('vite'))window.__course={couloir,vies,score,bouclier:bouclier.visible};
      for (let i = choses.length - 1; i >= 0; i--) {
        const ch = choses[i];
        ch.o.position.z += dz;
        if (ch.etoile) ch.o.rotation.y += dt * 3;
        const touche = Math.abs(ch.o.position.z) < 0.7 && Math.abs(ch.o.position.x - renard.groupe.position.x) < 0.65;
        if (touche && ch.etoile) {
          hud.score(++score);
          api.etinceler(ch.o.position);
          scene.remove(ch.o); choses.splice(i, 1);
          continue;
        }
        if (touche && invincible <= 0) {
          hud.vies(--vies);
          invincible = 1.6;
          hud.bandeau('Aïe ! Un champignon !', '#C0392B');
          api.etinceler(ch.o.position, '#C0392B');
          if (vies <= 0) {
            bouclier.visible=false;
            api.jouer('Confused_Scratch');
            return api.terminer(etoiles(), `Tu as ramassé ${score} étoiles !`);
          }
        }
        if (ch.o.position.z > 7) { scene.remove(ch.o); choses.splice(i, 1); }
      }
      hud.temps(1 - temps / DUREE);
      if (temps >= DUREE) {
        bouclier.visible=false;
        api.jouer('Victory_Cheer');
        renard.groupe.rotation.y = 0;
        api.terminer(etoiles(), `Tu as ramassé ${score} étoiles !`);
      }
    };
  },
};
