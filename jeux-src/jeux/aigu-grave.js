// jeux/aigu-grave.js
// Jeu — Aigu ou grave ? (arts, éducation musicale : leçon 268 « Son aigu, son grave »).
// Renardeau fait entendre un petit motif de trois notes, fabriqué par WebAudio. Il n'y a aucun fichier son.
// L'enfant dit si le son est aigu ou grave, ou bien fort ou doux.
// Une haute « échelle des sons » est dessinée en code, comme un xylophone debout : les barres longues en bas pour le
// grave, les barres courtes en haut pour l'aigu. Après chaque réponse, une étoile montre la hauteur du son.
// Le haut-parleur envoie de grands cercles pour un son fort et de petits cercles pour un son doux.
// Compagnons : la souris en haut de l'échelle (aigu) et la vache au pied (grave).
// 8 manches, sans chrono et sans vies. Une erreur est toujours expliquée.
const MANCHES = 8;
const IDEE = "Un son aigu est haut, comme le cri d'une souris. Un son grave est bas, comme le meuh d'une vache.";
const VOLUME = "Fort ou doux, ce n'est pas pareil : c'est le volume du son.";
const GRIS='#5B6B85';
export function sonParametres(son){
  // Même onde et même enveloppe pour toutes les hauteurs; seule la fréquence ou le niveau change.
  return {frequence:son.hauteur==='aigu'?1046.5:130.8,gain:({fort:.24,moyen:.12,doux:.035})[son.volume]??.12,onde:'sine'};
}
export function tirerSons(melanger,hasard){
  const types=['h','h','v','h','v','h','v','h'];
  const hH=[...melanger(['aigu','grave']),...melanger(['aigu','grave',hasard(2)?'aigu':'grave'])];
  const vV=melanger(['fort','doux',hasard(2)?'fort':'doux']);let ih=0,iv=0;
  return types.map(type=>{
    if(type==='h'){const hauteur=hH[ih++],piege=hauteur==='aigu'?'doux':'fort';
      return {type,hauteur,volume:ih<=2?'moyen':(hasard(3)?piege:(piege==='doux'?'fort':'doux'))};}
    return {type,volume:vV[iv++],hauteur:hasard(2)?'aigu':'grave'};
  });
}

export default {
  id: 'aigu-grave',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 12], [0, 2.9, 0]], couche: [[0, 2.9, 11.5], [0, 2.3, 0]] });
    await api.chargerObjets(['etoile'], 0.5);

    // ---------- son (WebAudio, généré dans le téléphone). Le contexte est créé au premier geste de l'enfant.
    let ctx=null;const actifs=new Set();let relectures=0;
    const creerCtx = () => {
      if (ctx) return ctx;
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { ctx = null; }
      return ctx;
    };
    const reveiller = () => {
      const c = creerCtx();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    };
    for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, reveiller, { capture: true, passive: true });

    const note = (c, f, t, d, g, aigu) => {
      const o = c.createOscillator();
      o.type='sine';
      o.frequency.value = f;
      const filtre = c.createBiquadFilter();
      filtre.type = 'lowpass';
      filtre.frequency.value=4200;
      const v = c.createGain();
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(g, t + 0.03);
      v.gain.setValueAtTime(g, t + d - 0.1);
      v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(filtre).connect(v).connect(c.destination);
      actifs.add(o);o.onended=()=>{actifs.delete(o);try{o.disconnect();filtre.disconnect();v.disconnect();}catch{}};o.start(t);
      o.stop(t+d+.03);
    };
    /** Petit motif de trois notes (ta-ti-ta) : aigu (do aigu) ou grave (do grave), fort, moyen ou doux. */
    const jouerSon = (s) => {
      try {
        const c = creerCtx();
        if (!c) return;
        if (c.state === 'suspended') c.resume().catch(() => {});
        for(const o of actifs){try{o.stop();}catch{}}actifs.clear();
        const aigu=s.hauteur==='aigu',params=sonParametres(s),base=params.frequence,g=params.gain;
        let t = c.currentTime + 0.05;
        for (const k of [1, 1.26, 1]) { note(c, base * k, t, 0.34, g, aigu); t += 0.4; }
      } catch (e) { /* pas de son sur cet appareil : le jeu continue */ }
    };

    // ---------- décor : plancher de la salle de musique
    const plancher = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.MeshLambertMaterial({ color: '#E9C99A' }));
    plancher.rotation.x = -Math.PI / 2;
    plancher.position.set(0, 0.015, 0.2);
    plancher.receiveShadow = true;
    scene.add(plancher);
    // Studio acoustique : parois isolantes, régie et motifs de mousse.
    scene.background=new THREE.Color('#E3E9F8');
    const box=(w,h,d,x,y,z,c)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;scene.add(a);return a;};
    box(11,7,.14,0,3.55,-2.5,'#DCE5F3');
    for(const x of [-3.1,3.1]){
      box(1.35,4.6,.15,x,2.7,-2.28,'#384767');
      for(let j=0;j<8;j++)box(1.15,.22,.11,x,.85+j*.50,-2.11,j%2?'#62729B':'#9AA9C8');
    }
    for(let i=0;i<14;i++)box(.025,.013,4.6,-3.15+i*.48,.023,.2,'#C49A5C');

    // ---------- haut-parleur (à gauche) : petit cône en haut (aigus), gros cône en bas (graves)
    const HP = { x: -1.7, z: -0.8 };
    const hp = new THREE.Group();
    hp.position.set(HP.x, 0, HP.z);
    const pied = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.6), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    pied.position.y = 0.45;
    const caisse = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.8), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
    caisse.position.y = 1.8;
    pied.castShadow = caisse.castShadow = true;
    hp.add(pied, caisse);
    const matTweeter = new THREE.MeshLambertMaterial({ color: GRIS });
    const matWoofer = new THREE.MeshLambertMaterial({ color: GRIS });
    const cone = (y, r, mat) => {
      const bord = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 36), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      bord.rotation.x = Math.PI / 2;
      bord.position.set(0, y, 0.42);
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.04, 36), mat);
      disque.rotation.x = Math.PI / 2;
      disque.position.set(0, y, 0.45);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.25, 16, 12), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      dome.position.set(0, y, 0.47);
      hp.add(bord, disque, dome);
    };
    cone(2.3, 0.22, matTweeter);
    cone(1.4, 0.46, matWoofer);
    scene.add(hp);
    // Vumètre masqué pendant l'écoute : il ne révèle le niveau qu'après la réponse.
    const niveaux=[];
    for(let i=0;i<3;i++){
      const m=new THREE.Mesh(new THREE.BoxGeometry(.16,.44,.10),new THREE.MeshLambertMaterial({color:'#BFC9D8'}));
      m.position.set(HP.x-.30+i*.23,.57,HP.z+.55);scene.add(m);niveaux.push(m);
    }

    // ---------- échelle des sons (à droite) : barres longues en bas (grave), courtes en haut (aigu)
    const EC = { x: 1.55, z: -0.8 };
    const COULEURS = ['#1F5B45', '#2864B7', '#7754BC', '#2E8B57', '#F2B33D', '#E8731A', '#C0392B'];
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 12), mat('#23324A'));
    poteau.position.set(EC.x, 2.1, EC.z - 0.32);
    const socle = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.6), mat('#23324A'));
    socle.position.set(EC.x, 0.08, EC.z - 0.3);
    scene.add(poteau, socle);
    const barres = COULEURS.map((c, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.3 - i * 0.12, 0.22, 0.5), mat(c));
      b.position.set(EC.x, 1.0 + i * 0.5, EC.z);
      b.castShadow = b.receiveShadow = true;
      scene.add(b);
      return b;
    });
    const Y_AIGU = 1.0 + 6 * 0.5;
    const Y_GRAVE = 1.0;

    const etiquette = (texte, fond, x, y, z) => {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 112;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.beginPath();
      if (g.roundRect) g.roundRect(4, 4, 312, 104, 40); else g.rect(4, 4, 312, 104);
      g.fill();
      g.fillStyle = '#FFF8EC';
      g.font = 'bold 64px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, 160, 60);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
      sp.scale.set(1.3, 0.455, 1);
      sp.position.set(x, y, z);
      scene.add(sp);
      return sp;
    };
    etiquette('AIGU', '#7754BC', EC.x, 4.95, EC.z);
    etiquette('GRAVE', '#2864B7', EC.x, 0.42, EC.z + 0.45);

    // étoile qui montre la hauteur du son, à gauche de l'échelle
    const etoile = api.copie('etoile');
    etoile.position.set(0.68, 2.25, -0.6);
    etoile.scale.setScalar(0.01);
    scene.add(etoile);

    // ---------- Renardeau et ses compagnons
    renard.groupe.position.set(-0.3, 0, 1.4);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const [souris, vache] = await Promise.all([
      api.animal('souris', { taille: 0.45, position: [EC.x, Y_AIGU + 0.11, EC.z], tourne: 0 }).catch(() => null),
      api.animal('vache', { taille: 0.85, position: [2.45, 0, 1.7], tourne: -0.3 }).catch(() => null),
    ]);

    // ---------- cercles de son envoyés par le haut-parleur
    const geoAnneau = new THREE.TorusGeometry(0.42, 0.05, 8, 40);
    const anneau = (echelle, opacite, couleur) => {
      const m = new THREE.Mesh(geoAnneau, new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: opacite, depthWrite: false }));
      m.position.set(HP.x, 1.8, HP.z + 0.5);
      scene.add(m);
      api.tween(m.scale, { x: echelle, y: echelle, z: echelle }, 1.1, 'sortie');
      api.tween(m.material, { opacity: 0 }, 1.1, 'lineaire');
      api.tween(m.position, { z: m.position.z + 1.6 }, 1.1, 'sortie').then(() => { scene.remove(m); m.material.dispose(); });
    };
    const vibrer = () => {
      api.tween(hp.scale, { x: 1.05, y: 1.05, z: 1.05 }, 0.12, 'sortie').then(() => api.tween(hp.scale, { x: 1, y: 1, z: 1 }, 0.4, 'elastique'));
    };
    /** Fait entendre le son. Les cercles sont toujours les mêmes, pour ne pas donner la réponse. */
    const ecouterSon = (s) => {
      jouerSon(s);
      vibrer();
      for (let i = 0; i < 3; i++) api.apres(i * 0.4, () => anneau(1.7, 0.5, '#2864B7'));
    };
    /** Après la réponse : l'étoile montre la hauteur et le bon cône brille. Les cercles montrent le volume. */
    const montrer = (s) => {
      const n=s.volume==='fort'?3:s.volume==='doux'?1:2;niveaux.forEach((b,i)=>b.material.color.set(i<n?'#F2B33D':'#BFC9D8'));
      const aigu = s.hauteur === 'aigu';
      (aigu ? matTweeter : matWoofer).color.set('#F2B33D');
      const y = (aigu ? Y_AIGU : Y_GRAVE) - 0.25;
      api.tween(etoile.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
      api.tween(etoile.position, { y }, 0.6, 'entreeSortie').then(() => api.etinceler(new THREE.Vector3(EC.x, y + 0.25, EC.z + 0.4)));
      if (s.volume === 'fort') for (let i = 0; i < 4; i++) api.apres(i * 0.22, () => anneau(2.4, 0.9, '#E8731A'));
      else if (s.volume === 'doux') for (let i = 0; i < 2; i++) api.apres(i * 0.45, () => anneau(1.15, 0.3, '#2E8B57'));
      else for (let i = 0; i < 3; i++) api.apres(i * 0.3, () => anneau(1.7, 0.55, '#7754BC'));
    };
    const effacer = () => {
      matTweeter.color.set(GRIS);
      matWoofer.color.set(GRIS);niveaux.forEach(b=>b.material.color.set('#BFC9D8'));
      api.tween(etoile.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie');
    };

    // ---------- les manches
    const tirage=tirerSons(api.melanger,api.hasard);

    const expliquer = (s) => {
      if (s.type === 'h') {
        const base = s.hauteur === 'aigu'
          ? "Un son aigu est haut et fin, comme le cri d'une souris."
          : "Un son grave est bas et gros, comme le meuh d'une vache.";
        const piege = s.hauteur === 'aigu' && s.volume === 'doux' ? ' Même tout doux, un son peut être aigu.'
          : s.hauteur === 'grave' && s.volume === 'fort' ? ' Même très fort, un son peut être grave.' : '';
        return base + piege;
      }
      const base = s.volume === 'fort' ? "Un son fort s'entend de loin." : "Un son doux s'entend à peine.";
      return `${base} Il était ${s.hauteur} : le volume et la hauteur, ce n'est pas pareil.`;
    };

    let manche = -1, juste = 0, ouvert = false, bon = -1, phase = 'chargement';
    const exposer = () => {
      const etatJeu={phase,ouvert,bon,manche,juste,relectures,son:tirage[manche]??null};
      window.__aiguGrave = etatJeu;
      window['__aigu-grave'] = etatJeu;
    };

    const rejouer = () => {
      if (!ouvert) return;
      relectures++;exposer();ecouterSon(tirage[manche]);
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
    };
    api.touchable(renard.groupe, rejouer);
    api.touchable(hp, rejouer);

    const ouvrir = () => {
      const s = tirage[manche];
      const reecouter = { html: '🔁', classe: 'encre', action: rejouer };
      if (s.type === 'h') {
        api.boutons([
          { html: '🐭 Aigu', classe: 'texte violet', action: () => repondre('aigu'), touche: 'ArrowUp' },
          { html: '🐮 Grave', classe: 'texte bleu', action: () => repondre('grave'), touche: 'ArrowDown' },
          reecouter,
        ]);
        bon = s.hauteur === 'aigu' ? 0 : 1;
      } else {
        api.boutons([
          { html: '🔊 Fort', classe: 'texte', action: () => repondre('fort'), touche: 'ArrowUp' },
          { html: '🤫 Doux', classe: 'texte vert', action: () => repondre('doux'), touche: 'ArrowDown' },
          reecouter,
        ]);
        bon = s.volume === 'fort' ? 0 : 1;
      }
      ouvert = true;
      phase = 'question';
      exposer();
    };

    const finir = () => {
      phase = 'fin';
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} bonne${s} réponse${s} sur ${MANCHES}. Aigu, c'est haut ; grave, c'est bas ; fort ou doux, c'est le volume !`;
      hud.question(phrase);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      souris?.jouer('Danse');
      vache?.jouer('Danse');
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      ouvert = false;
      phase = 'ecoute';
      exposer();
      effacer();
      api.boutons([]);
      const s = tirage[manche];
      const q = s.type === 'h' ? 'Ce son est-il aigu ou grave ?' : 'Ce son est-il fort ou doux ?';
      hud.consigne(`Son ${manche + 1} / ${MANCHES} — écoute bien`);
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(1.5, () => ecouterSon(s));
      api.apres(2.7, ouvrir);
    };

    const repondre = (r) => {
      if (!ouvert) return;
      ouvert = false;
      phase = 'reponse';
      api.boutons([]);
      const s = tirage[manche];
      const vraie = s.type === 'h' ? s.hauteur : s.volume;
      const ok = r === vraie;
      hud.temps((manche + 1) / MANCHES);
      montrer(s);
      const fait = expliquer(s);
      const ami = s.hauteur === 'aigu' ? souris : vache;
      if (ok) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(fait);
        api.dire(`Bravo ! C'était un son ${vraie}. ${fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
      } else {
        hud.bandeau(`C'était un son ${vraie}`, '#C0392B', 2000);
        hud.question(`C'était un son ${vraie}. ${fait}`);
        api.dire(`Pas tout à fait : c'était un son ${vraie}. ${fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
      }
      exposer();
      api.apres(ok ? 4.5 : 6, nouvelle);
    };

    /** Démonstration : un son aigu, puis un son grave (lancée par le bouton, pour que le téléphone accepte le son). */
    const demo = () => {
      if (phase !== 'intro') return;
      phase = 'demo';
      exposer();
      api.boutons([]);
      hud.consigne('Écoute bien les deux sons.');
      hud.question('Voici un son aigu : il est haut.');
      api.dire('Voici un son aigu.');
      api.apres(1.3, () => {
        const s = { hauteur: 'aigu', volume: 'moyen' };
        ecouterSon(s);
        montrer(s);
        souris?.jouer('Coucou');
      });
      api.apres(3.8, () => {
        effacer();
        hud.question('Voici un son grave : il est bas.');
        api.dire('Voici un son grave.');
      });
      api.apres(5.1, () => {
        const s = { hauteur: 'grave', volume: 'moyen' };
        ecouterSon(s);
        montrer(s);
        vache?.jouer('Coucou');
      });
      api.apres(7.8,()=>{effacer();hud.question('Même hauteur : maintenant un son doux.');api.dire('Même hauteur, son doux.');ecouterSon({hauteur:'aigu',volume:'doux'});montrer({hauteur:'aigu',volume:'doux'});});
      api.apres(10.4,()=>{effacer();hud.question('Même hauteur : maintenant un son fort.');api.dire('Même hauteur, son fort.');ecouterSon({hauteur:'aigu',volume:'fort'});montrer({hauteur:'aigu',volume:'fort'});});
      api.apres(13,nouvelle);
    };

    hud.consigne('Touche « Écouter » pour commencer.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.boutons([]);
    exposer();
    api.dire(`Aigu ou grave ? ${IDEE} ${VOLUME}`);
    api.apres(0.2, () => {
      phase = 'intro';
      api.boutons([{ html: '🔊 Écouter', classe: 'texte vert', action: demo }]);
      exposer();
    });

    let temps = 0;
    return (dt) => {
      temps += dt;
      etoile.rotation.y += dt * 1.6;
      // les barres de l'échelle respirent doucement
      barres.forEach((b, i) => { b.position.y = 1.0 + i * 0.5 + Math.sin(temps * 2 + i) * 0.015; });
      // la caméra reste fixe (cadrage commun)
      void camera;
    };
  },
};
