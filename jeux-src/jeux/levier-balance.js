// jeux/levier-balance.js
// Jeu — Le levier (technologie, après la leçon 287 « Le levier »).
// Une balançoire à bascule dessinée en code : une planche posée sur un point d'appui orange.
// Un gros animal est assis à un bout. Un petit animal attend au sol, près de l'autre bout.
// L'enfant déplace le point d'appui (flèches), puis appuie sur « Saute ! » : le petit animal saute sur la planche.
// Si le point d'appui est assez près du gros animal, la planche bascule et le gros animal monte.
// Les poids sont des poids de jeu (pancarte sur chaque animal) ; le calcul est celui d'un vrai levier :
// poids × distance au point d'appui, de chaque côté. Pas de chrono, pas de vies.
import { courTechnique } from '../decor-technique-studio.js';
import { materiauGrain } from '../decor-sciences-studio.js';
const ANIMAUX = {
  souris: { nom: 'la souris', du: 'de la souris', poids: 1, taille: 0.45 },
  poussin: { nom: 'le poussin', du: 'du poussin', poids: 1, taille: 0.45 },
  canard: { nom: 'le canard', du: 'du canard', poids: 2, taille: 0.6 },
  poule: { nom: 'la poule', du: 'de la poule', poids: 2, taille: 0.65 },
  tortue: { nom: 'la tortue', du: 'de la tortue', poids: 3, taille: 0.55 },
  mouton: { nom: 'le mouton', du: 'du mouton', poids: 6, taille: 0.95 },
  loup: { nom: 'le loup', du: 'du loup', poids: 6, taille: 0.95 },
  cochon: { nom: 'le cochon', du: 'du cochon', poids: 8, taille: 0.9 },
  lion: { nom: 'le lion', du: 'du lion', poids: 8, taille: 1.05 },
  vache: { nom: 'la vache', du: 'de la vache', poids: 12, taille: 1.15 },
};
// [petit, gros] : le gros pèse 2, 3 ou 4 fois plus que le petit
const DUOS = [
  ['poussin', 'canard'], ['souris', 'tortue'], ['canard', 'mouton'], ['poule', 'cochon'],
  ['loup', 'vache'], ['tortue', 'vache'], ['canard', 'lion'], ['poule', 'loup'],
];
const N = DUOS.length;
const IDEE = "Une planche posée sur un point d'appui, c'est un levier. Plus le point d'appui est près de la charge, plus on la soulève facilement.";

const H = 0.5; // hauteur du point d'appui
const DEMI = 2.5; // demi-longueur de la planche
const A = 2.1; // place des animaux sur la planche (distance au centre)
const PAS = 0.25; // un appui sur une flèche
const IMAX = 6; // le point d'appui va de -1,5 m à +1,5 m

const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'levier-balance',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    courTechnique(api,'levier');
    api.cadrer({ debout: [[0, 3.6, 11.5], [0, 1.9, 0]], couche: [[0, 3.0, 9], [0, 1.4, 0]] });

    // ---------- la piste du point d'appui (graduations au sol)
    const piste = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.0), materiauGrain(THREE,'#d7c6a6','#9c8461'));
    piste.rotation.x = -Math.PI / 2;
    piste.position.y = 0.01;
    piste.receiveShadow = true;
    scene.add(piste);
    for (let k = -IMAX; k <= IMAX; k++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(k === 0 ? 0.06 : 0.04, k === 0 ? 0.3 : 0.2), new THREE.MeshBasicMaterial({ color: k === 0 ? '#23324A' : '#FFF8EC' }));
      t.rotation.x = -Math.PI / 2;
      t.position.set(k * PAS, 0.02, 0.62);
      scene.add(t);
    }

    // ---------- le point d'appui : un prisme triangulaire orange
    const forme = new THREE.Shape();
    forme.moveTo(-0.36, 0);
    forme.lineTo(0.36, 0);
    forme.lineTo(0, H);
    forme.closePath();
    const geoAppui = new THREE.ExtrudeGeometry(forme,{depth:.8,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2});
    geoAppui.translate(0, 0, -0.4);
    const appui = new THREE.Mesh(geoAppui, new THREE.MeshStandardMaterial({color:'#e29742',metalness:.25,roughness:.48}));
    appui.castShadow = appui.receiveShadow = true;
    scene.add(appui);

    // ---------- la planche : planche (au point d'appui, tourne) > barre (décalée pour rester en place)
    const planche = new THREE.Group();
    planche.position.y = H;
    const barre = new THREE.Group();
    planche.add(barre);
    const bois = new THREE.Mesh(new THREE.BoxGeometry(DEMI * 2, 0.14, 0.7), materiauGrain(THREE,'#ba8d5d','#745438','bois',4,1));
    bois.position.y = 0.07;
    bois.castShadow = bois.receiveShadow = true;
    barre.add(bois);
    for (const x of [-DEMI + 0.08, DEMI - 0.08]) {
      const bout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.72), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      bout.position.set(x, 0.08, 0);
      barre.add(bout);
    }
    const boulonMat=new THREE.MeshStandardMaterial({color:'#967b62',metalness:.4,roughness:.35});
    for(const x of [-2.31,2.31])for(const z of [-.22,.22]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.02,12),boulonMat);b.position.set(x,.15,z);barre.add(b);}
    scene.add(planche);

    // ---------- Renardeau, derrière la balançoire
    renard.groupe.position.set(0, 0, -3);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- pancarte de poids (dessinée en code)
    const pancarte = (n) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#FFF8EC';
      g.strokeStyle = '#23324A';
      g.lineWidth = 8;
      g.beginPath();
      g.arc(64, 64, 56, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 62px sans-serif';
      g.fillText(String(n), 64, 56);
      g.font = 'bold 20px sans-serif';
      g.fillText('poids', 64, 100);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
      s.scale.set(0.55, 0.55, 1);
      s.renderOrder = 5;
      s.visible = false;
      scene.add(s);
      return s;
    };
    // caisse de secours si un animal ne se charge pas (ce n'est pas un animal dessiné)
    const caisse = (w) => {
      const g = new THREE.Group();
      const s = 0.3 + w * 0.05;
      const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshLambertMaterial({ color: '#7754BC' }));
      m.position.y = s / 2;
      m.castShadow = true;
      g.add(m);
      scene.add(g);
      return g;
    };

    // ---------- les dix animaux officiels, chargés une fois, cachés au loin
    const noms = Object.keys(ANIMAUX);
    const avant = new Set(scene.children);
    const zLoin = (i) => -60 - i * 4;
    const amis = await Promise.all(noms.map((n, i) => Promise.resolve()
      .then(() => api.animal(n, { taille: ANIMAUX[n].taille, position: [0, 0, zLoin(i)], tourne: 0 }))
      .catch(() => null)));
    const nouveaux = scene.children.filter((c) => !avant.has(c));
    const v = new THREE.Vector3();
    noms.forEach((n, i) => {
      const a = ANIMAUX[n];
      a.ami = amis[i];
      let obj = null;
      if (a.ami) {
        obj = nouveaux.find((c) => Math.abs(c.position.z - zLoin(i)) < 0.01) || null;
        if (!obj) obj = [a.ami.groupe, a.ami.objet, a.ami.racine, a.ami.modele].find((o) => o && o.isObject3D) || null;
      }
      if (!obj) { a.ami = null; obj = caisse(a.poids); }
      a.obj = obj;
      const h = new THREE.Box3().setFromObject(obj).getSize(v).y;
      a.haut = Math.min(1.6, Math.max(0.3, Number.isFinite(h) ? h : a.taille)) + 0.32;
      obj.visible = false;
      a.signe = pancarte(a.poids);
    });

    // ---------- état
    const tirage = api.melanger(DUOS).map(([p, g]) => ({ petit: p, gros: g, sb: Math.random() < 0.5 ? 1 : -1 }));
    let m = -1, sb = 1, idx = 0, p = 0, pVu = 0, ouvert = false, essais = 0, juste = 0, bonIdx = 0;
    let petit = null, gros = null, bascule = false, phraseManche = '';

    let controles=[];
    const exposer = () => {
      controles.forEach(b=>b.disabled=!ouvert);
      window.__levier = { ouvert, manche: m, idx, bonIdx, sb, essais, juste };
    };
    exposer();

    const angleGros = (x) => -sb * Math.asin(Math.min(0.95, H / (DEMI - sb * x)));
    const anglePetit = (x) => sb * Math.asin(Math.min(0.95, H / (DEMI + sb * x)));
    const souleve = (x) => petit.poids * (A + sb * x) > gros.poids * (A - sb * x);
    const calculerBon = () => {
      for (let k = 0; k <= IMAX; k++) if (souleve(sb * k * PAS)) return sb * k;
      return sb * IMAX;
    };

    // petites animations codées (sauts)
    const anims = [];
    const animer = (d, fn) => new Promise((ok) => anims.push({ t: 0, d, fn, ok }));
    const sautVers = (obj, dest, haut = 1.0, duree = 0.7) => {
      const de = obj.position.clone();
      return animer(duree, (k) => {
        obj.position.lerpVectors(de, dest, k);
        obj.position.y += Math.sin(Math.PI * k) * haut;
      });
    };
    const solPetit = () => new THREE.Vector3(-sb * 2.85, 0, 0.6);

    const ranger = (a) => {
      if (!a) return;
      scene.attach(a.obj);
      a.obj.rotation.z = 0;
      a.obj.visible = false;
      a.obj.position.set(0, 0, -60);
      a.signe.visible = false;
    };

    const bouger = (d) => {
      if (!ouvert) return;
      const n = Math.max(-IMAX, Math.min(IMAX, idx + d));
      if (n === idx) { hud.bandeau('Bout de la piste', '#2864B7', 700); return; }
      idx = n;
      p = idx * PAS;
      const fmt=n=>n.toFixed(2).replace('.',',');
      hud.consigne(`Petit : ${fmt(A+sb*p)} m · Gros : ${fmt(A-sb*p)} m`);
      exposer();
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const phrase = `${juste} sur ${N} du premier coup ! Près de la charge, le levier aide le plus.`;
      api.dire(phrase);
      api.terminer(juste >= 6 ? 3 : juste >= 3 ? 2 : 1, phrase);
    };

    const nouvelle = async () => {
      ranger(petit);
      ranger(gros);
      m++;
      if (m >= N) { finir(); return; }
      const c = tirage[m];
      sb = c.sb;
      petit = ANIMAUX[c.petit];
      gros = ANIMAUX[c.gros];
      idx = -sb * (1 + api.hasard(2)); // le point d'appui commence du côté du petit animal
      p = idx * PAS;
      essais = 0;
      bascule = false;
      bonIdx = calculerBon();
      exposer();
      hud.temps(m / N);
      hud.consigne(`Manche ${m + 1} / ${N} — déplace le point d'appui`);
      await api.attendre(0.8);
      // le gros animal sur son bout de planche, le petit au sol près de l'autre bout
      barre.add(gros.obj);
      gros.obj.position.set(sb * A, 0.14, 0);
      gros.obj.visible = true;
      gros.signe.visible = true;
      scene.add(petit.obj);
      petit.obj.position.copy(solPetit());
      petit.obj.rotation.z = 0;
      petit.obj.visible = true;
      petit.signe.visible = true;
      gros.ami?.jouer('Coucou');
      petit.ami?.jouer('Coucou');
      phraseManche = `${cap(petit.nom)} veut soulever ${gros.nom}. Déplace le point d'appui, puis appuie sur Saute !`;
      hud.question(`${cap(petit.nom)} (poids ${petit.poids}) doit soulever ${gros.nom} (poids ${gros.poids}).`);
      api.dire(phraseManche);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      exposer();
    };

    const sauter = async () => {
      if (!ouvert) return;
      ouvert = false;
      essais++;
      exposer();
      const obj = petit.obj;
      petit.ami?.jouer('Saut');
      planche.updateMatrixWorld(true);
      const siege = barre.localToWorld(new THREE.Vector3(-sb * A, 0.14, 0));
      await sautVers(obj, siege, 1.0, 0.7);
      barre.attach(obj);
      obj.position.set(-sb * A, 0.14, 0);
      bascule = true;
      if (souleve(p)) {
        await api.tween(planche.rotation, { z: anglePetit(p) }, 1.0, 'entreeSortie');
        if (essais === 1) hud.score(++juste);
        gros.obj.getWorldPosition(v);
        api.etinceler(v.clone().add(new THREE.Vector3(0, 0.6, 0.4)));
        hud.bandeau('Hop ! Ça monte !', '#2E8B57', 1200);
        hud.question(`Le point d'appui est près ${gros.du} : ${petit.nom} soulève ${gros.nom} !`);
        api.dire(`Bravo ! ${cap(petit.nom)} soulève ${gros.nom}. Le point d'appui est près de la charge : c'est plus facile.`);
        petit.ami?.reagir(true);
        gros.ami?.reagir(true);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        await api.attendre(4.5);
        void nouvelle();
      } else {
        const z0 = planche.rotation.z;
        await api.tween(planche.rotation, { z: z0 + sb * 0.06 }, 0.18, 'sortie');
        await api.tween(planche.rotation, { z: z0 }, 0.5, 'elastique');
        bascule = false;
        hud.bandeau('Ça ne monte pas !', '#C0392B', 1600);
        const texte = sb * p <= 0
          ? `Le point d'appui est loin ${gros.du}. Pousse-le vers ${gros.nom} !`
          : `Presque ! Le point d'appui est encore trop loin ${gros.du}. Rapproche-le encore.`;
        hud.question(texte);
        api.dire(texte);
        petit.ami?.reagir(false);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.attendre(3.2);
        scene.attach(obj);
        obj.rotation.z = 0;
        await sautVers(obj, solPetit(), 0.5, 0.6);
        if (essais >= 2) {
          idx = bonIdx;
          p = idx * PAS;
          const aide = `Regarde : je mets le point d'appui tout près ${gros.du}. Appuie sur Saute !`;
          hud.question(aide);
          api.dire(aide);
          api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        }
        ouvert = true;
        exposer();
      }
    };

    controles=api.boutons([
      { html: '◀', classe: 'bleu', action: () => bouger(-1), touche: 'ArrowLeft' },
      { html: 'Saute !', classe: 'vert texte', action: () => { void sauter(); }, touche: 'Enter' },
      { html: '▶', classe: 'bleu', action: () => bouger(1), touche: 'ArrowRight' },
    ]);
    controles.forEach(b=>b.disabled=true);
    api.glisser((s) => { if (s === 'gauche') bouger(-1); else if (s === 'droite') bouger(1); });
    api.touchable(renard.groupe, () => { if (ouvert && phraseManche) { api.dire(phraseManche); api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' }); } });

    hud.score(0);
    hud.temps(0);
    hud.consigne('Le levier : écoute Riko.');
    hud.question(IDEE);
    api.dire(`Le levier ! ${IDEE} Le chiffre sur chaque animal, c'est son poids dans le jeu.`);
    api.apres(1.2, () => api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }));
    api.apres(6.5, () => { void nouvelle(); });

    return (dt) => {
      // le point d'appui glisse sous la planche, qui reste en place
      pVu += (p - pVu) * Math.min(1, dt * 10);
      planche.position.x = pVu;
      barre.position.x = -pVu;
      appui.position.x = pVu;
      if (!bascule) planche.rotation.z += (angleGros(pVu) - planche.rotation.z) * Math.min(1, dt * 8);
      // les animaux assis restent bien droits
      for (const a of [petit, gros]) {
        if (!a) continue;
        if (a.obj.parent === barre) a.obj.rotation.z = -planche.rotation.z;
        if (a.signe.visible) {
          a.obj.getWorldPosition(v);
          a.signe.position.set(v.x, v.y + a.haut, v.z + 0.2);
        }
      }
      for (let i = anims.length - 1; i >= 0; i--) {
        const an = anims[i];
        an.t += dt;
        const k = Math.min(1, an.t / an.d);
        an.fn(k);
        if (k >= 1) { anims.splice(i, 1); an.ok(); }
      }
    };
  },
};
