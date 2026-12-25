// jeux/pyramide-pharaon.js
// Jeu — La pyramide du pharaon (histoire, après la leçon 73 « L'Égypte des pharaons »).
// Huit questions tirées de la leçon : le Nil et sa crue, le pharaon, les dieux, les scribes, les hiéroglyphes,
// Ramsès II et Abou Simbel, Memphis et Thèbes. Chaque bonne réponse pose un étage de la pyramide.
// À la dernière manche, on pose la pointe dorée et la pyramide est finie.
// Une erreur est toujours expliquée, puis l'enfant réessaie. Pas de chrono, pas de vies.
// Trois gros boutons par question au plus : les mots restent entiers sur un téléphone tenu debout.
// Le décor (sable, Nil, rives vertes, palmiers, pierres) est dessiné en code avec des formes simples.
export const QUESTIONS = [
  { q: "Quel fleuve traverse l'Égypte ?", ok: 'Le Nil', faux: ['La Seine', 'Le Rhin', 'La Loire'], fait: "L'Égypte s'étend tout le long du Nil." },
  { q: 'Chaque année, le Nil déborde : c\'est la crue. Que laisse-t-elle sur les champs ?', ok: 'Bonne terre', faux: ['Du sable', 'De la neige', 'Des cailloux'], fait: 'La crue dépose une terre fertile, qui permet de cultiver.' },
  { q: "Qui dirige le royaume d'Égypte ?", ok: 'Le pharaon', faux: ['Un scribe', 'Un chevalier', 'Le maire'], fait: "Le pharaon est le roi de l'Égypte." },
  { q: 'Pour les Égyptiens, le pharaon fait le lien entre les humains et…', ok: 'Les dieux', faux: ['Les arbres', 'Les étoiles', 'Les poissons'], fait: 'Le pharaon est vu comme le lien entre les dieux et les humains.' },
  { q: 'Qui aide le pharaon à gouverner ?', ok: 'Les scribes', faux: ['Les pirates', 'Les clowns', 'Les robots'], fait: 'Les scribes savent écrire : ils aident le pharaon à gouverner.' },
  { q: 'Les Égyptiens ont des hiéroglyphes. À quoi servent-ils ?', ok: 'À écrire', faux: ['À nager', 'À manger', 'À dormir'], fait: 'Les Égyptiens écrivent avec des hiéroglyphes, des signes qui ressemblent à de petits dessins.' },
  { q: 'Combien de dieux prient les Égyptiens ?', ok: 'Beaucoup', faux: ['Un seul', 'Aucun', 'Deux'], fait: 'Les Égyptiens sont polythéistes : ils prient de nombreux dieux.' },
  { q: "Quel pharaon fait creuser le temple d'Abou Simbel ?", ok: 'Ramsès II', faux: ['Louis XIV', 'Napoléon', 'Jules César'], fait: "Ramsès II est un pharaon bâtisseur : il fait creuser le temple d'Abou Simbel." },
  { q: "Quelle est une grande ville de l'Égypte des pharaons ?", ok: ['Memphis', 'Thèbes'], faux: ['Paris', 'Lyon', 'Londres'], fait: "Memphis et Thèbes sont les grandes villes de l'Égypte des pharaons." },
  { q: "Le premier royaume d'Égypte naît vers l'an 3000. Avant ou après Jésus-Christ ?", ok: 'Avant J.-C.', faux: ['Après J.-C.'], fait: "Le premier royaume unifié d'Égypte naît vers 3000 avant Jésus-Christ. C'est très ancien !" },
  { q: 'Que fait construire le pharaon ?', ok: 'Des temples', faux: ['Des fusées', 'Des usines', 'Des métros'], fait: 'Le pharaon fait construire des temples et des tombeaux.' },
  { q: 'Le pharaon commande aussi…', ok: "L'armée", faux: ['La météo', 'La lune', 'Les étoiles'], fait: "Le pharaon commande l'armée." },
];
const MANCHES = 8; // 7 étages de pierre + la pointe dorée
const IDEE = "L'Égypte s'étend le long du Nil. Le pharaon est son roi : il commande l'armée et fait construire temples et tombeaux.";

export function parcoursEgypte(melange){const bases=[0,1,2,4,5,7].map(i=>QUESTIONS[i]);return melange([...bases,...melange(QUESTIONS.filter(q=>!bases.includes(q))).slice(0,2)]);}
export default {
  id: 'pyramide-pharaon',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.cadrer({ debout: [[0, 3, 9.5], [0, 1.8, -1.5]], couche: [[0, 3.2, 10], [0, 1.6, -1.5]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const plan = (l, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), mat(c));
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    scene.fog=null;scene.background=new THREE.Color('#E8D6AB');
    // le désert, le Nil et ses rives fertiles
    plan(140, 140, '#E9CF94', 0, 0, 0);
    plan(80, 1.6, '#5FAE4E', 0, 0.01, -5.6);
    plan(80, 2.6, '#3D86D1', 0, 0.015, -7.7);
    plan(80, 1.6, '#5FAE4E', 0, 0.01, -9.8);

    const palmier = (x, z, s) => {
      const g = new THREE.Group();
      const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 2.2, 7), mat('#8A5A33'));
      tronc.position.set(0, 1.1, 0);
      tronc.castShadow = true;
      g.add(tronc);
      for (let k = 0; k < 6; k++) {
        const pivot = new THREE.Group();
        pivot.position.set(0, 2.2, 0);
        pivot.rotation.set(0, (k * Math.PI) / 3, 0);
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 1.1), mat(k % 2 ? '#2E8B57' : '#3AA565'));
        f.position.set(0, -0.15, 0.5);
        f.rotation.set(0.45, 0, 0);
        f.castShadow = true;
        pivot.add(f);
        g.add(pivot);
      }
      g.position.set(x, 0, z);
      g.scale.setScalar(s);
      scene.add(g);
    };
    [[-3.6, -5.3, 1], [-5.2, -5.8, 1.1], [3.9, -5.2, 0.95], [5.6, -10, 1], [-2, -10.2, 0.9], [2.6, -10.3, 1]]
      .forEach(([x, z, s]) => palmier(x, z, s));

    // Silhouettes de dunes, barque et cultures sur les berges (formes originales, sans importer d'assets).
    for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat(i%2?'#D8B471':'#E3C482'));m.scale.set(2.7,.7,1.3);m.position.set(-11+i*3.1,-.16,-12);scene.add(m);}
    const barque=new THREE.Group();const coque=new THREE.Mesh(new THREE.BoxGeometry(1.6,.15,.4),mat('#865031'));coque.position.y=.09;barque.add(coque);const matel=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.05,8),mat('#5D4230'));matel.position.y=.57;barque.add(matel);const voile=new THREE.Mesh(new THREE.ConeGeometry(.42,.75,3),new THREE.MeshLambertMaterial({color:'#FFF2CE',side:THREE.DoubleSide}));voile.scale.z=.12;voile.position.set(.24,.62,0);barque.add(voile);barque.position.set(-1.5,0,-7.7);scene.add(barque);
    for(let i=0;i<8;i++){const m=plan(.62,.44,'#88B54C',-4+i*.72,.025,-5.7);m.receiveShadow=true;}
    // texture de pierres (dessinée en code)
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g2 = c.getContext('2d');
    g2.fillStyle = '#E3C27A'; g2.fillRect(0, 0, 256, 64);
    g2.strokeStyle = '#B8924A'; g2.lineWidth = 4; g2.strokeRect(2, 2, 252, 60);
    g2.beginPath(); g2.moveTo(128, 0); g2.lineTo(128, 64); g2.stroke();
    const brique = new THREE.CanvasTexture(c);
    brique.colorSpace = THREE.SRGBColorSpace;
    brique.wrapS = THREE.RepeatWrapping;

    // la pyramide : 7 étages + la pointe dorée ; leurs emplacements sont montrés en fantôme
    const pyr = new THREE.Group();
    pyr.position.set(0.5, 0, -1.5);
    scene.add(pyr);
    const socle = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.05, 4.1), mat('#D8B878'));
    socle.position.set(0, 0.025, 0);
    socle.receiveShadow = true;
    pyr.add(socle);

    const H = 0.34;
    const parts = [];
    for (let i = 0; i < 7; i++) {
      const w = 3.6 - i * 0.46;
      const t = brique.clone();
      t.repeat.set(w / 1.2, 1);
      t.offset.set((i % 2) * 0.25, 0);
      t.needsUpdate = true;
      const cote = new THREE.MeshLambertMaterial({ map: t });
      const dessus = mat('#E8CC8A');
      const geo = new THREE.BoxGeometry(w, H, w);
      const bloc = new THREE.Mesh(geo, [cote, cote, dessus, dessus, cote, cote]);
      bloc.castShadow = bloc.receiveShadow = true;
      parts.push({ geo, bloc, w, y: 0.05 + H / 2 + i * H });
    }
    const geoP = new THREE.ConeGeometry(0.594, 0.62, 4);
    geoP.rotateY(Math.PI / 4);
    const pointe = new THREE.Mesh(geoP, new THREE.MeshLambertMaterial({ color: '#F2B33D', emissive: '#5a3c00' }));
    pointe.castShadow = true;
    parts.push({ geo: geoP, bloc: pointe, w: 0.84, y: 0.05 + 7 * H + 0.31 });

    for (const p of parts) {
      const mf = new THREE.MeshBasicMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.2, depthWrite: false });
      const f = new THREE.Group();
      f.add(new THREE.Mesh(p.geo, mf));
      f.add(new THREE.LineSegments(new THREE.EdgesGeometry(p.geo), new THREE.LineBasicMaterial({ color: '#B8924A', transparent: true, opacity: 0.6 })));
      f.position.set(0, p.y, 0);
      pyr.add(f);
      p.fantome = f;
      p.mf = mf;
    }

    const poser = async (k) => {
      const p = parts[k];
      poses++;
      p.fantome.visible = false;
      p.bloc.position.set(0, p.y + 4, 0);
      pyr.add(p.bloc);
      await api.tween(p.bloc.position, { y: p.y }, 0.55, 'entreeSortie');
      api.etinceler(new THREE.Vector3(0.5, p.y + 0.2, -1.5 + p.w / 2 + 0.1), '#F2B33D');
      p.bloc.scale.set(1.06, 0.85, 1.06);
      api.tween(p.bloc.scale, { x: 1, y: 1, z: 1 }, 0.35, 'elastique');
    };

    // Renardeau, à gauche devant la pyramide
    renard.groupe.position.set(-1.35, 0, 3.2);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.2, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    const tirage = parcoursEgypte(api.melanger);
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, bon = -1, temps = 0;
    let poses=0;
    let choix = [], els = [], retires = new Set();

    const exposer = () => {
      window['__pyramide-pharaon'] = { ouvert, fini, manche, bon, n: choix.length, poses, retires:[...retires], question:tirage[manche]?.q };
    };

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.consigne('La pyramide est finie !');
      exposer();
      api.etinceler(new THREE.Vector3(0.5, parts[7].y + 0.3, -1.5), '#F2B33D');
      api.apres(0.4, () => api.etinceler(new THREE.Vector3(0.5, parts[7].y + 0.3, -1.2), '#E8731A'));
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      const phrase = `Ta pyramide est finie ! ${juste} bonne${s} réponse${s} du premier coup sur ${MANCHES}. Le pharaon régnait sur l'Égypte, le long du Nil.`;
      hud.question(phrase);
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const choisir = (i) => {
      if (!ouvert || fini || retires.has(i)) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      if (i === bon) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES);
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
        hud.question(q.fait);
        api.dire(`${erreurs === 0 ? 'Bravo' : 'Bien joué'} ! ${q.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        els.forEach((el, k) => { if (k !== bon) el.style.opacity = '0.35'; });
        void poser(manche);
        if (manche === MANCHES - 1) api.apres(3.2, finir);
        else api.apres(4.2, nouvelle);
      } else {
        erreurs++;
        retires.add(i);
        els[i].style.opacity = '0.35';
        const txt = `Ce n'est pas «\u00a0${choix[i]}\u00a0». ${q.fait} Essaie encore\u00a0!`;
        hud.bandeau('Presque !', '#C0392B', 1200);
        hud.question(txt);
        api.dire(txt);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(3.5, () => {
          if (fini) return;
          hud.question(q.q);
          ouvert = true;
          exposer();
        });
      }
    };

    const COULEURS = ['bleu', 'violet', 'vert'];
    const nouvelle = () => {
      manche++;
      erreurs = 0;
      retires = new Set();
      const q = tirage[manche];
      const ok = Array.isArray(q.ok) ? q.ok[api.hasard(q.ok.length)] : q.ok;
      // une bonne réponse et deux fausses au plus : trois gros boutons, jamais de mot coupé
      choix = api.melanger([ok, ...api.melanger(q.faux).slice(0, 2)]);
      bon = choix.indexOf(ok);
      els = api.boutons(choix.map((t, k) => ({ html: t, classe: `${COULEURS[k]} texte`, action: () => choisir(k), touche:String(k+1) })));
      hud.consigne(`Bloc ${manche + 1} / ${MANCHES} — touche la bonne réponse`);
      hud.question(q.q);
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    hud.consigne('Réponds pour poser les blocs.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La pyramide du pharaon ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      barque.position.x=-1.5+Math.sin(temps*.25)*1.8;
      // l'emplacement du prochain bloc clignote doucement
      parts.forEach((p, k) => { p.mf.opacity = k === manche && !fini ? 0.25 + 0.18 * Math.sin(temps * 4) : 0.2; });
    };
  },
};
