// Jeu — Saute, Renardeau ! : un seul bouton, on saute par-dessus les champignons et on attrape les étoiles en l'air.
// Idée sur l'IA : une machine apprend en essayant beaucoup de fois et en corrigeant ses erreurs.
import { matiere, solPrairie, eclairage } from './decor-studio-store.js';

export default {
  id: 'saut',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    await api.chargerObjets(['etoile', 'champignon'], 0.8);
    api.foret(true);
    solPrairie(api,'#6F9B64');eclairage(api,{ciel:'#DDE8F0',sol:'#A7BD8A',soleil:'#FFF0D2',amb:1.02,key:1.62});
    // Sentier sablonneux, texture continue, balises latérales réemployées pendant la course.
    const cheminSol=scene.children.find(o=>o.isMesh&&o.geometry?.parameters?.width===4.6&&o.geometry?.parameters?.height===140);
    if(cheminSol)cheminSol.material=matiere(THREE,'#D7BA83','pierre',[2,48],.97);
    const balises=[];
    const bois=matiere(THREE,'#9B6B42','bois',[1,2]),teteMat=new THREE.MeshStandardMaterial({color:'#F4D691',roughness:.76});
    for(let i=0;i<18;i++){
      const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.065,.09,.43,8),bois),t=new THREE.Mesh(new THREE.CylinderGeometry(.10,.10,.08,12),teteMat);
      m.position.y=.215;t.position.y=.43;g.add(m,t);g.position.set(i%2?-2.34:2.34,0,-Math.floor(i/2)*5+3);scene.add(g);balises.push(g);
    }
    const repere = new THREE.Mesh(new THREE.RingGeometry(.62,.68,36),new THREE.MeshBasicMaterial({color:'#F2B33D',transparent:true,opacity:.08,depthWrite:false}));
    repere.rotation.x=-Math.PI/2;repere.position.y=.028;scene.add(repere);

    renard.groupe.rotation.y = Math.PI;
    api.cadrer({ debout: [[0, 5.6, 8.4], [0, 0.6, -4]], couche: [[0, 3.6, 6.4], [0, 1.4, -5]] });
    api.jouer('Running');
    hud.vies(3);
    hud.consigne('Saute par-dessus les champignons !');
    api.dire("Une machine apprend en essayant beaucoup de fois et en corrigeant ses erreurs. Toi aussi ! Appuie sur le gros bouton pour sauter par-dessus les champignons et attraper les étoiles.");

    // ombre ronde au sol, dessinée en code : elle rétrécit quand Renardeau monte (aide à lire le saut)
    const ombre = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: '#23324A', transparent: true, opacity: 0.32, depthWrite: false }));
    ombre.rotation.x = -Math.PI / 2;
    ombre.position.y = 0.03;
    scene.add(ombre);

    const DUREE = 60, SAUT = 0.7, HAUT = 1.6, Y_ETOILE = 2.2;
    const vitesse = (t) => 7 + 0.05 * t;                 // 7 m/s au début, 10 m/s à la fin
    const chemin = (t) => 7 * t + 0.025 * t * t;         // distance parcourue à l'instant t
    const ecart = (t) => Math.max(1.05, 1.5 - 0.45 * (t / DUREE)); // secondes entre deux rendez-vous

    // Le parcours est écrit d'avance : chaque rendez-vous est un champignon (M), un champignon suivi d'une étoile (ME)
    // ou une étoile seule (E). Deux rendez-vous sont toujours séparés d'au moins 1,05 s : on a le temps de retomber.
    const MOTIF = ['M', 'ME', 'E', 'M', 'ME', 'M', 'E', 'ME'];
    const file = [];
    let proposees = 0;
    for (let t = 3, i = 0; t <= DUREE - 1.5; t += ecart(t), i++) {
      const genre = i < 2 ? 'M' : MOTIF[(i - 2) % MOTIF.length];
      if (genre !== 'E') file.push({ etoile: false, quand: t });
      if (genre !== 'M') { file.push({ etoile: true, quand: t + (genre === 'ME' ? 0.12 : 0) }); proposees++; }
    }
    const choses = [];
    let temps = 0, score = 0, vies = 3, invincible = 0, saut = -1, envie = -1, dernierAie = -9;
    let invitation=false;
    const aide = (window.__saut = { dans: 99, enLair: false, proposees });

    const sauter = () => {
      if (api.etat.enPause || api.etat.fini) return;
      if (saut >= 0) { envie = temps; return; }          // pas de double saut : l'appui est gardé un instant pour l'atterrissage
      saut = 0;
      api.jouer('Hop_with_Arms_Raised');
    };
    api.boutons([{ html: '<b>Saute !</b>', classe: 'texte', action: sauter, touche: ' ' }]);
    const toile=document.querySelector('#scene');
    const surEcran = (e) => { if(e.target===toile) sauter(); };
    document.addEventListener('pointerdown', surEcran);
    const nbEtoiles = () => (score >= 15 ? 3 : score >= 7 ? 2 : 1);
    const finir = (gagne) => {
      document.removeEventListener('pointerdown', surEcran);
      renard.groupe.visible = true;
      renard.groupe.position.y = 0;
      ombre.scale.setScalar(1);
      if (gagne) { renard.groupe.rotation.y = 0; api.jouer('Victory_Cheer'); } else api.jouer('Confused_Scratch');
      const s = score > 1 ? 's' : '';
      api.terminer(nbEtoiles(), `Tu as attrapé ${score} étoile${s} ! Comme une machine qui apprend, chaque essai te rend meilleur.`);
    };

    const pas = (dt) => {
      temps += dt;
      invincible -= dt;
      // saut : une vraie courbe (parabole), montée puis descente
      let y = 0;
      if (saut >= 0) {
        saut += dt;
        if (saut >= SAUT) {
          saut = -1;
          if (temps - envie < 0.18) { saut = 0; envie = -1; } else api.jouer('Running');
        } else { const s = saut / SAUT; y = 4 * HAUT * s * (1 - s); }
      }
      renard.groupe.position.y = y;
      while (file.length && file[0].quand - temps < 5.5) {
        const r = file.shift();
        const o = api.copie(r.etoile ? 'etoile' : 'champignon');
        o.position.y = r.etoile ? Y_ETOILE - 0.35 : 0;
        scene.add(o);
        choses.push({ ...r, o });
      }
      aide.dans = 99;
      for (let i = choses.length - 1; i >= 0; i--) {
        const ch = choses[i];
        const z = chemin(temps) - chemin(ch.quand);
        ch.o.position.z = z;
        if (ch.etoile) ch.o.rotation.y += dt * 3;
        if (z < -0.3) aide.dans = Math.min(aide.dans, ch.quand - temps);
        if (ch.etoile && Math.abs(z) < 0.6 && y > 0.45) {
          hud.score(++score);
          api.etinceler(ch.o.position);
          scene.remove(ch.o); choses.splice(i, 1);
          continue;
        }
        if (!ch.etoile && !ch.touche && Math.abs(z) < 0.4 && y < 0.5 && invincible <= 0) {
          ch.touche = true;
          hud.vies(--vies);
          invincible = 1.5;
          dernierAie = temps;
          // l'erreur est expliquée : en train de retomber = sauté trop tôt, sinon trop tard
          const tropTot = saut > SAUT / 2;
          hud.bandeau(tropTot ? 'Aïe ! Saute un peu plus tard.' : 'Aïe ! Saute plus tôt.', '#C0392B', 1300);
          hud.consigne('Chaque essai te rend meilleur !');
          api.etinceler(ch.o.position.clone().setY(0.6), '#C0392B');
          if (vies <= 0) return finir(false);
        }
        if (z > 7) { scene.remove(ch.o); choses.splice(i, 1); }
      }
      if (dernierAie > 0 && temps - dernierAie > 4) { dernierAie = -9; hud.consigne('Saute par-dessus les champignons !'); }
      if (temps >= DUREE) finir(true);
    };

    return (dt) => {
      const avant = temps;
      // petits pas de 0,02 s : même si l'image saccade, aucun champignon ne « traverse » Renardeau
      for (let reste = dt; reste > 1e-6 && !api.etat.fini; reste -= 0.02) pas(Math.min(0.02, reste));
      const avanc=chemin(temps)-chemin(avant);api.defiler(avanc);
      for(const b of balises){b.position.z+=avanc;if(b.position.z>8)b.position.z-=45;}
      // Indice temporel discret (pas un obstacle) : un anneau se remplit à l'approche.
      const imminent=aide.dans>=0&&aide.dans<.52&&saut<0&&invincible<=0;
      repere.material.opacity=imminent?.78:.09;
      repere.scale.setScalar(imminent?1.15:1);
      if(imminent&&!invitation&&dernierAie<0){hud.consigne('Saute maintenant !');invitation=true;}
      else if(!imminent&&invitation&&dernierAie<0){hud.consigne('Saute par-dessus les champignons !');invitation=false;}

      const y = renard.groupe.position.y;
      aide.enLair = saut >= 0;
      ombre.scale.setScalar(1 - 0.35 * (y / HAUT));
      ombre.material.opacity = 0.32 - 0.14 * (y / HAUT);
      if (!api.etat.fini) renard.groupe.visible = invincible <= 0 || Math.floor(invincible * 10) % 2 === 0;
      hud.temps(1 - temps / DUREE);
    };
  },
};
