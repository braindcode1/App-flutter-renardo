// Jeu 2 — J'entraîne ma machine : une IA apprend avec des exemples (animal ou objet ?).
import { laboStudio, bacStudio } from '../decor-studio.js';
export default {
  id: 'tri',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const animaux = ['coccinelle', 'papillon', 'poisson', 'luciole'];
    const objets = ['voiture', 'crayon', 'bille', 'gobelet', 'lampion', 'domino'];
    await api.chargerObjets([...animaux, ...objets], 1.25);
    laboStudio(api,'LABO DE L’IA','#6d98aa');
    api.cadrer({ debout: [[0, 4.4, 10.5], [0, 1.2, 0]], couche: [[0, 3.2, 8], [0, 1.5, 0]] });
    renard.groupe.position.set(0, 0, -1.15);
    api.jouer('Idle_11');
    // le poussin, compagnon de Renardeau : il réagit aux réponses (on peut aussi le toucher)
    const ami = await api.animal('poussin', { taille: 0.85, position: [-1.35, 0, -1.1], tourne: 0.3, toucher: true });
    bacStudio(api,-1.5,2,'#2E8B57','ANIMAL');
    bacStudio(api,1.5,2,'#2864B7','OBJET');
    const TOTAL = 12;
    hud.jauge(`La machine apprend : 0 / ${TOTAL} exemples`, 0);
    hud.consigne('Montre à la machine : animal ou objet ?');
    api.dire('Une I.A. apprend avec des exemples. Montre-lui : est-ce un animal, ou un objet ?');
    let fait = 0, juste = 0, courant = null, vol = null;
    let commandes=[];
    // Douze exemples équilibrés, et chacun des dix modèles est rencontré.
    const suite = api.melanger([...animaux, ...api.melanger(animaux).slice(0,2), ...objets]);
    window.__tri = {exemples:suite.slice(),animaux:animaux.slice(),fait:0,actif:false};
    const suivant = () => {
      if (fait >= TOTAL) {
        api.jouer('Victory_Cheer');
        return api.terminer(juste >= 11 ? 3 : juste >= 8 ? 2 : 1, `Ta machine a appris avec ${TOTAL} exemples : ${juste} étaient justes. Une I.A. apprend comme ça !`);
      }
      const nom = suite[fait];
      const o = api.copie(nom);
      o.position.set(0, 6, 0.6);
      scene.add(o);
      courant = { o, animal: animaux.includes(nom), pret: false };
      commandes.forEach(b=>b.disabled=true);
      Object.assign(window.__tri,{fait,actif:false});
    };
    const choisir = (animal) => {
      if (!courant?.pret || vol) return;
      const ok = courant.animal === animal;
      fait++;
      commandes.forEach(b=>b.disabled=true);Object.assign(window.__tri,{fait,actif:false});
      if (ok) { hud.score(++juste); api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' }); hud.bandeau('Bien vu !', '#2E8B57', 800); }
      else { api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' }); hud.bandeau(courant.animal ? "C'était un animal" : "C'était un objet", '#C0392B', 1200); }
      ami?.reagir(ok);
      hud.jauge(`La machine apprend : ${fait} / ${TOTAL} exemples`, fait / TOTAL);
      vol = { o: courant.o, de: courant.o.position.clone(), vers: new THREE.Vector3(courant.animal ? -1.5 : 1.5, 0.5, 2), t: 0, ok };
      courant = null;
    };
    commandes = api.boutons([
      { html: '<b>Animal</b>', classe: 'texte vert', action: () => choisir(true), touche: 'ArrowLeft' },
      { html: '<b>Objet</b>', classe: 'texte bleu', action: () => choisir(false), touche: 'ArrowRight' },
    ]);
    suivant();
    return (dt) => {
      if (courant) {
        courant.o.position.y += (2.15 - courant.o.position.y) * Math.min(1, dt * 7);
        courant.o.rotation.y += dt * 1.4;
        if(!courant.pret&&courant.o.position.y<2.48){courant.pret=true;commandes.forEach(b=>b.disabled=false);window.__tri.actif=true;}
      }
      if (vol) {
        vol.t += dt * 2.2;
        const k = Math.min(1, vol.t);
        vol.o.position.lerpVectors(vol.de, vol.vers, k);
        vol.o.position.y += Math.sin(k * Math.PI) * 1.6;
        vol.o.scale.setScalar(1 - k * 0.45);
        if (k >= 1) {
          api.etinceler(vol.vers.clone().setY(1), vol.ok ? '#F2B33D' : '#C0392B');
          scene.remove(vol.o);
          vol = null;
          suivant();
        }
      }
    };
  },
};
