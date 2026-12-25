// jeux/voyage-planetes.js
// Jeu — Voyage dans l'espace (Terre et espace, après la leçon « Les huit planètes »).
// Le Soleil brille en haut à gauche. Huit emplacements numérotés sont posés sur des orbites dessinées en code.
// Manches 1 à 8 : l'enfant range les planètes, de la plus proche à la plus éloignée du Soleil, en touchant le bon nom.
// Pluton apparaît parfois parmi les choix : c'est une planète naine depuis 2006.
// Manches 9 et 10 : rocheuse ou géante ? Une erreur est toujours expliquée. Pas de chrono, pas de vies.
// Tailles et distances ne sont pas à l'échelle, et Renardeau le dit au début.
import { decorPlanetes } from '../decor-exploration-studio.js';
import { cielDegrade, themeHud, hasardLocal } from '../pilotes-visuels.js';

// Plan lisible en portrait, distances et dimensions volontairement illustratives.
const S = { x: -1.85, y: 1.65 };
const MANCHES = 10;
const IDEE = 'Le Soleil est une étoile. Huit planètes tournent autour de lui. Range-les, de la plus proche à la plus éloignée !';
const ECHELLE = "Attention : ici, les tailles et les distances ne sont pas à l'échelle.";
const PHRASE = "Me Voici Toute Mouillée, J'ai Suivi Un Nuage";
const EXPLIQUE = {
  rocheuse: 'Les rocheuses sont les quatre plus proches du Soleil : elles ont un sol dur.',
  geante: 'Les géantes sont les quatre plus éloignées : Jupiter et Saturne sont gazeuses, Uranus et Neptune sont des géantes de glace.',
};
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// peintures des planètes (canvas, formes simples)
const bandes = (couleurs) => (g, w, h) => {
  couleurs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / couleurs.length, w, h / couleurs.length + 1); });
};
const taches = (fond, tache, liste) => (g, w, h) => {
  g.fillStyle = fond;
  g.fillRect(0, 0, w, h);
  g.fillStyle = tache;
  for (const [x, y, rx, ry] of liste) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2); g.fill(); }
};

const PLANETES = [
  { nom: 'Mercure', le: 'Mercure', mot: 'Me', r: 0.22, x: -0.82, y: 1.55, rocheuse: true,
    peint: taches('#A7A39E', '#85817C', [[30, 40, 12, 10], [90, 80, 16, 12], [150, 30, 10, 9], [200, 90, 14, 11], [120, 60, 7, 6]]),
    fait: 'Mercure est la planète la plus proche du Soleil.' },
  { nom: 'Vénus', le: 'Vénus', mot: 'Voici', r: 0.28, x: -1.28, y: 0.62, rocheuse: true,
    peint: bandes(['#E9C988', '#F2D9A6', '#DDB56E', '#F2D9A6', '#E9C988']),
    fait: 'Vénus est la 2e planète. Elle est rocheuse, comme Mercure.' },
  { nom: 'Terre', le: 'la Terre', mot: 'Toute', r: 0.31, x: 0, y: 0.80, rocheuse: true,
    peint: (g, w, h) => {
      taches('#2864B7', '#2E8B57', [[40, 50, 26, 18], [70, 82, 14, 20], [150, 42, 30, 16], [176, 78, 18, 22], [222, 60, 16, 12]])(g, w, h);
      g.fillStyle = '#FFFFFF';
      g.fillRect(0, 0, w, 9);
      g.fillRect(0, h - 9, w, 9);
    },
    fait: 'La Terre, notre planète, est la 3e. Comme toutes les planètes, elle est éclairée par le Soleil.' },
  { nom: 'Mars', le: 'Mars', mot: 'Mouillée', r: 0.25, x: -0.78, y: -0.45, rocheuse: true,
    peint: (g, w, h) => {
      taches('#C8552B', '#9E3F1F', [[50, 60, 22, 12], [130, 75, 26, 14], [200, 50, 18, 10]])(g, w, h);
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, w, 7);
    },
    fait: 'Mars est la 4e planète. Mercure, Vénus, la Terre et Mars sont rocheuses : elles ont un sol dur.' },
  { nom: 'Jupiter', le: 'Jupiter', mot: "J'ai", r: 0.60, x: 1.34, y: 0.0, rocheuse: false,
    peint: (g, w, h) => {
      bandes(['#E9D3B0', '#C98E5A', '#F1E2C8', '#B5703F', '#EAD7B8', '#C98E5A', '#F1E2C8'])(g, w, h);
      g.fillStyle = '#B5482B';
      g.beginPath(); g.ellipse(170, 84, 18, 9, 0, 0, Math.PI * 2); g.fill();
    },
    fait: "Jupiter est la 5e planète, la première géante. C'est la plus grosse de toutes." },
  { nom: 'Saturne', le: 'Saturne', mot: 'Suivi', r: 0.46, x: 0.15, y: -1.9, rocheuse: false, anneaux: true,
    peint: bandes(['#E9D59A', '#D9BC72', '#F0E0B0', '#CFAE66', '#EAD7A0']),
    fait: 'Saturne est la 6e planète. Cette géante est entourée de beaux anneaux.' },
  { nom: 'Uranus', le: 'Uranus', mot: 'Un', r: 0.38, x: 1.65, y: -1.55, rocheuse: false,
    peint: bandes(['#A8E0E6', '#9AD6DE', '#B3E6EA', '#9AD6DE']),
    fait: "Uranus est la 7e planète. C'est une géante de glace, comme Neptune." },
  { nom: 'Neptune', le: 'Neptune', mot: 'Nuage', r: 0.37, x: 1.23, y: -3.0, rocheuse: false,
    peint: (g, w, h) => {
      bandes(['#3B63C9', '#3357B5', '#4570D6', '#3357B5'])(g, w, h);
      g.fillStyle = '#23324A';
      g.beginPath(); g.ellipse(90, 56, 14, 8, 0, 0, Math.PI * 2); g.fill();
    },
    fait: 'Neptune est la 8e planète, la plus éloignée du Soleil. C’est une géante de glace, comme Uranus.' },
];
const PLUTON = { nom: 'Pluton', le: 'Pluton', pluton: true };

export default {
  id: 'voyage-planetes',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;

    // ---------- espace : fond subtil, lumière directionnelle douce, étoiles en 2 dessins
    themeHud('espace');
    scene.background = cielDegrade(THREE, '#0a1634', '#081229', [[0.81,.26,.72,'rgba(61,74,147,.35)'], [.18,.66,.65,'rgba(23,105,143,.24)'], [.75,.8,.50,'rgba(114,61,125,.18)']]);
    scene.fog = null;
    for (const o of scene.children) {
      if (o.isHemisphereLight) { o.intensity = 1.55; o.groundColor.set('#8d9bc0'); }
      if (o.isDirectionalLight) { o.intensity = 1.85; o.color.set('#fff2c9'); o.position.set(-7, 4, 7); }
    }
    const reflet = new THREE.DirectionalLight('#97b8ff', .62); reflet.position.set(6,1,1); scene.add(reflet);
    decorPlanetes(api);
    api.cadrer({ debout: [[0, -0.65, 9.4], [0, -0.65, 0]], couche: [[0, -0.9, 12], [0, -0.9, 0]] });
    const hasard = hasardLocal(81);
    for(const [nEt, size, couleur, opacity] of [[220,.045,'#c7d9ff',.78],[46,.095,'#fff3d4',.94]]) {
      const pos = new Float32Array(nEt*3);
      for(let i=0;i<nEt;i++){
        pos[i*3]=(hasard()-.5)*24;pos[i*3+1]=(hasard()-.5)*22;pos[i*3+2]=-6-hasard()*8;
      }
      const geoEt=new THREE.BufferGeometry();geoEt.setAttribute('position',new THREE.BufferAttribute(pos,3));
      const etoiles=new THREE.Points(geoEt,new THREE.PointsMaterial({color:couleur,size,transparent:true,opacity,depthWrite:false}));scene.add(etoiles);
    }

    // ---------- outils : textures dessinées et panneaux de texte
    const toile = (w, h, fn) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      fn(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const panneau = (texte, l, h, fond, couleur = '#FFF8EC') => {
      const W = 512, H = Math.round((W * h) / l);
      const map = toile(W, H, (g) => {
        if (fond) {
          g.fillStyle = fond;
          g.beginPath();
          if (g.roundRect) g.roundRect(2, 2, W - 4, H - 4, H * 0.4); else g.rect(0, 0, W, H);
          g.fill();
        }
        let t = H * 0.68;
        const police = (n) => `800 ${n}px system-ui, "Segoe UI", Roboto, sans-serif`;
        g.font = police(t);
        while (g.measureText(texte).width > W * 0.86 && t > 12) { t -= 2; g.font = police(t); }
        g.fillStyle = couleur;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(texte, W / 2, H / 2 + t * 0.04);
      });
      map.anisotropy = 4;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    };

    // ---------- le Soleil : une étoile qui produit sa propre lumière
    const soleil = new THREE.Group();
    soleil.position.set(S.x, S.y, 0);
    const boule = new THREE.Mesh(new THREE.SphereGeometry(0.67, 32, 24), new THREE.MeshBasicMaterial({
      map: toile(256, 128, taches('#FFC83D', '#F2A93B', [[40, 40, 20, 12], [120, 80, 26, 14], [200, 40, 18, 12], [170, 100, 14, 8]])),
    }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: toile(128, 128, (g) => {
        const d = g.createRadialGradient(64, 64, 10, 64, 64, 64);
        d.addColorStop(0, 'rgba(255,214,100,0.95)');
        d.addColorStop(0.45, 'rgba(242,179,61,0.45)');
        d.addColorStop(1, 'rgba(242,179,61,0)');
        g.fillStyle = d;
        g.fillRect(0, 0, 128, 128);
      }),
      transparent: true, depthWrite: false,
    }));
    halo.scale.set(2.05, 2.05, 1);
    halo.position.set(0, 0, -0.2);
    soleil.add(halo, boule);
    scene.add(soleil);
    const nomSoleil = panneau('Soleil', 0.8, 0.32, '#F2B33D', '#23324A');
    nomSoleil.position.set(S.x, S.y - 0.86, 0.4);
    scene.add(nomSoleil);

    // ---------- huit orbites réellement centrées sur le Soleil ; celle en cours s'illumine
    const orbites = PLANETES.map(p => {
      const d = Math.hypot(p.x-S.x,p.y-S.y);
      const arc=new THREE.Mesh(
        new THREE.RingGeometry(d-.016,d+.016,80,1,-1.745,2.18),
        new THREE.MeshBasicMaterial({color:'#88b0e2',transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false})
      );
      arc.position.set(S.x,S.y,-.08);scene.add(arc);return arc;
    });
    let fini = false;
    const postes = PLANETES.map((p, k) => {
      const g = new THREE.Group();
      const peau = toile(256,128,(ctx,w,h)=>{
        p.peint(ctx,w,h);
        // Grain et nuages très légers, différents par planète et reproductibles.
        const hLocal=hasardLocal(31+k);for(let i=0;i<620;i++){
          ctx.fillStyle=i%2?'rgba(255,251,232,.08)':'rgba(24,33,52,.055)';
          const t=.4+hLocal()*1.7;ctx.fillRect(hLocal()*w,hLocal()*h,t,t);
        }
        if(p.nom==='Terre'){ctx.strokeStyle='rgba(255,255,255,.40)';ctx.lineWidth=2;for(let i=0;i<8;i++){const x=hLocal()*w,y=14+hLocal()*(h-28);ctx.beginPath();ctx.ellipse(x,y,10+hLocal()*15,1+hLocal()*3,-.25,0,Math.PI*2);ctx.stroke();}}
      });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(p.r, 32, 20), new THREE.MeshLambertMaterial({map:peau,emissive:'#23324e',emissiveIntensity:.13}));
      g.add(sphere);
      if (p.anneaux) {
        for(const [a0,a1,c] of [[1.24,1.52,'#d8bc8a'],[1.57,1.89,'#eadbb8']]){
          const a = new THREE.Mesh(new THREE.RingGeometry(p.r*a0,p.r*a1,56),new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide,transparent:true,opacity:.92}));
          a.rotation.set(-1.04,0,.24);g.add(a);
        }
      }
      g.position.set(p.x, p.y, 0);
      g.visible = false;
      scene.add(g);
      const rs = Math.max(p.r + 0.06, 0.27);
      const anneau = new THREE.Mesh(
        new THREE.RingGeometry(rs, rs + 0.065, 48),
        new THREE.MeshBasicMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }),
      );
      anneau.position.set(p.x, p.y, 0.02);
      const numero = panneau(String(k + 1), 0.41, 0.41, '#223b63');
      numero.position.set(p.x, p.y, 0.03);
      const nom = panneau(p.nom, p.r > 0.3 ? 1.13 : 1.0, 0.38, p.rocheuse ? '#a84b23' : '#5d43a0');
      nom.position.set(p.x, p.y - p.r - 0.22, 0.4);
      nom.visible = false;
      scene.add(anneau, numero, nom);
      const poste = { p, g, sphere, anneau, orbite:orbites[k], numero, nom, place: false };
      api.touchable(g, () => { if (poste.place && !fini) api.dire(cap(p.le)); });
      return poste;
    });

    // ---------- Renardeau sur sa plateforme spatiale, en bas à gauche
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.12, 40), new THREE.MeshLambertMaterial({ color: '#2864B7' }));
    socle.position.set(-1.45,-3.86,0.3);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 8, 48), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    bord.rotation.set(Math.PI / 2, 0, 0);
    bord.position.set(-1.45,-3.8,0.3);
    scene.add(socle, bord);
    renard.groupe.position.set(-1.45,-3.8,0.3);
    renard.groupe.scale.setScalar(0.77);
    renard.groupe.rotation.set(0, 0.25, 0);

    // ---------- déroulé
    let erreursManche=0;
    let manche = -1, juste = 0, ouvert = false, bon = -1, choix = [], courant = null, allume = -1;
    const quiz = api.melanger(['rocheuse', 'geante']);
    const COULEURS = ['bleu', 'violet', 'vert', ''];

    const exposer = () => { window['__voyage-planetes'] = { ouvert, manche, bon, n: choix.length, fini, erreurs:erreursManche,visuels:{orbites:orbites.length,places:postes.filter(p=>p.place).length,etoiles:266} }; };

    api.touchable(renard.groupe, () => {
      if (ouvert && courant) { api.dire(courant.q); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const allumer = (k) => {
      allume = k;
      postes.forEach((po, i) => {
        po.anneau.material.color.set(i === k ? '#F2B33D' : '#FFF8EC');
        po.anneau.material.opacity = i === k ? 1 : 0.45;
        po.orbite.material.color.set(i===k?'#ffd36e':'#88b0e2'); po.orbite.material.opacity=i===k?.78:.25;
      });
    };

    const sauter = (po) => {
      const y = po.p.y;
      api.tween(po.g.position, { y: y + 0.3 }, 0.22, 'sortie').then(() => api.tween(po.g.position, { y }, 0.45, 'rebond'));
    };
    const secouer = (po) => {
      api.tween(po.g.rotation, { z: 0.3 }, 0.1, 'sortie').then(() => api.tween(po.g.rotation, { z: 0 }, 0.5, 'elastique'));
    };

    /** La planète part des mains de Renardeau et vole jusqu'à son orbite. */
    const poserPlanete = (k) => {
      const po = postes[k];
      po.place = true;
      po.anneau.visible = false;
      po.numero.visible = false;
      po.g.visible = true;
      po.g.position.set(-1.3,-2.85,0.8);
      po.g.scale.setScalar(0.3);
      api.tween(po.g.scale, { x: 1, y: 1, z: 1 }, 1.0, 'sortie');
      api.tween(po.g.position, { x: po.p.x, y: po.p.y, z: 0 }, 1.0, 'entreeSortie').then(() => {
        api.etinceler(new THREE.Vector3(po.p.x, po.p.y, 0.5));
        po.nom.visible = true;
        po.nom.scale.setScalar(0.01);
        api.tween(po.nom.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
      });
    };

    const expliquerOrdre = (c, p) => {
      if (c.pluton) {
        return {
          ecrit: `Pluton est une planète naine depuis 2006. Ici, c'est ${p.le}.`,
          dit: `Pas tout à fait. Depuis 2006, Pluton n'est plus classée parmi les planètes : c'est une planète naine. Ici, c'est ${p.le}.`,
        };
      }
      const n = PLANETES.indexOf(c) + 1;
      return {
        ecrit: `${cap(c.le)} est plus loin : c'est la ${n}e planète. Ici, c'est ${p.le}.`,
        dit: `Pas tout à fait : ${c.le} est la ${n}e planète, plus loin du Soleil. Ici, c'est ${p.le}. Dans « ${PHRASE} », « ${p.mot} » donne le ${p.nom[0]} de ${p.le}.`,
      };
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      allumer(-1);
      exposer();
      api.boutons([]);
      hud.consigne('');
      hud.question(`${PHRASE} !`);
      postes.forEach((po, i) => api.apres(i * 0.2, () => { sauter(po); api.etinceler(new THREE.Vector3(po.p.x, po.p.y, 0.5)); }));
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES} ! Les huit planètes dans l'ordre : ${PHRASE}.`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      erreursManche=0;
      if (manche < 8) {
        const p = PLANETES[manche];
        const autres = api.melanger(PLANETES.slice(manche + 1)).slice(0, 3);
        if (autres.length < 3) autres.push(PLUTON);
        choix = api.melanger([p, ...autres]);
        bon = choix.indexOf(p);
        courant = {
          type: 'ordre', p,
          q: manche === 0 ? 'Quelle planète est la plus proche du Soleil ?' : `Quelle planète vient juste après ${PLANETES[manche - 1].le} ?`,
        };
        hud.consigne(`${manche + 1} / ${MANCHES} — range les planètes`);
        allumer(manche);
      } else {
        const type = quiz[manche - 8];
        const rocheuses = PLANETES.slice(0, 4), geantes = PLANETES.slice(4);
        const [bonnes, fausses] = type === 'rocheuse' ? [rocheuses, geantes] : [geantes, rocheuses];
        const p = bonnes[api.hasard(bonnes.length)];
        choix = api.melanger([p, ...api.melanger(fausses).slice(0, 3)]);
        bon = choix.indexOf(p);
        courant = {
          type, p,
          q: type === 'rocheuse' ? 'Laquelle est une planète rocheuse, avec un sol dur ?' : 'Laquelle est une planète géante, sans surface rocheuse solide ?',
        };
        hud.consigne(`${manche + 1} / ${MANCHES} — rocheuse ou géante ?`);
        allumer(-1);
      }
      hud.question(courant.q);
      api.dire(courant.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons(choix.map((c, i) => ({ html: c.nom, classe: `${COULEURS[i]} texte`.trim(), action: () => repondre(i) })));
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    const repondre = (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      api.boutons([]);
      const c = choix[i], p = courant.p, reussi = i === bon;
      if(!reussi){
        erreursManche++;
        const t=courant.type==='ordre'?expliquerOrdre(c,p):{ecrit:EXPLIQUE[courant.type],dit:EXPLIQUE[courant.type]};
        hud.bandeau('Essaie encore','#C0392B',1500);hud.question(t.ecrit);api.dire(t.dit);api.jouer('Confused_Scratch',{boucle:false,puis:'Idle_11'});
        api.apres(5,()=>{hud.question(courant.q);api.boutons(choix.map((c,k)=>({html:c.nom,classe:`${COULEURS[k]} texte`.trim(),action:()=>repondre(k),touche:String(k+1)})));ouvert=true;exposer();});return;
      }
      hud.temps((manche + 1) / MANCHES);
      if (reussi) {
        if(!erreursManche)hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        hud.bandeau(`C'était ${p.nom}`, '#C0392B', 2200);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      if (courant.type === 'ordre') {
        poserPlanete(manche);
        if (reussi) {
          hud.question(p.fait);
          api.dire(`Bravo ! ${p.fait}`);
        } else {
          const t = expliquerOrdre(c, p);
          hud.question(t.ecrit);
          api.dire(t.dit);
        }
        api.apres(reussi ? 5 : 7, nouvelle);
      } else {
        const type = courant.type;
        const mot = type === 'rocheuse' ? 'rocheuse' : 'géante';
        const po = postes[PLANETES.indexOf(p)];
        sauter(po);
        if (reussi) {
          api.etinceler(new THREE.Vector3(p.x, p.y, 0.5));
          const t = `${cap(p.le)} est bien une planète ${mot}. ${EXPLIQUE[type]}`;
          hud.question(t);
          api.dire(`Bravo ! ${t}`);
          api.apres(5, nouvelle);
        } else {
          secouer(postes[PLANETES.indexOf(c)]);
          const t = `${cap(c.le)} est une planète ${c.rocheuse ? 'rocheuse' : 'géante'}. Ici, c'était ${p.le}. ${EXPLIQUE[type]}`;
          hud.question(t);
          api.dire(`Pas tout à fait. ${t}`);
          api.apres(7, nouvelle);
        }
      }
    };

    // ---------- présentation
    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Range les huit planètes');
    hud.question(IDEE);
    api.dire(`Voyage dans l'espace ! ${IDEE} ${ECHELLE}`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
    api.apres(4.5, () => hud.question(ECHELLE));
    exposer();
    api.apres(9, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      for (const po of postes) po.sphere.rotation.y += dt * 0.5;
      boule.rotation.y += dt * 0.15;
      const h = 2.05 + Math.sin(t * 2) * .10;
      halo.scale.set(h, h, 1);
      postes.forEach((po, i) => po.anneau.scale.setScalar(i === allume && !po.place ? 1 + 0.1 * Math.sin(t * 6) : 1));
    };
  },
};
