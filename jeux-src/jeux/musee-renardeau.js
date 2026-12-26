// jeux/musee-renardeau.js
// Jeu — Au musée (arts plastiques, après la leçon « Le portrait »).
// Renardeau fait visiter un musée dessiné en code. Chaque tableau est une petite vitrine encadrée :
// un portrait (un animal officiel qui pose devant un médaillon), un paysage (collines, mer ou montagnes
// dessinées avec des formes simples) ou une nature morte (objets officiels posés sur une table).
// L'enfant choisit avec trois gros boutons : Portrait, Paysage, Nature morte. Une erreur est toujours expliquée.
// Pas de chrono, pas de vies. Aucun personnage ni animal n'est dessiné en code.
const ORDRE = ['portrait', 'paysage', 'nature'];
const TYPES = {
  portrait: { nom: 'un portrait', mot: 'Portrait', classe: '' },
  paysage: { nom: 'un paysage', mot: 'Paysage', classe: 'vert' },
  nature: { nom: 'une nature morte', mot: 'Nature morte', classe: 'violet' },
};
const ANIMAUX = {
  mouton: 'le mouton', lion: 'le lion', vache: 'la vache', cochon: 'le cochon',
  poule: 'la poule', canard: 'le canard', poussin: 'le poussin', loup: 'le loup',
};
const OBJETS = {
  pomme: 'une pomme', gobelet: 'un gobelet', 'bocal-ferme': 'un bocal', crepe: 'une crêpe', bonbon: 'un bonbon',
  champignon: 'un champignon', 'sachet-ferme': 'un sachet', lampion: 'un lampion', crayon: 'un crayon',
};
const PAYSAGES = {
  campagne: 'des collines, des arbres, une maison et le ciel',
  mer: 'la mer, un bateau et le ciel',
  montagne: 'des montagnes, un lac et des sapins',
};
const N = 9;
export const composerPlanMusee = melanger => melanger(['portrait','portrait','portrait','paysage','paysage','paysage','nature','nature','nature']);
export const indiceObservation=t=>({portrait:'Cherche qui pose au centre du tableau.',paysage:'Observe le ciel, le relief et le lieu représenté.',nature:'Observe les choses qui sont posées ensemble.'})[t];
const ECART = 5;
const IDEE = 'Un portrait montre une personne ou un animal. Un paysage montre un lieu. Une nature morte montre des objets.';

export default {
  id: 'musee-renardeau',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    scene.background=new THREE.Color('#E9DFCE');scene.fog=null;

    // ---------- caméra qui glisse de tableau en tableau
    const cam = { x: 0 };
    const viser = () => api.cadrer({
      debout: [[cam.x, 2.6, 6], [cam.x, 1.6, -1]],
      couche: [[cam.x, 2.4, 6.5], [cam.x, 2.0, -1]],
    });
    viser();

    // ---------- outils de dessin
    const mats = {};
    const mat = (c) => (mats[c] ||= new THREE.MeshLambertMaterial({ color: c }));
    const boite = (g, w, h, d, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    const boule = (g, r, c, x, y, z, base = false) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), base ? new THREE.MeshBasicMaterial({ color: c }) : mat(c));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    const demiSphere = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const colline = (g, x, z, sx, sy, c) => {
      const m = new THREE.Mesh(demiSphere, mat(c));
      m.position.set(x, 0, z);
      m.scale.set(sx, sy, 0.16);
      g.add(m);
    };
    const geoTronc = new THREE.CylinderGeometry(0.03, 0.035, 0.12, 8);
    const geoSapin = new THREE.ConeGeometry(0.14, 0.36, 10);
    const sapin = (g, x, z, s = 1) => {
      const a = new THREE.Group();
      const t = new THREE.Mesh(geoTronc, mat('#8A5A33'));
      t.position.y = 0.06;
      const f = new THREE.Mesh(geoSapin, mat('#1F5B45'));
      f.position.y = 0.3;
      a.add(t, f);
      a.position.set(x, 0, z);
      a.scale.setScalar(s);
      g.add(a);
    };
    const cone = (g, r, h, c, x, y, z, faces = 24) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, faces), mat(c));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // ---------- le musée : parquet, mur crème, plinthe
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(140, 30), mat('#D9B98C'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(20, 0, 0);
    sol.receiveShadow = true;
    scene.add(sol);
    for (let i = 0; i < 40; i++) {
      const lame = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 30), new THREE.MeshBasicMaterial({ color: '#C49E6C' }));
      lame.rotation.x = -Math.PI / 2;
      lame.position.set(-6 + i * 1.4, 0.003, 0);
      scene.add(lame);
    }
    const mur = new THREE.Mesh(new THREE.PlaneGeometry(140, 9), mat('#FFF8EC'));
    mur.position.set(20, 4.5, -1.32);
    scene.add(mur);
    boite(scene,140,.22,.06,'#8A5A33',20,.11,-1.29);
    // Galerie d'arts : panneaux de bois, pilastres, corniche et deux éclairages doux.
    boite(scene,140,.16,.12,'#C6A777',20,3.98,-1.20);
    boite(scene,140,.12,.08,'#9D7650',20,1.0,-1.20);
    for(let i=0;i<10;i++){
      const X=i*ECART-2.5;
      boite(scene,.22,4.0,.22,'#F1E2CA',X,2.0,-1.16);
      boite(scene,.42,.18,.27,'#D3AA77',X,.15,-1.11);
      boite(scene,.42,.16,.27,'#D3AA77',X,4.0,-1.11);
    }
    const focus=new THREE.PointLight('#FFE0AE',1.8,5.0);focus.position.set(0,4.25,.25);scene.add(focus);
    const plaque=(g,texte)=>{
      const c=document.createElement('canvas');c.width=512;c.height=100;
      const ctx=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
      const a=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.205),new THREE.MeshBasicMaterial({map:t}));a.position.set(0,-.35,.37);g.add(a);
      const maj=(txt,col='#23324A')=>{ctx.fillStyle='#FFF8EC';ctx.fillRect(0,0,512,100);ctx.fillStyle=col;ctx.font='bold 50px sans-serif';ctx.textAlign='center';ctx.fillText(txt,256,64,480);t.needsUpdate=true;};
      maj(texte);return maj;
    };

    /** Une vitrine encadrée sur le mur : intérieur x de -1 à 1, y de 0 à 1,8 (repère local). */
    const cadre = (X, fond, plancher) => {
      const g = new THREE.Group();
      g.position.set(X, 1.3, -0.95);
      scene.add(g);
      boite(g, 2.0, 1.8, 0.02, fond, 0, 0.9, -0.34);
      boite(g, 0.02, 1.8, 0.7, fond, -1.0, 0.9, 0);
      boite(g, 0.02, 1.8, 0.7, fond, 1.0, 0.9, 0);
      boite(g, 2.0, 0.02, 0.7, fond, 0, 1.8, 0);
      boite(g, 2.0, 0.06, 0.7, plancher, 0, -0.03, 0);
      // cadre doré
      boite(g, 2.36, 0.18, 0.12, '#F2B33D', 0, 1.89, 0.36);
      boite(g, 2.36, 0.18, 0.12, '#F2B33D', 0, -0.09, 0.36);
      boite(g, 0.18, 1.8, 0.12, '#F2B33D', -1.09, 0.9, 0.36);
      boite(g, 0.18, 1.8, 0.12, '#F2B33D', 1.09, 0.9, 0.36);
      // petite lampe au-dessus et cartel blanc à droite
      boite(g, 0.6, 0.07, 0.22, '#23324A', 0, 2.12, 0.5);
      boite(g, 0.05, 0.05, 0.4, '#23324A', 0, 2.12, 0.25);
      g.userData.cartel=plaque(g,'ŒUVRE '+(Math.round(X/ECART)+1));
      return g;
    };

    // ---------- les trois sortes de tableaux
    const campagne = (g) => {
      boule(g, 0.16, '#F2B33D', 0.62, 1.42, -0.3, true);
      boule(g, 0.11, '#FFFFFF', -0.55, 1.42, -0.3);
      boule(g, 0.14, '#FFFFFF', -0.4, 1.48, -0.3);
      boule(g, 0.1, '#FFFFFF', -0.25, 1.42, -0.3);
      colline(g, -0.42, -0.22, 0.55, 0.62, '#3AA565');
      colline(g, 0.45, -0.15, 0.5, 0.42, '#2E8B57');
      boite(g, 0.28, 0.22, 0.22, '#FFFFFF', 0.3, 0.11, 0.08);
      const toit = cone(g, 0.24, 0.18, '#C0392B', 0.3, 0.31, 0.08, 4);
      toit.rotation.y = Math.PI / 4;
      boite(g, 0.07, 0.11, 0.01, '#8A5A33', 0.3, 0.055, 0.195);
      sapin(g, -0.75, 0.12, 1.1);
      sapin(g, -0.15, 0.2, 0.9);
      sapin(g, 0.75, 0.1, 1.2);
    };
    const mer = (g) => {
      boule(g, 0.17, '#F2B33D', -0.6, 1.38, -0.3, true);
      boule(g, 0.1, '#FFFFFF', 0.45, 1.45, -0.3);
      boule(g, 0.13, '#FFFFFF', 0.6, 1.5, -0.3);
      boite(g, 2.0, 0.55, 0.02, '#2864B7', 0, 0.27, -0.32);
      for (const [x, y] of [[-0.6, 0.42], [-0.1, 0.3], [0.65, 0.2], [-0.45, 0.14]]) boite(g, 0.26, 0.025, 0.01, '#FFFFFF', x, y, -0.3);
      boite(g, 0.44, 0.1, 0.12, '#8A5A33', 0.3, 0.44, -0.24);
      boite(g, 0.02, 0.4, 0.02, '#23324A', 0.3, 0.66, -0.24);
      cone(g, 0.15, 0.34, '#FFFFFF', 0.4, 0.68, -0.24, 3);
      boule(g, 0.05, '#E8731A', -0.5, 0.03, 0.15);
      boule(g, 0.04, '#FFFFFF', 0.6, 0.03, 0.2);
    };
    const montagne = (g) => {
      boule(g, 0.13, '#F2B33D', 0.72, 1.5, -0.3, true);
      cone(g, 0.58, 1.25, '#8A94A6', -0.4, 0.625, -0.2);
      cone(g, 0.19, 0.4, '#FFFFFF', -0.4, 1.05, -0.2);
      cone(g, 0.5, 1.0, '#6F7A8E', 0.42, 0.5, -0.12);
      cone(g, 0.16, 0.32, '#FFFFFF', 0.42, 0.84, -0.12);
      const lac = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.012, 28), mat('#2864B7'));
      lac.scale.set(1.5, 1, 0.6);
      lac.position.set(0.05, 0.006, 0.17);
      g.add(lac);
      sapin(g, -0.8, 0.18, 1.1);
      sapin(g, -0.55, 0.24, 0.8);
      sapin(g, 0.8, 0.2, 1.1);
    };
    const natureMorte = (g, noms) => {
      boite(g, 1.85, 0.5, 0.55, '#8A5A33', 0, 0.25, 0);
      boite(g, 1.9, 0.03, 0.6, '#FFF8EC', 0, 0.515, 0);
      boite(g, 1.9, 0.18, 0.01, '#FFF8EC', 0, 0.44, 0.3);
      noms.forEach((n, k) => {
        if(!disponibles.has(n))return;
        const o=api.copie(n);o.position.set(-.55+k*.55,.53,.02);o.rotation.y=(k-1)*.35;g.add(o);
      });
    };
    const lister = (noms) => {
      const m = noms.map((n) => OBJETS[n]);
      return `${m.slice(0, -1).join(', ')} et ${m[m.length - 1]}`;
    };

    // ---------- préparation des neuf tableaux
    const disponibles=new Set();
    await Promise.all(Object.keys(OBJETS).map(async n=>{try{await api.chargerObjets([n],.45);disponibles.add(n);}catch{}}));
    const plan=composerPlanMusee(api.melanger);
    const choixAnimaux = api.melanger(Object.keys(ANIMAUX)).slice(0, 3);
    const choixPaysages = api.melanger(Object.keys(PAYSAGES));
    const choixObjets=api.melanger(disponibles.size?[...disponibles]:Object.keys(OBJETS));
    let kObjet = 0;
    const prendreObjets = () => [0, 1, 2].map(() => choixObjets[(kObjet++) % choixObjets.length]);

    // les animaux des portraits d'abord (null si le modèle ne charge pas : le tableau devient une nature morte)
    let kAnimal = 0;
    const amis = await Promise.all(plan.map((type, i) => {
      if (type !== 'portrait') return Promise.resolve(null);
      const nom = choixAnimaux[kAnimal++];
      return api.animal(nom, { taille: 0.95, position: [i * ECART, 1.3, -0.95], tourne: 0, toucher: false })
        .then((a) => (a ? { a, nom } : null)).catch(() => null);
    }));

    const fondsPortrait = ['#7754BC', '#2864B7', '#2E8B57'];
    let kPaysage = 0, kFond = 0;
    const tableaux = plan.map((type0, i) => {
      const X = i * ECART;
      let type = type0;
      if (type === 'portrait' && !amis[i]) type = 'nature';
      if (type === 'portrait') {
        const g = cadre(X, fondsPortrait[kFond++ % 3], '#C0392B');
        const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 10, 48), mat('#F2B33D'));
        anneau.position.set(0, 0.85, -0.31);
        const disque = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), mat('#FFF8EC'));
        disque.position.set(0, 0.85, -0.325);
        g.add(anneau, disque);
        const nom = ANIMAUX[amis[i].nom];
        return { type, X, g, ami: amis[i].a, fait: `Un portrait montre une personne ou un animal qui pose. Ici, c'est ${nom} : c'est le sujet du tableau.` };
      }
      if (type === 'paysage') {
        const p = choixPaysages[kPaysage++];
        const g = cadre(X, p === 'mer' ? '#BFE6FF' : p === 'montagne' ? '#CFE8FF' : '#8FD3FF', p === 'mer' ? '#F1D9A7' : '#8FD16A');
        ({ campagne, mer, montagne })[p](g);
        return { type, X, g, ami: null, fait: `Un paysage montre un lieu : ici, ${PAYSAGES[p]}.` };
      }
      const g = cadre(X, '#3B2A20', '#2A1E17');
      const noms = prendreObjets();
      natureMorte(g, noms);
      return { type, X, g, ami: null, fait: `Une nature morte montre des objets posés : ici, ${lister(noms)}.` };
    });

    // ---------- Renardeau, à gauche du tableau, sous le cadre
    renard.groupe.position.set(-.94, 0, 0.6);
    renard.groupe.scale.setScalar(0.75);
    renard.groupe.rotation.y = 0;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });

    let manche = -1, juste = 0, ouvert = false;
    const els = api.boutons(ORDRE.map((t, i) => ({
      html: TYPES[t].mot,
      classe: `${TYPES[t].classe} texte`.trim(),
      action: () => repondre(t),
      touche: String(i + 1),
    })));

    const exposer = () => {
      const t = tableaux[manche];
      window['__musee-renardeau'] = {
        ouvert, manche, total: N, juste,
        bon: t ? ORDRE.indexOf(t.type) : -1,
        points: els.map((e) => {
          const r = e.getBoundingClientRect();
          return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
        }),
      };
    };

    api.touchable(renard.groupe, () => {
      if(ouvert){
        const indice=indiceObservation(tableaux[manche].type);hud.question('Indice : '+indice);api.dire(indice);api.jouer('Talk_with_Right_Hand_Open');
      }
    });

    const finir = () => {
      hud.question(null);
      hud.consigne('');api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire(`${juste} sur ${N} ! Portrait, paysage, nature morte : tu sais les reconnaître.`);
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${N} ! Portrait, paysage, nature morte : tu sais les reconnaître.`);
    };

    const nouvelle = async () => {
      manche++;
      exposer();
      if (manche >= N) return finir();
      const t = tableaux[manche];
      hud.question(null);
      hud.consigne(`Tableau ${manche + 1} / ${N}`);
      if (manche > 0) {
        renard.groupe.rotation.y = Math.PI / 2;
        api.jouer('Walking');
        api.tween(renard.groupe.position, { x: t.X - .94 }, 1.6, 'entreeSortie');
        await api.tween(cam, { x: t.X }, 1.6, 'entreeSortie');
        renard.groupe.rotation.y = 0;
      }
      hud.question('Portrait, paysage ou nature morte ?');
      api.dire('Regarde ce tableau. Portrait, paysage ou nature morte ?');
      api.jouer('Talk_with_Hands_Open');
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const repondre = (type) => {
      if (!ouvert) return;
      ouvert = false;
      const t = tableaux[manche];
      hud.temps((manche + 1) / N);
      t.g.userData.cartel(type===t.type?'✓ OBSERVÉ':'→ À REVOIR',type===t.type?'#2E8B57':'#E8731A');
      if (type === t.type) {
        hud.score(++juste);
        exposer();
        api.etinceler(new THREE.Vector3(t.X, 2.6, -0.4));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(t.fait);
        api.dire(`Bravo ! C'est ${TYPES[t.type].nom}. ${t.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
        t.ami?.reagir(true);
        api.apres(5, nouvelle);
      } else {
        exposer();
        hud.bandeau(`C'était ${TYPES[t.type].nom}`, '#C0392B', 2200);
        hud.question(t.fait);
        api.dire(`Pas tout à fait : tu as choisi ${TYPES[type].nom}. C'était ${TYPES[t.type].nom}. ${t.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(7, nouvelle);
      }
    };

    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute Riko, puis choisis.');
    hud.question(IDEE);
    api.dire(`Bienvenue au musée ! ${IDEE}`);
    exposer();
    api.apres(8, nouvelle);

    return () => {
      focus.position.x=cam.x;viser();
    };
  },
};
