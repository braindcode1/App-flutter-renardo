// jeux/thermometre.js
// Jeu — Le thermomètre (leçon 227 « Mesurer la température avec un thermomètre »).
// Un grand thermomètre est dessiné en code. Il est gradué de −10 °C à 40 °C, avec un trait tous les 5 degrés.
// Renardeau annonce une situation (« Il neige : −5 °C »). L'enfant fait monter ou descendre le liquide rouge
// avec les flèches, puis il valide. Une erreur est toujours expliquée, et Renardeau règle le bon niveau.
// Il n'y a ni chrono, ni vies. La partie compte 8 manches.
import { materiauGrain } from '../decor-sciences-studio.js';
import { enseigne } from '../decor-studio.js';
const SITUATIONS = [
  { t: 20, icone: 'soleil', texte: '🏫 Dans la classe : 20 °C', voix: 'Dans la classe, il fait 20 degrés.', fait: 'À 20 degrés, on est bien pour travailler.' },
  { t: 0, icone: 'flocon', texte: '🧊 Les flaques gèlent : 0 °C', voix: "Les flaques d'eau gèlent : il fait zéro degré.", fait: "À 0 degré, l'eau gèle et devient de la glace." },
  { t: -5, icone: 'flocon', texte: '❄️ Il neige : −5 °C', voix: 'Il neige dehors : il fait moins 5 degrés.', fait: 'Sous le 0, on dit « moins » : moins 5 degrés, c\'est très froid.' },
  { t: -10, icone: 'flocon', texte: '🏔️ En haut de la montagne : −10 °C', voix: 'En haut de la montagne enneigée, il fait moins 10 degrés.', fait: 'Moins 10 degrés : le liquide est tout en bas, sous le 0.' },
  { t: 5, icone: 'flocon', texte: '🥛 Dans le réfrigérateur : 5 °C', voix: 'Dans le réfrigérateur, il fait 5 degrés.', fait: 'Le froid du réfrigérateur garde les aliments frais plus longtemps.' },
  { t: 10, icone: 'nuage', texte: '🧥 Un matin frais : 10 °C', voix: 'Un matin de printemps, il fait 10 degrés.', fait: 'À 10 degrés, il fait frais : on met une veste.' },
  { t: 15, icone: 'nuage', texte: '🌳 À l\'ombre des arbres : 15 °C', voix: "À l'ombre des arbres, il fait 15 degrés.", fait: "À l'ombre, il fait moins chaud qu'au soleil." },
  { t: 25, icone: 'soleil', texte: '☀️ Au soleil : 25 °C', voix: 'Le soleil brille : il fait 25 degrés.', fait: 'À 25 degrés, il fait bon : on joue dehors en tee-shirt.' },
  { t: 30, icone: 'soleil', texte: '🏖️ À la plage : 30 °C', voix: 'À la plage, en été, il fait 30 degrés.', fait: "À 30 degrés, il fait chaud : on boit de l'eau et on met un chapeau." },
  { t: 35, icone: 'soleil', texte: '🌞 Un après-midi d\'été : 35 °C', voix: "Cet après-midi d'été, il fait 35 degrés.", fait: "À 35 degrés, il fait très chaud : on reste à l'ombre." },
  { t: 40, icone: 'soleil', texte: '🌡️ Canicule : 40 °C', voix: 'Pendant la canicule, il fait 40 degrés.', fait: "40 degrés, c'est une canicule : on boit souvent et on reste au frais." },
];
const MANCHES = 8;
const MIN = -10, MAX = 40, PAS = 5;
const IDEE = 'Un thermomètre mesure la température. Plus il fait chaud, plus le liquide monte. On lit le nombre en face du haut du liquide.';

const fmt = (v) => `${v < 0 ? '−' : ''}${Math.abs(v)} °C`;
const parole = (v) => (v === 0 ? 'zéro degré' : `${v < 0 ? 'moins ' : ''}${Math.abs(v)} degrés`);

export default {
  id: 'thermometre',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    // Station météo ouverte : auvent et terrasse, ciel qui change selon le thermomètre.
    const terrasse=new THREE.Mesh(new THREE.PlaneGeometry(24,24),materiauGrain(THREE,'#b4b1a2','#757d71','grain',12,12));terrasse.rotation.x=-Math.PI/2;terrasse.receiveShadow=true;scene.add(terrasse);
    const matPoteau=materiauGrain(THREE,'#c7ab80','#907352','bois');
    for(const x of [-3.6,3.6]){const p=new THREE.Mesh(new THREE.BoxGeometry(.16,5.7,.16),matPoteau);p.position.set(x,2.85,-3.6);scene.add(p);}
    const auvent=new THREE.Mesh(new THREE.BoxGeometry(7.7,.19,1.12),matPoteau);auvent.position.set(0,5.7,-3.6);scene.add(auvent);
    enseigne(THREE,scene,'STATION MÉTÉO',0,5.4,-3.0,2.7,.48,'#396477');
    for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:['#91a793','#789984','#b0c1a8'][i%3],roughness:1}));m.scale.set(1.7,1.3,1);m.position.set(-5.4+i*2.7,1.05,-6);scene.add(m);}
    api.cadrer({ debout: [[0.2, 3.4, 11.5], [0.2, 3.1, 0]], couche: [[0.2, 3.2, 9], [0.2, 3.0, 0]] });

    // ---------- le thermomètre (formes simples)
    const TX = 1.4;            // axe du tube
    const Y0 = 1.1, K = 0.08;  // hauteur du −10 °C, et mètres par degré
    const YB = 0.65;           // centre du réservoir
    const yDe = (v) => Y0 + (v - MIN) * K;
    const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

    const cadre = new THREE.Mesh(new THREE.BoxGeometry(1.95, 5.85, 0.1), materiauGrain(THREE,'#35624f','#214134','bois'));
    cadre.position.set(1.1, 3.0, -0.2);
    const planche = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.7, 0.12), new THREE.MeshStandardMaterial({color:'#fff8e9',roughness:.7,metalness:.02}));
    planche.position.set(1.1, 3.0, -0.15);
    const pied = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.7), lam('#1F5B45'));
    pied.position.set(1.1, 0.08, -0.15);
    for (const m of [cadre, planche, pied]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }

    const verre = lam('#ffffff', { transparent: true, opacity: 0.35, depthWrite: false });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4.6, 24), verre);
    tube.position.set(TX, 3.15, 0);
    const bout = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12), verre);
    bout.position.set(TX, 5.45, 0);
    const boule = new THREE.Mesh(new THREE.SphereGeometry(0.31, 28, 20), verre);
    boule.position.set(TX, YB, 0);
    const rouge = lam('#C0392B');
    const reservoir = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), rouge);
    reservoir.position.set(TX, YB, 0);
    const geoLiquide = new THREE.CylinderGeometry(0.075, 0.075, 1, 20);
    geoLiquide.translate(0, 0.5, 0);
    const liquide = new THREE.Mesh(geoLiquide, rouge);
    liquide.position.set(TX, YB, 0);
    scene.add(liquide, reservoir, tube, bout, boule);
    const reflet=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,4.4,8),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}));reflet.position.set(TX-.072,3.15,.10);scene.add(reflet);

    // graduations : un trait tous les 5 degrés, un nombre à chaque trait
    const etiquette = (texte, couleur, taillePx) => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      g.font = `bold ${taillePx}px sans-serif`;
      g.fillStyle = couleur;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      g.fillText(texte, 246, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    };
    const etiquettes = {};
    const encre = new THREE.MeshBasicMaterial({ color: '#23324A' });
    for (let v = MIN; v <= MAX; v += PAS) {
      const y = yDe(v);
      const dix = v % 10 === 0;
      const long = new THREE.Mesh(new THREE.BoxGeometry(dix ? 0.22 : 0.16, 0.035, 0.01), encre);
      long.position.set(TX - 0.13 - (dix ? 0.11 : 0.08), y, -0.075);
      const court = new THREE.Mesh(new THREE.BoxGeometry(dix ? 0.18 : 0.12, 0.035, 0.01), encre);
      court.position.set(TX + 0.13 + (dix ? 0.09 : 0.06), y, -0.075);
      const e = etiquette(`${v < 0 ? '−' : ''}${Math.abs(v)}`, v === 0 ? '#2864B7' : '#23324A', dix ? 96 : 80);
      e.position.set(0.78, y, -0.07);
      scene.add(long, court, e);
      etiquettes[v] = e;
    }
    const unite = etiquette('°C', '#C0392B', 90);
    unite.position.set(0.78, 5.55, -0.07);
    scene.add(unite);

    // flèche qui montre le haut du liquide après la validation
    const matFleche = new THREE.MeshLambertMaterial({ color: '#E8731A' });
    const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 16), matFleche);
    fleche.rotation.z = Math.PI / 2; // pointe vers le tube (−x)
    fleche.position.set(1.85, yDe(20), 0.1);
    fleche.visible = false;
    scene.add(fleche);

    // ---------- petits signes du temps qu'il fait (soleil, flocon, nuage), à côté de Renardeau
    const soleil = new THREE.Group();
    soleil.add(new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 16), lam('#F2B33D', { emissive: '#7a5200' })));
    for (let i = 0; i < 8; i++) {
      const r = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 8), lam('#E8731A'));
      const a = (i / 8) * Math.PI * 2;
      r.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0);
      r.rotation.z = a - Math.PI / 2;
      soleil.add(r);
    }
    const flocon = new THREE.Group();
    const bleu = lam('#2864B7');
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), bleu);
      b.rotation.z = (i * Math.PI) / 3;
      flocon.add(b);
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), bleu);
        const a = (i * Math.PI) / 3;
        p.position.set(Math.cos(a) * 0.48 * s, Math.sin(a) * 0.48 * s, 0);
        flocon.add(p);
      }
    }
    const nuage = new THREE.Group();
    const blanc = lam('#f4f7fb');
    for (const [x, y, r] of [[-0.35, 0, 0.28], [0, 0.12, 0.36], [0.35, 0, 0.27], [0.05, -0.1, 0.3]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), blanc);
      s.position.set(x, y, 0);
      nuage.add(s);
    }
    const icones = { soleil, flocon, nuage };
    for (const g of Object.values(icones)) {
      g.position.set(-1.7, 3.5, 0);
      g.scale.setScalar(0.01);
      g.visible = false;
      scene.add(g);
    }
    const montrerIcone = (nom) => {
      for (const [n, g] of Object.entries(icones)) {
        if (n === nom) { g.visible = true; g.scale.setScalar(0.01); api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond'); }
        else g.visible = false;
      }
    };

    // ---------- Renardeau, tourné vers le thermomètre
    renard.groupe.position.set(-1.7, 0, 0.6);
    renard.groupe.scale.setScalar(0.95);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });

    // ---------- état de la partie
    const tirage = api.melanger(SITUATIONS).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, cible = null, temps = 0;
    let valeur = tirage[0].t === 20 ? 10 : 20;
    let hVu = yDe(valeur);
    const fond = new THREE.Color(), froid = new THREE.Color('#cfe0f2'), chaud = new THREE.Color('#ffe1b3');
    if (!(scene.background instanceof THREE.Color)) scene.background = new THREE.Color('#bfe6ff');

    const exposer = () => { window.__thermometre = { ouvert, manche, valeur, cible, juste, min: MIN, max: MAX, pas: PAS }; };

    const remettreEtiquettes = () => { for (const e of Object.values(etiquettes)) e.scale.setScalar(1); };
    const montrerLecture = (v, couleur) => {
      matFleche.color.set(couleur);
      fleche.position.y = yDe(v);
      fleche.visible = true;
      remettreEtiquettes();
      if (etiquettes[v]) { etiquettes[v].scale.setScalar(0.8); api.tween(etiquettes[v].scale, { x: 1.3, y: 1.3, z: 1 }, 0.4, 'rebond'); }
    };

    const bouger = (sens) => {
      if (!ouvert) return;
      const v = valeur + sens * PAS;
      if (v > MAX) { hud.bandeau('Tout en haut !', '#2864B7', 800); return; }
      if (v < MIN) { hud.bandeau('Tout en bas !', '#2864B7', 800); return; }
      valeur = v;
      hud.consigne(`Valeur lue : ${fmt(valeur)} — valide quand c’est juste`);
      montrerLecture(valeur,'#2864B7');
      exposer();
    };

    const finir = () => {
      ouvert = false;
      exposer();
      fleche.visible = false;
      remettreEtiquettes();
      for (const g of Object.values(icones)) g.visible = false;
      hud.consigne('');
      const s = juste > 1 ? 's' : '';
      hud.question(`${juste} thermomètre${s} bien réglé${s} sur ${MANCHES} !`);
      api.dire(`Tu as bien réglé ${juste} thermomètre${s} sur ${MANCHES}. Retiens : plus il fait chaud, plus le liquide monte. On lit le nombre en face du haut du liquide.`);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${MANCHES} ! Plus il fait chaud, plus le liquide du thermomètre monte.`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const s = tirage[manche];
      cible = s.t;
      fleche.visible = false;
      remettreEtiquettes();
      montrerIcone(s.icone);
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — règle le thermomètre`);
      hud.question(s.texte);
      api.dire(`${s.voix} Règle le liquide sur ${parole(s.t)}.`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; verrouiller(false); exposer(); });
    };

    const valider = () => {
      if (!ouvert) return;
      ouvert = false;verrouiller(true);
      exposer();
      const s = tirage[manche];
      hud.temps((manche + 1) / MANCHES);
      if (valeur === cible) {
        hud.score(++juste);
        montrerLecture(valeur, '#2E8B57');
        api.etinceler(new THREE.Vector3(TX, yDe(valeur), 0.4));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(s.fait);
        api.dire(`Bravo ! Le liquide s'arrête sur ${parole(cible)}. ${s.fait}`);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        const lu = valeur;
        const sens = cible > lu ? 'haut' : 'bas';
        montrerLecture(lu, '#C0392B');
        hud.bandeau(`Il fallait ${fmt(cible)}`, '#C0392B', 2000);
        hud.question(`Le liquide montre ${fmt(lu)}. Il fallait ${fmt(cible)}, plus ${sens}.`);
        api.dire(`Pas tout à fait : le liquide montre ${parole(lu)}. Il fallait ${parole(cible)}, un peu plus ${sens}. Regarde, je le règle.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(2.8, () => {
          valeur = cible;
          exposer();
          montrerLecture(cible, '#2E8B57');
          hud.question(`Voilà : ${fmt(cible)}. ${s.fait}`);
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        });
        api.apres(7, nouvelle);
      }
    };

    api.touchable(renard.groupe, () => {
      if (ouvert) { const s = tirage[manche]; api.dire(`${s.voix} Règle le liquide sur ${parole(s.t)}.`); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    const controles=api.boutons([
      { html: '▼', classe: 'bleu', action: () => bouger(-1), touche: 'ArrowDown' },
      { html: '✔', classe: 'vert', action: valider, touche: 'Enter' },
      { html: '▲', classe: 'rouge', action: () => bouger(1), touche: 'ArrowUp' },
    ]);

    const verrouiller=oui=>controles.forEach(b=>b.disabled=oui);verrouiller(true);
    hud.score(0);
    hud.temps(0);
    hud.consigne('▲ monte, ▼ descend, ✔ quand c\'est juste.');
    hud.question('Un thermomètre mesure la température.');
    api.dire(`Le thermomètre ! ${IDEE} Avec les flèches, fais monter ou descendre le liquide rouge, puis appuie sur le bouton vert.`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      // le liquide glisse doucement vers la valeur réglée
      hVu += (yDe(valeur) - hVu) * Math.min(1, dt * 9);
      liquide.scale.y = Math.max(0.01, hVu - YB);
      // le ciel se réchauffe ou se refroidit avec le thermomètre
      const k = Math.max(0, Math.min(1, (hVu - Y0) / ((MAX - MIN) * K)));
      scene.background.copy(fond.copy(froid).lerp(chaud, k));
      soleil.rotation.z += dt * 0.5;
      flocon.rotation.z += dt * 0.3;
      nuage.position.x = -1.7 + Math.sin(temps * 0.8) * 0.12;
      if (fleche.visible) fleche.position.x = 1.85 + Math.sin(temps * 6) * 0.05;
    };
  },
};
