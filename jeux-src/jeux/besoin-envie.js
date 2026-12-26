// jeux/besoin-envie.js
// Jeu — Besoin ou envie ? (matière : argent, après la leçon 377).
// Des cartes arrivent une à une : manger, avoir un logement, un jouet, des bonbons, un manteau…
// L'enfant les range dans le bac « Besoin » ou dans le bac « Envie ». Il peut utiliser les gros boutons, toucher un bac
// ou glisser le doigt vers la gauche ou la droite.
// Certaines cartes dépendent de la situation, comme un manteau ou des chaussures. Pour elles, les deux choix sont
// acceptés, et Renardeau explique pourquoi.
// Pas de chrono, pas de vies. Une erreur est toujours expliquée. Les cartes et les bacs sont dessinés en code ;
// les seuls modèles sont Renardeau et des objets officiels (pomme, gobelet, bonbon, voiture, bille, crayon).

export const CARTES = [
  // besoins
  { id: 'manger', texte: 'Manger un bon repas', type: 'besoin', objet: 'pomme', pourquoi: "Manger est un besoin : sans nourriture, on ne peut pas vivre ni grandir." },
  { id: 'logement', texte: 'Avoir un logement', type: 'besoin', pourquoi: 'Un logement est un besoin : il nous protège du froid et de la pluie.' },
  { id: 'boire', texte: "Boire de l'eau", type: 'besoin', objet: 'gobelet', pourquoi: "Boire est un besoin : notre corps a besoin d'eau tous les jours." },
  { id: 'soigner', texte: 'Se soigner quand on est malade', type: 'besoin', pourquoi: 'Se soigner est un besoin, pour guérir et rester en bonne santé.' },
  { id: 'ecole', texte: "Aller à l'école", type: 'besoin', pourquoi: "Aller à l'école est un besoin : on y apprend pour grandir." },
  // envies
  { id: 'jouet', texte: 'Un nouveau jouet', type: 'envie', objet: 'voiture', pourquoi: "Un nouveau jouet fait plaisir, mais on peut vivre sans : c'est une envie." },
  { id: 'bonbons', texte: 'Des bonbons', type: 'envie', objet: 'bonbon', pourquoi: "Les bonbons font plaisir, mais on peut vivre sans : c'est une envie." },
  { id: 'jeuvideo', texte: 'Un nouveau jeu vidéo', type: 'envie', pourquoi: "Un jeu vidéo fait plaisir, mais on peut vivre sans : c'est une envie." },
  { id: 'billes', texte: 'Encore des billes de couleur', type: 'envie', objet: 'bille', pourquoi: "Des billes en plus, c'est pour le plaisir : c'est une envie." },
  { id: 'manteau3', texte: "Un troisième manteau, juste parce qu'il est joli", type: 'envie', pourquoi: "Tu as déjà des manteaux chauds : un troisième, juste joli, c'est plutôt une envie." },
  // ça dépend de la situation : les deux choix sont justes
  { id: 'manteau', texte: 'Un manteau chaud', type: 'deux', pourquoi: "Ça dépend ! En hiver, sans manteau, c'est un besoin. Si tu en as déjà un, c'est une envie." },
  { id: 'chaussures', texte: 'Des chaussures neuves', type: 'deux', pourquoi: "Ça dépend ! Si les tiennes sont trop petites, c'est un besoin. Sinon, c'est plutôt une envie." },
  { id: 'crayon', texte: 'Un crayon', type: 'deux', objet: 'crayon', pourquoi: "Ça dépend ! Sans crayon pour l'école, c'est un besoin. Si ta trousse est pleine, c'est une envie." },
];
// Ces cartes viennent de la leçon : elles sont toujours dans la partie.
const TOUJOURS = ['manger', 'logement', 'jouet', 'bonbons', 'manteau'];
const MANCHES = 8;
const IDEE = "Un besoin, c'est ce qu'il faut pour vivre et grandir. Une envie fait plaisir, mais on peut vivre sans.";
const FIN = "Les envies ne sont pas interdites, mais on s'occupe d'abord des besoins.";
const POLICE = '"Nunito", "Arial Rounded MT Bold", Arial, sans-serif';

export function classementCorrect(c,choix){return ['besoin','envie','deux'].includes(choix)&&(c.type==='deux'||c.type===choix);}
export default {
  id: 'besoin-envie',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 10.5], [0, 2.6, 0]], couche: [[0, 3.0, 11], [0, 2.2, 0]] });

    let objetsOk = true;
    try { await api.chargerObjets(['pomme', 'gobelet', 'bonbon', 'voiture', 'bille', 'crayon'], 0.7); } catch (e) { objetsOk = false; }

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    /** Texture de texte (canvas) : lignes coupées pour tenir dans `largeur` pixels. */
    const texteTexture = (texte, { w, h, fond, couleur, taille, cx, largeur, maxLignes = 3 }) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, w, h);
      let t = taille, lignes = [];
      for (;;) {
        g.font = `800 ${t}px ${POLICE}`;
        lignes = [];
        for (const mot of texte.split(' ')) {
          const l = lignes.length - 1;
          if (l >= 0 && g.measureText(`${lignes[l]} ${mot}`).width <= largeur) lignes[l] += ` ${mot}`;
          else lignes.push(mot);
        }
        const tropLarge = lignes.some((l) => g.measureText(l).width > largeur);
        if ((lignes.length <= maxLignes && !tropLarge) || t <= 26) break;
        t -= 4;
      }
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const pas = t * 1.18;
      lignes.forEach((l, i) => g.fillText(l, cx, h / 2 + (i - (lignes.length - 1) / 2) * pas));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    };

    // Boutique d'apprentissage (pas d'achat) : étagères pastel et panneau de bilan.
    const mur=new THREE.Mesh(new THREE.BoxGeometry(8,5,.18),mat('#DDE7E3'));mur.position.set(0,2.5,-1.5);scene.add(mur);
    for(const x of [-3.1,3.1])for(let i=0;i<3;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(1.05,.17,.5),mat('#9A8465'));o.position.set(x,.9+i*1.12,-1.2);scene.add(o);for(let j=0;j<2;j++){const b=new THREE.Mesh(new THREE.BoxGeometry(.37,.4,.32),mat(j?'#E7B97A':'#91B5B5'));b.position.set(x-.24+j*.48,1.18+i*1.12,-1.15);scene.add(b);}}
    const bilanC=document.createElement('canvas');bilanC.width=640;bilanC.height=120;const bc=bilanC.getContext('2d');const bt=new THREE.CanvasTexture(bilanC);bt.colorSpace=THREE.SRGBColorSpace;const bilanP=new THREE.Mesh(new THREE.PlaneGeometry(4,.75),new THREE.MeshBasicMaterial({map:bt}));bilanP.position.set(0,4.75,-1.1);scene.add(bilanP);const compte={besoin:0,envie:0,deux:0};const majBilan=()=>{bc.fillStyle='#24485A';bc.fillRect(0,0,640,120);bc.fillStyle='#FFF8EC';bc.font='bold 30px sans-serif';bc.textAlign='center';bc.fillText('BESOINS  '+compte.besoin+'   ·   ENVIES  '+compte.envie,320,43);bc.font='bold 25px sans-serif';bc.fillText('ÇA DÉPEND  '+compte.deux,320,87);bt.needsUpdate=true;};majBilan();
    // ---------- les deux bacs, dessinés en code
    const BACS = {
      besoin: { x: -1.55, couleur: '#2E8B57', nom: 'BESOIN' },
      envie: { x: 1.55, couleur: '#7754BC', nom: 'ENVIE' },
    };
    for (const [cle, b] of Object.entries(BACS)) {
      const g = new THREE.Group();
      const corps = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 1.0), mat(b.couleur));
      corps.position.set(0, 0.425, 0);
      corps.castShadow = corps.receiveShadow = true;
      const trou = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.82), mat('#23324A'));
      trou.rotation.set(-Math.PI / 2, 0, 0);
      trou.position.set(0, 0.855, 0);
      const bord = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.1), mat('#F2B33D'));
      bord.position.set(0, 0.86, 0);
      const cadreBord = new THREE.Group();
      cadreBord.add(bord);
      const etiquette = new THREE.Mesh(
        new THREE.PlaneGeometry(1.36, 0.46),
        new THREE.MeshBasicMaterial({ map: texteTexture(b.nom, { w: 512, h: 172, fond: '#FFF8EC', couleur: b.couleur, taille: 96, cx: 256, largeur: 480, maxLignes: 1 }) }),
      );
      etiquette.position.set(0, 0.42, 0.505);
      g.add(corps, cadreBord, trou, etiquette);
      // le rebord doré ne cache pas l'ouverture : on le remplace par quatre bandes
      cadreBord.remove(bord);
      for (const [l, p, x, z] of [[1.6, 0.1, 0, 0.5], [1.6, 0.1, 0, -0.5], [0.1, 1.1, 0.75, 0], [0.1, 1.1, -0.75, 0]]) {
        const bande = new THREE.Mesh(new THREE.BoxGeometry(l, 0.1, p), mat('#F2B33D'));
        bande.position.set(x, 0.88, z);
        cadreBord.add(bande);
      }
      g.position.set(b.x, 0, 2);
      scene.add(g);
      b.groupe = g;
      api.touchable(g, () => repondre(cle));
    }

    const neutre=new THREE.Group();const tapis=new THREE.Mesh(new THREE.CylinderGeometry(.48,.52,.12,24),mat('#526D7E'));tapis.position.y=.06;neutre.add(tapis);const nLabel=new THREE.Mesh(new THREE.PlaneGeometry(.86,.34),new THREE.MeshBasicMaterial({map:texteTexture('ÇA DÉPEND',{w:384,h:152,fond:'#FFF8EC',couleur:'#526D7E',taille:57,cx:192,largeur:360,maxLignes:1})}));nLabel.position.set(0,.27,.39);neutre.add(nLabel);neutre.position.set(0,0,2);scene.add(neutre);BACS.deux={x:0,couleur:'#526D7E',groupe:neutre};api.touchable(neutre,()=>repondre('deux'));
    // ---------- Renardeau, entre les deux bacs, un peu en arrière
    renard.groupe.position.set(0, 0, -1);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- tirage des cartes : celles de la leçon, plus un besoin, une envie et une carte « ça dépend »
    const parId = (id) => CARTES.find((c) => c.id === id);
    const autre = (type) => api.melanger(CARTES.filter((c) => c.type === type && !TOUJOURS.includes(c.id)))[0];
    const tirage = api.melanger([...TOUJOURS.map(parId), autre('besoin'), autre('envie'), autre('deux')]).slice(0, MANCHES);

    /** Une carte : un cadre doré, une face crème avec le texte, et parfois un objet officiel qui tourne. */
    const creerCarte = (c) => {
      const g = new THREE.Group();
      const corps = new THREE.Group();
      g.add(corps);
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 0.08), mat('#E8731A'));
      cadre.castShadow = true;
      const avecObjet = objetsOk && c.objet;
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(2.36, 1.36),
        new THREE.MeshBasicMaterial({
          map: texteTexture(c.texte, avecObjet
            ? { w: 640, h: 368, fond: '#FFF8EC', couleur: '#23324A', taille: 62, cx: 425, largeur: 370 }
            : { w: 640, h: 368, fond: '#FFF8EC', couleur: '#23324A', taille: 66, cx: 320, largeur: 570 }),
        }),
      );
      face.position.set(0, 0, 0.045);
      corps.add(cadre, face);
      if (avecObjet) {
        const o = api.copie(c.objet);
        o.position.set(-0.76, -0.33, 0.4);
        corps.add(o);
        g.userData.objet = o;
      }
      g.userData.corps = corps;
      return g;
    };

    let manche = -1, juste = 0, ouvert = false, fini = false, carte = null, temps = 0;
    const exposer = () => {
      window['__besoin-envie'] = { ouvert, fini, manche, total: MANCHES, bonne: ouvert ? tirage[manche].type : null, juste, compte:{...compte} };
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= MANCHES / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire(`${FIN} Avant d'acheter, demande-toi : est-ce que j'en ai vraiment besoin ?`);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} carte${s} bien rangée${s} sur ${MANCHES}. On s'occupe d'abord des besoins !`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const c = tirage[manche];
      carte = creerCarte(c);
      carte.position.set(4.8, 3.8, 1);
      carte.rotation.set(0, 0, -0.5);
      scene.add(carte);
      hud.consigne(`Carte ${manche + 1} / ${MANCHES} — besoin ou envie ?`);
      hud.question('Besoin, envie, ou ça dépend de la situation ?');
      api.dire(`${c.texte}. Besoin ou envie ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      await Promise.all([
        api.tween(carte.position, { x: 0, y: 3.2 }, 0.6, 'sortie'),
        api.tween(carte.rotation, { z: 0 }, 0.7, 'rebond'),
      ]);
      ouvert = true;
      exposer();
    };

    /** La carte vole dans un bac, qui rebondit. */
    const voler = async (vers) => {
      const b = BACS[vers];
      const o = carte;
      await Promise.all([
        api.tween(o.position, { x: b.x, y: 1.4, z: 2.1 }, 0.55, 'entreeSortie'),
        api.tween(o.scale, { x: 0.3, y: 0.3, z: 0.3 }, 0.55, 'sortie'),
      ]);
      await api.tween(o.position, { y: 0.55 }, 0.22, 'lineaire');
      scene.remove(o);
      if (carte === o) carte = null;
      api.etinceler(new THREE.Vector3(b.x, 1.1, 2.3), b.couleur);
      api.tween(b.groupe.scale, { y: 1.12 }, 0.1, 'sortie').then(() => api.tween(b.groupe.scale, { y: 1 }, 0.35, 'rebond'));
    };

    const repondre = async (choix) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const c = tirage[manche];
      const bien = classementCorrect(c,choix);compte[c.type]++;majBilan();
      hud.temps((manche + 1) / MANCHES);
      if (bien) {
        hud.score(++juste);
        hud.bandeau(c.type === 'deux' ? 'Les deux sont justes !' : 'Bravo !', '#2E8B57', 1400);
        hud.question(c.pourquoi);
        api.dire(c.type === 'deux' ? `Bien réfléchi ! ${c.pourquoi}` : `Bravo ! ${c.pourquoi}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        await voler(choix);
        api.apres(c.type === 'deux' ? 5.5 : 4, nouvelle);
      } else {
        const nom = c.type === 'besoin' ? 'un besoin' : 'une envie';
        hud.bandeau(`C'est ${nom}`, '#C0392B', 2200);
        hud.question(c.pourquoi);
        api.dire(`Pas tout à fait. ${c.pourquoi}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.tween(carte.rotation, { z: 0.2 }, 0.1, 'sortie');
        await api.tween(carte.rotation, { z: 0 }, 0.6, 'elastique');
        await api.attendre(0.6);
        await voler(c.type);
        api.apres(5, nouvelle);
      }
    };

    api.boutons([
      { html: 'Besoin', classe: 'vert texte', action: () => repondre('besoin'), touche: 'ArrowLeft' },
      { html: 'Envie', classe: 'violet texte', action: () => repondre('envie'), touche: 'ArrowRight' },
      {html:'Ça dépend',classe:'bleu texte',action:()=>repondre('deux'),touche:'ArrowDown'},
    ]);
    api.glisser((sens) => { if (sens === 'gauche') repondre('besoin'); else if (sens === 'droite') repondre('envie'); });
    // toucher Renardeau fait relire la carte
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(`${tirage[manche].texte}. Besoin ou envie ?`); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    hud.consigne('Range chaque carte : besoin ou envie ?');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    hud.vies(null);
    api.dire(`Besoin ou envie ? ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      if (carte) {
        carte.userData.corps.position.y = Math.sin(temps * 2.2) * 0.05;
        if (carte.userData.objet) carte.userData.objet.rotation.y += dt * 0.9;
      }
    };
  },
};
