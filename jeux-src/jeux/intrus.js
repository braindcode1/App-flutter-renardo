// Jeu — L'erreur de la machine : la machine a rangé quatre objets ensemble, mais elle s'est trompée une fois.
// Idée sur l'IA : une machine peut se tromper, c'est à toi de vérifier.
import { laboStudio, enseigne } from '../decor-studio.js';
export default {
  id: 'intrus',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    // familles sûres ; `le` = article, `nom` = mot affiché et lu
    const FAMILLES = {
      animal: { est: 'est un animal', pas: "n'est pas un animal", noms: ['coccinelle', 'papillon', 'poisson', 'luciole'] },
      manger: { est: 'se mange', pas: 'ne se mange pas', noms: ['pomme', 'bonbon', 'crepe'] },
      objet: { est: 'est un objet', pas: "n'est pas un objet", noms: ['voiture', 'crayon', 'bille', 'gobelet', 'domino', 'lampion'] },
    };
    const MOTS = {
      coccinelle: ['la', 'coccinelle'], papillon: ['le', 'papillon'], poisson: ['le', 'poisson'], luciole: ['la', 'luciole'],
      pomme: ['la', 'pomme'], bonbon: ['le', 'bonbon'], crepe: ['la', 'crêpe'],
      voiture: ['la', 'voiture'], crayon: ['le', 'crayon'], bille: ['la', 'bille'], gobelet: ['le', 'gobelet'], domino: ['le', 'domino'], lampion: ['le', 'lampion'],
    };
    const le = (n) => `${MOTS[n][0]} ${MOTS[n][1]}`;
    const Le = (n) => le(n).replace(/^l/, 'L');
    await api.chargerObjets(Object.keys(MOTS), 0.95);
    laboStudio(api,'ATELIER DU DÉTECTIVE','#776ca1');
    api.cadrer({ debout: [[0, 5.2, 10.5], [0, 2.1, 0.4]], couche: [[0, 3.6, 8.4], [0, 1.2, 0.6]] });
    renard.groupe.position.set(-1.0, 0, 0.2);
    api.jouer('Talk_with_Hands_Open');
    // la souris, compagne de Renardeau : elle réagit aux réponses
    const ami = await api.animal('souris', { taille: 0.9, position: [-2.45, 0, 0.9], tourne: 0.4 });

    // le tapis de rangement, dessiné en code (violet, bord or, quatre cases crème)
    const Z = 2.5, XS = [-1.77, -0.59, 0.59, 1.77];
    const plat = (l, p, couleur, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.04, p), new THREE.MeshStandardMaterial({ color: couleur, roughness: .8 }));
      m.position.set(0, y, Z);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    plat(4.86, 1.7, '#F2B33D', 0.02);
    plat(4.72, 1.54, '#7754BC', 0.035);
    const cases = XS.map((x,i) => { const c = plat(1.04, 1.2, '#FFF8EC', 0.05); c.position.x = x;
      enseigne(THREE,scene,String(i+1),x,.18,Z+.68,.30,.15,'#504579');return c; });
    // la machine qui range : une boîte avec une lampe et une antenne, à côté de Renardeau
    const machine = new THREE.Group();
    const boite = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 1), new THREE.MeshStandardMaterial({ color: '#2864B7',roughness:.42,metalness:.16 }));
    boite.position.y = 0.75; boite.castShadow = true;
    const ecran = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.06), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    ecran.position.set(0, 1.0, 0.52);
    const fente = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 0.06), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    fente.position.set(0, 0.42, 0.52);
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    tige.position.set(0.35, 1.75, 0);
    const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    lampe.position.set(0.35, 2.05, 0);
    machine.add(boite, ecran, fente, tige, lampe);
    for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.06,14),new THREE.MeshStandardMaterial({color:['#eecc69','#d17462','#78ac8b'][i],roughness:.5}));b.rotation.x=Math.PI/2;b.position.set(-.27+i*.27,.66,.55);machine.add(b);}
    machine.position.set(1.15, 0, -0.1);
    scene.add(machine);
    // l'anneau qui montre l'intrus après une erreur
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 10, 32), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
    anneau.rotation.x = -Math.PI / 2;
    anneau.position.set(0, 0.12, Z);
    anneau.visible = false;
    scene.add(anneau);

    const TOTAL = 8;
    // les huit manches : chaque couple (famille des trois, famille de l'intrus) revient, dans le désordre
    const couples = [];
    for (const a in FAMILLES) for (const b in FAMILLES) if (a !== b) couples.push([a, b]);
    const manches = [...api.melanger(couples), ...api.melanger(couples).slice(0, TOTAL - couples.length)];
    // le poisson n'est jamais mêlé aux choses à manger (il pourrait se discuter)
    const noms = (f, autre) => FAMILLES[f].noms.filter((n) => !(n === 'poisson' && (f === 'manger' || autre === 'manger')));

    let n = 0, juste = 0, objets = [], intrus = null, libre = false, temps = 0, dernierIntrus = null;
    const ecranXY = (o) => { const v = o.position.clone().setY(0.45).project(camera); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; };
    const caseXY = (c) => { const v=c.position.clone().setY(.09).add(new THREE.Vector3(0,0,.4)).project(camera);return [Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)]; };
    const ouvrir = (oui) => {
      libre = oui;
      // repère pour le test automatique : où toucher à l'écran
      window.__intrus = oui ? { manche: n + 1, intrus: ecranXY(intrus), intrusCase: caseXY(cases[objets.indexOf(intrus)]), autre: ecranXY(objets.find((o) => o !== intrus)) } : null;
    };

    const manche = async () => {
      for (const o of objets) { api.intouchable(o); scene.remove(o); }
      objets = [];
      anneau.visible = false;
      hud.question(null);
      if (n >= TOTAL) {
        api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
        hud.consigne('Bravo, tu as tout vérifié !');
        const phrase = `Tu as trouvé ${juste} intrus sur ${TOTAL} du premier coup. Une machine peut se tromper : c'est à toi de vérifier !`;
        api.dire(phrase);
        return api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
      }
      const [fam, autre] = manches[n];
      const trois = api.melanger(noms(fam, autre)).slice(0, 3);
      let nomIntrus;
      do { nomIntrus = noms(autre, fam)[api.hasard(noms(autre, fam).length)]; } while (nomIntrus === dernierIntrus);
      dernierIntrus = nomIntrus;
      const rang = api.melanger([...trois, nomIntrus]);
      hud.consigne(`Manche ${n + 1} / ${TOTAL} — touche l'intrus !`);
      hud.temps(1 - n / TOTAL);
      lampe.material.color.set('#F2B33D');
      rang.forEach((nom, i) => {
        const o = api.copie(nom);
        o.position.set(XS[i], 0.07, Z);
        o.scale.setScalar(0.001);
        o.userData.famille = nom === nomIntrus ? autre : fam;
        o.userData.phase = i * 1.3;
        scene.add(o);
        objets.push(o);
        if (nom === nomIntrus) intrus = o;
        // apparition en rebondissant, l'un après l'autre
        api.apres(0.15 + i * 0.16, () => { api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'); api.tween(o.position, { y: 0.07 }, 0.01); });
        api.touchable(o, toucher);
      });
      await api.attendre(0.15 + 3 * 0.16 + 0.45);
      ouvrir(true);
    };

    const toucher = async (o) => {
      if (!libre) return;
      ouvrir(false);
      const fam = FAMILLES[manches[n][0]];
      const nomI = intrus.userData.nom;
      n++;
      ami?.reagir(o === intrus);
      if (o === intrus) {
        hud.score(++juste);
        hud.bandeau('Bien vu !', '#2E8B57', 900);
        hud.consigne(`${Le(nomI)} ${fam.pas}.`);
        api.etinceler(intrus.position.clone().setY(0.6));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        lampe.material.color.set('#2E8B57');
        // l'intrus s'envole
        api.tween(intrus.position, { y: 7 }, 0.9, 'entreeSortie');
        api.tween(intrus.rotation, { y: Math.PI * 4 }, 0.9, 'lineaire');
        api.tween(intrus.scale, { x: 0.3, y: 0.3, z: 0.3 }, 0.9, 'entreeSortie');
        await api.attendre(1.5);
      } else {
        // erreur : on explique, et l'intrus est montré
        const phrase = `${Le(o.userData.nom)} ${fam.est}, comme les autres. L'intrus, c'était ${le(nomI)}.`;
        hud.question(phrase);
        hud.consigne('Regarde bien…');
        api.dire(phrase);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
        lampe.material.color.set('#C0392B');
        anneau.position.x = intrus.position.x;
        anneau.visible = true;
        api.etinceler(intrus.position.clone().setY(0.6), '#E8731A');
        for (let k = 0; k < 3; k++) {
          await api.tween(intrus.position, { y: 0.6 }, 0.28, 'sortie');
          await api.tween(intrus.position, { y: 0.07 }, 0.28, 'entreeSortie');
          await api.attendre(0.5);
        }
        await api.attendre(1.8);
      }
      manche();
    };

    cases.forEach((c,i)=>api.touchable(c,()=>{if(objets[i])toucher(objets[i]);}));
    hud.question(null);
    hud.consigne("Touche l'intrus !");
    api.dire("La machine a rangé quatre objets ensemble, mais elle s'est trompée une fois. Une machine peut se tromper : c'est à toi de vérifier. Touche l'intrus !");
    manche();
    return (dt) => {
      temps += dt;
      // les objets attendent en se balançant doucement ; la lampe de la machine clignote
      if (libre) for (const o of objets) o.rotation.y = Math.sin(temps * 1.6 + o.userData.phase) * 0.35;
      lampe.scale.setScalar(1 + Math.sin(temps * 5) * 0.15);
      anneau.scale.setScalar(1 + Math.sin(temps * 7) * 0.08);
    };
  },
};
