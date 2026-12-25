// Jeu — Qui travaille où ? : découvrir les institutions françaises (mairie, Assemblée nationale, Sénat, Élysée).
// Renardeau est le commentateur : il pose chaque question à voix haute, l'enfant touche le bon panneau,
// puis Renardeau commente (une erreur est toujours expliquée avec la bonne réponse). Pas de chrono, pas de vies.
// Les images des panneaux viennent du serveur local (/images/<nom>.webp) ; une couleur de secours les remplace
// si le chargement échoue. Cadres, étiquettes et socles sont dessinés en code.
const LIEUX = [
  { id: 'mairie', nom: 'La mairie', cetait: 'la mairie', couleur: '#2864B7', secours: '#9DBBE6' },
  { id: 'assemblee', nom: "L'Assemblée nationale", cetait: "l'Assemblée nationale", couleur: '#E8731A', secours: '#F4BE94' },
  { id: 'senat', nom: 'Le Sénat', cetait: 'le Sénat', couleur: '#7754BC', secours: '#C2B0E3' },
  { id: 'elysee', nom: "L'Élysée", cetait: "l'Élysée", couleur: '#F2B33D', secours: '#F8DDA6' },
];
// q : la question lue par Renardeau ; r : le bon panneau ; fait : ce que Renardeau explique ensuite (toujours).
const QUESTIONS = [
  { q: 'Où travaille le maire ?', r: 'mairie', fait: 'Le maire travaille à la mairie. Il dirige la commune avec le conseil municipal.' },
  { q: 'Où va-t-on pour se marier ?', r: 'mairie', fait: 'On se marie à la mairie.' },
  { q: "Où déclare-t-on la naissance d'un bébé ?", r: 'mairie', fait: 'On déclare les naissances à la mairie.' },
  { q: "Où s'inscrit-on pour voter ?", r: 'mairie', fait: "On s'inscrit pour voter à la mairie. On peut voter à partir de 18 ans." },
  { q: 'Il dirige la commune avec le conseil municipal. Où travaille-t-il ?', r: 'mairie', fait: "C'est le maire, à la mairie. Les habitants élisent le conseil municipal pour 6 ans, et ce conseil élit le maire." },
  { q: 'Où travaillent les députés ?', r: 'assemblee', fait: "Les députés travaillent à l'Assemblée nationale. Ils discutent et votent les lois." },
  { q: 'Où travaillent 577 élus ?', r: 'assemblee', fait: "Il y a 577 députés à l'Assemblée nationale. Les citoyens les élisent pour 5 ans." },
  { q: 'Quel lieu est installé au palais Bourbon ?', r: 'assemblee', fait: "L'Assemblée nationale est au palais Bourbon, à Paris." },
  { q: 'Avec le Sénat, elle forme le Parlement. Où est-ce ?', r: 'assemblee', fait: "L'Assemblée nationale et le Sénat forment ensemble le Parlement." },
  { q: 'Où travaillent les sénateurs ?', r: 'senat', fait: 'Les sénateurs travaillent au Sénat. Eux aussi discutent et votent les lois.' },
  { q: 'Où travaillent 348 élus ?', r: 'senat', fait: 'Il y a 348 sénateurs au Sénat. Ils sont élus pour 6 ans.' },
  { q: 'Quel lieu est installé au palais du Luxembourg ?', r: 'senat', fait: 'Le Sénat est au palais du Luxembourg, à Paris.' },
  { q: 'Ses élus sont choisis par les grands électeurs. Où travaillent-ils ?', r: 'senat', fait: 'Les sénateurs sont élus par des élus, comme les maires et les conseillers. On les appelle les grands électeurs.' },
  { q: "Avec l'Assemblée nationale, il forme le Parlement. Où est-ce ?", r: 'senat', fait: "L'Assemblée nationale et le Sénat forment ensemble le Parlement." },
  { q: 'Où travaille le président de la République ?', r: 'elysee', fait: "Le président de la République travaille au palais de l'Élysée, à Paris." },
  { q: 'Où travaille celui qui nomme le Premier ministre ?', r: 'elysee', fait: "C'est le président de la République qui nomme le Premier ministre. Il travaille à l'Élysée." },
  { q: 'Tous les citoyens élisent le président de la République. Où travaille-t-il ensuite ?', r: 'elysee', fait: "Le président est élu par tous les citoyens pour 5 ans. Il travaille au palais de l'Élysée." },
];
const MANCHES = 10;
const IDEE = 'En France, ce sont les citoyens qui choisissent, par le vote, les personnes qui décident pour la commune et pour le pays.';

export default {
  id: 'republique',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.6, 13.2], [0, 4.4, 0]], couche: [[0, 4.2, 15], [0, 3.6, 0]] });

    // Parvis civique en pierre claire, drapeaux et arcades à l'arrière.
    const dalleTex=document.createElement('canvas');dalleTex.width=dalleTex.height=128;
    const dc=dalleTex.getContext('2d');dc.fillStyle='#b8c5c8';dc.fillRect(0,0,128,128);
    dc.strokeStyle='#8fa3a9';dc.lineWidth=2;dc.strokeRect(0,0,128,128);dc.beginPath();dc.moveTo(64,0);dc.lineTo(64,128);dc.moveTo(0,64);dc.lineTo(128,64);dc.stroke();
    const texture=new THREE.CanvasTexture(dalleTex);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(7,7);
    const sol=new THREE.Mesh(new THREE.PlaneGeometry(17,17),new THREE.MeshLambertMaterial({map:texture}));sol.rotation.x=-Math.PI/2;sol.position.y=.02;sol.receiveShadow=true;scene.add(sol);
    const pierre=new THREE.MeshLambertMaterial({color:'#eee3cf'}), corniche=new THREE.MeshLambertMaterial({color:'#cbc5b7'});
    const mur=new THREE.Mesh(new THREE.BoxGeometry(15,8.4,.28),pierre);mur.position.set(0,4.2,-4.8);scene.add(mur);
    for(const x of [-5.5,-3.4,0,3.4,5.5]){
      const col=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,7.8,12),corniche);col.position.set(x,3.9,-4.52);scene.add(col);
    }
    const toit=new THREE.Mesh(new THREE.BoxGeometry(15,.4,.6),corniche);toit.position.set(0,8,-4.6);scene.add(toit);
    for(const x of [-3.35,3.35]){
      const mat=new THREE.MeshLambertMaterial({color:'#b8a482'});
      const matPole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,4,8),mat);matPole.position.set(x,2,-3.55);scene.add(matPole);
      for(const [j,c] of ['#2864b7','#fff8ec','#c0392b'].entries()){
        const bande=new THREE.Mesh(new THREE.PlaneGeometry(.33,.63),new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));
        bande.position.set(x+.17+.33*j,3.62,-3.52);scene.add(bande);
      }
    }
    // police du moteur pour les étiquettes, si elle est disponible (sinon police du téléphone)
    await Promise.race([
      document.fonts && document.fonts.load ? document.fonts.load('800 64px Baloo2').catch(() => {}) : Promise.resolve(),
      new Promise((ok) => setTimeout(ok, 1500)),
    ]);

    /** Étiquette dessinée en code : texte foncé sur fond crème, liseré de la couleur du panneau. */
    const etiquette = (texte, couleur) => {
      const c = document.createElement('canvas');
      c.width = 768; c.height = 214;
      const g = c.getContext('2d');
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = couleur;
      g.fillRect(0, c.height - 14, c.width, 14);
      g.fillStyle = '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      // un nom long tient sur deux lignes, pour rester gros
      const mots = texte.split(' ');
      const lignes = texte.length > 14 && mots.length > 1 ? [mots[0], mots.slice(1).join(' ')] : [texte];
      let px = lignes.length > 1 ? 92 : 118;
      const large = () => Math.max(...lignes.map((l) => g.measureText(l).width));
      do { g.font = `800 ${px}px Baloo2, system-ui, sans-serif`; px -= 4; } while (large() > c.width - 44 && px > 30);
      px += 4;
      const haut = c.height - 14;
      lignes.forEach((l, k) => g.fillText(l, c.width / 2, haut / 2 + 6 + (k - (lignes.length - 1) / 2) * px * 0.86));
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };

    /** Image du panneau : couleur de secours d'abord, remplacée par la texture si elle se charge. */
    const chargeur = new THREE.TextureLoader();
    const image = (lieu) => {
      const mat = new THREE.MeshBasicMaterial({ color: lieu.secours });
      const pret = new Promise((ok) => {
        chargeur.load(`/images/${lieu.id}.webp`, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          mat.map = t;
          mat.color.set('#ffffff');
          mat.needsUpdate = true;
          ok();
        }, undefined, () => ok());
        setTimeout(ok, 4000);
      });
      return { mat, pret };
    };

    // quatre panneaux en 2 × 2 : rang du bas devant sur des socles bas, rang du haut derrière sur de hauts socles
    const L = 2.3, CADRE = 0.17, ETQ = 0.7;
    const PLACES = [
      { x: -1.42, z: -1.4, socle: 4.25 }, { x: 1.42, z: -1.4, socle: 4.25 },
      { x: -1.42, z: 0.6, socle: 0.55 }, { x: 1.42, z: 0.6, socle: 0.55 },
    ];
    const ordre = api.melanger(LIEUX); // les lieux changent de place à chaque partie
    const attentes = [];
    const panneaux = ordre.map((lieu, i) => {
      const pl = PLACES[i];
      const pied = new THREE.Mesh(new THREE.BoxGeometry(1.7, pl.socle, 0.9), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
      pied.position.set(pl.x, pl.socle / 2, pl.z);
      pied.castShadow = pied.receiveShadow = true;
      const dalle = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.1), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      dalle.position.set(pl.x, pl.socle + 0.07, pl.z);
      dalle.castShadow = true;
      scene.add(pied, dalle);

      const g = new THREE.Group();
      const matCadre = new THREE.MeshLambertMaterial({ color: lieu.couleur });
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(L + CADRE * 2, L + ETQ + CADRE * 2, 0.22), matCadre);
      cadre.position.y = (L + ETQ) / 2 + CADRE;
      cadre.castShadow = true;
      const img = image(lieu);
      attentes.push(img.pret);
      const vue = new THREE.Mesh(new THREE.PlaneGeometry(L, L), img.mat);
      vue.position.set(0, CADRE + ETQ + L / 2, 0.115);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(L, ETQ - 0.06), new THREE.MeshBasicMaterial({ map: etiquette(lieu.nom, lieu.couleur) }));
      plaque.position.set(0, CADRE + (ETQ - 0.06) / 2, 0.115);
      g.add(cadre, vue, plaque);
      const y0 = pl.socle + 0.14;
      g.position.set(pl.x, y0, pl.z);
      g.rotation.x = -0.1; // légèrement penché vers l'arrière
      g.rotation.y = pl.x < 0 ? 0.09 : -0.09; // et tourné vers le milieu
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return { lieu, g, matCadre, y0, centre: new THREE.Vector3(pl.x, y0 + CADRE + ETQ + L / 2, pl.z + 0.2) };
    });
    await Promise.all(attentes);

    // Renardeau, le commentateur, devant et au milieu ; le toucher fait répéter la question
    renard.groupe.position.set(0, 0, 5.2);
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Wave_One_Hand');
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open'); } });
    api.boutons([]);

    // 10 questions : deux par lieu d'abord (chaque panneau sert), puis deux autres au hasard
    const pioche = api.melanger(QUESTIONS);
    const choisies = [];
    for (const l of LIEUX) choisies.push(...pioche.filter((q) => q.r === l.id).slice(0, 2));
    choisies.push(...pioche.filter((q) => !choisies.includes(q)).slice(0, MANCHES - choisies.length));
    const tirage = api.melanger(choisies);

    let manche = -1, juste = 0, ouvert = false, bon = -1, tentatives=0, reprises=0;
    const exposer = () => {
      // pour le scénario de test : où toucher, et quel est le bon panneau
      window.__republique = {
        ouvert, bon, manche, tentatives, reprises, decor:'parvis-civique',
        points: panneaux.map((p) => {
          const v = p.centre.clone().project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    const finir = () => {
      api.boutons([]);hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES}. En France, les citoyens choisissent par le vote ceux qui décident pour la commune et pour le pays.`);
    };

    const nouvelle = () => {
      for (const p of panneaux) p.matCadre.color.set(p.lieu.couleur);
      manche++;tentatives=0;
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];
      bon = panneaux.findIndex((p) => p.lieu.id === q.r);
      hud.consigne(`Question ${manche + 1} / ${MANCHES} — touche le bon panneau`);
      hud.question(q.q);
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open');
      ouvert = true;
      boutons();exposer();
    };

    const boutons=()=>api.boutons(panneaux.map((p,i)=>({html:'<span style="font-size:clamp(12px,3.5vw,17px)">'+({'mairie':'Mairie','assemblee':'Assemblée','senat':'Sénat','elysee':'Élysée'}[p.lieu.id])+'</span>',classe:'texte '+['bleu','','violet','vert'][i],action:()=>choisir(i),touche:String(i+1)})));
    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;tentatives++;
      api.boutons([]);exposer();
      const q = tirage[manche];
      const p = panneaux[bon];
      hud.temps((manche + 1) / MANCHES);
      // le bon panneau devient vert et sautille
      p.matCadre.color.set('#2E8B57');
      api.tween(p.g.position, { y: p.y0 + 0.3 }, 0.22, 'sortie').then(() => api.tween(p.g.position, { y: p.y0 }, 0.35, 'rebond'));
      if (i === bon) {
        if(tentatives===1) hud.score(++juste);else reprises++;
        api.etinceler(p.centre.clone().setZ(p.centre.z + 0.4));
        hud.bandeau(tentatives===1?'Bravo !':'Bien retrouvé !', '#2E8B57', 1000);
        hud.question(q.fait);
        api.dire(`Bravo ! ${q.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
        api.apres(5, nouvelle);
      } else {
        // l'erreur est expliquée gentiment : le panneau touché rougit, le bon est montré, Renardeau dit pourquoi
        const faux = panneaux[i];
        faux.matCadre.color.set('#C0392B');
        api.tween(faux.g.rotation, { z: 0.07 }, 0.1, 'sortie').then(() => api.tween(faux.g.rotation, { z: 0 }, 0.4, 'elastique'));
        hud.bandeau(`C'était ${p.lieu.cetait}`, '#C0392B', 2200);
        const complet = `C'était ${p.lieu.cetait}. ${q.fait}`;
        hud.question(complet.length <= 105 ? complet : q.fait); // le cartouche ne doit pas descendre sur les panneaux
        api.dire(`Pas tout à fait. C'était ${p.lieu.cetait}. ${q.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        if(tentatives===1){
          api.apres(5,()=>{hud.question(q.q);hud.consigne('Réessaie le bon lieu, sans perdre de point.');ouvert=true;boutons();exposer();});
        }else api.apres(5,nouvelle);
      }
    };

    hud.consigne('Écoute, puis touche le bon panneau.');
    hud.question(IDEE);
    hud.temps(0);
    api.dire(`Qui travaille où ? ${IDEE}`);
    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu avant la première question
    api.apres(7, nouvelle);

    return () => {};
  },
};
