// Jeu — La suite logique : repère ce qui se répète pour deviner ce qui vient après.
import { matiere, solPrairie, eclairage, anneau, pastille } from './decor-studio-store.js';

export default {
  id: 'suite',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    // nom du fichier → [avec l'article, mot seul]
    const NOMS = {
      pomme: ['la pomme', 'pomme'], bille: ['la bille', 'bille'], etoile: ["l'étoile", 'étoile'],
      champignon: ['le champignon', 'champignon'], bonbon: ['le bonbon', 'bonbon'], voiture: ['la voiture', 'voiture'],
      poisson: ['le poisson', 'poisson'], coccinelle: ['la coccinelle', 'coccinelle'], papillon: ['le papillon', 'papillon'],
      gobelet: ['le gobelet', 'gobelet'],
    };
    await api.chargerObjets(Object.keys(NOMS), 1);
    api.foret(false);
    solPrairie(api,'#819D70');eclairage(api,{ciel:'#DAE9F0',sol:'#A1B78B',soleil:'#FFF0D6',amb:1.04,key:1.53});
    api.cadrer({ debout: [[0, 6.2, 10.6], [0, 1.75, 0.6]], couche: [[0, 3.4, 9.5], [0, 1.9, 0]] });
    renard.groupe.position.set(0, 0, -2.6);
    api.jouer('Idle_11');
    api.boutons([]);

    // ----- décor dessiné en code : une étagère pour la suite, trois socles pour les choix
    const Y_RANGEE = 3.05, Z_RANGEE = 0, PAS = 0.8, PETIT = 0.55;
    const Y_SOCLE = 0.3, Z_SOCLE = 3.4, X_SOCLES = [-1.4, 0, 1.4];
    const planche = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 0.7), matiere(THREE,'#B57E44','bois',[6,1]));
    planche.position.set(0, Y_RANGEE - 0.06, Z_RANGEE);
    planche.castShadow = true;
    scene.add(planche);
    const bande=new THREE.Mesh(new THREE.BoxGeometry(5.05,.075,.05),new THREE.MeshStandardMaterial({color:'#E6B967',roughness:.58,metalness:.12}));bande.position.set(0,Y_RANGEE-.06,Z_RANGEE+.36);scene.add(bande);
    for (const x of [-2.3, 2.3]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, Y_RANGEE - 0.12, 8), matiere(THREE,'#845D37','bois',[1,3]));
      pied.position.set(x, (Y_RANGEE - 0.12) / 2, Z_RANGEE - 0.2);
      pied.castShadow = true;
      scene.add(pied);
    }
    for (const [i, couleur] of ['#E8731A', '#2864B7', '#7754BC'].entries()) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, Y_SOCLE, 28), matiere(THREE,couleur,'bois',[2,1],.62));
      s.position.set(X_SOCLES[i], Y_SOCLE / 2, Z_SOCLE);
      s.castShadow = s.receiveShadow = true;
      scene.add(s);
      const bord=anneau(THREE,.57,.026,'#E6C57C',Y_SOCLE,.18);bord.position.set(X_SOCLES[i],Y_SOCLE,Z_SOCLE);scene.add(bord);
      const numero=pastille(api,String(i+1),.31,.23,'#23324A','#FFF8EC');numero.position.set(X_SOCLES[i],.14,Z_SOCLE+.59);scene.add(numero);
      api.touchable(s,()=>choisir(candidats[i]));
    }
    // la case vide « ? »
    const toile = document.createElement('canvas');
    toile.width = toile.height = 160;
    const c = toile.getContext('2d');
    c.fillStyle = '#FFF8EC'; c.fillRect(0, 0, 160, 160);
    c.strokeStyle = '#E8731A'; c.lineWidth = 12; c.setLineDash([22, 14]); c.strokeRect(10, 10, 140, 140);
    c.fillStyle = '#E8731A'; c.font = '800 120px Baloo2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('?', 80, 90);
    const texture = new THREE.CanvasTexture(toile);
    texture.colorSpace = THREE.SRGBColorSpace;
    const caseVide = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66), new THREE.MeshBasicMaterial({ map: texture }));
    scene.add(caseVide);

    // ----- les 8 manches : motif, nombre d'objets montrés
    const MANCHES = [['AB', 5], ['AB', 4], ['AAB', 5], ['ABB', 5], ['ABC', 5], ['ABC', 4], ['AABB', 5], ['AABB', 5]];
    const TOTAL = MANCHES.length;
    let manche = -1, juste = 0, occupe = true, temps = 0;
    let rangee = [], candidats = [], vols = [], courante = null, slots=[];
    const tirage = api.melanger(Object.keys(NOMS));
    let pioche = 0;
    const piocher = (sauf) => { let n; do { n = tirage[pioche++ % tirage.length]; } while (sauf.includes(n)); return n; };
    const xCase = (i, n) => (i - (n - 1) / 2) * PAS;
    const lire = (noms) => noms.map((n) => NOMS[n][1]).join(', ');
    const maj1 = (t) => t[0].toUpperCase() + t.slice(1);

    /** L'explication d'une suite : ce qui se répète, puis pourquoi c'est cet objet. */
    const expliquer = (m) => {
      const dernier = m.montres[m.montres.length - 1];
      let fin = 0;
      while (fin < m.montres.length && m.montres[m.montres.length - 1 - fin] === dernier) fin++;
      const dAffilee = Math.max(...m.motif.split('').map((l, i, t) => (m.de[l] === dernier ? (t[i + 1] === l ? 2 : 1) : 0)));
      let regle;
      if (m.bon === dernier) regle = `${maj1(NOMS[dernier][0])} vient deux fois de suite : il faut encore ${NOMS[dernier][0]}.`;
      else if (dAffilee === 2 && fin === 2) regle = `Après deux ${NOMS[dernier][1]}s vient ${NOMS[m.bon][0]}.`;
      else regle = `Après ${NOMS[dernier][0]} vient ${NOMS[m.bon][0]}.`;
      return `${maj1(lire(m.montres))}… ${regle}`;
    };

    const vider = () => {
      for (const o of [...rangee, ...candidats.map((k) => k.o)]) { api.intouchable(o); scene.remove(o); }
      for(const o of slots)scene.remove(o);slots=[];
      rangee = []; candidats = [];
    };
    /** Vol en cloche d'un objet vers une position et une taille (api.tween sur l'avancement). */
    const voler = (o, vers, echelle, duree = 0.7) => {
      const v = { o, de: o.position.clone(), vers, e0: o.scale.x, e1: echelle, k: 0 };
      vols.push(v);
      return api.tween(v, { k: 1 }, duree, 'entreeSortie').then(() => { vols.splice(vols.indexOf(v), 1); });
    };
    const vague = async () => {
      rangee.forEach((o, i) => api.apres(i * 0.09, () => {
        api.tween(o.position, { y: Y_RANGEE + 0.45 }, 0.2, 'sortie').then(() => api.tween(o.position, { y: Y_RANGEE }, 0.3, 'rebond'));
      }));
      await api.attendre(rangee.length * 0.09 + 0.55);
    };
    const reperes = () => {
      // pour le test automatique (mode accéléré) : où toucher sur l'écran
      if (!new URLSearchParams(location.search).has('vite')) return;
      const el = document.querySelector('#scene');
      const px = (k) => { const p = new THREE.Vector3(k.x, Y_SOCLE + 0.5, Z_SOCLE).project(camera); return [Math.round((p.x + 1) / 2 * innerWidth), Math.round((1 - p.y) / 2 * innerHeight)]; };
      const bon = candidats.find((k) => k.nom === courante.bon), faux = candidats.find((k) => k.nom !== courante.bon);
      [el.dataset.bonX, el.dataset.bonY] = px(bon);
      [el.dataset.fauxX, el.dataset.fauxY] = px(faux);
      el.dataset.manche = String(manche);
    };

    const suivante = async () => {
      manche++;
      vider();
      hud.question(null);
      if (manche >= TOTAL) {
        caseVide.visible = false;
        api.jouer('Victory_Cheer');
        const phrase = `Tu as complété ${juste} suite${juste > 1 ? 's' : ''} sur ${TOTAL} du premier coup ! Une I.A. aussi devine souvent la suite en repérant ce qui se répète.`;
        api.dire(phrase);
        return api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
      }
      const [motif, n] = MANCHES[manche];
      const lettres = [...new Set(motif.split(''))];
      const de = {};
      for (const l of lettres) de[l] = piocher(Object.values(de));
      const montres = Array.from({ length: n }, (_, i) => de[motif[i % motif.length]]);
      const bon = de[motif[n % motif.length]];
      const choix = Object.values(de);
      while (choix.length < 3) choix.push(piocher(choix));
      courante = { motif, de, montres, bon };
      hud.consigne(`Suite ${manche + 1} / ${TOTAL} : qu'est-ce qui vient après ?`);
      hud.temps(1 - manche / TOTAL);
      // Des cases neutres rendent chaque position explicite, sans donner la solution.
      for(let i=0;i<=n;i++){
        const d=new THREE.Mesh(new THREE.BoxGeometry(.70,.025,.66),new THREE.MeshStandardMaterial({color:'#EFE1C7',roughness:.92}));
        d.position.set(xCase(i,n+1),Y_RANGEE-.005,Z_RANGEE);scene.add(d);slots.push(d);
      }
      // la rangée arrive objet par objet
      montres.forEach((nom, i) => {
        const o = api.copie(nom);
        o.position.set(xCase(i, n + 1), Y_RANGEE, Z_RANGEE);
        o.scale.setScalar(0.001);
        scene.add(o);
        rangee.push(o);
        api.apres(i * 0.12, () => api.tween(o.scale, { x: PETIT, y: PETIT, z: PETIT }, 0.35, 'rebond'));
      });
      caseVide.position.set(xCase(n, n + 1), Y_RANGEE + 0.36, Z_RANGEE);
      caseVide.visible = true;
      // les trois choix sur leurs socles
      api.melanger(choix).forEach((nom, i) => {
        const o = api.copie(nom);
        o.position.set(X_SOCLES[i], Y_SOCLE, Z_SOCLE);
        o.scale.setScalar(0.001);
        scene.add(o);
        candidats.push({ o, nom, x: X_SOCLES[i] });
        api.apres(n * 0.12 + i * 0.1, () => api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
        api.touchable(o, () => choisir(candidats.find((k) => k.o === o)));
      });
      await api.attendre(n * 0.12 + 0.75);
      occupe = false;
      reperes();
    };

    const choisir = async (k) => {
      if (occupe || !k) return;
      occupe = true;
      const m = courante;
      const place = new THREE.Vector3(caseVide.position.x, Y_RANGEE, Z_RANGEE);
      const poser = async (cand) => {
        cand.o.rotation.y = 0;
        await voler(cand.o, place, PETIT);
        caseVide.visible = false;
        candidats.splice(candidats.indexOf(cand), 1);
        rangee.push(cand.o);
      };
      if (k.nom === m.bon) {
        await poser(k);
        hud.score(++juste);
        api.etinceler(place.clone().setY(Y_RANGEE + 0.35));
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        await vague();
        await api.attendre(0.5);
      } else {
        // l'objet va voir la case, fait « non », puis revient sur son socle
        await voler(k.o, place.clone().setY(Y_RANGEE + 0.15), PETIT, 0.6);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.tween(k.o.rotation, { z: 0.35 }, 0.1, 'lineaire');
        await api.tween(k.o.rotation, { z: -0.35 }, 0.16, 'lineaire');
        await api.tween(k.o.rotation, { z: 0 }, 0.1, 'lineaire');
        await voler(k.o, new THREE.Vector3(k.x, Y_SOCLE, Z_SOCLE), 1, 0.6);
        // Le motif se répète : colorer les cycles uniquement après une erreur.
        const longueur=m.motif.length;
        slots.forEach((s,i)=>s.material.color.set(i%longueur===0?'#F2C97C':'#D8E6CB'));
        const texte = expliquer(m);
        hud.question(texte);
        api.dire(`Presque ! ${texte}`);
        // le bon objet se montre, puis va à sa place
        const b = candidats.find((x) => x.nom === m.bon);
        api.etinceler(new THREE.Vector3(b.x, Y_SOCLE + 1.1, Z_SOCLE), '#2E8B57');
        await api.tween(b.o.position, { y: Y_SOCLE + 0.5 }, 0.25, 'sortie');
        await api.tween(b.o.position, { y: Y_SOCLE }, 0.35, 'rebond');
        await api.attendre(0.6);
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        await poser(b);
        await api.attendre(5);
      }
      suivante();
    };

    api.boutons([{html:'🔊',classe:'bleu',action:()=>{if(!occupe&&courante)api.dire(lire(courante.montres)+'… Qu’est-ce qui vient après ?');},touche:' '},...X_SOCLES.map((_,i)=>({html:String(i+1),action:()=>choisir(candidats[i]),touche:String(i+1)}))]);
    hud.consigne('Touche l\'objet qui continue la suite.');
    api.dire("Une I.A. devine souvent la suite en repérant ce qui se répète dans ce qu'elle a déjà vu. À toi ! Regarde la suite, et touche l'objet qui vient après.");
    suivante();

    return (dt) => {
      temps += dt;
      for (const v of vols) {
        v.o.position.lerpVectors(v.de, v.vers, v.k);
        v.o.position.y += Math.sin(v.k * Math.PI) * 0.7;
        v.o.scale.setScalar(v.e0 + (v.e1 - v.e0) * v.k);
      }
      if (!occupe) for (const k of candidats) k.o.rotation.y = Math.sin(temps * 1.6 + k.x) * 0.45;
      caseVide.scale.setScalar(1 + Math.sin(temps * 4) * 0.06);
    };
  },
};
