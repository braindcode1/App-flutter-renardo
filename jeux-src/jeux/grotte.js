// Jeu — La grotte aux peintures (histoire, CE2) : au Paléolithique, les humains ont peint des animaux et des mains
// sur les parois des grottes : c'est l'art pariétal.
// La grotte est sombre. L'enfant glisse le doigt pour déplacer la lueur que porte Renardeau ; une peinture cachée
// s'éclaire quand la lueur passe dessus, et on la touche pour la découvrir. Quatre peintures, pas de chrono.
// Images : fichiers de l'application (/images/paroi-grotte.webp, /images/peinture-*.webp) ; la lueur, le sol et les
// contours sont dessinés en code. Une couleur de secours remplace une image qui ne se charge pas.
const PEINTURES = {
  cheval: { nom: 'Un cheval !', phrase: 'Un cheval ! Au Paléolithique, les humains ont peint des chevaux sur les parois des grottes.' },
  aurochs: { nom: 'Un aurochs !', phrase: 'Un aurochs ! Les peintures sur les parois des grottes, on les appelle l\'art pariétal.' },
  cerf: { nom: 'Un cerf !', phrase: 'Un cerf ! Ces humains taillaient des outils en pierre et maîtrisaient le feu.' },
  main: { nom: 'Une main !', phrase: 'Une main ! Les humains ont aussi peint des mains sur les parois des grottes.' },
};
const NOMS = Object.keys(PEINTURES);
// six cachettes possibles sur la paroi (au-dessus de Renardeau), quatre sont tirées à chaque partie
const CACHETTES = [[-1.3, 6.05], [1.3, 6.05], [-1.3, 4.5], [1.3, 4.5], [-1.3, 2.95], [1.3, 2.95]];
const TAILLE = 1.3; // côté d'une peinture, en mètres
const Z_LUEUR = 0.75; // la lueur flotte devant la paroi
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1'); // pas de « : » ou « ? » seul en début de ligne

export default {
  id: 'grotte',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;

    // ---------- une grotte sombre : on baisse les lumières du moteur
    scene.background = new THREE.Color('#0d0a08');
    scene.fog = new THREE.Fog('#0d0a08', 11, 24);
    scene.traverse((o) => {
      if (o.isHemisphereLight) { o.intensity = 0.07; o.color.set('#c9b6a0'); o.groundColor.set('#2a1d12'); }
      if (o.isDirectionalLight) { o.intensity = 0; o.castShadow = false; }
    });
    document.body.style.background = '#0d0a08';
    api.cadrer({ debout: [[0, 3.6, 10.5], [0, 3.6, 0]], couche: [[0, 4.2, 9.5], [0, 4.2, 0]] });

    // ---------- textures (chargées depuis les fichiers de l'application)
    const charger = (nom) => new Promise((ok) => {
      new THREE.TextureLoader().load(`/images/${nom}.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null));
    });
    const [texParoi, ...texPeintures] = await Promise.all(['paroi-grotte', ...NOMS.map((n) => `peinture-${n}`)].map(charger));

    // la paroi : un grand mur au fond, deux murs de côté qui s'enfoncent vers nous, un sol de terre battue
    const matParoi = (rx, ry) => {
      const m = new THREE.MeshLambertMaterial({ color: texParoi ? '#ffffff' : '#7a6248' });
      if (texParoi) {
        const t = texParoi.clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        const r = t.image.width / t.image.height;
        t.repeat.set(rx, ry * r);
        t.needsUpdate = true;
        m.map = t;
      }
      return m;
    };
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(9, 11), matParoi(1.1, 1.35));
    fond.position.set(0, 4.5, 0);
    scene.add(fond);
    for (const cote of [-1, 1]) {
      const mur = new THREE.Mesh(new THREE.PlaneGeometry(8, 11), matParoi(1, 1.4));
      mur.position.set(cote * 4.05, 4.5, 3.4);
      mur.rotation.y = -cote * 1.2;
      scene.add(mur);
    }
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshLambertMaterial({ color: '#4a3826' }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.z = 6;
    sol.receiveShadow = true;
    scene.add(sol);
    // quelques pierres dessinées en code au pied de la paroi
    const pierre = new THREE.DodecahedronGeometry(0.3, 0);
    [[-2.3, 0.6, 1.1], [2.5, 0.9, 0.8], [-1.2, 0.5, 0.5], [0.9, 0.7, 0.4], [2.1, 4.2, 0.6], [-2.6, 3.6, 0.9]].forEach(([x, z, s], i) => {
      const p = new THREE.Mesh(pierre, new THREE.MeshLambertMaterial({ color: ['#5c4630', '#6b5139', '#4f3c29'][i % 3] }));
      p.position.set(x, 0.12 * s, z);
      p.scale.set(s * 1.4, s, s);
      p.rotation.y = i;
      scene.add(p);
    });

    // Ombres de stalactites et reliefs irréguliers en marge des peintures.
    const roche=new THREE.MeshLambertMaterial({color:'#765b40'});
    for(let i=0;i<9;i++){const h=.60+.45*Math.abs(Math.sin(i*2.7));const r=new THREE.Mesh(new THREE.ConeGeometry(.18+.07*(i%3),h,6),roche);r.rotation.z=Math.PI;r.position.set(-3.55+i*.88,8.85-h*.45,.68);scene.add(r);}
    const rebords=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),roche,12),o=new THREE.Object3D();
    for(let i=0;i<12;i++){o.position.set((i%2?1:-1)*(2.9+.3*(i%3)),.23+(i%3)*.10,1.2+Math.floor(i/2)*.38);o.scale.set(.18+.06*(i%3),.15+.04*(i%2),.22);o.rotation.set(0,i*.7,0);o.updateMatrix();rebords.setMatrixAt(i,o.matrix);}scene.add(rebords);
    // ---------- la lueur : une petite boule chaude et un halo, dessinés en code, avec une lumière qui éclaire la paroi
    const halo = (taille, couleur) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      d.addColorStop(0, couleur);
      d.addColorStop(0.35, couleur.replace('1)', '0.45)'));
      d.addColorStop(1, couleur.replace('1)', '0)'));
      g.fillStyle = d;
      g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.setScalar(taille);
      return s;
    };
    const lueur = new THREE.Group();
    const coeur = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff6d8' }));
    const grandHalo = halo(2.4, 'rgba(255,190,110,1)');
    lueur.add(coeur, halo(0.9, 'rgba(255,236,190,1)'), grandHalo);
    const lumiere = new THREE.PointLight('#ffc98a', 9, 2.1, 1.5);
    lueur.add(lumiere);
    lueur.position.set(0, 1.4, Z_LUEUR);
    scene.add(lueur);
    const cible = new THREE.Vector3(0, 1.4, Z_LUEUR);
    // une petite lumière douce près de Renardeau, pour qu'on le voie dans le noir
    const veilleuse = new THREE.PointLight('#ffb26b', 4, 3.2, 1.2);
    veilleuse.position.set(0, 2.2, 4.4);
    scene.add(veilleuse);

    // ---------- Renardeau, en bas, sous la lueur qu'il porte
    renard.groupe.position.set(0, 0, 2.6);
    api.jouer('Idle_11');

    // ---------- les quatre peintures : éclairées par les mêmes lumières que la paroi (donc cachées dans le noir),
    // aux bords adoucis pour se fondre dans la roche ; une fois découvertes, elles restent lumineuses
    const masque = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const d = g.createRadialGradient(64, 64, 34, 64, 64, 64);
      d.addColorStop(0, '#ffffff');
      d.addColorStop(1, '#000000');
      g.fillStyle = d;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const places = api.melanger(CACHETTES).slice(0, 4);
    const peintures = api.melanger(NOMS).map((nom, i) => {
      const t = texPeintures[NOMS.indexOf(nom)];
      const mat = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, alphaMap: masque, depthWrite: false, emissive: '#ffffff', emissiveIntensity: 0 });
      if (t) {
        // l'image remplit le carré sans être déformée (on rogne ce qui dépasse)
        const r = t.image.width / t.image.height;
        if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); } else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
        mat.map = t;
        mat.emissiveMap = t;
      } else { mat.color.set('#a0522d'); mat.emissive.set('#a0522d'); }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(TAILLE, TAILLE), mat);
      const [x, y] = places[i];
      const p = { nom, mat, m, x: x + (api.hasard(5) - 2) * 0.06, y: y + (api.hasard(5) - 2) * 0.06, eclat: 0, trouvee: false, pouls: 0 };
      m.position.set(p.x, p.y, 0.03);
      m.rotation.z = (api.hasard(7) - 3) * 0.03;
      scene.add(m);
      api.touchable(m, () => toucher(p));
      return p;
    });

    // ---------- le doigt déplace la lueur
    const toile = document.querySelector('#scene');
    const rayon = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), -Z_LUEUR);
    const actif = () => !api.etat.enPause && !api.etat.fini && phase === 'cherche';
    const viser = (e) => {
      rayon.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
      const p = rayon.ray.intersectPlane(plan, new THREE.Vector3());
      if (p) cible.set(Math.max(-2.6, Math.min(2.6, p.x)), Math.max(1.3, Math.min(7, p.y)), Z_LUEUR);
    };
    let doigt = null;
    const commencer=(e)=>{if(!actif())return;doigt=e.pointerId;viser(e);};
    const suivre=(e)=>{if(doigt===e.pointerId&&actif())viser(e);};
    toile.addEventListener('pointerdown',commencer);addEventListener('pointermove',suivre);
    const lever = (e) => { if (doigt === e.pointerId) doigt = null; };
    addEventListener('pointerup', lever);
    addEventListener('pointercancel', lever);
    const nettoyer=()=>{toile.removeEventListener('pointerdown',commencer);removeEventListener('pointermove',suivre);removeEventListener('pointerup',lever);removeEventListener('pointercancel',lever);};

    // ---------- déroulement
    let phase = 'intro', trouvees = 0, indices = 0, depuis = 0, bonne = -1, parle = 0, indiceRetour=0;
    const dire = (texte, duree = 0) => {
      hud.question(nb(texte));
      api.dire(texte);
      const d = duree || 1.4 + texte.length * 0.06;
      const n = ++parle;
      api.apres(d, () => { if (n === parle && phase !== 'quiz') hud.question(null); });
    };
    const IDEE = 'Au Paléolithique, les humains ont peint des animaux sur les parois des grottes. Déplace la lumière et trouve les quatre peintures cachées !';
    hud.consigne('Glisse ton doigt pour déplacer la lumière');
    hud.temps(0);
    dire(IDEE, 7.5);
    api.jouer('Talk_with_Hands_Open');
    api.apres(2.2, () => { phase = 'cherche'; });
    api.apres(7.5, () => api.jouer('Idle_11'));

    const compter = () => {
      hud.score(trouvees);
      hud.temps(trouvees / 4);
      hud.consigne(trouvees < 4 ? `Peintures trouvées : ${trouvees} / 4` : 'Les quatre peintures sont trouvées !');
    };

    const toucher = (p) => {
      if (!actif() || p.trouvee) return;
      if (p.eclat < 0.55) {
        // trop sombre : on ne voit pas encore la peinture ; la lueur s'approche pour l'éclairer
        cible.set(p.x, p.y, Z_LUEUR);
        hud.bandeau('Éclaire-la d\'abord !', '#7754BC', 900);
        return;
      }
      p.trouvee = true;
      trouvees++;
      depuis = 0;
      compter();
      api.intouchable(p.m);
      api.etinceler(new THREE.Vector3(p.x, p.y, 0.5));
      api.tween(p.m.scale, { x: 1.12, y: 1.12, z: 1 }, 0.45, 'rebond');
      // un contour doré dessiné en code autour de la peinture découverte
      const contour = new THREE.Mesh(new THREE.RingGeometry(TAILLE * 0.6, TAILLE * 0.66, 48), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0 }));
      contour.position.set(p.x, p.y, 0.05);
      scene.add(contour);
      api.tween(contour.material, { opacity: 0.9 }, 0.5);
      hud.bandeau(PEINTURES[p.nom].nom, '#2E8B57', 1000);
      dire(PEINTURES[p.nom].phrase);
      api.jouer(trouvees === 4 ? 'Victory_Cheer' : 'Clapping_Run', { boucle: false, puis: 'Idle_11' });
      exposer();
      if (trouvees === 4) {
        phase = 'pause';
        api.apres(PEINTURES[p.nom].phrase.length * 0.06 + 2, quiz);
      }
    };

    // indice doux si l'enfant cherche longtemps (aucune pénalité visible, aucun compte à rebours)
    const indice = () => {
      if(phase!=='cherche'||indiceRetour>0)return;
      const reste = peintures.filter((p) => !p.trouvee);if(!reste.length)return;
      indiceRetour=3;depuis=0;
      const p = reste.reduce((a, b) => (a.m.position.distanceTo(lueur.position) < b.m.position.distanceTo(lueur.position) ? a : b));
      indices++;
      p.pouls = 3;
      const ligne = p.y > 5.3 ? 'tout en haut' : p.y > 3.7 ? 'au milieu' : 'en bas';
      dire(`Cherche ${ligne}, ${p.x < 0 ? 'à gauche' : 'à droite'} !`);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
    };

    // une petite question pour finir : pourquoi la vraie grotte de Lascaux est fermée
    const quiz = () => {
      phase = 'quiz';nettoyer();
      parle++;
      cible.set(0, 1.4, Z_LUEUR); // la lueur redescend pour laisser voir les quatre peintures
      const q = 'En France, la grotte de Lascaux, en Dordogne, est célèbre. La vraie grotte est fermée au public. Pourquoi ?';
      hud.question(nb(q));
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      const choix = api.melanger([{ t: 'Pour protéger les peintures', ok: true }, { t: 'Parce qu\'elle est vide', ok: false }]);
      bonne = choix.findIndex((c) => c.ok);
      const els = api.boutons(choix.map((c, i) => ({
        html: `<b style="display:block;font-size:22px;line-height:1.15">${c.t}</b>`,
        classe: `texte ${['bleu', 'violet'][i]}`,
        action: () => repondre(c.ok, els[i]),
        touche: String(i + 1),
      })));
      exposer();
    };
    const repondre = (ok, el) => {
      if (phase !== 'quiz') return;
      phase = 'fin';
      el.classList.add(ok ? 'vert' : 'rouge');
      if (ok) hud.score(trouvees + 1);
      hud.bandeau(ok ? 'Bravo !' : 'Pas tout à fait…', ok ? '#2E8B57' : '#C0392B', 1000);
      const texte = ok
        ? 'Oui ! La vraie grotte de Lascaux est fermée pour protéger les peintures.'
        : 'Non, elle n\'est pas vide : la vraie grotte de Lascaux est fermée pour protéger les peintures.';
      hud.question(nb(texte));
      api.dire(texte);
      api.jouer(ok ? 'Victory_Cheer' : 'Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(texte.length * 0.06 + 1.2, () => {
        api.boutons([]);
        hud.question(null);
        api.jouer('Wave_One_Hand');
        const etoiles = (ok ? 2 : 1) + (indices <= 2 ? 1 : 0);
        api.terminer(etoiles, 'Tu as trouvé les 4 peintures ! Peindre sur les parois des grottes, c\'est l\'art pariétal, comme à Lascaux.');
      });
    };

    // pour le scénario de test : où sont la lueur et les peintures, en pixels
    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const exposer = () => {
      window.__grotte = {
        phase, trouvees, bonne, indices, decor:'reliefs-grotte',
        lueur: ecran(lueur.position),
        peintures: peintures.map((p) => ({ nom: p.nom, pt: ecran(new THREE.Vector3(p.x, p.y, 0.03)), allumee: p.eclat >= 0.55, trouvee: p.trouvee })),
      };
    };
    api.boutons([{html:'Indice',classe:'texte violet',action:indice,touche:'i'}]);
    compter();
    exposer();

    let t = 0, vu = 0;
    return (dt) => {
      t += dt;indiceRetour=Math.max(0,indiceRetour-dt);
      // la lueur suit le doigt en douceur et tremble un peu
      lueur.position.lerp(cible, Math.min(1, dt * 9));
      lumiere.intensity = 9 + Math.sin(t * 7) * 0.5 + Math.sin(t * 13) * 0.3;
      grandHalo.scale.setScalar(2.4 + Math.sin(t * 5) * 0.08);
      // Renardeau marche sous la lueur et se tourne un peu vers elle
      const vise = Math.max(-1.8, Math.min(1.8, lueur.position.x * 0.75));
      const dx = vise - renard.groupe.position.x;
      renard.groupe.position.x += dx * Math.min(1, dt * 3);
      renard.groupe.rotation.y = Math.max(-0.6, Math.min(0.6, dx * 0.9));
      veilleuse.position.x = renard.groupe.position.x;
      if (phase === 'cherche' && renard.courante === renard.actions.Idle_11 && Math.abs(dx) > 0.3) api.jouer('Walking');
      else if (renard.courante === renard.actions.Walking && Math.abs(dx) < 0.1) api.jouer('Idle_11');
      // chaque peinture s'éclaire quand la lueur passe dessus
      for (const p of peintures) {
        const d = Math.hypot(lueur.position.x - p.x, lueur.position.y - p.y);
        p.eclat = p.trouvee ? 1 : Math.max(0, Math.min(1, (1.9 - d) / 1.1));
        if (p.pouls > 0) p.pouls -= dt;
        const pouls = p.pouls > 0 ? 0.25 * (0.5 + 0.5 * Math.sin(t * 6)) : 0;
        p.mat.emissiveIntensity = p.trouvee ? 0.8 : pouls;
      }
      if (phase === 'cherche') {
        depuis += dt;
        if (depuis > 20) { depuis = 0; indice(); }
      }
      if ((vu += dt) > 0.1) { vu = 0; exposer(); }
    };
  },
};
