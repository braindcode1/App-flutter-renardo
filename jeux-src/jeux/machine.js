// Jeu — La machine à remonter le temps : on range l'histoire en cinq grandes périodes.
// Renardeau est debout sur une machine à remonter le temps (plateforme, anneaux lumineux, cadrans : tout dessiné en code).
// Un évènement s'affiche ; l'enfant choisit sa période parmi cinq gros boutons-images. Si c'est juste, la machine
// s'illumine, ses anneaux tournent, le curseur file sur la frise et l'image de la période apparaît dans le grand hublot.
// Les illustrations sont des fichiers de l'application (/images/periode-*.webp) ; une couleur de secours les remplace.
import { textureSol, enseigne } from '../decor-studio.js';

const PERIODES = [
  { id: 'prehistoire', nom: 'Préhistoire', la: 'la Préhistoire', dates: 'jusqu\'à -3000', duree: 'La Préhistoire va jusqu\'à vers 3000 av. J.-C.', couleur: '#2E8B57', ombre: '#1c5a37', etiquette: 'Préhis\u00adtoire' },
  { id: 'antiquite', nom: 'Antiquité', la: 'l\'Antiquité', dates: '-3000 à 476', duree: 'L\'Antiquité va de vers 3000 av. J.-C. à 476.', couleur: '#D99A1E', ombre: '#8f6410', etiquette: 'Anti\u00adquité' },
  { id: 'moyen-age', nom: 'Moyen Âge', la: 'le Moyen Âge', dates: '476 à 1492', duree: 'Le Moyen Âge va de 476 à 1492.', couleur: '#7754BC', ombre: '#4b3380', etiquette: 'Moyen Âge' },
  { id: 'temps-modernes', nom: 'Temps modernes', la: 'les Temps modernes', dates: '1492 à 1789', duree: 'Les Temps modernes vont de 1492 à 1789.', couleur: '#2864B7', ombre: '#183f77', etiquette: 'Temps mo\u00addernes' },
  { id: 'contemporaine', nom: 'Époque contemporaine', la: 'l\'époque contemporaine', dates: 'depuis 1789', duree: 'L\'époque contemporaine, c\'est depuis 1789.', couleur: '#E8731A', ombre: '#a94f0c', etiquette: 'Contem\u00adporaine' },
];
// p = indice de la période ; texte = ce qui s'affiche et se lit ; court = rappel dans l'explication
const EVENEMENTS = [
  { p: 0, texte: 'Les peintures de la grotte de Lascaux.', court: 'Les peintures de Lascaux' },
  { p: 0, texte: 'La naissance de l\'agriculture, vers 10 000 av. J.-C.', court: 'La naissance de l\'agriculture, vers 10 000 av. J.-C.' },
  { p: 1, texte: 'Alésia, en 52 av. J.-C.', court: 'Alésia, en 52 av. J.-C.' },
  { p: 1, texte: 'Auguste, le premier empereur romain.', court: 'Auguste, le premier empereur romain' },
  { p: 2, texte: 'Hugues Capet devient roi, en 987.', court: 'Hugues Capet roi en 987' },
  { p: 2, texte: 'Le temps des châteaux forts et des seigneurs.', court: 'Les châteaux forts et les seigneurs' },
  { p: 3, texte: 'Christophe Colomb arrive en Amérique, en 1492.', court: 'Christophe Colomb en Amérique en 1492' },
  { p: 3, texte: 'L\'édit de Nantes, en 1598.', court: 'L\'édit de Nantes, en 1598' },
  { p: 3, texte: 'Louis XIV à Versailles.', court: 'Louis XIV à Versailles' },
  { p: 4, texte: 'La prise de la Bastille, en 1789.', court: 'La prise de la Bastille, en 1789' },
  { p: 4, texte: 'Napoléon devient empereur, en 1804.', court: 'Napoléon empereur en 1804' },
  { p: 4, texte: 'Les lois Ferry sur l\'école, en 1882.', court: 'Les lois Ferry sur l\'école, en 1882' },
  { p: 4, texte: 'L\'armistice du 11 novembre 1918.', court: 'L\'armistice du 11 novembre 1918' },
  { p: 4, texte: 'Les pièces et billets en euros remplacent le franc, en 2002.', court: 'Les pièces et billets en euros, en 2002' },
];
const MANCHES = 8;
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1'); // pas de « : » ou « ! » seul en début de ligne

export default {
  id: 'machine',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    // Atelier steampunk : métal patiné, parquet et arcs de soutien, hors des zones de jeu.
    scene.background=new THREE.Color('#a9bdcd');scene.fog=new THREE.Fog('#a9bdcd',16,38);
    const bois=textureSol(THREE,'#b3a18d','#776048','bois');bois.repeat.set(8,8);
    const sol=new THREE.Mesh(new THREE.PlaneGeometry(22,22),new THREE.MeshStandardMaterial({map:bois,roughness:.8}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
    const caisseMat=new THREE.MeshStandardMaterial({color:'#3e546b',roughness:.72,metalness:.18});
    const decor=new THREE.Group();scene.add(decor);
    for(const x of [-4.3,4.3]){
      const pilier=new THREE.Mesh(new THREE.CylinderGeometry(.18,.34,4.8,14),caisseMat);pilier.position.set(x,2.4,-3.3);decor.add(pilier);
      const base=new THREE.Mesh(new THREE.BoxGeometry(1.05,.26,1.05),caisseMat);base.position.set(x,.13,-3.3);decor.add(base);
      for(let k=0;k<4;k++){const tube=new THREE.Mesh(new THREE.TorusGeometry(.24,.045,10,24),new THREE.MeshStandardMaterial({color:'#b79854',roughness:.42,metalness:.58}));tube.rotation.x=Math.PI/2;tube.position.set(x,1.0+k*.85,-3.3);decor.add(tube);}
    }
    const plaque=new THREE.Mesh(new THREE.BoxGeometry(7.5,1.08,.22),caisseMat);plaque.position.set(0,7.85,-3.5);decor.add(plaque);
    enseigne(THREE,decor,'ATELIER DU TEMPS',0,7.85,-3.35,5.2,.72,'#3b4d6b');
    api.cadrer({ debout: [[0, 4.5, 11.5], [0, 4.2, 0]], couche: [[0, 4.4, 13], [0, 4.0, 0]] });
    renard.groupe.position.set(0, 0.42, 0.2);
    renard.groupe.scale.setScalar(1.25);
    api.jouer('Wave_One_Hand');
    await Promise.race([document.fonts.load('800 40px Baloo2').catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    const POLICE = 'Baloo2, system-ui, sans-serif';
    const basique = (couleur, o = {}) => new THREE.MeshBasicMaterial({ color: couleur, ...o });
    const mat = (couleur) => new THREE.MeshStandardMaterial({ color: couleur, roughness: couleur==='#F2B33D'?.38:.63, metalness:couleur==='#F2B33D'?.48:.12 });

    // ---------- la plateforme ronde
    const machine = new THREE.Group();
    scene.add(machine);
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.3, 40), mat('#23324A'));
    socle.position.y = 0.15;
    socle.castShadow = socle.receiveShadow = true;
    const dessus = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.12, 40), mat('#3b4d6b'));
    dessus.position.y = 0.36;
    const lueur = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), basique('#5fd4ff', { transparent: true, opacity: 0.55 }));
    lueur.rotation.x = -Math.PI / 2;
    lueur.position.y = 0.43;
    const bord = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.07, 10, 48), mat('#F2B33D'));
    bord.rotation.x = Math.PI / 2;
    bord.position.y = 0.42;
    machine.add(socle, dessus, lueur, bord);
    // petites lampes tout autour du socle : elles s'allument en tournant pendant le voyage
    const lampes = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), basique('#6b7a94'));
      l.position.set(Math.sin(a) * 1.86, 0.17, Math.cos(a) * 1.86);
      machine.add(l);
      lampes.push(l);
    }

    // ---------- trois anneaux lumineux autour de Renardeau (au repos : posés à plat, à trois hauteurs)
    const anneaux = [
      { r: 1.35, y: 0.75, c: '#F2B33D' },
      { r: 1.5, y: 1.45, c: '#5fd4ff' },
      { r: 1.35, y: 2.15, c: '#b89cff' },
    ].map((a, i) => {
      const pivot = new THREE.Group();
      pivot.position.y = a.y;
      const m = new THREE.Mesh(new THREE.TorusGeometry(a.r, 0.055, 10, 60), basique(a.c, { transparent: true, opacity: 0.85 }));
      m.rotation.x = Math.PI / 2;
      pivot.add(m);
      machine.add(pivot);
      return { pivot, m, y: a.y, sens: i % 2 ? -1 : 1 };
    });

    // ---------- deux colonnes avec des cadrans (aiguilles qui tournent pendant le voyage)
    const aiguilles = [];
    for (const x of [-2.45, 2.45]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.9, 14), mat('#3b4d6b'));
      col.position.set(x, 0.95, 0);
      col.castShadow = true;
      const tete = new THREE.Group();
      tete.position.set(x, 2.25, 0.05);
      const boitier = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 32), mat('#F2B33D'));
      boitier.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), basique('#FFF8EC'));
      face.position.z = 0.1;
      tete.add(boitier, face);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const g = new THREE.Mesh(new THREE.PlaneGeometry(0.04, k % 3 ? 0.07 : 0.13), basique('#23324A'));
        g.position.set(Math.sin(a) * 0.37, Math.cos(a) * 0.37, 0.11);
        g.rotation.z = -a;
        tete.add(g);
      }
      const aig = new THREE.Group();
      aig.position.z = 0.12;
      const tige = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.36), basique('#C0392B'));
      tige.position.y = 0.15;
      const axe = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), basique('#23324A'));
      axe.position.z = 0.005;
      aig.add(tige, axe);
      aig.rotation.z = x < 0 ? 0.6 : -0.9;
      tete.add(aig);
      scene.add(col, tete);
      aiguilles.push(aig);
    }

    // ---------- le grand hublot au-dessus de la machine : il montre la période où l'on arrive
    const R = 1.5;
    const hublot = new THREE.Group();
    hublot.position.set(0, 4.5, -0.4);
    scene.add(hublot);
    const cerclage = new THREE.Mesh(new THREE.TorusGeometry(R + 0.06, 0.13, 12, 64), mat('#F2B33D'));
    const fondHublot = new THREE.Mesh(new THREE.CircleGeometry(R + 0.05, 64), basique('#23324A'));
    fondHublot.position.z = -0.02;
    // tourbillon du temps (au repos) : spirale dessinée dans un canvas
    const cvT = document.createElement('canvas');
    cvT.width = cvT.height = 256;
    {
      const x = cvT.getContext('2d');
      const grad = x.createRadialGradient(128, 128, 10, 128, 128, 128);
      grad.addColorStop(0, '#b89cff'); grad.addColorStop(0.6, '#2864B7'); grad.addColorStop(1, '#23324A');
      x.fillStyle = grad;
      x.fillRect(0, 0, 256, 256);
      x.strokeStyle = 'rgba(255,248,236,0.75)';
      x.lineWidth = 7;
      x.lineCap = 'round';
      for (let b = 0; b < 3; b++) {
        x.beginPath();
        for (let s = 0; s <= 60; s++) {
          const a = (b * 2 * Math.PI) / 3 + s * 0.11, r = 8 + s * 1.95;
          x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
        }
        x.stroke();
      }
    }
    const texTourbillon = new THREE.CanvasTexture(cvT);
    texTourbillon.colorSpace = THREE.SRGBColorSpace;
    const tourbillon = new THREE.Group();
    tourbillon.position.z = 0.01;
    const spirale = new THREE.Mesh(new THREE.CircleGeometry(R, 64), basique('#ffffff', { map: texTourbillon }));
    const cvQ = document.createElement('canvas');
    cvQ.width = cvQ.height = 128;
    {
      const x = cvQ.getContext('2d');
      x.fillStyle = '#FFF8EC';
      x.font = `800 110px ${POLICE}`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('?', 64, 72);
    }
    const texQ = new THREE.CanvasTexture(cvQ);
    texQ.colorSpace = THREE.SRGBColorSpace;
    const point = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), basique('#ffffff', { map: texQ, transparent: true }));
    point.position.z = 0.01;
    tourbillon.add(spirale, point);
    // les cinq images de période (couleur unie de secours si le chargement échoue)
    const chargeur = new THREE.TextureLoader();
    const images = await Promise.all(PERIODES.map((p) => new Promise((ok) => {
      const m = basique(p.couleur);
      chargeur.load(`/images/periode-${p.id}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        // l'image remplit le disque sans être déformée (on rogne ce qui dépasse)
        const r = t.image.width / t.image.height;
        if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); } else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        ok(m);
      }, undefined, () => ok(m));
    })));
    const vue = new THREE.Mesh(new THREE.CircleGeometry(R, 64), images[0]);
    vue.position.z = 0.02;
    vue.visible = false;
    // nom de la période, sur un ruban sous le hublot
    const cvN = document.createElement('canvas');
    cvN.width = 640; cvN.height = 110;
    const texN = new THREE.CanvasTexture(cvN);
    texN.colorSpace = THREE.SRGBColorSpace;
    const ruban = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.6), basique('#ffffff', { map: texN, transparent: true }));
    ruban.position.set(0, -R + 0.05, 0.2);
    ruban.visible = false;
    const ecrireRuban = (p) => {
      const x = cvN.getContext('2d');
      x.clearRect(0, 0, 640, 110);
      x.fillStyle = p.couleur;
      x.beginPath();
      x.moveTo(40, 6); x.arcTo(634, 6, 634, 104, 40); x.arcTo(634, 104, 6, 104, 40); x.arcTo(6, 104, 6, 6, 40); x.arcTo(6, 6, 634, 6, 40);
      x.fill();
      x.strokeStyle = '#FFF8EC'; x.lineWidth = 6; x.stroke();
      x.fillStyle = '#FFF8EC';
      let px = 70;
      x.font = `800 ${px}px ${POLICE}`;
      const w = x.measureText(p.nom).width;
      if (w > 560) { px *= 560 / w; x.font = `800 ${px}px ${POLICE}`; }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(p.nom, 320, 60);
      texN.needsUpdate = true;
    };
    hublot.add(fondHublot, tourbillon, vue, cerclage, ruban);

    // ---------- la frise du temps : cinq cases colorées, avec leurs dates
    const LF = 6.2, HF = 0.82, YF = 6.7;
    const cvF = document.createElement('canvas');
    cvF.width = 1240; cvF.height = 164;
    {
      const x = cvF.getContext('2d');
      PERIODES.forEach((p, i) => {
        const x0 = i * 248;
        x.fillStyle = p.couleur;
        x.fillRect(x0 + 3, 0, 242, 164);
        x.fillStyle = '#FFF8EC';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        const lignes = p.id === 'temps-modernes' ? ['Temps', 'modernes'] : p.id === 'contemporaine' ? ['Époque', 'contemp.'] : p.id === 'moyen-age' ? ['Moyen', 'Âge'] : [p.nom];
        lignes.forEach((s, k) => {
          let px = 46;
          x.font = `800 ${px}px ${POLICE}`;
          const w = x.measureText(s).width;
          if (w > 226) { px *= 226 / w; x.font = `800 ${px}px ${POLICE}`; }
          x.fillText(s, x0 + 124, lignes.length === 1 ? 58 : 34 + k * 44);
        });
        x.font = `800 34px ${POLICE}`;
        x.fillStyle = '#23324A';
        x.globalAlpha = 0.85;
        x.fillStyle = '#FFF8EC';
        x.fillRect(x0 + 14, 116, 220, 40);
        x.globalAlpha = 1;
        x.fillStyle = '#23324A';
        let px = 32;
        x.font = `800 ${px}px ${POLICE}`;
        const w = x.measureText(p.dates).width;
        if (w > 210) { px *= 210 / w; x.font = `800 ${px}px ${POLICE}`; }
        x.fillText(p.dates, x0 + 124, 138);
      });
    }
    const texF = new THREE.CanvasTexture(cvF);
    texF.colorSpace = THREE.SRGBColorSpace;
    texF.anisotropy = 4;
    const frise = new THREE.Group();
    frise.position.set(0, YF, -0.6);
    const planche = new THREE.Mesh(new THREE.BoxGeometry(LF + 0.2, HF + 0.2, 0.08), mat('#23324A'));
    planche.position.z = -0.06;
    const bande = new THREE.Mesh(new THREE.PlaneGeometry(LF, HF), basique('#ffffff', { map: texF }));
    frise.add(planche, bande);
    // cadre blanc qui entoure la case de la période trouvée
    const caseX = (i) => -LF / 2 + (i + 0.5) * (LF / 5);
    const surlignage = new THREE.Group();
    for (const [w, h, x, y] of [[LF / 5 + 0.1, 0.08, 0, HF / 2 + 0.03], [LF / 5 + 0.1, 0.08, 0, -HF / 2 - 0.03], [0.08, HF + 0.14, LF / 10 + 0.03, 0], [0.08, HF + 0.14, -LF / 10 - 0.03, 0]]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basique('#FFF8EC'));
      b.position.set(x, y, 0.02);
      surlignage.add(b);
    }
    surlignage.visible = false;
    // curseur doré sous la frise : il file vers la période pendant le voyage
    const curseur = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 4), mat('#F2B33D'));
    curseur.position.set(caseX(2), -HF / 2 - 0.28, 0.05);
    frise.add(surlignage, curseur);
    scene.add(frise);

    // ---------- les cinq gros boutons-images
    const boutonsEls = api.boutons(PERIODES.map((p, i) => ({
      html: `<span style="position:absolute;left:4px;right:4px;bottom:4px;font-size:clamp(10px,2.7vw,13px);line-height:1.05;color:#FFF8EC;text-shadow:0 1px 2px #000,0 0 3px #000;hyphens:manual;word-break:normal">${p.etiquette}</span>`,
      touche: String(i + 1),
      action: () => choisir(i),
    })));
    boutonsEls.forEach((el, i) => {
      const p = PERIODES[i];
      Object.assign(el.style, {
        position: 'relative', padding: '0', overflow: 'hidden',
        background: `${p.couleur} url('/images/periode-${p.id}.webp') center 30% / cover no-repeat`,
        boxShadow: `0 7px 0 ${p.ombre}`, border: `4px solid ${p.couleur}`,
      });
      el.setAttribute('aria-label', p.nom);
      // bandeau coloré en bas du bouton, pour que le nom se lise bien sur l'image
      const fond = document.createElement('i');
      Object.assign(fond.style, { position: 'absolute', left: '0', right: '0', bottom: '0', height: '30px', background: p.couleur, opacity: '0.9' });
      el.insertBefore(fond, el.firstChild);
    });

    // ---------- déroulé
    const IDEE = nb('On range l\'histoire en cinq grandes périodes. Pour chaque évènement, choisis la bonne : la machine t\'y emmène !');
    const dire = (t) => api.dire(t.replace(/[\u00a0\u00ad]/g, (c) => (c === '\u00a0' ? ' ' : '')));
    hud.consigne('La machine à remonter le temps');
    hud.question(IDEE);
    hud.temps(1);
    dire(IDEE);

    // huit évènements : au moins un par période, puis trois autres au hasard
    const parPeriode = PERIODES.map((_, i) => api.melanger(EVENEMENTS.filter((e) => e.p === i)));
    const choisis = parPeriode.map((l) => l.pop());
    const reste = api.melanger(parPeriode.flat()).slice(0, MANCHES - choisis.length);
    const tirage = api.melanger([...choisis, ...reste]);

    let manche = -1, juste = 0, ouvert = false, ev = null, vitesse = 0.25;
    const exposer = () => {
      window.__machine = { ouvert, manche, bon: ev ? ev.p : -1 };
      boutonsEls.forEach(el=>{el.disabled=!ouvert;el.setAttribute('aria-disabled',String(!ouvert));});
    };

    const allumer = (couleur) => {
      lueur.material.color.set(couleur);
      lueur.material.opacity = 0.9;
      lampes.forEach((l) => l.material.color.set(couleur));
    };
    const eteindre = () => {
      lueur.material.color.set('#5fd4ff');
      lueur.material.opacity = 0.55;
      lampes.forEach((l) => l.material.color.set('#6b7a94'));
    };
    const montrer = async (i) => {
      vue.material = images[i];
      ecrireRuban(PERIODES[i]);
      vue.visible = ruban.visible = true;
      tourbillon.visible = false;
      vue.scale.setScalar(0.05);
      ruban.scale.setScalar(0.05);
      api.tween(ruban.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      await api.tween(vue.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
    };
    const allerA = (i, duree) => api.tween(curseur.position, { x: caseX(i) }, duree, 'entreeSortie');

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} évènement${s} bien rangé${s} sur ${MANCHES}. De la Préhistoire à l'époque contemporaine, l'histoire se range en cinq grandes périodes !`);
    };

    const nouvelle = async () => {
      manche++;
      hud.temps(1 - manche / MANCHES);
      if (manche >= MANCHES) return finir();
      ev = tirage[manche];
      // le hublot se referme sur le tourbillon du temps
      if (vue.visible) {
        api.tween(ruban.scale, { x: 0.05, y: 0.05, z: 0.05 }, 0.25, 'entreeSortie');
        await api.tween(vue.scale, { x: 0.05, y: 0.05, z: 0.05 }, 0.3, 'entreeSortie');
        vue.visible = ruban.visible = false;
      }
      surlignage.visible = false;
      eteindre();
      tourbillon.visible = true;
      tourbillon.scale.setScalar(0.05);
      await api.tween(tourbillon.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
      hud.consigne(`Évènement ${manche + 1} / ${MANCHES} — choisis sa période`);
      hud.question(nb(ev.texte));
      dire(ev.texte);
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      exposer();
    };

    const choisir = async (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const p = PERIODES[ev.p];
      if (i === ev.p) {
        // c'est juste : la machine s'illumine, tourne et voyage
        hud.score(++juste);
        hud.bandeau('En route !', '#2E8B57', 900);
        hud.question(nb(`${ev.texte} En route vers ${p.la} !`));
        allumer(p.couleur);
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        vitesse = 7;
        allerA(ev.p, 1.4);
        for (let k = 0; k < 4; k++) api.apres(k * 0.35, () => api.etinceler(new THREE.Vector3((k % 2 ? 1 : -1) * 1.4, 0.6 + k * 0.5, 0.6), k % 2 ? '#5fd4ff' : '#F2B33D'));
        await api.tween(machine.position, { y: 0.25 }, 0.7, 'entreeSortie');
        await api.tween(machine.position, { y: 0 }, 0.6, 'rebond');
        vitesse = 0.25;
        surlignage.position.x = caseX(ev.p);
        surlignage.visible = true;
        api.etinceler(new THREE.Vector3(0, 4.5, 0.4), '#FFF8EC');
        await montrer(ev.p);
        const t = `Oui ! ${ev.court}, ${p.id === 'temps-modernes' ? 'ce sont' : 'c\'est'} ${p.la}.`;
        hud.question(nb(t));
        dire(t);
        api.jouer(juste % 2 ? 'Clapping_Run' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(3.2, nouvelle);
      } else {
        // c'est faux : la machine hoquette, on explique et on montre la bonne période
        hud.bandeau('Pas encore !', '#C0392B', 900);
        api.etinceler(new THREE.Vector3(0, 0.8, 1.2), '#C0392B');
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        for (let k = 0; k < 3; k++) {
          await api.tween(machine.rotation, { z: 0.035 }, 0.07, 'entreeSortie');
          await api.tween(machine.rotation, { z: -0.035 }, 0.07, 'entreeSortie');
        }
        machine.rotation.z = 0;
        const t = `Pas tout à fait. ${ev.court}, ${p.id === 'temps-modernes' ? 'ce sont' : 'c\'est'} ${p.la}. ${p.duree}`;
        hud.question(nb(t));
        dire(t);
        allerA(ev.p, 0.6);
        surlignage.position.x = caseX(ev.p);
        surlignage.visible = true;
        await montrer(ev.p);
        api.apres(4.4, nouvelle);
      }
    };

    // toucher Renardeau : il relit l'évènement
    api.touchable(renard.groupe, () => { if (ouvert) { dire(ev.texte); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });
    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu avant le premier évènement
    api.apres(5, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      // les anneaux tournent doucement au repos ; très vite et en s'inclinant pendant le voyage
      const voyage = vitesse > 1;
      renard.groupe.position.y=.42+machine.position.y;
      anneaux.forEach((a, k) => {
        a.pivot.rotation.y += a.sens * vitesse * dt * (1 + k * 0.3);
        const cible = voyage ? (k - 1) * 0.6 + Math.sin(t * 6 + k) * 0.25 : Math.sin(t * 0.8 + k * 2) * 0.05;
        a.pivot.rotation.x += (cible - a.pivot.rotation.x) * Math.min(1, dt * 6);
        a.m.material.opacity = voyage ? 0.95 : 0.7 + Math.sin(t * 2 + k) * 0.15;
      });
      aiguilles.forEach((g, k) => { g.rotation.z += (k ? -1 : 1) * (voyage ? 12 : 0.15) * dt; });
      if (voyage) lampes.forEach((l, k) => { l.scale.setScalar(((Math.floor(t * 6) + k) % 4) === 0 ? 1.6 : 1); });
      else lampes.forEach((l) => l.scale.setScalar(1));
      spirale.rotation.z -= dt * (voyage ? 9 : 0.8);
      curseur.rotation.y += dt * 2;
    };
  },
};
