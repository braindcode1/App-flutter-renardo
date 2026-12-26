// jeux/derniere-etoile.js
// Jeu — La dernière étoile (logique, après la leçon « Choisir une bonne stratégie »).
// Jeu de Nim contre la souris : chacun son tour, on prend 1, 2 ou 3 étoiles ; celui qui prend la dernière gagne.
// Manches 1 et 2 : on essaie, on observe (la souris joue au hasard, sauf à la fin où elle prend tout ce qui reste).
// Ensuite Renardeau montre la stratégie : laisser 4 étoiles (ou 8) à l'autre. Le code calcule le bon coup à chaque tour.
// Pas de chrono, pas de vies. Les étoiles sont l'objet officiel « etoile » ; le plateau est dessiné en code.
const MANCHES = 6;
const ANIMAL = 'la souris';
const IDEE = "Une stratégie, c'est un plan qu'on choisit pour réussir, au lieu de jouer au hasard.";

export default {
  id: 'derniere-etoile',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 5.2, 10.5], [0, 0.9, 0.6]], couche: [[0, 4.2, 11], [0, 1.0, 0.4]] });
    await api.chargerObjets(['etoile'], 0.55);

    // plateau vert sapin, bordé d'or
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.1, 2.3), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    plateau.position.set(0, 0.05, 2.95);
    plateau.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.06, 2.45), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    bord.position.set(0, 0.03, 2.95);
    scene.add(bord, plateau);
    // Douze petits clous de bordure dorés.
    const clous=[];for(let i=0;i<6;i++)for(let z of [1.84,4.06]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.025,8),new THREE.MeshBasicMaterial({color:'#f9d984'}));a.position.set(-1.9+i*.76,.108,z);scene.add(a);clous.push(a);}

    // Renardeau à gauche, la souris à droite, tournés vers le plateau
    renard.groupe.position.set(-1.9, 0, -0.8);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.3;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('souris', { taille: 1.0, position: [1.9, 0, -0.8], tourne: -0.3 });

    const pl = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;
    const etoiles = [];
    let manche = -1, n = 0, gagnees = 0, ouvert = false, fini = false, coup = 0, phase2 = false,indices=0,indiceCoup=-1;
    let btns = [];

    const exposer = () => {
      window.__derniere = { ouvert, fini, manche, reste: n, conseil: n % 4 || 1, coup, gagnees,indices,clous:clous.length };
    };

    /** Pose `nb` étoiles sur le plateau, en deux rangées centrées. */
    const poserEtoiles = (nb) => {
      for (const e of etoiles) scene.remove(e);
      etoiles.length = 0;
      const r1 = Math.ceil(nb / 2);
      for (let i = 0; i < nb; i++) {
        const rang = i < r1 ? 0 : 1;
        const j = rang ? i - r1 : i;
        const c = rang ? nb - r1 : r1;
        const e = api.copie('etoile');
        e.position.set((j - (c - 1) / 2) * 0.7, 0.1, rang ? 3.5 : 2.4);
        e.rotation.y = i * 0.4;
        e.scale.setScalar(0.01);
        scene.add(e);
        api.tween(e.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
        etoiles.push(e);
      }
    };

    /** Une étoile s'envole vers celui qui l'a prise. */
    const voler = async (e, parEnfant) => {
      api.etinceler(e.position.clone().setY(0.5), parEnfant ? '#E8731A' : '#7754BC');
      await Promise.all([
        api.tween(e.position, { x: parEnfant ? -1.9 : 1.9, y: 1.9, z: -0.5 }, 0.55, 'entreeSortie'),
        api.tween(e.scale, { x: 0.3, y: 0.3, z: 0.3 }, 0.55, 'sortie'),
      ]);
      scene.remove(e);
    };

    const prendre = async (k, parEnfant) => {
      const pris = etoiles.splice(etoiles.length - k, k);
      n -= k;
      exposer();
      await Promise.all(pris.map((e, i) => api.attendre(i * 0.12).then(() => voler(e, parEnfant))));
    };

    const griser = (oui) => { for (const b of btns) b.style.opacity = oui ? '0.45' : '1'; };

    const tourEnfant = (prisParAnimal) => {
      if (fini) return;
      const choix = n >= 3 ? '1, 2 ou 3' : n === 2 ? '1 ou 2' : '1';
      const debut = prisParAnimal ? `La souris en a pris ${prisParAnimal}. ` : '';
      hud.question(`${debut}Il reste ${pl(n, 'étoile')}. À toi : prends-en ${choix}.`);
      api.dire(`À toi ! Il reste ${pl(n, 'étoile')}.`);
      const couleurs = ['', 'vert', 'bleu'];
      const liste = [];
      for (let k = 1; k <= Math.min(3, n); k++) {
        liste.push({ html: `<span style="font-size:clamp(15px,4.6vw,23px)">Prendre ${k}</span>`, classe: `${couleurs[k - 1]} texte`, action: () => choisir(k), touche: String(k) });
      }
      if(phase2)liste.push({html:'<span style="font-size:13px">Indice</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceCoup===coup)return;indiceCoup=coup;indices++;const r=n%4;const texte=r?`Garde un multiple de 4 pour la souris : prends ${r}.`:'Il reste un multiple de 4. Choisis et observe le tour suivant.';hud.question(texte);api.dire(texte);exposer();}});
      btns = api.boutons(liste);
      griser(false);
      ouvert = true;
      coup++;
      exposer();
    };

    const choisir = async (k) => {
      if (!ouvert || fini || k > n) return;
      ouvert = false;
      griser(true);
      exposer();
      const avant = n;
      await prendre(k, true);
      if (n === 0) return finManche(true);
      let attente = 0.7;
      if (phase2 && avant % 4 !== 0 && n % 4 !== 0) {
        // le bon coup existait : on l'explique, sans gronder
        const bon = avant % 4;
        const t = `Astuce : en prenant ${bon}, tu laissais ${avant - bon} étoiles à la souris.`;
        hud.question(t);
        api.dire(t);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        attente = 3.2;
      } else if (phase2 && n % 4 === 0) {
        const t = `Bien vu : tu laisses ${n} étoiles à la souris !`;
        hud.question(t);
        api.dire(t);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        attente = 1.8;
      } else {
        hud.question(`Il reste ${pl(n, 'étoile')}.`);
      }
      await api.attendre(attente);
      tourAnimal();
    };

    const tourAnimal = async () => {
      if (fini) return;
      hud.question(`Il reste ${pl(n, 'étoile')}. La souris réfléchit…`);
      await api.attendre(1.0);
      // la souris joue au hasard, mais prend tout s'il reste 3 étoiles ou moins
      const k = n <= 3 ? n : 1 + api.hasard(3);
      ami?.jouer('Saut');
      await prendre(k, false);
      if (n === 0) return finManche(false);
      await api.attendre(0.5);
      tourEnfant(k);
    };

    const finManche = async (gagne) => {
      ouvert = false;
      griser(true);
      exposer();
      hud.temps((manche + 1) / MANCHES);
      let t;
      if (gagne) {
        hud.score(++gagnees);
        hud.bandeau('Bravo !', '#2E8B57', 1200);
        t = phase2 ? 'Tu as pris la dernière étoile ! Ta stratégie marche.' : 'Tu as pris la dernière étoile !';
        api.etinceler(new THREE.Vector3(-1.9, 1.8, -0.5));
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
      } else {
        hud.bandeau('La souris gagne', '#7754BC', 1400);
        t = phase2
          ? 'La souris a pris la dernière étoile. Astuce : laisse-lui 4 étoiles, ou 8.'
          : 'La souris a pris la dernière étoile. On observe et on essaie encore !';
        api.jouer('Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
      }
      hud.question(t);
      api.dire(t);
      await api.attendre(gagne ? 2.4 : 3.4);
      if (manche === 1) await expliquer();
      nouvelleManche();
    };

    /** Après deux manches d'essai, Renardeau montre la stratégie des multiples de 4. */
    const expliquer = async () => {
      hud.consigne("L'astuce de Riko");
      poserEtoiles(4);
      const lignes = [
        ["J'ai observé et j'ai trouvé une stratégie : laisse 4 étoiles à la souris !", 4.5],
        ['Si elle en prend 1, tu prends les 3 dernières. Si elle en prend 2, tu prends les 2 dernières. Si elle en prend 3, tu prends la dernière.', 7.5],
        ["Avec 5 étoiles devant toi, prends-en 1 : il en reste 4. Avec 8, c'est pareil : tu laisses 8, puis 4.", 6.5],
        ['Dans la leçon, on prenait 1 ou 2 et on laissait 3. Ici, on peut prendre 3 : on laisse 4.', 5.5],
      ];
      const gestes = ['Talk_with_Hands_Open', 'Talk_with_Left_Hand_Raised', 'Talk_with_Right_Hand_Open', 'Talk_with_Hands_Open'];
      for (let i = 0; i < lignes.length; i++) {
        hud.question(lignes[i][0]);
        api.dire(lignes[i][0]);
        api.jouer(gestes[i], { boucle: false, puis: 'Idle_11' });
        await api.attendre(lignes[i][1]);
      }
    };

    // départs calculés : l'enfant commence toujours sur un nombre qui n'est pas un multiple de 4 (il peut gagner) ;
    // quand la souris commence, c'est sur 8 : quoi qu'elle prenne, l'enfant peut ensuite gagner.
    const essais = api.melanger([6, 7, 9, 10]).slice(0, 2).map((v) => ({ n: v }));
    const DEPARTS = [...essais, { n: 5 }, ...api.melanger([{ n: 8, animal: true }, { n: 10 }, { n: 11 }])];

    const nouvelleManche = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      phase2 = manche >= 2;
      const d = DEPARTS[manche];
      n = d.n;
      poserEtoiles(n);
      hud.consigne(`Manche ${manche + 1} / ${MANCHES}${phase2 ? ' — laisse 4 ou 8' : ''}`);
      exposer();
      await api.attendre(0.8);
      if (d.animal) {
        hud.question('La souris commence.');
        api.dire('La souris commence.');
        await api.attendre(0.8);
        tourAnimal();
      } else {
        tourEnfant(0);
      }
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      exposer();
      hud.consigne('');
      hud.question(null);
      api.jouer(gagnees >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = gagnees > 1 ? 's' : '';
      const phrase = `${gagnees} manche${s} gagnée${s} sur ${MANCHES}. Une stratégie, c'est un plan : laisse 4 étoiles à l'autre !`;
      api.dire(phrase);
      api.terminer(gagnees >= 5 ? 3 : gagnees >= 3 ? 2 : 1, phrase);
    };

    hud.consigne('La dernière étoile');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.boutons([]);
    api.dire(`La dernière étoile ! ${IDEE} Chacun son tour, on prend 1, 2 ou 3 étoiles. Celui qui prend la dernière gagne.`);
    poserEtoiles(10);
    exposer();
    api.apres(6.5, nouvelleManche);

    return (dt) => {
      for (const e of etoiles) e.rotation.y += dt * 0.8;
    };
  },
};
