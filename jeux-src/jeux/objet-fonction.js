// jeux/objet-fonction.js
// Jeu — À quoi ça sert ? (technologie, après la leçon 277 « À quoi sert cet objet ? »).
// Huit objets animés officiels sont rangés sur une étagère dessinée en code : parapluie, montre, ciseaux, lampe,
// clé, tasse, règle et cartable. À chaque manche, un objet s'allume. L'enfant touche le gros bouton qui dit à quoi
// il sert (sa fonction). Les objets animés ne sont jamais touchés : ils sont montrés, la réponse est un bouton.
// Une erreur est toujours expliquée. Pas de chrono, pas de vies.
export const OBJETS = [
  { id: 'parapluie', nom: 'le parapluie', de: 'du parapluie', q: 'Le parapluie : à quoi sert-il ?', f: 'Abriter de la pluie',
    fait: "Le parapluie sert à s'abriter de la pluie : sa toile arrête les gouttes." },
  { id: 'montre', nom: 'la montre', de: 'de la montre', q: 'La montre : à quoi sert-elle ?', f: "Lire l'heure",
    fait: "La montre sert à lire l'heure, même loin d'une horloge." },
  { id: 'ciseaux', nom: 'les ciseaux', de: 'des ciseaux', q: 'Les ciseaux : à quoi servent-ils ?', f: 'Couper',
    fait: 'Les ciseaux servent à couper : leurs deux lames se croisent.' },
  { id: 'lampe', nom: 'la lampe', de: 'de la lampe', q: 'La lampe : à quoi sert-elle ?', f: 'Éclairer',
    fait: 'La lampe sert à éclairer quand il fait sombre.' },
  { id: 'cle', nom: 'la clé', de: 'de la clé', q: 'La clé : à quoi sert-elle ?', f: 'Ouvrir une porte',
    fait: 'La clé sert à ouvrir une porte fermée à clé.' },
  { id: 'tasse', nom: 'la tasse', de: 'de la tasse', q: 'La tasse : à quoi sert-elle ?', f: 'Boire',
    fait: 'La tasse sert à boire une boisson, chaude ou froide.' },
  { id: 'regle', nom: 'la règle', de: 'de la règle', q: 'La règle : à quoi sert-elle ?', f: 'Tracer droit',
    fait: 'La règle sert à tracer des traits bien droits et à mesurer.' },
  { id: 'cartable', nom: 'le cartable', de: 'du cartable', q: 'Le cartable : à quoi sert-il ?', f: 'Porter ses affaires',
    fait: "Le cartable sert à porter ses cahiers et ses livres jusqu'à l'école." },
];
const MANCHES = OBJETS.length; // 8 manches : chaque objet une fois
const IDEE = "Un objet technique est fabriqué pour rendre un service. Ce service, c'est sa fonction.";
// places sur l'étagère : quatre en bas, quatre en haut
const PLACES = [[-1.8,1.9],[-.6,1.9],[.6,1.9],[1.8,1.9],[-1.8,3.3],[-.6,3.3],[.6,3.3],[1.8,3.3]];
export const choixFonctions=(objet, tous, melanger)=>melanger([objet,...melanger(tous.filter(r=>r!==objet)).slice(0,3)]);
const Z = -1.5;
const COULEURS = ['bleu', 'violet', 'encre', ''];

export default {
  id: 'objet-fonction',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({debout:[[0,4.4,12.4],[0,2.55,0]],couche:[[0,3.4,12.5],[0,2.3,0]]});
    scene.background=new THREE.Color('#E6EFE6');
    // Atelier des inventeurs: mur d'outillage, vitrines à numéros et socle de présentation.
    const box=(w,h,d,x,y,z,c)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;scene.add(a);return a;};
    box(11,7,.13,0,3.6,-2.3,'#E7EFE7');
    box(6.6,.15,4.3,0,.085,1.2,'#B98352');
    for(let i=0;i<13;i++)box(.025,.01,4.3,-3+i*.5,.165,1.2,'#8A5A33');
    for(const x of [-3.1,3.1]){
      box(.9,3.8,.14,x,2.4,-2.1,'#6E907D');
      const g=new THREE.CircleGeometry(.033,8),m=new THREE.MeshBasicMaterial({color:'#D2E0D3'});
      for(let a=0;a<3;a++)for(let b=0;b<8;b++){
        const o=new THREE.Mesh(g,m);o.position.set(x-.26+a*.26,.85+b*.46,-2.02);scene.add(o);
      }
    }
    const podium=new THREE.Mesh(new THREE.CylinderGeometry(.70,.82,.29,32),new THREE.MeshLambertMaterial({color:'#1F5B45'}));
    podium.position.set(.9,.315,2.15);podium.receiveShadow=true;scene.add(podium);
    const podiumAnneau=new THREE.Mesh(new THREE.TorusGeometry(.70,.035,8,36),new THREE.MeshBasicMaterial({color:'#F2B33D'}));
    podiumAnneau.rotation.x=Math.PI/2;podiumAnneau.position.set(.9,.465,2.15);scene.add(podiumAnneau);
    const nomCanvas=document.createElement('canvas');nomCanvas.width=512;nomCanvas.height=128;
    const nomCtx=nomCanvas.getContext('2d'),nomTex=new THREE.CanvasTexture(nomCanvas);nomTex.colorSpace=THREE.SRGBColorSpace;
    const nomPlaque=new THREE.Mesh(new THREE.PlaneGeometry(1.44,.36),new THREE.MeshBasicMaterial({map:nomTex}));
    nomPlaque.position.set(.9,.62,2.86);scene.add(nomPlaque);
    const ecrireNom=texte=>{nomCtx.fillStyle='#FFF8EC';nomCtx.fillRect(0,0,512,128);nomCtx.fillStyle='#23324A';nomCtx.font='bold 54px sans-serif';nomCtx.textAlign='center';nomCtx.fillText(texte,256,77,470);nomTex.needsUpdate=true;};
    ecrireNom('VITRINE');

    // ---------- l'étagère (formes simples)
    const bois = new THREE.MeshLambertMaterial({ color: '#B97A45' });
    const fond = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.25, 0.1), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    fond.position.set(0, 2.78, -1.95);
    fond.receiveShadow = true;
    scene.add(fond);
    for (const x of [-2.55, 2.55]) {
      const montant = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.46, 0.9), bois);
      montant.position.set(x, 2.23, Z);
      montant.castShadow = true;
      scene.add(montant);
    }
    for (const y of [1.84, 3.24, 4.4]) {
      const planche = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.12, 0.9), bois);
      planche.position.set(0, y, Z);
      planche.castShadow = planche.receiveShadow = true;
      scene.add(planche);
    }

    // halo et anneau qui montrent l'objet de la manche
    const halo = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.8 }));
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 10, 40), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
    anneau.rotation.x = -Math.PI / 2;
    halo.visible = anneau.visible = false;
    scene.add(halo, anneau);

    // ---------- les objets animés, rangés au hasard sur l'étagère
    const ranges = api.melanger(OBJETS).map((o, i) => ({ ...o, place: i, ami: null }));
    const amis = await Promise.all(ranges.map((o) => {
      const [x, y] = PLACES[o.place];
      return Promise.resolve(api.objet(o.id, { taille: 0.75, position: [x, y, Z], tourne: 0, toucher: false })).catch(() => null);
    }));
    ranges.forEach((o,i)=>{o.ami=amis[i];o.taille=o.ami?.groupe.scale.x??1;});
    // Etiquettes stables sur les cases; même sans modèle, le nom reste visible.
    for(const o of ranges){
      const c=document.createElement('canvas');c.width=320;c.height=76;const g=c.getContext('2d');
      g.fillStyle='#FFF8EC';g.fillRect(0,0,320,76);g.fillStyle='#23324A';g.font='bold 39px sans-serif';g.textAlign='center';g.fillText(o.nom,160,50,300);
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
      const label=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.20),new THREE.MeshBasicMaterial({map:tex}));
      const [x,y]=PLACES[o.place];label.position.set(x,y-.07,-.97);scene.add(label);
    }

    // ---------- Renardeau devant l'étagère
    renard.groupe.position.set(-1.6,.18,2.8);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    api.boutons([]);

    const tirage = api.melanger(ranges);
    let manche = -1, juste = 0, ouvert = false, bon = -1, choix = [], els = [], temps = 0;

    const exposer = () => {
      window['__objet-fonction'] = {
        ouvert, bon, manche, juste, presente: ouvert && Boolean(tirage[manche]),
        points: els.map((el) => {
          const r = el.getBoundingClientRect();
          return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
        }),
      };
    };

    const montrer = (o) => {
      const [x, y] = PLACES[o.place];
      halo.position.set(x, y + 0.42, -1.89);
      anneau.position.set(x, y + 0.03, Z);
      halo.visible = anneau.visible = true;
      halo.scale.setScalar(0.01);
      api.tween(halo.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
    };

    const marquer = (o, bien) => {
      const [x, y] = PLACES[o.place];
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.13, 0.03), new THREE.MeshLambertMaterial({ color: bien ? '#2E8B57' : '#E8731A' }));
      tag.position.set(x, y - 0.06, -1.03);
      scene.add(tag);
    };

    const finir = () => {
      ouvert = false;
      halo.visible = anneau.visible = false; ecrireNom('BRAVO !');
      els = [];
      api.boutons([]);
      exposer();
      hud.consigne('');
      hud.question("Chaque objet est fabriqué pour une fonction.");
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.dire(`Bravo pour ta partie ! Un objet technique rend un service : c'est sa fonction.`);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES}. Chaque objet a une fonction !`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const o = tirage[manche];
      choix = choixFonctions(o,ranges,api.melanger);
      bon = choix.indexOf(o);
      els = api.boutons(choix.map((c, i) => ({ html: c.f, classe: `texte ${COULEURS[i]}`, action: () => choisir(i), touche: String(i+1) })));
      montrer(o);
      ecrireNom(o.nom);podiumAnneau.material.color.set('#F2B33D');
      if(o.ami){
        const g=o.ami.groupe;await Promise.all([api.tween(g.position,{x:.9,y:.46,z:2.15},.75,'entreeSortie'),
        api.tween(g.scale,{x:o.taille*1.25,y:o.taille*1.25,z:o.taille*1.25},.75,'sortie')]);o.ami.jouer('Coucou');
      }
      hud.consigne(`Objet ${manche + 1} / ${MANCHES} — à quoi sert-il ?`);
      hud.question(o.q);
      api.dire(o.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i >= choix.length) return;
      ouvert = false;
      exposer();
      const o = tirage[manche];
      const c = choix[i];
      els.forEach((el, k) => { if (k !== bon) el.style.opacity = '0.4'; });
      hud.temps((manche + 1) / MANCHES);
      const [x,y]=PLACES[o.place];
      podiumAnneau.material.color.set(c===o?'#2E8B57':'#E8731A');
      api.apres(1.4,async()=>{if(o.ami){const g=o.ami.groupe;await Promise.all([api.tween(g.position,{x,y,z:Z},.65,'entreeSortie'),
        api.tween(g.scale,{x:o.taille,y:o.taille,z:o.taille},.65,'sortie')]);}});
      if (c === o) {
        hud.score(++juste);
        marquer(o, true);
        api.etinceler(new THREE.Vector3(.9,1.15,2.15));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(o.fait);
        api.dire(`Bravo ! ${o.fait}`);
        o.ami?.reagir(true);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        marquer(o, false);
        hud.bandeau(`C'était « ${o.f} »`, '#C0392B', 2200);
        const explication = `« ${c.f} », c'est la fonction ${c.de}. ${o.fait}`;
        hud.question(explication);
        api.dire(`Pas tout à fait. ${explication}`);
        o.ami?.reagir(false);
        c.ami?.jouer('Coucou');
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6.5, nouvelle);
      }
    };

    hud.consigne("Regarde l'objet qui brille, puis touche sa fonction.");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`À quoi ça sert ? ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      if (anneau.visible) {
        const k = 1 + Math.sin(temps * 5) * 0.08;
        anneau.scale.set(k, k, k);
        halo.material.opacity = 0.65 + Math.sin(temps * 3) * 0.15;
      }
    };
  },
};
