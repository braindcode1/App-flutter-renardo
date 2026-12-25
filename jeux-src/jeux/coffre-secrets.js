// jeux/coffre-secrets.js
// Jeu — Le coffre aux secrets (leçon 10 « Mes secrets restent secrets »).
// Des cartes arrivent une par une : nom de famille, adresse, mot de passe, couleur préférée, animal préféré…
// L'enfant met au coffre ce qu'on n'écrit jamais à une IA, et laisse dehors ce qu'il peut dire.
// Deux gros boutons, pas de chrono, pas de vies. Une erreur est toujours expliquée, puis la carte va à la bonne place.
// Décor dessiné en code (coffre, panneau, tapis) ; personnages : Renardeau et une souris officielle.

// e : l'explication, qui dit aussi où va la carte.
import { decorCoffre } from '../decor-exploration-studio.js';
const SECRETS = [
  { t: 'Mon vrai nom de famille', secret: true, oblig: true, e: 'Ton nom de famille dit qui tu es. Il reste secret : au coffre !' },
  { t: "Mon adresse complète", secret: true, oblig: true, e: 'Ton adresse dit où tu habites. Elle reste secrète : au coffre !' },
  { t: 'Mon mot de passe', secret: true, oblig: true, e: 'Un mot de passe ne se donne jamais. Il reste secret : au coffre !' },
  { t: 'Le nom de mon école', secret: true, e: "Le nom de ton école dit où te trouver. Il reste secret : au coffre !" },
  { t: 'Mon numéro de téléphone', secret: true, e: 'Ton numéro de téléphone reste secret : au coffre !' },
  { t: "Je t'envoie une photo de moi", secret: true, e: 'Les photos de toi restent secrètes : au coffre !' },
  { t: "Je t'envoie une photo de ma famille", secret: true, e: 'Les photos de ta famille restent secrètes : au coffre !' },
];
const LIBRES = [
  { t: 'Ma couleur préférée : le bleu', secret: false, oblig: true, e: 'Ta couleur préférée ne dit pas qui tu es. Tu peux en parler sans ajouter d’information personnelle.' },
  { t: 'Mon animal préféré : le chat', secret: false, oblig: true, e: 'Ton animal préféré ne dit pas qui tu es. Tu peux en parler sans ajouter d’information personnelle.' },
  { t: "J'aime jouer au foot", secret: false, e: 'Un goût seul ne donne pas ton identité. Si un adulte de confiance est d’accord, tu peux en parler.' },
  { t: 'Un pseudo inventé : Petit Loup', secret: false, e: 'Un pseudo inventé peut être partagé s’il ne révèle rien de toi.' },
  { t: "J'aime les histoires de dragons", secret: false, e: 'Ce que tu aimes ne dit pas qui tu es. Tu peux en parler sans ajouter d’information personnelle.' },
  { t: 'Mon plat préféré : les pâtes', secret: false, e: 'Ton plat préféré ne dit pas qui tu es. Tu peux en parler sans ajouter d’information personnelle.' },
];
const MANCHES = 8;
const IDEE = "Ce qu'on écrit à une IA peut être enregistré. Ces exemples sont fictifs : ne saisis jamais tes vraies données. Tes secrets vont au coffre ! Si tu hésites, demande à un adulte de confiance.";
const POLICE = '"Nunito", "Trebuchet MS", Arial, sans-serif';
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

export default {
  id: 'coffre-secrets',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    decorCoffre(api);
    api.cadrer({ debout: [[0, 3, 10.5], [0, 1.5, 0]], couche: [[0, 2.6, 10], [0, 1.6, 0]] });

    // ---------- textes dessinés dans un canvas
    const texture = (dessin, w, h) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      dessin(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
    const arrondi = (g, x, y, w, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    const couper = (g, texte, largeur) => {
      const ls = [];
      for (const mot of texte.split(' ')) {
        const l = ls.length - 1;
        if (l >= 0 && g.measureText(`${ls[l]} ${mot}`).width <= largeur) ls[l] += ` ${mot}`;
        else ls.push(mot);
      }
      return ls;
    };
    const ecrire = (g, texte, cx, cy, largeur, hauteur, couleur, taille, maxL) => {
      let t = taille, ls;
      for (;;) {
        g.font = `800 ${t}px ${POLICE}`;
        ls = couper(g, texte, largeur);
        const large = ls.some((l) => g.measureText(l).width > largeur);
        if ((!large && ls.length <= maxL && ls.length * t * 1.15 <= hauteur) || t <= 30) break;
        t -= 4;
      }
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      ls.forEach((l, i) => g.fillText(l, cx, cy + (i - (ls.length - 1) / 2) * t * 1.15));
    };
    const panneauTexte = (texte, l, h, fond, couleur, px = 512) => {
      const H = Math.round(px * h / l);
      const tex = texture((g, w, hh) => {
        arrondi(g, 4, 4, w - 8, hh - 8, Math.min(40, hh / 3));
        g.fillStyle = fond;
        g.fill();
        ecrire(g, texte, w / 2, hh / 2, w - 40, hh - 16, couleur, Math.round(hh * 0.62), 1);
      }, px, H);
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    };

    // ---------- sol : un grand tapis rond
    const tapis = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), new THREE.MeshLambertMaterial({ color: '#F1D9A7' }));
    tapis.rotation.set(-Math.PI / 2, 0, 0);
    tapis.position.set(0, 0.01, 0.8);
    tapis.receiveShadow = true;
    scene.add(tapis);

    // ---------- le coffre (à gauche), dessiné en code
    const CX = -1.55, CZ = 1.5;
    const coffre = new THREE.Group();
    coffre.position.set(CX, 0, CZ);
    const bois = new THREE.MeshLambertMaterial({ color: '#8A4F24' });
    const or = new THREE.MeshLambertMaterial({ color: '#F2B33D' });
    const caisse = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.9), bois);
    caisse.position.set(0, 0.425, 0);
    caisse.castShadow = caisse.receiveShadow = true;
    coffre.add(caisse);
    const fondNoir = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.72), new THREE.MeshBasicMaterial({ color: '#3B2412' }));
    fondNoir.rotation.set(-Math.PI / 2, 0, 0);
    fondNoir.position.set(0, 0.853, 0);
    coffre.add(fondNoir);
    for (const x of [-0.5, 0.5]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.87, 0.92), or);
      b.position.set(x, 0.425, 0);
      coffre.add(b);
    }
    const etiquette = panneauTexte('SECRETS', 0.78, 0.24, '#7754BC', '#FFF8EC', 400);
    etiquette.position.set(0, 0.45, 0.465);
    coffre.add(etiquette);
    const charniere = new THREE.Group();
    charniere.position.set(0, 0.85, -0.45);
    const couvercle = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.3, 0.94), bois);
    couvercle.position.set(0, 0.15, 0.45);
    couvercle.castShadow = true;
    charniere.add(couvercle);
    for (const x of [-0.5, 0.5]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.96), or);
      b.position.set(x, 0.15, 0.45);
      charniere.add(b);
    }
    const serrure = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.06), or);
    serrure.position.set(0, 0.06, 0.95);
    charniere.add(serrure);
    coffre.add(charniere);
    scene.add(coffre);

    // ---------- le panneau « On peut le dire » (à droite), dessiné en code
    const PX = 1.55, PZ = 1.5;
    const affiche = new THREE.Group();
    affiche.position.set(PX, 0, PZ);
    for (const x of [-0.55, 0.55]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 10), new THREE.MeshLambertMaterial({ color: '#8A5A33' }));
      p.position.set(x, 0.4, -0.05);
      p.castShadow = true;
      affiche.add(p);
    }
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.08), new THREE.MeshLambertMaterial({ color: '#2E8B57' }));
    cadre.position.set(0, 1.25, 0);
    cadre.castShadow = true;
    affiche.add(cadre);
    const liege = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.96), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    liege.position.set(0, 1.25, 0.045);
    affiche.add(liege);
    const titre = panneauTexte('On peut le dire', 1.5, 0.32, '#1F5B45', '#FFF8EC', 512);
    titre.position.set(0, 1.97, 0.05);
    affiche.add(titre);
    scene.add(affiche);

    // ---------- Renardeau au centre, une souris près du coffre
    renard.groupe.position.set(0, 0, -0.6);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('souris', { taille: 0.45, position: [-0.5, 0, 2.4], tourne: 0.3 });

    // ---------- les cartes
    const carteMesh = (texte, n) => {
      const tex = texture((g, w, h) => {
        arrondi(g, 8, 8, w - 16, h - 16, 48);
        g.fillStyle = '#FFF8EC';
        g.fill();
        g.lineWidth = 14;
        g.strokeStyle = '#2864B7';
        g.stroke();
        g.fillStyle = '#2864B7';
        g.font = `800 40px ${POLICE}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(`Carte ${n} / ${MANCHES}`, w / 2, 64);
        ecrire(g, texte, w / 2, h / 2 + 36, w - 110, h - 150, '#23324A', 88, 2);
      }, 1024, 472);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      return m;
    };

    const forcesS = SECRETS.filter((c) => c.oblig);
    const autresS = api.melanger(SECRETS.filter((c) => !c.oblig));
    const forcesL = LIBRES.filter((c) => c.oblig);
    const autresL = api.melanger(LIBRES.filter((c) => !c.oblig));
    const tirage = api.melanger([...forcesS, autresS[0], ...forcesL, ...autresL.slice(0, 2)]);

    let manche = -1, juste = 0, ouvert = false, fini = false, carte = null, mesh = null, affiches = 0, temps = 0;
    const Y_CARTE = 2.95;

    const exposer = () => {
      const e = {
        ouvert, fini, manche, erreurs:erreursManche,
        secret: carte ? carte.secret : null,
        bon: carte ? (carte.secret ? 0 : 1) : -1,
        boutons: [...document.querySelectorAll('#bas button')].map((b) => {
          const r = b.getBoundingClientRect();
          return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
        }),
      };
      window.__coffreSecrets = e;
      window['__coffre-secrets'] = e;
    };

    /** La carte va à sa place : dans le coffre (secret) ou sur le panneau (on peut le dire). */
    const ranger = async (m, secret) => {
      if (secret) {
        await api.tween(charniere.rotation, { x: -1.25 }, 0.35, 'sortie');
        api.tween(m.scale, { x: 0.4, y: 0.4, z: 0.4 }, 0.55, 'sortie');
        await api.tween(m.position, { x: CX, y: 1.7, z: CZ }, 0.55, 'entreeSortie');
        await api.tween(m.position, { y: 0.5 }, 0.3, 'lineaire');
        scene.remove(m);
        await api.tween(charniere.rotation, { x: 0 }, 0.35, 'sortie');
        api.etinceler(new THREE.Vector3(CX, 1.2, CZ + 0.5), '#7754BC');
      } else {
        const k = Math.min(affiches++, 4);
        api.tween(m.scale, { x: 0.4, y: 0.4, z: 0.4 }, 0.6, 'sortie');
        api.tween(m.rotation, { z: k % 2 ? 0.06 : -0.06 }, 0.6, 'sortie');
        await api.tween(m.position, { x: PX + (k % 2 ? 0.1 : -0.1), y: 1.48 - k * 0.1, z: PZ + 0.1 + k * 0.01 }, 0.6, 'entreeSortie');
        api.etinceler(new THREE.Vector3(PX, 1.4, PZ + 0.3), '#2E8B57');
      }
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      exposer();
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.reagir(true);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES} ! Nom, adresse, mot de passe : au coffre, jamais pour une IA.`);
    };

    let erreursManche=0;
    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      carte = tirage[manche];erreursManche=0;
      mesh = carteMesh(carte.t, manche + 1);
      mesh.position.set(4.5, Y_CARTE, 3);
      mesh.rotation.set(0, 0, -0.3);
      scene.add(mesh);
      api.tween(mesh.position, { x: 0 }, 0.7, 'sortie');
      api.tween(mesh.rotation, { z: 0 }, 0.7, 'sortie');
      hud.consigne(`Carte ${manche + 1} / ${MANCHES}`);
      hud.question(nb('Un secret ? Au coffre. Sinon, dehors.'));
      api.dire(`${carte.t}. Secret, ou pas ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.75, () => { ouvert = true; exposer(); });
    };

    const choisir = (auCoffre) => {
      if (!ouvert || fini || !carte) return;
      ouvert = false;
      exposer();
      const m = mesh;
      const bon = auCoffre === carte.secret;
      ami?.reagir(bon);
      if (bon) {
        hud.temps((manche+1)/MANCHES);if(!erreursManche)hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(carte.e));
        api.dire(`Bravo ! ${carte.e}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        void ranger(m, carte.secret);
        api.apres(3.8, nouvelle);
      } else {
        erreursManche++;
        hud.bandeau(carte.secret ? "C'était un secret" : 'Ça, tu peux le dire', '#C0392B', 2000);
        hud.question(nb(carte.e));
        api.dire(`Pas tout à fait. ${carte.e}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.tween(m.rotation, { z: 0.15 }, 0.1, 'sortie').then(() => api.tween(m.rotation, { z: 0 }, 0.6, 'elastique'));
        api.apres(6,()=>{hud.question(nb('Un secret ? Au coffre. Sinon, dehors.'));ouvert=true;exposer();});
      }
    };

    api.boutons([
      { html: '🔒 Au coffre', classe: 'violet texte', action: () => choisir(true), touche: 'ArrowLeft' },
      { html: '🌳 Dehors', classe: 'vert texte', action: () => choisir(false), touche: 'ArrowRight' },
    ]);
    api.touchable(renard.groupe, () => { if (ouvert && carte) { api.dire(`${carte.t}. Secret, ou pas ?`); api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' }); } });

    hud.consigne('Le coffre aux secrets');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`Le coffre aux secrets ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      // la carte en attente flotte doucement
      if (mesh && ouvert) mesh.position.setY(Y_CARTE + Math.sin(temps * 2.4) * 0.04);
    };
  },
};
