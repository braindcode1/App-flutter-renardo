// Jeu — L'année 1789 : dans la grande salle des États généraux (image de fond), deux manches.
// Manche 1 « Les doléances » : des feuilles de cahier arrivent sur le pupitre ; l'enfant dit si c'est une vraie plainte
// de 1789 ou non (2 boutons). Chaque réponse est expliquée. Les vraies plaintes rejoignent le cahier de doléances.
// Manche 2 « La frise de 1789 » : remettre dans l'ordre 4 évènements de l'année avec des boutons.
// Aucun personnage dessiné (Renardeau est le seul), aucune violence : la prise de la Bastille n'est qu'une phrase.
// Faits utilisés : uniquement ceux du programme (BO n° 22 du 28 mai 2026) fournis avec la mission.
// Feuilles, table, cahier, frise et étiquettes sont dessinés en code ; seule l'image de fond est chargée.

const CONSIGNE = 'En 1789, le pain est cher et le tiers état paye presque tous les impôts. Les Français écrivent leurs plaintes dans des cahiers de doléances.';

// vrai : vraie plainte de 1789 ; fait : l'explication donnée après la réponse (toujours)
const VRAIES = [
  { t: 'Le pain est trop cher.', fait: 'En 1789, le pain coûte très cher.' },
  { t: 'Seuls les paysans payent la dîme et la taille.', fait: 'Le tiers état, avec les paysans, paye presque tous les impôts.' },
  { t: 'Nous voulons plus de liberté et d\'égalité.', fait: 'Comme Voltaire et Montesquieu, les philosophes des Lumières, beaucoup de Français veulent la liberté et l\'égalité.' },
  { t: 'Le royaume manque d\'argent.', fait: 'En 1789, le royaume manque d\'argent, et les impôts pèsent surtout sur le tiers état.' },
];
const FAUSSES = [
  { t: 'Je veux plus de bonbons au goûter.', fait: 'Ça, c\'est une envie d\'aujourd\'hui. En 1789, on se plaint du prix du pain.' },
  { t: 'Mon téléphone n\'a plus de batterie.', fait: 'Le téléphone n\'existait pas en 1789.' },
  { t: 'Il n\'y a pas assez de dessins animés à la télé.', fait: 'La télévision n\'existait pas en 1789.' },
];
const FEUILLES = 6;

// la frise, dans l'ordre de l'année
const EVENEMENTS = [
  { id: 'etats', bouton: 'États<br>généraux', date: 'Printemps', titre: ['Cahiers de doléances', 'et États généraux'], couleur: '#2864B7', court: 'Au printemps 1789 : les cahiers de doléances et les États généraux.',
    fait: 'Au printemps 1789, Louis XVI réunit les États généraux : le clergé, la noblesse et le tiers état. Les Français écrivent leurs cahiers de doléances.' },
  { id: 'bastille', bouton: 'Bastille', date: '14 juillet', titre: ['Prise de la Bastille'], couleur: '#E8731A', court: 'Le 14 juillet 1789 : la prise de la Bastille.',
    fait: 'Le 14 juillet 1789, c\'est la prise de la Bastille.' },
  { id: 'privileges', bouton: 'Fin des<br>privilèges', date: '4 août', titre: ['Abolition', 'des privilèges'], couleur: '#7754BC', court: 'Nuit du 4 août 1789 : les privilèges sont abolis.',
    fait: 'Dans la nuit du 4 août 1789, les privilèges sont abolis : ils sont supprimés.' },
  { id: 'droits', bouton: 'Droits de<br>l\'Homme', date: '26 août', titre: ['Déclaration des droits', 'de l\'Homme et du Citoyen'], couleur: '#2E8B57', court: 'Le 26 août 1789 : la Déclaration des droits de l\'Homme et du Citoyen.',
    fait: 'Le 26 août 1789, la Déclaration des droits de l\'Homme et du Citoyen dit que les hommes naissent libres et égaux en droits.' },
];
const MAX = FEUILLES + EVENEMENTS.length - 1; // le dernier évènement de la frise se place tout seul

export default {
  id: 'doleances',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    scene.fog = null;
    scene.background = new THREE.Color('#E9D9B8');
    api.cadrer({ debout: [[0, 3.3, 11], [0, 3.1, 0]], couche: [[0, 3.4, 12], [0, 2.9, 0]] });

    await Promise.race([
      document.fonts && document.fonts.load ? document.fonts.load('800 64px Baloo2').catch(() => {}) : Promise.resolve(),
      new Promise((ok) => setTimeout(ok, 1500)),
    ]);

    const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const police = (px) => `800 ${px}px Baloo2, system-ui, sans-serif`;
    /** coupe un texte en lignes qui tiennent dans `large` pixels */
    const couper = (g, texte, large) => {
      const lignes = [];
      let l = '';
      for (const m of texte.split(' ')) {
        const essai = l ? `${l} ${m}` : m;
        if (g.measureText(essai).width > large && l) { lignes.push(l); l = m; } else l = essai;
      }
      if (l) lignes.push(l);
      return lignes;
    };
    const boite = (l, h, p, couleur) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshLambertMaterial({ color: couleur }));
      m.castShadow = m.receiveShadow = true;
      return m;
    };

    // ---------- la grande salle : image de fond (couleur de secours si elle ne se charge pas), parquet
    const VISIBLE_L = 8.2, VISIBLE_H = 12.6, Z_FOND = -3, BAS = -0.9;
    const matFond = new THREE.MeshBasicMaterial({ color: '#E9D9B8', fog: false });
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matFond);
    fond.scale.set(VISIBLE_L * 1.5, VISIBLE_H, 1);
    fond.position.set(0, VISIBLE_H / 2 + BAS, Z_FOND);
    scene.add(fond);
    await new Promise((ok) => {
      new THREE.TextureLoader().load('/images/decor-etats-generaux.webp', (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        // l'image couvre toute la largeur et la hauteur visibles, sans être déformée
        const a = t.image.width / t.image.height;
        const h = Math.max(VISIBLE_H, VISIBLE_L / a);
        fond.scale.set(h * a, h, 1);
        fond.position.y = h / 2 + BAS; // le bas de l'image passe sous le parquet du premier plan
        matFond.map = t;
        matFond.color.set('#ffffff');
        matFond.needsUpdate = true;
        ok();
      }, undefined, () => ok());
      setTimeout(ok, 5000);
    });

    const [cp, gp] = toile(256, 256);
    gp.fillStyle = '#D29A55'; gp.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { gp.fillStyle = i % 2 ? '#C88B48' : '#DCA764'; gp.fillRect(0, i * 32, 256, 30); gp.fillStyle = '#A87035'; gp.fillRect((i * 97) % 256, i * 32, 3, 30); }
    const tp = texture(cp); tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(6, 4);
    const parquet = new THREE.Mesh(new THREE.PlaneGeometry(24, 13), new THREE.MeshLambertMaterial({ map: tp }));
    parquet.rotation.x = -Math.PI / 2;
    parquet.position.set(0, 0, 5.9); // le parquet commence juste derrière la table : plus loin, c'est l'image
    parquet.receiveShadow = true;
    scene.add(parquet);

    // ---------- manche 1 : table, cahier de doléances, pupitre où arrivent les feuilles
    const atelier = new THREE.Group();
    scene.add(atelier);
    const table = new THREE.Group();
    const plateau = boite(3.6, 0.14, 1.1, '#7A4A24'); plateau.position.y = 1.0;
    table.add(plateau);
    for (const [x, z] of [[-1.65, -0.42], [1.65, -0.42], [-1.65, 0.42], [1.65, 0.42]]) { const p = boite(0.13, 1.0, 0.13, '#5E3519'); p.position.set(x, 0.5, z); table.add(p); }
    const [ce, ge] = toile(768, 120);
    ge.fillStyle = '#F2B33D'; ge.fillRect(0, 0, 768, 120);
    ge.fillStyle = '#23324A'; ge.font = police(70); ge.textAlign = 'center'; ge.textBaseline = 'middle';
    ge.fillText('Cahier de doléances', 384, 64);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.34), new THREE.MeshBasicMaterial({ map: texture(ce) }));
    plaque.position.set(-0.55, 0.7, 0.56);
    table.add(plaque);
    table.position.set(0.55, 0, 0.6);
    atelier.add(table);
    // Objets d'écriture sur la table : encrier, plume, pile de plis cachetés.
    const encrier=new THREE.Mesh(new THREE.CylinderGeometry(.10,.15,.21,12),new THREE.MeshLambertMaterial({color:'#273c43'}));encrier.position.set(1.13,1.18,.27);table.add(encrier);
    const plume=boite(.045,.42,.04,'#e8d5aa');plume.position.set(1.17,1.40,.27);plume.rotation.z=-.42;table.add(plume);
    for(let i=0;i<3;i++){const pli=boite(.35,.028,.28,'#f3e3b4');pli.position.set(1.25,1.1+i*.03,-.22);pli.rotation.y=i*.10;table.add(pli);}
    const cire=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.025,12),new THREE.MeshLambertMaterial({color:'#b94436'}));cire.position.set(1.25,1.2,-.22);table.add(cire);

    // cahier ouvert posé sur la table : deux couvertures, des pages qui s'empilent
    const cahier = new THREE.Group();
    for (const s of [-1, 1]) {
      const couv = boite(0.78, 0.05, 1.0, '#C0392B'); couv.position.set(s * 0.4, 0, 0); couv.rotation.z = -s * 0.06; cahier.add(couv);
      const page = boite(0.72, 0.04, 0.92, '#FFF8EC'); page.position.set(s * 0.39, 0.045, 0); page.rotation.z = -s * 0.06; cahier.add(page);
    }
    cahier.position.set(-0.55, 1.1, 0.6);
    atelier.add(cahier);
    let pages = 0;

    /** une feuille de cahier : papier crème ligné, marge rouge, la phrase écrite en gros */
    const feuilleTexture = (texte) => {
      const [c, g] = toile(800, 560);
      g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, 800, 560);
      g.strokeStyle = '#9DBBE6'; g.lineWidth = 3;
      for (let y = 130; y < 560; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); }
      g.strokeStyle = '#C0392B'; g.beginPath(); g.moveTo(84, 0); g.lineTo(84, 560); g.stroke();
      g.fillStyle = '#7754BC'; g.font = police(40); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillText('Doléance', 110, 80);
      g.fillStyle = '#23324A';
      // espaces insécables : « et » restent collés au texte
      let px = 70, lignes;
      do { g.font = police(px); lignes = couper(g, `«\u00A0${texte.replace(/ ([.!?:;])/g, '\u00A0$1')}\u00A0»`, 650); px -= 4; } while (lignes.length > 4 && px > 36);
      const pas = px * 1.2;
      lignes.forEach((l, k) => g.fillText(l, 110, 300 + (k - (lignes.length - 1) / 2) * pas + px * 0.35));
      return texture(c);
    };
    const matFeuille = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, transparent: true });
    const feuille = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.59), matFeuille);
    const POSE = { x: 0.55, y: 3.55, z: 0.5 };
    feuille.position.set(7, POSE.y, POSE.z);
    atelier.add(feuille);

    // ---------- manche 2 : la frise de 1789 (4 cases, de haut en bas)
    const frise = new THREE.Group();
    frise.visible = false;
    scene.add(frise);
    const caseTexture = (k, ev) => {
      const [c, g] = toile(1024, 210);
      g.fillStyle = ev ? '#FFFFFF' : '#FFF8EC'; g.fillRect(0, 0, 1024, 210);
      g.fillStyle = ev ? ev.couleur : '#D9CDB8'; g.fillRect(0, 0, 300, 210);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#FFFFFF';
      g.font = police(ev ? 58 : 110);
      g.fillText(ev ? ev.date : String(k + 1), 150, ev ? 92 : 112);
      if (ev) { g.font = police(40); g.fillText('1789', 150, 156); }
      g.fillStyle = '#23324A';
      if (ev) {
        g.font = police(60);
        const ls = ev.titre;
        while (Math.max(...ls.map((l) => g.measureText(l).width)) > 680) g.font = police(parseInt(g.font.split(' ')[1], 10) - 4);
        ls.forEach((l, i) => g.fillText(l, 662, 108 + (i - (ls.length - 1) / 2) * 66));
      } else {
        g.fillStyle = '#B8A88E'; g.font = police(110); g.fillText('?', 662, 112);
      }
      return texture(c);
    };
    const CASES = [5.25, 4.2, 3.15, 2.1].map((y, k) => {
      const g = new THREE.Group();
      const bord = boite(4.55, 1.0, 0.14, '#23324A');
      const mat = new THREE.MeshBasicMaterial({ map: caseTexture(k, null) });
      const vue = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 0.89), mat);
      vue.position.z = 0.075;
      g.add(bord, vue);
      g.position.set(0.4, y, 0.4);
      frise.add(g);
      return { g, mat, y };
    });
    // la ligne de la frise, derrière les cases
    const tige = boite(0.12, 4.4, 0.08, '#F2B33D'); tige.position.set(-1.6, 3.65, 0.25); frise.add(tige);

    // ---------- Renardeau, à gauche devant la table ; le toucher fait répéter
    renard.groupe.position.set(-2.2, 0, 1.9);
    renard.groupe.scale.setScalar(0.88);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    let repeter = CONSIGNE;
    api.touchable(renard.groupe, () => { api.dire(repeter); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); });
    api.boutons([]);

    const aide = (window.__doleances = { phase: 'debut', ouvert: false, manche: -1, bon: -1, reprises:0, accessoires:6 });
    let score = 0;
    hud.score(0);
    hud.temps(0);

    // ---------- manche 1
    const tirage = api.melanger([...api.melanger(VRAIES).slice(0, 3).map((f) => ({ ...f, vrai: true })), ...FAUSSES.map((f) => ({ ...f, vrai: false }))]);
    let n = -1;
    const boutons1 = () => api.boutons([
      { html: '<span style="display:block;font-size:23px;line-height:1.1">Vraie plainte<br>de 1789</span>', classe: 'vert texte', action: () => repondre(true), touche: 'ArrowLeft' },
      { html: '<span style="display:block;font-size:23px;line-height:1.1">Pas en<br>1789</span>', classe: 'rouge texte', action: () => repondre(false), touche: 'ArrowRight' },
    ]);

    const feuilleSuivante = () => {
      n++;
      if (n >= FEUILLES) return manche2();
      const f = tirage[n];
      matFeuille.map = feuilleTexture(f.t);
      matFeuille.opacity = 1;
      matFeuille.needsUpdate = true;
      feuille.scale.setScalar(1);
      feuille.position.set(7, POSE.y + 0.6, POSE.z);
      feuille.rotation.set(0, 0, -0.5);
      api.tween(feuille.position, { x: POSE.x, y: POSE.y }, 0.6, 'sortie');
      api.tween(feuille.rotation, { z: 0.03 }, 0.7, 'rebond');
      hud.consigne(`Doléance ${n + 1} / ${FEUILLES} — vraie plainte de 1789 ?`);
      hud.question(f.t);
      repeter = f.t;
      api.dire(f.t);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      boutons1();
      Object.assign(aide, { phase: 'doleances', ouvert: true, manche: n, bon: f.vrai ? 0 : 1 });
    };

    const repondre = (dit) => {
      if (aide.phase !== 'doleances' || !aide.ouvert) return;
      aide.ouvert = false;
      const f = tirage[n];
      const juste = dit === f.vrai;
      hud.temps((n + 1) / MAX);
      if (juste) { hud.score(++score); api.etinceler(new THREE.Vector3(POSE.x, POSE.y, POSE.z + 0.3)); }
      hud.bandeau(juste ? 'Bravo !' : f.vrai ? 'Si, en 1789 !' : 'Pas en 1789 !', juste ? '#2E8B57' : '#C0392B', 1500);
      const debut = f.vrai ? (juste ? 'Oui !' : 'Si, c\'est une vraie plainte de 1789.') : (juste ? 'Exact !' : 'Non, pas en 1789.');
      hud.question(`${debut} ${f.fait}`);
      repeter = f.fait;
      api.dire(`${juste ? 'Bravo !' : 'Pas tout à fait.'} ${debut} ${f.fait}`);
      api.jouer(juste ? 'Agree_Gesture' : 'Confused_Scratch', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
      // la vraie plainte rejoint le cahier ; l'autre s'envole hors du cahier
      api.apres(1.6, () => {
        if (f.vrai) {
          api.tween(feuille.scale, { x: 0.22, y: 0.22, z: 0.22 }, 0.6, 'entreeSortie');
          api.tween(feuille.position, { x: cahier.position.x + table.position.x, y: 1.35 + pages * 0.03, z: cahier.position.z + table.position.z }, 0.6, 'entreeSortie').then(() => {
            matFeuille.opacity = 0;
            const p = boite(1.4, 0.025, 0.9, '#FFFDF6');
            p.position.set(0, 0.07 + pages * 0.028, 0);
            p.rotation.y = (Math.random() - 0.5) * 0.15;
            cahier.add(p);
            pages++;
          });
        } else {
          api.tween(feuille.position, { x: 7, y: POSE.y + 1.5 }, 0.7, 'entreeSortie');
          api.tween(feuille.rotation, { z: -0.8 }, 0.7, 'entreeSortie');
        }
      });
      api.apres(f.fait.length > 70 ? 6.5 : 5, feuilleSuivante);
    };

    // ---------- manche 2
    const ordreBoutons = api.melanger(EVENEMENTS.map((e, i) => i));
    let restants = [...ordreBoutons];
    let place = 0; let reprise=false;
    const boutons2 = () => {
      api.boutons(restants.map((i) => ({ html: `<span style="display:block;font-size:clamp(12px,4vw,17px);line-height:1.1;overflow-wrap:anywhere">${EVENEMENTS[i].bouton}${reprise?'<small style="display:block;margin-top:3px;font-size:12px">'+EVENEMENTS[i].date+'</small>':''}</span>`, classe: 'bleu texte', action: () => choisir(i) })));
      Object.assign(aide, { phase: 'frise', ouvert: true, manche: place, bon: restants.indexOf(place) });
    };
    const remplir = (k) => {
      const c = CASES[k];
      c.mat.map = caseTexture(k, EVENEMENTS[k]);
      c.mat.needsUpdate = true;
      c.g.scale.setScalar(0.8);
      api.tween(c.g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique');
      api.etinceler(new THREE.Vector3(0.4, c.y, 0.8), EVENEMENTS[k].couleur);
    };
    const question2 = () => {
      hud.consigne(`La frise de 1789 — case ${place + 1} / 4`);
      const q = place === 0 ? 'Qu\'est-ce qui arrive en premier en 1789 ?' : 'Et ensuite, qu\'est-ce qui arrive ?';
      hud.question(q);
      repeter = q;
      api.dire(q);
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      boutons2();
    };

    function manche2() {
      aide.phase = 'transition';
      api.boutons([]);
      api.tween(atelier.position, { y: -4 }, 0.8, 'entreeSortie').then(() => { atelier.visible = false; });
      frise.visible = true;
      frise.position.y = 6;
      api.tween(frise.position, { y: 0 }, 0.9, 'rebond');
      hud.consigne('Manche 2 : la frise de 1789');
      const t = 'Bravo pour les doléances ! Maintenant, remets les évènements de 1789 dans l\'ordre, du premier au dernier.';
      hud.question(t);
      repeter = t;
      api.dire(t);
      api.jouer('Bubble_Dance', { boucle: false, puis: 'Idle_11' });
      api.apres(6, question2);
    }

    function choisir(i) {
      if (aide.phase !== 'frise' || !aide.ouvert) return;
      aide.ouvert = false;
      const ev = EVENEMENTS[place];
      const juste = i === place;
      if(!juste && !reprise){
        reprise=true;aide.reprises++;
        hud.bandeau('Reprends la frise', '#7754BC',1700);
        hud.question('Indice : cherche la date '+ev.date+'.');api.dire('Indice : cherche la date '+ev.date+'.');
        api.boutons([]);api.apres(3.2,boutons2);return;
      }
      if (juste && !reprise) hud.score(++score);
      reprise=false;
      hud.temps((FEUILLES + place + 1) / MAX);
      hud.bandeau(juste ? 'Bravo !' : `D'abord : ${ev.date}`, juste ? '#2E8B57' : '#C0392B', 1600);
      // le cartouche garde un texte court (il ne doit pas cacher la frise) ; Renardeau dit l'explication complète
      hud.question(juste ? ev.court : `Pas encore ! D'abord : ${ev.court}`);
      repeter = ev.fait;
      api.dire(juste ? `Bravo ! ${ev.fait}` : `Pas encore ! Il faut d'abord ceci. ${ev.fait}`);
      api.jouer(juste ? 'Clapping_Run' : 'Confused_Scratch', { boucle: false, puis: 'Talk_with_Hands_Open' });
      remplir(place);
      restants = restants.filter((r) => r !== place);
      api.boutons([]);
      place++;
      api.apres(ev.fait.length > 80 ? 7 : 5, () => {
        if (place < EVENEMENTS.length - 1) return question2();
        // le dernier se place tout seul
        const der = EVENEMENTS[place];
        remplir(place);
        restants = [];
        hud.temps(1);
        hud.consigne('La frise de 1789 est complète !');
        hud.question(`Et enfin : ${der.court}`);
        api.dire(`Et enfin : ${der.fait}`);
        api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
        api.apres(8, octobre);
      });
    }

    function octobre() {
      const t = 'Les 5 et 6 octobre 1789, des femmes marchent jusqu\'à Versailles et ramènent le roi à Paris.';
      hud.question(t);
      api.dire(t);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(6, finir);
    }

    function finir() {
      aide.phase = 'fin';
      hud.question(null);
      hud.consigne('');
      api.jouer(score >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = score > 1 ? 's' : '';
      api.terminer(score >= 8 ? 3 : score >= 5 ? 2 : 1,
        `${score} bonne${s} réponse${s} sur ${MAX}. En 1789, les Français écrivent leurs plaintes, puis la Déclaration dit que les hommes naissent libres et égaux en droits.`);
    }

    // ---------- début : l'idée du jeu
    hud.consigne('Manche 1 : les doléances');
    hud.question(CONSIGNE);
    api.dire(CONSIGNE);
    api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    api.apres(8, feuilleSuivante);

    return () => {};
  },
};
