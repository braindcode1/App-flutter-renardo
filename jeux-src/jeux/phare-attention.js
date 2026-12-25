// jeux/phare-attention.js
// Jeu — Le phare de l'attention (apprendre à apprendre, leçon 357 « Je me concentre »).
// Le phare est la « lampe » de l'attention : il éclaire bien une chose à la fois. À chaque manche, quatre objets
// flottent devant le fjord. L'enfant touche seulement la cible annoncée (les étoiles, puis les poissons à mi-partie)
// et laisse passer les distractions, qui gigotent pour attirer l'œil. Toucher une distraction n'est jamais grave :
// Renardeau explique ce que c'était et invite à ramener doucement la lampe sur la cible. Pas de chrono, pas de vies.
// Décor (phare, île, fjord, halos) dessiné en code ; objets officiels uniquement ; compagnon : le canard officiel.
const MANCHES = 8;
const NOMS = {
  etoile: { un: 'une étoile', les: 'les étoiles' },
  poisson: { un: 'un poisson', les: 'les poissons' },
  papillon: { un: 'un papillon' },
  luciole: { un: 'une luciole' },
  coccinelle: { un: 'une coccinelle' },
  bonbon: { un: 'un bonbon' },
  lampion: { un: 'un lampion' },
  pomme: { un: 'une pomme' },
};
// Phase 1 : les étoiles ; phase 2 : les poissons, et une étoile (l'ancienne cible) devient toujours une distraction.
const PHASES = [
  { cible: 'etoile', toujours: null, autres: ['poisson', 'papillon', 'luciole', 'coccinelle', 'bonbon', 'lampion', 'pomme'] },
  { cible: 'poisson', toujours: 'etoile', autres: ['papillon', 'luciole', 'coccinelle', 'bonbon', 'lampion', 'pomme'] },
];
const IDEE = "Se concentrer, c'est donner toute son attention à une seule chose. Ton cerveau est comme une lampe de poche : il éclaire bien une chose à la fois.";
const PLACES = [[-1.6, 3.3], [1.6, 3.3], [-1.6, 1.5], [1.6, 1.5]];
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

export default {
  id: 'phare-attention',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 11], [0, 2.4, 0]], couche: [[0, 3.0, 11.5], [0, 2.6, 0]] });
    await api.chargerObjets(Object.keys(NOMS), 1.2);

    const lambert = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- décor : fjord, plage, île et phare (formes simples)
    const mer = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 70), lambert('#3C7FD0'));
    mer.rotation.x = -Math.PI / 2;
    mer.position.set(0, 0.015, -38);
    mer.receiveShadow = true;
    const plage = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 0.9), lambert('#F1D9A7'));
    plage.rotation.x = -Math.PI / 2;
    plage.position.set(0, 0.012, -2.8);
    scene.add(mer, plage);
    const bouees=[];
    for(const [x,z,c] of [[-2.6,-4.2,'#eb8054'],[2.6,-4.2,'#eb8054'],[-3.4,-6.5,'#f1cb67'],[3.4,-6.5,'#f1cb67']]){
      const a=new THREE.Mesh(new THREE.TorusGeometry(.14,.04,8,18),lambert(c));a.rotation.x=Math.PI/2;a.position.set(x,.04,z);scene.add(a);bouees.push(a);
    }

    const ZP = -12;
    const ile = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.5, 0.5, 24), lambert('#8E8A80'));
    ile.position.set(0, 0.25, ZP);
    ile.receiveShadow = true;
    scene.add(ile);
    for (let k = 0; k < 4; k++) {
      const r1 = 0.78 - k * 0.07, r2 = 0.78 - (k + 1) * 0.07;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 1.05, 24), lambert(k % 2 ? '#FFF8EC' : '#C0392B'));
      seg.position.set(0, 0.5 + 0.525 + k * 1.05, ZP);
      seg.castShadow = true;
      scene.add(seg);
    }
    const porte = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.55, 0.1), lambert('#23324A'));
    porte.position.set(0, 0.78, ZP + 0.76);
    const galerie = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.14, 24), lambert('#23324A'));
    galerie.position.set(0, 4.77, ZP);
    const lanterne = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 24), new THREE.MeshBasicMaterial({ color: '#FFE38A' }));
    lanterne.position.set(0, 5.14, ZP);
    const toit = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.5, 24), lambert('#C0392B'));
    toit.position.set(0, 5.69, ZP);
    scene.add(porte, galerie, lanterne, toit);
    const LAMPE = new THREE.Vector3(0, 5.14, ZP);

    // le faisceau : la « lampe » de l'attention
    const geoF = new THREE.CylinderGeometry(0.85, 0.1, 1, 28, 1, true);
    geoF.translate(0, 0.5, 0);
    const matF = new THREE.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
    const faisceau = new THREE.Mesh(geoF, matF);
    faisceau.position.copy(LAMPE);
    scene.add(faisceau);
    const vise = new THREE.Vector3(0, 3.7, ZP + 7);
    const but = new THREE.Vector3(), dir = new THREE.Vector3(), HAUT = new THREE.Vector3(0, 1, 0);
    let visee = null, angle = 0;

    // ---------- Renardeau et son ami le canard
    renard.groupe.position.set(0, 0, 3.5);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('canard', { taille: 0.6, position: [1.5, 0, 2.6], tourne: -0.4, toucher: false });
    api.boutons([]);

    // ---------- objets flottants (un halo crème derrière chacun pour bien les voir)
    const geoHalo = new THREE.CircleGeometry(0.72, 40);
    function fabriquer(nom, x, y) {
      const g = new THREE.Group();
      const objet = api.copie(nom);
      const b = new THREE.Box3().setFromObject(objet);
      objet.position.set(0, -(b.min.y + b.max.y) / 2, 0);
      const halo = new THREE.Mesh(geoHalo, new THREE.MeshBasicMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.6 }));
      halo.position.set(0, 0, -0.35);
      const pivot = new THREE.Group();
      pivot.add(objet);
      g.add(halo, pivot);
      g.position.set(x, y, 0);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      return { g, pivot, halo, nom };
    }
    const enlever = (g) => {
      api.tween(g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'sortie').then(() => scene.remove(g));
    };

    const postes = PLACES.map(([x, y]) => ({ x, y, item: null }));
    const plan = [api.melanger([1, 2, 1, 2]), api.melanger([1, 2, 1, 2])];
    let manche = -1, phase = 0, juste = 0, erreurs = 0, ouvert = false, fini = false, temps = 0,rappels=0;
    const consigneManche = () => `Touche seulement ${NOMS[PHASES[phase].cible].les}.`;

    const ecran = (x, y, z) => {
      camera.updateMatrixWorld();
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      const libres = postes.map((p, i) => (p.item && p.item.etat === 'la' ? i : -1)).filter((i) => i >= 0);
      window.__phare = {
        ouvert, fini, manche, phase,rappels,bouees:bouees.length,
        cibles: libres.filter((i) => postes[i].item.cible),
        distractions: libres.filter((i) => !postes[i].item.cible),
        points: postes.map((p) => ecran(p.x, p.y, 0)),
      };
    };

    const laisserPasser = (it) => {
      it.etat = 'part';
      api.intouchable(it.g);
      const sens = it.g.position.x < 0 ? -1 : 1;
      api.tween(it.g.scale, { x: 0.5, y: 0.5, z: 0.5 }, 1.1, 'entreeSortie');
      api.tween(it.g.position, { x: sens * 5.5 }, 1.1, 'entreeSortie').then(() => scene.remove(it.g));
    };

    async function montrerExemple(nom, texte) {
      const ex = fabriquer(nom, 0, 2.4);
      hud.question(nb(texte));
      api.dire(texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      visee = new THREE.Vector3(0, 2.4, 0);
      await api.attendre(5.5);
      visee = null;
      enlever(ex.g);
    }

    async function nouvelle() {
      manche++;
      if (manche >= MANCHES) return finir();
      phase = manche < MANCHES / 2 ? 0 : 1;
      if (manche === MANCHES / 2) {
        exposer();
        hud.consigne('Nouvelle consigne !');
        hud.bandeau('Nouvelle consigne !', '#7754BC', 1600);
        ami?.jouer('Coucou');
        await montrerExemple('poisson', 'Nouvelle consigne ! Maintenant, touche seulement les poissons. Les étoiles, tu les laisses passer.');
        if (fini) return;
      }
      const P = PHASES[phase];
      const n = plan[phase][manche % 4];
      const pieges = P.toujours ? [P.toujours] : [];
      const distr = [...pieges, ...api.melanger(P.autres)].slice(0, 4 - n);
      const noms = api.melanger([...Array(n).fill(P.cible), ...distr]);
      noms.forEach((nom, i) => {
        const p = postes[i];
        const it = fabriquer(nom, p.x, p.y);
        it.cible = nom === P.cible;
        it.etat = 'la';
        p.item = it;
        api.touchable(it.g, () => toucher(i));
      });
      erreurs = 0;
      hud.consigne(`Manche ${manche + 1} / ${MANCHES}`);
      hud.question(nb(consigneManche()));
      const [b]=api.boutons([{html:'<span style="font-size:16px">🔁 Rappel</span>',classe:'texte bleu',action:()=>{if(!ouvert)return;rappels++;hud.question(nb(consigneManche()));api.dire(consigneManche());exposer();}}]);b.style.height='48px';
      api.dire(consigneManche());
      api.apres(0.6, () => { if (!fini) { ouvert = true; exposer(); } });
      exposer();
    }

    function finManche() {
      const reussie = erreurs === 0;
      if (reussie) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(reussie ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
      if (reussie) api.dire('Bravo !');
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      for (const p of postes) { if (p.item) { laisserPasser(p.item); p.item = null; } }
      exposer();
      api.apres(1.6, nouvelle);
    }

    async function toucher(i) {
      const p = postes[i];
      const it = p.item;
      if (!ouvert || fini || !it || it.etat !== 'la') return;
      ouvert = false;
      if (it.cible) {
        it.etat = 'part';
        api.intouchable(it.g);
        p.item = null;
        visee = it.g.position.clone();
        api.apres(0.9, () => { visee = null; });
        api.etinceler(it.g.position.clone());
        api.tween(it.g.scale, { x: 1.3, y: 1.3, z: 1.3 }, 0.2, 'sortie').then(() => {
          api.tween(it.g.position, { x: LAMPE.x, y: LAMPE.y, z: LAMPE.z }, 0.8, 'entreeSortie');
          return api.tween(it.g.scale, { x: 0.05, y: 0.05, z: 0.05 }, 0.8, 'entreeSortie');
        }).then(() => { scene.remove(it.g); api.etinceler(LAMPE.clone()); });
        exposer();
        if (!postes.some((q) => q.item && q.item.cible)) finManche();
        else api.apres(0.35, () => { if (!fini) { ouvert = true; exposer(); } });
        return;
      }
      // une distraction : ce n'est pas grave, on la remarque et on ramène doucement la lampe
      erreurs++;
      exposer();
      it.halo.material.color.set('#F6C9C1');
      visee = it.g.position.clone();
      matF.color.set('#C5CBD3');
      const c = NOMS[PHASES[phase].cible];
      const expl = it.nom === 'etoile' && phase === 1
        ? `Ça, c'est une étoile. La consigne a changé : maintenant, ce sont ${c.les}.`
        : `Ça, c'est ${NOMS[it.nom].un}, pas ${c.un}. Ce n'est pas grave : ramène doucement ta lampe sur ${c.les}.`;
      hud.bandeau(`C'était ${NOMS[it.nom].un}`, '#C0392B', 1800);
      hud.question(nb(expl));
      api.dire(expl);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      await api.attendre(3.6);
      if (fini) return;
      laisserPasser(it);
      p.item = null;
      matF.color.set('#FFE9A8');
      visee = null;
      hud.question(nb(consigneManche()));
      ouvert = true;
      exposer();
    }

    function finir() {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');api.boutons([]);
      hud.temps(1);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.reagir(true);
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} manche${s} sur ${MANCHES} sans distraction. L'attention, c'est comme un muscle : elle grandit quand tu t'entraînes !`;
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    }

    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(consigneManche()); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    hud.consigne('Le phare de l\'attention');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`Le phare de l'attention ! ${IDEE}`);
    exposer();
    (async () => {
      await api.attendre(6.5);
      await montrerExemple('etoile', 'Dis dans ta tête : « Je touche les étoiles. » Tout le reste, tu le laisses passer.');
      nouvelle();
    })();

    return (dt) => {
      temps += dt;
      angle += dt * 0.9;
      // le faisceau tourne doucement, ou se pose sur ce que l'enfant a touché
      if (visee) but.copy(visee);
      else but.set(LAMPE.x + Math.sin(angle) * 7, LAMPE.y - 1.4, LAMPE.z + Math.cos(angle) * 7);
      vise.lerp(but, 1 - Math.exp(-dt * 5));
      dir.subVectors(vise, LAMPE);
      const long = Math.max(0.5, dir.length());
      dir.normalize();
      faisceau.quaternion.setFromUnitVectors(HAUT, dir);
      faisceau.scale.set(1, long, 1);
      // la cible flotte calmement ; les distractions gigotent pour attirer l'œil
      postes.forEach((p, k) => {
        const it = p.item;
        if (!it || it.etat !== 'la') return;
        const ph = temps * 2 + k * 1.7;
        if (it.cible) {
          it.g.position.y = p.y + Math.sin(ph) * 0.06;
          it.pivot.rotation.y += dt * 0.8;
        } else {
          it.g.position.y = p.y + Math.sin(ph * 1.6) * 0.12;
          it.g.position.x = p.x + Math.sin(ph * 1.1) * 0.1;
          it.pivot.rotation.z = Math.sin(ph * 2.2) * 0.3;
        }
      });
    };
  },
};
