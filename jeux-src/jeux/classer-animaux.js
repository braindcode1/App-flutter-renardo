// jeux/classer-animaux.js
// Jeu — Plumes, poils ou écailles ? (biologie, après la leçon 213 « Classer les animaux par ce qu'ils ont »).
// Un animal officiel arrive au milieu de la clairière. L'enfant touche le gros bouton qui dit ce qui couvre son
// corps : des plumes, des poils ou des écailles (carapace). L'animal va ensuite dans le bon enclos : à la fin, les
// trois enclos montrent le classement. Une erreur est toujours expliquée. Pas de chrono, pas de vies.
// Enclos, panneaux et estrade sont dessinés en code. Les animaux sont les modèles officiels (api.animal), le poisson
// est l'objet officiel « poisson ». Aucun animal n'est dessiné en code.
const CATS = [
  { id: 'plumes', titre: 'Plumes', mot: 'des plumes', pas: 'de plumes', couleur: '#2864B7', clair: '#cfe0f7', classe: 'bleu texte' },
  { id: 'poils', titre: 'Poils', mot: 'des poils', pas: 'de poils', couleur: '#E8731A', clair: '#fbe0c8', classe: 'texte' },
  { id: 'ecailles', titre: 'Écailles', mot: 'des écailles', pas: "d'écailles", couleur: '#2E8B57', clair: '#cdeedb', classe: 'vert texte' },
];
const ANIMAUX = [
  { nom: 'poule', le: 'la poule', cat: 'plumes', taille: 1.0, fait: "La poule a des plumes, un bec et deux pattes. C'est un oiseau." },
  { nom: 'poussin', le: 'le poussin', cat: 'plumes', taille: 0.75, fait: 'Le poussin est couvert de duvet : ce sont de toutes petites plumes.' },
  { nom: 'canard', le: 'le canard', cat: 'plumes', taille: 1.0, fait: "Le canard a des plumes. L'eau glisse dessus sans le mouiller." },
  { nom: 'souris', le: 'la souris', cat: 'poils', taille: 0.7, fait: 'La souris a des poils tout doux sur le corps.' },
  { nom: 'mouton', le: 'le mouton', cat: 'poils', taille: 1.2, fait: 'La laine du mouton, ce sont des poils frisés.' },
  { nom: 'cochon', le: 'le cochon', cat: 'poils', taille: 1.1, fait: 'Le cochon a des poils courts et raides sur la peau.' },
  { nom: 'loup', le: 'le loup', cat: 'poils', taille: 1.2, fait: 'Le loup a un pelage épais : plein de poils qui le gardent au chaud.' },
  { nom: 'lion', le: 'le lion', cat: 'poils', taille: 1.3, fait: 'Le lion a des poils, et le mâle a une grande crinière.' },
  { nom: 'vache', le: 'la vache', cat: 'poils', taille: 1.4, fait: 'La vache a des poils courts sur tout le corps.' },
  { nom: 'tortue', le: 'la tortue', cat: 'ecailles', taille: 0.8, fait: "La tortue a une carapace dure couverte d'écailles. Ses pattes ont aussi des écailles." },
  { nom: 'poisson', le: 'le poisson', cat: 'ecailles', objet: true, fait: "Le poisson a le corps couvert d'écailles qui le protègent." },
];
const IDEE = 'On peut classer les animaux selon ce qui couvre leur corps : des plumes, des poils ou des écailles.';
const PRES = { x: 0.9, z: 1.6 };
const CZ = -1.6;
const CX = [-2.1, 0, 2.1];
const PLACES = [[-0.5, -0.35], [0.5, -0.35], [0, 0.35], [0, -0.1]];
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export default {
  id: 'classer-animaux',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 6.2, 10], [0, 0.8, -0.2]], couche: [[0, 4.6, 10.5], [0, 0.9, -0.3]] });

    // ---------- panneaux écrits (texture dessinée en code)
    const panneau = (texte, couleur) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 192;
      const g = c.getContext('2d');
      g.fillStyle = couleur; g.fillRect(0, 0, 512, 192);
      g.fillStyle = '#FFF8EC'; g.fillRect(14, 14, 484, 164);
      g.fillStyle = couleur;
      g.font = 'bold 92px sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, 256, 100);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.64), new THREE.MeshBasicMaterial({ map: tex }));
    };

    // ---------- trois enclos (sol coloré, barrières, panneau sur deux poteaux)
    CATS.forEach((cat, i) => {
      const x = CX[i];
      const sol = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), new THREE.MeshLambertMaterial({ color: cat.clair }));
      sol.rotation.x = -Math.PI / 2;
      sol.position.set(x, 0.015, CZ);
      sol.receiveShadow = true;
      // Surface dédiée à chaque groupe, dessinée à partir de sa couverture.
      const c=document.createElement('canvas');c.width=256;c.height=192;const g=c.getContext('2d');g.fillStyle=cat.clair;g.fillRect(0,0,256,192);g.globalAlpha=.22;g.strokeStyle=cat.couleur;g.lineWidth=2;
      for(let y=16;y<192;y+=28)for(let x=14;x<256;x+=28){
        g.beginPath();if(i===0){g.ellipse(x,y,5,12,.5,0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(x-7,y+11);g.lineTo(x+7,y-11);}
        else if(i===1){g.moveTo(x-7,y+7);g.quadraticCurveTo(x,y-15,x+7,y+7);}
        else {g.arc(x,y,13,Math.PI,0);g.lineTo(x,y+14);g.closePath();}g.stroke();}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;sol.material.map=t;sol.material.color.set('#FFFFFF');scene.add(sol);
      const mat = new THREE.MeshLambertMaterial({ color: cat.couleur });
      const barre = (l, h, px, pz, tourne) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, 0.08), mat);
        b.position.set(px, h / 2, pz);
        if (tourne) b.rotation.y = Math.PI / 2;
        b.castShadow = true;
        scene.add(b);
      };
      barre(1.9, 0.32, x, CZ - 0.75, false);
      barre(1.9, 0.16, x, CZ + 0.75, false);
      barre(1.5, 0.26, x - 0.95, CZ, true);
      barre(1.5, 0.26, x + 0.95, CZ, true);
      for (const dx of [-0.7, 0.7]) {
        const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
        poteau.position.set(x + dx, 0.7, CZ - 0.85);
        scene.add(poteau);
      }
      const p = panneau(cat.titre, cat.couleur);
      p.position.set(x, 1.55, CZ - 0.8);
      p.rotation.x = -0.3;
      scene.add(p);
    });

    // ---------- estrade où l'animal se présente
    const estrade = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.04, 36), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    estrade.position.set(PRES.x, 0.02, PRES.z);
    estrade.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.05, 8, 40), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    bord.rotation.x = Math.PI / 2;
    bord.position.set(PRES.x, 0.04, PRES.z);
    scene.add(estrade, bord);

    // ---------- Renardeau
    renard.groupe.position.set(-1.6, 0, 2.4);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.3;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- les animaux de la partie : 2 à écailles, 3 à plumes, 3 à poils
    const tirage = api.melanger([
      ...ANIMAUX.filter((a) => a.cat === 'ecailles'),
      ...ANIMAUX.filter((a) => a.cat === 'plumes'),
      ...api.melanger(ANIMAUX.filter((a) => a.cat === 'poils')).slice(0, 3),
    ]).map((a) => ({ ...a }));
    const MANCHES = tirage.length;

    try { await api.chargerObjets(['poisson'], 0.9); } catch (e) { /* le jeu continue sans le poisson 3D */ }
    for (const a of tirage) {
      const support = new THREE.Group();
      a.ami = null;
      a.flotte = null;
      if (a.objet) {
        try {
          const p = api.copie('poisson');
          p.position.y = 0.45;
          support.add(p);
          a.flotte = p;
        } catch (e) { /* sans modèle : la question écrite suffit */ }
      } else {
        const avant = new Set(scene.children);
        try { a.ami = await api.animal(a.nom, { taille: a.taille, position: [0, 0, 0], tourne: 0, toucher: false }); } catch (e) { a.ami = null; }
        for (const c of scene.children.filter((c) => !avant.has(c))) support.add(c);
      }
      support.visible = false;
      scene.add(support);
      a.support = support;
    }

    let manche = -1, juste = 0, ouvert = false, temps = 0, erreur=false;
    const compte = { plumes: 0, poils: 0, ecailles: 0 };

    const els = api.boutons(CATS.map((cat, i) => ({
      html: cat.titre, classe: cat.classe, touche: String(i + 1), action: () => choisir(i),
    })));

    const exposer = () => {
      const a = tirage[manche];
      window['__classer-animaux'] = {
        ouvert, manche, manches: MANCHES, erreur, compte:{...compte},
        bon: a ? CATS.findIndex((c) => c.id === a.cat) : -1,
        boutons: els.map((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; }),
      };
    };

    const questionDe = (a) => `Voici ${a.le}. Qu'est-ce qui couvre son corps ?`;
    api.touchable(renard.groupe, () => {
      if (ouvert && tirage[manche]) { api.dire(questionDe(tirage[manche])); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    /** L'animal rejoint son enclos, en plus petit. */
    const ranger = (a) => {
      const i = CATS.findIndex((c) => c.id === a.cat);
      const place = PLACES[Math.min(compte[a.cat]++, PLACES.length - 1)];
      api.tween(a.support.position, { x: CX[i] + place[0], z: CZ + place[1] }, 0.9, 'entreeSortie');
      api.tween(a.support.scale, { x: 0.5, y: 0.5, z: 0.5 }, 0.9, 'entreeSortie');
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.consigne('');
      const fin = 'Bravo pour ton classement ! On classe les animaux par ce qui couvre leur corps : plumes, poils ou écailles.';
      hud.question(fin);
      api.dire(fin);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES} ! Plumes, poils ou écailles : tu sais classer les animaux.`);
    };

    const nouvelle = () => {
      manche++; erreur=false;
      if (manche >= MANCHES) return finir();
      const a = tirage[manche];
      a.support.position.set(PRES.x, 0.04, PRES.z);
      a.support.scale.setScalar(0.01);
      a.support.visible = true;
      api.tween(a.support.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.apres(0.3, () => a.ami?.jouer('Coucou'));
      const q = questionDe(a);
      hud.consigne(`Animal ${manche + 1} / ${MANCHES} — plumes, poils ou écailles ?`);
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (k) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const a = tirage[manche];
      const ki = CATS.findIndex((c) => c.id === a.cat);
      hud.temps((manche + 1) / MANCHES);
      if (k === ki) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.etinceler(new THREE.Vector3(PRES.x, 1.1, PRES.z + 0.3));
        a.ami?.reagir(true);
        hud.question(a.fait);
        api.dire(`Bravo ! ${a.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2, () => ranger(a));
        api.apres(5.5, nouvelle);
      } else {
        hud.bandeau(`${majuscule(a.le)} a ${CATS[ki].mot}`, '#C0392B', 2200);
        a.ami?.reagir(false);
        hud.question(a.fait);
        api.dire(`Pas tout à fait : ${a.le} n'a pas ${CATS[k].pas}. ${a.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        erreur=true;api.apres(3.5,()=>{hud.question(questionDe(a));ouvert=true;exposer();});
      }
    };

    hud.score(0);
    hud.temps(0);
    hud.consigne('Regarde bien chaque animal.');
    hud.question(IDEE);
    api.dire(`Plumes, poils ou écailles ? ${IDEE} Regarde bien chaque animal.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      // le poisson flotte doucement et se tourne un peu pour montrer ses écailles
      for (const a of tirage) {
        if (a.flotte) {
          a.flotte.position.y = 0.45 + Math.sin(temps * 2.2) * 0.08;
          a.flotte.rotation.y = Math.sin(temps * 0.9) * 0.5;
        }
      }
    };
  },
};
